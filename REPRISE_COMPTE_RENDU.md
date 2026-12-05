# Reprise de décembre : compte rendu

Branche : `reprise-dec`, fusionnée dans `main` à la fin (voir « En bref »).

## En bref

Les 5 briques sont faites, rien n'est bloqué.

| Brique | Commit | Contenu |
|---|---|---|
| 0 | `4d903a0` | État des lieux (ce document, première version) |
| 1 | `713d290` | Banc de tracé : glyphe visé, résumé, délai de fin réglable, Valider |
| 2 | `e6e9ade` | Bascule de saison vérifiée avec la date réelle (tests seulement : aucun bug trouvé) |
| 3 | `1eb1547` | Écran « Journal » en lecture seule, depuis le panneau « ? » |
| 4 | le commit qui ajoute cette version du document, puis la fusion dans `main` | Relecture, compte rendu complet |

**Vérification** (fin de la brique 4) :
- `node verifier.js` : seuls les 2 échecs voulus du mode test
  (« livré à l'arrêt », « mode test éteint »). Sur une copie avec
  `MODE_TEST = false` et `MODE_TEST_LOCAL_SEULEMENT = true` : « Tout est
  vert ». `MODE_TEST` reste à `true` dans le dépôt.
- Tests : section 7 (brèches) **180** (+26), section 8 (tracé) **75**
  (+28), nouvelle section 9 (journal) **38**.
- Mutations, aucune survivante :
  - `node verifier/mutations-breches.js` : **117** (+8)
  - `node verifier/mutations-trace.js` : **61** (+28)
  - `node verifier/mutations-journal.js` : **31** (nouveau)
- Survivantes rencontrées en cours de route : 3. Un vrai trou (le plafond
  `TRACE_STATS_MAX` n'était pas testé : test ajouté avant même de lancer
  les mutations), un autre vrai trou (une brèche d'essai sans trio dans
  la saison : test ajouté), et un mutant équivalent dans le journal
  (retirer `if (b.possedee) return;` ne change rien, une brèche possédée
  ayant déjà le cran 7 sans étape : remplacé par une autre mutation, la
  garde reste pour la lisibilité).
- Inchangés : `js/combat.js`, `js/combat3.js`, `js/poche.js`,
  `js/rendu3d.js` (`git diff main` vide). Aucune clé de sauvegarde
  modifiée : `echos_joueur_v5`, `echos_poches_v1`, `echos_breches_v1`
  ont le même format, et le journal n'écrit rien (testé).
- Fins de ligne : les fichiers en CRLF le restent (contrôlé fichier par
  fichier, aucune ligne en LF seul). Les nouveaux fichiers sont écrits
  en LF ; Git les normalise.

---

## Brique 0 : état des lieux (4 décembre 2026)

**Dépôt**
- `main` était propre et à jour avec `origin/main` : dernier commit
  `a7c44a8` (fusion de `banc-trace`).
- Branches : `main`, `breches-permanentes`, `banc-trace` (locales et sur
  GitHub). Toutes deux déjà fusionnées dans `main`.
- **La branche `banc-trace-2` n'existe pas**, ni en local ni sur GitHub.
- Étiquette `avant-breches` sur `b9056dd` (le `main` d'avant les
  brèches) : le point de retour arrière.

**Ce qui était dans `main`**
- Les brèches permanentes (`js/saisons.js`, `js/breches.js`,
  `js/brechesjeu.js`), **éteintes** (`BRECHES_PERMANENTES_ACTIF = false`),
  testables par le bouton « Brèches » du mode test. Saisons écrites :
  novembre et décembre 2026.
- Le banc de tracé (`js/trace.js`, `GLYPHES` dans `js/config.js`, bouton
  « Banc de tracé » du mode test). Rien n'est branché dans le jeu.

**Ce qui n'était PAS dans `main`** (d'où la brique 1)
- Le « glyphe visé » : absent (c'était la question 6 de
  `TRACE_COMPTE_RENDU.md`).
- Le résumé des statistiques : absent. Le banc n'avait qu'un historique
  des 20 derniers tracés, par glyphe *reconnu*.
- Le délai de fin de tracé était déjà dans `js/config.js`, sous le nom
  `TRACE_DELAI_FIN = 700`, mais pas réglable dans le banc, et pas de
  bouton « Valider ».

