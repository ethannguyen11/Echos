/* ============================================================
   LA PREUVE PAR MUTATIONS DES TESTS DU JOURNAL

   A lancer depuis le dossier du projet :
     node verifier/mutations-journal.js

   Meme principe que verifier/mutations-breches.js : chaque mutation
   abime UNE ligne du jeu, en memoire seulement, et au moins un test
   de verifier/journal.js doit passer au rouge. Une mutation qui
   reste verte est "survivante" : il manque un test.

   Ajouter une mutation : { fichier, avant, apres, quoi }. "avant"
   doit apparaitre EXACTEMENT une fois dans le fichier.
   ============================================================ */

var fs = require("fs");
var path = require("path");
var tests = require("./journal.js");

var RACINE = path.join(__dirname, "..");

var MUTATIONS = [
  // --- La lecture seule ---
  { fichier: "js/journal.js", quoi: "le journal sauve ce qu'il lit",
    avant: "  d = basculerSaison(d, mois, BRECHES_JOUEUR_ID).donnees;     // en memoire seulement",
    apres: "  d = basculerSaison(d, mois, BRECHES_JOUEUR_ID).donnees;\n  sauverBreches(BrechesJeu.cle(), d);" },
  { fichier: "js/journal.js", quoi: "le journal passe par BrechesJeu.preparer (qui ecrit la bascule)",
    avant: "  var d = chargerBreches(BrechesJeu.cle(), mois);", apres: "  var d = BrechesJeu.preparer();" },
  { fichier: "js/journal.js", quoi: "pas de bascule en memoire (une sauvegarde de novembre montre novembre)",
    avant: "  d = basculerSaison(d, mois, BRECHES_JOUEUR_ID).donnees;     // en memoire seulement\n", apres: "" },
  { fichier: "js/journal.js", quoi: "le journal lit toujours la cle du mode test",
    avant: "  var d = chargerBreches(BrechesJeu.cle(), mois);", apres: "  var d = chargerBreches(CLE_BRECHES_TEST, mois);" },

  // --- La visibilite ---
  { fichier: "js/journal.js", quoi: "le journal est toujours visible",
    avant: 'return typeof BrechesJeu !== "undefined" && BrechesJeu.actif();', apres: "return true;" },
  { fichier: "js/journal.js", quoi: "ouvrir ignore la visibilite",
    avant: "function ouvrir() {\n  if (!visible()) return;", apres: "function ouvrir() {" },
  { fichier: "js/aide.js", quoi: "l'aide ne cache jamais le bouton Journal",
    avant: 'bj.style.display = typeof Journal !== "undefined" && Journal.visible() ? "" : "none";', apres: 'bj.style.display = "";' },
  { fichier: "js/jeu.js", quoi: "le bouton Journal n'est pas branche",
    avant: 'elem("btn-aide-journal").addEventListener("click", Journal.ouvrir);\n', apres: "" },
  { fichier: "index.html", quoi: "le bouton Journal hors du panneau d'aide",
    avant: '    <button id="btn-aide-journal"></button>\n', apres: "" },

  // --- Le contenu ---
  { fichier: "js/journal.js", quoi: "l'historique du plus ancien au plus recent",
    avant: "return y.e.jour - x.e.jour || y.i - x.i;", apres: "return x.e.jour - y.e.jour || x.i - y.i;" },
  // (Retirer "if (b.possedee) return;" serait un mutant equivalent :
  // une breche possedee a le cran 7, sans etape, deja ecartee juste
  // apres. La garde reste pour la lisibilite.)
  { fichier: "js/journal.js", quoi: "une breche gagnee aujourd'hui disparait des breches en cours",
    avant: "    if (cran <= 0 || !e) return;",
    apres: "    if (cran <= 0 || !e || (b.dernier_jour !== null && jour <= b.dernier_jour)) return;" },
  { fichier: "js/journal.js", quoi: "les breches retombees au jour 1 comptees en cours",
    avant: "    if (cran <= 0 || !e) return;", apres: "    if (!e) return;" },
  { fichier: "js/journal.js", quoi: "une breche gagnee aujourd'hui n'est pas dite refermee",
    avant: "      eteinte: b.dernier_jour !== null && jour <= b.dernier_jour", apres: "      eteinte: false" },
  { fichier: "js/journal.js", quoi: "le compteur du mois compte toutes les possessions (toutes saisons)",
    avant: "    possedees: compterPossedees(d),",
    apres: '    possedees: d.trophees.filter(function (t) { return t.type === "possession"; }).length,' },
  { fichier: "js/journal.js", quoi: "les trophees de saison oublies",
    avant: '    else if (t.type === "saison") trophees.saisons.push(', apres: '    else if (false) trophees.saisons.push(' },
  { fichier: "js/journal.js", quoi: "les possessions dans le desordre",
    avant: "  trophees.possessions.sort(function (x, y) { return y.jour - x.jour; });", apres: "" },
  { fichier: "js/journal.js", quoi: "le mois de la date decale d'un cran",
    avant: 'mois: txt("journal.mois." + deuxChiffres(d.mois)), a: d.annee', apres: 'mois: txt("journal.mois." + deuxChiffres(d.mois - 1)), a: d.annee' },
  { fichier: "js/journal.js", quoi: "le nom de la saison toujours en francais",
    avant: 'return s.nom[langueCourante()] || s.nom.fr || "";', apres: 'return s.nom.fr || "";' },
  { fichier: "js/journal.js", quoi: "le nom du lieu ignore la carte",
    avant: "if (typeof donjons !== \"undefined\" && donjons && donjons[id] && donjons[id].nom) return donjons[id].nom;", apres: "" },
  { fichier: "js/journal.js", quoi: "le boss final affiche comme un cran ordinaire",
    avant: '  if (role === "final") return txt("journal.cranFinal"', apres: '  if (false) return txt("journal.cranFinal"' },

  // --- L'ecran ---
  { fichier: "js/journal.js", quoi: "les noms venus des donnees ne sont pas echappes",
    avant: '  return String(t).replace(/&/g, "&amp;")', apres: '  return String(t); String(t).replace(/&/g, "&amp;")' },
  { fichier: "js/journal.js", quoi: "pas d'etat vide",
    avant: "  if (m.vide) {", apres: "  if (false) {" },
  { fichier: "js/journal.js", quoi: "l'historique n'est pas plafonne a l'ecran",
    avant: "m.victoires.slice(0, max).map(", apres: "m.victoires.map(" },
  { fichier: "js/journal.js", quoi: "la ligne 'refermee' n'est pas affichee",
    avant: '(a.eteinte ? " · " + txt("journal.refermee") : "")', apres: '""' },
  { fichier: "js/journal.js", quoi: "Fermer ne ferme pas",
    avant: '  elem("journal").classList.remove("actif");', apres: "" },
  { fichier: "js/config.js", quoi: "l'historique affiche passe a 50",
    avant: "var JOURNAL_HISTORIQUE_AFFICHE = 100;", apres: "var JOURNAL_HISTORIQUE_AFFICHE = 50;" },
  { fichier: "js/langues.js", quoi: "un mois anglais manquant",
    avant: '"journal.mois.12": "December",', apres: "" },
  { fichier: "js/langues.js", quoi: "le texte de l'etat vide change",
    avant: '"journal.vide":               "Aucune brèche conquise pour l\'instant",',
    apres: '"journal.vide":               "Rien",' },

  // --- La mise en page ---
  { fichier: "css/style.css", quoi: "le journal peut defiler en largeur",
    avant: "  overflow-y: auto; overflow-x: hidden;\n  -webkit-overflow-scrolling: touch;",
    apres: "  overflow-y: auto; overflow-x: auto;\n  -webkit-overflow-scrolling: touch;" },
  { fichier: "css/style.css", quoi: "les lignes du journal trop petites pour le doigt",
    avant: ".journal-element { min-height: 44px;", apres: ".journal-element { min-height: 30px;" },
  { fichier: "css/style.css", quoi: "la carte du journal plus large que l'ecran",
    avant: "  width: 100%; max-width: 420px; max-height: 100%;\n  box-sizing: border-box;\n  padding: 18px 16px 14px;",
    apres: "  width: 480px; max-width: 480px; max-height: 100%;\n  box-sizing: border-box;\n  padding: 18px 16px 14px;" }
];

function lancer() {
  var lignes = [], survivantes = 0, malEcrites = 0;

  var base = tests.lancerTestsJournal();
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

    var r = tests.lancerTestsJournal({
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
  console.log("Preuve par mutations des tests du journal\n");
  res.lignes.forEach(function (l) { console.log(l); });
  console.log("\n" + res.total + " mutation(s), " + res.survivantes + " survivante(s), " +
              res.malEcrites + " mal ecrite(s).");
  if (!res.ok) process.exitCode = 1;
}

module.exports = { lancer: lancer, MUTATIONS: MUTATIONS };
