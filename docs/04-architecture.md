# 04 — Architecture · JessTech Edu Studio V1

> Version 0.9 — 05/12/2026 — statut : à valider

## 1. Décisions techniques
| Décision | Choix | Pourquoi |
|---|---|---|
| Rendu des pages | React dans le navigateur, impression via `window.print()` | Le navigateur gère polices locales, emojis et SVG ; remplace wkhtmltoimage |
| Stack | Vite + React + TypeScript | Connue, rapide à démarrer, typage du modèle de données |
| Style de l'interface | Tailwind v4 (plugin `@tailwindcss/vite`) | Barre de réglages et écrans de l'app |
| Style des pages imprimées | CSS dédié (`tokens.css`, `impression.css`) | Contrôle fin de `@page`, des variables de couleur et des unités `cqw` |
| Données | Fichiers JSON dans le dépôt | Pas de backend en V1, versionné avec Git |
| Aléatoire | Générateur à graine (mulberry32) | Pages reproductibles (RG3) |
| Polices | paquets `@fontsource/andika` (400, 700) et `@fontsource/grandstander` (600, 800), importés dans `main.tsx` | Vite empaquette les `.woff2` : servis localement, aucun appel réseau à l'impression |
| Illustrations | SVG en composants React (pictogrammes) + PNG (Filou, couverture) | Les SVG suivent les couleurs du thème ; Filou vient de Procreate |

## 2. Arborescence
```
jesstech-edu-studio/
├── docs/                         00 à 07, journal/, methode/ (voir docs/README.md)
├── public/                       favicon
├── src/
│   ├── main.tsx                  imports des polices et des styles
│   ├── App.tsx                   écran unique : état des réglages, du profil, des graines et de la feuille affichée ; pages, faces, composition ; trois zones
│   ├── app/                      interface (Tailwind), voir 05-maquettes.md §1
│   │   ├── EnTete.tsx            logo + titre
│   │   ├── BarreImpression.tsx   format, couleur / noir et blanc, imprimer
│   │   ├── Apercu.tsx            une page à la fois, ◀ ▶, compteur
│   │   ├── Panneaux.tsx          L'enfant, Le cahier, Cette page
│   │   ├── Reduction.tsx         contenu à taille réelle réduit par transform: scale()
│   │   └── TaillePapier.tsx      @page { size } selon le format (A4 portrait ou paysage)
│   ├── hooks/                    useEchelle.ts, useAjustementTexte.ts
│   ├── donnees.ts                seul lecteur des JSON de donnees/ (types, URL des images)
│   ├── cahier/                   logique pure, testable sans React
│   │   ├── composer.ts           catalogue + profil + thème → composition (RG14 à RG20), puis Page[]
│   │   ├── mission.ts            costume de Filou (RG8), graine d'une activité (RG3)
│   │   ├── pagination.ts         RG1, RG2, RG10
│   │   ├── disposition.ts        rangées de la page activités, numéros des consignes (RG2, RG6)
│   │   ├── habillages.ts         habillages manquants attribués sans répétition (RG14)
│   │   ├── niveaux.ts            classe dans une plage du catalogue
│   │   ├── profil.ts             modifications du profil par le formulaire (prénom borné, difficultés dans l'ordre du catalogue)
│   │   ├── regeneration.ts       graines posées par ↻ (RG3), appliquées à la composition ; activités des pages affichées
│   │   ├── assemblage.ts         pages → faces de feuille (A4, A5 feuille par jour RG21, livret RG22)
│   │   └── controles.ts          RG7 (répétition des mots)
│   ├── pages/                    un composant par type de page
│   │   ├── Face.tsx              face de feuille imprimée : A4 portrait, ou A4 paysage avec 2 Feuille A5
│   │   ├── Feuille.tsx           conteneur de page (cqw, format)
│   │   ├── PageCouverture.tsx
│   │   ├── PageOuverture.tsx
│   │   ├── PageCitrouilles.tsx
│   │   ├── PageImagier.tsx
│   │   ├── PageActivites.tsx
│   │   ├── PageCreative.tsx
│   │   ├── PageFinale.tsx
│   │   └── PageBravo.tsx
│   ├── composants/               Panneau, EnTetePage, Consigne, Picto, FilouExplique, ZoneActivite, Histoire, NoteParent
│   ├── activites/                un fichier par générateur + registre
│   │   ├── registre.ts
│   │   ├── formes.tsx            Boite, Chiffre (formes communes)
│   │   ├── parametres.ts         lecture des params d'une activité
│   │   ├── trouveLeMeme.tsx
│   │   ├── compter.tsx
│   │   ├── labyrinthe/           index.tsx (générateur) ; habillages.ts (registre) + un fichier par habillage
│   │   ├── chemin.tsx
│   │   └── …
│   ├── illustrations/            Fantome.tsx, Moulin.tsx, Citrouille.tsx… ; index.tsx (cadre et mots de chaque dessin), Dessin.tsx, Place.tsx
│   ├── lib/                      rng.ts, melange.ts, echelle.ts, ajustement.ts (réduction des textes, RG13), labyrinthe.ts (structure : murs, couloirs, impasses)
│   ├── types.ts                  modèle de données
│   └── styles/
│       ├── interface.css         Tailwind, polices et couleurs de l'interface (clair / sombre)
│       ├── tokens.css            couleurs (couleur + noir et blanc)
│       ├── pages.css             styles des pages en cqw (écran et impression)
│       └── impression.css        @page, sauts de page, masquage de l'interface
└── donnees/
    ├── profils/                  mathieu.json, clara.json
    ├── themes/halloween/
    │   ├── theme.json
    │   ├── missions.json
    │   └── images/               couverture.jpg, filou-citrouille.png, filou-cape.png…
    └── cahiers/                  halloween-2026-mathieu.json, halloween-2026-clara.json (avec la composition)
```

