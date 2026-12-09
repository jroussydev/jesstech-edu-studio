import { Dessin } from '../illustrations/Dessin.tsx';
import { melange } from '../lib/melange.ts';
import type { Rng } from '../lib/rng.ts';
import { parametreListe, parametreTexte } from './parametres.ts';
import { tousLes } from './phrases.ts';
import type { Generateur } from './registre.ts';

const CASE = 44;
const TAILLE = 36;
const DESORDRE = 'scène en désordre';
const TOURNES = 'objets tournés';

export interface DessinPlace { cle: string; x: number; y: number; angle: number; taille: number; miroir?: boolean }

export interface TirageChercheTrouve {
  largeur: number;
  hauteur: number;
  dessins: DessinPlace[];
}

/** Dessins où la cible revient 3 à 5 fois, selon la forme :
    - grille : une case par dessin, légèrement décalé et tourné (mêmes tirages que le prototype) ;
    - objets tournés : la même grille, mais chaque dessin tourné dans n'importe quel sens, parfois retourné ;
    - scène en désordre : dessins de tailles différentes éparpillés sans se chevaucher, plus nombreux. */
export function tirerChercheTrouve(rng: Rng, demi: boolean, cible: string, autres: string[], variante = 'grille'): TirageChercheTrouve {
  const colonnes = demi ? 4 : 7;
  const lignes = demi ? 4 : 3;
  const largeur = colonnes * CASE + 4;
  const hauteur = lignes * CASE + 4;
  const nombre = demi ? 3 + Math.floor(rng() * 2) : 4 + Math.floor(rng() * 2);
  const autre = () => autres[Math.floor(rng() * autres.length)];

  if (variante === DESORDRE) {
    // Les cibles d'abord (elles sont toujours posées), puis les autres tant qu'il reste de la place.
    const total = Math.round(colonnes * lignes * 1.3);
    const cles = [...Array(nombre).fill(cible), ...Array.from({ length: total - nombre }, autre)];
    const dessins: DessinPlace[] = [];
    for (const cle of cles) {
      for (let essai = 0; essai < 300; essai++) {
        const taille = 24 + rng() * 18;
        const x = rng() * (largeur - taille);
        const y = rng() * (hauteur - taille);
        const libre = dessins.every((d) => Math.hypot(d.x + d.taille / 2 - x - taille / 2, d.y + d.taille / 2 - y - taille / 2) >= (d.taille + taille) / 2 * 0.92);
        if (libre) { dessins.push({ cle, x, y, taille, angle: Math.round(rng() * 50 - 25) }); break; }
      }
    }
    return { largeur, hauteur, dessins: melange(dessins, rng) };
  }

  const total = colonnes * lignes;
  const cibles = new Set(melange([...Array(total).keys()], rng).slice(0, nombre));
  const dessins: DessinPlace[] = [];
  for (let i = 0; i < total; i++) {
    const cle = cibles.has(i) ? cible : autre();
    const x = (i % colonnes) * CASE + 4 + (rng() * 6 - 3);
    const y = Math.floor(i / colonnes) * CASE + 4 + (rng() * 6 - 3);
    const angle = Math.round(rng() * 30 - 15);
    if (variante === TOURNES) {
      // Un quart de tour au hasard (tête en bas comprise), plus le petit angle ; un dessin sur trois retourné.
      dessins.push({ cle, x, y, taille: TAILLE, angle: angle + 90 * Math.floor(rng() * 4), miroir: rng() < 0.33 });
    } else {
      dessins.push({ cle, x, y, taille: TAILLE, angle });
    }
  }
  return { largeur, hauteur, dessins };
}

export const chercheTrouve: Generateur = {
  type: 'chercheTrouve',

  consigne: (config) => ({ picto: 'entoure', texte: `Entoure ${tousLes(parametreTexte(config, 'cible'))}.` }),

  rendre: (config, ctx) => {
    const { largeur, hauteur, dessins } = tirerChercheTrouve(
      ctx.rng, ctx.demi, parametreTexte(config, 'cible'), parametreListe(config, 'autres'), config.variante);
    return (
      <svg viewBox={`0 0 ${largeur} ${hauteur}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Cherche et trouve">
        {dessins.map(({ cle, x, y, angle, taille, miroir }, i) => {
          const cx = x + taille / 2;
          const cy = y + taille / 2;
          const retourne = miroir ? ` translate(${cx} 0) scale(-1 1) translate(${-cx} 0)` : '';
          return (
            <g key={i} transform={`rotate(${angle} ${cx} ${cy})${retourne}`}>
              <Dessin cle={cle} x={x} y={y} largeur={taille} hauteur={taille} />
            </g>
          );
        })}
      </svg>
    );
  },
};
