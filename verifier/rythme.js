/* ============================================================
   LES TESTS DU RYTHME DU TEXTE EN COMBAT A PLUSIEURS
   Lances par node verifier.js (section 10). Ne tournent pas dans
   le navigateur.

   Ce qu'on controle :
     - les valeurs de config.js (COMBAT3_DELAI_LIGNE_MS,
       COMBAT3_DELAI_ADVERSE et les bornes du curseur) ;
     - Ecran3.delais() : config.js, ou le curseur du mode test ;
     - le curseur "Vitesse du texte" du panneau : bornes, pas,
       libelle, effet en direct sur un combat en cours ;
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

// Le curseur bouge comme sous le doigt : value, puis "input".
function glisser(m, v) {
  var c = m.statiques["mt-vitesse-texte"];
  c.value = String(v);
  c.declencher("input", { target: c });
}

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
function pauseAdverse(m, avantSecond) {
  var X = m.ctx;
  dureeIntro(m);
  var e = etat3(m);
  clic(e.cmd.defendre);
  for (var i = 0; i < 200 && etat3(m).phase !== "commande"; i++) m.horloge.avancer(50);
  if (avantSecond) avantSecond();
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
  var m, X, S;

  // --- Les valeurs de config.js ---
  bloc("Rythme : les valeurs de depart");
  X = monde({ panneau: false }).ctx;
  verifie("COMBAT3_DELAI_LIGNE_MS vaut 1600 et COMBAT3_DELAI_ADVERSE 1200 (choisis sur iPhone)",
          X.COMBAT3_DELAI_LIGNE_MS === 1600 && X.COMBAT3_DELAI_ADVERSE === 1200,
          X.COMBAT3_DELAI_LIGNE_MS + " / " + X.COMBAT3_DELAI_ADVERSE);
  verifie("le curseur va de 400 a 3000 ms par pas de 100, et 1600 tombe sur le pas",
          X.COMBAT3_DELAI_LIGNE_MIN === 400 && X.COMBAT3_DELAI_LIGNE_MAX === 3000 &&
          X.COMBAT3_DELAI_LIGNE_PAS === 100 && X.COMBAT3_DELAI_LIGNE_MS % X.COMBAT3_DELAI_LIGNE_PAS === 0,
          [X.COMBAT3_DELAI_LIGNE_MIN, X.COMBAT3_DELAI_LIGNE_MAX, X.COMBAT3_DELAI_LIGNE_PAS].join(","));
  verifie("l'ancien ecran garde son rythme : DELAI_JOURNAL 900, DELAI_APPUI 250",
          X.DELAI_JOURNAL === 900 && X.DELAI_APPUI === 250, X.DELAI_JOURNAL + " / " + X.DELAI_APPUI);
  var srcCombat = source("js/combat.js");
  verifie("js/combat.js n'utilise pas les delais du combat a plusieurs",
          srcCombat.indexOf("COMBAT3_DELAI") === -1 &&
          srcCombat.indexOf("setTimeout(defilerJournal, DELAI_JOURNAL)") !== -1);
  var srcEcran3 = source("js/ecran3.js");
  verifie("js/ecran3.js ne lit plus DELAI_JOURNAL (son rythme est a lui)",
          srcEcran3.indexOf("DELAI_JOURNAL") === -1);

  // --- Ecran3.delais() ---
  bloc("Rythme : Ecran3.delais()");
  X = monde({ panneau: false }).ctx;
  var d0 = X.Ecran3.delais();
  verifie("sans panneau : les valeurs de config.js (1600 / 1200)",
          d0.ligne === 1600 && d0.adverse === 1200, JSON.stringify(d0));
  X.ModeTest.reglages.vitesseTexte = 2000;
  var d1 = X.Ecran3.delais();
  verifie("curseur a 2000 : 2000 par ligne, et la pause adverse suit la proportion (1500)",
          d1.ligne === 2000 && d1.adverse === 1500, JSON.stringify(d1));
  X.ModeTest.reglages.vitesseTexte = 1101;
  var d2 = X.Ecran3.delais();
  verifie("reglage a 1101 : pause adverse arrondie a la milliseconde (825,75 -> 826)",
          d2.ligne === 1101 && d2.adverse === 826, JSON.stringify(d2));
  X.MODE_TEST = false;
  var d3 = X.Ecran3.delais();
  verifie("mode test eteint : le curseur ne compte plus, retour a config.js",
          d3.ligne === 1600 && d3.adverse === 1200 && X.ModeTest.vitesseTexte() === null, JSON.stringify(d3));
  X.MODE_TEST = true;
  var mauvais = [0, -300, NaN, Infinity, "1500"].map(function (v) {
    X.ModeTest.reglages.vitesseTexte = v;
    return X.Ecran3.delais().ligne;
  });
  verifie("une valeur absurde du curseur (0, negative, NaN, infinie, texte) retombe sur config.js",
          mauvais.every(function (v) { return v === 1600; }), mauvais.join(","));
  X.COMBAT3_DELAI_LIGNE_MS = 1000;
  X.COMBAT3_DELAI_ADVERSE = 400;
  X.ModeTest.reglages.vitesseTexte = null;
  var d4 = X.Ecran3.delais();
  verifie("delais() relit config.js a chaque appel (1000 / 400)",
          d4.ligne === 1000 && d4.adverse === 400, JSON.stringify(d4));

  // --- Le curseur du panneau ---
  bloc("Rythme : le curseur Vitesse du texte");
  m = monde();
  X = m.ctx; S = m.statiques;
  var c = S["mt-vitesse-texte"];
  verifie("le curseur est dans le panneau du mode test (index.html)",
          /<div id="mode-test"[\s\S]*id="mt-vitesse-texte"[\s\S]*<\/div>/.test(source("index.html")) &&
          /<input type="range" id="mt-vitesse-texte">/.test(source("index.html")));
  verifie("bornes, pas et position de depart viennent de config.js",
          c.min === "400" && c.max === "3000" && c.step === "100" && c.value === "1600",
          [c.min, c.max, c.step, c.value].join(","));
  verifie("le libelle dit la vitesse et la valeur (ligne et pause adverse)",
          S["mt-vitesse-texte-titre"].textContent === "Vitesse du texte" &&
          S["mt-vitesse-texte-val"].textContent === "1600 ms / ligne · 1200 ms adverse",
          S["mt-vitesse-texte-titre"].textContent + " | " + S["mt-vitesse-texte-val"].textContent);
  glisser(m, 1800);
  verifie("glisser a 1800 : reglage, libelle et delais du combat suivent",
          X.ModeTest.vitesseTexte() === 1800 && X.Ecran3.delais().ligne === 1800 &&
          X.Ecran3.delais().adverse === 1350 &&
          S["mt-vitesse-texte-val"].textContent === "1800 ms / ligne · 1350 ms adverse",
          X.ModeTest.vitesseTexte() + " | " + S["mt-vitesse-texte-val"].textContent);
  glisser(m, 1234);
  var arrondi = X.ModeTest.vitesseTexte();
  glisser(m, 50);
  var bas = X.ModeTest.vitesseTexte();
  glisser(m, 9000);
  var haut = X.ModeTest.vitesseTexte();
  glisser(m, "abc");
  var nimp = X.ModeTest.vitesseTexte();
  verifie("valeur arrondie au pas (1234 -> 1200), bornee (50 -> 400, 9000 -> 3000), absurde -> 1600",
          arrondi === 1200 && bas === 400 && haut === 3000 && nimp === 1600,
          [arrondi, bas, haut, nimp].join(","));
  glisser(m, 9000);
  verifie("le curseur affiche la valeur bornee, pas celle demandee",
          c.value === "3000" && S["mt-vitesse-texte-val"].textContent === "3000 ms / ligne · 2250 ms adverse",
          c.value + " | " + S["mt-vitesse-texte-val"].textContent);
  var ecritures = JSON.stringify(m.stockage);
  glisser(m, 1500);
  verifie("le curseur n'ecrit rien dans la sauvegarde", JSON.stringify(m.stockage) === ecritures);
  X.definirLangue("en");
  glisser(m, 1500);
  verifie("en anglais : Text speed, ms / line, ms enemy",
          S["mt-vitesse-texte-titre"].textContent === "Text speed" &&
          S["mt-vitesse-texte-val"].textContent === "1500 ms / line · 1125 ms enemy",
          S["mt-vitesse-texte-titre"].textContent + " | " + S["mt-vitesse-texte-val"].textContent);
  var m2 = monde();
  verifie("au rechargement, le curseur repart de config.js (rien n'est garde)",
          m2.ctx.ModeTest.vitesseTexte() === 1600 && m2.statiques["mt-vitesse-texte"].value === "1600");

  // --- Le rythme dans un vrai combat ---
  bloc("Rythme : dans le combat a plusieurs");
  m = monde();
  var intro = dureeIntro(m);
  verifie("au depart, une ligne reste 1600 ms avant la suivante",
          intro === 1600, intro + " ms");
  m = monde();
  glisser(m, 2500);
  intro = dureeIntro(m);
  verifie("curseur a 2500 : une ligne reste 2500 ms", intro === 2500, intro + " ms");
  m = monde();
  glisser(m, 400);
  intro = dureeIntro(m);
  verifie("curseur au minimum (400) : une ligne reste 400 ms", intro === 400, intro + " ms");

  m = monde();
  var p = pauseAdverse(m);
  verifie("l'adversaire joue apres la ligne (1600) puis sa pause (1200) : 2800 ms",
          p === 2800, p + " ms");
  m = monde();
  p = pauseAdverse(m, function () { glisser(m, 2000); });
  verifie("curseur bouge PENDANT le combat (2000) : la pause devient 2000 + 1500 = 3500 ms",
          p === 3500, p + " ms");

  // --- Le toucher qui accelere ---
  bloc("Rythme : le toucher accelere toujours");
  m = monde();
  glisser(m, 3000);
  m.ctx.Ecran3.lancer(lieu(), false);
  m.horloge.avancer(100);
  toucher(m);
  verifie("pendant l'intro, un toucher rend la main tout de suite (sans attendre 3000 ms)",
          etat3(m).phase === "commande", etat3(m).phase);

  m = monde();
  var e = filLong(m);
  verifie("on atteint un moment ou le journal attend plusieurs lignes", !!e);
  if (e) {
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
    if (e.fil.length) {
      toucher(m, bouton);
      verifie("un toucher sur un bouton n'avance pas le journal",
              e.historique.length === n4, n4 + " -> " + e.historique.length);
    }
    // Apres un toucher, la ligne suivante reprend le rythme du curseur.
    m.horloge.avancer(m.ctx.DELAI_APPUI);
    if (e.fil.length >= 2) {
      glisser(m, 2000);
      toucher(m);
      var t0 = e.historique[e.historique.length - 1].quand;
      var nAvant = e.historique.length;
      m.horloge.avancer(1999);
      var avant = e.historique.length;
      m.horloge.avancer(1);
      verifie("apres un toucher, la ligne suivante attend le delai du curseur (2000 ms)",
              avant === nAvant && e.historique.length === nAvant + 1 &&
              e.historique[e.historique.length - 1].quand - t0 === 2000,
              avant + " / " + e.historique.length);
    }
  }
}

module.exports = { lancerTestsRythme: lancerTestsRythme };

if (require.main === module) {
  lancerTestsRythme().forEach(function (r) {
    console.log((r.ok ? "  OK  " : " ECHEC") + "  " + r.quoi + (r.ok ? "" : "  -> " + r.detail));
  });
}
