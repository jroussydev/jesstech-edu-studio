import { Dessin } from '../illustrations/Dessin.tsx';
import { illustrationPour } from '../illustrations/index.tsx';
import { melange } from '../lib/melange.ts';
import { Point, Texte } from './formes.tsx';
import { parametreListe } from './parametres.ts';
import { enCapitales } from './phrases.ts';
import type { Generateur } from './registre.ts';

/** Un mot à relier ; un mot long (« BONHOMME DE NEIGE ») passe sur deux lignes. */
function Mot({ x, y, mot, taille, ancre }: { x: number; y: number; mot: string; taille: number; ancre?: 'start' | 'middle' }) {
  const espace = mot.indexOf(' ');
  if (mot.length <= 10 || espace < 0) return <Texte x={x} y={y} taille={taille} ancre={ancre}>{mot}</Texte>;
  const pres = mot.lastIndexOf(' ', Math.ceil(mot.length / 2) + 2);
  const coupe = pres > 0 ? pres : espace;
  return (
    <>
      <Texte x={x} y={y - taille * 0.55} taille={taille * 0.85} ancre={ancre}>{mot.slice(0, coupe)}</Texte>
      <Texte x={x} y={y + taille * 0.45} taille={taille * 0.85} ancre={ancre}>{mot.slice(coupe + 1)}</Texte>
    </>
  );
}

export const motImage: Generateur = {
  type: 'motImage',

  consigne: () => ({ picto: 'relie', texte: 'Relie chaque image à son mot.' }),

  rendre: (config, ctx) => {
    const objets = parametreListe(config, 'objets');
    const ecrire = (cle: string) => (config.variante === 'mots en script' ? illustrationPour(cle).singulier : enCapitales(cle));
    const mots = melange(objets, ctx.rng);
    const n = objets.length;

    // Pleine largeur : les images en haut, les mots en dessous ; à côté d'un autre bloc : images à gauche, mots à droite.
    if (!ctx.demi) {
      return (
        <svg viewBox={`0 0 ${n * 80} 122`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Associer">
          {objets.map((cle, i) => (
            <g key={`i${i}`}>
              <Dessin cle={cle} x={10 + i * 80} y={2} largeur={60} hauteur={56} />
              <Point x={40 + i * 80} y={66} />
            </g>
          ))}
          {mots.map((cle, i) => (
            <g key={`m${i}`}>
              <Point x={40 + i * 80} y={88} />
              <Mot x={40 + i * 80} y={110} mot={ecrire(cle)} taille={13} />
            </g>
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox={`0 0 260 ${n * 60 + 2}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Associer">
        {objets.map((cle, i) => (
          <g key={`i${i}`}>
            <Dessin cle={cle} x={6} y={6 + i * 60} largeur={50} hauteur={50} />
            <Point x={70} y={31 + i * 60} />
          </g>
        ))}
        {mots.map((cle, i) => (
          <g key={`m${i}`}>
            <Point x={118} y={31 + i * 60} />
            <Mot x={130} y={37 + i * 60} mot={ecrire(cle)} taille={16} ancre="start" />
          </g>
        ))}
      </svg>
    );
  },
};
