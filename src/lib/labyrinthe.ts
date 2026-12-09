import type { Rng } from './rng.ts';

// Structure du labyrinthe, séparée de son dessin (les habillages) : cases rangées ligne par ligne.
// Un labyrinthe peut avoir une forme (rond, sapin, maison…) : seules ses cases actives sont creusées et dessinées.

/** Murs d'une case : true = mur présent. */
export interface Cellule { n: boolean; e: boolean; s: boolean; w: boolean }

export type Direction = keyof Cellule;

export interface Labyrinthe {
  colonnes: number;
  lignes: number;
  cellules: Cellule[];
  actives: boolean[];          // cases de la forme ; toutes pour une grille rectangulaire
  entree: number;              // case d'entrée, ouverte du côté `cotes.entree`
  sortie: number;              // case de sortie, ouverte du côté `cotes.sortie`
  cotes: { entree: Direction; sortie: Direction };
}

const OPPOSE: Record<Direction, Direction> = { n: 's', s: 'n', e: 'w', w: 'e' };

/** Forme d'un labyrinthe : vrai si la case (x, y) en fait partie. */
export type Forme = (x: number, y: number, colonnes: number, lignes: number) => boolean;

/** Case d'une forme la plus proche d'un côté ; à égalité, la plus proche du milieu de ce côté. */
function caseDuCote(colonnes: number, lignes: number, actives: boolean[], cote: Direction): number {
  const indices = actives.map((a, i) => (a ? i : -1)).filter((i) => i >= 0);
  const x = (i: number) => i % colonnes;
  const y = (i: number) => Math.floor(i / colonnes);
  const profondeur = (i: number) => ({ w: x(i), e: colonnes - 1 - x(i), n: y(i), s: lignes - 1 - y(i) })[cote];
  const ecartMilieu = (i: number) => (cote === 'w' || cote === 'e' ? Math.abs(y(i) - (lignes - 1) / 2) : Math.abs(x(i) - (colonnes - 1) / 2));
  return indices.reduce((meilleure, i) => {
    const d = profondeur(i) - profondeur(meilleure);
    return d < 0 || (d === 0 && ecartMilieu(i) < ecartMilieu(meilleure)) ? i : meilleure;
  });
}

/** Labyrinthe parfait (un seul chemin entre deux cases), creusé en profondeur comme dans le prototype.
    Grille rectangulaire : entrée sur un côté de la première case (à gauche par défaut), sortie sur un côté de la dernière
    (à droite par défaut ; en haut et en bas pour le grand labyrinthe final). Avec une forme : entrée et sortie sur les
    cases de la forme les plus proches de ces côtés. */
export function genererLabyrinthe(
  colonnes: number, lignes: number, rng: Rng, cotes: { entree?: Direction; sortie?: Direction; forme?: Forme } = {},
): Labyrinthe {
  const { entree: coteEntree = 'w', sortie: coteSortie = 'e', forme } = cotes;
  const total = colonnes * lignes;
  const actives = Array.from({ length: total }, (_, i) => !forme || forme(i % colonnes, Math.floor(i / colonnes), colonnes, lignes));
  const entree = forme ? caseDuCote(colonnes, lignes, actives, coteEntree) : 0;
  const sortie = forme ? caseDuCote(colonnes, lignes, actives, coteSortie) : total - 1;

  const cellules: Cellule[] = Array.from({ length: total }, () => ({ n: true, e: true, s: true, w: true }));
  const visitee = actives.map((a) => !a);   // une case hors de la forme compte comme déjà visitée
  const pile = [entree];
  visitee[entree] = true;

  while (pile.length > 0) {
    const i = pile[pile.length - 1];
    const x = i % colonnes;
    const y = Math.floor(i / colonnes);
    // Voisines non visitées dans l'ordre du prototype (n, e, s, w) : il fixe les tirages.
    const voisines: [Direction, number][] = [];
    if (y > 0 && !visitee[i - colonnes]) voisines.push(['n', i - colonnes]);
    if (x < colonnes - 1 && !visitee[i + 1]) voisines.push(['e', i + 1]);
    if (y < lignes - 1 && !visitee[i + colonnes]) voisines.push(['s', i + colonnes]);
    if (x > 0 && !visitee[i - 1]) voisines.push(['w', i - 1]);

    if (voisines.length === 0) {
      pile.pop();
      continue;
    }
    const [direction, j] = voisines[Math.floor(rng() * voisines.length)];
    cellules[i][direction] = false;
    cellules[j][OPPOSE[direction]] = false;
    visitee[j] = true;
    pile.push(j);
  }

  cellules[entree][coteEntree] = false;
  cellules[sortie][coteSortie] = false;
  return { colonnes, lignes, cellules, actives, entree, sortie, cotes: { entree: coteEntree, sortie: coteSortie } };
}

/** Formes de labyrinthe, sur une grille carrée de préférence. */
export const FORMES: Record<string, Forme> = {
  // Disque : les cases dont le centre est dans le cercle inscrit.
  rond: (x, y, c, l) => ((x + 0.5 - c / 2) / (c / 2)) ** 2 + ((y + 0.5 - l / 2) / (l / 2)) ** 2 <= 1.02,
  // Sapin : trois étages de plus en plus larges, et un tronc de deux cases.
  sapin: (x, y, c, l) => {
    if (y >= l - 2) return Math.abs(x + 0.5 - c / 2) <= 1;
    const etage = Math.floor((y * 3) / (l - 2));
    const dansEtage = y - Math.ceil(((l - 2) * etage) / 3);
    const demi = 1 + etage + dansEtage * 0.9;
    return Math.abs(x + 0.5 - c / 2) <= Math.min(demi, c / 2);
  },
  // Maison : un toit en triangle sur un carré.
  maison: (x, y, c, l) => {
    const toit = Math.floor(l / 3);
    if (y >= toit) return true;
    return Math.abs(x + 0.5 - c / 2) <= ((y + 1) / toit) * (c / 2);
  },
};

