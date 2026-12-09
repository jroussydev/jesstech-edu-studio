import type { Rng } from './rng.ts';

// Tracés de graphisme tirés avec la graine de l'activité : d'une activité à l'autre (et d'une ligne à l'autre),
// le nombre de bosses, leur hauteur et leur sens changent. Logique pure : chaque fonction renvoie un attribut d.

export interface Ligne { x0: number; x1: number; y: number; amplitude: number }

const entre = (rng: Rng, min: number, max: number) => min + rng() * (max - min);
const entier = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
const f = (n: number) => Number(n.toFixed(1));
const polyligne = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join(' ');

/** Courbe échantillonnée : t de 0 à 1. */
function courbe(point: (t: number) => [number, number], pas = 80): string {
  return polyligne(Array.from({ length: pas + 1 }, (_, k) => point(k / pas)));
}

/** Premier point d'un tracé (après son M). */
export function premierPoint(d: string): { x: number; y: number } {
  const [x, y] = d.replace(/^M\s*/, '').split(/[\s,A-Za-z]+/).map(Number);
  return { x, y };
}

// ── Chemins larges à suivre au doigt (TPS, PS) ──────────────────────────────────────────────────────────

/** Formes du chemin au doigt, de (x0, y) à (x1, y). */
export const CHEMINS: Record<string, (rng: Rng, l: Ligne) => string> = {
  vague: (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 2, 4);
    const a = entre(rng, 0.6, 1) * amplitude;
    const sens = rng() < 0.5 ? 1 : -1;
    const w = (x1 - x0) / n;
    let d = `M${x0} ${y}`;
    for (let k = 0; k < n; k++) d += ` Q${f(x0 + (k + 0.5) * w)} ${f(y + sens * (k % 2 ? 2 : -2) * a)} ${f(x0 + (k + 1) * w)} ${y}`;
    return d;
  },
  zigzag: (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 3, 5);
    const a = entre(rng, 0.6, 1) * amplitude;
    const sens = rng() < 0.5 ? 1 : -1;
    const w = (x1 - x0) / (n + 1);
    const points: [number, number][] = [[x0, y]];
    for (let k = 1; k <= n; k++) points.push([x0 + k * w, y + sens * (k % 2 ? -a : a)]);
    points.push([x1, y]);
    return polyligne(points);
  },
  créneaux: (rng, { x0, x1, y, amplitude }) => {
    // Deux créneaux seulement : le chemin est large comme un doigt, plus serrés ils se toucheraient.
    // Ce qui change : le sens (créneau vers le haut ou vers le bas d'abord), les hauteurs et les largeurs.
    const n = 2;
    const sens = rng() < 0.5 ? 1 : -1;
    const a = [entre(rng, 0.7, 1) * amplitude, entre(rng, 0.7, 1) * amplitude];
    const largeurs = Array.from({ length: 2 * n }, () => entre(rng, 0.8, 1.2));
    const total = largeurs.reduce((s, l) => s + l, 0);
    let x = x0;
    let d = `M${x0} ${f(y + sens * a[0])}`;
    largeurs.forEach((l, k) => {
      const haut = k % 2 === 0;
      d += ` V${f(y - sens * (haut ? a[Math.floor(k / 2)] : -a[Math.floor(k / 2)]))}`;
      x += (l / total) * (x1 - x0);
      d += ` H${f(x)}`;
    });
    return d + ` V${y}`;
  },
  escalier: (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 3, 5);
    const montee = rng() < 0.5;
    const a = entre(rng, 0.7, 1) * amplitude;
    const w = (x1 - x0) / n;
    const marche = (2 * a) / (n - 1);
    const hauteur = (k: number) => (montee ? y + a - k * marche : y - a + k * marche);
    let d = `M${x0} ${f(hauteur(0))}`;
    for (let k = 0; k < n; k++) d += ` H${f(x0 + (k + 1) * w)}${k < n - 1 ? ` V${f(hauteur(k + 1))}` : ''}`;
    return d;
  },
  'ligne brisée': (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 3, 5);
    const w = (x1 - x0) / (n + 1);
    const points: [number, number][] = [[x0, y]];
    let haut = rng() < 0.5;
    for (let k = 1; k <= n; k++) {
      points.push([x0 + k * w + entre(rng, -0.2, 0.2) * w, y + (haut ? -1 : 1) * entre(rng, 0.5, 1) * amplitude]);
      haut = !haut;
    }
    points.push([x1, y]);
    return polyligne(points);
  },
  boucles: (rng, { x0, x1, y, amplitude }) => {
    // Cycloïde allongée : le chemin avance en faisant des boucles.
    const n = entier(rng, 2, 3);
    const r = amplitude * entre(rng, 0.8, 1);
    const sens = rng() < 0.5 ? 1 : -1;
    const avance = (x1 - x0) / (2 * Math.PI * n);
    // Le rayon des boucles dépasse l'avance par tour : le chemin revient en arrière et se croise.
    return courbe((t) => {
      const u = t * 2 * Math.PI * n;
      return [x0 + avance * u - r * 0.9 * Math.sin(u), y + sens * r * Math.cos(u) * 0.6];
    }, 120);
  },
};

