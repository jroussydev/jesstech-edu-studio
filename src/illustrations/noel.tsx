// Dessins du thème Noël, portés de reference/noel/dessins.js (mêmes tracés, mêmes cadres).
// aColorier : fonds blancs, traits gardés. Couleurs : variables de tokens.css uniquement.
import { remplir, TRAIT } from './trait.ts';

interface DessinProps {
  aColorier?: boolean;
}

const f1 = (n: number) => n.toFixed(1);

/* ---------- Semaine 1 : la forêt en hiver ---------- */

export function Sapin({ aColorier = false }: DessinProps) {
  return (
    <>
      <rect x="43" y="88" width="14" height="16" fill={remplir('var(--bois)', aColorier)} stroke={TRAIT} strokeWidth="3" />
      <path d="M50 6 L24 40 H36 L16 66 H32 L10 92 H90 L68 66 H84 L64 40 H76 Z" fill={remplir('var(--sapin)', aColorier)} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
    </>
  );
}

// Les détails qui changent d'un bonhomme à l'autre (« trouve le même »).
export interface OptionsBonhomme {
  echarpe?: boolean;
  boutons?: number;
  nez?: 'carotte' | 'rond';
  bras?: boolean;
}

export function BonhommeDeNeige({ echarpe = true, boutons = 3, nez = 'carotte', bras = true, aColorier = false }: OptionsBonhomme & DessinProps) {
  const rouge = remplir('var(--rouge)', aColorier);
  return (
    <>
      {bras && <path d="M30 66 L10 50 M15 54 L8 47 M70 66 L90 50 M85 54 L92 47" fill="none" stroke={TRAIT} strokeWidth="3" strokeLinecap="round" />}
      <circle cx="50" cy="80" r="25" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="3" />
      <circle cx="50" cy="38" r="18" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="3" />
      <circle cx="43" cy="33" r="2.8" fill={TRAIT} />
      <circle cx="57" cy="33" r="2.8" fill={TRAIT} />
      <path d="M43 47 Q50 51 57 47" fill="none" stroke={TRAIT} strokeWidth="2.4" strokeLinecap="round" />
      {nez === 'rond'
        ? <circle cx="50" cy="40" r="3.6" fill={remplir('var(--carotte)', aColorier)} stroke={TRAIT} strokeWidth="2" />
        : <path d="M50 37 L66 41 L50 44 Z" fill={remplir('var(--carotte)', aColorier)} stroke={TRAIT} strokeWidth="2.2" strokeLinejoin="round" />}
      {echarpe && (
        <>
          <path d="M33 53 Q50 61 67 53 L67 60 Q50 68 33 60 Z" fill={rouge} stroke={TRAIT} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M57 62 L60 78 L68 76 L64 61 Z" fill={rouge} stroke={TRAIT} strokeWidth="2.6" strokeLinejoin="round" />
        </>
      )}
      {Array.from({ length: boutons }, (_, i) => <circle key={i} cx="50" cy={70 + i * 11} r="3.4" fill={TRAIT} />)}
    </>
  );
}

export function Flocon({ aColorier = false }: DessinProps) {
  let p = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const bx = 50 + 24 * Math.cos(a);
    const by = 50 + 24 * Math.sin(a);
    p += `M50 50 L${f1(50 + 40 * Math.cos(a))} ${f1(50 + 40 * Math.sin(a))}`;
    for (const d of [-0.7, 0.7]) p += `M${f1(bx)} ${f1(by)} L${f1(bx + 13 * Math.cos(a + d))} ${f1(by + 13 * Math.sin(a + d))}`;
  }
  // Trait épais puis intérieur clair : des branches assez larges pour être coloriées.
  return (
    <>
      <path d={p} fill="none" stroke={TRAIT} strokeWidth="12" strokeLinecap="round" />
      <path d={p} fill="none" stroke={remplir('var(--glace)', aColorier)} strokeWidth="6" strokeLinecap="round" />
    </>
  );
}

export function Bonnet({ aColorier = false }: DessinProps) {
  return (
    <>
      <path d="M18 66 Q18 24 50 20 Q82 24 82 66 Z" fill={remplir('var(--rouge)', aColorier)} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
      <path d="M30 34 Q50 26 70 34 M22 50 Q50 40 78 50" fill="none" stroke={TRAIT} strokeWidth="2.4" />
      <rect x="12" y="62" width="76" height="17" rx="8" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="3" />
      <circle cx="50" cy="15" r="10" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="3" />
    </>
  );
}

export function Etoile({ aColorier = false }: DessinProps) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 ? 19 : 46;
    return `${f1(50 + r * Math.cos(a))} ${f1(54 + r * Math.sin(a))}`;
  });
  return <path d={`M${points.join(' L')} Z`} fill={remplir('var(--or)', aColorier)} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />;
}

