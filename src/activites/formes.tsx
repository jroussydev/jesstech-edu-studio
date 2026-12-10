import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';

// Formes communes aux activités, reprises du prototype (boite).

interface BoiteProps {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
}

/** Case arrondie où l'enfant entoure ou colle une réponse. */
export function Boite({ x, y, largeur, hauteur }: BoiteProps) {
  return <rect x={x} y={y} width={largeur} height={hauteur} rx="8" fill="var(--encadre)" stroke="var(--bois-fonce)" strokeWidth="1.6" />;
}

/** Point de départ ou d'arrivée d'un trait à relier. */
export function Point({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="4" fill="var(--bois-fonce)" />;
}

const GOMMETTES = ['var(--gommette-a)', 'var(--gommette-b)', 'var(--gommette-c)'];

/** Rond pointillé où coller une gommette ; la couleur tourne entre les trois gommettes du thème. */
export function Rond({ x, y, rayon, rang, trait = 2 }: { x: number; y: number; rayon: number; rang: number; trait?: number }) {
  const couleur = GOMMETTES[rang % 3];
  return (
    <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={rayon} fill={couleur} fillOpacity=".16" stroke={couleur} strokeWidth={trait} strokeDasharray="4 3" />
  );
}

/** Texte des dessins d'activité (Andika gras, couleur du trait). */
export function Texte({ x, y, taille, ancre = 'middle', children }: { x: number; y: number; taille: number; ancre?: 'start' | 'middle' | 'end'; children: string | number }) {
  return (
    <text x={x} y={y} textAnchor={ancre} fontSize={taille} fontWeight="700" fill={TRAIT} fontFamily="Andika, sans-serif">
      {children}
    </text>
  );
}

/** Chemin à suivre au doigt : une large route claire, des pointillés au milieu, un point de départ vert. */
export function Route({ d, largeur }: { d: string; largeur: number }) {
  const [, x, y] = /^M(\S+) (\S+)/.exec(d) ?? [];
  return (
    <>
      <path d={d} fill="none" stroke="var(--chemin)" strokeWidth={largeur} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="var(--bois-fonce)" strokeWidth="2.6" strokeDasharray="7 7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x} cy={y} r="6" fill="var(--sapin)" stroke={TRAIT} strokeWidth="2" />
    </>
  );
}

/** Ligne de séparation entre la question et les réponses. */
export function Separateur({ x1, y1, x2, y2, epaisseur = 2.4 }: { x1: number; y1: number; x2: number; y2: number; epaisseur?: number }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--bois-fonce)" strokeWidth={epaisseur} strokeLinecap="round" />;
}

/** Filou dans le costume de la mission, placé dans un dessin d'activité. */
export function ImageFilou({ href, x, y, largeur, hauteur }: { href: string; x: number; y: number; largeur: number; hauteur: number }) {
  return <image href={href} x={x} y={y} width={largeur} height={hauteur} preserveAspectRatio="xMidYMid meet" style={{ filter: 'var(--image-filtre)' }} />;
}

/** Guirlande et amis de Filou en bas d'un grand jeu final (le dernier dessin est l'arrivée). */
export function Amis({ x, y, largeur, dessins }: { x: number; y: number; largeur: number; dessins: string[] }) {
  const n = dessins.length;
  const fanions = ['var(--rouge)', 'var(--or)', 'var(--sapin)'];
  return (
    <>
      <path d={`M${x} ${y} Q${x + largeur / 2} ${y + 12} ${x + largeur} ${y}`} fill="none" stroke="var(--bois-fonce)" strokeWidth="1.6" />
      {Array.from({ length: 7 }, (_, i) => {
        const fx = x + 8 + (i * (largeur - 16)) / 6;
        const fy = y + 4 + Math.sin((i / 6) * Math.PI) * 6;
        return <path key={i} d={`M${fx - 4} ${fy} L${fx + 4} ${fy} L${fx} ${fy + 8} Z`} fill={fanions[i % 3]} />;
      })}
      {dessins.map((cle, i) => (
        <Dessin key={i} cle={cle} x={x + 4 + (i * (largeur - 8)) / n} y={y + 18} largeur={largeur / (n + 0.4)} hauteur={largeur / (n + 0.4)} />
      ))}
    </>
  );
}

/** Pastille de couleur (a, b ou c : les trois gommettes du thème). La couleur se double d'un motif (uni, rayé,
    à pois) pour rester lisible en noir et blanc. `pale` : fond clair où coller la gommette de cette couleur. */
export function Pastille({ couleur, x, y, taille, pale = false }: { couleur: string; x: number; y: number; taille: number; pale?: boolean }) {
  const cx = x + taille / 2;
  const cy = y + taille / 2;
  const r = taille * 0.42;
  const fond = `var(--gommette-${couleur})`;
  const marque = pale ? fond : 'var(--papier)';
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fond} fillOpacity={pale ? 0.3 : 1} stroke={pale ? fond : TRAIT} strokeWidth={pale ? 2.2 : 1.6} strokeDasharray={pale ? '4 3' : undefined} />
      {couleur === 'b' && [-0.45, 0, 0.45].map((d) => (
        <line key={d} x1={cx - r * Math.sqrt(1 - d * d) * 0.85} y1={cy + d * r} x2={cx + r * Math.sqrt(1 - d * d) * 0.85} y2={cy + d * r} stroke={marque} strokeWidth="2.6" />
      ))}
      {couleur === 'c' && [[-0.4, -0.35], [0.4, -0.35], [0, 0.1], [-0.4, 0.5], [0.4, 0.5]].map(([dx, dy], i) => (
        <circle key={i} cx={cx + dx * r} cy={cy + dy * r} r={r * 0.15} fill={marque} />
      ))}
    </g>
  );
}

/** Nombre à entourer, dans sa case (« compter »). */
export function Chiffre({ x, y, valeur }: { x: number; y: number; valeur: number }) {
  return (
    <>
      <Boite x={x} y={y} largeur={44} hauteur={32} />
      <text x={x + 22} y={y + 24} textAnchor="middle" fontSize="23" fontWeight="700" fill={TRAIT} fontFamily="Andika, sans-serif">
        {valeur}
      </text>
    </>
  );
}