/** Spirale d'Archimède : de l'extérieur (à gauche) jusqu'au centre ; `versLeCentre` faux = du centre vers l'extérieur. */
export function spirale(rng: Rng, cx: number, cy: number, rayonMax: number, rayonMin: number, versLeCentre = true): string {
  const tours = entre(rng, 1.5, 2);
  const sens = rng() < 0.5 ? 1 : -1;
  return courbe((t) => {
    const s = versLeCentre ? t : 1 - t;
    const angle = Math.PI + sens * s * tours * 2 * Math.PI;     // départ à gauche du centre
    const r = rayonMax - s * (rayonMax - rayonMin);
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  }, 160);
}

// ── Lignes fines à repasser au crayon (pointillés) ─────────────────────────────────────────────────────

/** Formes des pointillés, sur une ligne de (x0, y) à (x1, y). Certaines sont faites de plusieurs traits. */
export const POINTILLES: Record<string, (rng: Rng, l: Ligne) => string> = {
  'traits horizontaux': (_rng, { x0, x1, y }) => `M${x0} ${y} H${x1}`,
  'traits verticaux': (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 6, 8);
    const w = (x1 - x0) / (n - 1);
    const h = entre(rng, 0.8, 1) * amplitude;
    return Array.from({ length: n }, (_, k) => `M${f(x0 + k * w)} ${f(y - h)} V${f(y + h)}`).join(' ');
  },
  obliques: (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 5, 7);
    const h = entre(rng, 0.75, 1) * amplitude;
    const penche = (rng() < 0.5 ? 1 : -1) * h * entre(rng, 0.5, 0.9);
    const w = (x1 - x0 - Math.abs(penche)) / (n - 1);
    const depart = x0 + (penche < 0 ? -penche : 0);
    return Array.from({ length: n }, (_, k) => `M${f(depart + k * w)} ${f(y + h)} l${f(penche)} ${f(-2 * h)}`).join(' ');
  },
  vagues: (rng, l) => CHEMINS.vague(rng, l),   // même forme que la vague du chemin, plus fine
  ponts: (rng, l) => arches(rng, l, 1),
  coupes: (rng, l) => arches(rng, l, 0),
  zigzags: (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 4, 7);
    const a = entre(rng, 0.6, 1) * amplitude;
    const w = (x1 - x0) / n;
    const points: [number, number][] = [[x0, y + a]];
    for (let k = 1; k <= n; k++) points.push([x0 + k * w, k % 2 ? y - a : y + a]);
    return polyligne(points);
  },
  boucles: (rng, { x0, x1, y, amplitude }) => {
    // Boucles d'écriture (comme des « e » attachés).
    const n = entier(rng, 3, 5);
    const r = entre(rng, 0.7, 1) * amplitude;
    const avance = (x1 - x0) / (2 * Math.PI * n);
    return courbe((t) => {
      const u = t * 2 * Math.PI * n;
      return [x0 + avance * u - r * 0.8 * Math.sin(u), y - r * (1 - Math.cos(u)) * 0.9 + r * 0.9];
    }, 40 * n);
  },
  ronds: (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 3, 4);
    const r = entre(rng, 0.65, 0.95) * amplitude;
    const w = (x1 - x0) / n;
    return Array.from({ length: n }, (_, k) => {
      const cx = x0 + (k + 0.5) * w;
      return `M${f(cx - r)} ${y} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;
    }).join(' ');
  },
  spirales: (rng, { x0, x1, y, amplitude }) => {
    const n = entier(rng, 2, 3);
    const w = (x1 - x0) / n;
    return Array.from({ length: n }, (_, k) => spirale(rng, x0 + (k + 0.5) * w, y, Math.min(amplitude, w / 2 - 4), 4)).join(' ');
  },
};

/** Arches (ponts, vers le haut) ou coupes (vers le bas) de largeur et hauteur tirées. */
function arches(rng: Rng, { x0, x1, y, amplitude }: Ligne, versLeHaut: 0 | 1): string {
  const n = entier(rng, 3, 5);
  const w = (x1 - x0) / n;
  const h = entre(rng, 1.2, 1.9) * amplitude;   // l'arche va de base à base ∓ h : centrée sur la ligne, elle reste à ± amplitude
  const base = versLeHaut ? y + h / 2 : y - h / 2;
  let d = `M${x0} ${f(base)}`;
  for (let k = 0; k < n; k++) d += ` a${f(w / 2)} ${f(h)} 0 0 ${versLeHaut} ${f(w)} 0`;
  return d;
}
