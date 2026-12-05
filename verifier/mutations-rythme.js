/* ============================================================
   LA PREUVE PAR MUTATIONS DES TESTS DU RYTHME DU TEXTE

   A lancer depuis le dossier du projet :
     node verifier/mutations-rythme.js

   Meme principe que verifier/mutations-journal.js : chaque mutation
   abime UNE ligne du jeu, en memoire seulement, et au moins un test
   de verifier/rythme.js doit passer au rouge. Une mutation qui
   reste verte est "survivante" : il manque un test.

   Ajouter une mutation : { fichier, avant, apres, quoi }. "avant"
   doit apparaitre EXACTEMENT une fois dans le fichier.
   ============================================================ */

var fs = require("fs");
var path = require("path");
var tests = require("./rythme.js");

var RACINE = path.join(__dirname, "..");

var MUTATIONS = [
  // --- Les valeurs de config.js ---
  { fichier: "js/config.js", quoi: "le delai par ligne reste a 1200",
    avant: "var COMBAT3_DELAI_LIGNE_MS  = 1600;", apres: "var COMBAT3_DELAI_LIGNE_MS  = 1200;" },
  { fichier: "js/config.js", quoi: "la pause adverse reste a 900",
    avant: "var COMBAT3_DELAI_ADVERSE   = 1200;", apres: "var COMBAT3_DELAI_ADVERSE   = 900;" },
  { fichier: "js/config.js", quoi: "le minimum du curseur a 100",
    avant: "var COMBAT3_DELAI_LIGNE_MIN = 400;", apres: "var COMBAT3_DELAI_LIGNE_MIN = 100;" },
  { fichier: "js/config.js", quoi: "le maximum du curseur a 2000",
    avant: "var COMBAT3_DELAI_LIGNE_MAX = 3000;", apres: "var COMBAT3_DELAI_LIGNE_MAX = 2000;" },
  { fichier: "js/config.js", quoi: "le pas du curseur a 50",
    avant: "var COMBAT3_DELAI_LIGNE_PAS = 100;", apres: "var COMBAT3_DELAI_LIGNE_PAS = 50;" },
  { fichier: "js/config.js", quoi: "on ralentit aussi l'ancien ecran (DELAI_JOURNAL a 1200)",
    avant: "var DELAI_JOURNAL  = 900;", apres: "var DELAI_JOURNAL  = 1200;" },

  // --- Ecran3.delais() et son emploi ---
  { fichier: "js/ecran3.js", quoi: "le journal garde l'ancien delai commun",
    avant: "  etat.minuteur = setTimeout(defilerJournal, delais().ligne);",
    apres: "  etat.minuteur = setTimeout(defilerJournal, DELAI_JOURNAL);" },
  { fichier: "js/ecran3.js", quoi: "la pause adverse ignore le curseur",
    avant: "    etat.attente = setTimeout(tourAdverse, delais().adverse);",
    apres: "    etat.attente = setTimeout(tourAdverse, COMBAT3_DELAI_ADVERSE);" },
  { fichier: "js/ecran3.js", quoi: "le journal ignore le curseur",
    avant: "  if (typeof reglee === \"number\" && isFinite(reglee) && reglee > 0) ligne = reglee;", apres: "" },
  { fichier: "js/ecran3.js", quoi: "une valeur nulle ou negative du curseur acceptee",
    avant: "isFinite(reglee) && reglee > 0) ligne", apres: "isFinite(reglee)) ligne" },
  { fichier: "js/ecran3.js", quoi: "une valeur infinie du curseur acceptee",
    avant: "typeof reglee === \"number\" && isFinite(reglee) && reglee > 0", apres: "typeof reglee === \"number\" && !isNaN(reglee) && reglee > 0" },
  { fichier: "js/ecran3.js", quoi: "un texte du curseur accepte",
    avant: "typeof reglee === \"number\" && isFinite(reglee)", apres: "isFinite(reglee)" },
  { fichier: "js/ecran3.js", quoi: "la pause adverse ne suit pas la proportion",
    avant: "    adverse: Math.round(ligne * COMBAT3_DELAI_ADVERSE / COMBAT3_DELAI_LIGNE_MS)",
    apres: "    adverse: COMBAT3_DELAI_ADVERSE" },
  { fichier: "js/ecran3.js", quoi: "la pause adverse n'est pas arrondie",
    avant: "    adverse: Math.round(ligne * COMBAT3_DELAI_ADVERSE / COMBAT3_DELAI_LIGNE_MS)",
    apres: "    adverse: ligne * COMBAT3_DELAI_ADVERSE / COMBAT3_DELAI_LIGNE_MS" },
  { fichier: "js/ecran3.js", quoi: "le delai par ligne fige au chargement",
    avant: "  var ligne = COMBAT3_DELAI_LIGNE_MS;\n  var reglee",
    apres: "  var ligne = 1200;\n  var reglee" },

  // --- Le toucher ---
  { fichier: "js/ecran3.js", quoi: "le toucher n'accelere plus",
    avant: "  elem(\"combat3\").addEventListener(\"click\", avancerJournal);", apres: "" },
  { fichier: "js/ecran3.js", quoi: "pas de verrou contre le clic fantome",
    avant: "  if (!etat || verrou || !etat.minuteur) return;", apres: "  if (!etat || !etat.minuteur) return;" },
  { fichier: "js/ecran3.js", quoi: "le verrou ne se rouvre jamais",
    avant: "  setTimeout(function () { verrou = false; }, DELAI_APPUI);", apres: "" },
  { fichier: "js/ecran3.js", quoi: "un toucher sur un bouton avance aussi le journal",
    avant: "  if (t && t.closest && t.closest(\"button\")) return;", apres: "" },
  { fichier: "js/ecran3.js", quoi: "le toucher n'annule pas le minuteur (deux lignes d'un coup ensuite)",
    avant: "  clearTimeout(etat.minuteur);\n  etat.minuteur = null;\n  defilerJournal();",
    apres: "  etat.minuteur = null;\n  defilerJournal();" },

  // --- Le panneau ---
  { fichier: "js/modetest.js", quoi: "le curseur n'est pas branche",
    avant: "  vt.addEventListener(\"input\", function () { reglerVitesseTexte(elem(\"mt-vitesse-texte\").value); });\n", apres: "" },
  { fichier: "js/modetest.js", quoi: "le curseur ne borne pas en bas",
    avant: "Math.max(COMBAT3_DELAI_LIGNE_MIN, Math.min(", apres: "Math.max(0, Math.min(" },
  { fichier: "js/modetest.js", quoi: "le curseur ne borne pas en haut",
    avant: "Math.min(COMBAT3_DELAI_LIGNE_MAX, v));", apres: "Math.min(Infinity, v));" },
  { fichier: "js/modetest.js", quoi: "le curseur n'arrondit pas au pas",
    avant: "  var v = Math.round(Number(valeur) / COMBAT3_DELAI_LIGNE_PAS) * COMBAT3_DELAI_LIGNE_PAS;",
    apres: "  var v = Number(valeur);" },
  { fichier: "js/modetest.js", quoi: "une valeur absurde du curseur passe",
    avant: "  if (!isFinite(v)) v = COMBAT3_DELAI_LIGNE_MS;\n  reglages.vitesseTexte", apres: "  reglages.vitesseTexte" },
  { fichier: "js/modetest.js", quoi: "le curseur ne se replace pas sur la valeur bornee",
    avant: "  elem(\"mt-vitesse-texte\").value = String(reglages.vitesseTexte);\n", apres: "" },
  { fichier: "js/modetest.js", quoi: "le libelle n'affiche pas la valeur",
    avant: "    txt(\"c3.vitesse.valeur\", { ligne: reglages.vitesseTexte, adverse: adverse });",
    apres: "    txt(\"c3.vitesse.valeur\", { ligne: COMBAT3_DELAI_LIGNE_MS, adverse: COMBAT3_DELAI_ADVERSE });" },
  { fichier: "js/modetest.js", quoi: "les bornes du curseur absentes",
    avant: "  vt.min = String(COMBAT3_DELAI_LIGNE_MIN);\n", apres: "" },
  { fichier: "js/modetest.js", quoi: "le curseur part de 3000",
    avant: "  reglerVitesseTexte(reglages.vitesseTexte === null ? COMBAT3_DELAI_LIGNE_MS : reglages.vitesseTexte);",
    apres: "  reglerVitesseTexte(COMBAT3_DELAI_LIGNE_MAX);" },
  { fichier: "js/modetest.js", quoi: "le curseur compte meme mode test eteint",
    avant: "  return actif() ? reglages.vitesseTexte : null;", apres: "  return reglages.vitesseTexte;" },
  { fichier: "js/modetest.js", quoi: "le curseur sauve sa valeur",
    avant: "  elem(\"mt-vitesse-texte\").value = String(reglages.vitesseTexte);",
    apres: "  elem(\"mt-vitesse-texte\").value = String(reglages.vitesseTexte);\n  localStorage.setItem(\"echos_vitesse_texte\", reglages.vitesseTexte);" },
  { fichier: "js/modetest.js", quoi: "vitesseTexte n'est pas expose a Ecran3",
    avant: "  vitesseTexte: vitesseTexte,\n", apres: "" },
  { fichier: "index.html", quoi: "le curseur hors de la page",
    avant: "    <input type=\"range\" id=\"mt-vitesse-texte\">\n", apres: "" },
  { fichier: "js/langues.js", quoi: "le titre francais change",
    avant: "\"c3.vitesse.titre\":      \"Vitesse du texte\",", apres: "\"c3.vitesse.titre\":      \"Vitesse\"," },
  { fichier: "js/langues.js", quoi: "le libelle anglais manquant",
    avant: "\"c3.vitesse.valeur\":     \"{ligne} ms / line · {adverse} ms enemy\",\n", apres: "" }
];

