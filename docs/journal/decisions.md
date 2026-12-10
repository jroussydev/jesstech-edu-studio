# Journal des décisions

## 2026-12-10 — Lettres à repasser sans point de départ
Décision : les mots à repasser (pages création, carte de Noël) n'ont plus de point vert au départ de chaque trait ; seuls restent les pointillés.
Pourquoi : à la relecture, Jessica a vu que les points cachaient parfois la forme des lettres : on voyait mal ce qu'il fallait écrire.
Écarté : des points plus petits ou plus clairs (toujours gênants sur les petites lettres).

## 2026-12-09 — Étape 10 : variété et difficulté avant d'imprimer
Décision : les PDF de Noël attendent l'étape 10 (`04-architecture.md` §7). Chaque forme d'un jeu doit donner un dessin différent, tiré avec la graine de l'activité (tracés, positions des gommettes, taille et forme des labyrinthes), et la difficulté suit la classe (labyrinthes plus grands en GS). Les cahiers écrits à la main ne répètent plus une forme sans raison.
Pourquoi : à l'impression test, Jessica a vu trop de répétitions (gommettes toujours aux mêmes endroits, tracés au doigt identiques) et des labyrinthes trop faciles pour la GS. Le code reprenait le prototype à l'identique : plusieurs formes du catalogue n'étaient pas dessinées.
Écarté : imprimer tout de suite et corriger après les vacances.
Précisions (fin de l'étape) : une forme revient au plus deux fois dans un cahier, et seulement faute d'autre forme adaptée à la classe (liste tenue dans `donnees-noel.test.ts`) ; la mission 6 de Clara prend des gommettes, sa mission 9 un chemin en escalier, sa mission 10 des ombres à 3 objets ; les missions 6 et 10 de Mathieu des pointillés (boucles, spirales). Conséquence acceptée : un cahier d'Halloween régénéré n'est plus identique au PDF imprimé en octobre (labyrinthes de GS, « compter jusqu'à 10 »).

## 2026-12-09 — Un jeu « à vivre » par semaine, pour toutes les classes
Décision : RG20 change (`06-catalogue-jeux.md` §7). Chaque semaine contient un jeu « à vivre » (comptine avec les gestes, souffle…), pour toutes les classes et plus seulement en TPS, au milieu de la semaine. Les cahiers de Noël de Mathieu et Clara en reçoivent un par semaine, à la place d'une fiche dont la catégorie reste couverte ailleurs dans la semaine. Les comptines sont rangées dans le thème (`theme.json`).
Pourquoi : les parents prennent rarement le temps de jouer avec leur enfant ; une fois par semaine, un jeu sans fiche à faire ensemble les y invite. Pour Clara, cela apporte aussi la 5e catégorie de la semaine (RG16).
Écarté : garder les jeux « à vivre » à la TPS ; en mettre un par mission (trop pour l'adulte) ; ajouter un jeu sur fiche (« tri ») pour RG16.

## 2026-12-09 — Imprimer les cahiers de Noël depuis l'application
Décision : l'étape 9 porte dans l'application toutes les pages et tous les jeux des cahiers de Noël de Mathieu et Clara, pour les imprimer directement. Le prototype `reference/noel/` reste la solution de secours : si l'application n'est pas prête et vérifiée le 15/12, les PDF du 17/12 viennent du prototype. Les textes et dessins propres à un thème (récit d'ouverture, page « Bravo », activité bonus) sont rangés dans `theme.json`, en champs facultatifs.
Pourquoi : demande de Jessica ; l'application devient l'outil d'impression, sans attendre la V2 ; garder le prototype protège la date du 17/12.
Écarté : abandonner le prototype tout de suite ; écrire ces textes en dur dans les composants (ils changent à chaque thème).

## 2026-12-09 — Piste « thèmes et amis de Filou »
Décision : piste notée dans la feuille de route (`07` §5 quater), à concevoir après les vacances de Noël : 8 thèmes (montagne, mer, forêt, carnaval, sports d'hiver, automne, printemps, piscine) en plus d'Halloween, Noël et Pâques, chacun avec un nom simple et une période seulement indicative ; cinq amis de Filou (Pompon, Biscotte, Noisette, Barnabé, Miette) qui guident les consignes selon le type d'activité. Rien n'est codé avant.
Pourquoi : les poses de Filou et les scènes des 8 thèmes sont prêtes (`reference/themes/`) ; des amis liés aux types d'activité donnent envie de suivre les consignes et une trame aux histoires.
Écarté : nommer les thèmes par des vacances (un thème « mer » ou « forêt » sert à plusieurs périodes) ; commencer avant les PDF de Noël.

## 2026-12-09 — Missions écrites gardées pour le profil enregistré seulement
Décision : dans l'aperçu, les missions écrites à la main dans le cahier JSON sont gardées tant que la classe et les difficultés du formulaire sont celles du profil enregistré. Si l'une change, tout le cahier est composé par `composer.ts` (`cahierPourProfil`). Le nombre de jeux par page reste celui du profil enregistré.
Pourquoi : une composition écrite pour Mathieu en GS ne convient plus à une autre classe ou à d'autres difficultés ; sans cette règle, changer le formulaire ne changerait rien à l'écran (le cahier d'Halloween n'a que la mission 4, écrite).
Écarté : garder les missions écrites quel que soit le profil ; un bouton « composition écrite / automatique » (à revoir avec les profils enregistrés, étape 9).

## 2026-12-09 — Composition automatique : étape 7 avant Noël dans l'application
Décision : l'étape 7 (`composer.ts`) commence maintenant, avant d'intégrer Noël dans l'application (étape 8, Mathieu d'abord). `composer.ts` choisit parmi tout le catalogue adapté à la classe ; un jeu que l'application ne sait pas encore dessiner s'affiche en zone « Jeu à venir ». Une mission écrite à la main dans le cahier JSON est gardée et compte dans les règles. Précisions de RG14 à RG20 (`06-catalogue-jeux.md` §7 bis) : la page créative compte pour RG17 ; RG20 se lit « en TPS, au plus un jeu à vivre par mission » ; une forme marquée d'une classe (« (TPS) », « (GS) ») est réservée à cette classe ; la forme de la mission finale est désignée dans le catalogue (champ `finale`) ; quand aucune combinaison ne respecte tout, RG15 est assouplie et un avertissement est rendu.
Pourquoi : les PDF de Noël sortent des prototypes, l'application peut reprendre sans attendre les vacances ; composer d'abord évite d'écrire à la main la composition de chaque nouveau thème. Choisir dans tout le catalogue permet de respecter RG16 (5 catégories par semaine) et montre ce qui reste à porter. Les cahiers de Noël écrits à la main n'utilisent aucun jeu « à vivre » en TPS : la lecture « au plus » les garde valides.
Écarté : composer seulement avec les 3 jeux de l'application (RG15 à RG17 impossibles) ; remplacer les compositions écrites (les PDF ne seraient plus reproductibles) ; un jeu « à vivre » obligatoire à chaque mission en TPS.

## 2026-12-09 — Carte de Noël à offrir à la place du masque
Décision : la 3ᵉ page du bonus de Noël est une carte à offrir, adaptée à chaque enfant, à la place du masque de Filou (`docs/themes/noel.md` §7). La carte se découpe et se plie en deux, imprimée d'un seul côté : devant en bas, dos en haut imprimé à l'envers, intérieur blanc. Mathieu (GS) colorie, repasse « JOYEUX NOËL » avec les lettres trait par trait du mot du jour et colle des gommettes ; Clara (TPS) pose l'empreinte de sa main et colle des gommettes. L'adulte découpe, plie et écrit le message sous la dictée.
Pourquoi : le masque (yeux à découper, élastique) n'était pas adapté, surtout pour Clara, et ne ressemblait plus aux nouveaux dessins de Filou. La carte fait un vrai moment à partager (`07-feuille-de-route.md` §5 bis) et un cadeau pour la famille.
Écarté : une couronne de Noël, des décorations pour le sapin, un bonnet de Père Noël en bandeau.

## 2026-12-09 — Dessins définitifs de Filou pour Noël
Décision : les 4 poses de Filou dessinées par Jessica remplacent les costumes prévus et la couverture provisoire. Bonnet de Père Noël sur la couverture, écharpe pour la semaine 1 (et l'ouverture), cadeau pour la semaine 2, pull avec couronne pour la mission finale et Bravo (`docs/themes/noel.md` §3, `theme.json`). La couverture montre Filou en entier sur un fond de neige (`object-fit: contain`). Les images provisoires sont retirées du dépôt.
Pourquoi : les dessins sont prêts avant le 17/12 ; une pose par semaine garde un repère simple pour l'enfant. Bravo prend le costume de la mission 0 : le type `Theme` n'a pas à changer.
Écarté : garder les 4 costumes de la décision du 05/12 (écharpe, bonnet, lutin, renne), qui n'ont pas été dessinés ; ajouter au type `Theme` un champ réservé à l'image de Bravo.

## 2026-12-09 — Piste du format A6 en livret de poche
Décision : le format A6 en livret de poche est noté comme piste pour la V2 (`07-feuille-de-route.md` §5 ter), avec des polices choisies par thème. Rien n'est codé avant l'étape 7 ; le cahier des charges (01) et l'analyse fonctionnelle (03) seront mis à jour quand la piste sera validée.
Pourquoi : un livret de Noël de 16 pages en A6 a été fait à la main pour Noël 2026, hors de l'application (Playwrite FR Trad pour les titres, Playpen Sans pour le texte), en plus des cahiers du prototype. Le format de poche mérite d'être proposé, mais l'objectif reste les PDF du 17/12.
Écarté : ajouter l'A6 à l'application ou aux prototypes avant le 17/12.

## 2026-12-05 — RG14 quand le catalogue manque de formes, page créative quotidienne
Décision : quand un jeu revient plus souvent que le catalogue n'a de formes adaptées à la classe de l'enfant, une forme peut servir à nouveau ; chaque répétition est listée dans `docs/themes/noel.md` (§5 et §6) et vérifiée par `src/donnees-noel.test.ts`, qui refuse toute autre répétition. La page créative de chaque mission (coloriage, gommettes, et mot à repasser en GS) est une habitude quotidienne (RG17) : elle garde la même forme tous les jours, hors du compte de RG14 ; seul le mot à repasser change de forme d'une semaine à l'autre.
Pourquoi : avec 10 missions, certains jeux (ombres, intrus, compter, associer) reviennent 4 fois pour 2 ou 3 formes en GS, et en TPS seule une forme de « trouve le même » ou des « ombres » convient. Écrire les répétitions noir sur blanc les rend visibles au lieu de les laisser passer.
Écarté : retirer ces jeux des missions (moins de jeux de vocabulaire, besoin principal de Mathieu) ; donner à Clara des formes prévues pour des classes plus grandes.

## 2026-12-05 — Cahier de Noël d'abord, par les prototypes
Décision : les cahiers de Noël de Mathieu et Clara sont faits avant la suite de l'application, à partir des prototypes HTML (`reference/`), comme ceux de la Toussaint, pour des PDF prêts le 17/12 (vacances le 19/12). Thème Père Noël et hiver, sans élément religieux. Les données de Noël sont écrites au format de l'application (`donnees/themes/noel/theme.json`, `missions.json`, `donnees/cahiers/noel-2026-*.json`) et lues par le prototype servi par `npm run dev`. Claude rédige les brouillons des textes, relus et corrigés par Jessica. L'étape 7 (`composer.ts`) reprend après les vacances.
Pourquoi : l'application ne sait afficher que la page activités et 3 jeux ; porter toutes les pages, 13 générateurs et le changement de thème en 12 jours est trop risqué. Les prototypes produisent déjà un cahier complet. Écrire les données au format de l'application évite de les réécrire ensuite.
Écarté : porter tout dans l'application React avant le 17/12 ; un prototype avec ses données écrites dans le JS, à recopier plus tard.

## 2026-12-04 — Régénération des activités sans backend
Décision : les graines écrites par « Régénérer » (↻) sont gardées dans l'état de l'application, par mission et par rang d'activité, et perdues au rechargement, comme le profil. Elles sont appliquées à la composition après l'attribution des habillages, qui ne changent donc pas. Les boutons suivent les numéros des consignes de la page (RG6) ; en A5, ils sont regroupés par page de la feuille affichée. RG3 (03) et la maquette (05) sont mises à jour.
Pourquoi : sans backend, le navigateur ne peut pas écrire dans `donnees/cahiers/`. La sauvegarde du profil et celle des graines se décideront ensemble.
Écarté pour l'instant : le `localStorage` (propre à un appareil) et l'export du JSON du cahier, à reconsidérer avec la sauvegarde du profil.

## 2026-12-04 — Ajustement des textes relancé par un MutationObserver
Décision : `useAjustementTexte` observe la `Feuille` avec un `MutationObserver` (textes et nœuds, pas les attributs) et relance l'ajustement (RG13) dès que le contenu de la page change. La prop `cle` de `Feuille` est supprimée. Le prénom de l'en-tête devient un bloc `.bloc-texte` de largeur bornée.
Pourquoi : chaque nouvelle source de texte (prénom, profil, graines régénérées par ↻, futurs types de pages) aurait dû être ajoutée à la main dans la clé, avec le risque d'en oublier une et d'imprimer un texte qui déborde. L'observateur voit tous les changements, sans boucle (l'ajustement n'écrit que des attributs `style`) et sans clignotement (rappel en microtâche, avant l'affichage).
Écarté : une clé de contenu complétée à la main pour chaque cas ; un `ResizeObserver` sur chaque bloc, qui ne voit pas un texte plus long dans un bloc de taille fixe.

## 2026-10-23 — Habillages tirés au hasard avec la graine
Décision : `attribuerHabillages` ne prend plus les habillages dans l'ordre du catalogue. Les habillages manquants sont tirés au hasard en un seul tirage pour tout le cahier, avec la graine du cahier, parmi les habillages conseillés pour la classe qui n'ont pas encore servi (RG14). Un nouveau tour ne commence que lorsque tous ont servi. « Régénérer » (↻) change la graine de l'activité, donc le labyrinthe, jamais son habillage. À l'étape 7, le type `Cahier` reçoit un champ `graine`, utilisé pour ce tirage et par `composer.ts`. D'ici là, l'habillage de la mission 4 reste écrit dans le cahier.
Pourquoi : avec l'ordre du catalogue, tous les cahiers commencent par les mêmes habillages ; le tirage avec la graine du cahier varie d'un cahier à l'autre tout en restant reproductible. Un seul tirage global garantit l'absence de répétition sur tout le cahier, et l'habillage reste stable quand on régénère une activité.
Écarté : l'ordre du catalogue (décision du 2026-10-18) ; la graine de chaque activité, qui ferait changer l'habillage à chaque ↻ ; un tirage sans graine, impossible à reproduire.

## 2026-10-18 — « Chemin à pointillés » : tous les couloirs à repasser
Décision : l'habillage « chemin à pointillés » met des pointillés dans tous les couloirs et garde les murs en trait fin et clair ; l'enfant cherche son chemin et ne repasse que les pointillés qu'il emprunte. Les quatre habillages de la 4.5 bis (pointillés, rivière, pas japonais, château en pierres) sont dessinés sans tirage aléatoire : la graine ne sert qu'à la structure.
Pourquoi : le labyrinthe garde sa difficulté et devient aussi un exercice de graphisme ; les murs clairs le gardent lisible.
Écarté : les murs en pointillés ; le seul chemin solution en pointillés, gardé comme idée de variante facile pour la TPS et la PS (`06-catalogue-jeux.md` §6 bis).

## 2026-10-18 — Habillages du labyrinthe, séparés de sa structure
Décision : le labyrinthe sépare sa structure (`lib/labyrinthe.ts` : murs, couloirs, impasses, algorithme du prototype inchangé) de son dessin, l'**habillage**. Les habillages d'un jeu sont décrits dans le catalogue (`habillages` : id, nom, thèmes, encre, niveaux) et dessinés par un composant chacun (`activites/labyrinthe/`). Une activité porte un champ `habillage` : écrit dans le cahier, ou attribué par `attribuerHabillages` (`cahier/habillages.ts`, appelé par `composer.ts` plus tard), dans l'ordre du catalogue parmi ceux conseillés pour la classe, sans répétition dans un cahier (RG14 étendue). « Traits simples », le dessin du prototype, reste un habillage à part entière : le plus économe en encre. La mission 4 de Mathieu passe en « chemin de terre ». Le labyrinthe affiche « Départ » et « Arrivée » et pose jusqu'à 3 décorations du thème (`theme.json`, `decorations`) dans des impasses, tirées après les murs.
Pourquoi : des labyrinthes plus jolis et variés sans toucher à l'algorithme ni aux tests des murs ; les étiquettes permettront de choisir selon le thème, l'encre et la classe.
Écarté : l'habillage comme nouvelle variante (il ne change pas la forme du jeu) ; les décorations en paramètre de chaque activité.

## 2026-10-18 — Composition des missions dans le cahier, consignes déduites par les générateurs
Décision : les activités et la disposition de chaque mission ne sont plus dans `missions.json` (le thème), mais dans le JSON du cahier, champ `composition` (`CompositionMission` par numéro de mission). Une activité (`ActiviteConfig`) se limite à `type` (id du jeu du catalogue), `largeur`, `variante` (une des variantes du jeu), `params` et `graine` : exactement ce que `composer.ts` produira. La consigne (picto + phrase) n'est plus écrite : chaque générateur la déduit avec `consigne(config)`. Le générateur ne recopie ni le nom ni les niveaux du jeu, qui restent dans le catalogue. Une étape « Composition automatique du cahier » est ajoutée après les boutons ↻ (`04-architecture.md` §7).
Pourquoi : le choix des jeux dépend de l'enfant (classe, difficultés, RG14 à RG20) et « Régénérer » écrit la graine dans le cahier (RG3) ; écrire la composition à la main dès maintenant sous sa forme finale évite de la réécrire quand `composer.ts` arrivera. Une consigne calculée reste toujours cohérente avec ses paramètres (« Entoure le nombre de fantômes. »).
Écarté : activités par profil dans `missions.json` ; picto et phrase écrits dans chaque activité.

## 2026-10-18 — A5 imprimé par deux sur A4 paysage, deux assemblages
Décision : les pages restent en portrait. En A5, deux pages sont imprimées côte à côte sur une feuille A4 paysage, avec un choix « Assemblage » dans la barre d'impression : « Une feuille par jour » (couverture seule, puis paires 2-3, 4-5… ; une mission par feuille, recto seul, RG21) ou « Livret plié » (imposition recto verso, complété au multiple de 4 par des pages « Mes dessins » et une 4ᵉ de couverture, RG22). L'aperçu montre la feuille telle qu'elle sortira. L'ordre des pages sur les feuilles est calculé par une fonction pure de `src/cahier/`, testée avec Vitest. Le mode livret (F15) passe de « plus tard » à la V1.
Pourquoi : on imprime sur du papier A4. La feuille par jour donne une mission à poser sur la table chaque jour ; le livret donne un vrai petit cahier.
Écarté : imprimer une page A5 seule sur une feuille A4 (papier gâché) ; le livret seul (une feuille par jour est plus simple à distribuer).

## 2026-10-18 — Un seul écran, construit dès l'étape 3
Décision : l'application tient en un seul écran (en-tête et barre d'impression, aperçu d'une page à la fois, panneaux de réglages), d'après l'esquisse du 18/10 (`05-maquettes.md`). La coquille de l'interface est construite à l'étape 3, avec `Feuille.tsx`, puis remplie dans l'ordre de la maquette.
Pourquoi : vérifier chaque étape à l'écran plutôt que dans les tests seuls.
Écarté : un écran d'accueil listant les cahiers, puis un aperçu de toutes les pages à la suite.

## 2026-10-18 — Niveaux par classe et types alignés sur le catalogue
Décision : `Niveau` liste les classes (`TPS`, `PS`, `MS`, `GS`, `CP` à `CM2`) ; `TPS` sert aussi pour un enfant de 2 à 3 ans pas encore scolarisé (Clara). `Jeu.niveaux` reste une plage de classes (`'TPS-MS'`). La catégorie `EM` (émotions et vivre ensemble) est ajoutée ; `dejaCode` et `nouveau` sont des marqueurs de documentation optionnels, ignorés par le générateur.
Pourquoi : `types.ts` doit pouvoir lire `donnees/catalogue-jeux.json` tel qu'il est, et le profil de Mathieu dit « GS ».
Écarté : niveaux larges (`MAT`, `CP-CE1`, `CE2-CM2`) qui ne correspondaient pas au catalogue.

## 2026-10-17 — Polices empaquetées par Vite depuis @fontsource
Décision : Andika et Grandstander sont importées depuis les paquets `@fontsource` dans `main.tsx` ; Vite copie lui-même les `.woff2` dans le build. Plus de dossier `public/fonts/`.
Pourquoi : un seul mécanisme, aucun fichier de police à copier ni à mettre à jour à la main, toujours aucun appel réseau à l'impression.
Écarté : copier les `.woff2` dans `public/fonts/` avec des `@font-face` écrits à la main.

## 2026-10-17 — Catalogue des jeux par catégorie et difficulté
Décision : chaque jeu a une catégorie, des difficultés associées, un support et des variantes de forme ; un même jeu ne revient jamais avec la même forme dans un cahier (RG14 à RG20).
Pourquoi : éviter les répétitions et adapter le cahier aux difficultés de l'enfant.
Écarté : une simple liste de jeux sans classement.

## 2026-10-17 — Organisation de la documentation
Décision : `docs/` en trois familles (projet numéroté 00 à 07, `journal/`, `methode/`), noms en minuscules avec tirets.
Pourquoi : retrouver chaque information au même endroit sur tous les projets.
Écarté : dossier `method/` séparé à la racine, noms avec espaces.

## 2026-10-12 — Rendu des pages à taille réelle
Décision : chaque page est rendue à 794 × 1123 px (A4) et réduite à l'écran par `transform: scale()`, avec ajustement automatique des textes (RG13).
Pourquoi : sur téléphone, la taille de police minimale du navigateur faisait déborder les textes.
Écarté : pages dont la largeur suit l'écran.

## 2026-10-12 — Impression par le navigateur
Décision : pages en React, impression ou PDF via le navigateur.
Pourquoi : polices locales et emojis gérés nativement.
Écarté : wkhtmltoimage (polices et emojis cassés).

## 2026-10-12 — Premier cahier : Halloween, Toussaint 2026
Décision : 10 missions sur 2 semaines + une mission finale, pour Mathieu (GS) et Clara (2 ans), Filou se déguise au fil des missions.
Pourquoi : livrer un vrai cahier pour les vacances tout en posant la base de l'application.
