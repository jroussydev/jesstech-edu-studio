// Chaque activité des cahiers de Noël se dessine : consigne et SVG, en couleur, sans erreur (reference/noel/generateurs.js).
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { cahierPour, donneesDuTheme, PROFILS } from '../donnees.ts';
import { creerRng } from '../lib/rng.ts';
import { tirerChercheTrouve } from './chercheTrouve.tsx';
import { choisirComptine, couper } from './comptine.tsx';
import { REGISTRE } from './registre.ts';
import { tirerSuite, tirerSuiteLibre } from './suite.tsx';

const { theme, missions } = donneesDuTheme('noel');

describe.each(PROFILS.map((p) => [p.prenom, p] as const))('activités de Noël de %s', (_, profil) => {
  const cahier = cahierPour('noel', profil.id)!;
  const activites = cahier.missions.flatMap((numero) =>
    cahier.composition[numero].activites.map((config, rang) => ({ numero, rang, config })));

  it.each(activites.map((a) => [`mission ${a.numero}, ${a.config.type} (${a.config.variante})`, a] as const))('%s', (_, { numero, rang, config }) => {
    const generateur = REGISTRE[config.type];
    expect(generateur, `${config.type} doit être porté`).toBeDefined();
    const mission = missions.find((m) => m.numero === numero)!;
    const consigne = generateur.consigne(config, profil);
    expect(consigne.texte.length).toBeGreaterThan(5);
    for (const demi of [false, true]) {
      const html = renderToStaticMarkup(generateur.rendre(config, {
        rng: creerRng(mission.graine + rang * 97), demi, profil, theme, mission, filou: 'filou.png',
      }));
      expect(html).toMatch(/^<svg viewBox="0 0 [\d.]+ [\d.]+"/);
      expect(html).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('formes finales', () => {
  it('le grand labyrinthe s\'ouvre en haut et en bas, avec les amis et l\'arrivée', () => {
    const mission = missions.find((m) => m.numero === 0)!;
    const config = { type: 'labyrinthe', variante: 'grand labyrinthe final', params: { arrivee: 'sapin', amis: ['renne', 'cadeau'] } };
    const html = renderToStaticMarkup(REGISTRE.labyrinthe.rendre(config, {
      rng: creerRng(1), demi: false, profil: PROFILS[0], theme, mission, filou: 'filou.png',
    }));
    expect(html).toContain('aria-label="Grand labyrinthe"');
    expect(html.match(/<svg x=/g)).toHaveLength(3);   // 2 amis + l'arrivée
  });
});

describe('jeux à vivre (RG20)', () => {
  const contexte = (numero: number) => ({
    rng: creerRng(3), demi: false, profil: PROFILS[0], theme, mission: missions.find((m) => m.numero === numero)!, filou: 'filou.png',
  });

  it('la comptine prend 2 vers en TPS, 4 sinon, de préférence celle d\'un mot de la mission', () => {
    const mission2 = missions.find((m) => m.numero === 2)!;   // « Le bonhomme de neige »
    expect(choisirComptine(theme, mission2, '4 vers', creerRng(1)).mot).toBe('bonhommeDeNeige');
    expect(choisirComptine(theme, missions.find((m) => m.numero === 7)!, '2 vers (TPS)', creerRng(1)).mot).toBe('renne');
    for (const variante of ['2 vers (TPS)', '4 vers', 'avec rimes à compléter']) {
      expect(choisirComptine(theme, mission2, variante, creerRng(2)).vers).toHaveLength(variante.startsWith('2') ? 2 : 4);
    }
  });

  it('« avec rimes à compléter » cache le dernier mot des vers pairs', () => {
    const html = renderToStaticMarkup(REGISTRE.comptine.rendre({ type: 'comptine', variante: 'avec rimes à compléter' }, contexte(2)));
    const texte = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    expect(texte).toContain('une écharpe au …');
    expect(texte).toContain('il reste un …');
    expect(texte).toContain('tout rond, tout blanc,');
  });

  it('coupe un vers long entre deux mots', () => {
    expect(couper('un bonnet sur la tête, une écharpe au cou,', 20)).toEqual(['un bonnet sur la', 'tête, une écharpe au', 'cou,']);
    expect(couper('Petit renne,', 20)).toEqual(['Petit renne,']);
    expect(couper('saute, saute, hop, hop, hop !', 26)).toEqual(['saute, saute, hop, hop,', 'hop !']);
  });

  it('le jeu de souffle nomme l\'objet et l\'arrivée dans sa consigne', () => {
    const config = (variante: string) => ({ type: 'souffle', variante, params: { objet: 'flocon', arrivee: 'sapin' } });
    expect(REGISTRE.souffle.consigne(config('parcours tracé')).texte).toBe('Souffle dans la paille pour pousser le flocon jusqu\'au sapin.');
    expect(REGISTRE.souffle.consigne(config('course à deux')).texte).toBe('Fais la course avec ton adulte : souffle sur ton flocon jusqu\'au sapin.');
    expect(REGISTRE.souffle.consigne(config('souffle libre')).texte).toBe('Souffle sur le flocon avec ta paille.');
  });
});

describe('tirages des jeux de Mathieu', () => {
  it('« cherche et trouve » met la cible 3 ou 4 fois à côté d\'un autre bloc, 4 ou 5 fois en pleine largeur', () => {
    for (let graine = 0; graine < 30; graine++) {
      const demi = tirerChercheTrouve(creerRng(graine), true, 'etoile', ['sapin', 'boule']);
      const plein = tirerChercheTrouve(creerRng(graine), false, 'etoile', ['sapin', 'boule']);
      expect(demi.dessins).toHaveLength(16);
      expect([3, 4]).toContain(demi.dessins.filter((d) => d.cle === 'etoile').length);
      expect([4, 5]).toContain(plein.dessins.filter((d) => d.cle === 'etoile').length);
    }
  });

  it('« cherche et trouve » : la scène en désordre éparpille des dessins de tailles différentes, sans chevauchement', () => {
    for (let graine = 0; graine < 20; graine++) {
      for (const demi of [true, false]) {
        const { largeur, hauteur, dessins } = tirerChercheTrouve(creerRng(graine), demi, 'etoile', ['sapin', 'boule'], 'scène en désordre');
        expect(dessins.length).toBeGreaterThan(demi ? 16 : 21);   // plus de dessins que la grille
        expect([3, 4, 5]).toContain(dessins.filter((d) => d.cle === 'etoile').length);
        expect(new Set(dessins.map((d) => Math.round(d.taille))).size).toBeGreaterThan(3);
        dessins.forEach((d, i) => {
          expect(d.x).toBeGreaterThanOrEqual(0);
          expect(d.y + d.taille).toBeLessThanOrEqual(hauteur);
          expect(d.x + d.taille).toBeLessThanOrEqual(largeur);
          for (const e of dessins.slice(i + 1)) {
            expect(Math.hypot(d.x + d.taille / 2 - e.x - e.taille / 2, d.y + d.taille / 2 - e.y - e.taille / 2)).toBeGreaterThanOrEqual((d.taille + e.taille) / 2 * 0.9);
          }
        });
      }
    }
  });

  it('« cherche et trouve » : les objets tournés le sont dans tous les sens, la grille à peine', () => {
    const tournes = tirerChercheTrouve(creerRng(8), true, 'etoile', ['sapin', 'boule'], 'objets tournés').dessins;
    expect(tournes.some((d) => Math.abs(d.angle) > 60)).toBe(true);
    expect(tournes.some((d) => d.miroir)).toBe(true);
    const grille = tirerChercheTrouve(creerRng(8), true, 'etoile', ['sapin', 'boule'], 'grille').dessins;
    expect(grille.every((d) => Math.abs(d.angle) <= 15 && !d.miroir)).toBe(true);
  });

  it('« suite » en couleurs ou en tailles : un motif tiré, et la bonne réponse parmi 3 différentes', () => {
    for (let graine = 1; graine <= 30; graine++) {
      for (const forme of ['couleurs', 'tailles'] as const) {
        const { suite: s, reponses } = tirerSuiteLibre(creerRng(graine), forme);
        const periode = [2, 3].find((p) => s.every((c, i) => c === s[i % p]))!;
        expect(periode, `${forme} : la suite répète un motif`).toBeDefined();
        expect(new Set(reponses).size).toBe(3);
        expect(reponses).toContain(s[s.length % periode]);
        if (forme === 'tailles') expect(new Set(s)).toEqual(new Set(['grand', 'petit']));
      }
    }
  });

  it('« suite » répète le motif et propose la bonne réponse parmi 3', () => {
    const { suite, reponses } = tirerSuite(creerRng(4), 'aab', { a: 'bonnet', b: 'flocon' }, ['bonnet', 'flocon', 'sapin', 'renne']);
    expect(suite).toEqual(['bonnet', 'bonnet', 'flocon', 'bonnet', 'bonnet']);
    expect(reponses).toHaveLength(3);
    expect(reponses).toContain('flocon');
  });
});
