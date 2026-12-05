/* Dessins du thème Noël, partagés par les prototypes de Mathieu et de Clara.
   Même forme que OBJ dans les prototypes d'Halloween : chaque dessin renvoie du SVG,
   l = version à colorier (fonds blancs, traits gardés). Couleurs : variables de couleurs.css. */

export const T = 'var(--trait)';
export const C = (c, l) => (l ? 'var(--papier)' : c);
export const place = (c, x, y, w, h, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${c}</svg>`;

const f1 = (n) => n.toFixed(1);

/* ---------- Semaine 1 : la forêt en hiver ---------- */
function sapin(l = false) {
  return `<rect x="43" y="88" width="14" height="16" fill="${C('var(--bois)', l)}" stroke="${T}" stroke-width="3"/>
  <path d="M50 6 L24 40 H36 L16 66 H32 L10 92 H90 L68 66 H84 L64 40 H76 Z" fill="${C('var(--sapin)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`;
}

/* Options pour « trouve le même » : écharpe, boutons (nombre), nez ('carotte' ou 'rond'), bras. */
export function bonhommeDeNeige(o = {}, l = false) {
  const { echarpe = true, boutons = 3, nez = 'carotte', bras = true } = o;
  let s = '';
  if (bras) s += `<path d="M30 66 L10 50 M15 54 L8 47 M70 66 L90 50 M85 54 L92 47" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<circle cx="50" cy="80" r="25" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3"/>
  <circle cx="50" cy="38" r="18" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3"/>
  <circle cx="43" cy="33" r="2.8" fill="${T}"/><circle cx="57" cy="33" r="2.8" fill="${T}"/>
  <path d="M43 47 Q50 51 57 47" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/>`;
  s += nez === 'rond'
    ? `<circle cx="50" cy="40" r="3.6" fill="${C('var(--carotte)', l)}" stroke="${T}" stroke-width="2"/>`
    : `<path d="M50 37 L66 41 L50 44 Z" fill="${C('var(--carotte)', l)}" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
  if (echarpe) s += `<path d="M33 53 Q50 61 67 53 L67 60 Q50 68 33 60 Z" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M57 62 L60 78 L68 76 L64 61 Z" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="2.6" stroke-linejoin="round"/>`;
  for (let i = 0; i < boutons; i++) s += `<circle cx="50" cy="${70 + i * 11}" r="3.4" fill="${T}"/>`;
  return s;
}

function flocon(l = false) {
  let p = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2, x = 50 + 40 * Math.cos(a), y = 50 + 40 * Math.sin(a);
    const bx = 50 + 24 * Math.cos(a), by = 50 + 24 * Math.sin(a);
    p += `M50 50 L${f1(x)} ${f1(y)}`;
    for (const d of [-0.7, 0.7]) p += `M${f1(bx)} ${f1(by)} L${f1(bx + 13 * Math.cos(a + d))} ${f1(by + 13 * Math.sin(a + d))}`;
  }
  // Trait épais puis intérieur clair : des branches assez larges pour être coloriées.
  return `<path d="${p}" fill="none" stroke="${T}" stroke-width="12" stroke-linecap="round"/>
  <path d="${p}" fill="none" stroke="${C('var(--glace)', l)}" stroke-width="6" stroke-linecap="round"/>`;
}

function bonnet(l = false) {
  return `<path d="M18 66 Q18 24 50 20 Q82 24 82 66 Z" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M30 34 Q50 26 70 34 M22 50 Q50 40 78 50" fill="none" stroke="${T}" stroke-width="2.4"/>
  <rect x="12" y="62" width="76" height="17" rx="8" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3"/>
  <circle cx="50" cy="15" r="10" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3"/>`;
}

function etoile(l = false) {
  const pts = [...Array(10)].map((_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 19 : 46;
    return `${f1(50 + r * Math.cos(a))} ${f1(54 + r * Math.sin(a))}`;
  });
  return `<path d="M${pts.join(' L')} Z" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`;
}

function boule(l = false) {
  return `<path d="M45 10 Q50 0 55 10" fill="none" stroke="${T}" stroke-width="2.6"/>
  <rect x="41" y="10" width="18" height="12" rx="2" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="2.6"/>
  <circle cx="50" cy="58" r="35" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3"/>
  <path d="M17 50 Q33 42 50 50 T83 50 M17 66 Q33 58 50 66 T83 66" fill="none" stroke="${T}" stroke-width="2.4"/>`;
}

