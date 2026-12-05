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
