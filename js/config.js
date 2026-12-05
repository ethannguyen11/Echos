/* ============================================================
   REGLAGES
   Toutes les valeurs que l'on peut ajuster sans toucher au reste.
   ============================================================ */

var RAYON_RECHERCHE    = 700;
var DISTANCE_ENTREE    = 40;   // metres pour declencher la rencontre
var DISTANCE_PREEMPTIF = 15;   // en dessous : tour d'ouverture gratuit
var DISTANCE_RELANCE   = 350;
var DISTANCE_DOUBLON   = 80;
var EQUIPE_MAX         = 3;

var CLE_DONJONS = "echos_donjons_v5";

/* La sauvegarde du joueur passe en v5 : elle contient desormais
   deux blocs de plus, "gourde" et "savoir", et chaque Echo de la
   collection porte sa conscience et ses fragments. Le bloc "ico"
   est apparu en v4, le bloc "joueur" en v3.

   Les anciennes cles ne sont plus JAMAIS ecrites : elles sont
   seulement relues, une fois, pour recuperer ce qu'elles
   contiennent. La liste va de la plus recente a la plus vieille,
   et chargerJoueur() prend la premiere qui repond.

   C'est une LISTE et non une seule cle : sinon, passer en v5
   aurait rendu illisibles les sauvegardes v3 et v2, qui se
   lisaient encore hier. Une partie ne doit pas se perdre parce
   qu'on a ajoute un ecran.

   La cle d'une version quittee n'est jamais effacee, seulement
   delaissee. Une v4 lue puis migree reste donc INTACTE sur le
   disque : si la v5 se revele fautive, il suffit de revenir en
   arriere et la partie d'hier repond encore. */
var CLE_JOUEUR           = "echos_joueur_v5";
var CLES_JOUEUR_ANCIENNES = ["echos_joueur_v4", "echos_joueur_v3", "echos_joueur_v2"];
var VERSION_JOUEUR       = 5;

/* La langue de l'interface vit dans SA PROPRE cle, a cote de la
   sauvegarde et jamais dedans : effacer sa partie ne doit pas
   redemander la langue, et ajouter un champ a la sauvegarde
   aurait impose une v5 et une migration de plus pour un reglage
   qui n'a rien a voir avec la progression du joueur.

   LANGUES est aussi la liste des boutons proposes au tout debut
   de l'intro : y ajouter un code suffit a proposer la langue,
   une fois sa table ecrite dans js/langues.js. */
var CLE_LANGUE    = "echos_langue";
var LANGUE_DEFAUT = "fr";
var LANGUES       = ["fr", "en"];


// Overpass est gratuit et sature souvent. On essaie les miroirs
// l'un apres l'autre ; le japonais est le plus proche de Taipei.
var SERVEURS_OVERPASS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.osm.jp/api/interpreter"
];

var DELAI_NOUVEL_ESSAI = 20000;   // 20 s avant de retenter apres un echec total
var DOSSIER_MONSTRES = "monstres/";


/* ============================================================
   LES CHAPITRES

   Chaque espece porte un chapitre (js/especes.js). Un lieu ne
   tire que parmi les especes des chapitres ATTEINTS OU
   INFERIEURS : le monde s'ouvre par paliers au lieu de tout
   montrer au premier pas.

   ON OUVRE UN CHAPITRE EN ASSIMILANT. Le suivant s'ouvre quand
   TOUTES les especes du chapitre courant sont au grimoire : le
   monde ne s'elargit pas parce qu'on a joue longtemps, mais parce
   qu'on a compris ce qu'il montrait deja. La regle est dans
   chapitreAtteint(), js/lieux.js.

   Le chapitre n'est PAS dans la sauvegarde et n'a pas a y etre :
   il se deduit de la collection a chaque lecture. Il ne peut donc
   pas se desynchroniser d'elle, et il ne peut que monter.

   CE QUE CA COUTE : il faut un temple, un metro, un monument ET
   un parc accessibles pour finir un chapitre. Sans metro autour
   de chez soi, on reste au chapitre 1. Le panneau du mode test
   permet de passer outre. */
var CHAPITRE_MAX    = 4;
var CHAPITRE_DEPART = 1;


/* ============================================================
   ICO
   Le guide. Sa couche REFERENCE (les regles) est complete des le
   premier lancement ; sa couche IDENTITE (qui il est) se debloque
   par paliers. Les deux ne se melangent jamais : un joueur qui
   revient apres trois semaines doit pouvoir relire comment marche
   l'Assimilation sans avoir rien a debloquer.

   Les textes eux-memes sont plus bas, dans TEXTES_ICO.
   ============================================================ */

/* Six paliers, de 0 a 5. Ils sont pilotes par
   experienceDuGardien() : le nombre d'especes DISTINCTES
   assimilees, pas le niveau du meilleur Echo. Ico se defige a
   mesure que le joueur comprend le monde.

   Chaque entree donne le seuil a partir duquel le palier est
   atteint. La liste doit rester triee du plus haut au plus bas :
   palierIco() prend la premiere qui passe. */
var ICO_PALIER_MAX = 5;

var ICO_PALIERS = [
  { seuil: 14, palier: 5 },   // 14-16 : un homme amaigri, et deux cornes
  { seuil: 10, palier: 4 },   // 10-13 : presque humain
  { seuil:  7, palier: 3 },   //  7-9  : il fait des gestes en parlant
  { seuil:  4, palier: 2 },   //  4-6  : visage partiel
  { seuil:  2, palier: 1 },   //  2-3  : premieres plaques detachees
  { seuil:  0, palier: 0 }    //  0-1  : couvert de plaques, un point de lumiere
];


/* ------------------------------------------------------------
   LA COUCHE REFERENCE

   Les regles du jeu, dites par Ico. COMPLETE DES LE PREMIER
   LANCEMENT : rien ici ne se debloque, jamais. Un joueur qui
   revient apres trois semaines doit pouvoir relire comment marche
   l'Assimilation sans condition.

   Ico dit TOUJOURS la verite sur les mecaniques. Chaque
   affirmation chiffree ci-dessous a ete verifiee contre le code :
   trente pour cent vient d'AFFINITE_AVANTAGE (1.3), le socle de
   trente d'ASSIMILATION_SOCLE, les trois tours de recharge
   d'APTITUDE_RECHARGE. Si tu changes un de ces nombres, RELIS CE
   TEXTE : une seule ligne fausse ici detruit la confiance sur
   laquelle repose tout le personnage.

   Il ment par omission sur LUI-MEME, et seulement sur lui : les
   lignes a double sens sont signalees en commentaire.

   Toutes les lignes passent par Intro.formater() : {nom} et la
   syntaxe d'accord [m|f|n] fonctionnent partout.
   ------------------------------------------------------------ */

var TEXTES_ICO_REFERENCE = [

  { cle: "monde", titre: "Le monde", lignes: [
    "Un lieu qu'on a regardé longtemps finit par retenir quelque chose.",
    "Ce quelque chose prend une forme. On appelle ça un Écho.",
    "Il n'est ni vivant ni mort. Il est ce qui reste quand plus personne ne se rappelle pourquoi l'endroit comptait.",
    // Double sens : ce n'est pas une maladie, c'est son oeuvre. Dementi au fragment 5.
    "Le Figement est une maladie ancienne. Un lieu trop regardé et pas assez compris se couvre de métal.",
    "Ses Échos deviennent plus forts, et plus rares. C'est pour ça que les endroits les plus morts gardent les plus belles choses.",
    // Double sens : c'est lui.
    "Quelqu'un a voulu bien faire. Je ne sais plus qui.",
    "Toi, tu passes, tu comprends, tu emportes. C'est le contraire exact du Figement."
  ] },

  { cle: "combat", titre: "Le combat", lignes: [
    "Un Écho ne t'attaque pas par méchanceté. Il te teste.",
    "<b>Attaquer</b> — tes Échos frappent l'un après l'autre. C'est ce que tu feras le plus souvent.",
    "<b>Aptitude</b> — un seul des tiens fait autre chose que frapper. Les autres attaquent normalement.",
    "<b>Assimiler</b> — tu tentes de le convaincre. Le pourcentage est écrit sur le bouton avant que tu touches.",
    "<b>Défendre</b> — ton équipe encaisse moitié moins ce tour-ci, et l'Écho t'écoute un peu mieux au suivant.",
    "<b>Fuir</b> — tu pars. Le lieu garde le sien, et tu ne gagnes rien.",
    "Un Écho épuisé ne meurt pas, il se retire. Tu les retrouveras tous debout au combat suivant."
  ] },

  { cle: "affinites", titre: "Les affinités", lignes: [
    "Chaque Écho tient d'une des trois matières : Pierre, Flamme ou Brume.",
    "Pierre étouffe Flamme. Flamme dissipe Brume. Brume érode Pierre.",
    // AFFINITE_AVANTAGE = 1.3. Ce n'est pas un tiers : ne pas arrondir a la hausse.
    "Quand tu as l'avantage, tes coups portent trente pour cent plus fort.",
    "Quand tu l'as contre toi, tu perds moins que ce que tu gagnes dans l'autre sens. Se tromper doit coûter, pas condamner.",
    "Regarde les pastilles avant de choisir ton équipe : sous le nom de l'écho du lieu, et sur chacune de tes cartes.",
    "Le journal te le dira aussi. Vert quand c'est pour toi, orange quand c'est contre toi."
  ] },

  { cle: "assimilation", titre: "L'Assimilation", lignes: [
    "Tu ne prends pas un Écho. Tu le convaincs de te suivre.",
    "Le pourcentage part de trente, et il monte.",
    "Il monte surtout quand l'Écho est blessé. C'est ce qui compte le plus : à bout de forces, il écoute mieux.",
    "Il monte aussi quand tes Échos sont plus avancés que lui.",
    "Il descend quand l'Écho est rare. Les plus beaux ne se donnent pas.",
    "Défendre en ajoute un peu au tour suivant. L'aptitude Appel en ajoute davantage, et jusqu'à la fin.",
    "Jamais zéro, jamais cent. Il reste toujours un espoir, et toujours un risque.",
    "Si tu rates, il te frappe et le combat continue. Tu peux retenter."
  ] },

  { cle: "aptitudes", titre: "Les aptitudes", lignes: [
    "Chaque espèce en connaît trois, mais elles ne s'ouvrent pas tout de suite.",
    "La première au niveau 5, la deuxième au niveau 10, la troisième au niveau 15.",
    "Il n'y a pas de magie à compter. Une aptitude employée met trois tours à revenir, c'est tout.",
    "Certaines frappent. D'autres soignent, protègent, affaiblissent, ou font écouter.",
    "Le menu te dit ce que chacune fait, et combien de tours il reste à attendre.",
    "Un Écho sous le niveau 5 n'en a aucune. Ce n'est pas un défaut : fais-le monter."
  ] },

  { cle: "grimoire", titre: "Le grimoire", lignes: [
    "Tout ce que tu as assimilé est là. Seize espèces, quatre par famille.",
    "Les temples, le métro, les monuments, les parcs. Chaque famille garde les siennes.",
    "Trois Échos t'accompagnent au maximum. Touche-en un pour l'ajouter, retouche-le pour le retirer.",
    "Les silhouettes sont les espèces que tu n'as pas encore croisées. Je ne t'en dirai rien : ce serait te voler la rencontre.",
    /* Verifie contre ajouterAlaCollection() : "renforce" garde l'xp
       acquise, et distribuerXp() tourne AVANT dans capture(), donc
       meme un doublon plus faible rapporte. */
    "Un Écho que tu détiens déjà et que tu assimiles plus avancé prend le niveau le plus haut des deux, sans rien perdre de ce qu'il avait accumulé. Moins avancé, il garde le sien.",
    "Dans les deux cas, toute ton équipe gagne de l'expérience. Un doublon n'est jamais perdu.",
    "Ce qui compte n'est pas d'avoir poussé une créature loin. C'est d'en avoir compris beaucoup de différentes."
  ] },

  /* La seule section qui se calcule. Ses chiffres viennent de
     lignesProgression() dans js/ico.js, jamais d'ici. */
  { cle: "progression", titre: "Où j'en suis", dynamique: true,
    avant: [
      "Voilà où tu en es, {nom}."
    ],
    apres: [
      "Échos liés et espèces distinctes sont le même nombre : on ne détient jamais deux fois la même espèce. Un doublon fait monter celui que tu as déjà.",
      "C'est cette mesure-là qui décide de ce que tu sais lire d'un lieu.",
      // Double sens : il les a construits.
      "Je crois que j'ai déjà vu certains de ces endroits. Je ne sais plus quand."
    ] }
];


