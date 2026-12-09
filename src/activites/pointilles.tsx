import { Dessin } from '../illustrations/Dessin.tsx';
import { ImageFilou } from './formes.tsx';
import { parametreListe } from './parametres.ts';
import type { Generateur } from './registre.ts';

// Une ligne par objet, de Filou jusqu'à l'objet : 4 bosses de 44 entre x = 60 et x = 236 (prototype).
const FORMES: Record<string, string> = {
  'traits horizontaux': 'H236',
  vagues: 'q22 -16 44 0 t44 0 t44 0 t44 0',
  ponts: 'a22 20 0 0 1 44 0 a22 20 0 0 1 44 0 a22 20 0 0 1 44 0 a22 20 0 0 1 44 0',
};

export const pointilles: Generateur = {
  type: 'pointilles',

  consigne: () => ({ picto: 'chemin', texte: 'Suis les pointillés avec ton crayon.' }),

  rendre: (config, ctx) => {
    const cibles = parametreListe(config, 'cibles');
    const forme = FORMES[config.variante] ?? FORMES['traits horizontaux'];
    return (
      <svg viewBox={`0 0 300 ${cibles.length * 52 + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Pointillés à suivre">
        {cibles.map((cle, i) => {
          const y = 4 + i * 52;
          const ligne = y + 30;
          return (
            <g key={i}>
              <ImageFilou href={ctx.filou} x={4} y={y} largeur={40} hauteur={46} />
              <path d={`M60 ${ligne} ${forme}`} fill="none" stroke="var(--bois-fonce)" strokeWidth="3" strokeDasharray="7 6" strokeLinecap="round" />
              <circle cx="60" cy={ligne} r="4.5" fill="var(--sapin)" />
              <Dessin cle={cle} x={248} y={y + 6} largeur={44} hauteur={44} />
            </g>
          );
        })}
      </svg>
    );
  },
};