/** Place du labyrinthe dans le SVG : côté d'une case et coin haut gauche de la grille. */
export interface Grille { cote: number; ox: number; oy: number }

const active = (lab: Labyrinthe, x: number, y: number) =>
  x >= 0 && y >= 0 && x < lab.colonnes && y < lab.lignes && lab.actives[y * lab.colonnes + x];

export interface Point { x: number; y: number }

/** Murs un par un (segments d'une case de long), dans l'ordre du prototype : chaque case trace son mur du haut et
    de gauche ; le bas et la droite sont tracés quand la case voisine n'existe pas (bord de la grille ou de la forme). */
export function murs(lab: Labyrinthe, { cote, ox, oy }: Grille): [Point, Point][] {
  const segments: [Point, Point][] = [];
  for (let y = 0; y < lab.lignes; y++) {
    for (let x = 0; x < lab.colonnes; x++) {
      if (!active(lab, x, y)) continue;
      const c = lab.cellules[y * lab.colonnes + x];
      const X = ox + x * cote;
      const Y = oy + y * cote;
      if (c.n) segments.push([{ x: X, y: Y }, { x: X + cote, y: Y }]);
      if (c.w) segments.push([{ x: X, y: Y }, { x: X, y: Y + cote }]);
      if (!active(lab, x, y + 1) && c.s) segments.push([{ x: X, y: Y + cote }, { x: X + cote, y: Y + cote }]);
      if (!active(lab, x + 1, y) && c.e) segments.push([{ x: X + cote, y: Y }, { x: X + cote, y: Y + cote }]);
    }
  }
  return segments;
}

/** Tracé SVG des murs (attribut d), dans l'ordre de murs. */
export function tracerMurs(lab: Labyrinthe, grille: Grille): string {
  return murs(lab, grille).map(([a, b]) => (a.y === b.y ? `M${a.x} ${a.y}h${b.x - a.x}` : `M${a.x} ${a.y}v${b.y - a.y}`)).join('');
}

/** Centre d'une case dans le SVG. */
export function centre({ colonnes }: Labyrinthe, { cote, ox, oy }: Grille, i: number): Point {
  return { x: ox + (i % colonnes) * cote + cote / 2, y: oy + Math.floor(i / colonnes) * cote + cote / 2 };
}

/** Point du bord d'une case, du côté donné. */
export function bord(lab: Labyrinthe, grille: Grille, i: number, cote: Direction): Point {
  const c = centre(lab, grille, i);
  const d = grille.cote / 2;
  return { w: { x: c.x - d, y: c.y }, e: { x: c.x + d, y: c.y }, n: { x: c.x, y: c.y - d }, s: { x: c.x, y: c.y + d } }[cote];
}

/** Cases de la forme. */
export function casesActives(lab: Labyrinthe): number[] {
  return lab.actives.map((a, i) => (a ? i : -1)).filter((i) => i >= 0);
}

/** Couloirs : segments entre les centres des cases reliées, plus l'entrée et la sortie (jusqu'au bord de leur case). */
export function couloirs(lab: Labyrinthe, grille: Grille): [Point, Point][] {
  const { colonnes, cellules } = lab;
  const segments: [Point, Point][] = [];
  segments.push([bord(lab, grille, lab.entree, lab.cotes.entree), centre(lab, grille, lab.entree)]);
  cellules.forEach((c, i) => {
    if (!lab.actives[i]) return;
    if (!c.e && i % colonnes < colonnes - 1) segments.push([centre(lab, grille, i), centre(lab, grille, i + 1)]);
    if (!c.s && i + colonnes < cellules.length) segments.push([centre(lab, grille, i), centre(lab, grille, i + colonnes)]);
  });
  segments.push([centre(lab, grille, lab.sortie), bord(lab, grille, lab.sortie, lab.cotes.sortie)]);
  return segments;
}

/** Impasses : cases fermées sur trois côtés, hors entrée et sortie (jamais sur le bon chemin). */
export function impasses(lab: Labyrinthe): number[] {
  return lab.cellules
    .map((c, i) => ({ i, murs: [c.n, c.e, c.s, c.w].filter(Boolean).length }))
    .filter(({ i, murs }) => lab.actives[i] && murs === 3 && i !== lab.entree && i !== lab.sortie)
    .map(({ i }) => i);
}

/** Le bon chemin : les cases de l'entrée à la sortie, dans l'ordre. */
export function chemin(lab: Labyrinthe): number[] {
  const { colonnes, cellules } = lab;
  const precedente = new Map<number, number>([[lab.entree, -1]]);
  const file = [lab.entree];
  while (file.length) {
    const i = file.shift()!;
    if (i === lab.sortie) break;
    const c = cellules[i];
    const voisines = [
      !c.n && i - colonnes, !c.s && i + colonnes,
      !c.w && i % colonnes > 0 && i - 1, !c.e && i % colonnes < colonnes - 1 && i + 1,
    ].filter((j): j is number => typeof j === 'number' && j >= 0 && j < cellules.length && lab.actives[j]);
    for (const j of voisines) {
      if (!precedente.has(j)) { precedente.set(j, i); file.push(j); }
    }
  }
  const trajet: number[] = [];
  for (let i = lab.sortie; i !== -1; i = precedente.get(i) ?? -1) trajet.unshift(i);
  return trajet;
}
