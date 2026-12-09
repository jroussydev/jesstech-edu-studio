import type { JSX } from 'react';
import { Araignee } from './Araignee.tsx';
import { Bonbon } from './Bonbon.tsx';
import { ChauveSouris } from './ChauveSouris.tsx';
import { Citrouille } from './Citrouille.tsx';
import { Fantome } from './Fantome.tsx';
import { Lune } from './Lune.tsx';
import { Moulin } from './Moulin.tsx';
import {
  BonhommeDeNeige, Bonnet, Boule, Cadeau, Chalet, Chaussette, Etoile, Flocon, PereNoel, Renne, Sapin, SucreDOrge, Traineau,
} from './noel.tsx';

// Dessins du thème, par clé (Mot.image ou paramètre d'activité), repris du prototype (OBJ).
// Les mots servent aux consignes : « Entoure le nombre de fantômes », « jusqu'au moulin ».
export interface Illustration {
  dessiner(aColorier: boolean): JSX.Element;
  viewBox: string;
  singulier: string;
  pluriel: string;
  article: 'le' | 'la' | "l'";
  feminin?: boolean;    // pour l'article élidé : « toutes les étoiles »
}

// Rempli au fil des activités portées (étape 4).
export const ILLUSTRATIONS: Record<string, Illustration> = {
  citrouille: {
    dessiner: (aColorier) => <Citrouille aColorier={aColorier} />,
    viewBox: '0 0 100 90',
    singulier: 'citrouille',
    pluriel: 'citrouilles',
    article: 'la',
  },
  chauveSouris: {
    dessiner: (aColorier) => <ChauveSouris aColorier={aColorier} />,
    viewBox: '0 6 100 64',
    singulier: 'chauve-souris',
    pluriel: 'chauves-souris',
    article: 'la',
  },
  araignee: {
    dessiner: (aColorier) => <Araignee aColorier={aColorier} />,
    viewBox: '0 0 100 92',
    singulier: 'araignée',
    pluriel: 'araignées',
    article: "l'",
    feminin: true,
  },
  bonbon: {
    dessiner: (aColorier) => <Bonbon aColorier={aColorier} />,
    viewBox: '0 0 100 60',
    singulier: 'bonbon',
    pluriel: 'bonbons',
    article: 'le',
  },
  lune: {
    dessiner: (aColorier) => <Lune aColorier={aColorier} />,
    viewBox: '0 0 100 100',
    singulier: 'lune',
    pluriel: 'lunes',
    article: 'la',
  },
  fantome: {
    dessiner: (aColorier) => <Fantome bras aColorier={aColorier} />,
    viewBox: '0 0 100 110',
    singulier: 'fantôme',
    pluriel: 'fantômes',
    article: 'le',
  },
  moulin: {
    dessiner: (aColorier) => <Moulin aColorier={aColorier} />,
    viewBox: '0 0 100 100',
    singulier: 'moulin',
    pluriel: 'moulins',
    article: 'le',
  },
  // Thème Noël (dessins dans noel.tsx).
  sapin: { dessiner: (c) => <Sapin aColorier={c} />, viewBox: '0 0 100 108', singulier: 'sapin', pluriel: 'sapins', article: 'le' },
  bonhommeDeNeige: { dessiner: (c) => <BonhommeDeNeige aColorier={c} />, viewBox: '0 14 100 96', singulier: 'bonhomme de neige', pluriel: 'bonshommes de neige', article: 'le' },
  flocon: { dessiner: (c) => <Flocon aColorier={c} />, viewBox: '0 0 100 100', singulier: 'flocon', pluriel: 'flocons', article: 'le' },
  bonnet: { dessiner: (c) => <Bonnet aColorier={c} />, viewBox: '0 0 100 84', singulier: 'bonnet', pluriel: 'bonnets', article: 'le' },
  etoile: { dessiner: (c) => <Etoile aColorier={c} />, viewBox: '0 0 100 100', singulier: 'étoile', pluriel: 'étoiles', article: "l'", feminin: true },
  boule: { dessiner: (c) => <Boule aColorier={c} />, viewBox: '0 -2 100 100', singulier: 'boule', pluriel: 'boules', article: 'la' },
  pereNoel: { dessiner: (c) => <PereNoel aColorier={c} />, viewBox: '0 4 100 98', singulier: 'Père Noël', pluriel: 'Pères Noël', article: 'le' },
  cadeau: { dessiner: (c) => <Cadeau aColorier={c} />, viewBox: '0 4 100 94', singulier: 'cadeau', pluriel: 'cadeaux', article: 'le' },
  renne: { dessiner: (c) => <Renne aColorier={c} />, viewBox: '0 0 100 104', singulier: 'renne', pluriel: 'rennes', article: 'le' },
  traineau: { dessiner: (c) => <Traineau aColorier={c} />, viewBox: '0 34 100 56', singulier: 'traîneau', pluriel: 'traîneaux', article: 'le' },
  chaussette: { dessiner: (c) => <Chaussette aColorier={c} />, viewBox: '0 0 100 100', singulier: 'chaussette', pluriel: 'chaussettes', article: 'la' },
  sucreDOrge: { dessiner: (c) => <SucreDOrge aColorier={c} />, viewBox: '0 0 100 104', singulier: "sucre d'orge", pluriel: "sucres d'orge", article: 'le' },
  chalet: { dessiner: (c) => <Chalet aColorier={c} />, viewBox: '0 8 100 90', singulier: 'chalet', pluriel: 'chalets', article: 'le' },
};

/** Illustration d'une clé ; signale une clé absente. */
export function illustrationPour(cle: string): Illustration {
  const illustration = ILLUSTRATIONS[cle];
  if (!illustration) throw new Error(`Aucune illustration pour « ${cle} ».`);
  return illustration;
}
