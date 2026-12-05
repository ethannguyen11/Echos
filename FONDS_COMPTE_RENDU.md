# Fonds de combat : compte rendu

Branche : `fonds-combat`.

## Brique 1 : exploration et proposition

### Ce qui existe

- **`DECORS_3D`** (`js/config.js`) : une ligne par type de lieu (`parc`,
  `temple`, `monument`, `metro` ; les musées tombent dans `monument`), avec
  `modele: null, image: null`. Seul `verifier/parcours.js` le lit (il contrôle
  les 4 clés et la convention des `.glb`). `js/rendu3d.js` ne lit pas `image`.
- **L'écran à plusieurs** (`#combat3`, `css/combat3.css`) est une colonne flex
  plein écran, avec de haut en bas :
  1. `#c3-lieu` : le nom du lieu ;
  2. `#c3-adversaires` : les cartes des monstres (flex: 1, la seule zone qui
     grandit) ;
  3. `#c3-ordre` : les jetons de l'ordre des tours ;
  4. `#c3-equipe` : tes Échos ;
  5. `#c3-journal` : fond sombre à 85 % ;
  6. `#c3-commandes`.

  Le fond actuel est un dégradé violet. Les cartes ont déjà un fond sombre
  semi-opaque (`rgba(10, 6, 16, 0.7)`), et leurs noms et barres de PV sont
  dessus.
- **Le préchargement** : `prechargerEspece()` (`js/combat.js`) est appelé par
  `mettreAJourHud()` (`js/carte.js`) dès qu'un lieu est le plus proche. Il fait
  un `new Image()` et ne le fait qu'une fois.
- **Le niveau d'Oubli d'un lieu au moment du combat** : **il n'existe pas en
  tant que tel.** Un lieu (élément de `donjons`) n'a ni champ « Oubli » ni
  niveau. Le seul lien entre un lieu et l'Oubli au moment du combat est le
  **gate break** : `malusGateBreak(donjon, poches, maintenant)`
  (`js/poche.js`), déjà calculé par `Ecran3.demarrer()`. Il rend 0, ou le malus
  de la plus forte poche cassée à portée : 1 (léger), 3 (profond) ou
  5 (critique), d'après `GATE_BREAK`. Un lieu assimilé (`capture`) ou
  « perdu » (`dissipe`) ne se combat plus. Le Figement est une autre notion :
  je ne m'en sers pas.

### Proposition

- **Les fichiers** : 4 SVG de 320 × 240 dans `assets/decors/`, générés par un
  script commité (`outils/fonds.js`, à lancer avec `node outils/fonds.js`).
  Aplats seulement, un horizon net, et le centre et le bas peu chargés (les
  cartes s'y posent). Le SVG est rendu net par le navigateur ; pour l'effet
  DS, les formes sont posées sur une grille de 4 px et l'image est affichée
  avec `image-rendering: pixelated`. Ton futur dessin en PNG basse
  résolution profitera de la même règle.
- **`DECORS_3D[type].image`** reçoit le chemin du SVG : le manifeste existant
  devient la seule source du fond de chaque type.
- **Les palettes d'Oubli** (`js/config.js`) : une table `FONDS_OUBLI` à quatre
  états, `restaure`, `leger`, `profond`, `critique`. Pour chacun : saturation,
  rotation de teinte, luminosité, et l'opacité d'un voile de brouillard
  bleu-gris. Plus `FOND_OUBLI_DEFAUT`.
- **Quel état pour quel combat** (`Fonds.niveauOubli`) :
  - le niveau du gate break s'il y en a un (malus 1, 3, 5 → `leger`,
    `profond`, `critique`, retrouvé dans `GATE_BREAK`, donc sans valeur
    recopiée) ;
  - sinon le défaut documenté : **`leger`**. Un lieu ordinaire n'a pas vaincu
    l'Oubli, mais il n'est pas pris non plus. C'est une question de design ;
  - en mode test, le terrain d'essai prend l'état choisi au curseur.
- **Le branchement** :
  - nouveau fichier `js/fonds.js` (`window.Fonds`) ;
  - `index.html` reçoit `<div id="c3-fond">` en premier enfant de `#combat3`,
    en position absolue et sous tout le reste (`pointer-events: none`). Il
    couvre la moitié haute de l'écran (`FOND_HAUTEUR_POURCENT`) : le nom du
    lieu, les adversaires, l'ordre et ton équipe. Son bas se fond dans le
    violet actuel par un dégradé, et le journal et les commandes restent sur
    le fond sombre de toujours ;
  - pour la lisibilité : un voile sombre léger en haut derrière le nom du
    lieu, une ombre portée sur ce nom, et les cartes et jetons gardent ou
    reçoivent un fond sombre semi-opaque ;
  - l'image est une vraie `<img>` créée par `js/fonds.js`. Si elle échoue
    (`onerror`), elle est retirée et le conteneur caché : l'écran redevient
    exactement celui d'avant. Si `image` vaut `null`, rien n'est créé ;
  - le préchargement des 4 fonds se fait une fois, depuis `mettreAJourHud()`,
    à côté de `prechargerEspece()`.