Le **thème** (`theme.json`, `missions.json`) contient ce qui est rédigé : titres, mots, « Filou t'explique », histoires, notes parent, graines. Le **cahier** (`cahiers/*.json`) contient ce qui est choisi pour un enfant : la composition de chaque mission (activités et disposition). Elle est écrite à la main en V1 et sera produite par `composer.ts` ensuite, sous la même forme. Les graines de « Régénérer » (RG3) sont gardées dans l'état de l'application et appliquées à la composition, sans backend pour les écrire dans le JSON (décision du 2026-12-04).

## 3. Modèle de données (`src/types.ts`)
```ts
export type Format = 'A4' | 'A5';
export type ModeImpression = 'couleur' | 'nb';
export type Assemblage = 'jour' | 'livret';   // A5 seulement (RG21, RG22)
// TPS sert aussi pour un enfant de 2 à 3 ans pas encore scolarisé.
export type Niveau = 'TPS' | 'PS' | 'MS' | 'GS' | 'CP' | 'CE1' | 'CE2' | 'CM1' | 'CM2';
export type ProfilId = string;

/** Taille réelle d'une page en pixels CSS (96 dpi) */
export const FORMATS: Record<Format, { largeur: number; hauteur: number }> = {
  A4: { largeur: 794, hauteur: 1123 },
  A5: { largeur: 559, hauteur: 794 },
};

export interface Adaptations {
  difficultes: Difficulte[];          // cases cochées par le parent
  consigne: 'picto' | 'orale';
  activitesParPage: Record<Format, number>;
  densite: 'faible' | 'moyenne';
  repetitionMots: number;
  motAColorier: boolean;
}

export interface Profil {
  id: ProfilId;
  prenom: string;
  age: number;
  niveau: Niveau;
  adaptations: Adaptations;
}

export interface Mot { id: string; maj: string; min: string; image: string }  // image : clé d'illustration

export interface Costume { missions: number[]; image: string; libelle: string }

export interface Theme {
  id: string;
  titre: string;
  sousTitre: string;
  couverture: string;
  couleursSemaines: string[];          // noms de variables CSS
  symboleProgression: 'citrouille' | 'etoile' | 'gland';
  mots: Mot[];
  costumes: Costume[];
  decorations: string[];               // clés d'illustration semées dans les jeux (impasses du labyrinthe)
  pages?: PagesTheme;                  // récit d'ouverture, page « Bravo », activité bonus (étape 9) ; voir types.ts
  comptines?: Comptine[];              // comptines à dire avec les gestes (jeu « à vivre », RG20) ; voir types.ts
}

/** Variante d'affichage d'un jeu (ex. labyrinthe en chemin de terre) : même structure, autre dessin. */
export interface Habillage {
  id: string;                          // clé du registre des habillages du jeu
  nom: string;
  themes: string[];                    // ambiances où il va bien ('tous', 'nature'…)
  encre: 'faible' | 'moyenne' | 'forte';
  niveaux: string;                     // plage de classes conseillée, ex. 'PS-GS'
}

export type Categorie = 'MF'|'GR'|'EC'|'LE'|'PH'|'VO'|'OR'|'CO'|'LO'|'NB'|'ES'|'TE'|'PV'|'AT'|'ME'|'MG'|'CR'|'EM';
export type Difficulte = 'consignes'|'vocabulaire'|'expression'|'prononciation'|'sons'|'lecture'|'ecriture'|'motricite'|'attention'|'memoire'|'espace'|'nombres'|'visuel';

/** Une entrée du catalogue (donnees/catalogue-jeux.json, voir docs/06) */
export interface Jeu {
  id: string;                    // clé du registre des générateurs
  nom: string;
  categorie: Categorie;          // ce qu'il travaille surtout
  secondaires: Categorie[];
  difficultes: Difficulte[];     // difficultés pour lesquelles il est conseillé
  niveaux: string;               // plage de classes, ex. 'TPS-MS' ou 'GS'
  materiel: string;
  generation: 'auto' | 'pictos' | 'texte' | 'scene';
  support: 'fiche' | 'decoupe' | 'jeu' | 'vivre' | 'bricolage';
  variantes: string[];           // formes, de la plus simple à la plus difficile (RG14, RG19)
  finale?: string;               // forme réservée à la mission finale (ex. 'grand labyrinthe final')
  habillages?: Habillage[];      // dessins possibles, jamais deux fois le même dans un cahier (RG14)
  // Marqueurs de documentation, ignorés par le générateur.
  dejaCode?: boolean;            // générateur déjà écrit dans le prototype
  nouveau?: boolean;
}

export type Largeur = 'pleine' | 'demi';

/** Une activité choisie pour une mission : exactement ce que composer.ts produira depuis le catalogue.
    La consigne n'y est pas : le générateur la déduit du type, de la variante et des paramètres. */
export interface ActiviteConfig {
  type: string;                        // id du jeu dans le catalogue = clé du registre
  largeur?: Largeur;                   // défaut : 'pleine'
  variante: string;                    // une des variantes du jeu dans le catalogue, tirée sans remise (RG14)
  habillage?: string;                  // pour un jeu qui en a : écrit dans le cahier, sinon attribué sans répétition (RG14)
  params?: Record<string, unknown>;    // objets du thème, ex. { objet: 'fantome' }
  graine?: number;                     // posée par « Régénérer » ; sinon graine de la mission + rang × 97 (RG3)
}

export type PictoId =
  | 'entoure' | 'doigt' | 'compte' | 'chemin' | 'relie' | 'colorie' | 'colle'
  | 'repasse' | 'main' | 'livre' | 'ciseaux' | 'paille' | 'bouche' | 'oreille';

/** Consigne d'une activité : un pictogramme + une phrase, une seule action (RG6). */
export interface ConsigneActivite { picto: PictoId; texte: string }

/** Rangées de 1 ou 2 blocs : 'explique' (Filou t'explique) ou index d'activité (RG2). */
export type Disposition = ('explique' | number)[][];

/** Choix des activités d'une mission pour un cahier : écrit à la main en V1, produit par composer.ts ensuite. */
export interface CompositionMission {
  disposition: Disposition;
  activites: ActiviteConfig[];
}

export interface TexteParProfil { [profil: ProfilId]: string }

export interface Mission {
  numero: number;                      // 0 = mission finale
  semaine: 1 | 2;
  titre: string;
  mots: string[];                      // clés vers Theme.mots
  explique: Record<ProfilId, { texte: string; question?: string }>;
  histoire: TexteParProfil;
  creative: Record<ProfilId, ActiviteConfig[]>;
  parent: TexteParProfil;
  graine: number;
}

export interface Cahier {
  id: string;
  profil: ProfilId;
  theme: string;
  missions: number[];                  // ordre, finale incluse
  format: Format;
  impression: ModeImpression;
  graine: number;                      // tirages du cahier entier : jeux, formes, paramètres, habillages (RG3, RG14)
  composition: Record<number, CompositionMission>;  // missions écrites à la main, gardées par composer.ts
}

export type Page =
  | { type: 'couverture' } | { type: 'ouverture' } | { type: 'progression' }
  | { type: 'imagier'; semaine: 1 | 2; cote: 'gauche' | 'droite' }
  | { type: 'activites'; mission: number; activites: ActiviteConfig[][] } // rangées
  | { type: 'creative'; mission: number }
  | { type: 'finale' } | { type: 'bravo' } | { type: 'dessins' } | { type: 'quatrieme' };

/** Une face de feuille imprimée : numéros de page (1 = couverture), null = moitié blanche.
    A4 : une page ; A5 : [gauche, droite] sur une feuille A4 paysage. */
export interface Face {
  pages: (number | null)[];
  cote: 'recto' | 'verso';              // verso : livret seulement
}
```

