# Questions de design en attente

Toutes les questions encore ouvertes de `BRECHES_COMPTE_RENDU.md` (B),
`TRACE_COMPTE_RENDU.md` (T) et `REPRISE_COMPTE_RENDU.md` (R), plus celles
du rythme du texte en combat (nouvelles, N), fusionnées sans doublon.
Rédigé le 5 décembre 2026.

Pour chaque question : la question, la **valeur prudente** appliquée
aujourd'hui dans le jeu, et mon **conseil**. Entre crochets, la source.

Déjà tranchée, donc retirée : T6, le « glyphe visé » du banc (fait le
4 décembre).

---

## 1. Brèches et saisons

1. **Quelles arènes portent une brèche, et faut-il un minimum par joueur ?** [B1]
   - Prudent : une arène sur 4 (`BRECHES_UNE_ARENE_SUR`), tirée de façon déterministe par l'id de l'arène et le mois. Un joueur entouré de peu d'arènes peut n'en avoir aucune.
   - Conseil : garantir au moins une brèche à portée, par exemple l'arène la plus proche si aucune autre n'en porte. À trancher après un essai dehors.
2. **Que faire d'un mois sans saison écrite (janvier 2027 aujourd'hui) ?** [B8, R5]
   - Prudent : le jeu reprend les saisons écrites à tour de rôle (janvier = novembre, février = décembre).
   - Conseil : garder ce repli comme filet de sécurité, et écrire janvier dans `js/saisons.js` avant le 1er janvier si tu allumes les brèches.
3. **Qui compte dans le plafond de 3 brèches ouvertes ?** [B9, R11]
   - Prudent : seulement les brèches commencées, non possédées, dont le cran est au-dessus de 0. Une brèche retombée au jour 1 libère sa place et disparaît de « Brèches en cours ».
   - Conseil : garder, c'est clair pour le joueur.
4. **Que faire si l'horloge du téléphone recule ?** [B10]
   - Prudent : la brèche reste refermée, et un mois passé ne revient jamais.
   - Conseil : garder, cela empêche de tricher en changeant l'heure.
5. **Un combat commencé avant minuit (ou avant la fin du mois) compte pour quel jour ?** [B11]
   - Prudent : il compte pour le jour où il a commencé. À cheval sur la fin du mois, la victoire est perdue.
   - Conseil : garder, le cas est rare. Ajouter un jour une ligne qui l'explique (« la saison a changé pendant le combat »).
6. **Le combat d'une brèche doit-il toujours s'ouvrir dans l'écran à plusieurs ?** [B13]
   - Prudent : oui, même avec `COMBAT_MULTI_ACTIF = false`, parce que l'ancien écran ne sait pas appliquer les multiplicateurs.
   - Conseil : garder. C'est l'écran d'avenir.
7. **Une arène déjà assimilée peut-elle porter une brèche ?** [B14]
   - Prudent : oui, la brèche est indépendante de l'arène, et la battre ne touche pas l'arène.
   - Conseil : garder.
8. **Les plafonds du journal et des trophées sont-ils bons ?** [B16]
   - Prudent : 1000 entrées chacun, les plus récentes gardées (environ trois ans).
   - Conseil : garder.
9. **Que fait « Finir la semaine » dans le mode test ?** [B17]
   - Prudent : il gagne chaque jour jusqu'au matin du jour 7 et laisse le boss final à jouer à la main.
   - Conseil : garder, c'est le plus utile pour tester.
10. **Peut-on combattre les brèches des vraies arènes en mode test ?** [B18]
    - Prudent : non. Elles portent leur anneau, mais le bandeau montre toujours le terrain d'essai, et on teste sur les brèches d'essai.
    - Conseil : garder.
11. **Les jours simulés du mode test s'ajoutent-ils au jour réel ?** [R6]
    - Prudent : oui, ils restent gardés d'une session à l'autre. Il faut commencer les essais par « Réinitialiser ».
    - Conseil : garder, en affichant le décalage (« +N j ») dans le bandeau du mode test pour ne pas l'oublier.
