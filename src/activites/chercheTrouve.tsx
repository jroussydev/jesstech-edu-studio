import { Dessin } from '../illustrations/Dessin.tsx';
import { melange } from '../lib/melange.ts';
import type { Rng } from '../lib/rng.ts';
import { parametreListe, parametreTexte } from './parametres.ts';
import { tousLes } from './phrases.ts';
import type { Generateur } from './registre.ts';

export interface TirageChercheTrouve {
  colonnes: number;
  lignes: number;
  dessins: { cle: string; x: number; y: number; angle: number }[];   // un par case, légèrement décalé et tourné
}

/** Grille de dessins où la cible revient 3 à 5 fois (mêmes tirages que le prototype). */
export function tirerChercheTrouve(rng: Rng, demi: boolean, cible: string, autres: string[]): TirageChercheTrouve {
  const colonnes = demi ? 4 : 7;
  const lignes = demi ? 4 : 3;
  const nombre = demi ? 3 + Math.floor(rng() * 2) : 4 + Math.floor(rng() * 2);
  const total = colonnes * lignes;
  const cibles = new Set(melange([...Array(total).keys()], rng).slice(0, nombre));
  const dessins = [];
  for (let i = 0; i < total; i++) {
    const cle = cibles.has(i) ? cible : autres[Math.floor(rng() * autres.length)];
    const x = (i % colonnes) * 44 + 4 + (rng() * 6 - 3);
    const y = Math.floor(i / colonnes) * 44 + 4 + (rng() * 6 - 3);
    const angle = Math.round(rng() * 30 - 15);
    dessins.push({ cle, x, y, angle });
  }
  return { colonnes, lignes, dessins };
}

export const chercheTrouve: Generateur = {
  type: 'chercheTrouve',

  consigne: (config) => ({ picto: 'entoure', texte: `Entoure ${tousLes(parametreTexte(config, 'cible'))}.` }),

  rendre: (config, ctx) => {
    const { colonnes, lignes, dessins } = tirerChercheTrouve(
      ctx.rng, ctx.demi, parametreTexte(config, 'cible'), parametreListe(config, 'autres'));
    return (
      <svg viewBox={`0 0 ${colonnes * 44 + 4} ${lignes * 44 + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Cherche et trouve">
        {dessins.map(({ cle, x, y, angle }, i) => (
          <g key={i} transform={`rotate(${angle} ${x + 18} ${y + 18})`}>
            <Dessin cle={cle} x={x} y={y} largeur={36} hauteur={36} />
          </g>
        ))}
      </svg>
    );
  },
};