**Contrôles au départ** (sur `main`, avant tout changement) :
`node verifier.js` : seuls les 2 échecs voulus ;
`mutations-breches.js` : 109/109 ; `mutations-trace.js` : 33/33.

**Questions encore ouvertes** dans les comptes rendus précédents :
18 dans `BRECHES_COMPTE_RENDU.md`, 8 dans `TRACE_COMPTE_RENDU.md`. Aucune
n'a reçu de réponse ; je ne les ai pas tranchées.

---

## Brique 1 : le banc de tracé

- **La logique** est une fonction pure, `Trace.statsVisees(essais)` dans
  `js/trace.js` : par glyphe visé, le nombre d'essais, les réussites, le
  taux, le score moyen et le score minimum ; et la matrice de confusion
  (visé en ligne, reconnu en colonne, plus une colonne « aucun » pour
  « non reconnu »). C'est elle que les tests et les mutations visent.
- **Le banc** (`js/modetest.js`) gagne :
  - un sélecteur « Glyphe visé » : « Libre (sans stats) » par défaut,
    puis les six glyphes. En « Libre », le banc se comporte exactement
    comme avant ;
  - un curseur « Fin du tracé : 700 ms », de 300 à 1200 ms par pas de 50 ;
  - un bouton « Valider » qui termine le tracé tout de suite ;
  - un bouton « Résumé » : une page par-dessus le banc, faite pour tenir
    sur une seule capture d'écran (un tableau par glyphe essayé, puis la
    matrice, colonnes abrégées à 3 lettres, « · » pour zéro, diagonale
    en doré), avec « Réinitialiser les stats » et « Retour ».
- Tout reste **en mémoire** : rien n'est écrit dans `localStorage`, et un
  rechargement repart de zéro (et du délai de `js/config.js`).
- `js/config.js` : `TRACE_DELAI_FIN` devient `TRACE_FIN_DELAI_MS`, avec
  `TRACE_FIN_DELAI_MIN`, `TRACE_FIN_DELAI_MAX`, `TRACE_FIN_DELAI_PAS` et
  `TRACE_STATS_MAX` (1000 essais visés gardés au plus).

## Brique 2 : la bascule de saison avec la date réelle

**Résultat : aucun bug.** Je n'ai modifié aucun fichier du jeu, seulement
ajouté des tests (`verifier/breches.js`, bloc « bascule avec la date
réelle »). Ils passent par le vrai chemin du jeu : mode test éteint, vraie
clé `echos_breches_v1`, victoires inscrites par `BrechesJeu.victoire`,
rechargement simulé par une nouvelle page qui appelle
`BrechesJeu.preparer()`, horloge injectée, fuseau de Paris en hiver.

Ce qui est vérifié :
- **Novembre → 4 décembre** : une partie de novembre avec une brèche
  possédée et deux en cours (dont une gagnée le 30 à 23 h 30), rechargée
  le 4 décembre : saison `2026-12`, plus aucune brèche, compteur du mois
  à 0, l'ancienne brèche possédée repart au jour 1. Journal (historique)
  identique, tous les trophées gardés plus le trophée de saison
  `saison/2026-11`, bilan de novembre dans les saisons passées, Échos
  (`echos_joueur_v5`) identiques octet pour octet, aucune autre clé créée.
  Recharger encore le même mois ne réécrit rien.
- **Minuit** : le 30 novembre à 23 h 59 à Paris, c'est encore novembre ; à
  minuit, décembre, **sans recharger la page**. Même chose à Taipei
  (minuit = 16 h UTC) : c'est bien l'heure du téléphone qui compte.
- **Combat à cheval sur la fin du mois** : commencé le 30, gagné le 1er à
  0 h 10 : la victoire n'est pas inscrite et rien n'est abîmé (c'était
  déjà la question 11 de `BRECHES_COMPTE_RENDU.md`).
- **Décembre 2026 → janvier 2027** : saison `2027-01`, deux trophées de
  saison, deux bilans, journal complet, Échos intacts.