## 4. Contrat d'un générateur d'activité
```ts
export interface ContexteActivite {
  rng: Rng;             // neuf à chaque appel de rendre(), initialisé avec la graine de l'activité (RG3)
  demi: boolean;        // placée à côté d'un autre bloc (RG2)
  profil: Profil;
  theme: Theme;
  mission: Mission;
  filou: string;        // URL de l'image de Filou dans le costume de la mission (RG8)
}

export interface Generateur {
  type: string;                                        // id du jeu dans le catalogue
  consigne(config: ActiviteConfig): ConsigneActivite;  // picto + phrase, déduits des paramètres
  rendre(config: ActiviteConfig, ctx: ContexteActivite): JSX.Element;  // renvoie un <svg>
}
```
Ajouter une activité = créer un fichier dans `src/activites/` et l'inscrire dans `registre.ts`. Rien d'autre à modifier.
Le nom, les niveaux et les variantes d'un jeu restent dans le catalogue (source de vérité) : le générateur ne les recopie pas. Ce qui dépend du tirage (positions, nombres, murs du labyrinthe) est calculé par une fonction pure testée, à côté du générateur.

## 5. Flux
```
donnees/*.json ──► composer.ts ──► Page[] ──► assemblage.ts ──► Face[] ──► Apercu.tsx ──► <Face> × n ──► window.print()
                     │                                                                   └─ <Feuille> × 1 ou 2
                     ├─ pagination.ts  (activités par page, paires « demi », parité)
                     └─ controles.ts   (répétition des mots → avertissements)
```
`composer.ts`, `pagination.ts`, `assemblage.ts` et `controles.ts` sont des fonctions pures : elles se testent avec Vitest sans navigateur.

