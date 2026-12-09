import { describe, expect, it } from 'vitest';
import missionsJson from '../../donnees/themes/noel/missions.json';
import themeJson from '../../donnees/themes/noel/theme.json';
import { creerRng } from '../lib/rng.ts';
import type { Mission, Theme } from '../types.ts';
import { aDesParametres, avecParametres } from './parametres.ts';

const THEME = themeJson as Theme;
const MISSIONS = missionsJson as unknown as Mission[];
const mission = (n: number) => MISSIONS.find((m) => m.numero === n)!;
const dessins = (m: Mission) => m.mots.map((id) => THEME.mots.find((w) => w.id === id)!.image);

describe('paramètres des activités composées', () => {
  it('tirent l\'objet à compter et l\'arrivée du labyrinthe parmi les mots de la mission', () => {
    const m = mission(5);   // étoile, boule
    const [compter, labyrinthe] = avecParametres(
      [{ type: 'compter', variante: "jusqu'à 5" }, { type: 'labyrinthe', variante: 'grille carrée' }], m, THEME, creerRng(1));
    expect(dessins(m)).toContain(compter.params?.objet);
    expect(dessins(m)).toContain(labyrinthe.params?.arrivee);
  });

  it('donnent un « autre » dessin du thème, différent du modèle, à « trouve le même » en TPS', () => {
    for (let graine = 0; graine < 20; graine++) {
      const [a] = avecParametres([{ type: 'trouveLeMeme', variante: '1 parmi 2 (TPS)' }], mission(1), THEME, creerRng(graine));
      expect(a.params?.objet).toBe('sapin');
      expect(THEME.mots.map((w) => w.image)).toContain(a.params?.autre);
      expect(a.params?.autre).not.toBe('sapin');
    }
  });

  it('donnent à « trouve le même » un dessin qui a des détails à comparer, de la mission s\'il y en a', () => {
    const [m2] = avecParametres([{ type: 'trouveLeMeme', variante: '1 parmi 4' }], mission(2), THEME, creerRng(5));
    expect(m2.params).toEqual({ objet: 'bonhommeDeNeige' });   // mission 2 : bonhomme de neige
    for (let graine = 0; graine < 10; graine++) {
      const [m1] = avecParametres([{ type: 'trouveLeMeme', variante: '1 parmi 4' }], mission(1), THEME, creerRng(graine));
      expect(['bonhommeDeNeige', 'cadeau', 'renne']).toContain(m1.params?.objet);   // mission 1 : sapin, sans détails
    }
  });

  it('prennent les mots du thème pour la mission finale, qui n\'en introduit pas', () => {
    const [a] = avecParametres([{ type: 'labyrinthe', variante: 'grand labyrinthe final' }], mission(0), THEME, creerRng(3));
    expect(THEME.mots.map((w) => w.image)).toContain(a.params?.arrivee);
  });

  it('laissent sans paramètres un jeu qui n\'a pas encore de règle', () => {
    const activite = { type: 'comptine', variante: 'avec gestes' };
    expect(aDesParametres('comptine')).toBe(false);
    expect(avecParametres([activite], mission(1), THEME, creerRng(1))).toEqual([activite]);
  });

  it('font le même tirage avec la même graine (RG3)', () => {
    const activites = [{ type: 'compter', variante: "jusqu'à 5" }, { type: 'labyrinthe', variante: 'grille ronde' }];
    expect(avecParametres(activites, mission(9), THEME, creerRng(42))).toEqual(avecParametres(activites, mission(9), THEME, creerRng(42)));
  });
});