12. **Le Journal doit-il être visible en mode test ?** [R7]
    - Prudent : oui, quand « Brèches : Oui » est activé, et il lit alors la clé du mode test. Dans la vraie partie, il n'apparaît que si `BRECHES_PERMANENTES_ACTIF` est vrai.
    - Conseil : garder.
13. **Que montre le Journal pour une brèche gagnée aujourd'hui ?** [R8]
    - Prudent : le prochain combat (celui de demain), avec « refermée jusqu'à demain ».
    - Conseil : garder.
14. **Faut-il garder le nom du lieu dans la sauvegarde du journal ?** [R9]
    - Prudent : non (aucune clé ne devait bouger). Une arène jamais chargée sur ce téléphone s'affiche « Lieu inconnu ».
    - Conseil : oui, plus tard, lors d'une nouvelle version de la clé avec migration. Le jour où tu changes de téléphone, tout deviendrait « Lieu inconnu ».
15. **Les brèches possédées doivent-elles avoir leur propre section dans le Journal ?** [R10]
    - Prudent : non. Elles sont comptées dans l'en-tête et listées dans « Trophées ».
    - Conseil : garder.
16. **Combien de victoires le Journal affiche-t-il ?** [R12]
    - Prudent : les 100 plus récentes (`JOURNAL_HISTORIQUE_AFFICHE`), puis « … et N plus anciennes ». Toutes restent sauvées.
    - Conseil : garder.

## 2. Récompenses

17. **Faut-il une récompense propre aux brèches ?** [B5]
    - Prudent : non. Butin et XP sont ceux d'un combat ordinaire, et le trophée n'est que de la donnée.
    - Conseil : oui, des fragments à chaque victoire et un titre ou un glyphe pour une brèche possédée. Sinon, rien ne pousse à revenir 7 jours de suite.
