import { Dessin } from '../illustrations/Dessin.tsx';
import { illustrationPour } from '../illustrations/index.tsx';
import { melange } from '../lib/melange.ts';
import { Boite, ImageFilou, Pastille, Rond, Texte } from './formes.tsx';
import { parametreTexte } from './parametres.ts';
import { jusqua, leX } from './phrases.ts';
import type { Generateur } from './registre.ts';

const REMPLIR = 'remplir une forme';
const LIGNE = 'ligne de ronds à suivre';
const QUANTITE = 'quantité imposée';
const COULEUR = 'couleur imposée par rond';

const nombre = (params: Record<string, unknown> | undefined) => (typeof params?.n === 'number' ? params.n : 3);

export const gommettes: Generateur = {
  type: 'gommettes',

  consigne: (config) => {
    const objet = parametreTexte(config, 'objet');
    if (config.variante === REMPLIR) return { picto: 'colle', texte: `Colle des gommettes pour remplir ${leX(objet)}.` };
    if (config.variante === LIGNE) return { picto: 'colle', texte: `Colle les gommettes sur les ronds ${jusqua(objet)}.` };
    if (config.variante === QUANTITE) return { picto: 'colle', texte: `Colle ${nombre(config.params)} gommettes sur ${leX(objet)}.` };
    if (config.variante === COULEUR) return { picto: 'colle', texte: 'Colle sur chaque rond une gommette de la même couleur.' };
    return { picto: 'colle', texte: `Colle une gommette sur chaque ${illustrationPour(objet).singulier}.` };
  },

  rendre: (config, ctx) => {
    const objet = parametreTexte(config, 'objet');

    // L'objet en grand, à colorier : un rond au centre et six autour, assez grands pour la TPS.
    if (config.variante === REMPLIR) {
      const taille = 180;
      const x0 = 82;
      const cx = x0 + taille / 2;
      const cy = ((58 + 2) * taille) / 100;
      const rayon = 15;
      const d = 2.25 * rayon;
      return (
        <svg viewBox={`0 0 344 ${taille + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gommettes">
          <Dessin cle={objet} x={x0} y={0} largeur={taille} hauteur={taille} aColorier />
          <Rond x={cx} y={cy} rayon={rayon} rang={0} />
          {Array.from({ length: 6 }, (_, i) => {
            const angle = (i * Math.PI) / 3;
            return <Rond key={i} x={cx + Math.cos(angle) * d} y={cy + Math.sin(angle) * d} rayon={rayon} rang={i + 1} />;
          })}
        </svg>
      );
    }

    // Quantité imposée : le nombre écrit et autant de points à compter, puis l'objet en grand, sans ronds :
    // l'enfant compte ses gommettes et les colle où il veut sur le dessin.
    if (config.variante === QUANTITE) {
      const n = nombre(config.params);
      return (
        <svg viewBox="0 0 344 184" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gommettes">
          <Boite x={14} y={34} largeur={86} hauteur={116} />
          <Texte x={57} y={98} taille={52}>{n}</Texte>
          {Array.from({ length: n }, (_, i) => (
            <circle key={i} cx={57 + (i - (n - 1) / 2) * 14} cy={130} r="4.5" fill="var(--trait)" />
          ))}
          <Dessin cle={objet} x={136} y={2} largeur={180} hauteur={180} aColorier />
        </svg>
      );
    }

    // Couleur imposée : de Filou jusqu'à l'objet, des ronds de couleur (et de motif, pour le noir et blanc) tirés.
    if (config.variante === COULEUR) {
      const couleurs = melange(['a', 'a', 'b', 'b', 'c', 'c'], ctx.rng);   // chaque couleur deux fois, dans un ordre tiré
      return (
        <svg viewBox="0 0 350 120" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gommettes">
          <ImageFilou href={ctx.filou} x={0} y={30} largeur={56} hauteur={62} />
          {couleurs.map((couleur, i) => (
            <Pastille key={i} couleur={couleur} x={62 + i * 38} y={44 - Math.sin((i / 5) * Math.PI * 2) * 22} taille={36} pale />
          ))}
          <Dessin cle={objet} x={292} y={32} largeur={56} hauteur={56} />
        </svg>
      );
    }

    // De Filou jusqu'à l'objet, une gommette par rond.
    if (config.variante === LIGNE) {
      return (
        <svg viewBox="0 0 350 120" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gommettes">
          <ImageFilou href={ctx.filou} x={0} y={30} largeur={56} hauteur={62} />
          {Array.from({ length: 6 }, (_, i) => (
            <Rond key={i} x={80 + i * 38} y={62 - Math.sin((i / 5) * Math.PI * 2) * 22} rayon={14} rang={i} />
          ))}
          <Dessin cle={objet} x={292} y={32} largeur={56} hauteur={56} />
        </svg>
      );
    }

    // Quantité imposée : un rond sur chaque objet à colorier.
    const n = nombre(config.params);
    return (
      <svg viewBox={`0 0 ${n * 92 + 4} 88`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gommettes">
        {Array.from({ length: n }, (_, i) => {
          const x = 8 + i * 92;
          return (
            <g key={i}>
              <Dessin cle={objet} x={x} y={6} largeur={76} hauteur={76} aColorier />
              <Rond x={x + 38} y={46} rayon={13} rang={i} />
            </g>
          );
        })}
      </svg>
    );
  },
};