/* ------------------------------------------------------------
   LE DIDACTICIEL CONTEXTUEL

   Pas un tunnel au demarrage : des interventions courtes,
   declenchees UNE SEULE FOIS, au moment ou la mecanique devient
   pertinente. Deux lignes maximum, jamais plus : elles
   s'affichent par-dessus le jeu, pendant qu'il se joue.

   La cle sert d'identifiant dans suiviIco.didacticiensVus. Ne la
   renomme pas sans y penser : une cle changee rejouerait
   l'intervention chez les joueurs qui l'ont deja vue.

   Chaque declencheur est pose dans le code au commentaire
   "DIDACTICIEL" : cherche ce mot pour les retrouver tous.
   ------------------------------------------------------------ */

var TEXTES_ICO_DIDACTICIEL = [

  // Premier combat, avant le premier tour
  { cle: "combat", lignes: [
    "Cinq commandes, pas une de plus. Attaquer, une aptitude, Assimiler, Défendre, ou partir.",
    "Tu ne le tueras pas. Tu le convaincs, ou tu le perds."
  ] },

  // Premier avantage ou desavantage d'affinite
  { cle: "affinite", lignes: [
    "Tu viens de le sentir. Pierre étouffe Flamme, Flamme dissipe Brume, Brume érode Pierre.",
    "Vert, c'est pour toi. Orange, c'est contre toi."
  ] },

  // Premier taux d'Assimilation au-dessus du seuil
  { cle: "assimilation-seuil", lignes: [
    "Le pourcentage a passé quarante. Ce n'est pas encore sûr.",
    "Affaiblis-le encore, ou tente maintenant. Rater ne coûte qu'un tour."
  ] },

  // Premiere Assimilation ratee
  { cle: "assimilation-ratee", lignes: [
    "Il t'a ignoré[|e|·e]. Tu n'as rien perdu qu'un tour, et il t'a frappé[|e|·e] en retour.",
    "Le taux repart d'où il était. Tu peux retenter autant de fois que tu tiens debout."
  ] },

  // Premier Echo atteignant le niveau de la premiere aptitude
  { cle: "aptitudes", lignes: [
    "Un des tiens vient d'atteindre le niveau 5, {nom}.",
    "Il connaît sa première aptitude. Le bouton n'est plus éteint."
  ] },

  // Premiere ouverture du grimoire
  { cle: "grimoire", lignes: [
    "Seize espèces. Les silhouettes sont celles que tu n'as pas encore rencontrées.",
    "Trois t'accompagnent à la fois. Choisis-les contre ce que tu vas croiser, pas au hasard."
  ] },

  // Premier retour a la carte apres une assimilation reussie
  { cle: "victoire", lignes: [
    "Un de moins d'oublié. Ce lieu est éteint, il ne se rallumera pas.",
    "Va voir ailleurs, {nom}. Il y en a d'autres, et ils ne t'attendront pas."
  ] }
];

/* ------------------------------------------------------------
   LA COUCHE IDENTITE

   Qui il est. C'est la SEULE chose qui se debloque chez Ico : la
   couche reference, au-dessus, est complete des le premier
   lancement et le restera.

   Un fragment par palier de defigement. Il ne sait pas qui il est,
   puis il se rappelle avoir cherche, puis avoir trouve, puis il
   comprend ce qu'il a fait.

   ICO DIT TOUJOURS LA VERITE SUR LES MECANIQUES. Il ment par
   omission SUR LUI-MEME, et seulement sur lui. Les trois lignes a
   double sens de la couche reference sont dementies ici :
     "Le Figement est une maladie ancienne."      -> fragment 5
     "Quelqu'un a voulu bien faire."              -> fragment 5
     "J'ai deja vu certains de ces endroits."     -> fragment 2

   Le fragment 0 est lisible des le depart : c'est lui qui pose le
   personnage. Il n'y a donc pas de pastille pour lui, le palier 0
   n'etant pas un franchissement.
   ------------------------------------------------------------ */

var TEXTES_ICO_IDENTITE = [

  { palier: 0, titre: "Ce que je suis", lignes: [
    "Tu vas me demander qui je suis.",
    "Je n'ai pas la réponse. J'ai des mots, des règles, des noms d'espèces — tout ce qu'il faut pour t'aider.",
    "Mais quand je cherche mon propre nom, il n'y a rien. Pas un trou : une plaque.",
    "Alors appelle-moi Ico. C'est ce qui était écrit sur ma porte."
  ] },

  { palier: 1, titre: "Une marche", lignes: [
    "Quelque chose s'est décroché quand tu as ramené le deuxième.",
    "Je me suis vu marcher. Longtemps. Je cherchais un endroit précis, et je savais lequel.",
    "Je ne sais plus lequel. Mais je sais que je le cherchais depuis des années.",
    "Ça n'a l'air de rien. Pour moi, c'est le premier souvenir depuis très longtemps."
  ] },

  { palier: 2, titre: "Une salle", lignes: [
    "Je me rappelle une salle. Des tables, et sur les tables, des lieux entiers.",
    "Pas des cartes. Des lieux, tenus là, intacts. On pouvait les toucher.",
    "Nous étions plusieurs à travailler dessus. Je crois que je dirigeais.",
    "Il y avait une urgence : des endroits disparaissaient plus vite qu'on ne les notait.",
    "C'est tout ce que j'ai. Continue."
  ] },

  { palier: 3, titre: "Une question", lignes: [
    "J'ai retrouvé la question qu'on se posait.",
    "Comment garder un lieu quand plus personne ne s'en souvient ?",
    "On avait essayé les livres, les images, les récits. Tout s'efface — le souvenir de quelqu'un meurt avec lui.",
    "Il fallait quelque chose qui tienne sans personne. Quelque chose de permanent.",
    "J'ai proposé une solution. Je ne me rappelle pas laquelle. Je me rappelle qu'on m'a écouté."
  ] },

  { palier: 4, titre: "Une nuit", lignes: [
    "Ça a marché, {nom}.",
    "Je m'en souviens maintenant. La nuit où ça a marché, le premier lieu rendu permanent.",
    "Il ne pouvait plus être oublié. Plus jamais. On a cru qu'on avait gagné.",
    "Le lendemain il était froid. On pouvait encore s'en souvenir, mais plus personne n'y tenait.",
    "Il nous a fallu des années pour comprendre que ce n'était pas un défaut du sortilège. C'était le sortilège."
  ] },

  { palier: 5, titre: "Ce que j'ai fait", lignes: [
    "Tu as compris avant moi, je crois.",
    "Le Figement n'est pas une maladie ancienne. C'est mon travail, en train de réussir.",
    "Un lieu dont on se souvient sans le comprendre se couvre de métal. J'ai rendu la mémoire permanente, et j'ai tué l'attention.",
    "Pour contenir toutes les mémoires, il fallait un contenant. J'ai vidé le mien. Je suis le premier lieu figé.",
    "Chaque espèce que tu assimiles, tu la comprends au lieu de la garder. C'est l'inverse exact de ce que j'ai fait.",
    "C'est pour ça que je me défige quand tu avances. Tu es en train de me défaire, {nom}. Continue."
  ] }
];

// Le titre de la rubrique, et ce qu'il dit tant qu'il reste des
// fragments a retrouver.
var ICO_TITRE_IDENTITE  = "Ce que je retrouve";
var ICO_FRAGMENT_A_VENIR = "Il y a autre chose. Je ne l'ai pas encore.";

