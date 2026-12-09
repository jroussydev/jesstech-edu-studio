// composer.ts sur les 10 missions de Noël, comme si rien n'était écrit à la main (docs/06-catalogue-jeux.md §7 bis).
import { describe, expect, it } from 'vitest';
import catalogueJson from '../../donnees/catalogue-jeux.json';
import cahierClaraJson from '../../donnees/cahiers/noel-2026-clara.json';
import cahierMathieuJson from '../../donnees/cahiers/noel-2026-mathieu.json';
import profilClaraJson from '../../donnees/profils/clara.json';
import profilMathieuJson from '../../donnees/profils/mathieu.json';
import missionsJson from '../../donnees/themes/noel/missions.json';
import themeJson from '../../donnees/themes/noel/theme.json';
import type { Cahier, Jeu, Mission, Profil, Theme } from '../types.ts';
import {
  cahierPourProfil, choisirFormes, choisirJeux, composerCahier, formesPermises, type EntreeComposition,
} from './composer.ts';
import { niveauDansPlage } from './niveaux.ts';

const CATALOGUE = catalogueJson.jeux as Jeu[];
const MISSIONS = missionsJson as unknown as Mission[];
const THEME = themeJson as Theme;
const jeu = (id: string) => CATALOGUE.find((j) => j.id === id)!;

/** Cahier de Noël de l'enfant, sans mission écrite, ou en gardant seulement celles demandées. */
function entree(profil: Profil, cahierJson: unknown, gardees: number[] = []): EntreeComposition {
  const cahier = cahierJson as Cahier;
  const composition = Object.fromEntries(gardees.map((n) => [n, cahier.composition[n]]));
  return { catalogue: CATALOGUE, profil, missions: MISSIONS, cahier: { ...cahier, composition } };
}

const ENFANTS = [
  ['Mathieu', profilMathieuJson as Profil, cahierMathieuJson],
  ['Clara', profilClaraJson as Profil, cahierClaraJson],
] as const;

describe.each(ENFANTS)('jeux choisis pour %s', (_, profil, cahierJson) => {
  const e = entree(profil, cahierJson);
  const { jeux, avertissements } = choisirJeux(e);
  const ordinaires = e.cahier.missions.filter((n) => n > 0).map((n) => MISSIONS.find((m) => m.numero === n)!);
  const semaine = (s: number) => ordinaires.filter((m) => m.semaine === s);
  const nombre = profil.adaptations.activitesParPage[e.cahier.format];

  it('choisit le bon nombre de jeux pour chaque mission ordinaire, sans avertissement', () => {
    expect(Object.keys(jeux).map(Number).sort((a, b) => a - b)).toEqual(ordinaires.map((m) => m.numero).sort((a, b) => a - b));
    for (const m of ordinaires) expect(jeux[m.numero]).toHaveLength(nombre);
    expect(avertissements).toEqual([]);
  });

  it('ne prend que des jeux de la classe, ni bricolage, ni jeu de la page créative', () => {
    const creatifs = new Set(ordinaires.flatMap((m) => (m.creative[profil.id] ?? []).map((a) => a.type)));
    for (const id of Object.values(jeux).flat()) {
      expect(niveauDansPlage(profil.niveau, jeu(id).niveaux)).toBe(true);
      expect(jeu(id).support).not.toBe('bricolage');
      expect(creatifs.has(id)).toBe(false);
      expect(formesPermises(jeu(id), profil.niveau).length).toBeGreaterThan(0);
    }
  });

  it('ne met jamais un jeu deux missions de suite, ni plus de 2 fois par semaine (RG15)', () => {
    ordinaires.slice(1).forEach((m, i) => {
      const avant = new Set(jeux[ordinaires[i].numero]);
      expect(jeux[m.numero].filter((id) => avant.has(id))).toEqual([]);
    });
    for (const s of [1, 2]) {
      const ids = semaine(s).flatMap((m) => jeux[m.numero]);
      for (const id of new Set(ids)) expect(ids.filter((x) => x === id).length).toBeLessThanOrEqual(2);
    }
  });

  it('mélange 2 catégories par mission et couvre 5 catégories par semaine (RG16)', () => {
    for (const m of ordinaires) expect(new Set(jeux[m.numero].map((id) => jeu(id).categorie)).size).toBeGreaterThanOrEqual(2);
    for (const s of [1, 2]) {
      expect(new Set(semaine(s).flatMap((m) => jeux[m.numero]).map((id) => jeu(id).categorie)).size).toBeGreaterThanOrEqual(5);
    }
  });

  it('donne la moitié des jeux aux difficultés cochées, au plus 2 jeux d\'une catégorie (RG18)', () => {
    const cochees = new Set(profil.adaptations.difficultes);
    for (const m of ordinaires) {
      const choisis = jeux[m.numero].map(jeu);
      expect(choisis.filter((j) => j.difficultes.some((d) => cochees.has(d))).length).toBeGreaterThanOrEqual(Math.ceil(nombre / 2));
      for (const c of new Set(choisis.map((j) => j.categorie))) {
        expect(choisis.filter((j) => j.categorie === c).length).toBeLessThanOrEqual(2);
      }
    }
  });

  it('a son jeu quotidien d\'écriture (GS) ou de motricité fine (TPS), dans la page créative ou les activités (RG17)', () => {
    const socle = profil.niveau === 'GS' ? ['EC', 'GR'] : ['MF'];
    for (const m of ordinaires) {
      const types = [...jeux[m.numero], ...(m.creative[profil.id] ?? []).map((a) => a.type)];
      expect(types.some((id) => socle.includes(jeu(id).categorie))).toBe(true);
    }
  });

  it('limite les jeux à découper ou à plusieurs, et met un jeu à vivre par semaine, le mercredi (RG20)', () => {
    for (const s of [1, 2]) {
      const ids = semaine(s).flatMap((m) => jeux[m.numero]);
      expect(ids.filter((id) => ['decoupe', 'jeu'].includes(jeu(id).support)).length).toBeLessThanOrEqual(1);
      const avecVivre = semaine(s).filter((m) => jeux[m.numero].some((id) => jeu(id).support === 'vivre'));
      expect(avecVivre).toEqual([semaine(s)[2]]);
      expect(jeux[semaine(s)[2].numero].filter((id) => jeu(id).support === 'vivre')).toHaveLength(1);
    }
  });

  it('refait le même choix avec la même graine, un autre avec une autre graine (RG3)', () => {
    expect(choisirJeux(e).jeux).toEqual(jeux);
    expect(choisirJeux({ ...e, cahier: { ...e.cahier, graine: e.cahier.graine + 1 } }).jeux).not.toEqual(jeux);
  });
});

