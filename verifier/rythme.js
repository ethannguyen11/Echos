/* ============================================================
   LES TESTS DU RYTHME DU TEXTE EN COMBAT A PLUSIEURS
   Lances par node verifier.js (section 10). Ne tournent pas dans
   le navigateur.

   Ce qu'on controle :
     - les valeurs de config.js (COMBAT3_DELAI_LIGNE_MS,
       COMBAT3_DELAI_ADVERSE), choisies sur iPhone ;
     - Ecran3.delais() les relit, et le combat les respecte ;
     - le curseur "Vitesse du texte" a bien ete retire du panneau ;
     - le toucher qui accelere le journal, et son verrou ;
     - l'ancien ecran (js/combat.js) garde DELAI_JOURNAL.

   Chaque test doit pouvoir ECHOUER : verifier/mutations-rythme.js
   abime une ligne du jeu a la fois et controle qu'au moins un test
   d'ici passe au rouge :
     node verifier/mutations-rythme.js
   ============================================================ */

var parcours = require("./parcours.js");
var fs = require("fs"), path = require("path"), vm = require("vm");

var RACINE = path.join(__dirname, "..");

function lancerTestsRythme(options) {
  options = options || {};
  var resultats = [];
  var section = "";

  function bloc(t) { section = t; }
  function verifie(quoi, ok, detail) {
    resultats.push({ section: section, quoi: quoi, ok: !!ok, detail: ok ? null : detail });
  }
  function source(f) {
    var s = fs.readFileSync(path.join(RACINE, f), "utf8");
    return options.transformer ? options.transformer(f, s) : s;
  }

  /* Un monde avec TOUS les elements de la page (le panneau compris),
     Ico et l'aide, le mode test allume et une equipe de deux Echos.
     o.panneau : construire le panneau du mode test (vrai par defaut). */
  function monde(o) {
    o = o || {};
    var m = parcours.creerMonde({ transformer: options.transformer });
    var ids = [];
    source("index.html").replace(/\bid="([^"]+)"/g, function (t, id) { ids.push(id); });
    ids.forEach(function (id) {
      if (m.statiques[id]) return;
      m.statiques[id] = parcours.creerElement("div");
      m.statiques[id].id = id;
    });
    // Un vrai <select> a ses options ; le panneau relit la premiere.
    if (m.statiques["mt-chapitre"]) m.statiques["mt-chapitre"].options = [parcours.creerElement("option")];
    ["js/ico.js", "js/aide.js"].forEach(function (f) {
      vm.runInContext(source(f), m.ctx, { filename: f });
    });
    var X = m.ctx;
    X.chargerJoueur();
    X.MODE_TEST = true;
    X.collection = {};
    X.equipe = [];
    [["hinezumi", 15], ["jinchan", 3]].forEach(function (e) { X.ajouterAlaCollection(e[0], e[1]); });
    X.sauverJoueur();
    X.majFiche();
    if (o.panneau !== false) X.ModeTest.preparerPanneau();
    X.ModeTest.reglages.multi = true;
    X.ModeTest.reglages.adversaires = 3;
    X.Ecran3.pourTests.reglerAlea(function () { return 0; });
    return m;
  }

  try {
    tester(monde, bloc, verifie, source);
  } catch (e) {
    verifie("les tests du rythme vont au bout sans exception", false,
            String(e && e.stack || e).split(/\r?\n/).slice(0, 3).join(" "));
  }
  return resultats;
}


/* ------------------------------------------------------------
   OUTILS
   ------------------------------------------------------------ */

function lieu() {
  return { id: "test/c3/chiguo", lat: 48.85, lon: 2.35, nom: "Lieu d'essai", lieu: "Lieu",
           categorie: "temple", espece: "chiguo", niveau: 3, figement: 0,
           capture: false, dissipe: false, fictif: true };
}
function etat3(m) { return m.ctx.Ecran3.pourTests.etat(); }
function clic(b, cible) { b.declencher("click", { target: cible || null, stopPropagation: function () {} }); }
function toucher(m, cible) { clic(m.statiques.combat3, cible); }

/* Combien de millisecondes la phase reste-t-elle "intro" apres le
   lancement ? L'intro tient en une ligne : c'est exactement le delai
   par ligne (la ligne s'affiche, puis le fil vide rend la main). */