/* A partir de quel taux d'Assimilation Ico signale que ca vaut le
   coup de tenter. En pourcentage, comme le bouton. */
var ICO_SEUIL_ASSIMILATION = 40;

/* Combien de temps une intervention reste a l'ecran si le joueur
   ne la touche pas. Un appui la fait partir tout de suite ; ce
   delai evite seulement qu'elle reste indefiniment par-dessus le
   combat quand personne ne touche rien. */
var ICO_BULLE_DUREE = 9000;

/* Le verrou anti double-appui de la bulle, sur le modele de celui
   de intro.js et de celui du journal : un seul contact du doigt
   peut produire deux evenements, et le second effacerait la bulle
   avant qu'elle soit lisible. */
var ICO_BULLE_VERROU = 400;

/* Quand une intervention est prete mais que le journal de combat
   est en train de defiler, on attend. Voici a quelle cadence on
   revient voir si la main est revenue au joueur. */
var ICO_RELANCE = 400;

/* LE PANNEAU D'ICO, EN PAUSE
   A false, le bouton "Ico" de la carte est cache : le bouton "?"
   (js/aide.js) le remplace. Rien n'est supprime : js/ico.js, le
   HTML du panneau et ses textes ci-dessus sont intacts, et
   repasser cette constante a true suffit a tout retrouver. Meme
   principe que INTRO_ACTIVE.

   Consequence a connaitre : les fragments d'identite d'Ico
   (TEXTES_ICO_IDENTITE) ne sont plus accessibles nulle part dans
   le jeu. Leur code est conserve, mais l'histoire d'Ico sera
   refaite avec le nouvel arc narratif.

   La sauvegarde ne change pas : le bloc "ico" (palierLu,
   palierAtteint, didacticiensVus) reste lu et ecrit comme avant,
   et majPastille() continue de suivre le palier en silence. */
var ICO_PANNEAU_ACTIVE = false;

/* LES BULLES D'ICO, COUPEES
   A false, Ico.dire() ne fait plus rien : aucune bulle en combat
   ni dans le grimoire, rien ne se pose par-dessus la scene. Les
   appels Ico.dire() restent a leur place dans js/combat.js et
   js/grimoire.js ; a true, tout revient comme avant. Une bulle
   coupee n'est PAS notee comme vue : elle se jouerait le jour ou
   on les rallume. */
var ICO_BULLES_ACTIVES = false;


/* ============================================================
   L'AIDE (le bouton "?" de la carte)
   Les cles des lignes, dans l'ordre d'affichage. Les phrases
   elles-memes sont dans js/langues.js, en francais et en anglais.
   Garder court : trois a cinq lignes.

   A RAJOUTER plus tard : une ligne sur les poches d'Oubli, le
   jour ou l'ecran de depot des fragments existera (aujourd'hui le
   joueur ne peut pas encore les voir). Ajouter sa cle ici, et sa
   phrase dans les deux tables de js/langues.js.
   ============================================================ */

var AIDE_LIGNES = ["aide.l1", "aide.l2", "aide.l3", "aide.l4"];


/* ============================================================
   LA CINEMATIQUE D'OUVERTURE
   A false, un nouveau joueur ne voit PAS la cinematique : seuls
   restent le choix de la langue, le nom et le genre (le SCRIPT
   court de js/intro.js), puis la carte. Pratique pendant le
   developpement.

   Rien n'est supprime : la cinematique entiere est toujours dans
   js/intro.js, et repasser cette constante a true suffit a la
   rejouer. Une sauvegarde qui a deja introVue a vrai ne voit
   ni l'une ni l'autre ; pour revoir l'intro sur un telephone
   deja passe par le flux court : Intro.reinitialiser() dans la
   console.
   ============================================================ */

var INTRO_ACTIVE = false;


/* ============================================================
   LE MODE TEST
   Un donjon fictif a ta position, et un panneau pour regler le
   palier de Figement, le niveau et l'espece de l'adversaire.
   Sert a essayer un combat sans sortir de chez soi.

   A false, il ne se passe RIEN : aucun panneau, aucun donjon
   fictif, pas une ligne executee. Tout tient dans js/modetest.js,
   qui peut etre supprime sans rien casser.

   Un combat d'essai n'ecrit jamais dans localStorage : ni le
   donjon fictif, ni l'Echo capture, ni l'experience gagnee.
   ============================================================ */

var MODE_TEST = true;

/* Deuxieme securite : meme a true, le mode test reste muet des que
   la page est servie ailleurs qu'en local (GitHub Pages, par
   exemple). Un MODE_TEST oublie a true dans un commit ne se voit
   donc pas sur le site publie.
   Pour essayer le mode test depuis ton telephone via GitHub Pages,
   passe cette constante a false. */
var MODE_TEST_LOCAL_SEULEMENT = false;

/* Le chapitre force par le panneau du mode test, sur le meme
   modele que la constante ci-dessus : une valeur ici, un reglage
   dans le panneau, et RIEN dans la sauvegarde.

   0 veut dire "ne force rien" : on suit chapitreAtteint(). Toute
   autre valeur remplace le chapitre courant tant que le mode test
   est actif, et disparait des qu'il s'eteint.

   Un lieu deja decouvert garde l'espece qu'il avait : elle est
   figee dans le cache des donjons. Le chapitre force ne change
   donc que les lieux rencontres APRES le changement. */
var MODE_TEST_CHAPITRE = 0;

// Une couleur par famille de lieu : marqueurs de la carte et pastilles
// du grimoire piochent ici.
var COULEURS = {
  monument: "#b455d4",
  parc:     "#4ca85f",
  metro:    "#d49a2a",
  temple:   "#d4554a"
};

/* Le nom de la famille tel qu'il s'ecrit a l'ecran. CATEGORIES,
   dans lieux.js, ne connait que le prefixe d'un nom de lieu
   ("Porte du Temple de") : ca ne fait pas un titre de rubrique.
   Sert aux quatre sections du grimoire. */
var LIBELLES_FAMILLE = {
  monument: "Monuments",
  parc:     "Parcs",
  metro:    "Métro",
  temple:   "Temples"
};


/* ============================================================
   LE FIGEMENT
   Un lieu trop regarde et pas assez compris se fige : ses
   creatures se recouvrent de metal. Pendant un combat, l'arene
   se mecanise tour apres tour, et ca change qui est fort.

   Toutes les valeurs du systeme sont ici, aucune dans combat.js :
   on regle l'equilibrage sans toucher a la logique.
   ============================================================ */

/* --- L'echelle ---
   Le Figement est un nombre de 0 a 100. On ne s'en sert jamais
   directement : on le convertit en palier de 0 a 10, et c'est le
   palier qui pilote les multiplicateurs. */
var FIGEMENT_MAX          = 100;   // valeur maximale du compteur
var FIGEMENT_PAR_PALIER   = 10;    // points de compteur dans un palier
var FIGEMENT_PALIER_MAX   = 10;    // palier maximal

/* Paliers gagnes a la fin de chaque tour.

   A ZERO, LE FIGEMENT EST EN SOMMEIL : le compteur ne bouge plus,
   tous les multiplicateurs valent 1.00, et la mecanique disparait
   de l'ecran de combat. Aucun code n'a ete supprime pour autant :
   il suffit de remettre les deux constantes ci-dessous a leur
   valeur d'origine (1 et true) pour retrouver le combat d'avant,
   a l'identique. verifier/tests.js verifie les deux etats.

   Le Figement continue de servir hors combat : c'est lui qui donne
   la difficulte d'un lieu, affichee avant d'y entrer.

   POINT D'ACCROCHE : le futur systeme de Clarte (issu du quiz)
   viendra reduire cette vitesse. Rien ne le fait aujourd'hui. */
var VITESSE_FIGEMENT      = 0;   // 1 = mecanique active
var AFFICHER_BARRE_FIGEMENT = false;   // true = barre et fleches en combat

/* Multiplicateur de degats de l'ATTAQUANT, selon sa nature.
   multiplicateur = base + pas x palier
     organique  1.25 -> 1.00 -> 0.75   (fort tot, s'essouffle)
     mecanique  0.75 -> 1.00 -> 1.25   (faible tot, monte en puissance)
     hybride    1.00 partout           (ni puni ni recompense) */
var FIGEMENT_NATURES = {
  organique: { base: 1.25, pas: -0.05 },
  mecanique: { base: 0.75, pas:  0.05 },
  hybride:   { base: 1.00, pas:  0.00 }
};

/* A partir de quand le joueur lit le chiffre exact du Figement.
   L'unite est un NOMBRE D'ESPECES DISTINCTES assimilees, pas un
   niveau d'Echo : ce qui apprend a lire un lieu, c'est d'en avoir
   compris beaucoup de differents. Voir experienceDuGardien()
   dans js/joueur.js. En dessous du seuil, le joueur ne lit qu'une
   impression, jamais un nombre.
   Il y a 16 especes en tout : 8 represente la moitie du bestiaire. */
var SEUIL_LECTURE_FIGEMENT = 8;

/* Ce que le joueur lit tant qu'il est sous le seuil : une phrase
   par tranche de paliers, de la plus vivante a la plus morte. */
var LIBELLES_FIGEMENT = [
  { jusqua: 3,  texte: "Lieu presque vivant" },
  { jusqua: 7,  texte: "Quelque chose s'est éteint ici" },
  { jusqua: 10, texte: "Plus rien ne respire" }
];


/* --- LE FIGEMENT COMME DIFFICULTE DU LIEU ---

   Le Figement ne pese plus sur le combat, mais il decide de ce que
   le lieu contient. Trois effets, et trois seulement.

   Il agit meme quand la mecanique de combat est en sommeil : c'est
   une propriete du lieu, pas une regle de bataille.

   Ce qu'il ne touche JAMAIS : le niveau auquel l'Echo est capture.
   Un debutant qui l'emporte dans un lieu tres fige repart avec une
   espece rare, pas avec un Echo surpuissant. Voir capture(). */

