import { Dessin } from '../illustrations/Dessin.tsx';
import { CHEMINS, premierPoint, spirale } from '../lib/traces.ts';
import { TRAIT } from '../illustrations/trait.ts';
import { ImageFilou, Route } from './formes.tsx';
import { parametreListeFacultatif, parametreTexte } from './parametres.ts';
import { jusqua } from './phrases.ts';
import type { Generateur } from './registre.ts';

// Chemin tiré avec la graine (lib/traces.ts) : de Filou (à gauche) jusqu'à l'arrivée (à droite).
const LIGNE = { x0: 62, x1: 246, y: 60, amplitude: 28 };
const SPIRALES = ['spirale', 'colimaçon'];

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

    // Spirale : de l'extérieur jusqu'à l'arrivée au centre ; colimaçon : du centre (Filou) vers l'arrivée dehors.
    if (SPIRALES.includes(config.variante)) {
      const versLeCentre = config.variante === 'spirale';
      const [cx, cy, rMax, rMin] = [150, 104, 92, 34];
      const d = spirale(ctx.rng, cx, cy, rMax, rMin, versLeCentre);
      const dehors = { x: cx - rMax, y: cy };
      return (
        <svg viewBox="0 0 300 208" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Chemin en spirale">
          <Route d={d} largeur={24} />
          {versLeCentre ? (
            <>
              <ImageFilou href={ctx.filou} x={dehors.x - 54} y={dehors.y - 30} largeur={50} hauteur={56} />
              <Dessin cle={arrivee} x={cx - 24} y={cy - 24} largeur={48} hauteur={48} />
            </>
          ) : (
            <>
              <ImageFilou href={ctx.filou} x={cx - 24} y={cy - 28} largeur={48} hauteur={54} />
              <Dessin cle={arrivee} x={dehors.x - 54} y={dehors.y - 26} largeur={50} hauteur={50} />
            </>
          )}
        </svg>
      );
    }

    // Double chemin : deux chemins côte à côte, à suivre avec deux doigts en même temps.
    if (config.variante === 'double chemin') {
      const formes = ['vague', 'zigzag', 'créneaux'];
      const nom = formes[Math.floor(ctx.rng() * formes.length)];
      const haut = CHEMINS[nom](ctx.rng, { ...LIGNE, y: 40, amplitude: 16 });
      const bas = CHEMINS[nom](ctx.rng, { ...LIGNE, y: 112, amplitude: 16 });
      return (
        <svg viewBox="0 0 300 152" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Deux chemins">
          <Route d={haut} largeur={22} />
          <Route d={bas} largeur={22} />
          <ImageFilou href={ctx.filou} x={0} y={45} largeur={56} hauteur={62} />
          <Dessin cle={arrivee} x={248} y={49} largeur={50} hauteur={50} />
        </svg>
      );
    }

    const forme = CHEMINS[config.variante];
    if (!forme) throw new Error(`Chemin au doigt : forme « ${config.variante} » inconnue.`);
    const d = forme(ctx.rng, LIGNE);
    const debut = premierPoint(d);
    return (
      <svg viewBox="0 0 300 122" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Chemin">
        <Route d={d} largeur={30} />
        <ImageFilou href={ctx.filou} x={0} y={debut.y - 32} largeur={56} hauteur={62} />
        <Dessin cle={arrivee} x={244} y={LIGNE.y - 30} largeur={54} hauteur={54} />
      </svg>
    );
  },
};
