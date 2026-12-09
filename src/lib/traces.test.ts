import { describe, expect, it } from 'vitest';
import { CATALOGUE } from '../donnees.ts';
import { creerRng } from './rng.ts';
import { CHEMINS, POINTILLES, premierPoint, spirale, type Ligne } from './traces.ts';

const variantes = (id: string) => CATALOGUE.find((j) => j.id === id)!.variantes;

/** Points absolus d'un tracé fait de commandes M, L, H, V et Q (les autres formes sont vérifiées autrement). */
function points(d: string): { x: number; y: number }[] {
  const res: { x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  for (const [, cmd, args] of d.matchAll(/([MLHVQ])([^MLHVQ]*)/g)) {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (cmd === 'H') x = n[0];
    else if (cmd === 'V') y = n[0];
    else for (let k = 0; k < n.length; k += 2) { x = n[k]; y = n[k + 1]; if (cmd === 'Q' && k === 0) continue; res.push({ x, y }); }
    if (cmd === 'H' || cmd === 'V') res.push({ x, y });
  }
  return res;
}

const LIGNE: Ligne = { x0: 62, x1: 246, y: 60, amplitude: 28 };

describe('chemins au doigt', () => {
  it('ont un tracé pour chaque forme du catalogue (sauf les formes dessinées à part)', () => {
    const aPart = ['avec obstacles', 'double chemin', 'spirale', 'colimaçon'];
    for (const v of variantes('cheminDoigt')) if (!aPart.includes(v)) expect(CHEMINS[v], v).toBeDefined();
  });

  for (const [nom, forme] of Object.entries(CHEMINS)) {
    it(`${nom} : reproductible, différent d'une graine à l'autre, dans sa bande et de Filou jusqu'à l'arrivée`, () => {
      expect(forme(creerRng(3), LIGNE)).toBe(forme(creerRng(3), LIGNE));
      const traces = new Set(Array.from({ length: 8 }, (_, g) => forme(creerRng(g + 1), LIGNE)));
      expect(traces.size).toBeGreaterThan(4);
      for (let g = 1; g <= 20; g++) {
        const d = forme(creerRng(g), LIGNE);
        expect(d).not.toContain('NaN');
        const pts = points(d);
        expect(pts[0].x).toBeCloseTo(LIGNE.x0, 0);
        expect(pts[pts.length - 1].x).toBeGreaterThanOrEqual(LIGNE.x1 - 1);
        for (const p of pts) {
          expect(Math.abs(p.y - LIGNE.y)).toBeLessThanOrEqual(LIGNE.amplitude + 0.5);
          expect(p.x).toBeGreaterThanOrEqual(LIGNE.x0 - LIGNE.amplitude);
          expect(p.x).toBeLessThanOrEqual(LIGNE.x1 + LIGNE.amplitude);
        }
      }
    });
  }

  it('spirale : part du bord et finit près du centre (ou l’inverse pour le colimaçon)', () => {
    const versLeCentre = points(spirale(creerRng(4), 150, 104, 92, 34));
    expect(versLeCentre[0]).toEqual({ x: 58, y: 104 });
    const fin = versLeCentre[versLeCentre.length - 1];
    expect(Math.hypot(fin.x - 150, fin.y - 104)).toBeCloseTo(34, 0);
    const colimacon = points(spirale(creerRng(4), 150, 104, 92, 34, false));
    expect(Math.hypot(colimacon[0].x - 150, colimacon[0].y - 104)).toBeCloseTo(34, 0);
  });
});

describe('pointillés', () => {
  it('ont un tracé pour chaque forme du catalogue', () => {
    for (const v of variantes('pointilles')) expect(POINTILLES[v], v).toBeDefined();
  });

  const ligne: Ligne = { x0: 60, x1: 236, y: 31, amplitude: 15 };
  for (const [nom, forme] of Object.entries(POINTILLES)) {
    it(`${nom} : reproductible, sans valeur manquante, et différent d'une ligne à l'autre`, () => {
      expect(forme(creerRng(3), ligne)).toBe(forme(creerRng(3), ligne));
      for (let g = 1; g <= 20; g++) expect(forme(creerRng(g), ligne)).not.toContain('NaN');
      const rng = creerRng(11);
      const lignes = new Set([0, 1, 2].map(() => forme(rng, ligne)));
      expect(lignes.size).toBe(nom === 'traits horizontaux' ? 1 : 3);
      expect(premierPoint(forme(creerRng(5), ligne)).x).toBeGreaterThanOrEqual(ligne.x0 - 1);
    });
  }

  it('restent dans la hauteur de leur ligne (formes en commandes absolues)', () => {
    for (const nom of ['traits verticaux', 'vagues', 'zigzags', 'boucles', 'spirales']) {
      for (let g = 1; g <= 20; g++) {
        for (const p of points(POINTILLES[nom](creerRng(g), ligne))) {
          expect(Math.abs(p.y - ligne.y), nom).toBeLessThanOrEqual(ligne.amplitude + 0.5);
        }
      }
    }
  });
});