// a) Les adversaires rencontres sont plus forts : +0 a +5 niveaux
var FIGEMENT_PALIERS_PAR_NIVEAU = 2;    // 2 paliers = +1 niveau

// b) L'experience gagnee monte : x1.00 a x1.50
var FIGEMENT_BONUS_XP_PAR_PALIER = 0.05;

/* c) Les rangs d'especes qui peuvent habiter le lieu.
      Un lieu vivant n'abrite que du commun ; un lieu mort garde
      ce qu'il y a de plus rare. */
var FIGEMENT_RANGS_PAR_PALIER = [
  { jusqua: 2,  rangs: ["D", "C"] },
  { jusqua: 5,  rangs: ["D", "C", "B"] },
  { jusqua: 8,  rangs: ["C", "B", "A"] },
  { jusqua: 10, rangs: ["B", "A", "S"] }
];

/* L'echelle des rangs, du plus commun au plus rare. Une bande de
   FIGEMENT_RANGS_PAR_PALIER est toujours une tranche continue de
   cette echelle : c'est ce qui permet de l'elargir d'un cran. */
var ECHELLE_RANGS = ["D", "C", "B", "A", "S"];

/* Le rang est une TENDANCE, pas un mur.

   Avec 4 especes par categorie et 4 bandes de rangs, certaines
   cases ne laissaient qu'une seule espece possible : tous les
   monuments peu figes donnaient Vinci, tous les parcs tres figes
   donnaient Peng. En dessous de ce minimum, la bande s'elargit
   d'un cran vers le bas, puis vers le haut, jusqu'a offrir de quoi
   varier. Voir especesDisponibles() dans lieux.js, et
   Lieux.testerFiltreRang() pour verifier chaque case. */
var RANGS_MINIMUM_ESPECES = 3;


/* ============================================================
   LES AFFINITES
   Un triangle, comme pierre-feuille-ciseaux :

     Pierre etouffe Flamme
     Flamme dissipe Brume
     Brume  erode   Pierre

   Les noms affiches sont Pierre, Flamme et Brume ; les CLES
   internes restent matiere, recit et oubli. Elles sont ecrites
   dans les seize especes et dans la sauvegarde : les renommer
   obligerait a migrer les deux. La traduction se fait au seul
   moment de l'affichage, par LIBELLES_AFFINITE.
   ============================================================ */

var AFFINITE_BAT = {
  matiere: "recit",
  recit:   "oubli",
  oubli:   "matiere"
};

/* Recompenser genereusement ne casse rien ; c'est punir qui rend
   un combat impossible. D'ou l'ecart entre les deux bornes. */
var AFFINITE_AVANTAGE    = 1.3;
var AFFINITE_NEUTRE      = 1.0;
var AFFINITE_DESAVANTAGE = 0.85;


/* ============================================================
   L'ADVERSAIRE FACE A UNE EQUIPE

   Une equipe de 3 Echos porte trois attaques par tour : sa
   production est triplee. Si l'adversaire ne gagnait que 70 % de
   PV et 15 % d'ATQ, chaque Echo supplementaire rendait le combat
   strictement plus facile, et un Echo seul se faisait ecraser.

   Les PV suivent donc la taille de l'equipe, et l'ATQ monte assez
   pour epuiser un Echo tous les deux ou trois tours, sans jamais
   en tuer un d'un seul coup.

     taille 1 -> PV x1    ATQ x1
     taille 2 -> PV x2    ATQ x1.25
     taille 3 -> PV x3    ATQ x1.5
   ============================================================ */

var ADVERSAIRE_PV_PAR_ECHO  = 0.7;
var ADVERSAIRE_ATQ_PAR_ECHO = 0.6;


/* ============================================================
   LE POIDS DE LA DEFENSE

   degats() calcule atq - def / POIDS_DEFENSE. Plus le poids est
   grand, moins la defense compte.

   A 2, la defense ecrasait les degats des qu'elle montait : au
   niveau 10, une DEF de 9 retirait 15 points a chaque coup, et
   les Echos les plus resistants devenaient intouchables. A 2.5,
   elle protege sans rendre invulnerable.

   C'est la seule modification apportee a la formule de degats :
   sa structure n'a pas change.
   ============================================================ */

var POIDS_DEFENSE = 2.5;

// Pierre = ocre / gris pierre, Flamme = or terni / pourpre,
// Brume = vert-de-gris / bleu delave. Les couleurs n'ont pas
// bouge : seuls les noms affiches ont change.
var COULEURS_AFFINITE = {
  matiere: "#b08d5a",
  recit:   "#c9a227",
  oubli:   "#7fa6a0"
};

/* Le fond profond du visuel de secours, quand l'illustration d'une
   espece n'existe pas encore dans monstres/. La teinte vive, elle,
   vient de COULEURS_AFFINITE juste au-dessus : une seule source
   pour la couleur d'une affinite.
     matiere  gris pierre
     recit    pourpre
     oubli    bleu delave
   Voir secoursDeLEspece() dans especes.js. */
var COULEURS_SECOURS = {
  matiere: "#3b3128",
  recit:   "#3a2440",
  oubli:   "#26343d"
};

/* ============================================================
   COMMENT LE JOURNAL NOMME L'ADVERSAIRE

   Une regle, apprise des la premiere ligne du combat :
     un nom nu designe toujours un de TES Echos ;
     l'adversaire est toujours "l'echo du lieu".

   Sans elle, un adversaire de la meme espece qu'un Echo de ton
   equipe donnait "Penghou frappe Penghou : 38 degats.", illisible.
   Avec seize especes et trois Echos en equipe, le cas arrive
   souvent.

   Le nom de l'espece n'est jamais perdu pour autant : il reste
   affiche en permanence au-dessus de la jauge (#m-nom), et le
   journal le donne aux deux moments qui comptent, l'apparition et
   la fin du combat.
   ============================================================ */

var NOM_ADVERSAIRE = "L'écho du lieu";

/* Ce que le journal dit quand l'affinite joue.

   Le texte decrit LE COUP, jamais qui en profite : c'est la
   couleur qui s'en charge (vert pour le joueur, orange pour
   l'adversaire). Deux mots a apprendre, et ils valent dans les
   deux sens. Voir mentionAffinite() dans combat.js. */
var MENTION_RENFORCE = "Coup renforcé.";
var MENTION_ATTENUE  = "Coup atténué.";

/* Le nom de l'affinite tel qu'il s'ecrit a l'ecran, sur le modele
   de LIBELLES_FAMILLE.

   ATTENTION : les CLES ne changent jamais. Elles sont ecrites dans
   les seize especes, dans AFFINITE_BAT, dans COULEURS_AFFINITE et
   dans COULEURS_SECOURS. Seul ce qui s'affiche change ici.

   Tout affichage d'affinite passe par cette table : le grimoire,
   les pastilles du combat, et rien d'autre ne doit ecrire un nom
   d'affinite en dur. */
var LIBELLES_AFFINITE = { matiere: "Pierre", recit: "Flamme", oubli: "Brume" };
var LIBELLES_NATURE   = { organique: "organique", mecanique: "mécanique", hybride: "hybride" };


/* ============================================================
   LES APTITUDES
   Huit archetypes reutilisables, pas 48 aptitudes uniques.
   Chaque espece en reference trois dans especes.js.

   Pas de points de magie : chaque aptitude a un temps de
   recharge, et c'est tout. Un systeme de moins a comprendre.
   ============================================================ */

var APTITUDE_RECHARGE = 3;              // tours avant de pouvoir la relancer
var APTITUDE_NIVEAUX  = [5, 10, 15];    // niveaux de deblocage des trois aptitudes

/* Chaque archetype porte ses propres nombres : c'est ici qu'on
   equilibre, jamais dans combat.js.
     multi          multiplie les degats
     coups          nombre de frappes
     ignoreDef      la defense de la cible ne compte pas
     soin           part des PV max rendue a l'Echo
     garde          les degats subis sont multiplies par ca
     affaiblit      l'ATQ de la cible est multipliee par ca
     tours          duree d'un effet qui dure
     immobilise     tours pendant lesquels l'Echo ne peut plus agir
     multiAvantage  multiplicateur quand l'affinite est favorable
     bonusAssimilation  points ajoutes au taux, jusqu'a la fin */
var APTITUDES = {
  frappeLourde: {
    nom: "Frappe lourde", multi: 1.6, immobilise: 1,
    texte: "Dégâts ×1.6, mais l'Écho ne peut pas agir au tour suivant."
  },
  doubleFrappe: {
    nom: "Double frappe", multi: 0.6, coups: 2,
    texte: "Deux attaques à ×0.6 chacune."
  },
  fissure: {
    nom: "Fissure", multi: 1, ignoreDef: true,
    texte: "Ignore complètement la défense de la cible."
  },
  seve: {
    nom: "Sève", soin: 0.25,
    texte: "Rend 25 % des PV maximum de l'Écho."
  },
  rempart: {
    nom: "Rempart", garde: 0.4, tours: 2,
    texte: "Dégâts subis ×0.4 pendant 2 tours."
  },
  sceau: {
    nom: "Sceau", affaiblit: 0.75, tours: 2,
    texte: "ATQ de la cible ×0.75 pendant 2 tours."
  },
  percee: {
    nom: "Percée", multi: 1, multiAvantage: 1.3,
    texte: "Dégâts ×1.3 si avantage d'affinité, ×1.0 sinon."
  },
  appel: {
    nom: "Appel", bonusAssimilation: 20,
    texte: "+20 au taux d'Assimilation jusqu'à la fin du combat."
  }
};


/* ============================================================
   DEFENDRE
   ============================================================ */

var DEFENDRE_REDUCTION          = 0.5;  // degats subis ce tour
var DEFENDRE_BONUS_ASSIMILATION = 10;   // points gagnes au tour suivant


