import { HAUTEUR_LIGNE, largeurMot, traitsDuMot } from '../lib/lettres.ts';

interface TraceMotProps {
  texte: string;
  x: number;                 // coin gauche
  base: number;              // ligne de base, en unités du SVG
  echelle: number;           // 1 unité de lettre = echelle unités du SVG
  minuscules?: boolean;
  finesse?: number;          // > 1 : traits plus fins, pour un SVG affiché en grand (carte de Noël)
}

/** Un mot à repasser : traits en pointillés et point vert au départ de chaque trait (reference/noel/lettres.js).
    Épaisseurs et pointillés sont donnés en unités du SVG : divisés par l'échelle, ils restent les mêmes à toute taille. */
export function TraceMot({ texte, x, base, echelle, minuscules = false, finesse = 1 }: TraceMotProps) {
  const t = echelle / finesse;
  const traits = traitsDuMot(texte, minuscules);
  return (
    <g transform={`translate(${x} ${base - 100 * echelle}) scale(${echelle.toFixed(4)})`}>
      <g fill="none" stroke="var(--doux)" strokeWidth={(2.6 / t).toFixed(2)} strokeDasharray={`${(4.5 / t).toFixed(2)} ${(4 / t).toFixed(2)}`} strokeLinecap="round" strokeLinejoin="round">
        {traits.map((trait, i) => <path key={i} d={trait.d} transform={`translate(${trait.dx} 0)`} />)}
      </g>
      <g fill="var(--sapin)">
        {traits.map((trait, i) => <circle key={i} cx={trait.depart.x} cy={trait.depart.y} r={(2.6 / t).toFixed(2)} />)}
      </g>
    </g>
  );
}

interface MotARepasserProps {
  maj: string;
  min: string;
  deuxLignes: boolean;       // capitales puis minuscules (« grandes lettres puis petites »)
}

const LARGEUR = 300;

/** Le mot du jour à repasser, sur sa ligne d'écriture : en capitales, ou en capitales puis en minuscules. */
export function MotARepasser({ maj, min, deuxLignes }: MotARepasserProps) {
  const h = deuxLignes ? 72 : 96;
  const lignes: [string, boolean][] = deuxLignes ? [[maj, false], [min, true]] : [[maj, false]];
  return (
    <svg viewBox={`0 0 ${LARGEUR} ${lignes.length * h + 2}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Mot à repasser : ${min}`}>
      {lignes.map(([texte, minuscules], i) => {
        const { dessus, hauteur } = minuscules ? HAUTEUR_LIGNE.minuscules : HAUTEUR_LIGNE.capitales;
        const largeur = largeurMot(texte, minuscules);
        const k = Math.min((h - 16) / hauteur, (LARGEUR - 16) / largeur);
        const base = i * h + 8 + (dessus + 100) * k;
        return (
          <g key={i}>
            <line x1="6" y1={base.toFixed(1)} x2={LARGEUR - 6} y2={base.toFixed(1)} stroke="var(--doux)" strokeOpacity=".45" strokeWidth="1" />
            <TraceMot texte={texte} x={(LARGEUR - largeur * k) / 2} base={base} echelle={k} minuscules={minuscules} />
          </g>
        );
      })}
    </svg>
  );
}
