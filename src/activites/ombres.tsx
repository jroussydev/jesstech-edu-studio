import { Dessin } from '../illustrations/Dessin.tsx';
import { melange } from '../lib/melange.ts';
import { Point } from './formes.tsx';
import { parametreListe } from './parametres.ts';
import type { Generateur } from './registre.ts';

/** Ombre d'un dessin : sa forme remplie de la couleur du trait. */
function Ombre({ cle, x, y, taille }: { cle: string; x: number; y: number; taille: number }) {
  return (
    <g filter="url(#silhouette)">
      <Dessin cle={cle} x={x} y={y} largeur={taille} hauteur={taille} />
    </g>
  );
}

// Filtre défini dans chaque dessin d'ombres (même définition partout, l'id peut se répéter sans risque).
const FILTRE = (
  <defs>
    <filter id="silhouette">
      <feFlood style={{ floodColor: 'var(--trait)' }} />
      <feComposite in2="SourceAlpha" operator="in" />
    </filter>
  </defs>
);

export const ombres: Generateur = {
  type: 'ombres',

  // TPS : l'enfant montre du doigt (noel.md §6) ; à partir de la PS, il relie au crayon.
  consigne: (_config, profil) => profil?.niveau === 'TPS'
    ? { picto: 'doigt', texte: "Montre l'ombre de chaque image." }
    : { picto: 'relie', texte: 'Relie chaque image à son ombre.' },

  rendre: (config, ctx) => {
    const objets = parametreListe(config, 'objets');
    const ombresMelangees = melange(objets, ctx.rng);
    const n = objets.length;

    // À côté d'un autre bloc : les images à gauche, les ombres à droite.
    if (ctx.demi) {
      return (
        <svg viewBox={`0 0 170 ${n * 60 + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Ombres">
          {FILTRE}
          {objets.map((cle, i) => (
            <g key={`h${i}`}>
              <Dessin cle={cle} x={4} y={4 + i * 60} largeur={52} hauteur={52} />
              <Point x={66} y={30 + i * 60} />
            </g>
          ))}
          {ombresMelangees.map((cle, i) => (
            <g key={`o${i}`}>
              <Point x={104} y={30 + i * 60} />
              <Ombre cle={cle} x={114} y={4 + i * 60} taille={52} />
            </g>
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox={`0 0 ${n * 72} 150`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Ombres">
        {FILTRE}
        {objets.map((cle, i) => (
          <g key={`h${i}`}>
            <Dessin cle={cle} x={8 + i * 72} y={2} largeur={56} hauteur={56} />
            <Point x={36 + i * 72} y={66} />
          </g>
        ))}
        {ombresMelangees.map((cle, i) => (
          <g key={`o${i}`}>
            <Point x={36 + i * 72} y={86} />
            <Ombre cle={cle} x={8 + i * 72} y={94} taille={56} />
          </g>
        ))}
      </svg>
    );
  },
};