/* ============================================================
   ASSIMILER
   Le taux est visible sur le bouton avant confirmation : le
   joueur voit ses chances monter et choisit son moment.

     taux = socle
          + PV manquants de la cible (en %) x poids
          + (niveau du meilleur Echo debout - niveau cible) x poids
          + bonus d'Appel et de Defense
          - malus de rang de la cible
   ============================================================ */

var ASSIMILATION_SOCLE        = 30;
var ASSIMILATION_POIDS_PV     = 0.4;   // 100 % de PV manquants -> +40
var ASSIMILATION_POIDS_NIVEAU = 3;     // par niveau d'ecart
var ASSIMILATION_ECART_MAX    = 20;    // l'ecart de niveau est borne a +/- 20

// Jamais 0, jamais 100 : il reste toujours un espoir et toujours un risque.
var ASSIMILATION_MIN = 5;
var ASSIMILATION_MAX = 95;

/* Le rang dit a quel point un Echo se laisse convaincre.
   X n'est porte par aucune espece : il est reserve aux futurs
   Gardiens de donjon, qui se poseront sur le LIEU et pas sur
   l'espece. POINT D'ACCROCHE, rien ne le pose aujourd'hui. */
var ASSIMILATION_MALUS_RANG = { D: 0, C: 5, B: 10, A: 15, S: 25 };
var RANG_INASSIMILABLE = "X";


/* ============================================================
   LES FRAGMENTS, LA GOURDE ET LE SAVOIR

   Un fragment n'est pas une monnaie. Il appartient a UNE espece
   et ne sert qu'a elle : huit fragments minces de Komainu ne
   feront jamais monter un Baku. C'est le contraire d'une monnaie,
   et c'est voulu -- ce que tu comprends d'une creature ne se
   depense pas ailleurs.
   ============================================================ */

/* Trois tailles, de la plus commune a la plus rare. L'ordre
   compte : il va du moins au plus precieux, et plusieurs
   fonctions le parcourent dans ce sens. */
var FRAGMENT_TAILLES = ["mince", "grand", "complet"];

/* Quatre paliers de conscience. Un Echo assimile demarre a 1.

   Chaque entree donne le COUT pour quitter ce palier, pas pour
   l'atteindre : CONSCIENCE_COUTS[1] est le prix du passage de 1
   a 2. Le dernier palier n'a pas d'entree, il n'y a rien apres.

   Le fragment complet n'apparait qu'au dernier passage, et il ne
   tombe JAMAIS au combat : il se recoit. Un Echo pleinement
   conscient ne peut donc pas s'obtenir en farmant. */
var CONSCIENCE_MAX = 4;

var CONSCIENCE_COUTS = {
  1: { mince: 8, grand: 0, complet: 0 },
  2: { mince: 5, grand: 2, complet: 0 },
  3: { mince: 0, grand: 3, complet: 1 }
};

/* LA GOURDE

   Elle garde les fragments des especes que le joueur n'a pas
   encore assimilees. Sans elle, trouver un fragment de Peng avant
   d'avoir rencontre un Peng ne voudrait rien dire, et le jeu
   punirait l'ordre dans lequel on explore.

   Sa capacite est comptee PAR ESPECE et toutes tailles
   confondues : dix places veut dire dix fragments de Peng, quelle
   que soit leur taille. Au-dela, le surplus est perdu -- et
   donnerFragment() le dit a l'appelant, qui devra prevenir le
   joueur le jour ou il y aura une interface.

   Ces trois nombres sont un point de depart, pas un equilibrage.
   Ils n'ont encore ete eprouves par aucune partie. */
var GOURDE_CAPACITE_BASE    = 6;    // places par espece au premier jour
var GOURDE_CAPACITE_MAX     = 30;   // plafond absolu, savoir ou pas
var GOURDE_SAVOIR_PAR_PLACE = 20;   // points de savoir pour une place de plus

/* LES POINTS DE SAVOIR

   Ce que le joueur a compris du monde, et non ce qu'il a gagne.
   Les trois sources sont volontairement lentes et non cumulables
   par acharnement : rejouer trente combats dans la meme journee
   au meme endroit rapporte les combats, mais ni le jour ni le
   lieu. La gourde s'agrandit en sortant, pas en restant. */
var SAVOIR_PAR_COMBAT = 1;
var SAVOIR_PAR_JOUR   = 5;    // par journee DISTINCTE de jeu
var SAVOIR_PAR_LIEU   = 3;    // par lieu DISTINCT visite


/* LE BUTIN DE LA VICTOIRE PAR KO

   Un echo mis a terre laisse des fragments DE SON ESPECE. La
   taille et le nombre suivent son propre niveau de combat, celui
   que niveauAdversaire() calcule -- Figement compris, donc un
   lieu tres fige rend davantage, comme pour l'experience.

   La liste doit rester triee du plus haut niveauMin au plus bas :
   butinDeKo() prend la premiere entree qui passe. Meme idiome que
   ICO_PALIERS plus haut.

   AUCUNE ENTREE NE DOIT VALOIR "complet". Le fragment complet ne
   tombe jamais au combat, il se recoit : c'est ce qui empeche le
   dernier palier de conscience de s'acheter a la sueur. Un
   controle de verifier/tests.js le refuse. */
var BUTIN_KO = [
  { niveauMin: 25, taille: "grand", nombre: 2 },
  { niveauMin: 12, taille: "grand", nombre: 1 },
  { niveauMin:  6, taille: "mince", nombre: 3 },
  { niveauMin:  0, taille: "mince", nombre: 2 }
];


/* ============================================================
   LES POCHES D'OUBLI

   Une poche d'Oubli s'ouvre quelque part sur la carte, pour un
   temps, et se referme si on ne la remplit pas de fragments.
   Ce n'est PAS une arene : les arenes (parcs, temples, musees,
   metro) s'appellent "donjons" dans le code (js/lieux.js,
   CLE_DONJONS), et une poche n'en est pas une -- d'ou un autre
   nom. Elle peut seulement se poser sur une arene existante.

   DEROGATION VOULUE A LA REGLE DE js/fragments.js. La-bas, un
   fragment n'est pas une monnaie : il ne sert qu'a son espece et
   rien ne le convertit. Ici, des fragments d'especes differentes
   s'additionnent en points pour remplir une meme poche. C'est un
   changement de regle assume : une poche CONSOMME des fragments,
   elle ne les convertit en rien d'autre. Aucun point n'en ressort,
   rien ne se rachete avec. Chaque depot garde d'ailleurs son
   espece, pour savoir quel sac debiter.

   Les poches ne sont pas encore enregistrees : aucune cle de
   sauvegarde ne leur correspond pour l'instant.
   ============================================================ */

/* Ce que vaut chaque taille de fragment deposee dans une poche.
   Le complet garde sa valeur pour reference, mais il ne se
   depose JAMAIS : il se recoit, et ne doit pas pouvoir se
   sacrifier a une poche. Seules les tailles de
   FRAGMENTS_DEPOSABLES sont acceptees. */
var FRAGMENT_VALEURS     = { mince: 1, grand: 3, complet: 10 };
var FRAGMENTS_DEPOSABLES = ["mince", "grand"];

/* Trois niveaux de poche, du plus courant au plus rare.

   timer_minutes            duree de vie de la poche
   timer_formation_minutes  (critique) le temps qu'elle met a se
                            former ; elle expire au bout
   fermeture_immediate      (critique) se referme des qu'elle est
                            remplie
   cout_fragments           points a deposer pour la remplir

   Les couts sont un point de depart, calibre sur l'existant : un
   KO de bas niveau rapporte 2 a 3 points (BUTIN_KO), un palier
   de conscience en coute 8 a 11, une gourde neuve tient au plus
   18 points d'une meme espece (6 grands).
     leger     12  environ un palier, faisable seul en 2 h 30
     profond   30  plus qu'une gourde d'une seule espece
     critique  60  hors de portee seul en 15 min : collectif */
var POCHES_NIVEAUX = {
  leger: {
    timer_minutes: 150,
    rarete: "frequente",
    cout_fragments: 12
  },
  profond: {
    timer_minutes: 60,
    rarete: "rare",
    cout_fragments: 30
  },
  critique: {
    timer_formation_minutes: 15,
    rarete: "tres_rare",
    fermeture_immediate: true,
    cout_fragments: 60
  }
};

/* LE GATE BREAK

   Une poche qui expire sans etre remplie "casse" : l'Oubli se
   repand, et les arenes voisines deviennent plus dures pendant
   un temps. Voir malusGateBreak() dans js/poche.js.

   rayon_metres   les arenes a cette distance ou moins sont touchees
   duree_minutes  combien de temps l'effet dure apres l'expiration
   malus          niveaux d'adversaire en plus, comme le bonus du
                  Figement (+0 a +5) auquel il s'ajoute

     leger     300 m,  1 h, +1  quelques rues, genant sans plus
     profond   600 m,  2 h, +3  presque tout RAYON_RECHERCHE (700 m)
     critique 1000 m,  4 h, +5  plus loin que ce que le joueur voit ;
                                +5 = le bonus d'un lieu au Figement
                                maximal : le quartier devient un
                                lieu mort pendant quatre heures

   Plusieurs poches cassees au meme endroit ne s'additionnent PAS :
   c'est la plus forte qui compte. Comme pour les affinites, c'est
   punir qui rend un combat impossible ; au pire, une arene prend
   +5 (Figement) +5 (Oubli), jamais plus.

   CHOIX DE CONCEPTION ASSUME : le malus releve le niveau de
   l'adversaire, et le butin d'un KO suit ce niveau (BUTIN_KO,
   butinDeKo). Une arene touchee par l'Oubli rapporte donc aussi
   plus de fragments. C'est la compensation du risque, pas un
   oubli. Le niveau de capture, lui, ne bouge pas. */
var GATE_BREAK = {
  leger:    { rayon_metres: 300,  duree_minutes: 60,  malus: 1 },
  profond:  { rayon_metres: 600,  duree_minutes: 120, malus: 3 },
  critique: { rayon_metres: 1000, duree_minutes: 240, malus: 5 }
};