18. **Posséder une brèche doit-il changer quelque chose ?** [B15]
    - Prudent : non. Seul l'anneau doré le montre.
    - Conseil : un petit avantage visible sur cette arène (bonus d'XP par exemple) jusqu'à la fin du mois.
19. **Quand donner le trophée de saison ?** [B12]
    - Prudent : seulement si au moins une brèche a été possédée dans le mois.
    - Conseil : garder.
20. **Peut-on assimiler un boss de brèche ?** [B4]
    - Prudent : oui, le boss final aussi, et l'assimilation compte comme la victoire du jour.
    - Conseil : boss A et B assimilables, boss final non (rang `X`), pour qu'il reste un événement.

## 3. Combat et équilibrage

21. **Quel niveau pour le boss d'une brèche ?** [B2]
    - Prudent : celui de l'arène (niveau + Figement). Seuls les PV et l'ATQ sont multipliés, donc une équipe de niveau 30 écrase une arène de niveau 3.
    - Conseil : un plancher calé sur l'équipe, par exemple le niveau moyen de l'équipe moins 2.
22. **Quelles valeurs pour les multiplicateurs ?** [B3]
    - Prudent : `BRECHES_MULT_CRAN = [1, 1.15, 1.3]` et `BRECHES_MULT_ROLE = { a: 1, b: 1.4, final: 2 }`.
    - Conseil : garder jusqu'au conseil 21, puis ajuster en jouant.
23. **Quel rythme pour le texte du combat à plusieurs ?** [N]
    - Prudent : 1200 ms par ligne (`COMBAT3_DELAI_LIGNE_MS`) et 900 ms avant chaque action adverse (`COMBAT3_DELAI_ADVERSE`). Le curseur « Vitesse du texte » n'est pas sauvegardé.
    - Conseil : trouver la valeur au curseur sur ton iPhone, puis me la donner pour que je la reporte dans `config.js`.
24. **La pause adverse doit-elle suivre le curseur ?** [N]
    - Prudent : oui, dans la même proportion (0,75 × le délai par ligne).
    - Conseil : garder. Un seul curseur suffit pour trouver le rythme ; on séparera les deux si la pause te semble mal réglée à toutes les vitesses.
25. **L'ancien écran de combat (`js/combat.js`, 900 ms par ligne) doit-il aussi ralentir ?** [N]
    - Prudent : il n'a pas été touché. Il est encore celui du vrai jeu tant que `COMBAT_MULTI_ACTIF = false`.
    - Conseil : oui, s'il reste l'écran du vrai jeu. Il suffit de changer `DELAI_JOURNAL` dans `config.js`, sans toucher `combat.js`.

## 4. Tracé et sorts

26. **Les tolérances et le seuil de reconnaissance sont-ils bons ?** [T1]
    - Prudent : calibrés sur des tracés de synthèse (`GLYPHES[].tolerance`, `TRACE_SEUIL_RECONNU`).
    - Conseil : les recaler sur tes captures du « Résumé » du banc, en élargissant tout glyphe sous 50 %.
27. **Comment finit un tracé : délai, bouton, ou glyphes en un seul trait ?** [T2, R3]
    - Prudent : doigt levé 700 ms (`TRACE_FIN_DELAI_MS`), réglable au banc de 300 à 1200 ms, plus un bouton « Valider ». Le réglage n'est pas sauvegardé.
    - Conseil : garder le délai trouvé au curseur et le bouton « Valider » dans le vrai jeu.
28. **La croix doit-elle être un « + » ou un « × » ?** [T3]
    - Prudent : « + », parce que le « × » ressemble trop à l'éclair.
    - Conseil : garder, et faire du « × » un autre glyphe s'il en faut un.
29. **Faut-il accepter les glyphes tournés ?** [T4]
    - Prudent : non. Seule une légère inclinaison passe.
    - Conseil : garder, la forme donne son sens au sort.
30. **Dans quel sens peut-on tracer ?** [T5]
    - Prudent : la spirale du centre ou du bord, dans les deux rotations, et tous les glyphes dans les deux sens.
    - Conseil : garder, c'est plus tolérant pour les gauchers.
31. **Un tracé trop court doit-il compter comme un essai ?** [T7, R2]
    - Prudent : non. Il affiche « trop court » et n'entre ni dans l'historique ni dans les statistiques.
    - Conseil : garder.
32. **Quel score retenir pour un essai visé ?** [R1]
    - Prudent : celui du glyphe visé, pas celui du glyphe reconnu.
    - Conseil : garder, c'est ce qui permet de régler chaque tolérance.
33. **Que doit effacer « Réinitialiser les stats » ?** [R4]
    - Prudent : seulement les essais visés, pas l'historique des 20 derniers tracés.
    - Conseil : garder.
34. **Comment la qualité du tracé agit-elle sur la capture et l'XP ?** [T8]
    - Prudent : rien n'est branché. Le score de 0 à 1 est prêt.
    - Conseil : un bonus linéaire au-dessus du seuil, plafonné (+20 % de chance au maximum par exemple).
35. **Comment se débloquent les glyphes ?** [T8]
    - Prudent : le champ `deblocage` existe, mais il vaut `null` et rien ne le lit.
    - Conseil : un glyphe par chapitre achevé.
36. **Quelle alternative sans dessin, pour l'accessibilité ?** [T8]
    - Prudent : rien n'est fait. Le glyphe serait choisi par un bouton, avec un score fixe à décider.
    - Conseil : un score fixe égal au seuil de reconnaissance, ni bonus ni malus.

## 5. Textes

37. **Faut-il réécrire les textes des brèches et du Journal ?** [B6, R13]
    - Prudent : les textes `breche.*` et `journal.*` de `js/langues.js`, en français et en anglais, sont provisoires.
    - Conseil : les réécrire toi-même avec le ton du jeu, une fois les règles fixées.
38. **Où ranger les noms des saisons ?** [B7]
    - Prudent : dans `js/saisons.js` (`nom.fr`, `nom.en`), pas dans `js/langues.js`, pour qu'ajouter une saison ne touche qu'un fichier. Ils s'affichent maintenant dans le Journal.
    - Conseil : garder.
