# Journal de développement

## 2026-10-17
Fait :
- Conception complète : documents 00 à 07, catalogue de 97 jeux, méthode JessTech rédigée.
- Prototypes HTML des cahiers de Mathieu et Clara, PDF imprimés pour les vacances.
- Documentation rangée dans le dépôt.

Reste à faire :
- Première session Claude Code : initialisation Vite + React + TypeScript + Tailwind, polices, arborescence.
- Porter la page activités de la mission 4 en React.

Problèmes rencontrés :
- Textes qui débordaient sur téléphone : résolu par le rendu à taille réelle (voir décision du 2026-10-12).

## 2026-10-17 — Première session Claude Code (étape 1)
Fait :
- Lecture de toute la doc et du prototype de Mathieu, plan de l'étape 1 validé.
- Tailwind v4 (plugin `@tailwindcss/vite`), TypeScript `strict`, `index.html` en français.
- Polices Andika (400, 700) et Grandstander (600, 800) importées depuis `@fontsource` dans `main.tsx`.
- `src/index.css` déplacé en `src/styles/interface.css` ; restes du gabarit Vite supprimés.
- Doc mise à jour : `04-architecture.md` v0.2, décision « polices via @fontsource », README (prérequis, commandes, « Comment ce projet est fait »).
- `npm audit fix` : postcss, nanoid et source-map-js mis à jour, 0 vulnérabilité.
- `CLAUDE.md` : sous-étapes courtes, modifications par l'outil d'édition, pas de ligne Co-Authored-By.

Reste à faire :
- Étape 2 : `types.ts`, `lib/rng.ts` avec Vitest et un premier test, `styles/tokens.css`, `styles/impression.css`.
- Étape 3 : `Feuille.tsx` et une page vide A4/A5 qui s'imprime correctement.
- Étape 4 : `Panneau`, `Consigne`, `FilouExplique`, puis `PageActivites` de la mission 4.
- Remplacer le favicon Vite par un pictogramme de Filou.

Problèmes rencontrés :
- Le dépôt contenait déjà le projet Vite, mais avec `@import "tailwindcss"` sans Tailwind installé (build cassé) : corrigé.
- `04-architecture.md` prévoyait à la fois `public/fonts/` et `@fontsource` : `public/fonts/` abandonné.

## 2026-10-18 — Étape 2 : modèle de données, aléatoire à graine, styles des pages
Fait :
- `src/types.ts` : modèle de données aligné sur `donnees/catalogue-jeux.json` (niveaux par classe, catégorie `EM`, marqueurs `dejaCode` et `nouveau` optionnels) et constante `FORMATS` (A4 794 × 1123 px, A5 559 × 794 px). `04-architecture.md` v0.3 et décision du jour.
- Vitest 5 installé (`npm run test`, environnement `node`).
- `src/lib/rng.ts` (mulberry32) et `src/lib/melange.ts` (Fisher-Yates) portés du prototype ; 8 tests, dont les tirages de la graine 404 figés sur ceux du prototype.
- `src/styles/tokens.css` : couleurs des pages et redéfinition sous `data-impression="nb"`.
- `src/styles/impression.css` : `@page` A4 sans marge, saut de page par `.feuille`, `.interface-seulement` masqué.

Reste à faire :
- Étape 3 : `Feuille.tsx` et une page vide A4/A5 qui s'imprime correctement ; injecter `@page { size }` selon le format ; vérifier si `.feuille` a besoin de `width: 210mm` à l'impression.
- Variables d'interface (`--ui-*`, mode sombre) à placer dans `interface.css` quand l'interface sera construite.
- Étape 4 : contrat `Generateur` / `ContexteActivite` (`React.JSX.Element`), puis `Panneau`, `Consigne`, `FilouExplique`, `PageActivites` de la mission 4.
- Remplacer le favicon Vite par un pictogramme de Filou.

Problèmes rencontrés :
- `types.ts` de la doc ne correspondait pas au catalogue (niveaux, catégorie `EM`, champs en plus) : corrigé, voir `decisions.md`.
- `vitest run` sans fichier de test se termine en erreur : normal, résolu dès les premiers tests.

