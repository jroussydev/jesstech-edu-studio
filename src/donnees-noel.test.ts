// Cohérence des données de Noël (docs/themes/noel.md), lues par les prototypes et par l'application
// (donnees.ts, Mathieu seulement) : ce test les charge lui-même pour couvrir aussi le cahier de Clara.
import { describe, expect, it } from 'vitest';
import catalogueJson from '../donnees/catalogue-jeux.json';
import cahierClaraJson from '../donnees/cahiers/noel-2026-clara.json';
import cahierMathieuJson from '../donnees/cahiers/noel-2026-mathieu.json';
import profilClaraJson from '../donnees/profils/clara.json';
import profilMathieuJson from '../donnees/profils/mathieu.json';
import missionsJson from '../donnees/themes/noel/missions.json';
import themeJson from '../donnees/themes/noel/theme.json';
import { costumePour } from './cahier/mission.ts';
import type { ActiviteConfig, Cahier, Jeu, Mission, Profil, Theme } from './types.ts';

const CATALOGUE = catalogueJson.jeux as Jeu[];
const THEME = themeJson as Theme;
const MISSIONS = missionsJson as unknown as Mission[];
const PROFILS = [profilMathieuJson, profilClaraJson] as Profil[];
const CAHIERS = [cahierMathieuJson, cahierClaraJson] as unknown as Cahier[];

const IMAGES = Object.keys(import.meta.glob('../donnees/themes/noel/images/*')).map((chemin) =>
  chemin.split('/').pop(),
);

const NUMEROS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
const SEMAINES = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]];
const MOTS = THEME.mots.map((m) => m.id);
// Dessins du thème qui ne sont pas des mots du cahier (arrivée de labyrinthe).
const DESSINS = [...MOTS, 'chalet'];

// Formes qui reviennent deux fois, faute d'autres formes adaptées à la classe dans le catalogue (noel.md §5 et §6) :
// le contenu change (dessins et tirages de la graine), jamais plus de deux fois (étape 10, décision du 2026-12-09).
// Toute autre répétition est une erreur (RG14).
const REPETITIONS: Record<string, Record<string, number>> = {
  mathieu: {
    'ombres/3 objets': 2,
    "compter/jusqu'à 10": 2,
    'motImage/4 mots': 2,          // lire des mots : le cœur de la GS
  },
  clara: {
    'trouveLeMeme/1 parmi 2 (TPS)': 2,
    'ombres/2 objets': 2,
    'montreObjet/parmi 4': 2,
  },
};

const jeu = (id: string) => CATALOGUE.find((j) => j.id === id);
const activitesDe = (cahier: Cahier, numero: number) => cahier.composition[numero]?.activites ?? [];

/** Clés d'illustration citées dans les paramètres d'une activité. */
function dessinsCites(activite: ActiviteConfig): unknown[] {
  const p = activite.params ?? {};
  const seuls = ['objet', 'cible', 'arrivee', 'a', 'b', 'c', 'intrus', 'autre'].map((cle) => p[cle]);
  const listes = ['objets', 'autres', 'cibles', 'amis', 'scene'].flatMap((cle) => (p[cle] as unknown[]) ?? []);
  return [...seuls, ...listes].filter((v) => v !== undefined);
}

describe('thème Noël', () => {
  it('donne un costume de Filou à chaque mission, dont l\'image existe', () => {
    for (const numero of NUMEROS) {
      expect(IMAGES).toContain(costumePour(THEME, numero).image);
    }
    expect(IMAGES).toContain(THEME.couverture);
  });

  it('ne sème que des mots du thème en décoration', () => {
    for (const cle of THEME.decorations) expect(MOTS).toContain(cle);
  });
});

describe('missions de Noël', () => {
  it('sont les 10 missions et la finale, chacune dans sa semaine', () => {
    expect(MISSIONS.map((m) => m.numero)).toEqual(NUMEROS);
    for (const mission of MISSIONS) {
      expect(mission.semaine).toBe(mission.numero >= 1 && mission.numero <= 5 ? 1 : 2);
    }
  });

  it('n\'utilisent que des mots du thème, chaque mot étant introduit une fois', () => {
    const introduits = MISSIONS.flatMap((m) => m.mots);
    for (const mot of introduits) expect(MOTS).toContain(mot);
    expect([...introduits].sort()).toEqual([...MOTS].sort());
  });

  it('ont les textes des deux enfants (pas d\'encadré pour la finale)', () => {
    for (const mission of MISSIONS) {
      for (const { id } of PROFILS) {
        expect(mission.histoire[id], `${mission.numero} ${id}`).toBeTruthy();
        expect(mission.parent[id], `${mission.numero} ${id}`).toBeTruthy();
        if (mission.numero !== 0) expect(mission.explique[id]?.texte, `${mission.numero} ${id}`).toBeTruthy();
      }
    }
  });

  it('composent leur page créative avec des jeux du catalogue et des dessins du thème', () => {
    for (const mission of MISSIONS) {
      for (const activite of Object.values(mission.creative).flat()) {
        expect(jeu(activite.type)?.variantes).toContain(activite.variante);
        for (const cle of dessinsCites(activite)) expect(DESSINS).toContain(cle);
      }
    }
  });
});