## 6. Styles d'impression
- `tokens.css` : variables de couleur sur `:root`, redéfinies sous `:root[data-impression="nb"]`.
- `Feuille.tsx` : la page est toujours rendue **à sa taille réelle** (A4 = 794 × 1123 px, A5 = 559 × 794 px à 96 dpi), en portrait, avec `container-type: inline-size` et tout le contenu en `cqw`.
- `Face.tsx` : une face de feuille imprimée. En A4, une `Feuille` portrait ; en A5, une feuille A4 paysage (1123 × 794 px) coupée en deux moitiés, chacune avec une `Feuille` A5 centrée. À l'écran, c'est la face qui est réduite par `transform: scale()`, jamais en changeant sa largeur : les polices ne descendent donc jamais sous la taille minimale imposée par les navigateurs mobiles. L'échelle vient de `calculerEchelle` (`lib/echelle.ts`, fonction pure testée), appelée par le hook `useEchelle`.
- `useAjustementTexte` (hook, appelé par `Feuille`) : avant l'affichage puis après le chargement des polices, mesure chaque bloc `.bloc-texte` (consigne, « Filou t'explique », note pour l'adulte, prénom de l'en-tête) et réduit sa variable `--kb` tant qu'il déborde, puis `--kp` au niveau de la page (RG13). Le calcul est dans `lib/ajustement.ts` (fonction pure testée, réglages du prototype). Il est refait quand le format change, et dès que le contenu de la page change (autre page, prénom, activité régénérée) : un `MutationObserver` surveille les textes et les nœuds de la `Feuille`, pas les attributs, où l'ajustement écrit `--kb` et `--kp` (pas de boucle). Son rappel passe en microtâche, avant que la page soit dessinée : pas de clignotement. Un nouveau bloc de texte n'a qu'à porter la classe `.bloc-texte`. Les faces cachées à l'écran sont en `visibility: hidden` et non `display: none` : elles restent mesurables, donc ajustées avant l'impression.
- `impression.css` : `@page { size: … ; margin: 0 }` injecté selon le format (A4 portrait en A4, A4 paysage en A5), `break-after: page` sur chaque face, interface masquée. Le livret s'imprime en recto verso, retournement sur le bord court (RG22).

