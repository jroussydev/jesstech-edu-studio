import { describe, expect, it } from 'vitest';
import { CATALOGUE } from '../../donnees.ts';
import { chemin, genererLabyrinthe, impasses, tracerMurs } from '../../lib/labyrinthe.ts';
import { creerRng } from '../../lib/rng.ts';
import { HABILLAGES } from './habillages.ts';
import { tirerLabyrinthe } from './index.tsx';

const DECORATIONS = ['citrouille', 'chauveSouris', 'araignee', 'bonbon', 'lune'];
const GRILLE = { cote: 22, ox: 38, oy: 6 };

describe('tirerLabyrinthe', () => {
  it('garde les murs du prototype : les décorations sont tirées après le creusement', () => {
    const { labyrinthe } = tirerLabyrinthe(creerRng(598), true, DECORATIONS);
    expect(tracerMurs(labyrinthe, GRILLE)).toBe(tracerMurs(genererLabyrinthe(5, 6, creerRng(598)), GRILLE));
  });

  it('pose au plus 3 décorations du thème, chacune dans une impasse différente', () => {
    for (let graine = 1; graine <= 30; graine++) {
      const { labyrinthe, decorations } = tirerLabyrinthe(creerRng(graine), graine % 2 === 0, DECORATIONS);
      const libres = impasses(labyrinthe);
      expect(decorations.length).toBe(Math.min(3, libres.length));
      expect(new Set(decorations.map((d) => d.case)).size).toBe(decorations.length);
      for (const d of decorations) {
        expect(libres).toContain(d.case);
        expect(DECORATIONS).toContain(d.cle);
      }
    }
  });

  it('ne pose aucune décoration quand le thème n’en a pas', () => {
    expect(tirerLabyrinthe(creerRng(598), true, []).decorations).toEqual([]);
  });

  it('grandit avec la classe : plus de cases et un chemin plus long en GS qu’en PS', () => {
    const cases = (niveau: 'PS' | 'MS' | 'GS') => tirerLabyrinthe(creerRng(5), true, [], { niveau }).labyrinthe.cellules.length;
    expect(cases('PS')).toBe(30);
    expect(cases('MS')).toBeGreaterThan(cases('PS'));
    expect(cases('GS')).toBeGreaterThan(cases('MS'));
    const longueurMoyenne = (niveau: 'PS' | 'GS') => {
      let total = 0;
      for (let g = 1; g <= 20; g++) total += chemin(tirerLabyrinthe(creerRng(g), true, [], { niveau }).labyrinthe).length;
      return total / 20;
    };
    expect(longueurMoyenne('GS')).toBeGreaterThan(longueurMoyenne('PS') * 1.5);
  });

  it('dessine vraiment la grille ronde et la forme d’objet', () => {
    const ronde = tirerLabyrinthe(creerRng(5), true, [], { niveau: 'GS', variante: 'grille ronde' }).labyrinthe;
    expect(ronde.actives.filter((a) => !a).length).toBeGreaterThan(0);
    const sapin = tirerLabyrinthe(creerRng(5), true, [], { niveau: 'GS', variante: "en forme d'objet", forme: 'sapin' }).labyrinthe;
    expect(sapin.cotes).toEqual({ entree: 's', sortie: 'n' });
    expect(sapin.actives.filter((a) => !a).length).toBeGreaterThan(0);
  });

  it('pose 3 objets à ramasser sur le bon chemin, et aucun leurre du même objet dans les impasses', () => {
    for (let graine = 1; graine <= 20; graine++) {
      const { labyrinthe, objets, decorations } = tirerLabyrinthe(creerRng(graine), true, DECORATIONS, {
        niveau: 'GS', variante: 'avec objets à ramasser', objet: 'citrouille',
      });
      const trajet = chemin(labyrinthe);
      expect(objets).toHaveLength(3);
      expect(new Set(objets).size).toBe(3);
      for (const c of objets) {
        expect(trajet).toContain(c);
        expect([labyrinthe.entree, labyrinthe.sortie]).not.toContain(c);
      }
      expect(decorations.map((d) => d.cle)).not.toContain('citrouille');
    }
  });
});

describe('habillages du labyrinthe', () => {
  it('ont chacun un dessin pour chaque habillage du catalogue, et inversement', () => {
    const duCatalogue = CATALOGUE.find((j) => j.id === 'labyrinthe')?.habillages?.map((h) => h.id);
    expect(duCatalogue).toEqual(Object.keys(HABILLAGES));
  });
});
