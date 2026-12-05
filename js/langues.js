/* ============================================================
   LES LANGUES
   Tout le texte que le joueur lit passe par ici.

   Le principe tient en une phrase : le code ne contient jamais
   de phrase, il contient des CLES. La phrase, elle, vit dans la
   table TEXTES ci-dessous, une fois par langue.

   Ce fichier est charge juste apres js/config.js et avant tous
   les autres : n'importe quel fichier du jeu peut appeler txt()
   des son chargement.

   Il expose quatre choses, en global comme js/joueur.js :
     TEXTES                    la table, lue par verifier.js
     txt(cle, remplacements)   la phrase, dans la langue courante
     langueCourante()          "fr" ou "en"
     definirLangue(c)          change la langue et l'enregistre

   Elle s'appelle txt() et non t(), qui serait plus court.
   Trois fichiers declarent deja une variable locale nommee t :
   js/intro.js (echapper), js/lieux.js et js/combat.js. Une
   fonction globale t() y serait MASQUEE, silencieusement : le
   jour ou l'on voudrait traduire une ligne de combat.js, l'appel
   tomberait sur un entier et non sur cette fonction. Une lettre
   de plus coute moins cher qu'un bug invisible.
   ============================================================ */


/* ------------------------------------------------------------
   1. LA TABLE

   Les cles sont PLATES et lisibles : "intro.eveil.pasDormi",
   pas un objet imbrique. Une cle plate se cherche d'un coup au
   grep, se compare d'un coup entre deux langues, et ne peut pas
   se casser sur un niveau d'imbrication oublie.

   Deux marqueurs traversent la table sans etre touches ici :

     {nom}, {voie}   remplaces plus tard, par le fichier appelant
     [m|f|n]         accord de genre

   Le second demande une attention particuliere. En francais il
   porte un accord d'adjectif ("seul[|e|·e]" donne seul / seule /
   seul·e). En anglais il n'y a pas d'accord : la meme fente
   sert aux PRONOMS (he / she / they). La syntaxe ne change pas,
   sa resolution non plus -- c'est toujours Intro.formater qui
   s'en charge, APRES txt(), jamais avant.

   ---- CE QUI MANQUE EN ANGLAIS ----
   Une cle absente de "en" n'est pas un bug : txt() retombe sur le
   francais. C'est voulu. Le recit et les repliques d'Ico ne sont
   pas encore traduits parce que les traduire demande une
   decision d'ecriture, pas une traduction. La liste des cles a
   rediger est dans le message qui accompagne ce fichier.

   LES BOUTONS DU COMBAT A PLUSIEURS (cles "c3.cmd.*") restent en
   francais dans les deux langues, comme ceux du combat 1 contre 1 :
   ils n'existent QUE dans "fr", et txt() y retombe en anglais. Ils
   passent deja par txt() : le jour ou on les traduit, il suffit
   d'ajouter les cles "c3.cmd.*" dans "en" (et de faire suivre les
   mots Approcher / Assimiler de l'aide anglaise). Toutes les autres
   cles "c3.*" (le journal) existent dans les deux langues.
   ------------------------------------------------------------ */

