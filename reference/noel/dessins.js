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

/* vb : cadre du dessin ; min, pl, art : pour les consignes (« Entoure le nombre de sapins. »). */
export const OBJ = {
  sapin:           { f: sapin, vb: '0 0 100 108', min: 'sapin', pl: 'sapins', art: 'le' },
  bonhommeDeNeige: { f: (l) => bonhommeDeNeige({}, l), vb: '0 14 100 96', min: 'bonhomme de neige', pl: 'bonshommes de neige', art: 'le' },
  flocon:          { f: flocon, vb: '0 0 100 100', min: 'flocon', pl: 'flocons', art: 'le' },
  bonnet:          { f: bonnet, vb: '0 0 100 84', min: 'bonnet', pl: 'bonnets', art: 'le' },
  etoile:          { f: etoile, vb: '0 0 100 100', min: 'étoile', pl: 'étoiles', art: "l'" },
  boule:           { f: boule, vb: '0 -2 100 100', min: 'boule', pl: 'boules', art: 'la' },
  chalet:          { f: chalet, vb: '0 8 100 90', min: 'chalet', pl: 'chalets', art: 'le' },
};

export const dessin = (k, x, y, w, h, l = false) => place(OBJ[k].f(l), x, y, w, h, OBJ[k].vb);