## 2026-10-18 — Étape 3 : coquille de l'interface + Feuille A4/A5
Fait :
- Doc : un seul écran en trois zones (03 §3, 04 §2 et §7, décision du jour), construit dans l'ordre de `05-maquettes.md` §2. Puis A5 imprimé par deux sur A4 paysage, avec deux assemblages : F14, F15, RG21, RG22, objet Face (01, 03, 04, 05, 07, décision du jour).
- Coquille : `EnTete`, `BarreImpression`, `Apercu`, `Panneaux` (valeurs factices), couleurs d'interface `--ui-*` en clair et sombre déclarées comme couleurs Tailwind. Chaque champ a un `id`, un `name` et un label relié par `htmlFor` (issues Chrome corrigées).
- Réglages branchés : Format, Couleur / Noir et blanc (`data-impression` sur `<html>`), Assemblage visible en A5 seulement.
- `lib/echelle.ts` (`calculerEchelle`, testé) appelé par `hooks/useEchelle.ts` (`ResizeObserver`) ; `Reduction`, `Feuille`, `PageVide`, `styles/pages.css`.
- `cahier/assemblage.ts` : `tailleFace`, `taillePapier`, `facesA4`, `facesParJour` (RG21), `completerLivret`, `facesLivret` (RG22), `calculerFaces`, `libelleFace`. 41 tests au total.
- `Face` (A4 portrait, ou A4 paysage avec deux `Feuille` A5), 29 pages factices, navigation ◀ ▶ par face avec compteur.
- Impression : toutes les faces rendues, seule la face courante visible à l'écran ; `@page` injecté par `TaillePapier` (A4 portrait ou paysage) ; zones de l'écran remises en bloc ; faces calées à 210 × 297 mm.
- Livret plié de 32 pages imprimé (recto verso, bord court), plié et vérifié sur papier.

Reste à faire :
- Étape 4 : contrat `Generateur` / `ContexteActivite` (`React.JSX.Element`), puis `Panneau`, `Consigne`, `FilouExplique`, `PageActivites` de la mission 4 dans l'aperçu ; `useAjustementTexte` (RG13).
- Étape 5 : formulaire (prénom, classe, difficultés) branché sur le profil. Étape 6 : boutons ↻.
- Le style des pages portées du prototype va dans `pages.css` : à renommer la classe `.feuille` du prototype (contenu de page), déjà prise par le conteneur.
- Remplacer le favicon Vite par un pictogramme de Filou ; logo provisoire `filou-cape.png`.

Problèmes rencontrés :
- 794 × 1123 px font 210,08 × 297,13 mm : sans calage en mm à l'impression, chaque face aurait poussé une page blanche (comme le prototype l'avait déjà résolu).
- Le saut de page sur `.feuille` aurait coupé les deux pages A5 d'une même face : déplacé sur `.face`.
- Ordre incertain entre variantes Tailwind `lg:` et `print:` : règles d'impression écrites hors couche dans `impression.css`, sur des classes nommées.

## 2026-10-18 au 2026-10-23 — Étape 4 : page activités de la mission 4
Fait :
- Composition des missions dans le JSON du cahier (`CompositionMission`), consignes déduites par chaque générateur, contrat `Generateur` / `ContexteActivite` (décision du 2026-10-18).
- `Panneau`, `EnTetePage`, `Consigne`, `Picto`, `FilouExplique`, `NoteParent`, `ZoneActivite` ; `PageActivites` rangée selon la disposition (RG2, `cahier/disposition.ts`).
- Illustrations de la mission 4 ; activités « trouve le même » et « compter », tirages purs et testés.
- Labyrinthe : structure pure dans `lib/labyrinthe.ts` (murs identiques au prototype), séparée de son dessin. Sept habillages : traits simples, chemin de terre, haie, pas japonais, rivière, château en pierres, chemin à pointillés (tous les couloirs à repasser, murs clairs). « Départ », « Arrivée », décorations du thème dans les impasses. `attribuerHabillages` sans répétition (RG14).
- Doc : habillages tirés au hasard avec la graine du cahier, en un seul tirage, stables quand on régénère ; champ `graine` du `Cahier` prévu à l'étape 7 (décision du 2026-10-23).
- RG13 : `lib/ajustement.ts` (`deborde`, `reduireJusquaTenir`, testés) et `useAjustementTexte`, appelé par `Feuille`, refait quand le format ou le numéro de page change. Blocs repérés par la classe `.bloc-texte`. Vérifié à l'écran en A4 et en A5 avec une consigne allongée.