var TEXTES = {

  fr: {

    /* --- L'ecran de choix de la langue --- */
    /* Ces deux-la sont identiques dans les deux tables : chaque
       langue s'annonce toujours dans sa propre langue. */
    "intro.langue.fr": "Français",
    "intro.langue.en": "English",

    /* --- Scene 1 : le reveil --- */
    "intro.eveil.pasDormi":              "Tu ne dormais pas.",
    "intro.eveil.pasReveille":           "Tu n'étais pas réveillé[|e|·e] non plus.",
    "intro.eveil.simplementLa":          "Tu étais simplement là, sans savoir depuis combien de temps.",
    "intro.eveil.nomRevenu":             "Puis le nom du lieu t'est revenu.",
    "intro.eveil.chercheNom":            "Puis tu as cherché le nom du lieu.",
    "intro.eveil.pasVenu":               "Il n'est pas venu.",
    "intro.eveil.tuLeConnaissais":       "Tu le connaissais. Tu es sûr[|e|·e] de l'avoir connu.",
    "intro.eveil.quelqueChoseManquait":  "Mais quelque chose manquait autour. Quelque chose qui aurait dû être là et qui ne l'était plus.",

    /* --- Scene 2 : Ico --- */
    "intro.apparition.quelquun":         "Il y avait quelqu'un.",
    "intro.ico.ah":                      "Ah.",
    "intro.ico.entenduAussi":            "Tu l'as entendu, toi aussi.",
    "intro.ico.neCherchePas":            "Ne cherche pas d'où ça venait. Ça ne vient de nulle part. Ça reste, c'est tout.",
    "intro.ico.appelleEcho":             "Les gens appellent ça un écho. Faute de mieux.",
    "intro.ico.lieuApprend":             "Un lieu apprend des choses. Pendant des siècles, parfois. Et puis on cesse de venir, on cesse de raconter, et ce qu'il savait commence à s'effacer.",
    "intro.ico.dernierMorceau":          "Ce que tu entends, c'est ce qui reste. Le dernier morceau.",
    "intro.ico.neSeRallumePas":          "Quand il s'éteint, il ne se rallume pas.",

    /* --- Scene 3 : le nom --- */
    "intro.nom.tuPeuxEntendre":          "Tu peux encore les entendre. C'est rare.",
    "intro.nom.aQuiJeParle":             "Alors autant que je sache à qui je parle.",
    "intro.nom.echo":                    "{nom}.",
    "intro.nom.jeLeRetiendrai":          "Bien. Je le retiendrai plus longtemps que la plupart.",

    /* --- Scene 4 : le genre --- */
    "intro.genre.noterQuelquePart":      "Il faudra bien que je le note quelque part.",
    "intro.genre.masculin":              "Il est venu.",
    "intro.genre.feminin":               "Elle est venue.",
    "intro.genre.neutre":                "Quelqu'un est venu.",
    "intro.genre.cestNote":              "C'est noté.",

    /* --- Scene 5 : les trois questions --- */
    "intro.voies.troisQuestions":        "Trois questions. Réponds vite, ne réfléchis pas.",

    "intro.voies.q1":                    "Un lieu que tu aimais va disparaître demain. Tu as une nuit.",
    "intro.voies.q1.archiviste":         "J'écris tout ce que j'en sais.",
    "intro.voies.q1.arpenteur":          "J'y retourne une dernière fois.",
    "intro.voies.q1.gardien":            "Je préviens les gens.",

    "intro.voies.q2":                    "Tu trouves un carnet. L'écriture est illisible, mais elle parle d'un endroit que personne ne connaît.",
    "intro.voies.q2.archiviste":         "Je le recopie avant qu'il ne s'abîme.",
    "intro.voies.q2.arpenteur":          "Je pars le chercher.",
    "intro.voies.q2.gardien":            "Je le mets à l'abri.",

    "intro.voies.q3":                    "Dernière. Un écho s'éteint devant toi. Tu ne peux pas l'arrêter.",
    "intro.voies.q3.archiviste":         "Je retiens tout ce que j'entends.",
    "intro.voies.q3.arpenteur":          "Je vais voir d'où il venait.",
    "intro.voies.q3.gardien":            "Je reste jusqu'à la fin.",

    "intro.voies.voila":                 "Voilà.",
    "intro.voies.resultat":              "Tu es un[|e|·e] {voie}. Ça se voyait déjà, mais maintenant c'est dit.",

    /* --- Scene 6 : le premier Echo --- */
    "intro.echo.pasSeul":                "Tu n'iras pas seul[|e|·e].",
    "intro.echo.traineIci":              "Celui-là traîne ici depuis longtemps. Il a survécu à trois temples et à deux villes. Ne te fie pas à son allure.",
    "intro.echo.tEcoutera":              "Il t'écoutera. Pas toujours, mais souvent.",
    "intro.echo.leResteDehors":          "Le reste, tu l'apprendras dehors.",
    "intro.echo.vaVersLieux":            "Va vers les lieux. Écoute ce qu'ils ont encore à dire.",
    "intro.echo.adieu":                  "Et {nom} — ce que tu n'assimiles pas, personne ne le fera après toi.",

    /* --- La carte de l'Echo de depart --- */
    "intro.echoDepart.niveau":           "niveau {niveau}",

    /* --- L'aide (le bouton "?", js/aide.js) ---
       Les lignes affichees sont celles de AIDE_LIGNES (js/config.js). */
    "aide.titre":  "Comment jouer",
    "aide.l1":     "Marche jusqu'à un lieu de la carte, puis touche Approcher pour rencontrer son Écho.",
    "aide.l2":     "En combat, affaiblis l'Écho puis touche Assimiler : il rejoint ton Grimoire. Trois Échos t'accompagnent au maximum.",
    "aide.l3":     "Les lieux s'effacent de la mémoire. Chaque Écho que tu assimiles en ramène un souvenir.",
    "aide.l4":     "Un fragment appartient à une seule espèce : il sert à la faire grandir, et à rien d'autre.",
    "aide.fermer": "Fermer",

    /* --- Le combat a plusieurs (js/ecran3.js) --- */

    // Les boutons : francais seulement, voir l'en-tete.
    "c3.cmd.attaquer":        "Attaquer",
    "c3.cmd.aptitude":        "Aptitude",
    "c3.cmd.assimiler":       "Assimiler",
    "c3.cmd.assimilerChance": "Assimiler {chance} %",
    "c3.cmd.sourd":           "Il ne t'écoutera pas.",
    "c3.cmd.defendre":        "Défendre",
    "c3.cmd.fuir":            "Fuir",
    "c3.cmd.annuler":         "Annuler",
    "c3.cmd.retour":          "Retour",
    "c3.cmd.sortir":          "Revenir à la carte",

    // Les cartes, l'ordre des tours, le ciblage, les aptitudes
    "c3.niveau":              "niv. {n}",
    "c3.ko":                  "KO",
    "c3.assimile":            "Assimilé",
    "c3.tour":                "Tour {n}",
    "c3.consigne":            "Choisis une cible.",
    "c3.apt.titre":           "Aptitudes de {nom}",
    "c3.apt.aucune":          "Aucune aptitude connue",
    "c3.apt.tours.un":        "{n} tour",
    "c3.apt.tours.plusieurs": "{n} tours",

    // Le journal : une phrase par evenement du moteur
    "c3.apparition.un":        "<b>{nom}</b>, {titre}, se manifeste.",
    "c3.apparition.plusieurs": "{nombre} échos se manifestent : <b>{nom}</b>, {titre}.",
    "c3.preemptif.un":         "Tu l'as surpris : il perd son premier tour.",
    "c3.preemptif.plusieurs":  "Tu les as surpris : ils perdent leur premier tour.",
    "c3.gateBreak":            "L'Oubli déborde sur ce lieu : ils gagnent {malus} niveau(x).",
    "c3.attaque":              "{acteur} frappe {cible} : {degats} dégâts.",
    "c3.apt.degats":           "{acteur} emploie <b>{apt}</b> sur {cible} : {degats} dégâts.",
    "c3.apt.soin":             "{acteur} emploie <b>{apt}</b> : +{soin} PV.",
    "c3.apt.garde":            "{acteur} emploie <b>{apt}</b> : il encaisse beaucoup moins.",
    "c3.apt.sceau":            "{acteur} emploie <b>{apt}</b> : {cible} frappe moins fort.",
    "c3.apt.appel":            "{acteur} emploie <b>{apt}</b> : les échos d'en face tendent l'oreille.",
    "c3.affinite.renforce":    "Coup renforcé.",
    "c3.affinite.attenue":     "Coup atténué.",
    "c3.ko.echo":              "{cible} est épuisé.",
    "c3.ko.adverse":           "{cible} cède.",
    "c3.assim.reussie":        "Le savoir de <b>{cible}</b> se laisse enfin saisir.",
    "c3.assim.ratee":          "Assimilation ratée. {cible} t'ignore.",
    "c3.defense":              "{acteur} se met en garde.",
    "c3.fuite.ratee":          "On te barre le passage !",
    "c3.fuite.reussie":        "Tu rappelles tes échos et t'éloignes.",
    "c3.lieuGarde":            "Le lieu garde le sien.",
    "c3.repos":                "{acteur} reprend son souffle.",
    "c3.finTour":              "— Tour {n} —",

    // La fin du combat
    "c3.victoire":             "Les échos du lieu se retirent.",
    "c3.defaite":              "Tes échos sont épuisés. Tu recules.",
    "c3.assim.nouveau":        "<b>{nom}</b> est assimilé au niveau {niveau}. Son savoir rejoint ton grimoire.",
    "c3.assim.renforce":       "Le savoir de <b>{nom}</b> niveau {niveau} supplante celui que tu détenais.",
    "c3.assim.connu":          "<b>{nom}</b> se livre, mais tu en savais déjà davantage.",
    "c3.gourde":               "Ta gourde se vide : {fragments} de <b>{nom}</b> lui reviennent.",
    "c3.butin":                "Tu ramasses {fragments} de <b>{nom}</b>.",
    "c3.butin.echo.un":        "Il rejoint ton Écho.",
    "c3.butin.echo.plusieurs": "Ils rejoignent ton Écho.",
    "c3.butin.gourde.un":      "Il attend dans ta gourde ({total}/{capacite}).",
    "c3.butin.gourde.plusieurs": "Ils attendent dans ta gourde ({total}/{capacite}).",
    "c3.butin.perdu.un":       "Ta gourde est pleine : {fragments} se perd.",
    "c3.butin.perdu.plusieurs": "Ta gourde est pleine : {fragments} se perdent.",
    "c3.xp":                   "+{gain} points d'écho.",
    "c3.xp.fortune":           "+{gain} points d'écho (Fortune).",
    "c3.montee":               "{nom} atteint le niveau {niveau} !",
    "c3.fragment.mince.un":           "fragment mince",
    "c3.fragment.mince.plusieurs":    "fragments minces",
    "c3.fragment.grand.un":           "grand fragment",
    "c3.fragment.grand.plusieurs":    "grands fragments",
    "c3.fragment.complet.un":         "fragment complet",
    "c3.fragment.complet.plusieurs":  "fragments complets",
    "c3.et":                   " et ",

    /* --- Les breches permanentes (js/brechesjeu.js) ---
       Textes PRUDENTS, en attente de validation (voir
       BRECHES_COMPTE_RENDU.md, questions de design). */
    "breche.nomLieu":             "Brèche — {nom}",
    "breche.hud.boss":            "Brèche · jour {jour}/{cycle} · force ×{force}",
    "breche.hud.eteinte":         "La brèche d'ici s'est refermée. Elle revient demain.",
    "breche.hud.possedee":        "La brèche d'ici est à toi.",
    "breche.hud.plafond":         "Une brèche dort ici, mais {max} brèches sont déjà ouvertes.",
    "breche.pop.ouverte":         "Brèche ouverte · jour {jour}/{cycle}",
    "breche.pop.eteinte":         "Brèche refermée jusqu'à demain",
    "breche.pop.possedee":        "Brèche possédée",
    "breche.pop.plafond":         "Brèche hors d'atteinte",
    "breche.combat.annonce":      "Une brèche s'ouvre : jour {jour} sur {cycle}, force ×{force}.",
    "breche.combat.final":        "Septième jour. Le gardien de la brèche se dresse : force ×{force}.",
    "breche.victoire.jour":       "La brèche se referme. Elle reviendra demain, plus forte.",
    "breche.victoire.possession": "La brèche est à toi. Elle ne s'ouvrira plus ce mois-ci.",
    "breche.trophee":             "Un trophée rejoint ta collection.",

    /* --- Le journal des breches (js/journal.js), lecture seule --- */
    "journal.bouton":             "Journal",
    "journal.titre":              "Journal des brèches",
    "journal.fermer":             "Fermer",
    "journal.possedees":          "Brèches possédées ce mois-ci : {n}",
    "journal.actives":            "Brèches en cours",
    "journal.historique":         "Victoires",
    "journal.trophees":           "Trophées",
    "journal.cran":               "Jour {jour}/{cycle} · cran {cran}/{crans}",
    "journal.cranFinal":          "Jour {jour}/{cycle} · gardien final",
    "journal.force":              "force ×{force}",
    "journal.refermee":           "refermée jusqu'à demain",
    "journal.aucuneActive":       "Aucune brèche en cours.",
    "journal.aucuneVictoire":     "Aucune victoire pour l'instant.",
    "journal.plusAnciennes":      "… et {n} victoire(s) plus ancienne(s).",
    "journal.tropheesCompte":     "Victoires : {v} · possessions : {p} · saisons : {s}",
    "journal.tropheeSaison":      "Saison de {mois}",
    "journal.tropheePossession":  "Brèche possédée · {lieu}",
    "journal.vide":               "Aucune brèche conquise pour l'instant",
    "journal.videAide":           "Certaines arènes cachent une brèche. Bats son gardien {cycle} jours de suite pour la faire tienne.",
    "journal.lieuInconnu":        "Lieu inconnu",
    "journal.lieuEssai":          "Brèche d'essai {n}",
    "journal.moisAnnee":          "{mois} {annee}",
    "journal.date":               "{j} {mois} {a}",
    "journal.mois.01": "janvier",  "journal.mois.02": "février",  "journal.mois.03": "mars",
    "journal.mois.04": "avril",    "journal.mois.05": "mai",      "journal.mois.06": "juin",
    "journal.mois.07": "juillet",  "journal.mois.08": "août",     "journal.mois.09": "septembre",
    "journal.mois.10": "octobre",  "journal.mois.11": "novembre", "journal.mois.12": "décembre",

    /* --- Le trace des sorts (js/trace.js, banc du mode test) --- */
    "trace.glyphe.cercle":   "Cercle",
    "trace.glyphe.triangle": "Triangle",
    "trace.glyphe.eclair":   "Éclair",
    "trace.glyphe.spirale":  "Spirale",
    "trace.glyphe.croix":    "Croix",
    "trace.glyphe.vague":    "Vague",
    "trace.titre":           "Banc de tracé",
    "trace.consigne":        "Trace un signe dans le cadre. Lève le doigt : le résultat arrive.",
    "trace.effacer":         "Effacer",
    "trace.fermer":          "Fermer",
    "trace.reconnu":         "{nom} · {score} %",
    "trace.inconnu":         "Signe non reconnu · meilleur : {nom} {score} %",
    "trace.tropCourt":       "Tracé trop court : dessine plus grand.",
    "trace.historique":      "{nombre} derniers tracés · {inconnus} non reconnu(s)",
    "trace.moyenne":         "{nom} : {nombre} × · moyenne {score} %",
    "trace.vise":            "Glyphe visé",
    "trace.viseLibre":       "Libre (sans stats)",
    "trace.delai":           "Fin du tracé : {ms} ms",
    "fonds.bouton":          "Fonds de combat",
    "fonds.titre":           "Fonds de combat",
    "fonds.fond":            "Fond",
    "fonds.oubli":           "Niveau d'Oubli : {niveau}",
    "fonds.choix.auto":      "Lieu (auto)",
    "fonds.choix.aucun":     "Aucun",
    "fonds.type.parc":       "Parc",
    "fonds.type.temple":     "Temple",
    "fonds.type.monument":   "Monument",
    "fonds.type.metro":      "Métro",
    "fonds.niveau.restaure": "Restauré",
    "fonds.niveau.leger":    "Léger",
    "fonds.niveau.profond":  "Profond",
    "fonds.niveau.critique": "Critique",
    "fonds.absent":          "Pas de fond : le combat s'affiche comme avant.",
    "fonds.echec":           "Image introuvable : le combat s'affiche comme avant.",
    "fonds.note":            "Ces réglages valent aussi pour le terrain d'essai (combat à plusieurs).",
    "fonds.fermer":          "Fermer",
    "fonds.exemple.nom":     "Écho d'essai",
    "fonds.exemple.info":    "Niv. 5 · 30/30",
    "fonds.exemple.ligne":   "Un écho se manifeste. Ce texte doit rester lisible.",
    "trace.valider":         "Valider",
    "trace.resume":          "Résumé",
    "trace.resumeTitre":     "Résumé · {nombre} essai(s) visé(s)",
    "trace.resumeVide":      "Aucun essai visé pour l'instant. Choisis un glyphe visé, puis trace.",
    "trace.colVise":         "Visé",
    "trace.colEssais":       "Essais",
    "trace.colTaux":         "Réussite",
    "trace.colMoyenne":      "Moy.",
    "trace.colMin":          "Min",
    "trace.confusion":       "Confusions : visé en ligne, reconnu en colonne",
    "trace.reinitStats":     "Réinitialiser les stats",
    "trace.retour":          "Retour"
  },


  en: {

    /* Chaque langue s'annonce dans sa propre langue : ces deux
       valeurs sont volontairement les memes qu'en francais. */
    "intro.langue.fr": "Français",
    "intro.langue.en": "English",

    /* Ce qui suit ne demande aucune decision d'ecriture : une
       interjection, un pseudo suivi d'un point, trois reponses
       factuelles et un libelle de niveau. Tout le reste est
       absent -- volontairement -- et retombe sur le francais. */
    "intro.ico.ah":            "Ah.",
    "intro.nom.echo":          "{nom}.",

    "intro.genre.masculin":    "He came.",
    "intro.genre.feminin":     "She came.",
    "intro.genre.neutre":      "Someone came.",

    "intro.echoDepart.niveau": "level {niveau}",

    /* L'aide, elle, est traduite en entier. Les boutons du jeu ne
       sont pas encore traduits : les lignes citent donc leur nom
       tel qu'il s'affiche (Approcher, Assimiler). Le jour ou ils
       le seront, ces deux mots devront suivre. */
    "aide.titre":  "How to play",
    "aide.l1":     "Walk to a place on the map, then tap Approcher to meet its Echo.",
    "aide.l2":     "In battle, wear the Echo down, then tap Assimiler: it joins your Grimoire. Up to three Echoes can travel with you.",
    "aide.l3":     "Places are fading from memory. Every Echo you assimilate brings one memory back.",
    "aide.l4":     "A fragment belongs to a single species: it helps that species grow, and nothing else.",
    "aide.fermer": "Close",

    /* --- Le combat a plusieurs (js/ecran3.js) ---
       Les boutons "c3.cmd.*" sont absents expres : voir l'en-tete. */
    "c3.niveau":              "lv. {n}",
    "c3.ko":                  "KO",
    "c3.assimile":            "Assimilated",
    "c3.tour":                "Round {n}",
    "c3.consigne":            "Choose a target.",
    "c3.apt.titre":           "{nom}'s skills",
    "c3.apt.aucune":          "No skill known yet",
    "c3.apt.tours.un":        "{n} round",
    "c3.apt.tours.plusieurs": "{n} rounds",

    "c3.apparition.un":        "<b>{nom}</b>, {titre}, appears.",
    "c3.apparition.plusieurs": "{nombre} echoes appear: <b>{nom}</b>, {titre}.",
    "c3.preemptif.un":         "You caught it off guard: it loses its first turn.",
    "c3.preemptif.plusieurs":  "You caught them off guard: they lose their first turn.",
    "c3.gateBreak":            "Oblivion spills over this place: they gain {malus} level(s).",
    "c3.attaque":              "{acteur} hits {cible}: {degats} damage.",
    "c3.apt.degats":           "{acteur} uses <b>{apt}</b> on {cible}: {degats} damage.",
    "c3.apt.soin":             "{acteur} uses <b>{apt}</b>: +{soin} HP.",
    "c3.apt.garde":            "{acteur} uses <b>{apt}</b>: it takes much less damage.",
    "c3.apt.sceau":            "{acteur} uses <b>{apt}</b>: {cible} hits softer.",
    "c3.apt.appel":            "{acteur} uses <b>{apt}</b>: the echoes across are listening.",
    "c3.affinite.renforce":    "Stronger hit.",
    "c3.affinite.attenue":     "Softened hit.",
    "c3.ko.echo":              "{cible} is exhausted.",
    "c3.ko.adverse":           "{cible} gives way.",
    "c3.assim.reussie":        "The knowledge of <b>{cible}</b> finally lets itself be grasped.",
    "c3.assim.ratee":          "Assimilation failed. {cible} ignores you.",
    "c3.defense":              "{acteur} raises its guard.",
    "c3.fuite.ratee":          "Your way is blocked!",
    "c3.fuite.reussie":        "You call your echoes back and walk away.",
    "c3.lieuGarde":            "The place keeps its own.",
    "c3.repos":                "{acteur} catches its breath.",
    "c3.finTour":              "— Round {n} —",

    "c3.victoire":             "The echoes of this place withdraw.",
    "c3.defaite":              "Your echoes are exhausted. You fall back.",
    "c3.assim.nouveau":        "<b>{nom}</b> is assimilated at level {niveau}. Its knowledge joins your grimoire.",
    "c3.assim.renforce":       "The knowledge of <b>{nom}</b> at level {niveau} replaces the one you held.",
    "c3.assim.connu":          "<b>{nom}</b> yields, but you already knew more.",
    "c3.gourde":               "Your gourd empties: {fragments} of <b>{nom}</b> return to it.",
    "c3.butin":                "You pick up {fragments} of <b>{nom}</b>.",
    "c3.butin.echo.un":        "It joins your Echo.",
    "c3.butin.echo.plusieurs": "They join your Echo.",
    "c3.butin.gourde.un":      "It waits in your gourd ({total}/{capacite}).",
    "c3.butin.gourde.plusieurs": "They wait in your gourd ({total}/{capacite}).",
    "c3.butin.perdu.un":       "Your gourd is full: {fragments} is lost.",
    "c3.butin.perdu.plusieurs": "Your gourd is full: {fragments} are lost.",
    "c3.xp":                   "+{gain} echo points.",
    "c3.xp.fortune":           "+{gain} echo points (Fortune).",
    "c3.montee":               "{nom} reaches level {niveau}!",
    "c3.fragment.mince.un":           "thin fragment",
    "c3.fragment.mince.plusieurs":    "thin fragments",
    "c3.fragment.grand.un":           "large fragment",
    "c3.fragment.grand.plusieurs":    "large fragments",
    "c3.fragment.complet.un":         "whole fragment",
    "c3.fragment.complet.plusieurs":  "whole fragments",
    "c3.et":                   " and ",

    "breche.nomLieu":             "Breach — {nom}",
    "breche.hud.boss":            "Breach · day {jour}/{cycle} · strength ×{force}",
    "breche.hud.eteinte":         "The breach here has sealed. It returns tomorrow.",
    "breche.hud.possedee":        "The breach here is yours.",
    "breche.hud.plafond":         "A breach sleeps here, but {max} breaches are already open.",
    "breche.pop.ouverte":         "Open breach · day {jour}/{cycle}",
    "breche.pop.eteinte":         "Breach sealed until tomorrow",
    "breche.pop.possedee":        "Breach owned",
    "breche.pop.plafond":         "Breach out of reach",
    "breche.combat.annonce":      "A breach opens: day {jour} of {cycle}, strength ×{force}.",
    "breche.combat.final":        "Seventh day. The guardian of the breach rises: strength ×{force}.",
    "breche.victoire.jour":       "The breach seals. It will return tomorrow, stronger.",
    "breche.victoire.possession": "The breach is yours. It will not open again this month.",
    "breche.trophee":             "A trophy joins your collection.",

    "journal.bouton":             "Journal",
    "journal.titre":              "Breach journal",
    "journal.fermer":             "Close",
    "journal.possedees":          "Breaches owned this month: {n}",
    "journal.actives":            "Breaches in progress",
    "journal.historique":         "Victories",
    "journal.trophees":           "Trophies",
    "journal.cran":               "Day {jour}/{cycle} · step {cran}/{crans}",
    "journal.cranFinal":          "Day {jour}/{cycle} · final guardian",
    "journal.force":              "strength ×{force}",
    "journal.refermee":           "sealed until tomorrow",
    "journal.aucuneActive":       "No breach in progress.",
    "journal.aucuneVictoire":     "No victory yet.",
    "journal.plusAnciennes":      "… and {n} older victory(ies).",
    "journal.tropheesCompte":     "Victories: {v} · breaches owned: {p} · seasons: {s}",
    "journal.tropheeSaison":      "Season of {mois}",
    "journal.tropheePossession":  "Breach owned · {lieu}",
    "journal.vide":               "No breach conquered yet",
    "journal.videAide":           "Some arenas hide a breach. Defeat its guardian {cycle} days in a row to make it yours.",
    "journal.lieuInconnu":        "Unknown place",
    "journal.lieuEssai":          "Test breach {n}",
    "journal.moisAnnee":          "{mois} {annee}",
    "journal.date":               "{mois} {j}, {a}",
    "journal.mois.01": "January",  "journal.mois.02": "February", "journal.mois.03": "March",
    "journal.mois.04": "April",    "journal.mois.05": "May",      "journal.mois.06": "June",
    "journal.mois.07": "July",     "journal.mois.08": "August",   "journal.mois.09": "September",
    "journal.mois.10": "October",  "journal.mois.11": "November", "journal.mois.12": "December",

    "trace.glyphe.cercle":   "Circle",
    "trace.glyphe.triangle": "Triangle",
    "trace.glyphe.eclair":   "Lightning",
    "trace.glyphe.spirale":  "Spiral",
    "trace.glyphe.croix":    "Cross",
    "trace.glyphe.vague":    "Wave",
    "trace.titre":           "Tracing bench",
    "trace.consigne":        "Draw a sign in the frame. Lift your finger: the result appears.",
    "trace.effacer":         "Clear",
    "trace.fermer":          "Close",
    "trace.reconnu":         "{nom} · {score} %",
    "trace.inconnu":         "Sign not recognised · best: {nom} {score} %",
    "trace.tropCourt":       "Too short: draw bigger.",
    "trace.historique":      "Last {nombre} drawings · {inconnus} not recognised",
    "trace.moyenne":         "{nom}: {nombre} × · average {score} %",
    "trace.vise":            "Target glyph",
    "trace.viseLibre":       "Free (no stats)",
    "trace.delai":           "End of drawing: {ms} ms",
    "fonds.bouton":          "Battle backgrounds",
    "fonds.titre":           "Battle backgrounds",
    "fonds.fond":            "Background",
    "fonds.oubli":           "Oblivion level: {niveau}",
    "fonds.choix.auto":      "Place (auto)",
    "fonds.choix.aucun":     "None",
    "fonds.type.parc":       "Park",
    "fonds.type.temple":     "Temple",
    "fonds.type.monument":   "Monument",
    "fonds.type.metro":      "Subway",
    "fonds.niveau.restaure": "Restored",
    "fonds.niveau.leger":    "Light",
    "fonds.niveau.profond":  "Deep",
    "fonds.niveau.critique": "Critical",
    "fonds.absent":          "No background: the battle looks as before.",
    "fonds.echec":           "Image not found: the battle looks as before.",
    "fonds.note":            "These settings also apply to the test ground (multi battle).",
    "fonds.fermer":          "Close",
    "fonds.exemple.nom":     "Test echo",
    "fonds.exemple.info":    "Lv. 5 · 30/30",
    "fonds.exemple.ligne":   "An echo appears. This text must stay readable.",
    "trace.valider":         "Done",
    "trace.resume":          "Summary",
    "trace.resumeTitre":     "Summary · {nombre} targeted attempt(s)",
    "trace.resumeVide":      "No targeted attempt yet. Pick a target glyph, then draw.",
    "trace.colVise":         "Target",
    "trace.colEssais":       "Tries",
    "trace.colTaux":         "Success",
    "trace.colMoyenne":      "Avg",
    "trace.colMin":          "Min",
    "trace.confusion":       "Confusions: target in rows, recognised in columns",
    "trace.reinitStats":     "Reset stats",
    "trace.retour":          "Back"
  }

};