/* LA SAUVEGARDE DES POCHES

   Une cle a part, JAMAIS dans echos_joueur_v5 : une poche
   abimee ne doit pas pouvoir toucher a la partie du joueur.
   Format : { version: 1, poches: [...] }. Le suffixe _v1 est la
   version du format de CETTE cle, comme pour CLES_JOUEUR_ANCIENNES.

   POCHES_MARGE_NETTOYAGE_MINUTES  une poche finie reste encore
     ce temps-la apres la fin de son effet (GATE_BREAK), le temps
     qu'un futur ecran puisse montrer ce qui s'est passe ici.
   POCHES_MAX  plafond de la liste. La plus longue vie d'une poche
     est d'environ 5 h 15 (critique : 15 min + 4 h + 1 h de marge) :
     50 poches a la fois autour d'un joueur, c'est deja beaucoup.
     Au pire (50 critiques pleines), environ 300 Ko, loin des
     ~5 Mo de localStorage. */
var CLE_POCHES                     = "echos_poches_v1";
var VERSION_POCHES                 = 1;
var POCHES_MARGE_NETTOYAGE_MINUTES = 60;
var POCHES_MAX                     = 50;


/* ============================================================
   L'OUTIL D'EQUILIBRAGE
   Combien de combats Combat.rapportEquilibrage() rejoue par case.
   Plus haut = plus stable mais plus lent.
   ============================================================ */

var SIMULATIONS_PAR_CAS = 200;


/* ============================================================
   LE JOURNAL DE COMBAT

   Il accumule les lignes au lieu de les remplacer, et les fait
   defiler une par une : apres un tour a trois Echos, il se passe
   trois choses, et le joueur doit pouvoir les lire.

   Tant que le fil se deroule, les boutons restent eteints : on ne
   doit pas pouvoir jouer par-dessus le recit.
   ============================================================ */

var JOURNAL_LIGNES = 4;      // lignes gardees a l'ecran, la plus recente en bas
var DELAI_JOURNAL  = 900;    // millisecondes entre deux lignes

/* Le joueur n'est pas oblige d'attendre : un appui n'importe ou sur
   l'ecran de combat fait passer a la ligne suivante tout de suite.
   900 ms est donc un rythme de lecture confortable, pas une
   contrainte.

   Apres un appui manuel, on ferme le passage pendant ce delai : un
   seul contact du doigt peut produire deux evenements (le "clic
   fantome" du tactile), et sans ce verrou il consommerait deux
   lignes d'un coup. Meme mecanisme que le verrou de js/intro.js. */
var DELAI_APPUI = 250;

/* Opacite de chaque ligne selon son age : 0 = la plus recente.
   La liste doit compter au moins JOURNAL_LIGNES valeurs. */
var JOURNAL_OPACITES = [1, 0.62, 0.38, 0.22];


/* ============================================================
   LE COMBAT A PLUSIEURS (MOTEUR SEUL, PAS ENCORE BRANCHE)
   Les reglages de js/combat3.js : jusqu'a 3 Echos contre jusqu'a
   3 adversaires, au tour par tour. Le combat 1 contre 1 de
   js/combat.js ne lit AUCUNE de ces valeurs : il garde les
   siennes (ADVERSAIRE_PV_PAR_ECHO, sa fuite en dur...).
   ============================================================ */

// Le nombre d'adversaires qu'un combat accepte (1 en arene normale,
// 2 dans une poche "profond", 3 dans une "critique" : c'est
// l'appelant qui decide).
var ADVERSAIRES_MAX = 3;

/* LE BOOST DES SAUVAGES

   Un adversaire sauvage recoit un multiplicateur de PV et d'ATQ
   selon le NOMBRE d'adversaires : seul, il doit tenir tete a toute
   une equipe ; a trois, ils se partagent le travail.

     adversaires   PV     ATQ
         1        x2.5   x2.2
         2        x1.6   x1.4
         3        x1.2   x1.1

   Pourquoi ces ATQ : seul contre 3 Echos, x2.2 est exactement l'ATQ
   du combat d'aujourd'hui (ADVERSAIRE_ATQ_PAR_ECHO), et x2.5 PV
   en est tout proche (x2.4) : une arene normale garde sa
   difficulte. Pour 2 et 3, l'ATQ garde le meme rapport qu'aujourd'hui
   avec les PV (environ 0.9 fois le multiplicateur de PV). La
   pression totale par tour (nombre x ATQ) monte donc avec la
   profondeur de la poche, 2.2 -> 2.8 -> 3.3, sans qu'un adversaire
   seul devienne ecrasant.

   MODULE PAR LA TAILLE DE TON EQUIPE. Les valeurs ci-dessus sont
   les valeurs PLEINES, contre 3 Echos. Avec moins d'Echos debout
   au debut du combat :

     boost effectif = 1 + (boost - 1) x (Echos debout / EQUIPE_MAX)

   Seul contre un sauvage seul : PV x1.5, ATQ x1.4 au lieu de x2.5
   et x2.2. Sans ce correctif, un debutant qui n'a qu'un Echo
   affronterait un adversaire deux fois et demie plus solide
   qu'aujourd'hui (ou il est a x1). Le boost est calcule une fois,
   a la creation du combat : un Echo mis KO en cours de route ne
   rend pas l'adversaire plus faible.

   Le niveau de l'adversaire ne change pas : seuls ses PV et son
   ATQ sont multiplies, jamais sa vitesse. Un adversaire marque
   sauvage: false (un futur Gardien) n'est pas booste. */
var BOOST_SAUVAGE = {
  1: { pv: 2.5, atq: 2.2 },
  2: { pv: 1.6, atq: 1.4 },
  3: { pv: 1.2, atq: 1.1 }
};

/* LA VITESSE

   La vitesse de base est dans js/especes.js (champ vit, de 2 a 9).
   Elle grandit de VITESSE_CROISSANCE par niveau, bien plus
   doucement que PV, ATQ et DEF (+26 % par niveau, statsAuNiveau).

   Pourquoi +6 % : deux especes voisines dans le classement sont a
   environ 2 points d'ecart (5 contre 7). Pour qu'une vit 5 depasse
   une vit 7, il lui faut 5 x (1 + 0.06 x n) > 7, soit plus de 6,7
   niveaux d'avance. A +26 %, un niveau et demi suffirait, et
   l'ordre des tours ne dirait plus rien de l'espece. A +6 %,
   l'espece decide, et seul un gros ecart de niveau la renverse. */
var VITESSE_CROISSANCE = 0.06;

/* LA FUITE du combat a plusieurs : meme formule que js/combat.js,
   ou ces deux nombres sont ecrits en dur (et y restent).
     chance = FUITE_BASE + (niveau moyen de ton equipe
                            - plus haut niveau des adversaires debout)
                           x FUITE_PAR_NIVEAU */
var FUITE_BASE       = 0.5;
var FUITE_PAR_NIVEAU = 0.07;

/* Le niveau auquel un Echo assimile entre dans la collection.
   ATTENTION : le combat 1 contre 1 l'ajoute aujourd'hui au niveau de
   base du lieu (donjon.niveau). Le moteur a plusieurs rend ce
   niveau dans son compte rendu ; c'est l'ecran qui l'appliquera. */
var ASSIMILATION_NIVEAU_ENTREE = 1;


/* ============================================================
   L'ECRAN DU COMBAT A PLUSIEURS (js/ecran3.js)
   ============================================================ */

/* L'INTERRUPTEUR. A false, le jeu se comporte exactement comme
   avant : "Approcher" ouvre le combat 1 contre 1 de js/combat.js.
   Le mode test peut l'allumer sans toucher a cette ligne (bouton
   "Combat a plusieurs" du panneau), pour le terrain d'essai. */
var COMBAT_MULTI_ACTIF = false;

/* Combien d'adversaires dans une arene ordinaire. 1 : c'est pour ce
   cas que BOOST_SAUVAGE est calibre (un sauvage seul face a toute
   l'equipe). POINT D'ACCROCHE : les poches d'Oubli passeront plus
   tard leur propre nombre (profond 2, critique 3). En mode test, le
   selecteur "Adversaires" du panneau decide pour le terrain d'essai. */
var COMBAT_MULTI_ADVERSAIRES_LIEU = 1;

/* Le rythme du journal du combat a plusieurs (js/ecran3.js), en
   millisecondes. Il ne passe plus par DELAI_JOURNAL, qui reste celui
   de l'ancien ecran (js/combat.js, 900 ms, non modifie).

   COMBAT3_DELAI_LIGNE_MS : entre deux lignes. 1600 ms, valeur choisie
   par Ethan au curseur sur iPhone le 5 decembre 2026 (au depart 900,
   puis 1200 propose). Une ligne de combat fait 6 a 10 mots (nom,
   aptitude, cible, degats, affinite), soit 1,5 a 2,5 s de lecture :
   1600 ms laisse lire la plupart des lignes sans toucher, et le
   toucher fait toujours passer a la suivante (voir DELAI_APPUI) pour
   qui lit plus vite.

   COMBAT3_DELAI_ADVERSE : la pause avant chaque action d'un
   adversaire. Elle s'ajoute au delai de la ligne : 1200 ms (au depart
   500) donnent 2,8 s entre la derniere ligne et le coup suivant, le
   temps de voir qui a joue avant que l'adversaire suivant ne bouge.
   Choisie avec le delai par ligne, le 5 decembre 2026.

   (Le curseur "Vitesse du texte" du mode test, qui a servi a les
   trouver, a ete retire une fois les valeurs choisies.) */
var COMBAT3_DELAI_LIGNE_MS  = 1600;
var COMBAT3_DELAI_ADVERSE   = 1200;


