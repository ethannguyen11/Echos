/* ============================================================
   LA PREUVE PAR MUTATIONS DES TESTS DES FONDS DE COMBAT

   A lancer depuis le dossier du projet :
     node verifier/mutations-fonds.js

   Meme principe que verifier/mutations-journal.js : chaque mutation
   abime UNE ligne, en memoire seulement, et au moins un test de
   verifier/fonds.js doit passer au rouge. Une mutation qui reste
   verte est "survivante" : il manque un test.

   Ajouter une mutation : { fichier, avant, apres, quoi }. "avant"
   doit apparaitre EXACTEMENT une fois dans le fichier.
   ============================================================ */

var fs = require("fs");
var path = require("path");
var tests = require("./fonds.js");

var RACINE = path.join(__dirname, "..");

var MUTATIONS = [
  // --- config.js ---
  { fichier: "js/config.js", quoi: "le parc perd son fond",
    avant: 'parc:     { modele: null, image: "assets/decors/parc.svg" },', apres: "parc:     { modele: null, image: null }," },
  { fichier: "js/config.js", quoi: "le metro pointe vers un fichier absent",
    avant: 'image: "assets/decors/metro.svg" }', apres: 'image: "assets/decors/metro.png" }' },
  { fichier: "js/config.js", quoi: "le poids maximal passe a 400 Ko",
    avant: "var FOND_POIDS_MAX_KO     = 40;", apres: "var FOND_POIDS_MAX_KO     = 400;" },
  { fichier: "js/config.js", quoi: "la hauteur du fond passe a 100 %",
    avant: "var FOND_HAUTEUR_POURCENT = 62;", apres: "var FOND_HAUTEUR_POURCENT = 100;" },
  { fichier: "js/config.js", quoi: "un niveau d'Oubli oublie dans l'ordre",
    avant: 'var FONDS_OUBLI_ORDRE = ["restaure", "leger", "profond", "critique"];',
    apres: 'var FONDS_OUBLI_ORDRE = ["restaure", "leger", "critique"];' },
  { fichier: "js/config.js", quoi: "critique plus colore que profond",
    avant: "critique: { saturation: 0.15,", apres: "critique: { saturation: 0.8," },
  { fichier: "js/config.js", quoi: "restaure voile",
    avant: "luminosite: 1.05, brouillard: 0 },", apres: "luminosite: 1.05, brouillard: 0.1 }," },
  { fichier: "js/config.js", quoi: "le defaut passe a restaure",
    avant: 'var FOND_OUBLI_DEFAUT       = "leger";', apres: 'var FOND_OUBLI_DEFAUT       = "restaure";' },

  // --- Les fichiers et leur generateur ---
  { fichier: "assets/decors/parc.svg", quoi: "un degrade dans le parc",
    avant: '<title>Parc</title>', apres: '<title>Parc</title><linearGradient id="d"/>' },
  { fichier: "assets/decors/temple.svg", quoi: "le temple en 640 de large",
    avant: 'xmlns="http://www.w3.org/2000/svg" width="320"', apres: 'xmlns="http://www.w3.org/2000/svg" width="640"' },
  { fichier: "assets/decors/metro.svg", quoi: "le metro lisse ses contours",
    avant: ' shape-rendering="crispEdges"', apres: "" },
  { fichier: "outils/fonds.js", quoi: "le generateur ne refait plus le meme ciel",
    avant: 'c.push(r(0, 0, L, 152, "#a6dcf0"));', apres: 'c.push(r(0, 0, L, 152, "#a6dcf1"));' },

  // --- js/fonds.js ---
  { fichier: "js/fonds.js", quoi: "chemin ignore la ligne de config.js",
    avant: 'return d && typeof d.image === "string" && d.image !== "" ? d.image : null;', apres: "return null;" },
  { fichier: "js/fonds.js", quoi: "le gate break au malus exact n'est pas reconnu",
    avant: "if (v <= m && v > plus)", apres: "if (v < m && v > plus)" },
  { fichier: "js/fonds.js", quoi: "le gate break est ignore",
    avant: "  if (n) return n;\n", apres: "" },
  { fichier: "js/fonds.js", quoi: "un defaut mal ecrit n'est pas rattrape",
    avant: "possede(FONDS_OUBLI, FOND_OUBLI_DEFAUT) ? FOND_OUBLI_DEFAUT : FONDS_OUBLI_ORDRE[0]", apres: "FOND_OUBLI_DEFAUT" },
  { fichier: "js/fonds.js", quoi: "la teinte sans unite",
    avant: 'hue-rotate(" + f.teinte + "deg)', apres: 'hue-rotate(" + f.teinte + ")' },
  { fichier: "js/fonds.js", quoi: "le voile garde l'opacite par defaut",
    avant: "  voile.style.opacity = String(f.brouillard);\n", apres: "" },
  { fichier: "js/fonds.js", quoi: "l'echec de l'image ne retire rien",
    avant: "  img.onerror = function () {\n    retirer(boite);", apres: "  img.onerror = function () {" },
  { fichier: "js/fonds.js", quoi: "l'echec n'est pas signale",
    avant: '    if (typeof siEchec === "function") siEchec();\n', apres: "" },
  { fichier: "js/fonds.js", quoi: "poser ne vide pas l'ancien fond",
    avant: "  if (!boite) return false;\n  retirer(boite);", apres: "  if (!boite) return false;" },
  { fichier: "js/fonds.js", quoi: "l'ecran n'est pas marque avec-fond",
    avant: '  if (boite.parentNode && boite.parentNode.classList) boite.parentNode.classList.add("avec-fond");\n', apres: "" },
  { fichier: "js/fonds.js", quoi: "retirer laisse la marque avec-fond",
    avant: '  if (boite.parentNode && boite.parentNode.classList) boite.parentNode.classList.remove("avec-fond");\n', apres: "" },
  { fichier: "js/fonds.js", quoi: "poserCombat laisse passer les exceptions",
    avant: "  try {\n    if (boite) boite.style.height", apres: "  if (true) {\n    if (boite) boite.style.height" },
  { fichier: "js/fonds.js", quoi: "la hauteur du fond n'est pas posee",
    avant: '    if (boite) boite.style.height = FOND_HAUTEUR_POURCENT + "%";\n', apres: "" },
  { fichier: "js/fonds.js", quoi: "le prechargement recommence a chaque pas",
    avant: "  precharges = true;\n", apres: "" },
  { fichier: "js/fonds.js", quoi: "les reglages du mode test valent pour les vrais lieux",
    avant: "if (donjon && donjon.fictif && typeof ModeTest", apres: "if (donjon && typeof ModeTest" },
  { fichier: "js/fonds.js", quoi: "les reglages du mode test valent mode test eteint",
    avant: 'typeof ModeTest !== "undefined" && ModeTest.actif() && ModeTest.fondTest)', apres: 'typeof ModeTest !== "undefined" && ModeTest.fondTest)' },
  { fichier: "js/fonds.js", quoi: "Aucun ne retire pas le fond du terrain d'essai",
    avant: '    if (t.fond === "aucun") choix.categorie = null;', apres: '    if (t.fond === "aucun") {}' },

  // --- Le branchement ---
  { fichier: "js/ecran3.js", quoi: "l'ecran a plusieurs ne pose pas de fond",
    avant: '  if (typeof Fonds !== "undefined") Fonds.poserCombat(elem("c3-fond"), donjon, malus);\n', apres: "" },
  { fichier: "js/ecran3.js", quoi: "le fond reste apres la sortie",
    avant: '  if (typeof Fonds !== "undefined") Fonds.retirer(elem("c3-fond"));\n', apres: "" },
  { fichier: "js/ecran3.js", quoi: "le fond ignore le gate break",
    avant: 'Fonds.poserCombat(elem("c3-fond"), donjon, malus);', apres: 'Fonds.poserCombat(elem("c3-fond"), donjon, 0);' },
  { fichier: "js/carte.js", quoi: "les fonds ne sont pas precharges pendant la marche",
    avant: '  if (typeof Fonds !== "undefined") Fonds.precharger();\n', apres: "" },
  { fichier: "index.html", quoi: "le bouton de l'apercu hors du panneau",
    avant: '  <button id="btn-apercu-fonds" class="mt-bouton">Fonds de combat</button>\n', apres: "" },

  // --- La lisibilite ---
  { fichier: "css/combat3.css", quoi: "le fond intercepte les touchers",
    avant: "  pointer-events: none;\n}\n.fond-boite .fond-img", apres: "  pointer-events: auto;\n}\n.fond-boite .fond-img" },
  { fichier: "css/combat3.css", quoi: "le fond est lisse a l'agrandissement",
    avant: "  image-rendering: pixelated;\n", apres: "" },
  { fichier: "css/combat3.css", quoi: "le bas des cartes trop clair",
    avant: "rgba(10, 6, 16, 0.85) 0, rgba(10, 6, 16, 0.85) 96px", apres: "rgba(10, 6, 16, 0.4) 0, rgba(10, 6, 16, 0.4) 96px" },
  { fichier: "css/combat3.css", quoi: "le nom du lieu garde son violet sur le bandeau",
    avant: "background: rgba(10, 6, 16, 0.72); color: #e8d8f2; }", apres: "background: rgba(10, 6, 16, 0.72); color: #b98fd0; }" },
  { fichier: "css/combat3.css", quoi: "les jetons sur un voile trop leger",
    avant: ".c3-jeton:not(.c3-actif) { background: rgba(10, 6, 16, 0.8); }", apres: ".c3-jeton:not(.c3-actif) { background: rgba(10, 6, 16, 0.3); }" },
  { fichier: "css/combat3.css", quoi: "les zones de l'ecran restent sous le fond",
    avant: "  position: relative; z-index: 1;\n}\n\n/* La lisibilite", apres: "  position: relative;\n}\n\n/* La lisibilite" },

  // --- Le mode test ---
  { fichier: "js/modetest.js", quoi: "le curseur n'est pas borne",
    avant: "  i = Math.max(0, Math.min(FONDS_OUBLI_ORDRE.length - 1, i));\n", apres: "" },
  { fichier: "js/modetest.js", quoi: "un curseur absurde n'est pas rattrape",
    avant: "  if (!isFinite(i)) i = FONDS_OUBLI_ORDRE.indexOf(FOND_OUBLI_DEFAUT);\n", apres: "" },
  { fichier: "js/modetest.js", quoi: "un choix inconnu accepte",
    avant: 'reglages.fond = choixFonds().indexOf(v) !== -1 ? v : "auto";', apres: "reglages.fond = v;" },
  { fichier: "js/modetest.js", quoi: "l'apercu s'ouvre mode test eteint",
    avant: "function ouvrirApercuFonds() {\n  if (!actif()) return;", apres: "function ouvrirApercuFonds() {" },
  { fichier: "js/modetest.js", quoi: "fondTest repond mode test eteint",
    avant: "  return actif() ? { fond: reglages.fond, oubli: reglages.oubli } : null;",
    apres: "  return { fond: reglages.fond, oubli: reglages.oubli };" },
  { fichier: "js/modetest.js", quoi: "l'apercu ne dit pas qu'il n'y a pas de fond",
    avant: '  elem("apercu-fonds-etat").textContent = ok ? "" : txt("fonds.absent");', apres: '  elem("apercu-fonds-etat").textContent = "";' },
  { fichier: "js/modetest.js", quoi: "Fermer laisse le fond de l'apercu",
    avant: '  Fonds.retirer(elem("apercu-fonds-fond"));\n', apres: "" },
  { fichier: "js/modetest.js", quoi: "auto ne suit pas le terrain d'essai",
    avant: "  return d ? d.categorie : null;", apres: '  return "parc";' },
  { fichier: "js/modetest.js", quoi: "le fond par defaut du panneau est metro",
    avant: '  fond: "auto",', apres: '  fond: "metro",' },

  // --- Les textes ---
  { fichier: "js/langues.js", quoi: "un texte anglais manquant",
    avant: '    "fonds.type.metro":      "Subway",\n', apres: "" },
  { fichier: "js/langues.js", quoi: "le libelle du curseur change",
    avant: '"fonds.oubli":           "Niveau d\'Oubli : {niveau}",', apres: '"fonds.oubli":           "Oubli",' }
];

function lancer() {
  var lignes = [], survivantes = 0, malEcrites = 0;

  var base = tests.lancerTestsFonds();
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

    var r = tests.lancerTestsFonds({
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
  console.log("Preuve par mutations des tests des fonds de combat\n");
  res.lignes.forEach(function (l) { console.log(l); });
  console.log("\n" + res.total + " mutation(s), " + res.survivantes + " survivante(s), " +
              res.malEcrites + " mal ecrite(s).");
  if (!res.ok) process.exitCode = 1;
}

module.exports = { lancer: lancer, MUTATIONS: MUTATIONS };