describe.each(CAHIERS.map((cahier) => [cahier.profil, cahier] as const))('cahier de Noël de %s', (profil, cahier) => {
  it('relie un profil existant au thème Noël et compose chaque mission', () => {
    expect(PROFILS.map((p) => p.id)).toContain(profil);
    expect(cahier.theme).toBe(THEME.id);
    expect(cahier.missions).toEqual(NUMEROS);
    expect(Object.keys(cahier.composition).map(Number).sort((a, b) => a - b)).toEqual([...NUMEROS].sort((a, b) => a - b));
  });

  it('a sa propre graine, un entier (RG3)', () => {
    expect(Number.isInteger(cahier.graine)).toBe(true);
    expect(CAHIERS.filter((c) => c.graine === cahier.graine)).toHaveLength(1);
  });

  it('n\'utilise que des jeux du catalogue, avec une de leurs variantes et des dessins du thème', () => {
    for (const numero of NUMEROS) {
      for (const activite of activitesDe(cahier, numero)) {
        expect(jeu(activite.type)?.variantes, `${numero} ${activite.type}`).toContain(activite.variante);
        for (const cle of dessinsCites(activite)) expect(DESSINS, `${numero} ${activite.type}`).toContain(cle);
      }
    }
  });

  it('place l\'encadré une fois (sauf la finale) et chaque activité une fois', () => {
    for (const numero of NUMEROS) {
      const { disposition, activites } = cahier.composition[numero];
      const blocs = disposition.flat();
      expect(blocs.filter((b) => b === 'explique')).toHaveLength(numero === 0 ? 0 : 1);
      const index = blocs.filter((b): b is number => b !== 'explique').sort((a, b) => a - b);
      expect(index).toEqual(activites.map((_, i) => i));
      expect(disposition.every((rangee) => rangee.length === 1 || rangee.length === 2)).toBe(true);
    }
  });

  it('ne met jamais le même jeu deux missions de suite, ni plus de 2 fois par semaine (RG15)', () => {
    for (const semaine of SEMAINES) {
      const types = semaine.map((n) => activitesDe(cahier, n).map((a) => a.type));
      types.slice(1).forEach((jour, i) => {
        for (const type of jour) expect(types[i], `${type}, mission ${semaine[i + 1]}`).not.toContain(type);
      });
      const compte = new Map<string, number>();
      for (const type of types.flat()) compte.set(type, (compte.get(type) ?? 0) + 1);
      for (const [type, n] of compte) expect(n, type).toBeLessThanOrEqual(2);
    }
  });

  it('ne répète que les formes prévues (RG14)', () => {
    const compte: Record<string, number> = {};
    for (const numero of NUMEROS) {
      for (const { type, variante } of activitesDe(cahier, numero)) {
        const cle = `${type}/${variante}`;
        compte[cle] = (compte[cle] ?? 0) + 1;
      }
    }
    const repetees = Object.fromEntries(Object.entries(compte).filter(([, n]) => n > 1));
    expect(repetees).toEqual(REPETITIONS[profil]);
  });
});

describe.each(CAHIERS.map((cahier) => [cahier.profil, cahier] as const))('équilibre du cahier de %s', (_, cahier) => {
  it('couvre 5 catégories chaque semaine (RG16)', () => {
    for (const semaine of SEMAINES) {
      const categories = new Set(
        semaine.flatMap((n) => activitesDe(cahier, n).map((a) => jeu(a.type)?.categorie)),
      );
      expect(categories.size).toBeGreaterThanOrEqual(5);
    }
  });

  it('a un jeu à vivre par semaine, le mercredi (RG20)', () => {
    for (const semaine of SEMAINES) {
      const avecVivre = semaine.filter((n) => activitesDe(cahier, n).some((a) => jeu(a.type)?.support === 'vivre'));
      expect(avecVivre).toEqual([semaine[2]]);
    }
  });
});
