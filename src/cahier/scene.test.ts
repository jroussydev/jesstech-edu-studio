import { describe, expect, it } from 'vitest';
import { creerRng } from '../lib/rng.ts';
import { tirerScene, type Boite, type PointRond } from './scene.ts';

const dans = (p: PointRond, r: number, b: Boite) =>
  p.x - r >= b.x && p.x + r <= b.x + b.largeur && p.y - r >= b.y && p.y + r <= b.y + b.hauteur;
const touche = (p: PointRond, r: number, b: Boite) =>
  p.x + r > b.x && p.x - r < b.x + b.largeur && p.y + r > b.y && p.y - r < b.y + b.hauteur;

describe('tirerScene', () => {
  it('fait tourner les dispositions des gommettes d’une mission à l’autre', () => {
    const dispositions = [1, 2, 3].map((rang) => tirerScene(creerRng(rang), rang, false, true).disposition);
    expect(new Set(dispositions).size).toBe(3);
  });

  it('est reproductible, et change avec la graine', () => {
    expect(tirerScene(creerRng(9), 4, false, true)).toEqual(tirerScene(creerRng(9), 4, false, true));
    const a = tirerScene(creerRng(9), 4, false, true).ronds;
    const b = tirerScene(creerRng(10), 4, false, true).ronds;
    expect(a).not.toEqual(b);
  });

  for (const toutPetit of [true, false]) {
    it(`${toutPetit ? 'TPS' : 'GS'} : ronds dans la page, sans chevauchement, à leur place selon la disposition`, () => {
      for (let graine = 1; graine <= 40; graine++) {
        for (const rang of [0, 1, 2]) {
          const s = tirerScene(creerRng(graine), rang, toutPetit, true);
          expect(s.ronds.length).toBeGreaterThanOrEqual(toutPetit ? 3 : 5);
          const page = { x: 0, y: 0, largeur: 200, hauteur: 186 };
          s.ronds.forEach((p, i) => {
            expect(dans(p, s.rayon, page)).toBe(true);
            s.ronds.slice(i + 1).forEach((q) => expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThanOrEqual(2 * s.rayon));
            if (s.second) expect(touche(p, s.rayon, s.second)).toBe(false);
            if (s.etoile) expect(touche(p, s.rayon, s.etoile)).toBe(false);
            if (s.disposition === 'sur') expect(dans(p, s.rayon, s.principal)).toBe(true);
            else expect(touche(p, s.rayon, s.principal)).toBe(false);
          });
        }
      }
    });
  }

  it('place le dessin à des endroits différents selon les missions', () => {
    const places = new Set(Array.from({ length: 10 }, (_, g) => tirerScene(creerRng(g + 1), g, false, true).principal.x));
    expect(places.size).toBeGreaterThan(1);
  });
});
