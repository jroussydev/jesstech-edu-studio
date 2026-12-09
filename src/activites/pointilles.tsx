import { Dessin } from '../illustrations/Dessin.tsx';
import { POINTILLES, premierPoint } from '../lib/traces.ts';
import { ImageFilou } from './formes.tsx';
import { parametreListe } from './parametres.ts';
import type { Generateur } from './registre.ts';

// Une ligne par objet, de Filou jusqu'à l'objet, entre x = 60 et x = 236 (prototype). La forme est tirée à neuf
// pour chaque ligne (lib/traces.ts) : nombre de bosses, hauteur et sens changent d'une ligne à l'autre.
const X0 = 60;
const X1 = 236;
const AMPLITUDE = 15;
const COURBES_SERREES = ['spirales', 'boucles', 'ronds'];   // tirets plus courts : la forme reste lisible

export const pointilles: Generateur = {
  type: 'pointilles',

  consigne: () => ({ picto: 'chemin', texte: 'Suis les pointillés avec ton crayon.' }),

  rendre: (config, ctx) => {
    const cibles = parametreListe(config, 'cibles');
    const forme = POINTILLES[config.variante];
    if (!forme) throw new Error(`Pointillés : forme « ${config.variante} » inconnue.`);
    return (
      <svg viewBox={`0 0 300 ${cibles.length * 52 + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Pointillés à suivre">
        {cibles.map((cle, i) => {
          const y = 4 + i * 52;
          const ligne = y + 27;
          const d = forme(ctx.rng, { x0: X0, x1: X1, y: ligne, amplitude: AMPLITUDE });
          const debut = premierPoint(d);
          return (
            <g key={i}>
              <ImageFilou href={ctx.filou} x={4} y={y} largeur={40} hauteur={46} />
              <path d={d} fill="none" stroke="var(--bois-fonce)" strokeWidth="3" strokeDasharray={COURBES_SERREES.includes(config.variante) ? '4 4' : '7 6'} strokeLinecap="round" />
              <circle cx={debut.x} cy={debut.y} r="4.5" fill="var(--sapin)" />
              <Dessin cle={cle} x={248} y={y + 6} largeur={44} hauteur={44} />
            </g>
          );
        })}
      </svg>
    );
  },
};