/* ============================================================
   LES BRECHES PERMANENTES (js/breches.js, js/brechesjeu.js)

   Une breche permanente est une arene ordinaire qui heberge, pour
   un mois, un cycle de 7 jours : 3 jours contre le boss A (de plus
   en plus fort), 3 jours contre le boss B, puis le boss final.
   Une victoire par jour au plus. Battre le boss final rend la
   breche "possedee". Les monstres de chaque saison sont dans
   js/saisons.js.

   Correspondance de vocabulaire : les "poches d'Oubli" de
   js/poche.js sont un AUTRE systeme (breches sporadiques a minuteur).
   ============================================================ */

/* L'INTERRUPTEUR. A false, le jeu se comporte exactement comme
   avant : aucun marqueur, aucun boss, aucune ecriture. Le mode test
   peut l'allumer sans toucher a cette ligne (bouton "Breches" du
   panneau). */
var BRECHES_PERMANENTES_ACTIF = false;

/* LE CYCLE. 3 crans pour le boss A, 3 pour le boss B, 1 pour le
   final : 3 + 3 + 1 = 7 jours. Les deux valeurs doivent rester
   liees (verifier/breches.js le controle). */
var BRECHES_CYCLE_JOURS    = 7;
var BRECHES_CRANS_PAR_BOSS = 3;

/* LA FORCE DU BOSS : ses PV et son ATQ sont multiplies par
     BRECHES_MULT_ROLE[role] x BRECHES_MULT_CRAN[cran du role]
   Le final n'a qu'un cran : il prend BRECHES_MULT_ROLE.final seul.
   Les 7 jours du cycle donnent donc :
     1.00  1.15  1.30 | 1.40  1.61  1.82 | 2.00
   La suite doit monter strictement (controle dans les tests).
   Le niveau du boss, lui, est celui de l'arene. VALEURS PRUDENTES,
   a equilibrer en jouant (voir BRECHES_COMPTE_RENDU.md). */
var BRECHES_MULT_CRAN = [1, 1.15, 1.3];
var BRECHES_MULT_ROLE = { a: 1, b: 1.4, final: 2 };

// Combien de breches commencees et pas encore possedees a la fois.
var BRECHES_ACTIVES_MAX = 3;

/* Une arene sur combien porte une breche, chaque mois. Le tirage
   est deterministe (l'id de l'arene et le mois) : tous les
   appareils voient les memes breches, qui changent de place a
   chaque saison. */
var BRECHES_UNE_ARENE_SUR = 4;

/* LA SAUVEGARDE. Une cle a part, jamais dans echos_joueur_v5 ni
   dans echos_poches_v1. Le mode test ecrit dans SA PROPRE cle :
   ses outils (jours simules, saison suivante, remise a zero) ne
   peuvent pas toucher la vraie partie.
   Le journal et les trophees gardent les plus recents au-dela de
   leur plafond : 1000 victoires, c'est presque trois ans a une
   victoire par jour. */
var CLE_BRECHES                  = "echos_breches_v1";
var CLE_BRECHES_TEST             = "echos_breches_test_v1";
var VERSION_BRECHES              = 1;
var BRECHES_JOURNAL_MAX          = 1000;
var BRECHES_TROPHEES_MAX         = 1000;
var BRECHES_SAISONS_PASSEES_MAX  = 120;

/* LE FUTUR CLASSEMENT. Le bilan d'une saison (bilanClassement) a
   un numero de format, pour que le serveur sache le lire. Il n'y a
   qu'un joueur par appareil : joueur_id est local pour l'instant,
   comme dans les depots des poches d'Oubli. */
var BRECHES_FORMAT_CLASSEMENT = 1;
var BRECHES_JOUEUR_ID         = "local";

/* LE MODE TEST (js/modetest.js) : on ne peut pas attendre 7 vrais
   jours. Les jours simules s'ajoutent au jour reel, en mode test
   seulement, et sont gardes sous leur propre cle pour survivre a un
   rechargement de la page. Le terrain d'essai peut devenir l'une de
   BRECHES_TERRAINS_ESSAI breches distinctes : quatre, pour pouvoir
   buter sur le plafond de trois. */
var CLE_BRECHES_TEST_JOURS  = "echos_breches_test_jours";
var BRECHES_TERRAINS_ESSAI  = 4;

/* LE JOURNAL (js/journal.js), en lecture seule. L'historique des
   victoires montre les JOURNAL_HISTORIQUE_AFFICHE plus recentes ;
   les autres sont comptees en une ligne (elles restent sauvees,
   jusqu'a BRECHES_JOURNAL_MAX). */
var JOURNAL_HISTORIQUE_AFFICHE = 100;


/* ============================================================
   LE TRACE DES SORTS (js/trace.js) : BANC D'ESSAI SEULEMENT

   Reconnaitre un signe trace au doigt. Rien n'est branche dans le
   jeu : seul le banc de trace du mode test s'en sert, pour mesurer
   la sensation et la fiabilite sur le telephone.
   ============================================================ */

/* La reconnaissance (famille "$P", voir js/trace.js).
   TRACE_POINTS         points apres reechantillonnage
   TRACE_EPSILON        0 a 1 : plus bas = plus de points de depart
                        essayes (plus juste, plus lent)
   TRACE_POINTS_MIN     points bruts minimum, sinon "trop_court"
   TRACE_TAILLE_MIN     pixels : le plus grand cote du trace, sinon
                        "trop_court" (un tapotement n'est pas un signe)
   TRACE_SEUIL_RECONNU  sous ce score, le meilleur glyphe n'est pas
                        "reconnu" (le score reste affiche). Un
                        gribouillis au hasard plafonne vers 0.25. */
var TRACE_POINTS        = 32;
var TRACE_EPSILON       = 0.5;
var TRACE_POINTS_MIN    = 6;
var TRACE_TAILLE_MIN    = 40;
var TRACE_SEUIL_RECONNU = 0.35;

/* Le banc. Un trace est termine quand le doigt reste leve
   TRACE_FIN_DELAI_MS millisecondes : la croix se fait en deux traits.
   Le curseur du banc le regle entre TRACE_FIN_DELAI_MIN et
   TRACE_FIN_DELAI_MAX, par pas de TRACE_FIN_DELAI_PAS (en memoire
   seulement : au rechargement, on repart de TRACE_FIN_DELAI_MS).
   L'historique (en memoire seulement, jamais sauve) garde les
   TRACE_HISTORIQUE_MAX derniers traces. Les statistiques par glyphe
   vise gardent les TRACE_STATS_MAX derniers essais vises. */
var TRACE_FIN_DELAI_MS    = 700;
var TRACE_FIN_DELAI_MIN   = 300;
var TRACE_FIN_DELAI_MAX   = 1200;
var TRACE_FIN_DELAI_PAS   = 50;
var TRACE_HISTORIQUE_MAX  = 20;
var TRACE_STATS_MAX       = 1000;
var TRACE_EPAISSEUR       = 6;      // pixels CSS du trait dessine

/* LA BIBLIOTHEQUE DES GLYPHES.
     id         identifiant stable
     cleNom     le nom affiche, via txt() (js/langues.js)
     tolerance  la distance qui donne un score de 0 : score =
                1 - distance / tolerance. Plus haute = plus indulgente.
                Calibrees sur des traces de synthese (BANC A FAIRE SUR
                IPHONE) : entre un trace tremblant et un gribouillis.
     ordre      true : le trace doit aussi suivre le chemin du modele
                (la spirale : vue comme un nuage, elle ressemble trop
                a un gribouillis). D'ou sa tolerance bien plus haute :
                ce n'est pas la meme distance.
     miroir     true : le reflet gauche-droite est accepte (une
                spirale tourne dans les deux sens)
     deblocage  PREVU, PAS BRANCHE : la condition pour l'apprendre en
                jeu. null = connu d'office. Rien ne le lit encore.
     traits     les points modeles, [x, y] de 0 a 100, y vers le bas ;
                un tableau par trait (la croix en a deux). */
var GLYPHES = [
  { id: "cercle", cleNom: "trace.glyphe.cercle", tolerance: 0.15, ordre: false, miroir: false, deblocage: null,
    traits: [[[50, 0], [69, 4], [85, 15], [96, 31], [100, 50], [96, 69], [85, 85], [69, 96], [50, 100],
              [31, 96], [15, 85], [4, 69], [0, 50], [4, 31], [15, 15], [31, 4], [50, 0]]] },
  { id: "triangle", cleNom: "trace.glyphe.triangle", tolerance: 0.14, ordre: false, miroir: false, deblocage: null,
    traits: [[[50, 0], [100, 87], [0, 87], [50, 0]]] },
  { id: "eclair", cleNom: "trace.glyphe.eclair", tolerance: 0.14, ordre: false, miroir: false, deblocage: null,
    traits: [[[65, 0], [25, 50], [75, 50], [35, 100]]] },
  { id: "spirale", cleNom: "trace.glyphe.spirale", tolerance: 0.35, ordre: true, miroir: true, deblocage: null,
    traits: [[[54, 50], [55, 53], [54, 57], [50, 60], [44, 60], [38, 57], [35, 50], [35, 41], [40, 33],
              [50, 29], [62, 30], [72, 37], [77, 50], [75, 64], [65, 77], [50, 83], [33, 80], [18, 68],
              [12, 50], [15, 30], [29, 13], [50, 6], [73, 10], [92, 26], [100, 50]]] },
  { id: "croix", cleNom: "trace.glyphe.croix", tolerance: 0.14, ordre: false, miroir: false, deblocage: null,
    traits: [[[50, 0], [50, 100]], [[0, 50], [100, 50]]] },
  { id: "vague", cleNom: "trace.glyphe.vague", tolerance: 0.16, ordre: false, miroir: false, deblocage: null,
    traits: [[[0, 50], [6, 34], [13, 28], [19, 34], [25, 50], [31, 66], [38, 72], [44, 66], [50, 50],
              [56, 34], [63, 28], [69, 34], [75, 50], [81, 66], [88, 72], [94, 66], [100, 50]]] }
];