- **L'ancien écran** (`js/combat.js`) n'est pas touché.
- **Le mode test** : un bouton « Fonds de combat » ouvre un aperçu plein
  écran, comme le banc 3D :
  - le fond en grand, avec une fausse carte de monstre, une ligne de journal
    et un bouton par-dessus pour juger la lisibilité ;
  - un sélecteur « Fond » (auto, aucun, parc, temple, monument, métro) ;
  - un curseur « Niveau d'Oubli » (restauré → critique).

  Les deux réglages s'appliquent aussi au terrain d'essai : un combat à
  plusieurs lancé en mode test montre le fond choisi. Sur « auto », c'est le
  type du lieu.
- **Les tests** : un nouveau fichier `verifier/fonds.js`, sur le faux
  navigateur de `verifier/parcours.js`. Section 11 de `verifier.js`, avec
  `node verifier/mutations-fonds.js`. Les tests sont dans leur propre fichier
  plutôt que dans `parcours.js` lui-même : c'est ce qui permet de lancer la
  preuve par mutations rapidement, comme pour le journal et le rythme.

---

## Ce qui est fait

| Brique | Commit | Contenu |
|---|---|---|
| 1 | `9cea5e4` | Exploration et proposition (ci-dessus) |
| 2 | `92f2168` | Les 4 fonds SVG et leur générateur `outils/fonds.js` |
| 3 | `3417ca1` | Palettes d'Oubli (`FONDS_OUBLI`) et `js/fonds.js` |
| 4 | `7179d5a` | Branchement dans l'écran à plusieurs, repli, préchargement |
| 5 | `ef1ff08` | Aperçu « Fonds de combat » dans le mode test |
| 6 | `4ae7e12` | Tests (`verifier/fonds.js`) et preuve par mutations |
| 7 | le commit qui ajoute cette partie du document | Compte rendu, marque des fichiers générés |

- **Les fichiers** : `assets/decors/parc.svg`, `temple.svg`, `monument.svg`,
  `metro.svg`. Ils font 320 × 240 et environ 2 Ko chacun (40 Ko permis).
  Uniquement des aplats, posés sur une grille de 4 px, avec un horizon net
  (vers 150 px de haut). Le centre et le bas sont calmes.
- **Les palettes**, du plus vif au plus effacé, avec saturation, teinte,
  luminosité et voile bleu-gris `#8fa3b8` :

  | État | Saturation | Teinte | Luminosité | Voile |
  |---|---|---|---|---|
  | restauré | 1.1 | 0° | 1.05 | 0 |
  | léger (défaut) | 0.75 | 8° | 0.95 | 0.12 |
  | profond | 0.45 | 18° | 0.85 | 0.25 |
  | critique | 0.15 | 30° | 0.75 | 0.4 |

- **Dans le combat** : le fond couvre les 62 % du haut de l'écran
  (`FOND_HAUTEUR_POURCENT`) et son bas se fond dans le violet habituel. Pour
  la lisibilité, avec un fond :
  - le nom du lieu passe sur un bandeau sombre ;
  - les jetons de l'ordre et « Tour N » passent sur fond sombre ;
  - le haut des cartes d'adversaires devient transparent (on voit le décor
    derrière le monstre), mais le nom, les PV et l'affinité restent sur un
    bandeau sombre.

  Les contrastes sont calculés par le test, avec un fond blanc pur comme
  pire cas : tous sont au-dessus de 4,5:1.
- **Le repli** : si le type n'a pas d'image (`image: null`) ou si l'image
  échoue à charger, le fond se retire tout seul. L'écran redevient
  exactement celui d'avant, sans message ni erreur, et le combat continue.
- **L'ancien écran** (1 contre 1, `js/combat.js`) n'a pas changé.
- **Contrôles** :
  - `node verifier.js` ne montre que les 2 échecs voulus du mode test ;
  - la copie de livraison est « Tout est vert » ;
  - nouvelle section 11 : **50** tests ;
  - `node verifier/mutations-fonds.js` : **51** mutations, aucune
    survivante ;
  - les autres suites n'ont aucune survivante : brèches 117, tracé 61,
    journal 31, rythme 14 ;
  - `js/combat.js`, `js/combat3.js`, `js/poche.js` et `js/rendu3d.js` n'ont
    pas changé ; aucune clé de sauvegarde n'a bougé (testé : un combat
    d'essai avec fond et l'aperçu n'écrivent rien).
- **En cours de route** : une survivante réelle. Le test de sortie partait
  d'un combat dont le fond avait déjà été retiré par l'échec simulé. Un
  test vérifie maintenant que le fond tient jusqu'à la fin, puis que la
  sortie le retire. Deux mutations équivalentes ont été réécrites.

## Questions de design en attente

J'ai appliqué la valeur prudente à chaque fois.

1. **L'état d'un lieu ordinaire** (sans poche cassée à côté) : **léger**
   (`FOND_OUBLI_DEFAUT`). Si tu préfères que le joueur voie tes couleurs
   vives par défaut, mets `"restaure"`.