export function Boule({ aColorier = false }: DessinProps) {
  return (
    <>
      <path d="M45 10 Q50 0 55 10" fill="none" stroke={TRAIT} strokeWidth="2.6" />
      <rect x="41" y="10" width="18" height="12" rx="2" fill={remplir('var(--or)', aColorier)} stroke={TRAIT} strokeWidth="2.6" />
      <circle cx="50" cy="58" r="35" fill={remplir('var(--rouge)', aColorier)} stroke={TRAIT} strokeWidth="3" />
      <path d="M17 50 Q33 42 50 50 T83 50 M17 66 Q33 58 50 66 T83 66" fill="none" stroke={TRAIT} strokeWidth="2.4" />
    </>
  );
}

/* ---------- Semaine 2 : chez le Père Noël ---------- */

export function PereNoel({ aColorier = false }: DessinProps) {
  const neige = remplir('var(--neige)', aColorier);
  const peau = remplir('var(--peau)', aColorier);
  return (
    <>
      <path d="M22 42 Q34 6 70 14 L84 34 Q66 24 58 42 Z" fill={remplir('var(--rouge)', aColorier)} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="84" cy="36" r="7" fill={neige} stroke={TRAIT} strokeWidth="3" />
      <circle cx="50" cy="60" r="20" fill={peau} stroke={TRAIT} strokeWidth="3" />
      <rect x="18" y="37" width="64" height="13" rx="6.5" fill={neige} stroke={TRAIT} strokeWidth="3" />
      <circle cx="43" cy="57" r="2.8" fill={TRAIT} />
      <circle cx="57" cy="57" r="2.8" fill={TRAIT} />
      <path d="M28 62 Q28 96 50 98 Q72 96 72 62 Q66 74 50 74 Q34 74 28 62 Z" fill={neige} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 70 Q42 63 33 70 Q42 76 50 70 Q58 76 67 70 Q58 63 50 70 Z" fill={neige} stroke={TRAIT} strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="50" cy="65" r="4" fill={peau} stroke={TRAIT} strokeWidth="2.4" />
    </>
  );
}

export interface OptionsCadeau {
  noeud?: boolean;
  motif?: 'uni' | 'rayures' | 'pois';
  etiquette?: boolean;
}

const POIS = [[26, 54], [32, 80], [72, 56], [76, 82], [22, 70], [68, 72]];

export function Cadeau({ noeud = true, motif = 'uni', etiquette = false, aColorier = false }: OptionsCadeau & DessinProps) {
  const rouge = remplir('var(--rouge)', aColorier);
  const or = remplir('var(--or)', aColorier);
  return (
    <>
      <rect x="14" y="42" width="72" height="52" fill={rouge} stroke={TRAIT} strokeWidth="3" />
      {motif === 'rayures' && <path d="M24 42 V94 M34 42 V94 M66 42 V94 M76 42 V94" stroke={TRAIT} strokeWidth="2.4" />}
      {motif === 'pois' && POIS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="2" />
      ))}
      <rect x="10" y="30" width="80" height="14" fill={rouge} stroke={TRAIT} strokeWidth="3" />
      <rect x="44" y="30" width="12" height="64" fill={or} stroke={TRAIT} strokeWidth="2.6" />
      {noeud && (
        <>
          <path d="M50 30 Q34 8 25 20 Q28 32 50 30 Q72 32 75 20 Q66 8 50 30 Z" fill={or} stroke={TRAIT} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="50" cy="30" r="4" fill={or} stroke={TRAIT} strokeWidth="2.4" />
        </>
      )}
      {etiquette && (
        <>
          <path d="M62 56 L80 52 L84 66 L66 70 Z" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M62 56 Q58 50 56 46" fill="none" stroke={TRAIT} strokeWidth="1.8" />
          <circle cx="66" cy="57" r="1.6" fill={TRAIT} />
        </>
      )}
    </>
  );
}

export interface OptionsRenne {
  bois?: boolean;
  nez?: 'rouge' | 'noir';
  collier?: boolean;
}

const BOIS = 'M40 32 L31 8 M34 20 L22 15 M32 13 L27 4 M60 32 L69 8 M66 20 L78 15 M68 13 L73 4';
const COLLIER = 'M36 88 Q50 98 64 88';

