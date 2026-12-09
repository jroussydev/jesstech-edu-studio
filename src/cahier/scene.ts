import type { Rng } from '../lib/rng.ts';

// Scène à colorier des pages « histoire et création » (viewBox 200 × 200), tirée avec la graine de la mission :
// d'une mission à l'autre, le dessin change de place et les ronds à gommettes ne sont jamais au même endroit.

export interface Boite { x: number; y: number; largeur: number; hauteur: number }
export interface PointRond { x: number; y: number }

/** Où vont les gommettes : sur le grand dessin (pour le décorer), autour, ou le long d'une guirlande dans le ciel. */
export type DispositionGommettes = 'sur' | 'autour' | 'guirlande';
export const DISPOSITIONS: DispositionGommettes[] = ['sur', 'autour', 'guirlande'];

export interface Scene {
  disposition: DispositionGommettes;
  principal: Boite;              // le premier objet, en grand
  second?: Boite;                // le second objet, en petit dans un coin du bas
  etoile?: Boite;                // une étoile dans le ciel (pas avec la guirlande)
  guirlande?: string;            // tracé de la guirlande (attribut d)
  rayon: number;
  ronds: PointRond[];
}

const COTE = 200;
const SOL = 184;                 // au-dessous : la ligne du sol

const recouvre = (p: PointRond, r: number, b: Boite, marge: number) =>
  p.x + r + marge > b.x && p.x - r - marge < b.x + b.largeur && p.y + r + marge > b.y && p.y - r - marge < b.y + b.hauteur;

/** Tire des points un par un, au hasard, en gardant ceux qui respectent `accepte` et l'écart entre ronds.
    Nombre d'essais borné : la scène reste reproductible et toujours calculée. */
function tirerPoints(rng: Rng, n: number, rayon: number, zone: Boite, accepte: (p: PointRond) => boolean): PointRond[] {
  const points: PointRond[] = [];
  const ecart = 2 * rayon + 5;
  for (let essai = 0; essai < 2000 && points.length < n; essai++) {
    const p = { x: zone.x + rayon + rng() * (zone.largeur - 2 * rayon), y: zone.y + rayon + rng() * (zone.hauteur - 2 * rayon) };
    if (accepte(p) && points.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= ecart)) points.push(p);
  }
  return points;
}

/** Point d'une courbe de Bézier quadratique. */
const bezier = (a: PointRond, c: PointRond, b: PointRond, t: number): PointRond => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y,
});

/** Scène d'une mission. `rang` choisit la disposition (elles tournent d'une mission à l'autre) ;
    le reste (côté du dessin, positions des ronds, creux de la guirlande) est tiré avec `rng`. */
export function tirerScene(rng: Rng, rang: number, toutPetit: boolean, deuxObjets: boolean): Scene {
  const disposition = DISPOSITIONS[rang % DISPOSITIONS.length];
  const rayon = toutPetit ? 13 : 7;
  const n = toutPetit ? 4 : 7;

  // Grand dessin : au centre, un peu à gauche ou un peu à droite ; le second objet dans le coin du bas opposé.
  const decalage = [-26, 0, 26][Math.floor(rng() * 3)];
  const [l, h] = toutPetit ? [118, 128] : [106, 116];
  const principal: Boite = { x: (COTE - l) / 2 + decalage, y: SOL - h, largeur: l, hauteur: h };
  const secondAGauche = decalage > 0 || (decalage === 0 && rng() < 0.5);
  const second: Boite | undefined = deuxObjets ? { x: secondAGauche ? 4 : COTE - 58, y: SOL - 50, largeur: 54, hauteur: 52 } : undefined;
  const etoile: Boite | undefined = disposition === 'guirlande' ? undefined : { x: rng() < 0.5 ? 8 : COTE - 50, y: 6, largeur: 42, hauteur: 42 };
  const obstacles = [second, etoile].filter((b): b is Boite => b !== undefined);
  const libre = (p: PointRond) => obstacles.every((b) => !recouvre(p, rayon, b, 3));

  if (disposition === 'sur') {
    // Sur le dessin, pour le décorer : dans sa partie centrale (les bords du dessin sont souvent vides).
    const interieur: Boite = {
      x: principal.x + principal.largeur * 0.17, y: principal.y + principal.hauteur * 0.2,
      largeur: principal.largeur * 0.66, hauteur: principal.hauteur * 0.66,
    };
    const ronds = tirerPoints(rng, toutPetit ? 3 : 5, rayon, interieur, libre);
    return { disposition, principal, second, etoile, rayon, ronds };
  }

  if (disposition === 'autour') {
    const ciel: Boite = { x: 2, y: 2, largeur: COTE - 4, hauteur: SOL - 4 };
    const ronds = tirerPoints(rng, n, rayon, ciel, (p) => libre(p) && !recouvre(p, rayon, principal, 3));
    return { disposition, principal, second, etoile, rayon, ronds };
  }

  // Guirlande : une ficelle d'un bord à l'autre au-dessus du dessin, les ronds accrochés à intervalles réguliers.
  const hauts = [10 + rng() * 14, 10 + rng() * 14];
  const a = { x: 6, y: hauts[0] };
  const b = { x: COTE - 6, y: hauts[1] };
  const creux = Math.min(principal.y - rayon * 1.6 - 4, 34 + rng() * 22);   // les ronds pendent sans toucher le dessin
  const c = { x: COTE / 2 + (rng() - 0.5) * 60, y: 2 * creux - (a.y + b.y) / 2 };
  const nombre = toutPetit ? 4 : 6;
  const ronds = Array.from({ length: nombre }, (_, k) => {
    const p = bezier(a, c, b, (k + 0.5) / nombre);
    return { x: p.x, y: p.y + rayon * 0.6 };   // accrochés sous la ficelle
  });
  return { disposition, principal, second, rayon, ronds, guirlande: `M${a.x} ${a.y.toFixed(1)} Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${b.x} ${b.y.toFixed(1)}` };
}
