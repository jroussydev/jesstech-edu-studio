import { Dessin } from '../../illustrations/Dessin.tsx';
import {
  bord, centre, chemin, FORMES, genererLabyrinthe, impasses, type Direction, type Grille, type Labyrinthe,
} from '../../lib/labyrinthe.ts';
import { melange } from '../../lib/melange.ts';
import type { Rng } from '../../lib/rng.ts';
import type { Niveau } from '../../types.ts';
import { Amis, ImageFilou } from '../formes.tsx';
import { parametreListeFacultatif, parametreTexte } from '../parametres.ts';
import { jusqua, tousLes } from '../phrases.ts';
import type { Generateur } from '../registre.ts';
import { HABILLAGE_PAR_DEFAUT, HABILLAGES } from './habillages.ts';

const COTE = 22;                 // côté d'une case, comme le prototype
const MARGE = 6;                 // autour de la grille, côté sans départ ni arrivée
const MARGE_LATERALE = 38;       // place pour Filou ou l'arrivée à gauche ou à droite
const MARGE_VERTICALE = 46;      // place pour Filou ou l'arrivée en haut ou en bas
const DECORATIONS_MAX = 3;
const OBJETS_A_RAMASSER = 3;
const TAILLE_DECORATION = 16;

const FINALE = 'grand labyrinthe final';
const RONDE = 'grille ronde';
const OBJET = "en forme d'objet";
const RAMASSER = 'avec objets à ramasser';
const FORMES_D_OBJET = ['sapin', 'maison'];

type Taille = [colonnes: number, lignes: number];
interface Tailles { demi: Taille; plein: Taille; ronde: Taille; objet: Taille }

/** Taille selon la classe : plus de cases, donc un chemin plus long et plus d'impasses, quand l'enfant grandit.
    En PS, les tailles du prototype (5 × 6 à côté d'un autre bloc, 7 × 4 en pleine largeur). */
const TAILLES: Record<'PS' | 'MS' | 'GS', Tailles> = {
  PS: { demi: [5, 6], plein: [7, 4], ronde: [7, 7], objet: [7, 9] },
  MS: { demi: [6, 7], plein: [10, 5], ronde: [8, 8], objet: [9, 11] },
  GS: { demi: [7, 9], plein: [13, 6], ronde: [10, 10], objet: [11, 13] },
};

function taillesPour(niveau: Niveau): Tailles {
  if (niveau === 'TPS' || niveau === 'PS') return TAILLES.PS;
  return niveau === 'MS' ? TAILLES.MS : TAILLES.GS;
}

export interface OptionsLabyrinthe {
  niveau?: Niveau;          // PS par défaut : les tailles du prototype
  variante?: string;
  forme?: string;           // forme d'objet imposée (sapin, maison) ; sinon tirée
  objet?: string;           // objet à ramasser sur le bon chemin
}

export interface TirageLabyrinthe {
  labyrinthe: Labyrinthe;
  decorations: { case: number; cle: string }[];   // dessins du thème posés dans des impasses
  objets: number[];                                // cases du bon chemin où poser les objets à ramasser
}

/** Labyrinthe (mêmes murs que le prototype en grille carrée de PS), puis décorations et objets :
    tirés après, ils ne changent pas les murs. */
export function tirerLabyrinthe(rng: Rng, demi: boolean, decorationsDuTheme: string[], options: OptionsLabyrinthe = {}): TirageLabyrinthe {
  const tailles = taillesPour(options.niveau ?? 'PS');
  let labyrinthe: Labyrinthe;
  if (options.variante === RONDE) {
    labyrinthe = genererLabyrinthe(...tailles.ronde, rng, { forme: FORMES.rond });
  } else if (options.variante === OBJET) {
    const nom = options.forme ?? FORMES_D_OBJET[Math.floor(rng() * FORMES_D_OBJET.length)];
    const forme = FORMES[nom];
    if (!forme) throw new Error(`Labyrinthe : forme « ${nom} » inconnue.`);
    // Le sapin et la maison se parcourent de bas en haut : du tronc à l'étoile, de la porte à la cheminée.
    labyrinthe = genererLabyrinthe(...tailles.objet, rng, { forme, entree: 's', sortie: 'n' });
  } else {
    labyrinthe = genererLabyrinthe(...(demi ? tailles.demi : tailles.plein), rng);
  }

  let objets: number[] = [];
  if (options.variante === RAMASSER) {
    const trajet = chemin(labyrinthe);
    // Répartis le long du bon chemin, jamais sur l'entrée ni la sortie.
    objets = Array.from({ length: OBJETS_A_RAMASSER }, (_, k) => trajet[Math.round(((k + 1) * (trajet.length - 1)) / (OBJETS_A_RAMASSER + 1))]);
  }

  // Les décorations ne reprennent pas l'objet à ramasser : on ne doit pas le confondre avec un leurre.
  const cles = melange(decorationsDuTheme.filter((d) => d !== options.objet), rng);
  if (cles.length === 0) return { labyrinthe, decorations: [], objets };
  const cases = melange(impasses(labyrinthe), rng).slice(0, DECORATIONS_MAX);
  return { labyrinthe, decorations: cases.map((c, i) => ({ case: c, cle: cles[i % cles.length] })), objets };
}

const ETIQUETTE = { fontSize: 8, fontWeight: 700, fill: 'var(--trait)', fontFamily: 'Andika, sans-serif', textAnchor: 'middle' } as const;