/* ------------------------------------------------------------
   2. LA LANGUE COURANTE

   Elle vit dans sa PROPRE cle de stockage, echos_langue, a cote
   de la sauvegarde et jamais dedans.

   Deux raisons. D'abord, effacer sa partie ne doit pas
   redemander la langue : on ne rejoue pas un reglage d'interface
   parce qu'on recommence une aventure. Ensuite, la sauvegarde a
   un numero de version et des migrations ; y ajouter un champ
   aurait voulu dire une v5 et une migration de plus, pour un
   reglage qui n'a rien a voir avec la progression du joueur.
   ------------------------------------------------------------ */

var langue = LANGUE_DEFAUT;

function langueCourante() { return langue; }

function langueValide(code) {
  return LANGUES.indexOf(code) !== -1;
}

function chargerLangue() {
  try {
    var lu = localStorage.getItem(CLE_LANGUE);
    if (langueValide(lu)) langue = lu;
  } catch (e) {}
  return langue;
}

function definirLangue(code) {
  if (!langueValide(code)) return langue;
  langue = code;
  try { localStorage.setItem(CLE_LANGUE, code); } catch (e) {}
  return langue;
}


/* ------------------------------------------------------------
   3. txt()

   Trois etages, dans cet ordre :

     1. la langue courante ;
     2. si la cle y manque, le FRANCAIS -- pas la cle brute.
        Une traduction en retard doit se voir comme une phrase
        francaise au milieu de l'anglais, pas comme
        "intro.eveil.pasDormi" affiche a l'ecran ;
     3. si la cle manque partout, la cle elle-meme : c'est un
        cas de faute de frappe, et il vaut mieux le voir.
        verifier/tests.js le rend d'ailleurs impossible pour le
        script de l'intro.

   Les remplacements se font par JETONS NOMMES, {nom} et non
   une concatenation. Une concatenation impose l'ordre des mots
   du francais a toutes les langues ; un jeton nomme laisse
   chaque langue placer la valeur ou sa grammaire l'exige.

   Un jeton pour lequel on ne fournit rien est laisse INTACT.
   C'est ce qui permet a {nom} et {voie} de traverser txt() sans
   etre touches et d'arriver jusqu'a Intro.formater, qui les
   resout apres avoir resolu les accords.
   ------------------------------------------------------------ */

function txt(cle, remplacements) {
  var table = TEXTES[langue];
  var s = table ? table[cle] : undefined;

  if (typeof s !== "string" && TEXTES[LANGUE_DEFAUT]) s = TEXTES[LANGUE_DEFAUT][cle];
  if (typeof s !== "string") return String(cle);

  if (!remplacements) return s;

  return s.replace(/\{([a-zA-Z0-9_]+)\}/g, function (tout, jeton) {
    return Object.prototype.hasOwnProperty.call(remplacements, jeton)
      ? String(remplacements[jeton])
      : tout;
  });
}


chargerLangue();