- **Mois sans saison écrite** : janvier 2027 n'existe pas dans
  `js/saisons.js`. Le repli existant (documenté dans `js/saisons.js` et
  `js/breches.js`) reprend les saisons écrites **à tour de rôle** :
  janvier 2027 reprend les monstres de novembre (« Saison des
  Gardiens »), février ceux de décembre. On peut y ouvrir et gagner une
  brèche normalement.
- **Données de saisons abîmées** : fichier vide, saison de repli à `null`,
  saison sans la famille du lieu : la saison bascule quand même, aucune
  brèche ne s'ouvre, aucune exception. Pareil pour les brèches d'essai du
  mode test (qui ne passent pas par le même contrôle).

## Brique 3 : l'écran « Journal »

- `js/journal.js` (`window.Journal`) ; un bouton « Journal » dans le
  panneau « ? », sous les quatre lignes d'aide, au-dessus de « Fermer ».
  Il n'apparaît que si les brèches sont allumées.
- Il montre : le mois et le nom de sa saison (« décembre 2026 · Saison
  des Machines ») ; « Brèches possédées ce mois-ci : N » ; les brèches en
  cours (« Jour 3/7 · cran 3/3 · force ×1.3 », plus « refermée jusqu'à
  demain » si elle a été gagnée aujourd'hui) ; les victoires, de la plus
  récente à la plus ancienne (date, lieu, boss, jour et cran ; « gardien
  final » pour le jour 7) ; les trophées (compte des victoires, des
  possessions, des saisons, puis la liste des trophées de saison et des
  possessions).
- **Lecture seule** : il lit avec `chargerBreches`, qui ne fait que
  `localStorage.getItem`. Si la sauvegarde date d'un mois passé, il
  calcule la bascule **en mémoire** pour montrer le bon mois ; c'est le
  jeu qui l'enregistrera ensuite. Il n'appelle jamais
  `BrechesJeu.preparer()` (qui, lui, écrit). Un test compte chaque
  `setItem` / `removeItem` / `clear` : zéro.
- Mise en page : carte de 420 px au plus (pleine largeur sur un iPhone de
  390 px), le corps défile en hauteur seulement, les noms longs passent à
  la ligne, chaque ligne et chaque bouton font au moins 44 px, fond
  sombre. Les noms de lieux venus d'OpenStreetMap sont échappés.
- État vide : « Aucune brèche conquise pour l'instant », avec une phrase
  qui explique comment en conquérir une, sans sections vides autour.

---

## Questions de design en attente

J'ai pris la valeur prudente à chaque fois.

**Banc de tracé**
1. **Le score d'un essai visé est celui du glyphe visé**, pas celui du
   glyphe reconnu : c'est lui qui dit si la tolérance du glyphe visé est
   bien réglée. Le score moyen et le minimum du résumé sont donc « à quel
   point mon cercle ressemble à un cercle », même quand il a été reconnu
   comme spirale.
2. **Un tracé trop court n'est pas un essai** (comme pour l'historique).
   Si tu veux mesurer aussi les tracés ratés de cette façon, ce serait
   une colonne de plus.
3. **Le délai réglé n'est pas sauvegardé.** Quand tu auras trouvé la bonne
   valeur au curseur, il faudra la reporter dans `TRACE_FIN_DELAI_MS`
   (c'était la question 2 de `TRACE_COMPTE_RENDU.md` : on peut aussi
   garder le bouton « Valider » dans le vrai jeu).
4. **« Réinitialiser les stats »** n'efface que les essais visés, pas
   l'historique des 20 derniers tracés.

**Saisons**

5. **Janvier 2027 n'a pas de saison écrite.** Le repli reprend novembre
   (mêmes boss que la « Saison des Gardiens »), puis février reprendra
   décembre. Sans effet tant que les brèches sont éteintes, mais si tu
   comptes les allumer, il faut écrire janvier dans `js/saisons.js` avant
   le 1er janvier. L'autre repli possible (« pas de brèche ce mois-là »)
   reste la question 8 de `BRECHES_COMPTE_RENDU.md`.
6. **Les jours simulés du mode test** s'ajoutent au jour réel. S'il en
   reste de tes essais de novembre (par exemple après « Mois suivant »),
   le mode test est aujourd'hui décalé d'autant, peut-être déjà en
   janvier. Ce n'est pas un bug, mais commence tes essais par
   « Réinitialiser ».

**Journal**