/* ---------- Semaine 2 : chez le Père Noël ---------- */
function pereNoel(l = false) {
  return `<path d="M22 42 Q34 6 70 14 L84 34 Q66 24 58 42 Z" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="84" cy="36" r="7" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3"/>
  <circle cx="50" cy="60" r="20" fill="${C('var(--peau)', l)}" stroke="${T}" stroke-width="3"/>
  <rect x="18" y="37" width="64" height="13" rx="6.5" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3"/>
  <circle cx="43" cy="57" r="2.8" fill="${T}"/><circle cx="57" cy="57" r="2.8" fill="${T}"/>
  <path d="M28 62 Q28 96 50 98 Q72 96 72 62 Q66 74 50 74 Q34 74 28 62 Z" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 70 Q42 63 33 70 Q42 76 50 70 Q58 76 67 70 Q58 63 50 70 Z" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="50" cy="65" r="4" fill="${C('var(--peau)', l)}" stroke="${T}" stroke-width="2.4"/>`;
}

/* Options pour « trouve le même » : nœud, motif ('uni', 'rayures' ou 'pois'), étiquette. */
export function cadeau(o = {}, l = false) {
  const { noeud = true, motif = 'uni', etiquette = false } = o;
  let s = `<rect x="14" y="42" width="72" height="52" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3"/>`;
  if (motif === 'rayures') s += `<path d="M24 42 V94 M34 42 V94 M66 42 V94 M76 42 V94" stroke="${T}" stroke-width="2.4"/>`;
  if (motif === 'pois') for (const [x, y] of [[26, 54], [32, 80], [72, 56], [76, 82], [22, 70], [68, 72]]) {
    s += `<circle cx="${x}" cy="${y}" r="3.6" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="2"/>`;
  }
  s += `<rect x="10" y="30" width="80" height="14" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3"/>
  <rect x="44" y="30" width="12" height="64" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="2.6"/>`;
  if (noeud) s += `<path d="M50 30 Q34 8 25 20 Q28 32 50 30 Q72 32 75 20 Q66 8 50 30 Z" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="50" cy="30" r="4" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="2.4"/>`;
  if (etiquette) s += `<path d="M62 56 L80 52 L84 66 L66 70 Z" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M62 56 Q58 50 56 46" fill="none" stroke="${T}" stroke-width="1.8"/><circle cx="66" cy="57" r="1.6" fill="${T}"/>`;
  return s;
}

/* Options pour « trouve le même » : bois, nez ('rouge' ou 'noir'), collier. */
export function renne(o = {}, l = false) {
  const { bois = true, nez = 'rouge', collier = true } = o;
  let s = '';
  if (bois) {
    const p = 'M40 32 L31 8 M34 20 L22 15 M32 13 L27 4 M60 32 L69 8 M66 20 L78 15 M68 13 L73 4';
    s += `<path d="${p}" fill="none" stroke="${T}" stroke-width="9" stroke-linecap="round"/>
  <path d="${p}" fill="none" stroke="${C('var(--bois-clair)', l)}" stroke-width="4" stroke-linecap="round"/>`;
  }
  s += `<ellipse cx="26" cy="42" rx="11" ry="5.5" transform="rotate(-25 26 42)" fill="${C('var(--bois)', l)}" stroke="${T}" stroke-width="2.6"/>
  <ellipse cx="74" cy="42" rx="11" ry="5.5" transform="rotate(25 74 42)" fill="${C('var(--bois)', l)}" stroke="${T}" stroke-width="2.6"/>
  <path d="M34 36 Q50 26 66 36 Q72 56 62 76 Q56 90 50 90 Q44 90 38 76 Q28 56 34 36 Z" fill="${C('var(--bois)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="50" cy="78" rx="13" ry="10" fill="${C('var(--bois-clair)', l)}" stroke="${T}" stroke-width="2.6"/>
  <circle cx="42" cy="52" r="3.2" fill="${T}"/><circle cx="58" cy="52" r="3.2" fill="${T}"/>`;
  s += nez === 'noir'
    ? `<ellipse cx="50" cy="72" rx="5" ry="4" fill="${T}"/>`
    : `<circle cx="50" cy="72" r="6" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="2.4"/>`;
  if (collier) s += `<path d="M36 88 Q50 98 64 88" fill="none" stroke="${T}" stroke-width="9" stroke-linecap="round"/>
  <path d="M36 88 Q50 98 64 88" fill="none" stroke="${C('var(--rouge)', l)}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="50" cy="97" r="4.5" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="2.4"/>`;
  return s;
}

function traineau(l = false) {
  return `<path d="M24 84 V70 M64 84 V70" stroke="${T}" stroke-width="4"/>
  <path d="M8 84 H80 Q94 84 92 70" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
  <path d="M14 72 H76 Q86 72 88 56 L88 40 Q76 42 72 52 H24 Q14 52 14 62 Z" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M20 63 H80" fill="none" stroke="${T}" stroke-width="2.4" stroke-dasharray="5 4"/>`;
}