function lancer() {
  var lignes = [], survivantes = 0, malEcrites = 0;

  var base = tests.lancerTestsRythme();
  var rougesBase = base.filter(function (r) { return !r.ok; });
  lignes.push((rougesBase.length === 0 ? "  OK  " : " ECHEC") + "  sans mutation : " +
              base.length + " tests, " + rougesBase.length + " rouge(s)");

  MUTATIONS.forEach(function (m) {
    var source = fs.readFileSync(path.join(RACINE, m.fichier), "utf8");
    // Git peut rendre certains fichiers avec des fins de ligne Windows.
    var crlf = source.indexOf("\r\n") !== -1;
    var avant = crlf ? m.avant.replace(/\r?\n/g, "\r\n") : m.avant;
    var apres = crlf ? m.apres.replace(/\r?\n/g, "\r\n") : m.apres;
    var n = source.split(avant).length - 1;
    if (n !== 1) {
      malEcrites++;
      lignes.push(" ECHEC  mutation mal ecrite (" + n + " occurrence(s)) : " + m.quoi);
      return;
    }

    var r = tests.lancerTestsRythme({
      transformer: function (f, src) {
        return f === m.fichier ? src.replace(avant, function () { return apres; }) : src;
      }
    });
    var rouges = r.filter(function (x) { return !x.ok; });
    if (rouges.length === 0) survivantes++;
    lignes.push((rouges.length > 0 ? "  OK  " : " ECHEC") + "  " + m.quoi +
                (rouges.length > 0 ? "  (attrapee par : " + rouges[0].quoi + ")" : "  -> SURVIVANTE"));
  });

  return { lignes: lignes, ok: rougesBase.length === 0 && survivantes === 0 && malEcrites === 0,
           total: MUTATIONS.length, survivantes: survivantes, malEcrites: malEcrites };
}

if (require.main === module) {
  var res = lancer();
  console.log("Preuve par mutations des tests du rythme du texte\n");
  res.lignes.forEach(function (l) { console.log(l); });
  console.log("\n" + res.total + " mutation(s), " + res.survivantes + " survivante(s), " +
              res.malEcrites + " mal ecrite(s).");
  if (!res.ok) process.exitCode = 1;
}

module.exports = { lancer: lancer, MUTATIONS: MUTATIONS };
