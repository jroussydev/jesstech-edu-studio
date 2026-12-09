import { Picto } from '../composants/Picto.tsx';
import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import { Route } from './formes.tsx';
import { parametreTexte } from './parametres.ts';
import { jusqua, leX, possessif } from './phrases.ts';
import type { Generateur } from './registre.ts';

const LIBRE = 'souffle libre';
const COURSE = 'course à deux';
const POLICE = 'Andika, sans-serif';

/** Le petit objet de papier à découper (cercle en pointillés), et la paille pour souffler dessus. */
function objetADecouper(cle: string, x: number, y: number, taille: number) {
  return (
    <>
      <circle cx={x + taille / 2} cy={y + taille / 2} r={taille * 0.62} fill="none" stroke={TRAIT} strokeWidth="1.4" strokeDasharray="4 3" />
      <Dessin cle={cle} x={x} y={y} largeur={taille} hauteur={taille} aColorier />
    </>
  );
}

export const souffle: Generateur = {
  type: 'souffle',

  consigne: (config) => {
    const cle = parametreTexte(config, 'objet');
    if (config.variante === LIBRE) return { picto: 'paille', texte: `Souffle sur ${leX(cle)} avec ta paille.` };
    const arrivee = jusqua(parametreTexte(config, 'arrivee'));
    if (config.variante === COURSE) return { picto: 'paille', texte: `Fais la course avec ton adulte : souffle sur ${possessif(cle, 'ton')} ${arrivee}.` };
    return { picto: 'paille', texte: `Souffle dans la paille pour pousser ${leX(cle)} ${arrivee}.` };
  },

  rendre: (config, ctx) => {
    const objet = parametreTexte(config, 'objet');

    // Souffle libre : le grand objet à découper, puis à faire voler sur la table.
    if (config.variante === LIBRE) {
      return (
        <svg viewBox="0 0 300 122" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Jeu de souffle">
          {objetADecouper(objet, 112, 20, 80)}
          <Picto id="paille" place={{ x: 210, y: 30, taille: 60 }} />
        </svg>
      );
    }

    const arrivee = parametreTexte(config, 'arrivee');

    // Course à deux : deux pistes droites, une pour l'enfant, une pour l'adulte, la même arrivée.
    // À côté d'un autre bloc, les pistes raccourcissent et s'écartent pour garder le dessin lisible.
    if (config.variante === COURSE) {
      const largeur = ctx.demi ? 220 : 300;
      const ecart = ctx.demi ? 80 : 56;
      const hauteur = 46 + ecart + 30;
      const ligneArrivee = largeur - 58;
      return (
        <svg viewBox={`0 0 ${largeur} ${hauteur}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Course de souffle à deux">
          {['moi', 'mon adulte'].map((qui, i) => {
            const y = 40 + i * ecart;
            return (
              <g key={qui}>
                <Route d={`M54 ${y} H${ligneArrivee - 4}`} largeur={26} />
                {objetADecouper(objet, 6, y - 17, 34)}
                <text x={60} y={y - 19} fontSize="12" fill="var(--doux)" fontFamily={POLICE}>{qui}</text>
              </g>
            );
          })}
          <line x1={ligneArrivee} y1="10" x2={ligneArrivee} y2={hauteur - 8} stroke={TRAIT} strokeWidth="2" strokeDasharray="6 4" />
          <Dessin cle={arrivee} x={ligneArrivee + 6} y={40 + ecart / 2 - 25} largeur={50} hauteur={50} />
        </svg>
      );
    }

    // Parcours tracé : un chemin de l'objet jusqu'à l'arrivée.
    return (
      <svg viewBox="0 0 300 122" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Parcours de souffle">
        <Route d="M62 78 C110 10 150 118 196 58 S238 36 246 52" largeur={30} />
        {objetADecouper(objet, 14, 58, 40)}
        <Picto id="paille" place={{ x: 18, y: 6, taille: 34 }} />
        <Dessin cle={arrivee} x={244} y={24} largeur={54} hauteur={54} />
      </svg>
    );
  },
};
