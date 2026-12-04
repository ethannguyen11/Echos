# Reprise de décembre : compte rendu

Branche : `reprise-dec`.

## Brique 0 : état des lieux (4 décembre 2026)

**Dépôt**
- `main` est propre et à jour avec `origin/main` : dernier commit
  `a7c44a8` (fusion de `banc-trace`).
- Branches : `main`, `breches-permanentes`, `banc-trace` (locales et sur
  GitHub). Toutes deux déjà fusionnées dans `main`.
- **La branche `banc-trace-2` n'existe pas**, ni en local ni sur GitHub.
- Étiquette `avant-breches` sur `b9056dd` (le `main` d'avant les
  brèches) : le point de retour arrière.

**Ce qui est dans `main`**
- Les brèches permanentes (`js/saisons.js`, `js/breches.js`,
  `js/brechesjeu.js`), **éteintes** (`BRECHES_PERMANENTES_ACTIF = false`),
  testables par le bouton « Brèches » du mode test. Saisons écrites :
  novembre et décembre 2026.
- Le banc de tracé (`js/trace.js`, `GLYPHES` dans `js/config.js`, bouton
  « Banc de tracé » du mode test). Rien n'est branché dans le jeu.

**Ce qui n'est PAS dans `main`** (d'où la brique 1)
- Le « glyphe visé » : absent (c'était la question 6 de
  `TRACE_COMPTE_RENDU.md`).
- Le résumé des statistiques : absent. Le banc n'a qu'un historique des
  20 derniers tracés, par glyphe *reconnu*.
- Le délai de fin de tracé est déjà dans `js/config.js`, sous le nom
  `TRACE_DELAI_FIN = 700`, mais il n'est pas réglable dans le banc et il
  n'y a pas de bouton « Valider ».

**Contrôles au départ** (sur `main`, avant tout changement)
- `node verifier.js` : seuls les 2 échecs voulus du mode test
  (« livré à l'arrêt », « mode test éteint »).
- `node verifier/mutations-breches.js` : 109 mutations, 0 survivante.
- `node verifier/mutations-trace.js` : 33 mutations, 0 survivante.

**Questions encore ouvertes** dans les comptes rendus précédents :
18 dans `BRECHES_COMPTE_RENDU.md`, 8 dans `TRACE_COMPTE_RENDU.md`. Aucune
n'a reçu de réponse ; je ne les ai pas tranchées.