## 7. Plan de démarrage
Les étapes 3 et suivantes suivent l'ordre de construction de la maquette (`05-maquettes.md` §2), pour vérifier chaque étape à l'écran.
1. ✅ Projet Vite React + TypeScript, Tailwind, polices `@fontsource` et TypeScript `strict`. Les dossiers de `src/` et `donnees/` sont créés au fil des étapes, quand ils reçoivent du code.
2. ✅ `types.ts`, `lib/rng.ts`, `styles/tokens.css`, `styles/impression.css`.
3. ✅ **Coquille de l'interface + Feuille A4/A5** :
   1. ✅ Coquille en trois zones, valeurs factices.
   2. ✅ Réglages Format et Couleur / Noir et blanc branchés.
   3. ✅ Docs techniques de l'assemblage A5 (04, 05, 07).
   4. ✅ `Feuille.tsx` à taille réelle, réduite par `useEchelle` → `calculerEchelle` (`lib/echelle.ts`, testé).
   5. ✅ `cahier/assemblage.ts` : `facesParJour` (RG21), testé.
   6. ✅ `Face.tsx`, 29 pages factices, navigation ◀ ▶ par face, choix Assemblage en A5.
   7. ✅ Impression au bon format (A4 portrait, A4 paysage en A5).
   8. ✅ `completerLivret` et `facesLivret` (RG22), testés.
   9. ✅ Livret à l'écran et à l'impression.
   10. ✅ Journal.
4. ✅ **Contenu** : la page activités de la mission 4 de Mathieu, identique au PDF imprimé (Clara viendra ensuite) :
   1. ✅ Données de la mission 4 (thème, profil, cahier avec sa composition) et contrat des générateurs.
   2. ✅ `Panneau`, `EnTetePage`, `Consigne`, `Picto`, `FilouExplique`, `NoteParent` ; `PageActivites` selon la disposition (RG2).
   3. ✅ Illustrations de la mission 4 et activité « trouve le même ».
   4. ✅ Activité « compter » (tirage pur et testé).
   5. ✅ Activité « labyrinthe » : structure pure et testée (murs identiques au prototype), système d'habillages (attribués sans répétition, RG14), « traits simples », « chemin de terre » et « haie », « Départ », « Arrivée » et décorations dans les impasses.
   5 bis. ✅ Habillages « pas japonais », « rivière », « château en pierres » et « chemin à pointillés ».
   6. ✅ `useAjustementTexte` (RG13) : calcul pur dans `lib/ajustement.ts`, puis hook branché sur `Feuille`.
   7. ✅ Journal.