/** Place du départ (Filou) ou de l'arrivée, juste à l'extérieur du côté ouvert de sa case. */
function placeExterieure(lab: Labyrinthe, grille: Grille, i: number, cote: Direction, largeur: number, hauteur: number) {
  const p = bord(lab, grille, i, cote);
  const ecart = 2;
  switch (cote) {
    case 'w': return { x: p.x - largeur - ecart, y: p.y - hauteur / 2 };
    case 'e': return { x: p.x + ecart, y: p.y - hauteur / 2 };
    case 'n': return { x: p.x - largeur / 2, y: p.y - hauteur - ecart };
    case 's': return { x: p.x - largeur / 2, y: p.y + ecart };
  }
}

export const labyrinthe: Generateur = {
  type: 'labyrinthe',

  consigne: (config) => {
    const arrivee = jusqua(parametreTexte(config, 'arrivee'));
    if (config.variante === RAMASSER) {
      return { picto: 'chemin', texte: `Trace le chemin de Filou ${arrivee} et ramasse ${tousLes(parametreTexte(config, 'objet'))}.` };
    }
    return { picto: 'chemin', texte: `Trace le chemin de Filou ${arrivee}.` };
  },

  rendre: (config, ctx) => {
    const arrivee = parametreTexte(config, 'arrivee');
    const Habillage = HABILLAGES[config.habillage ?? HABILLAGE_PAR_DEFAUT];
    if (!Habillage) throw new Error(`Labyrinthe : habillage « ${config.habillage} » inconnu.`);

    // Mission finale : grand labyrinthe de haut en bas, Filou en haut, les amis et l'arrivée en bas.
    if (config.variante === FINALE) {
      const laby = genererLabyrinthe(8, 9, ctx.rng, { entree: 'n', sortie: 's' });
      const grille: Grille = { cote: COTE, ox: 10, oy: 44 };
      const largeur = grille.ox * 2 + laby.colonnes * grille.cote;
      const basGrille = grille.oy + laby.lignes * grille.cote;
      return (
        <svg viewBox={`0 0 ${largeur} ${basGrille + 62}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Grand labyrinthe">
          <Habillage labyrinthe={laby} grille={grille} />
          <ImageFilou href={ctx.filou} x={grille.ox - 4} y={2} largeur={40} hauteur={40} />
          <Amis x={grille.ox} y={basGrille + 6} largeur={laby.colonnes * grille.cote} dessins={[...parametreListeFacultatif(config, 'amis'), arrivee]} />
        </svg>
      );
    }

    const objet = config.variante === RAMASSER ? parametreTexte(config, 'objet') : undefined;
    const forme = config.variante === OBJET && config.params?.forme ? parametreTexte(config, 'forme') : undefined;
    const { labyrinthe: laby, decorations, objets } = tirerLabyrinthe(ctx.rng, ctx.demi, ctx.theme.decorations, {
      niveau: ctx.profil.niveau, variante: config.variante, forme, objet,
    });

    // Marges : de la place du côté du départ et de l'arrivée seulement.
    const cotes = [laby.cotes.entree, laby.cotes.sortie];
    const marge = (c: Direction) => (cotes.includes(c) ? (c === 'w' || c === 'e' ? MARGE_LATERALE : MARGE_VERTICALE) : MARGE);
    const grille: Grille = { cote: COTE, ox: marge('w'), oy: marge('n') };
    const largeur = grille.ox + laby.colonnes * COTE + marge('e');
    const hauteur = grille.oy + laby.lignes * COTE + marge('s');

    const filou = placeExterieure(laby, grille, laby.entree, laby.cotes.entree, 36, 40);
    const fin = placeExterieure(laby, grille, laby.sortie, laby.cotes.sortie, 34, 34);
    // Étiquettes : sous Filou et au-dessus de l'arrivée sur les côtés (comme le prototype) ; à droite du dessin en haut et en bas.
    const aDroite = (p: { x: number; y: number }, l: number, h: number) => ({ x: p.x + l + 3, y: p.y + h / 2 + 3, ancre: 'start' as const });
    const vertical = (c: Direction) => c === 'n' || c === 's';
    const depart = vertical(laby.cotes.entree) ? aDroite(filou, 36, 40) : { x: filou.x + 18, y: filou.y + 49, ancre: 'middle' as const };
    const etiquetteArrivee = vertical(laby.cotes.sortie) ? aDroite(fin, 34, 34) : { x: fin.x + 17, y: fin.y - 3, ancre: 'middle' as const };

    const demiTaille = TAILLE_DECORATION / 2;
    return (
      <svg viewBox={`0 0 ${largeur} ${hauteur}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Labyrinthe">
        <Habillage labyrinthe={laby} grille={grille} />
        {decorations.map(({ case: c, cle }) => {
          const { x, y } = centre(laby, grille, c);
          return <Dessin key={`d${c}`} cle={cle} x={x - demiTaille} y={y - demiTaille} largeur={TAILLE_DECORATION} hauteur={TAILLE_DECORATION} />;
        })}
        {objet && objets.map((c) => {
          const { x, y } = centre(laby, grille, c);
          return <Dessin key={`o${c}`} cle={objet} x={x - demiTaille} y={y - demiTaille} largeur={TAILLE_DECORATION} hauteur={TAILLE_DECORATION} />;
        })}
        <ImageFilou href={ctx.filou} x={filou.x} y={filou.y} largeur={36} hauteur={40} />
        <text x={depart.x} y={depart.y} {...ETIQUETTE} textAnchor={depart.ancre}>Départ</text>
        <Dessin cle={arrivee} x={fin.x} y={fin.y} largeur={34} hauteur={34} />
        <text x={etiquetteArrivee.x} y={etiquetteArrivee.y} {...ETIQUETTE} textAnchor={etiquetteArrivee.ancre}>Arrivée</text>
      </svg>
    );
  },
};
