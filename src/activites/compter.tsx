import { Dessin } from '../illustrations/Dessin.tsx';
import { illustrationPour } from '../illustrations/index.tsx';
import { melange } from '../lib/melange.ts';
import type { Rng } from '../lib/rng.ts';
import { Chiffre } from './formes.tsx';
import { parametreTexte } from './parametres.ts';
import type { Generateur } from './registre.ts';

// Grille du prototype : 10 cases (5 × 2) de 39 × 53, dessins de 38 × 42.
const COLONNES = 5;
const CASES = 10;
const PAS_X = 39;
const PAS_Y = 53;

const ZONE = { largeur: 200, hauteur: 112 };   // la place des dessins, au-dessus (ou à gauche) des nombres

export interface TirageCompter {
  nombre: number;
  positions: { x: number; y: number }[];   // un dessin par position
  taille: number;                          // largeur des dessins (hauteur = taille × 42 / 38)
  choix: number[];                         // le bon nombre et deux autres, mélangés
}

/** Tirage de « compter » selon la forme :
    - sans forme : celui du prototype (4 à 7 dessins, mêmes appels, mêmes dessins que le PDF imprimé) ;
    - « jusqu'à 5 » : 2 à 5 dessins rangés dans la grille, les autres nombres à ± 1 ;
    - « jusqu'à 10 » : 6 à 10 dessins dans la grille, les autres nombres tout près (± 1 ou ± 2) ;
    - « objets en désordre ou alignés » : 5 à 9 dessins plus petits, éparpillés sans ordre (plus dur à compter). */
export function tirerCompter(rng: Rng, variante?: string): TirageCompter {
  if (variante === 'objets en désordre ou alignés') {
    const nombre = 5 + Math.floor(rng() * 5);
    const taille = 30;
    const hauteur = (taille * 42) / 38;
    const positions: { x: number; y: number }[] = [];
    for (let essai = 0; essai < 3000 && positions.length < nombre; essai++) {
      const p = { x: rng() * (ZONE.largeur - taille), y: rng() * (ZONE.hauteur - hauteur) };
      if (positions.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= taille + 2)) positions.push(p);
    }
    return { nombre: positions.length, positions, taille, choix: melange([positions.length, positions.length + 1, positions.length - 1], rng) };
  }

  const [min, max] = variante === "jusqu'à 5" ? [2, 5] : variante === "jusqu'à 10" ? [6, 10] : [4, 7];
  const nombre = min + Math.floor(rng() * (max - min + 1));
  const cases = melange([...Array(CASES).keys()], rng).slice(0, nombre);
  const ecarts = variante === "jusqu'à 5" ? [1, -1] : variante === "jusqu'à 10" ? [rng() < 0.5 ? 1 : -1, rng() < 0.5 ? 2 : -2] : [1, -2];
  const choix = melange([nombre, ...ecarts.map((e) => nombre + e)], rng);
  const positions = cases.map((c) => {
    const x = 2 + (c % COLONNES) * PAS_X + (rng() * 6 - 3);
    const y = 4 + Math.floor(c / COLONNES) * PAS_Y + (rng() * 6 - 3);
    return { x, y };
  });
  return { nombre, positions, taille: 38, choix };
}

export const compter: Generateur = {
  type: 'compter',

  consigne: (config) => ({
    picto: 'compte',
    texte: `Entoure le nombre de ${illustrationPour(parametreTexte(config, 'objet')).pluriel}.`,
  }),

  rendre: (config, ctx) => {
    const objet = parametreTexte(config, 'objet');
    const { positions, choix, taille } = tirerCompter(ctx.rng, config.variante);
    const dessins = positions.map((p, i) => <Dessin key={i} cle={objet} x={p.x} y={p.y} largeur={taille} hauteur={(taille * 42) / 38} />);

    // À côté d'un autre bloc : les nombres sous les dessins ; en pleine largeur : à droite.
    if (ctx.demi) {
      return (
        <svg viewBox="0 0 200 168" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Compte">
          {dessins}
          <line x1="10" y1="118" x2="190" y2="118" stroke="var(--bois-fonce)" strokeWidth="2.4" strokeLinecap="round" />
          {choix.map((v, i) => <Chiffre key={i} x={22 + i * 56} y={130} valeur={v} />)}
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 272 110" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Compte">
        {dessins}
        <line x1="204" y1="8" x2="204" y2="102" stroke="var(--bois-fonce)" strokeWidth="2.4" strokeLinecap="round" />
        {choix.map((v, i) => <Chiffre key={i} x={220} y={4 + i * 35} valeur={v} />)}
      </svg>
    );
  },
};