7. **Visible aussi en mode test** quand l'interrupteur « Brèches » est sur
   Oui, et il lit alors la clé du mode test (`echos_breches_test_v1`).
   C'est un léger écart avec « visible seulement quand
   `BRECHES_PERMANENTES_ACTIF` est vrai », pour que tu puisses le voir sur
   ton iPhone sans allumer les vraies brèches. Dans la vraie partie,
   c'est exactement la règle demandée, et la clé lue est
   `echos_breches_v1`.
8. **« Jour » et « cran »** : le jour du cycle (1 à 7) et le cran du boss
   (1 à 3 pour les boss A et B ; le jour 7 est « gardien final »). Pour
   une brèche refermée aujourd'hui, la ligne montre le prochain combat
   (celui de demain).
9. **Le nom du lieu** vient de la carte (les arènes connues sur ce
   téléphone). Une arène jamais chargée sur cet appareil s'affiche
   « Lieu inconnu ». Pour l'éviter, il faudrait garder le nom dans chaque
   ligne du journal : un champ de plus dans `echos_breches_v1`, donc pas
   fait (aucune clé de sauvegarde ne devait bouger).
10. **Les brèches possédées** ne sont pas listées à part : elles sont
    comptées dans l'en-tête et listées dans les trophées (« Brèche
    possédée · lieu »).
11. **Une brèche retombée au jour 1** par absence n'apparaît pas dans
    « Brèches en cours » (même règle que le plafond de 3).
12. **L'historique affiche les 100 victoires les plus récentes**
    (`JOURNAL_HISTORIQUE_AFFICHE`), puis « … et N victoire(s) plus
    ancienne(s) ». Toutes restent sauvées (jusqu'à 1000).
13. **Textes** (`journal.*` dans `js/langues.js`) : provisoires, comme les
    autres textes des brèches.

---

## Vérification manuelle sur iPhone

`main` contient tout : si GitHub Pages sert `main`, recharge la page (en
vidant le cache si besoin). Le mode test est actif (`MODE_TEST = true`).
Les brèches restent éteintes dans le vrai jeu ; tout se teste par le
panneau du mode test, sous des clés de test, sans toucher à ta vraie
partie.

### Brique 1 : le banc de tracé

1. Panneau du mode test → « Banc de tracé ». Sous la consigne : « Glyphe
   visé : Libre (sans stats) » et « Fin du tracé : 700 ms ».
2. En « Libre », trace un cercle : tout se passe comme avant.
3. Choisis « Cercle » dans « Glyphe visé ». Trace 5 cercles, puis 1
   triangle exprès (toujours « Cercle » visé).
4. « Résumé » : une page s'ouvre. Ligne « Cercle » : 6 essais, environ
   83 % de réussite, la moyenne et le minimum. Dessous, la matrice : sur
   la ligne « Cer », 5 en doré dans la colonne « Cer », 1 dans « Tri ».
   **Fais une capture d'écran : tout doit tenir dessus**, sans défiler de
   côté.
5. « Retour » ; refais quelques essais avec d'autres glyphes visés, puis
   « Résumé » : une ligne par glyphe essayé.
6. Le curseur : mets-le tout à gauche (300 ms) : le résultat arrive très
   vite après le doigt levé, et la croix en deux traits devient difficile.
   Tout à droite (1200 ms) : l'attente est nette.
7. « Valider » : trace un cercle et touche « Valider » sans attendre : le
   résultat arrive tout de suite, une seule fois.
8. « Résumé » → « Réinitialiser les stats » : « Aucun essai visé pour
   l'instant… ». L'historique sous les boutons, lui, est toujours là.
9. Fermer puis rouvrir le banc : glyphe visé, délai et stats sont gardés.
   Recharger la page : tout repart de zéro.
10. **Ce qu'il faut me rapporter** : une capture du résumé après une
    dizaine d'essais par glyphe, et le délai qui te paraît juste.

### Brique 2 : la bascule de saison (outils de simulation de jours)

La vraie bascule novembre → décembre a eu lieu sur ton téléphone, mais tes
vraies brèches sont éteintes : elle est prouvée par les tests
automatiques. Sur iPhone, on rejoue le **changement d'année**, qui est le
prochain à arriver.
1. Panneau du mode test : « Brèches : Oui », puis **« Réinitialiser »**
   (efface les jours simulés qui resteraient de novembre).
2. « État » : `Jour 4/12/2026 · saison 2026-12` (la date du jour).
3. Terrain « Brèche d'essai 1 » → « Finir la semaine » → « Approcher » et
   bats le boss final : « La brèche est à toi… ».
4. Terrain « Brèche d'essai 2 » → « Approcher », gagne une fois (une
   brèche en cours).