describe('missions écrites à la main', () => {
  const e = entree(profilMathieuJson as Profil, cahierMathieuJson, [2, 7]);
  const { jeux } = choisirJeux(e);
  const types = (n: number) => e.cahier.composition[n].activites.map((a) => a.type);

  it('sont gardées telles quelles', () => {
    expect(jeux[2]).toEqual(types(2));
    expect(jeux[7]).toEqual(types(7));
  });

  it('comptent pour RG15 : leurs jeux ne reviennent pas dans les missions voisines', () => {
    for (const voisine of [1, 3]) expect(jeux[voisine].filter((id) => types(2).includes(id))).toEqual([]);
    for (const voisine of [6, 8]) expect(jeux[voisine].filter((id) => types(7).includes(id))).toEqual([]);
  });
});

describe.each(ENFANTS)('formes choisies pour %s', (_, profil, cahierJson) => {
  const e = entree(profil, cahierJson);
  const activites = choisirFormes(e, choisirJeux(e));
  const ordinaires = e.cahier.missions.filter((n) => n > 0);
  const toutes = ordinaires.flatMap((n) => activites[n]);

  it('donne à chaque jeu une forme permise pour la classe, jamais la forme finale', () => {
    for (const a of toutes) expect(formesPermises(jeu(a.type), profil.niveau)).toContain(a.variante);
  });

  it('ne répète une forme que lorsque toutes celles du jeu ont servi (RG14)', () => {
    for (const type of new Set(toutes.map((a) => a.type))) {
      const formes = toutes.filter((a) => a.type === type).map((a) => a.variante);
      const permises = formesPermises(jeu(type), profil.niveau).length;
      expect(new Set(formes).size).toBe(Math.min(formes.length, permises));
    }
  });

  it('prend les formes dans l\'ordre du catalogue, de la plus simple à la plus difficile (RG19)', () => {
    for (const type of new Set(toutes.map((a) => a.type))) {
      const formes = toutes.filter((a) => a.type === type).map((a) => a.variante);
      const permises = formesPermises(jeu(type), profil.niveau);
      expect(formes).toEqual(formes.map((_, i) => permises[i % permises.length]));
    }
  });

  it('compose la mission finale avec la forme finale d\'un jeu de la classe', () => {
    expect(activites[0]).toEqual(profil.niveau === 'TPS'
      ? [{ type: 'cheminDoigt', variante: 'avec obstacles' }]
      : [{ type: 'labyrinthe', variante: 'grand labyrinthe final' }]);
  });
});

describe('formes et missions écrites à la main', () => {
  const e = entree(profilMathieuJson as Profil, cahierMathieuJson, [2, 7]);
  const activites = choisirFormes(e, choisirJeux(e));

  it('gardent les activités écrites et ne reprennent pas leurs formes ailleurs', () => {
    expect(activites[2]).toEqual(e.cahier.composition[2].activites);
    const ecrites = [2, 7].flatMap((n) => e.cahier.composition[n].activites.map((a) => `${a.type}/${a.variante}`));
    const autres = e.cahier.missions.filter((n) => n > 0 && n !== 2 && n !== 7).flatMap((n) => activites[n]);
    for (const a of autres) {
      if (formesPermises(jeu(a.type), 'GS').length > 2) expect(ecrites).not.toContain(`${a.type}/${a.variante}`);
    }
  });
});

