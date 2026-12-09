import { Dessin } from '../illustrations/Dessin.tsx';
import { melange } from '../lib/melange.ts';
import type { ActiviteConfig } from '../types.ts';
import { parametreListe, parametreTexte } from './parametres.ts';
import type { Generateur } from './registre.ts';

// « catégorie différente (GS) » : trois dessins d'une même famille et un intrus ;
// « objet différent » : trois fois le même dessin et un intrus.
const parCategorie = (config: ActiviteConfig) => config.variante.startsWith('catégorie');

export const intrus: Generateur = {
  type: 'intrus',

  consigne: (config) => ({
    picto: 'entoure',
    texte: parCategorie(config)
      ? "Entoure l'intrus : celui qui n'est pas de la même famille."
      : "Entoure l'intrus : celui qui n'est pas pareil.",
  }),

  rendre: (config, ctx) => {
    const lIntrus = parametreTexte(config, 'intrus');
    const famille = parCategorie(config) ? parametreListe(config, 'objets') : Array(3).fill(parametreTexte(config, 'objet'));
    const dessins = melange([...famille, lIntrus], ctx.rng);

    // À côté d'un autre bloc : en carré ; en pleine largeur : en ligne.
    if (ctx.demi) {
      return (
        <svg viewBox="0 0 166 166" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Intrus">
          {dessins.map((cle, i) => (
            <Dessin key={i} cle={cle} x={6 + (i % 2) * 80} y={6 + Math.floor(i / 2) * 80} largeur={68} hauteur={68} />
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 316 76" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Intrus">
        {dessins.map((cle, i) => <Dessin key={i} cle={cle} x={8 + i * 78} y={6} largeur={64} hauteur={64} />)}
      </svg>
    );
  },
};