5. « État » : Possédées : 1 · ouvertes : 1/3 ; deux lignes de brèches.
6. « Mois suivant » : « État » montre `Jour 1/1/2027 · saison 2027-01`,
   Possédées : 0, plus aucune ligne de brèche, « saisons passées : 1 », et
   un trophée de plus. Ton Grimoire n'a rien perdu.
7. Terrain « Brèche d'essai 1 » : le bandeau annonce de nouveau
   « jour 1/7 », avec le boss A de **novembre** (janvier n'est pas écrit,
   question 5) : pour un temple, Chi Guo.
8. « Mois suivant » encore : février 2027, boss A de décembre (Palantir
   pour un temple).
9. « Réinitialiser » pour finir : retour au vrai jour.

### Brique 3 : le Journal

1. « Brèches : Non » : touche « ? » : **pas** de bouton « Journal ».
2. « Brèches : Oui », « Réinitialiser », puis « ? » : le bouton
   « Journal » est sous les lignes d'aide. Touche-le : « Journal des
   brèches », « décembre 2026 · Saison des Machines », « Brèches
   possédées ce mois-ci : 0 », et l'état vide « Aucune brèche conquise
   pour l'instant ». « Fermer » ramène à l'aide.
3. Rejoue les étapes 3 et 4 de la brique 2 (une brèche possédée, une en
   cours), puis ouvre le Journal : « Brèches possédées ce mois-ci : 1 » ;
   dans « Brèches en cours », « Brèche d'essai 2 » avec « Jour 2/7 ·
   cran 2/3 · force ×1.15 · refermée jusqu'à demain » ; dans
   « Victoires », la plus récente en haut, et une ligne « Jour 7/7 ·
   gardien final » ; dans « Trophées », « Victoires : 7 · possessions :
   1 · saisons : 0 » et « Brèche possédée · Brèche d'essai 1 ».
4. « +1 jour » puis Journal : la brèche 2 n'est plus « refermée ».
5. « Mois suivant » puis Journal : janvier 2027, compteur à 0, plus de
   brèche en cours, mais toutes les victoires sont toujours là, et
   « Saison de décembre 2026 · Saison des Machines » apparaît dans les
   trophées.
6. Mise en page : le Journal ne défile **que** vers le bas (essaie de le
   pousser de côté : rien ne bouge), chaque ligne se touche facilement,
   le fond est sombre, rien ne déborde à droite.
7. Change la langue en anglais : « Breach journal », « January 2027 ·
   Season of the Guardians », dates des victoires du type « December 10,
   2026 » ; aucun texte brut.
8. « Réinitialiser » pour finir.

Le Journal n'écrit jamais rien : l'ouvrir, le fermer, le rouvrir ne
change pas la sauvegarde (testé automatiquement).

---

## Suite du 5 décembre : rythme du texte en combat (branche `reglages-rythme`)

| Demande | Commit | Contenu |
|---|---|---|
| 1 | `3b2d42b` | Texte du combat à plusieurs plus lent, curseur « Vitesse du texte » dans le mode test |
| 2 | `ad26568` | `QUESTIONS_DESIGN.md` : les 38 questions en attente, sans doublon, avec un conseil pour chacune |

**Ce qui faisait avancer le journal** (`js/ecran3.js`, avant) :
- une ligne toutes les `DELAI_JOURNAL` = 900 ms, la même valeur que l'ancien
  écran ;
- avant chaque action adverse, une pause de `COMBAT3_DELAI_ADVERSE` = 500 ms
  en plus, soit 1,4 s entre ta dernière ligne et le coup adverse ;
- un toucher n'importe où, en dehors des boutons, sort la ligne suivante
  tout de suite. Il est suivi d'un verrou de `DELAI_APPUI` = 250 ms contre
  le « clic fantôme » (un seul contact du doigt qui produit deux appuis).