describe.each(ENFANTS)('cahier composé pour %s', (_, profil, cahierJson) => {
  const e = entree(profil, cahierJson);
  const { composition, avertissements } = composerCahier(e, THEME);

  it('compose chaque mission du cahier, finale comprise, sans avertissement', () => {
    expect(Object.keys(composition).map(Number).sort((a, b) => a - b)).toEqual([...e.cahier.missions].sort((a, b) => a - b));
    expect(avertissements).toEqual([]);
  });

  it('place l\'encadré avec une activité, puis les autres deux par deux ; la finale en pleine page (RG2)', () => {
    for (const numero of e.cahier.missions) {
      const { disposition, activites } = composition[numero];
      const blocs = disposition.flat();
      expect(blocs.filter((b) => b === 'explique')).toHaveLength(numero === 0 ? 0 : 1);
      expect(blocs.filter((b) => b !== 'explique').sort()).toEqual(activites.map((_, i) => i));
      expect(disposition.every((r) => r.length === 1 || r.length === 2)).toBe(true);
      if (numero > 0) expect(disposition[0][0]).toBe('explique');
      for (const rangee of disposition.slice(1)) {
        for (const i of rangee) expect(activites[i as number].largeur).toBe(rangee.length === 2 ? 'demi' : undefined);
      }
    }
  });

  it('donne leurs paramètres aux jeux portés, avec des dessins du thème', () => {
    const dessins = THEME.mots.map((m) => m.image);
    for (const a of Object.values(composition).flatMap((m) => m.activites)) {
      if (a.type === 'compter') expect(dessins).toContain(a.params?.objet);
      if (a.type === 'labyrinthe') expect(dessins).toContain(a.params?.arrivee);
    }
  });

  it('ne répète pas un habillage d\'un jeu avant que tous aient servi (RG14)', () => {
    const activites = e.cahier.missions.flatMap((n) => composition[n].activites);
    for (const type of new Set(activites.filter((a) => a.habillage).map((a) => a.type))) {
      const pris = activites.filter((a) => a.type === type).map((a) => a.habillage);
      const possibles = jeu(type).habillages!.filter((h) => niveauDansPlage(profil.niveau, h.niveaux)).length;
      expect(new Set(pris).size).toBe(Math.min(pris.length, possibles));
    }
  });

  it('refait exactement le même cahier avec la même graine (RG3)', () => {
    expect(composerCahier(e, THEME).composition).toEqual(composition);
  });
});

describe('cahier composé avec les missions écrites', () => {
  const cahier = cahierMathieuJson as Cahier;
  const e = { ...entree(profilMathieuJson as Profil, cahierMathieuJson), cahier };

  it('garde toutes les missions écrites du cahier de Noël telles quelles', () => {
    const { composition } = composerCahier(e, THEME);
    for (const numero of cahier.missions) {
      expect(composition[numero].disposition).toEqual(cahier.composition[numero].disposition);
      expect(composition[numero].activites.map(({ habillage: _h, ...a }) => a))
        .toEqual(cahier.composition[numero].activites.map(({ habillage: _h, ...a }) => a));
    }
  });
});

describe('cahier d\'une seule mission', () => {
  it('ne signale pas RG16, qui vaut pour une semaine complète', () => {
    const e = entree(profilMathieuJson as Profil, cahierMathieuJson);
    const { jeux, avertissements } = choisirJeux({ ...e, cahier: { ...e.cahier, missions: [4] } });
    expect(Object.keys(jeux)).toEqual(['4']);
    expect(avertissements).toEqual([]);
  });
});

describe('cahier pour le profil du formulaire', () => {
  const mathieu = profilMathieuJson as Profil;
  const cahier = cahierMathieuJson as Cahier;

  it('garde les missions écrites tant que classe et difficultés sont celles du profil enregistré', () => {
    const memeProfil = { ...mathieu, prenom: 'Mat', adaptations: { ...mathieu.adaptations, difficultes: [...mathieu.adaptations.difficultes].reverse() } };
    expect(cahierPourProfil(cahier, mathieu, memeProfil)).toBe(cahier);
  });

  it('compose tout le cahier quand la classe ou les difficultés changent', () => {
    expect(cahierPourProfil(cahier, mathieu, { ...mathieu, niveau: 'MS' }).composition).toEqual({});
    const autres = { ...mathieu, adaptations: { ...mathieu.adaptations, difficultes: ['nombres' as const] } };
    expect(cahierPourProfil(cahier, mathieu, autres).composition).toEqual({});
  });
});

describe('formes permises', () => {
  it('réservent une forme marquée à sa classe et écartent la forme finale', () => {
    expect(formesPermises(jeu('trouveLeMeme'), 'TPS')).toEqual(['1 parmi 2 (TPS)', '1 parmi 4']);
    expect(formesPermises(jeu('trouveLeMeme'), 'GS')).toEqual(['1 parmi 4', 'détails fins (GS)']);
    expect(formesPermises({ ...jeu('labyrinthe'), finale: 'grand labyrinthe final' }, 'GS')).not.toContain('grand labyrinthe final');
  });
});