function dureeIntro(m) {
  m.ctx.Ecran3.lancer(lieu(), false);
  for (var t = 0; t <= 10000; t += 50) {
    var e = etat3(m);
    if (!e || e.phase !== "intro") return t;
    m.horloge.avancer(50);
  }
  return -1;
}

/* Joue Defendre avec les deux Echos, puis mesure le temps entre la
   ligne de la seconde defense et la premiere action adverse. */
function pauseAdverse(m) {
  var X = m.ctx;
  dureeIntro(m);
  var e = etat3(m);
  clic(e.cmd.defendre);
  for (var i = 0; i < 200 && etat3(m).phase !== "commande"; i++) m.horloge.avancer(50);
  e = etat3(m);
  var avant = e.historique.length;
  clic(e.cmd.defendre);
  m.horloge.avancer(20000);
  var h = etat3(m).historique.slice(avant);
  var nom = X.ESPECES.chiguo.nom + " A";
  var adv = h.filter(function (x) { return x.ligne.indexOf(nom) === 0; })[0];
  return h.length && adv ? adv.quand - h[0].quand : -1;
}

/* Joue jusqu'a un moment ou le fil attend au moins deux lignes
   (typiquement le recit de fin). Rend l'etat, ou null. */
function filLong(m) {
  dureeIntro(m);
  for (var i = 0; i < 4000; i++) {
    var e = etat3(m);
    if (!e) return null;
    if (e.minuteur && e.fil.length >= 2) return e;
    if (e.phase === "fin" && !e.minuteur) return null;
    if (e.phase === "commande") {
      clic(e.cmd.attaquer);
      if (e.phase === "ciblage") clic(e.cartes[e.cibles[0]].racine);
    } else {
      m.horloge.avancer(50);
    }
  }
  return null;
}


/* ------------------------------------------------------------
   LES TESTS
   ------------------------------------------------------------ */