**Ce qui change** :
- `COMBAT3_DELAI_LIGNE_MS` = 1200 et `COMBAT3_DELAI_ADVERSE` = 900. Les
  raisons sont en commentaire dans `config.js` : une ligne fait 6 à 10 mots,
  soit 1,5 à 2,5 s de lecture.
  **Mis à jour le même jour : 1600 et 1200**, les valeurs qu'Ethan a
  trouvées au curseur sur iPhone (la proportion 0,75 ne change pas).
- `js/ecran3.js` ne lit plus `DELAI_JOURNAL`. Il passe par
  `Ecran3.delais()`, qui prend la valeur de `config.js` ou celle du curseur
  du mode test, relue à chaque ligne.
- Le toucher, le verrou et l'exclusion des boutons n'ont pas changé, et des
  tests le prouvent.
- **L'ancien écran (`js/combat.js`) est concerné lui aussi** : il affiche
  une ligne toutes les 900 ms (`DELAI_JOURNAL`). **Je ne l'ai pas modifié.**
  C'est encore l'écran du vrai jeu tant que `COMBAT_MULTI_ACTIF = false`.
  Pour le ralentir, une seule ligne suffirait : `DELAI_JOURNAL` dans
  `config.js`, sans toucher `combat.js` (question 25 de
  `QUESTIONS_DESIGN.md`).
- Tests : nouvelle section 10 de `verifier.js` (**32** tests,
  `verifier/rythme.js`). Mutations : `node verifier/mutations-rythme.js`
  **35**, aucune survivante. Une survivante en cours de route : l'arrondi de
  la pause adverse, invisible avec 700 ms (525 tombe juste). Le test passe
  maintenant par 1101 ms.
- Contrôles : `node verifier.js` ne montre que les 2 échecs voulus. La copie
  de livraison affiche « Tout est vert ». Les suites brèches (117), tracé
  (61) et journal (31) n'ont aucune survivante. `js/combat.js`,
  `js/combat3.js`, `js/poche.js` et `js/rendu3d.js` n'ont pas changé, et
  aucune clé de sauvegarde n'a bougé.

### Vérification iPhone : le curseur « Vitesse du texte »

**Mise à jour du 5 décembre** : les valeurs choisies (1600 / 1200) sont
dans `config.js`, et **le curseur a été retiré** du panneau du mode test.
La procédure ci-dessous est gardée pour mémoire. Ce qui reste à vérifier :
un combat à plusieurs lit chaque ligne environ 1,5 s, et toucher l'écran
accélère toujours.

1. Recharge la page (en vidant le cache si besoin). Panneau du mode test :
   sous « Adversaires », une ligne « Vitesse du texte », la valeur
   « 1600 ms / ligne · 1200 ms adverse », puis un curseur sur toute la
   largeur.
2. « Combat à plusieurs : Oui », « Adversaires : 3 », puis « Approcher ».
   Ne touche rien et lis : chaque ligne reste environ 1,5 s, et
   chaque adversaire attend un peu moins de 3 s avant d'agir.
3. Pendant que le texte défile, **touche l'écran** en dehors des boutons :
   la ligne suivante arrive tout de suite. Un seul toucher ne doit jamais
   sauter deux lignes.
4. Sors du combat. Mets le curseur tout à gauche : « 400 ms / ligne ·
   300 ms adverse ». Relance un combat : le texte file presque aussi vite
   qu'avant le changement.
5. Mets-le tout à droite : « 3000 ms / ligne · 2250 ms adverse ». Le texte
   est très lent, mais toucher l'écran accélère toujours.
6. **En plein combat**, ouvre le panneau et bouge le curseur. La ligne
   suivante prend le nouveau rythme, sans recommencer le combat.
7. Cherche la valeur où tu lis chaque ligne **sans avoir besoin de
   toucher** pour avancer, ni attendre trop longtemps. **Envoie-la-moi** : je
   la reporterai dans `COMBAT3_DELAI_LIGNE_MS`.
8. Recharge la page : le curseur revient à 1600, car rien n'est sauvegardé.
9. « Combat à plusieurs : Non » : l'ancien écran garde son rythme de
   900 ms. C'est voulu, voir plus haut.
