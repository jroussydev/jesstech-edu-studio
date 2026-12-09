// Chaque activité des cahiers de Noël se dessine : consigne et SVG, en couleur, sans erreur (reference/noel/generateurs.js).
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { cahierPour, donneesDuTheme, PROFILS } from '../donnees.ts';
import { creerRng } from '../lib/rng.ts';
import { tirerChercheTrouve } from './chercheTrouve.tsx';
import { REGISTRE } from './registre.ts';
import { tirerSuite } from './suite.tsx';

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

  it('« suite » répète le motif et propose la bonne réponse parmi 3', () => {
    const { suite, reponses } = tirerSuite(creerRng(4), 'aab', { a: 'bonnet', b: 'flocon' }, ['bonnet', 'flocon', 'sapin', 'renne']);
    expect(suite).toEqual(['bonnet', 'bonnet', 'flocon', 'bonnet', 'bonnet']);
    expect(reponses).toHaveLength(3);
    expect(reponses).toContain('flocon');
  });
});