function tester(monde, bloc, verifie, source) {
  var m, X;

  // --- Les valeurs de config.js ---
  bloc("Rythme : les valeurs de config.js");
  X = monde({ panneau: false }).ctx;
  verifie("COMBAT3_DELAI_LIGNE_MS vaut 1600 et COMBAT3_DELAI_ADVERSE 1200 (choisis sur iPhone)",
          X.COMBAT3_DELAI_LIGNE_MS === 1600 && X.COMBAT3_DELAI_ADVERSE === 1200,
          X.COMBAT3_DELAI_LIGNE_MS + " / " + X.COMBAT3_DELAI_ADVERSE);
  verifie("l'ancien ecran garde son rythme : DELAI_JOURNAL 900, DELAI_APPUI 250",
          X.DELAI_JOURNAL === 900 && X.DELAI_APPUI === 250, X.DELAI_JOURNAL + " / " + X.DELAI_APPUI);
  var srcCombat = source("js/combat.js");
  verifie("js/combat.js n'utilise pas les delais du combat a plusieurs",
          srcCombat.indexOf("COMBAT3_DELAI") === -1 &&
          srcCombat.indexOf("setTimeout(defilerJournal, DELAI_JOURNAL)") !== -1);
  verifie("js/ecran3.js ne lit plus DELAI_JOURNAL (son rythme est a lui)",
          source("js/ecran3.js").indexOf("DELAI_JOURNAL") === -1);
  var d0 = X.Ecran3.delais();
  verifie("Ecran3.delais() rend les valeurs de config.js (1600 / 1200)",
          d0.ligne === 1600 && d0.adverse === 1200, JSON.stringify(d0));
  X.COMBAT3_DELAI_LIGNE_MS = 1000;
  X.COMBAT3_DELAI_ADVERSE = 400;
  var d1 = X.Ecran3.delais();
  verifie("Ecran3.delais() relit config.js a chaque appel (1000 / 400)",
          d1.ligne === 1000 && d1.adverse === 400, JSON.stringify(d1));

  // --- Le curseur retire ---
  bloc("Rythme : le curseur Vitesse du texte est retire");
  m = monde();
  X = m.ctx;
  var html = source("index.html");
  verifie("le panneau n'a plus de curseur de vitesse (index.html, js/modetest.js, js/langues.js)",
          html.indexOf("mt-vitesse") === -1 &&
          source("js/modetest.js").indexOf("vitesseTexte") === -1 &&
          source("js/langues.js").indexOf("c3.vitesse") === -1);
  verifie("ModeTest n'expose plus de reglage de vitesse",
          typeof X.ModeTest.vitesseTexte === "undefined" &&
          typeof X.ModeTest.reglerVitesseTexte === "undefined" &&
          !("vitesseTexte" in X.ModeTest.reglages));
  X.ModeTest.reglages.vitesseTexte = 400;     // un reste eventuel n'a aucun effet
  var d2 = X.Ecran3.delais();
  verifie("le mode test ne change plus le rythme", d2.ligne === 1600 && d2.adverse === 1200, JSON.stringify(d2));

  // --- Le rythme dans un vrai combat ---
  bloc("Rythme : dans le combat a plusieurs");
  m = monde();
  var intro = dureeIntro(m);
  verifie("une ligne reste 1600 ms avant la suivante", intro === 1600, intro + " ms");
  m = monde();
  var p = pauseAdverse(m);
  verifie("l'adversaire joue apres la ligne (1600) puis sa pause (1200) : 2800 ms",
          p === 2800, p + " ms");
  m = monde();
  m.ctx.COMBAT3_DELAI_LIGNE_MS = 2000;
  m.ctx.COMBAT3_DELAI_ADVERSE = 500;
  p = pauseAdverse(m);
  verifie("avec d'autres valeurs dans config.js (2000 / 500), le combat suit : 2500 ms",
          p === 2500, p + " ms");

  // --- Le toucher qui accelere ---
  bloc("Rythme : le toucher accelere toujours");
  m = monde();
  m.ctx.Ecran3.lancer(lieu(), false);
  m.horloge.avancer(100);
  toucher(m);
  verifie("pendant l'intro, un toucher rend la main tout de suite (sans attendre 1600 ms)",
          etat3(m).phase === "commande", etat3(m).phase);

  m = monde();
  var e = filLong(m);
  verifie("on atteint un moment ou le journal attend plusieurs lignes", !!e);
  if (!e) return;
  var n0 = e.historique.length, f0 = e.fil.length;
  toucher(m);
  var n1 = e.historique.length;
  toucher(m);                                   // le clic fantome
  var n2 = e.historique.length;
  verifie("un toucher sort la ligne suivante tout de suite",
          n1 === n0 + 1 && e.fil.length === f0 - 1, n0 + " -> " + n1);
  verifie("un second toucher aussitot (clic fantome) est ignore par le verrou",
          n2 === n1, n1 + " -> " + n2);
  m.horloge.avancer(m.ctx.DELAI_APPUI);
  var n3 = e.historique.length;
  toucher(m);
  verifie("apres DELAI_APPUI, le toucher fonctionne a nouveau",
          e.historique.length === n3 + 1, n3 + " -> " + e.historique.length);
  var n4 = e.historique.length;
  m.horloge.avancer(m.ctx.DELAI_APPUI);
  var bouton = { closest: function (s) { return s === "button" ? this : null; } };
  toucher(m, bouton);
  verifie("un toucher sur un bouton n'avance pas le journal",
          e.fil.length > 0 && e.historique.length === n4, n4 + " -> " + e.historique.length);
  // Apres un toucher, la ligne suivante reprend le rythme de config.js.
  m.horloge.avancer(m.ctx.DELAI_APPUI);
  toucher(m);
  var t0 = e.historique[e.historique.length - 1].quand;
  var nAvant = e.historique.length;
  m.horloge.avancer(1599);
  var avant = e.historique.length;
  m.horloge.avancer(1);
  verifie("apres un toucher, la ligne suivante attend de nouveau 1600 ms",
          avant === nAvant && e.historique.length === nAvant + 1 &&
          e.historique[e.historique.length - 1].quand - t0 === 1600,
          avant + " / " + e.historique.length);
}

module.exports = { lancerTestsRythme: lancerTestsRythme };

if (require.main === module) {
  lancerTestsRythme().forEach(function (r) {
    console.log((r.ok ? "  OK  " : " ECHEC") + "  " + r.quoi + (r.ok ? "" : "  -> " + r.detail));
  });
}