/* ============================================================
   LE RENDU 3D (EN PREPARATION)
   Le combat affiche aujourd'hui des images 2D. Cette section
   prepare la RECEPTION des modeles 3D : ou ils se trouvent, a
   quelle echelle, quels clips d'animation ils doivent contenir.
   Le combat ne s'en sert PAS encore (voir l'en-tete de
   js/rendu3d.js pour le futur point d'accroche).

   Three.js (r147, version classique, licence MIT) est copie dans
   lib/three/. Il n'est JAMAIS charge au demarrage : js/rendu3d.js
   l'ajoute a la page la premiere fois qu'on demande de la 3D.
   Environ 175 Ko telecharges (compresses), une seule fois.

   La convention des fichiers est decrite dans assets/LISEZMOI.md.
   ============================================================ */

var DOSSIER_LIB_3D  = "lib/three/";
var FICHIERS_LIB_3D = ["three.min.js", "GLTFLoader.js"];   // dans cet ordre

/* La resolution INTERNE du rendu, en pixels. L'image est ensuite
   agrandie a la taille de l'ecran sans lissage (image-rendering:
   pixelated) : c'est ce qui donne l'aspect DS / PS1. Monter ces
   valeurs adoucit l'image et coute plus cher au telephone. */
var RENDU3D_LARGEUR = 320;
var RENDU3D_HAUTEUR = 240;

/* Les clips d'animation qu'un monstre doit contenir, sous ces
   noms exacts. Un clip manquant ne casse rien : jouerClip()
   repond false et le modele garde sa pose. */
var CLIPS_3D = ["idle", "attaque", "degat", "ko", "victoire"];

/* LE BUDGET D'UN FICHIER 3D

   Pense pour GitHub Pages (aucun serveur, rien ne se recompresse
   a la volee pour les .glb) et pour la 5G dehors, en marchant.
   Un combat 3 contre 3 = 6 monstres + 1 decor a l'ecran :
     triangles : 6 x 800 + 3000 = 7 800, l'ordre de grandeur d'une
                 scene PS1 / DS, tres confortable pour un iPhone ;
     poids     : 6 x 300 + 500 = 2,3 Mo au pire, une seule fois
                 (le navigateur garde ensuite les fichiers).

   monstre  : 800 triangles max, textures 128 x 128 max, 300 Ko max
   decor    : 3000 triangles max, textures 256 x 256 max, 500 Ko max
   attaque  : fichier .json de 10 Ko max

   Des textures plus grandes ne se verraient pas : l'image entiere
   ne fait que RENDU3D_LARGEUR x RENDU3D_HAUTEUR pixels. */
var BUDGET_3D = {
  monstre: { triangles: 800,  texture_px: 128, ko: 300 },
  decor:   { triangles: 3000, texture_px: 256, ko: 500 },
  attaque: { ko: 10 }
};

/* LE MANIFESTE DES MONSTRES

   Une ligne par espece de js/especes.js, ni plus ni moins (le
   verificateur le controle).
     modele : chemin du .glb, ou null tant que le fichier n'existe
              pas. null = visuel 2D actuel, sans rien telecharger.
              Le jour ou tu ajoutes assets/monstres/komainu.glb,
              remplace null par "assets/monstres/komainu.glb".
     echelle: multiplie la taille du modele (1 = taille du fichier).
     clips  : vide en general. Seulement si ton fichier nomme un clip
              autrement, par exemple { attaque: "Morsure" }. */
var MONSTRES_3D = {
  komainu:      { modele: null, echelle: 1, clips: {} },
  chiguo:       { modele: null, echelle: 1, clips: {} },
  sunwukong:    { modele: null, echelle: 1, clips: {} },
  palantir:     { modele: null, echelle: 1, clips: {} },
  mechadrill:   { modele: null, echelle: 1, clips: {} },
  teketeke:     { modele: null, echelle: 1, clips: {} },
  zhanxiyuan:   { modele: null, echelle: 1, clips: {} },
  baku:         { modele: null, echelle: 1, clips: {} },
  eiffel:       { modele: null, echelle: 1, clips: {} },
  tortuedragon: { modele: null, echelle: 1, clips: {} },
  hephaistos:   { modele: null, echelle: 1, clips: {} },
  vinci:        { modele: null, echelle: 1, clips: {} },
  hinezumi:     { modele: null, echelle: 1, clips: {} },
  penghou:      { modele: null, echelle: 1, clips: {} },
  peng:         { modele: null, echelle: 1, clips: {} },
  jinchan:      { modele: null, echelle: 1, clips: {} }
};

/* LES DECORS DE COMBAT, par type de lieu (les cles de js/lieux.js :
   les musees tombent dans "monument"). modele = un .glb, image =
   une image de fond ; null = le fond actuel du combat.

   image est le fond plat de l'ecran a plusieurs (js/fonds.js) :
   320 x 240 (4:3), au plus FOND_POIDS_MAX_KO Ko, centre et bas peu
   charges. Premiere version generee par outils/fonds.js ; pour
   mettre ton dessin, remplace le fichier (meme nom) ou change le
   chemin ici (un .png marche aussi). null = pas de fond. */
var DECORS_3D = {
  parc:     { modele: null, image: "assets/decors/parc.svg" },
  temple:   { modele: null, image: "assets/decors/temple.svg" },
  monument: { modele: null, image: "assets/decors/monument.svg" },
  metro:    { modele: null, image: "assets/decors/metro.svg" }
};

/* LES FONDS DE COMBAT : TAILLE ET POIDS

   FOND_LARGEUR x FOND_HAUTEUR : la resolution des fichiers, agrandie
   sans lissage (image-rendering: pixelated).
   FOND_POIDS_MAX_KO : le poids maximal d'un fichier (le verificateur
   le controle).
   FOND_HAUTEUR_POURCENT : la part haute de l'ecran couverte par le
   fond (nom du lieu, adversaires, ordre, equipe). Le journal et les
   commandes, en dessous, restent sur le fond sombre de toujours. */
var FOND_LARGEUR          = 320;
var FOND_HAUTEUR          = 240;
var FOND_POIDS_MAX_KO     = 40;
var FOND_HAUTEUR_POURCENT = 62;

/* LES PALETTES D'OUBLI

   Un seul fichier par lieu, en couleurs vives. Plus l'Oubli est
   fort, plus le fond est froid et terne, par un filtre CSS :
     saturation  1 = couleurs du fichier, 0 = gris
     teinte      rotation de teinte, en degres (vers le bleu)
     luminosite  1 = inchangee
     brouillard  opacite (0 a 1) d'un voile bleu-gris pose dessus,
                 de la couleur FOND_BROUILLARD_COULEUR

   Les etats, du plus vif au plus efface :
     restaure  l'Oubli est vaincu ici : couleurs vives
     leger     les trois niveaux de poche de POCHES_NIVEAUX et
     profond   GATE_BREAK (memes noms)
     critique

   QUEL ETAT POUR QUEL COMBAT (Fonds.niveauOubli, js/fonds.js) : un
   lieu n'a pas de niveau d'Oubli a lui. On prend celui du gate break
   (la plus forte poche cassee a portee, retrouvee par son malus dans
   GATE_BREAK) ; sans gate break, FOND_OUBLI_DEFAUT. "leger" : un
   lieu ordinaire n'a pas vaincu l'Oubli, mais il n'est pas pris non
   plus (question de design, voir FONDS_COMPTE_RENDU.md). */
var FONDS_OUBLI_ORDRE = ["restaure", "leger", "profond", "critique"];
var FONDS_OUBLI = {
  restaure: { saturation: 1.1,  teinte: 0,  luminosite: 1.05, brouillard: 0 },
  leger:    { saturation: 0.75, teinte: 8,  luminosite: 0.95, brouillard: 0.12 },
  profond:  { saturation: 0.45, teinte: 18, luminosite: 0.85, brouillard: 0.25 },
  critique: { saturation: 0.15, teinte: 30, luminosite: 0.75, brouillard: 0.4 }
};
var FOND_OUBLI_DEFAUT       = "leger";
var FOND_BROUILLARD_COULEUR = "#8fa3b8";

/* LES CINEMATIQUES D'ATTAQUE : LE FORMAT

   Une cinematique est une DESCRIPTION en donnees, rangee dans
   assets/attaques/<id>.json. Aucune n'est encore jouee par le jeu.
   assets/attaques/test.json sert d'exemple.

   {
     "id": "test",                      meme nom que le fichier
     "attaquant": { "clip": "attaque" },  un nom de CLIPS_3D
     "duree": 1.6,                      en secondes, > 0
     "camera": [                        au moins un point, t croissant
       { "t": 0, "position": [x, y, z], "cible": [x, y, z] },
       ...                              t entre 0 et duree
     ],
     "effet": {
       "type": "flash",                 un nom de EFFETS_3D
       "debut": 0.25, "duree": 0.3,     en secondes, dans la cinematique
       "couleur": "#d4a02a"             #rrggbb
     }
   }

   validerCinematique3D() (js/rendu3d.js) applique ces regles. */
var EFFETS_3D = ["aucun", "flash", "onde", "particules"];

/* Les fichiers du banc 3D (mode test seulement). Le cube porte les
   cinq clips de CLIPS_3D ; le decor est un sol et quatre piliers. */
var MODELE_3D_TEST = { modele: "assets/monstres/test.glb", echelle: 1, clips: {} };
var DECOR_3D_TEST  = "assets/decors/test.glb";

/* L'espece montree par le bouton "Espece sans modele" du banc :
   elle doit avoir modele: null ET une image 2D, pour que le repli
   se voie au premier coup d'oeil. */
var ESPECE_3D_REPLI_TEST = "komainu";


/* ============================================================
   OUTILS COMMUNS
   Trois raccourcis dont tous les fichiers se servent.
   ============================================================ */

function distanceMetres(lat1, lon1, lat2, lon2) {
  var R = 6371000, p = Math.PI / 180;
  var dLat = (lat2 - lat1) * p, dLon = (lon2 - lon1) * p;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * p) * Math.cos(lat2 * p) *
          Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function elem(id) { return document.getElementById(id); }
function etat(m) { elem("etat").textContent = m; }
