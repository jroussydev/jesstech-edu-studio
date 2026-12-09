import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import { ImageFilou, Route } from './formes.tsx';
import { parametreListeFacultatif, parametreTexte } from './parametres.ts';
import { jusqua } from './phrases.ts';
import type { Generateur } from './registre.ts';

// Tracés du prototype : de Filou (à gauche) jusqu'à l'arrivée (à droite).
const TRACES: Record<string, string> = {
  vague: 'M62 78 C110 10 150 118 196 58 S238 36 246 52',
  zigzag: 'M62 84 L102 34 L142 86 L182 34 L222 84 L246 56',
  créneaux: 'M62 90 V34 H118 V90 H174 V34 H230 V60 H246',
};
const TOUT_DROIT = 'M62 60 H246';

// Forme finale : grand chemin en lacets, un arrêt à chaque ami, l'arrivée en bas.
const LACETS = 'M40 40 H160 Q190 40 190 70 Q190 100 160 100 H50 Q20 100 20 130 Q20 160 50 160 H160 Q190 160 190 190 Q190 220 160 220 H80';
const ARRETS = [[110, 40], [105, 100], [110, 160]];

export const cheminDoigt: Generateur = {
  type: 'cheminDoigt',

  consigne: (config) => ({ picto: 'doigt', texte: `Suis le chemin avec ton doigt ${jusqua(parametreTexte(config, 'arrivee'))}.` }),

  rendre: (config, ctx) => {
    const arrivee = parametreTexte(config, 'arrivee');

    if (config.variante === 'avec obstacles') {
      return (
        <svg viewBox="0 0 210 252" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Grand chemin">
          <Route d={LACETS} largeur={28} />
          <ImageFilou href={ctx.filou} x={0} y={2} largeur={40} hauteur={44} />
          {parametreListeFacultatif(config, 'amis').slice(0, 3).map((ami, i) => {
            const [x, y] = ARRETS[i];
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="7" fill="var(--or)" stroke={TRAIT} strokeWidth="1.6" />
                <Dessin cle={ami} x={x - 15} y={y + 16} largeur={30} hauteur={30} />
              </g>
            );
          })}
          <Dessin cle={arrivee} x={8} y={190} largeur={56} hauteur={60} />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 300 122" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Chemin">
        <Route d={TRACES[config.variante] ?? TOUT_DROIT} largeur={30} />
        <ImageFilou href={ctx.filou} x={0} y={config.variante === 'vague' ? 38 : 50} largeur={56} hauteur={62} />
        <Dessin cle={arrivee} x={244} y={24} largeur={54} hauteur={54} />
      </svg>
    );
  },
};
