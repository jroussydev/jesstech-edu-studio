// Lettres à repasser, tracées d'un seul trait (squelette de la lettre, pas le contour d'une police),
// portées de reference/noel/lettres.js. Chaque lettre : [largeur, traits]. Chaque trait est un chemin SVG
// qui commence par « M x y » : c'est là que l'enfant pose son crayon (point vert). Ordre et sens des traits
// de l'écriture scolaire : de haut en bas, de gauche à droite, les ronds dans le sens inverse des aiguilles d'une montre.
// Capitales : hauteur 100 (ligne de base y = 100), accents jusqu'à y = -28.
// Minuscules : hauteur d'x 50 (de y = 50 à 100), hampes jusqu'à y = 0, jambages jusqu'à y = 130.

type Glyphe = [number, string[]];

const MAJ: Record<string, Glyphe> = {
  A: [70, ['M35 0 L0 100', 'M35 0 L70 100', 'M14 62 H56']],
  B: [62, ['M0 0 V100', 'M0 0 H30 C56 0 56 50 30 50 H0', 'M0 50 H34 C62 50 62 100 34 100 H0']],
  C: [64, ['M62 16 C50 0 0 -4 0 50 C0 104 50 100 62 84']],
  D: [64, ['M0 0 V100', 'M0 0 H24 C70 0 70 100 24 100 H0']],
  E: [52, ['M0 0 V100', 'M0 0 H52', 'M0 50 H44', 'M0 100 H52']],
  F: [50, ['M0 0 V100', 'M0 0 H50', 'M0 50 H42']],
  H: [62, ['M0 0 V100', 'M62 0 V100', 'M0 50 H62']],
  I: [0, ['M0 0 V100']],
  J: [44, ['M44 0 V70 C44 104 0 104 0 76']],
  L: [50, ['M0 0 V100 H50']],
  M: [76, ['M0 100 V0 L38 62 L76 0 V100']],
  N: [62, ['M0 100 V0 L62 100 V0']],
  O: [76, ['M38 0 C10 0 0 25 0 50 C0 75 10 100 38 100 C66 100 76 75 76 50 C76 25 66 0 38 0']],
  P: [56, ['M0 0 V100', 'M0 0 H28 C56 0 56 54 28 54 H0']],
  R: [60, ['M0 0 V100', 'M0 0 H28 C56 0 56 54 28 54 H0', 'M26 54 L60 100']],
  S: [56, ['M54 14 C46 0 4 -4 4 24 C4 50 56 46 56 74 C56 104 8 102 0 86']],
  T: [56, ['M0 0 H56', 'M28 0 V100']],
  U: [62, ['M0 0 V62 C0 104 62 104 62 62 V0']],
  X: [62, ['M0 0 L62 100', 'M62 0 L0 100']],
  Y: [64, ['M0 0 L32 50', 'M64 0 L32 50 V100']],
};
MAJ['É'] = [52, [...MAJ.E[1], 'M34 -26 L22 -10']];
MAJ['Ë'] = [52, [...MAJ.E[1], 'M16 -22 V-14', 'M36 -22 V-14']];
MAJ['Î'] = [0, [...MAJ.I[1], 'M-11 -10 L0 -24 L11 -10']];

const MIN: Record<string, Glyphe> = {
  a: [44, ['M42 58 C34 46 0 46 0 76 C0 104 38 104 42 86', 'M44 50 V100']],
  c: [42, ['M42 58 C34 46 0 46 0 76 C0 104 34 106 42 92']],
  d: [44, ['M42 58 C34 46 0 46 0 76 C0 104 38 104 42 86', 'M44 0 V100']],
  e: [44, ['M2 76 H44 C44 50 0 44 0 76 C0 104 34 106 42 92']],
  h: [42, ['M0 0 V100', 'M0 70 C4 46 42 44 42 70 V100']],
  i: [0, ['M0 50 V100', 'M0 30 V35']],
  l: [0, ['M0 0 V100']],
  n: [42, ['M0 50 V100', 'M0 70 C4 46 42 44 42 70 V100']],
  o: [48, ['M24 50 C6 50 0 64 0 75 C0 88 6 100 24 100 C42 100 48 88 48 75 C48 64 42 50 24 50']],
  p: [44, ['M0 50 V130', 'M0 66 C6 48 44 46 44 75 C44 104 6 104 0 86']],
  r: [30, ['M0 50 V100', 'M0 70 C4 52 18 48 30 52']],
  s: [36, ['M34 56 C28 48 2 46 2 62 C2 78 36 72 36 88 C36 104 6 104 0 94']],
  t: [28, ['M10 18 V90 C10 102 22 102 28 96', 'M0 50 H26']],
  u: [42, ['M0 50 V80 C0 104 42 104 42 80', 'M42 50 V100']],
};
MIN['ë'] = [44, [...MIN.e[1], 'M12 32 V38', 'M32 32 V38']];
MIN['î'] = [0, ['M0 50 V100', 'M-10 40 L0 27 L10 40']];

/** Espace entre deux lettres, en unités de lettre. */
const ECART = { maj: 28, min: 18 };

/** Hauteur d'une ligne en unités de lettre, et place de la ligne de base sous son haut. */
export const HAUTEUR_LIGNE = {
  capitales: { dessus: 28, hauteur: 128 },     // accents de -28 à la ligne de base 100
  minuscules: { dessus: 0, hauteur: 130 },     // hampes de 0 au jambage 130
};

function glyphe(c: string, minuscules: boolean): Glyphe {
  const g = (minuscules && MIN[c]) || MAJ[c] || MAJ[c.toUpperCase()];
  if (!g) throw new Error(`Lettre à repasser inconnue : « ${c} »`);
  return g;
}

/** Largeur d'une ligne, en unités de lettre. */
export function largeurMot(texte: string, minuscules: boolean): number {
  const ecart = minuscules ? ECART.min : ECART.maj;
  return [...texte].reduce((t, c, i) => t + glyphe(c, minuscules)[0] + (i ? ecart : 0), 0);
}

/** Un trait d'une lettre : son chemin, décalé de dx dans le mot, et son point de départ. */
export interface Trait { d: string; dx: number; depart: { x: number; y: number } }

/** Les traits d'un mot, lettre après lettre, en unités de lettre. */
export function traitsDuMot(texte: string, minuscules: boolean): Trait[] {
  const ecart = minuscules ? ECART.min : ECART.maj;
  const traits: Trait[] = [];
  let cx = 0;
  [...texte].forEach((c, i) => {
    if (i) cx += ecart;
    const [largeur, chemins] = glyphe(c, minuscules);
    for (const d of chemins) {
      const [, px, py] = d.match(/^M(-?[\d.]+) (-?[\d.]+)/)!;
      traits.push({ d, dx: cx, depart: { x: cx + Number(px), y: Number(py) } });
    }
    cx += largeur;
  });
  return traits;
}

/** Lettres que l'on sait tracer : un mot qui en contient d'autres ne peut pas être repassé. */
export function peutRepasser(texte: string, minuscules: boolean): boolean {
  return [...texte].every((c) => Boolean((minuscules && MIN[c]) || MAJ[c] || MAJ[c.toUpperCase()]));
}
