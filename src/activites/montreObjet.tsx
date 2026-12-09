import { Dessin } from '../illustrations/Dessin.tsx';
import { melange } from '../lib/melange.ts';
import { parametreListe, parametreTexte } from './parametres.ts';
import { leX } from './phrases.ts';
import type { Generateur } from './registre.ts';

export const montreObjet: Generateur = {
  type: 'montreObjet',

  consigne: (config) => ({ picto: 'doigt', texte: `Montre ${leX(parametreTexte(config, 'cible'))}.` }),

  rendre: (config, ctx) => {
    const cible = parametreTexte(config, 'cible');
    const n = config.variante === 'parmi 2' ? 2 : 4;
    const dessins = melange([cible, ...parametreListe(config, 'autres').slice(0, n - 1)], ctx.rng);

    // Parmi 2 : deux grands dessins côte à côte ; parmi 4 : en carré à côté d'un autre bloc, en ligne sinon.
    const place = n === 2
      ? { largeur: 206, hauteur: 102, position: (i: number) => ({ x: 6 + i * 100, y: 6, taille: 90 }) }
      : ctx.demi
        ? { largeur: 174, hauteur: 174, position: (i: number) => ({ x: 6 + (i % 2) * 84, y: 6 + Math.floor(i / 2) * 84, taille: 72 }) }
        : { largeur: 344, hauteur: 84, position: (i: number) => ({ x: 8 + i * 84, y: 6, taille: 72 }) };
    return (
      <svg viewBox={`0 0 ${place.largeur} ${place.hauteur}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Montre">
        {dessins.map((cle, i) => {
          const { x, y, taille } = place.position(i);
          return <Dessin key={i} cle={cle} x={x} y={y} largeur={taille} hauteur={taille} />;
        })}
      </svg>
    );
  },
};