2. **« Restauré » n'apparaît jamais dans un vrai combat.** Un lieu assimilé
   ne se combat plus, et aucun lieu n'a d'Oubli vaincu à lui. Il est prêt
   pour le jour où une brèche possédée ou une poche remplie « restaurera » un
   quartier. Lequel de ces événements doit rendre les couleurs ?
3. **Le Figement** (le palier d'un lieu) ne change pas le fond. Il pourrait,
   par exemple, rendre le fond plus sombre.
4. **Le boss d'une brèche** a le fond de son arène, avec l'état du gate
   break. Une palette à part, violette par exemple, marquerait la brèche.
5. **Le fond couvre le haut de l'écran seulement** : le journal et les
   commandes restent sur le fond sombre. Plein écran serait plus joli, mais
   moins lisible.
6. **Le recadrage** : en portrait, une image 4:3 posée sur une zone haute et
   étroite est recadrée sur les côtés (`object-fit: cover`). Sur un iPhone de
   390 × 844, on voit à peu près **les 180 px du centre** des 320. Je garde
   « cover », sans bandes noires. L'autre choix serait « contain », qui
   montre toute l'image avec du vide au-dessus et en dessous.
7. **Les réglages de l'aperçu valent aussi pour le terrain d'essai** du mode
   test. C'est pratique pour voir un fond en vrai combat, mais le terrain
   d'essai ne suit donc plus le gate break.
8. **Le SVG est rendu net**, et `pixelated` n'agit pas sur lui. L'effet DS
   vient de la grille de 4 px. Un PNG de 320 × 240 aura un vrai grain
   « pixel » une fois agrandi.

## Vérification manuelle sur iPhone

Recharge la page (en vidant le cache si besoin). Le mode test est actif.

**L'aperçu**
1. Dans le panneau du mode test, touche le bouton **« Fonds de combat »**.
   Un écran plein s'ouvre avec le fond du temple, une carte « Écho
   d'essai », une ligne de journal, « Fond : Lieu (auto) » et « Niveau
   d'Oubli : Léger ».
2. Dans « Fond », passe en revue Parc, Temple, Monument et Métro. Chaque fond
   s'affiche, net et pixelisé, sans flou.
3. Pour chaque fond, glisse le curseur du plus fort au plus faible
   (Critique → Profond → Léger → Restauré). Le fond passe de gris-bleu voilé
   à des couleurs vives. Le nom et les PV de la carte, ainsi que la ligne de
   journal, restent lisibles à chaque cran.
4. « Aucun » : plus de fond, et le message « Pas de fond : le combat
   s'affiche comme avant. »
5. Passe le jeu en anglais et rouvre l'aperçu : « Battle backgrounds »,
   « Oblivion level: Light », « Subway ». Aucun texte brut.
6. « Fermer ».

**En combat**
1. « Combat à plusieurs : Oui », puis « Adversaires : 3 ».
2. Ouvre « Fonds de combat », choisis **Parc**, Niveau Léger, et ferme.
   Touche « Approcher » : le parc apparaît derrière les cartes. Le nom du
   lieu en haut, les noms et PV des 3 cartes, les jetons de l'ordre, le
   journal et les boutons se lisent sans effort. Joue un tour et touche une
   carte : le ciblage marche comme avant.
3. Refais le même essai avec Temple, Monument et Métro, puis avec Critique
   et Restauré.
4. « Combat à plusieurs : Non » : l'ancien écran, sans fond, comme avant.

**Le repli** (sans rien casser chez toi)
1. Dans l'aperçu, choisis « Aucun », ferme, puis lance un combat à plusieurs.
   L'écran est exactement celui d'avant : dégradé violet, cartes sombres.
2. Le vrai repli, quand une image manque, est vérifié par les tests
   automatiques (image en échec dans l'aperçu, en plein combat, ou type
   sans image).

## Remplacer un fond par ton dessin

1. **Format** : PNG (ou SVG). **Résolution : 320 × 240** (4:3), en petits
   pixels francs : le jeu l'agrandit sans lissage, comme sur une DS.
   **Poids : 40 Ko au plus** (un PNG en palette de 16 à 64 couleurs pèse bien
   moins).
2. **Composition** :
   - garde le centre et le bas calmes, car les monstres et les PV s'y
     posent ;
   - mets l'horizon vers 150 px ;
   - en portrait, on ne voit que les **180 px du centre** environ : mets
     l'essentiel au milieu.
3. **Nom** : `assets/decors/parc.png` (ou `temple`, `monument`, `metro`).
   Dans `js/config.js`, remplace dans `DECORS_3D` la ligne du type, par
   exemple `image: "assets/decors/parc.png"`. Tu peux aussi écraser
   `parc.svg` par ton propre SVG, sans la ligne
   `<!-- genere par outils/fonds.js -->`.
4. Lance `node verifier.js`. La section 11 contrôle que le fichier existe,
   fait 320 × 240 et pèse moins de 40 Ko. Puis regarde-le dans l'aperçu
   « Fonds de combat », à chaque niveau d'Oubli.
5. Ne relance pas `node outils/fonds.js` après avoir mis ton dessin sous le
   nom `.svg` : le générateur réécrit les 4 fichiers SVG.
