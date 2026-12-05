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
  { fichier: "js/config.js", quoi: "on ralentit aussi l'ancien ecran (DELAI_JOURNAL a 1200)",
    avant: "var DELAI_JOURNAL  = 900;", apres: "var DELAI_JOURNAL  = 1200;" },

  // --- Ecran3.delais() et son emploi ---
  { fichier: "js/ecran3.js", quoi: "le journal garde l'ancien delai commun",
    avant: "  etat.minuteur = setTimeout(defilerJournal, delais().ligne);",
    apres: "  etat.minuteur = setTimeout(defilerJournal, DELAI_JOURNAL);" },
  { fichier: "js/ecran3.js", quoi: "la pause adverse prend le delai par ligne",
    avant: "    etat.attente = setTimeout(tourAdverse, delais().adverse);",
    apres: "    etat.attente = setTimeout(tourAdverse, delais().ligne);" },
  { fichier: "js/ecran3.js", quoi: "les delais figes au chargement",
    avant: "  return { ligne: COMBAT3_DELAI_LIGNE_MS, adverse: COMBAT3_DELAI_ADVERSE };",
    apres: "  return { ligne: 1600, adverse: 1200 };" },
  { fichier: "js/ecran3.js", quoi: "la pause adverse toujours a 500",
    avant: "adverse: COMBAT3_DELAI_ADVERSE };", apres: "adverse: 500 };" },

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

  // --- Le curseur retire ---
  { fichier: "index.html", quoi: "le curseur de vitesse revient dans la page",
    avant: "  <button id=\"btn-banc-3d\"", apres: "  <input type=\"range\" id=\"mt-vitesse-texte\">\n  <button id=\"btn-banc-3d\"" },
  { fichier: "js/modetest.js", quoi: "ModeTest expose de nouveau un reglage de vitesse",
    avant: "  combatMulti: combatMulti,\n", apres: "  combatMulti: combatMulti,\n  vitesseTexte: function () { return 400; },\n" }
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