function chaussette(l = false) {
  return `<path d="M36 22 H64 V60 L80 70 Q90 78 84 88 Q78 96 66 92 L42 80 Q34 76 36 66 Z" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M70 64 Q76 74 70 90 M36 44 H64" fill="none" stroke="${T}" stroke-width="2.4"/>
  <path d="M38 12 Q30 2 40 4" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="32" y="10" width="36" height="16" rx="3" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="3"/>`;
}

function sucreDOrge(l = false) {
  const p = 'M42 94 V38 Q42 14 60 14 Q78 14 78 32';
  // Rayures rouges en couleur ; à colorier, de fines barres marquent le bord de chaque rayure.
  const rayures = l
    ? `<path d="${p}" fill="none" stroke="${T}" stroke-width="11" stroke-dasharray="1.6 5.4"/>`
    : `<path d="${p}" fill="none" stroke="var(--rouge)" stroke-width="11" stroke-dasharray="7 7"/>`;
  // Cadre invisible : le filtre des ombres mesure la forme sans l'épaisseur du trait, et couperait la canne.
  return `<rect x="30" y="2" width="60" height="104" fill="none"/>
  <path d="${p}" fill="none" stroke="${T}" stroke-width="17" stroke-linecap="round"/>
  <path d="${p}" fill="none" stroke="${C('var(--neige)', l)}" stroke-width="11" stroke-linecap="round"/>
  ${rayures}`;
}

/* Arrivée de labyrinthe, n'est pas un mot du cahier. */
function chalet(l = false) {
  return `<rect x="64" y="18" width="11" height="22" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="2.6"/>
  <rect x="20" y="46" width="60" height="46" fill="${C('var(--bois-clair)', l)}" stroke="${T}" stroke-width="3"/>
  <path d="M10 50 L50 16 L90 50 Z" fill="${C('var(--rouge)', l)}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M24 38 L50 16 L76 38 Q70 34 64 38 Q57 32 50 37 Q43 32 36 38 Q30 34 24 38 Z" fill="${C('var(--neige)', l)}" stroke="${T}" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="42" y="66" width="16" height="26" rx="2" fill="${C('var(--sapin)', l)}" stroke="${T}" stroke-width="2.6"/>
  <rect x="26" y="58" width="12" height="12" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="2.4"/>
  <rect x="62" y="58" width="12" height="12" fill="${C('var(--or)', l)}" stroke="${T}" stroke-width="2.4"/>
  <path d="M32 58 V70 M26 64 H38 M68 58 V70 M62 64 H74" stroke="${T}" stroke-width="1.8"/>`;
}

/* vb : cadre du dessin ; min, pl, art, fem : pour les consignes (« Entoure toutes les étoiles. »). */
export const OBJ = {
  sapin:           { f: sapin, vb: '0 0 100 108', min: 'sapin', pl: 'sapins', art: 'le' },
  bonhommeDeNeige: { f: (l) => bonhommeDeNeige({}, l), vb: '0 14 100 96', min: 'bonhomme de neige', pl: 'bonshommes de neige', art: 'le' },
  flocon:          { f: flocon, vb: '0 0 100 100', min: 'flocon', pl: 'flocons', art: 'le' },
  bonnet:          { f: bonnet, vb: '0 0 100 84', min: 'bonnet', pl: 'bonnets', art: 'le' },
  etoile:          { f: etoile, vb: '0 0 100 100', min: 'étoile', pl: 'étoiles', art: "l'", fem: true },
  boule:           { f: boule, vb: '0 -2 100 100', min: 'boule', pl: 'boules', art: 'la', fem: true },
  pereNoel:        { f: pereNoel, vb: '0 4 100 98', min: 'Père Noël', pl: 'Pères Noël', art: 'le' },
  cadeau:          { f: (l) => cadeau({}, l), vb: '0 4 100 94', min: 'cadeau', pl: 'cadeaux', art: 'le' },
  renne:           { f: (l) => renne({}, l), vb: '0 0 100 104', min: 'renne', pl: 'rennes', art: 'le' },
  traineau:        { f: traineau, vb: '0 34 100 56', min: 'traîneau', pl: 'traîneaux', art: 'le' },
  chaussette:      { f: chaussette, vb: '0 0 100 100', min: 'chaussette', pl: 'chaussettes', art: 'la', fem: true },
  sucreDOrge:      { f: sucreDOrge, vb: '0 0 100 104', min: "sucre d'orge", pl: "sucres d'orge", art: 'le' },
  chalet:          { f: chalet, vb: '0 8 100 90', min: 'chalet', pl: 'chalets', art: 'le' },
};

export const dessin = (k, x, y, w, h, l = false) => place(OBJ[k].f(l), x, y, w, h, OBJ[k].vb);