Reste à faire :
- Étape 5 : formulaire (prénom, classe, difficultés). La clé de contenu de `Feuille` devra changer avec ce qui modifie les textes (prénom, profil), sinon l'ajustement n'est pas refait. Étape 6 : boutons ↻, avec les graines dans la clé.
- Étape 7 : champ `graine` du `Cahier`, `attribuerHabillages` tiré avec cette graine.
- Pages de Clara ; autres types de pages (couverture, imagier, créative, finale) avec leurs blocs `.bloc-texte`.
- Variante facile « chemin solution en pointillés » pour la TPS et la PS.
- Remplacer le favicon Vite par un pictogramme de Filou.

Problèmes rencontrés :
- Les faces cachées à l'écran étaient en `display: none` : leurs textes ne se mesuraient pas, et seraient sortis non ajustés à l'impression. Elles sont maintenant en `visibility: hidden`, empilées sous la face courante.
- Une coupure de courant pendant la correction de la doc des habillages : les trois fichiers vérifiés et réalignés avant le commit.

## 2026-12-04 — Étape 5 : formulaire branché sur le cahier
Fait :
- Reprise après une pause : récapitulatif et plan de l'étape 5 validés.
- RG13 : `useAjustementTexte` relance l'ajustement grâce à un `MutationObserver` (textes et nœuds de la `Feuille`, pas les attributs) ; la prop `cle` de `Feuille` est supprimée. L'étape 6 (↻) n'aura rien à ajouter (décision du jour).
- Prénom de l'en-tête en `.bloc-texte`, largeur bornée à 24 cqw, sans retour à la ligne : un prénom long se réduit au lieu d'écraser le panneau.
- `cahier/profil.ts` : `changerPrenom` (20 caractères au plus) et `basculerDifficulte` (ordre du catalogue), 6 tests (117 au total).
- Profil dans l'état de `App`, passé à `Apercu` et `Panneaux` ; prénom, classe et difficultés branchés. Habillages recalculés quand la classe change.