export function Renne({ bois = true, nez = 'rouge', collier = true, aColorier = false }: OptionsRenne & DessinProps) {
  const brun = remplir('var(--bois)', aColorier);
  const clair = remplir('var(--bois-clair)', aColorier);
  return (
    <>
      {bois && (
        <>
          <path d={BOIS} fill="none" stroke={TRAIT} strokeWidth="9" strokeLinecap="round" />
          <path d={BOIS} fill="none" stroke={clair} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="26" cy="42" rx="11" ry="5.5" transform="rotate(-25 26 42)" fill={brun} stroke={TRAIT} strokeWidth="2.6" />
      <ellipse cx="74" cy="42" rx="11" ry="5.5" transform="rotate(25 74 42)" fill={brun} stroke={TRAIT} strokeWidth="2.6" />
      <path d="M34 36 Q50 26 66 36 Q72 56 62 76 Q56 90 50 90 Q44 90 38 76 Q28 56 34 36 Z" fill={brun} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="50" cy="78" rx="13" ry="10" fill={clair} stroke={TRAIT} strokeWidth="2.6" />
      <circle cx="42" cy="52" r="3.2" fill={TRAIT} />
      <circle cx="58" cy="52" r="3.2" fill={TRAIT} />
      {nez === 'noir'
        ? <ellipse cx="50" cy="72" rx="5" ry="4" fill={TRAIT} />
        : <circle cx="50" cy="72" r="6" fill={remplir('var(--rouge)', aColorier)} stroke={TRAIT} strokeWidth="2.4" />}
      {collier && (
        <>
          <path d={COLLIER} fill="none" stroke={TRAIT} strokeWidth="9" strokeLinecap="round" />
          <path d={COLLIER} fill="none" stroke={remplir('var(--rouge)', aColorier)} strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="97" r="4.5" fill={remplir('var(--or)', aColorier)} stroke={TRAIT} strokeWidth="2.4" />
        </>
      )}
    </>
  );
}

export function Traineau({ aColorier = false }: DessinProps) {
  return (
    <>
      <path d="M24 84 V70 M64 84 V70" stroke={TRAIT} strokeWidth="4" />
      <path d="M8 84 H80 Q94 84 92 70" fill="none" stroke={TRAIT} strokeWidth="5" strokeLinecap="round" />
      <path d="M14 72 H76 Q86 72 88 56 L88 40 Q76 42 72 52 H24 Q14 52 14 62 Z" fill={remplir('var(--rouge)', aColorier)} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
      <path d="M20 63 H80" fill="none" stroke={TRAIT} strokeWidth="2.4" strokeDasharray="5 4" />
    </>
  );
}

export function Chaussette({ aColorier = false }: DessinProps) {
  return (
    <>
      <path d="M36 22 H64 V60 L80 70 Q90 78 84 88 Q78 96 66 92 L42 80 Q34 76 36 66 Z" fill={remplir('var(--rouge)', aColorier)} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
      <path d="M70 64 Q76 74 70 90 M36 44 H64" fill="none" stroke={TRAIT} strokeWidth="2.4" />
      <path d="M38 12 Q30 2 40 4" fill="none" stroke={TRAIT} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="32" y="10" width="36" height="16" rx="3" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="3" />
    </>
  );
}

const CANNE = 'M42 94 V38 Q42 14 60 14 Q78 14 78 32';

export function SucreDOrge({ aColorier = false }: DessinProps) {
  return (
    <>
      {/* Cadre invisible : un filtre d'ombre mesure la forme sans l'épaisseur du trait, et couperait la canne. */}
      <rect x="30" y="2" width="60" height="104" fill="none" />
      <path d={CANNE} fill="none" stroke={TRAIT} strokeWidth="17" strokeLinecap="round" />
      <path d={CANNE} fill="none" stroke={remplir('var(--neige)', aColorier)} strokeWidth="11" strokeLinecap="round" />
      {/* Rayures rouges en couleur ; à colorier, de fines barres marquent le bord de chaque rayure. */}
      {aColorier
        ? <path d={CANNE} fill="none" stroke={TRAIT} strokeWidth="11" strokeDasharray="1.6 5.4" />
        : <path d={CANNE} fill="none" stroke="var(--rouge)" strokeWidth="11" strokeDasharray="7 7" />}
    </>
  );
}

/** Arrivée de labyrinthe : n'est pas un mot du cahier. */
export function Chalet({ aColorier = false }: DessinProps) {
  const rouge = remplir('var(--rouge)', aColorier);
  const or = remplir('var(--or)', aColorier);
  return (
    <>
      <rect x="64" y="18" width="11" height="22" fill={rouge} stroke={TRAIT} strokeWidth="2.6" />
      <rect x="20" y="46" width="60" height="46" fill={remplir('var(--bois-clair)', aColorier)} stroke={TRAIT} strokeWidth="3" />
      <path d="M10 50 L50 16 L90 50 Z" fill={rouge} stroke={TRAIT} strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 38 L50 16 L76 38 Q70 34 64 38 Q57 32 50 37 Q43 32 36 38 Q30 34 24 38 Z" fill={remplir('var(--neige)', aColorier)} stroke={TRAIT} strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="42" y="66" width="16" height="26" rx="2" fill={remplir('var(--sapin)', aColorier)} stroke={TRAIT} strokeWidth="2.6" />
      <rect x="26" y="58" width="12" height="12" fill={or} stroke={TRAIT} strokeWidth="2.4" />
      <rect x="62" y="58" width="12" height="12" fill={or} stroke={TRAIT} strokeWidth="2.4" />
      <path d="M32 58 V70 M26 64 H38 M68 58 V70 M62 64 H74" stroke={TRAIT} strokeWidth="1.8" />
    </>
  );
}