5. ✅ **Formulaire** : prénom, classe et difficultés branchés sur le profil (état de `App`, non gardé au rechargement) :
   1. ✅ Ajustement des textes relancé par un `MutationObserver` quand le contenu d'une page change ; plus de clé de contenu sur `Feuille`.
   2. ✅ Prénom de l'en-tête en `.bloc-texte`, largeur bornée.
   3. ✅ `cahier/profil.ts` (testé), profil dans l'état de `App`, prénom branché (20 caractères au plus).
   4. ✅ Classe branchée : choix des habillages selon la classe (sans effet visible tant que le seul labyrinthe a son habillage écrit dans le cahier).
   5. ✅ Difficultés enregistrées dans le profil (utilisées par `composer.ts` à l'étape 7).
   6. ✅ Journal.
6. ✅ **Boutons ↻** : régénération des activités de la page affichée (graines gardées dans l'état de `App`, perdues au rechargement, décision du 2026-12-04) :
   1. ✅ Doc : RG3 sans backend (03), panneau « Cette page » (05).
   2. ✅ `cahier/regeneration.ts` : `regenerer` (graine actuelle + 1) et `appliquerGraines` (habillage inchangé), testés.
   3. ✅ Feuille affichée, pages, faces et composition remontées dans `App` ; `Apercu` ne fait plus qu'afficher.
   4. ✅ `activitesDesPages` (numéros des consignes, testé) et boutons ↻ dans `Panneaux`, regroupés par page en A5.
   5. ✅ Journal.
7. ✅ **Composition automatique du cahier** (faite le 2026-12-09, avant Noël dans l'application ; algorithme dans `06-catalogue-jeux.md` §7 bis) :
   1. ✅ Conception (06 §7 bis, décision du jour).
   2. ✅ Champ `graine` du `Cahier` (JSON d'Halloween et de Noël).
   3. ✅ `composer.ts` : choix des jeux de chaque mission (RG15 à RG18, RG20), testé sur les 10 missions de Noël pour Mathieu et Clara.
   4. ✅ Formes sans répétition et en progression (RG14, RG19), forme finale (champ `finale` du catalogue).
   5. ✅ `parametres.ts` : objets du thème pour les jeux portés.
   6. ✅ Disposition (RG2) et habillages tirés avec la graine du cahier.
   7. ✅ Branchement dans `App` (missions écrites gardées pour le profil enregistré, décision du 2026-12-09), zone « Jeu à venir », journal.

   `composer.ts` choisit les jeux de chaque mission dans le catalogue selon la classe et les difficultés de l'enfant (RG15 à RG20) et tire les variantes sans répétition (RG14, RG19). `attribuerHabillages` passe du choix dans l'ordre du catalogue à un seul tirage avec la graine du cahier (champ `graine` ajouté au type `Cahier` à cette étape, utilisé aussi par `composer.ts`), stable quand on régénère (décision du 2026-10-23). Il produit la composition sous la forme écrite à la main jusque-là (`CompositionMission`) : les pages et les générateurs n'ont rien à changer.
8. ✅ **Noël dans l'application** (faite le 2026-12-09 pour Mathieu ; Clara quand l'application saura choisir un profil) :
   1. Plan de l'étape (ce paragraphe).
   2. `donnees.ts` charge tous les thèmes : `donneesDuTheme(id)` rend le thème, ses missions, le cahier de l'enfant et ses images (`import.meta.glob` sur `donnees/themes/*/images/`). `donnees.ts` reste le seul fichier qui lit `donnees/`.
   3. Couleurs du thème : `tokens.css` redéfinit ses variables sous `[data-vacances="noel"]` (valeurs de `reference/noel/couleurs.css` ; `data-theme` sert déjà au mode clair ou sombre de l'interface) ; le mode noir et blanc garde la priorité (règle « aucune couleur en dur »).
   4. Dessins de Noël portés de `reference/noel/dessins.js` dans `src/illustrations/` et inscrits dans `ILLUSTRATIONS` ; un test vérifie que chaque mot de chaque thème a son dessin.
   5. Liste « Vacances » du panneau : Noël disponible ; le thème choisi est un état de `App` qui pilote les données, la composition, la page activités et `data-vacances` ; les graines ↻ repartent de zéro au changement de thème.
   6. Vérification à l'écran (cahier de Noël de Mathieu, couleur et noir et blanc) et journal.

   Les pages autres que « activités » restaient des pages factices jusqu'à l'étape 9 ; les jeux de Noël pas encore portés s'affichent en « Jeu à venir ». En plus du plan : « trouve le même » dessine le modèle choisi par `params.objet` (fantôme, bonhomme de neige, cadeau, renne), avec la mise en page en carré du prototype à côté d'un autre bloc et la forme TPS « montre le même » (picto `doigt`).
9. ✅ **Cahiers de Noël imprimables depuis l'application** (faite le 2026-12-09 ; le prototype reste la solution de secours pour les PDF du 17/12) : toutes les pages de `reference/noel/pages.js` et tous les jeux des deux cahiers portés en React, sans changer leur rendu.
   1. Plan et décision du jour.
   2. Choix de l'enfant dans le panneau (Mathieu, Clara) ; un thème sans cahier pour l'enfant n'est pas proposé.
   3. `cahier/pages.ts` : liste typée des pages d'un cahier (couverture, ouverture, progression, imagiers, activités et création de chaque mission, finale, bravo, puis les pages bonus non numérotées) à la place de `pagesFactices.ts` ; l'aperçu rend chaque type, une page pas encore portée reste une page de test.
   4. Jeux de Mathieu : `ombres`, `chercheTrouve`, `intrus`, `suite`, `motImage`.
   5. Jeux de Clara : `montreObjet`, `gommettes`, `cheminDoigt`, `pointilles` ; formes finales du labyrinthe et du chemin au doigt.
   6. Pages couverture, ouverture, « Mes étoiles » et imagiers.
   7. Page « histoire et création » : scène à colorier et à décorer de gommettes, mot à repasser (lettres de `reference/noel/lettres.js`).
   8. Mission finale et page « Bravo ».
   9. Activité bonus : mode d'emploi, marionnettes, carte de Noël.
   10. Vérification (PDF des deux cahiers comparés au prototype, couleur et noir et blanc) et journal.

   Les textes et dessins propres à un thème (récit d'ouverture, page « Bravo », activité bonus) vont dans `theme.json` (champs facultatifs) : un thème qui ne les a pas encore garde une page de test.

   Le rendu de chaque page est choisi par `pages/PageDuCahier.tsx` ; les lettres à repasser sont dans `lib/lettres.ts` (logique pure, testée) et dessinées par `composants/MotARepasser.tsx`. `lib/labyrinthe.ts` accepte une entrée et une sortie sur n'importe quel côté (grand labyrinthe final, de haut en bas).
10. **Variété et difficulté des activités** (commencée le 2026-12-09, après l'impression test) : les formes du catalogue donnaient parfois le même dessin, repris tel quel du prototype. Chaque forme a maintenant son dessin, tiré avec la graine de l'activité, et la difficulté suit la classe.
   1. Plan et décision du jour.
   2. Labyrinthes : taille selon la classe (plus grand et plus long en GS) ; formes « grille ronde », « en forme d'objet » et « avec objets à ramasser » vraiment dessinées.
   3. Gommettes des pages « histoire et création » : positions tirées avec la graine de la mission, autour du dessin sans le chevaucher.
   4. Chemins au doigt et pointillés : tracés générés avec la graine (amplitude, nombre de bosses, sens) et formes manquantes.
   5. « Cherche et trouve » : la scène en désordre et les objets tournés différents de la grille.
   6. Cahiers écrits à la main : plus de forme répétée sans raison ; un test le vérifie.

Commits prévus (étape 3, un par sous-étape) :
- `feat: coquille de l'interface en trois zones`
- `feat: réglages format et couleur / noir et blanc`
- `docs: assemblage A5 dans l'architecture et la maquette`
- `feat: feuille à taille réelle réduite à l'écran`
- `feat: ordre des pages A5 en une feuille par jour`
- `feat: aperçu feuille par feuille et navigation`
- `feat: impression du cahier au bon format`
- `feat: ordre des pages du livret plié`
- `feat: aperçu et impression du livret plié`
- `docs: journal de l'étape 3`
