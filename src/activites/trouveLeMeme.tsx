import type { JSX } from 'react';
import { Dessin } from '../illustrations/Dessin.tsx';
import { Fantome, type OptionsFantome } from '../illustrations/Fantome.tsx';
import { illustrationPour } from '../illustrations/index.tsx';
import { BonhommeDeNeige, Cadeau, Renne, type OptionsBonhomme, type OptionsCadeau, type OptionsRenne } from '../illustrations/noel.tsx';
import { Place } from '../illustrations/Place.tsx';
import { melange } from '../lib/melange.ts';
import type { Rng } from '../lib/rng.ts';
import type { ActiviteConfig } from '../types.ts';
import type { Generateur } from './registre.ts';

// Options d'un dessin : celles de son composant (OptionsFantome, OptionsBonhomme…), selon le dessin.
type Options = Record<string, unknown>;

interface Modele {
  dessiner(options: Options): JSX.Element;
  base: Options;          // le modèle
  differences: Options[]; // un seul détail change par rapport au modèle
  tirage: 'fixe' | 'trois-parmi';
}

// Dessins qui ont des détails à comparer (prototypes d'Halloween et de Noël).
// Fantôme : les trois mêmes différences, comme le prototype d'Halloween (cahiers déjà imprimés).
// Noël : trois différences tirées parmi celles du dessin (reference/noel/generateurs.js, MODELES).
const MODELES: Record<string, Modele> = {
  fantome: {
    dessiner: (o) => <Fantome {...(o as OptionsFantome)} />,
    base: { yeux: 'rond', bouche: 'sourire', bras: true, noeud: true },
    differences: [{ noeud: false }, { bouche: 'o' }, { bras: false }],
    tirage: 'fixe',
  },
  bonhommeDeNeige: {
    dessiner: (o) => <BonhommeDeNeige {...(o as OptionsBonhomme)} />,
    base: {},
    differences: [{ echarpe: false }, { boutons: 2 }, { nez: 'rond' }, { bras: false }],
    tirage: 'trois-parmi',
  },
  cadeau: {
    dessiner: (o) => <Cadeau {...(o as OptionsCadeau)} />,
    base: {},
    differences: [{ noeud: false }, { motif: 'rayures' }, { motif: 'pois' }, { etiquette: true }],
    tirage: 'trois-parmi',
  },
  renne: {
    dessiner: (o) => <Renne {...(o as OptionsRenne)} />,
    base: {},
    differences: [{ bois: false }, { nez: 'noir' }, { collier: false }],
    tirage: 'trois-parmi',
  },
};

/** Dessins que « trouve le même » sait décliner en détails fins (hors forme TPS, qui compare deux dessins). */
export const OBJETS_TROUVE_LE_MEME = Object.keys(MODELES);

const TPS = '1 parmi 2 (TPS)';

export interface TirageTrouveLeMeme {
  modele: Options;
  choix: Options[];   // le modèle et trois variantes, mélangés
}

const FACILE = '1 parmi 4';

/** Ordre des quatre dessins à comparer au modèle. « Détails fins » : un seul détail change par dessin (mêmes tirages
    que les prototypes). « 1 parmi 4 », plus facile : deux détails changent à la fois, l'intrus se voit mieux. */
export function tirerTrouveLeMeme(rng: Rng, objet = 'fantome', variante?: string): TirageTrouveLeMeme {
  const { base, differences, tirage } = modelePour(objet);
  const ordre = tirage === 'fixe' ? differences : melange(differences, rng);
  const retenues = variante === FACILE
    ? [0, 1, 2].map((k) => ({ ...ordre[k % ordre.length], ...ordre[(k + 1) % ordre.length] }))
    : ordre.slice(0, 3);
  return { modele: base, choix: melange([{}, ...retenues].map((d) => ({ ...base, ...d })), rng) };
}

function modelePour(objet: string): Modele {
  const modele = MODELES[objet];
  if (!modele) throw new Error(`« Trouve le même » : pas de détails à comparer pour « ${objet} ».`);
  return modele;
}

const objetDe = (config: ActiviteConfig) => (typeof config.params?.objet === 'string' ? config.params.objet : 'fantome');

// Cadre pointillé du modèle, avec son étiquette.
const cadre = (x: number, y: number, largeur: number, hauteur: number) => (
  <>
    <rect x={x} y={y} width={largeur} height={hauteur} rx="10" fill="none" stroke="var(--doux)" strokeWidth="2" strokeDasharray="6 5" />
    <text x={x + largeur / 2} y={y + hauteur - 6} textAnchor="middle" fontSize="12" fill="var(--doux)" fontFamily="Andika, sans-serif">
      modèle
    </text>
  </>
);

const separateur = (x1: number, y1: number, x2: number, y2: number) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--bois-fonce)" strokeWidth="2.4" strokeLinecap="round" />
);

export const trouveLeMeme: Generateur = {
  type: 'trouveLeMeme',

  consigne: (config) => {
    if (config.variante === TPS) return { picto: 'doigt', texte: 'Montre le dessin pareil au modèle.' };
    const { article, singulier } = illustrationPour(objetDe(config));
    return { picto: 'entoure', texte: `Entoure ${article === "l'" ? "l'" : `${article} `}${singulier} pareil au modèle.` };
  },

  rendre: (config, ctx) => {
    const objet = objetDe(config);

    // TPS : le modèle, puis lui et un autre dessin du thème, en grand.
    if (config.variante === TPS) {
      const autre = typeof config.params?.autre === 'string' ? config.params.autre : objet;
      const choix = melange([objet, autre], ctx.rng);
      return (
        <svg viewBox="0 0 240 230" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Montre le même">
          {cadre(70, 2, 100, 104)}
          <Dessin cle={objet} x={80} y={6} largeur={80} hauteur={80} />
          {separateur(10, 116, 230, 116)}
          {choix.map((cle, i) => <Dessin key={i} cle={cle} x={14 + i * 116} y={128} largeur={96} hauteur={96} />)}
        </svg>
      );
    }

    const { dessiner } = modelePour(objet);
    const { viewBox } = illustrationPour(objet);
    const { modele, choix } = tirerTrouveLeMeme(ctx.rng, objet, config.variante);

    // À côté d'un autre bloc : le modèle en haut, les quatre dessins en carré dessous.
    if (ctx.demi) {
      return (
        <svg viewBox="0 0 230 350" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Trouve le même">
          {cadre(65, 2, 100, 118)}
          <Place x={75} y={6} largeur={80} hauteur={92} viewBox={viewBox}>{dessiner(modele)}</Place>
          {separateur(10, 130, 220, 130)}
          {choix.map((options, i) => (
            <Place key={i} x={20 + (i % 2) * 104} y={140 + Math.floor(i / 2) * 104} largeur={90} hauteur={96} viewBox={viewBox}>
              {dessiner(options)}
            </Place>
          ))}
        </svg>
      );
    }

    // Pleine largeur (dimensions du prototype) : le modèle à gauche, séparateur, puis les quatre choix.
    const pas = 106;
    const x0 = 144;
    const h = 128;
    return (
      <svg viewBox={`0 0 ${x0 + 4 * pas} ${h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Trouve le même">
        {cadre(3, 4, 112, h - 8)}
        <Place x={14} y={8} largeur={90} hauteur={99} viewBox={viewBox}>{dessiner(modele)}</Place>
        {separateur(128, 10, 128, h - 10)}
        {choix.map((options, i) => (
          <Place key={i} x={x0 + i * pas} y={14} largeur={90} hauteur={99} viewBox={viewBox}>{dessiner(options)}</Place>
        ))}
      </svg>
    );
  },
};