Reste à faire :
- Étape 6 : boutons ↻ de la page affichée.
- Étape 7 : `composer.ts` (c'est lui qui donnera un effet visible à la classe et aux difficultés), champ `graine` du `Cahier`.
- Garder le profil au rechargement (aujourd'hui on repart de `mathieu.json`).
- Prénom vide : la ligne du prénom n'a plus de hauteur ; prévoir une ligne d'écriture si on veut que l'enfant l'écrive à la main.
- Pages de Clara ; autres types de pages ; variante facile du labyrinthe ; favicon.

Problèmes rencontrés :
- Changer de classe ne change encore rien de visible : le seul labyrinthe composé (mission 4) a son habillage écrit dans le cahier, et `attribuerHabillages` ne complète que les habillages manquants.

## 2026-12-04 au 2026-12-05 — Étape 6 : boutons ↻
Fait :
- Doc : graines régénérées gardées dans l'état de l'application, perdues au rechargement (choix a) ; RG3 (03) et panneau « Cette page » (05) mis à jour (décision du 2026-12-04).
- `cahier/regeneration.ts` : `regenerer` (graine actuelle + 1, RG3), `appliquerGraines` (habillage, variante et paramètres inchangés), `activitesDesPages` (boutons numérotés comme les consignes, RG6). 10 tests (127 au total).
- Feuille affichée, pages, faces et composition remontées dans `App`, qui les passe à `Apercu` et à `Panneaux`.
- Panneau « Cette page » : un bouton ↻ par activité, regroupés sous « Page N » (deux pages par feuille en A5), libellés pour les lecteurs d'écran, phrase quand la feuille n'a pas d'activité. Le changement de graine est relu dans l'état le plus récent (deux clics rapides = deux tirages).
- Étapes 5 et 6 vérifiées à l'écran le 2026-12-05 : prénom long ajusté en A4 et en A5, boutons ↻ (habillage gardé, textes ajustés), aperçu avant impression sans débordement.

Reste à faire :
- Étape 7 : `composer.ts`, champ `graine` du `Cahier`, habillages tirés avec cette graine.
- Sauvegarde du profil et des graines (navigateur ou export du JSON du cahier), à décider ensemble.
- Configurer eslint : `npx eslint` ne trouve pas de fichier de configuration.
- Prénom vide sans ligne d'écriture ; pages de Clara ; autres types de pages ; variante facile du labyrinthe ; favicon.

Problèmes rencontrés :
- Sur la mission 4, le labyrinthe est la 3ᵉ activité du cahier mais porte la consigne 1 : les boutons suivent les numéros des consignes (`rangeesDePage`), pas l'ordre du cahier.

## 2026-12-05 — Cahiers de Noël par les prototypes
Fait :
- Doc : cahier de Noël fait avant la suite de l'application, par les prototypes, PDF le 17/12 (décision du 2026-12-05) ; CLAUDE.md, `04-architecture.md` (étape 7 reportée) et `07-feuille-de-route.md` mis à jour.
- `docs/themes/noel.md` validé : histoire et titres des 10 missions, 12 mots, 4 costumes de Filou, couleurs, jeux de chaque mission pour Mathieu (GS) et Clara (TPS), fin du cahier et bonus.
- Données au format de l'application : `donnees/themes/noel/theme.json` (mots, costumes, décorations), `missions.json` (textes), `donnees/cahiers/noel-2026-mathieu.json` et `noel-2026-clara.json`, `donnees/profils/clara.json`. Images provisoires de Filou (4 poses) et de la couverture.
- `src/donnees-noel.test.ts` : cohérence des données de Noël, dont les seules répétitions de forme admises (RG14 quand le catalogue manque de formes, décision du 2026-12-05). 144 tests au total.
- Prototype `reference/noel/` : couleurs, dessins des semaines 1 et 2 (avec `planche-dessins.html` pour les vérifier), générateurs et pages ; il lit les JSON quand il est servi par `npm run dev`.

Reste à faire :
- Parcourir les cahiers de Mathieu et Clara page par page, corriger ce qui manque ou déborde, imprimer un test (16/12), produire les PDF (17/12).
- Dessins définitifs de Filou et de la couverture, ou PDF avec les images provisoires : à décider.
- Après les vacances : étape 7 (`composer.ts`, champ `graine` du `Cahier`).

Problèmes rencontrés :
- Avec 10 missions, certains jeux reviennent plus souvent que le catalogue n'a de formes adaptées à la GS ou à la TPS : répétitions listées dans `noel.md` et vérifiées par le test.

## 2026-12-09 — Cahiers de Noël : jeux de Clara, Filou, mot à repasser
Fait :
- Reprise après une pause : état des lieux (étapes 5 et 6 déjà faites le 04/12), journal du 05/12 rattrapé.
- Feuille de route v0.4 : piste du format A6 en livret de poche, avec des polices par thème (décision du jour).
- Permissions de Claude Code dans `.claude/settings.local.json` (commandes sans risque autorisées, `rm`, `git push`, `git reset`, `git rebase`, `npm install` refusés).
- Prototype de Noël : les 4 jeux qui manquaient à Clara (montre l'objet, gommettes, chemins au doigt, pointillés). Plus aucun « Jeu à venir ».
- Consignes au doigt pour les ombres et « montre le même » en TPS.
- Dessins définitifs de Filou (bonnet, écharpe, cadeau, pull avec couronne) à la place des images provisoires (décision du jour, `noel.md` §3).
- Mot à repasser en vrais pointillés, tracé trait par trait (`reference/noel/lettres.js`), avec un point vert au départ de chaque trait.

Reste à faire :
- Relecture complète des deux cahiers, en couleur et en noir et blanc.
- Impression test le 16/12, PDF le 17/12 (connexion internet nécessaire pour les polices Google Fonts).
- Dessins de Filou en meilleure résolution pour les prochaines couvertures.
- Après les vacances : étape 7 (`composer.ts`, champ `graine` du `Cahier`).

Problèmes rencontrés :
- Le contour pointillé d'une police fait des traits parasites là où les lettres se chevauchent : les lettres sont dessinées trait par trait.
- Les nouveaux dessins de Filou ne correspondaient pas aux 4 costumes prévus le 05/12 : répartition revue avec Jessica.

## 2026-12-09 (suite) — Étape 7 : composition automatique du cahier
Fait :
- Algorithme décrit dans `06-catalogue-jeux.md` §7 bis ; étape 7 avancée avant Noël dans l'application (décision du jour).
- Champ `graine` du `Cahier` (Halloween et Noël) ; champ `finale` du catalogue (labyrinthe, chemin au doigt).
- `src/cahier/composer.ts` : choix des jeux (RG15 à RG18, RG20, assouplissement de RG15 avec avertissement), formes sans répétition et en progression (RG14, RG19), mission finale, disposition (RG2), `composerCahier`.
- `src/cahier/parametres.ts` : objets du thème pour `compter`, `labyrinthe`, `trouveLeMeme`.
- `attribuerHabillages` : ordre tiré une fois pour le cahier avec sa graine (décision du 2026-10-23).
- Aperçu branché sur `composerCahier` ; missions écrites gardées pour le profil enregistré seulement (décision du jour) ; zone « Jeu à venir » avec le nom du jeu et sa forme. Vérifié à l'écran : GS écrit, TPS, GS avec « nombres ».
- 195 tests verts (composition testée sur les 10 missions de Noël pour Mathieu et Clara, sans aucun avertissement).

Reste à faire :
- Étape 8 : Noël dans l'application (choix du thème, Mathieu d'abord).
- Porter les jeux qui s'affichent en « Jeu à venir », en commençant par ceux des cahiers de Noël ; leur règle de paramètres s'ajoute dans `parametres.ts`.
- `trouveLeMeme` de l'application dessine toujours le fantôme : lire `params.objet`.

Problèmes rencontrés :
- Les données d'Halloween n'ont que la mission 4, écrite à la main : sans la règle du profil enregistré, l'aperçu ne montrait aucun changement.

## 2026-12-09 (suite) — Étape 8 : Noël dans l'application (Mathieu)
Fait :
- `donnees.ts` charge Halloween et Noël (`THEMES`, `donneesDuTheme`) ; `imageTheme(theme, fichier)` sert les images de tous les thèmes.
- Couleurs de Noël sous `[data-vacances="noel"]` dans `tokens.css` (`data-theme` sert déjà au mode clair ou sombre) ; le noir et blanc l'emporte toujours.
- Les 13 dessins de Noël portés dans `src/illustrations/noel.tsx`, testés (aucune couleur en dur, fonds blancs à colorier).
- Liste « Vacances » branchée : Noël choisi = thème, missions, cahier, page « Mes étoiles », couleurs ; les graines ↻ repartent de zéro.
- « Trouve le même » dessine le modèle du thème (bonhomme de neige, cadeau, renne), en carré à côté d'un autre bloc, et la forme TPS « montre le même » ; `parametres.ts` lui tire un dessin qui a des détails à comparer.
- L'avertissement RG16 ne vaut que pour une semaine complète.
- Vérifié à l'écran : missions 1 et 4 de Noël, couleur et noir et blanc, sans erreur dans la console. 224 tests verts.

Reste à faire :
- Clara dans l'application : choix du profil (étape 9, profils enregistrés).
- Porter les jeux de Noël encore « à venir » (ombres, suite, chercheTrouve, motImage, intrus…), puis les autres pages (couverture, histoire et création, imagier, finale).
- Le logo de l'en-tête reste Filou en cape d'Halloween.

Problèmes rencontrés :
- `Runtime.enable` du protocole de Chrome rejoue les messages de console du chargement précédent : un faux avertissement RG16 a semblé persister.

## 2026-12-09 (suite) — Étape 9 : cahiers de Noël imprimables depuis l'application
Fait :
- Choix de l'enfant dans le panneau (Mathieu, Clara) ; liste typée des pages du cahier (`cahier/pages.ts`).
- Les 9 jeux de Noël encore « à venir » portés : `ombres`, `chercheTrouve`, `intrus`, `suite`, `motImage` (Mathieu), `montreObjet`, `gommettes`, `cheminDoigt`, `pointilles` (Clara), et les formes finales (grand labyrinthe de haut en bas avec les amis, grand chemin au doigt).
- Toutes les pages : couverture, « L'aventure de Filou », « Mes étoiles », imagiers, histoire et création (scène à colorier, gommettes, mot à repasser avec les lettres de `lib/lettres.ts`), mission finale, « Bravo », et l'activité bonus (mode d'emploi, marionnettes, carte à offrir) avec le folio « Bonus n ».
- Textes propres au thème dans `theme.json` (`pages` : récit d'ouverture, « Bravo », activité bonus) ; pictos `repasse` et `main` ; la note « Pour l'adulte » continue en minuscule après les deux-points.
- Un test dessine chaque page des deux cahiers : aucune page de test, aucun « Jeu à venir ». 356 tests verts.
- Vérifié : PDF A4 des deux cahiers depuis l'application (32 pages chacun : 29 numérotées + 3 bonus), couleur et noir et blanc, aucun débordement de texte, mêmes pages que le prototype.

Reste à faire :
- Imprimer une page test sur la vraie imprimante (marges, gris du noir et blanc), puis choisir la source des PDF du 17/12 (application ou prototype).
- Cahier de Clara : deux avertissements RG16 (4 catégories par semaine au lieu de 5), à regarder : catalogue TPS plus restreint ou règle à assouplir pour la TPS (réglé plus bas : jeu « à vivre »).
- L'imagier d'Halloween montre une case vide pour les mots sans dessin porté (« chat »…).
- Le logo de l'en-tête reste Filou en cape d'Halloween ; dessins de Filou et couverture toujours provisoires.

Problèmes rencontrés :
- L'imagier plantait l'application au chargement (Halloween : mot « chat » sans dessin) ; corrigé par une case vide.
- `Page.printToPDF` d'un gros cahier ne revient pas d'un bloc par le protocole de Chrome : lecture par morceaux (`transferMode: 'ReturnAsStream'`).

## 2026-12-09 (suite) — Impression test et un jeu « à vivre » par semaine
Fait :
- Impression test : en noir et blanc, l'étiquette des pages dorées (finale, Bravo, bonus) passe sur fond noir.
- RG20 change (décision du jour) : un jeu « à vivre » par semaine, pour toutes les classes, le mercredi. `composer.ts` l'applique et avertit s'il manque.
- Deux jeux à vivre portés : `comptine` (comptines du thème dans `theme.json`, vers longs sur deux lignes, forme « rimes à compléter ») et `souffle` (souffle libre, parcours tracé, course à deux avec l'adulte).
- Cahiers de Noël : mission 3 et mission 8 reçoivent le jeu à vivre (Clara : souffle puis comptine du renne ; Mathieu : comptine du bonhomme de neige puis course de souffle), notes « Pour l'adulte » adaptées. Clara a maintenant 5 catégories par semaine : plus aucun avertissement de composition.
- Vérifié à l'écran, couleur et noir et blanc. 363 tests verts.

Reste à faire :
- Pastilles numérotées des pages dorées encore pâles en noir et blanc (à décider).
- Tirer les PDF définitifs du 17/12 depuis l'application.

## 2026-12-09 (suite) — Étape 10 : variété et difficulté des activités
Fait :
- Labyrinthes : taille selon la classe (GS 7 × 9 à côté d'un bloc, 13 × 6 en pleine largeur) ; grille ronde, forme d'objet (sapin, maison) et objets à ramasser sur le bon chemin vraiment dessinés (`lib/labyrinthe.ts` : formes, `chemin`).
- Pages création : scène tirée avec la graine de la mission (`cahier/scene.ts`) ; gommettes sur le dessin, autour ou en guirlande, à tour de rôle.
- Chemins au doigt et pointillés : tracés tirés avec la graine (`lib/traces.ts`), toutes les formes du catalogue (spirale, colimaçon, double chemin, boucles, ronds…).
- Cherche et trouve : scène en désordre et objets tournés différents de la grille. Compter : « jusqu'à 5 », « jusqu'à 10 » et « en désordre » enfin distincts.
- Cahiers : plus aucune forme plus de deux fois ; cibles des pointillés de Clara variées. 399 tests verts, vérifié à l'écran (couleur et noir et blanc).

Reste à faire :
- Relire les deux cahiers imprimés, puis tirer les PDF du 17/12.
- Un cahier d'Halloween régénéré n'est plus identique au PDF d'octobre (accepté).

## 2026-12-10 — Fin de l'étape 10 : plus aucune forme qui retombe sur une autre
Fait :
- Test `activites/formes.test.tsx` : chaque forme du catalogue d'un jeu porté, à graine égale, donne un dessin différent des autres formes du même jeu.
- Formes corrigées : ombres et « relie l'image à son mot » prennent le nombre d'objets de la forme (`parametreListeDeLaForme`) ; « trouve le même 1 parmi 4 » change deux détails par intrus (plus facile que « détails fins ») ; suite en couleurs (pastille unie, rayée ou à pois : lisible en noir et blanc) et en tailles ; gommettes en quantité imposée et en couleur imposée ; « Montre ce qui vole » (question et bonnes réponses données par les données : `question`, `cibles`).
- 414 tests verts ; nouvelles formes vérifiées à l'écran, couleur et noir et blanc.

Reste à faire :
- Relire les deux cahiers imprimés, puis tirer les PDF du 17/12.
