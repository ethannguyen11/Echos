/* ============================================================
   LES TESTS DU JOURNAL DES BRECHES
   Lances par node verifier.js (section 9). Ne tournent pas dans
   le navigateur.

   Chaque test doit pouvoir ECHOUER : verifier/mutations-journal.js
   abime une ligne du jeu a la fois et controle qu'au moins un test
   d'ici passe au rouge :
     node verifier/mutations-journal.js

   Le decor : la vraie partie (MODE_TEST eteint,
   BRECHES_PERMANENTES_ACTIF allume), le 20 decembre 2026 a 10 h a
   Paris. Les donnees sont fabriquees par les regles du jeu
   (inscrireVictoire, basculerSaison), puis posees sous
   echos_breches_v1.
   ============================================================ */

var parcours = require("./parcours.js");
var fs = require("fs"), path = require("path"), vm = require("vm");

var RACINE = path.join(__dirname, "..");
var PARIS = -60;
function paris(a, m, j, h) { return Date.UTC(a, m - 1, j, (h || 0) - 1); }

var IDS = ["btn-aide", "aide", "aide-titre", "aide-lignes", "btn-fermer-aide", "btn-aide-journal",
           "journal", "journal-titre", "journal-corps", "btn-fermer-journal"];

function lancerTestsJournal(options) {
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

  /* Un monde : le jeu, plus js/aide.js et les elements de l'aide et
     du journal. o : stockage, instant, actif, modeTest, brechesTest. */
  function monde(o) {
    o = o || {};
    var m = parcours.creerMonde({ stockage: o.stockage || {}, transformer: options.transformer });
    IDS.forEach(function (id) {
      m.statiques[id] = parcours.creerElement("div");
      m.statiques[id].id = id;
    });
    vm.runInContext(source("js/aide.js"), m.ctx, { filename: "js/aide.js" });
    var X = m.ctx;
    X.MODE_TEST = !!o.modeTest;
    X.BRECHES_PERMANENTES_ACTIF = o.actif !== false;
    X.ModeTest.reglages.breches = !!o.brechesTest;
    var instant = o.instant || paris(2026, 12, 20, 10);
    X.BrechesJeu.pourTests.reglerHorloge(function () { return instant; }, function () { return PARIS; });
    // Les ecritures, comptees : le journal ne doit en faire aucune.
    m.ecritures = [];
    var ls = X.localStorage;
    ["setItem", "removeItem", "clear"].forEach(function (n) {
      var f = ls[n];
      ls[n] = function () { m.ecritures.push(n + ":" + arguments[0]); return f && f.apply(ls, arguments); };
    });
    return m;
  }

  try {
    tester(monde, bloc, verifie, source);
  } catch (e) {
    verifie("les tests du journal vont au bout sans exception", false,
            String(e && e.stack || e).split(/\r?\n/).slice(0, 3).join(" "));
  }
  return resultats;
}


/* ------------------------------------------------------------
   LES DONNEES DE DEPART
   Novembre : way/E possedee (10 au 16). Bascule en decembre.
   Decembre : way/A possedee (1er au 7), way/B gagnee les 18 et 19
   (en cours, jour 3), node/C gagnee le 20 (aujourd'hui : refermee),
   way/D gagnee le 10 seulement (retombee au jour 1 : pas en cours).
   ------------------------------------------------------------ */

function donneesDecembre(X) {
  var S = X.SAISONS_BRECHES;
  function j(m, q) { return X.jourDeLaDate(2026, m, q); }
  function gagne(d, id, cat, jour) {
    var r = X.inscrireVictoire(d, id, cat, jour, S);
    if (!r.ok) throw new Error("donnees de depart : " + id + " " + r.raison);
    return r.donnees;
  }
  var d = X.donneesBrechesVides("2026-11");
  for (var i = 0; i < 7; i++) d = gagne(d, "way/E", "parc", j(11, 10 + i));
  d = X.basculerSaison(d, "2026-12", "local").donnees;
  for (var k = 0; k < 7; k++) d = gagne(d, "way/A", "temple", j(12, 1 + k));
  d = gagne(d, "way/D", "monument", j(12, 10));
  d = gagne(d, "way/B", "metro", j(12, 18));
  d = gagne(d, "way/B", "metro", j(12, 19));
  d = gagne(d, "node/C", "parc", j(12, 20));
  return d;
}

function donneesNovembre(X) {
  var S = X.SAISONS_BRECHES, d = X.donneesBrechesVides("2026-11");
  for (var i = 0; i < 7; i++) d = X.inscrireVictoire(d, "way/E", "parc", X.jourDeLaDate(2026, 11, 10 + i), S).donnees;
  d = X.inscrireVictoire(d, "way/B", "metro", X.jourDeLaDate(2026, 11, 29), S).donnees;
  return d;
}


function tester(monde, bloc, verifie, source) {
  var base = monde().ctx;
  var CLE = "echos_breches_v1";
  var dec = JSON.stringify(donneesDecembre(base));
  var novembre = JSON.stringify(donneesNovembre(base));

  bloc("Journal : les textes");

  var cles = ["journal.bouton", "journal.titre", "journal.fermer", "journal.possedees", "journal.actives",
              "journal.historique", "journal.trophees", "journal.cran", "journal.cranFinal", "journal.force",
              "journal.refermee", "journal.aucuneActive", "journal.aucuneVictoire", "journal.plusAnciennes",
              "journal.tropheesCompte", "journal.tropheeSaison", "journal.tropheePossession", "journal.vide",
              "journal.videAide", "journal.lieuInconnu", "journal.lieuEssai", "journal.moisAnnee", "journal.date"];
  for (var mo = 1; mo <= 12; mo++) cles.push("journal.mois." + (mo < 10 ? "0" : "") + mo);
  var absentes = [];
  ["fr", "en"].forEach(function (lg) {
    cles.forEach(function (c) {
      if (typeof base.TEXTES[lg][c] !== "string" || base.TEXTES[lg][c] === "") absentes.push(lg + ":" + c);
    });
  });
  verifie("tous les textes du journal existent en francais ET en anglais", absentes.length === 0, absentes.join(", "));
  verifie("le vocabulaire est celui des breches (jamais 'Figement')",
          cles.every(function (c) { return !/figement/i.test(base.TEXTES.fr[c] + " " + base.TEXTES.en[c]); }));


  bloc("Journal : le bouton dans l'aide");

  var mv = monde({ stockage: { echos_breches_v1: dec } });
  mv.ctx.Aide.ouvrir();
  verifie("breches allumees : le bouton Journal est visible dans l'aide",
          mv.statiques["btn-aide-journal"].style.display === "" && mv.statiques["btn-aide-journal"].textContent === "Journal" &&
          mv.ctx.Journal.visible() === true);

  var me = monde({ actif: false, stockage: { echos_breches_v1: dec } });
  me.ctx.Aide.ouvrir();
  me.ctx.Journal.ouvrir();
  verifie("breches eteintes : bouton cache, et le journal ne s'ouvre pas",
          me.statiques["btn-aide-journal"].style.display === "none" && me.ctx.Journal.visible() === false &&
          !me.statiques.journal.classList.contains("actif") && me.statiques["journal-corps"].innerHTML === "");

  verifie("js/jeu.js branche le bouton Journal et le bouton Fermer",
          /elem\("btn-aide-journal"\)\.addEventListener\("click", Journal\.ouvrir\)/.test(source("js/jeu.js")) &&
          /elem\("btn-fermer-journal"\)\.addEventListener\("click", Journal\.fermer\)/.test(source("js/jeu.js")));
  var html = source("index.html");
  verifie("index.html : le bouton dans l'aide, l'ecran du journal, et js/journal.js avant js/jeu.js",
          /<div id="aide-carte">[\s\S]*id="btn-aide-journal"[\s\S]*<\/div>/.test(html) && html.indexOf('id="journal-corps"') !== -1 &&
          html.indexOf('src="js/journal.js"') !== -1 && html.indexOf('src="js/journal.js"') < html.indexOf('src="js/jeu.js"'));


  bloc("Journal : le contenu");

  var m = monde({ stockage: { echos_breches_v1: dec } });
  var X = m.ctx;
  X.donjons["way/B"] = { nom: "Station <b>Taipei</b> & Co" };
  X.donjons["way/A"] = { nom: "Temple de Longshan" };
  var e = X.Journal.etat();
  verifie("la saison en cours : decembre 2026, Saison des Machines",
          e.mois === "2026-12" && e.moisLisible === "décembre 2026" && e.nomSaison === "Saison des Machines",
          e.moisLisible + " / " + e.nomSaison);
  verifie("le nombre de breches possedees CE mois-ci (way/A, pas way/E de novembre)", e.possedees === 1, e.possedees);
  verifie("les breches en cours : way/B et node/C, ni la possedee ni la retombee au jour 1",
          e.actives.map(function (a) { return a.areneId; }).join(",") === "way/B,node/C",
          e.actives.map(function (a) { return a.areneId; }).join(","));
  var aB = e.actives[0], aC = e.actives[1];
  verifie("way/B : jour 3/7, boss A au cran 3, force x1.3, ouverte",
          aB.jourDuCycle === 3 && aB.role === "a" && aB.cranDuRole === 3 && aB.multiplicateur === 1.3 && aB.eteinte === false,
          JSON.stringify(aB));
  verifie("node/C, gagnee aujourd'hui : refermee, prochain jour 2/7 au cran 2",
          aC.jourDuCycle === 2 && aC.cranDuRole === 2 && aC.eteinte === true, JSON.stringify(aC));
  verifie("l'historique : les 18 victoires, de la plus recente a la plus ancienne",
          e.victoires.length === 18 && e.victoires[0].date === "20 décembre 2026" &&
          e.victoires[17].date === "10 novembre 2026" &&
          e.victoires.every(function (v, i) { return i === 0 || e.victoires[i - 1].jour >= v.jour; }),
          e.victoires.map(function (v) { return v.date; }).slice(0, 4).join(" | "));
  verifie("une victoire : date, lieu, boss, jour et cran",
          (function () {
            var v = e.victoires[1];   // way/B le 19 decembre, deuxieme victoire : boss A, cran 2
            return v.date === "19 décembre 2026" && v.lieu === "Station <b>Taipei</b> & Co" &&
                   v.boss === X.ESPECES[X.SAISONS_BRECHES[1].familles.metro.a].nom &&
                   v.jourDuCycle === 2 && v.role === "a" && v.cranDuRole === 2;
          })(), JSON.stringify(e.victoires[1]));
  verifie("le boss final de way/A, le 7 decembre",
          e.victoires.some(function (v) {
            return v.date === "7 décembre 2026" && v.role === "final" && v.jourDuCycle === 7 && v.lieu === "Temple de Longshan";
          }));
  verifie("les trophees : 16 victoires, 2 possessions (la plus recente d'abord), 1 saison",
          e.trophees.victoires === 16 && e.trophees.possessions.length === 2 &&
          e.trophees.possessions[0].date === "7 décembre 2026" && e.trophees.possessions[1].date === "16 novembre 2026" &&
          e.trophees.saisons.length === 1 && e.trophees.saisons[0].mois === "novembre 2026" &&
          e.trophees.saisons[0].nom === "Saison des Gardiens" && e.trophees.saisons[0].possedees === 1,
          JSON.stringify(e.trophees));
  verifie("un lieu inconnu de la carte : 'Lieu inconnu' ; une breche d'essai : son numero",
          e.victoires[0].lieu === "Lieu inconnu" &&
          (function () {
            var w = monde({ stockage: { echos_breches_v1: JSON.stringify({ saison: "2026-12", breches: [],
              journal: [{ saison: "2026-12", arene_id: "test/breche/2", jour: X.jourDeLaDate(2026, 12, 3), cran: 0,
                          role: "a", espece: "palantir", multiplicateur: 1 }], trophees: [], saisons_passees: [] }) } });
            return w.ctx.Journal.etat().victoires[0].lieu === "Brèche d'essai 2";
          })());


  bloc("Journal : l'ecran");

  X.Journal.ouvrir();
  var S = m.statiques, corps = S["journal-corps"].innerHTML, texte = S["journal-corps"].textContent;
  verifie("ouvrir : l'ecran s'affiche, titre et bouton Fermer en place",
          S.journal.classList.contains("actif") && S["journal-titre"].textContent === "Journal des brèches" &&
          S["btn-fermer-journal"].textContent === "Fermer");
  verifie("l'en-tete : la saison et le compteur du mois",
          texte.indexOf("décembre 2026 · Saison des Machines") === 0 && texte.indexOf("Brèches possédées ce mois-ci : 1") !== -1,
          texte.slice(0, 120));
  verifie("les sections dans l'ordre : en cours, victoires, trophees",
          texte.indexOf("Brèches en cours") !== -1 && texte.indexOf("Brèches en cours") < texte.indexOf("Victoires") &&
          texte.indexOf("Victoires") < texte.indexOf("Trophées"));
  verifie("une breche en cours : jour, cran, force ; la refermee le dit",
          texte.indexOf("Jour 3/7 · cran 3/3 · force ×1.3") !== -1 &&
          texte.indexOf("Jour 2/7 · cran 2/3 · force ×1.15 · refermée jusqu'à demain") !== -1, texte);
  verifie("l'historique a l'ecran, du plus recent au plus ancien, le final nomme",
          texte.indexOf("20 décembre 2026 · Lieu inconnu") !== -1 &&
          texte.indexOf("20 décembre 2026") < texte.indexOf("19 décembre 2026") &&
          texte.indexOf("19 décembre 2026") < texte.indexOf("10 novembre 2026") &&
          texte.indexOf("Jour 7/7 · gardien final") !== -1);
  verifie("les trophees a l'ecran : compte, saison, possessions",
          texte.indexOf("Victoires : 16 · possessions : 2 · saisons : 1") !== -1 &&
          texte.indexOf("Saison de novembre 2026 · Saison des Gardiens") !== -1 &&
          texte.indexOf("Brèche possédée · Temple de Longshan") !== -1);
  verifie("un nom de lieu venu des donnees est echappe (pas de balise injectee)",
          corps.indexOf("Station &lt;b&gt;Taipei&lt;/b&gt; &amp; Co") !== -1 && corps.indexOf("<b>Taipei") === -1);
  X.Journal.fermer();
  verifie("Fermer cache le journal", !S.journal.classList.contains("actif"));

  // En anglais.
  X.definirLangue("en");
  X.Journal.ouvrir();
  var en = S["journal-corps"].textContent + " | " + S["journal-titre"].textContent;
  verifie("en anglais : mois, saison, dates et libelles traduits, aucune cle brute",
          en.indexOf("December 2026 · Season of the Machines") !== -1 && en.indexOf("December 20, 2026") !== -1 &&
          en.indexOf("Breaches owned this month: 1") !== -1 && en.indexOf("Breach journal") !== -1 &&
          en.indexOf("Day 3/7 · step 3/3") !== -1 && !/journal\.|\{|\}|undefined|NaN|décembre/.test(en), en);
  X.definirLangue("fr");


  bloc("Journal : etat vide et longues listes");

  var mz = monde({ stockage: {} });
  mz.ctx.Journal.ouvrir();
  var tz = mz.statiques["journal-corps"].textContent;
  verifie("aucune donnee : 'Aucune breche conquise pour l'instant', soigne, sans sections vides",
          mz.ctx.Journal.etat().vide === true && tz.indexOf("Aucune brèche conquise pour l'instant") !== -1 &&
          tz.indexOf("décembre 2026") === 0 && tz.indexOf("Brèches possédées ce mois-ci : 0") !== -1 &&
          tz.indexOf("Victoires") === -1 && tz.indexOf("Brèches en cours") === -1 &&
          mz.statiques["journal-corps"].innerHTML.indexOf('class="journal-etat-vide"') !== -1, tz);
  verifie("aucune donnee : rien n'est cree dans le stockage", Object.keys(mz.stockage).length === 0 && mz.ecritures.length === 0,
          Object.keys(mz.stockage).join(","));
  var mc = monde({ stockage: { echos_breches_v1: "{pas du json" } });
  var errC = null;
  try { mc.ctx.Journal.ouvrir(); } catch (x) { errC = x; }
  verifie("sauvegarde corrompue : l'etat vide, sans exception, sans reecriture",
          errC === null && mc.statiques["journal-corps"].textContent.indexOf("Aucune brèche conquise") !== -1 &&
          mc.stockage.echos_breches_v1 === "{pas du json" && mc.ecritures.length === 0);

  var longues = [];
  for (var q = 0; q < base.JOURNAL_HISTORIQUE_AFFICHE + 3; q++) {
    longues.push({ saison: "2026-12", arene_id: "way/" + q, jour: base.jourDeLaDate(2026, 12, 1) - q, cran: 0,
                   role: "a", espece: "palantir", multiplicateur: 1 });
  }
  var ml = monde({ stockage: { echos_breches_v1: JSON.stringify({ saison: "2026-12", breches: [], journal: longues,
                                                                   trophees: [], saisons_passees: [] }) } });
  ml.ctx.Journal.ouvrir();
  var cl = ml.statiques["journal-corps"].innerHTML;
  verifie("un long historique : les 100 plus recentes, puis le compte des autres",
          base.JOURNAL_HISTORIQUE_AFFICHE === 100 && cl.split('class="journal-element"').length - 1 === 100 &&
          ml.statiques["journal-corps"].textContent.indexOf("… et 3 victoire(s) plus ancienne(s).") !== -1);


  bloc("Journal : lecture seule");

  m.ecritures.length = 0;      // definirLangue, plus haut, a sauve la langue : ce n'est pas le journal
  var stAvant = JSON.stringify(m.stockage);
  X.Aide.ouvrir();
  X.Journal.ouvrir(); X.Journal.etat(); X.Journal.fermer(); X.Journal.ouvrir();
  verifie("ouvrir, lire, fermer, rouvrir : aucune ecriture, stockage identique",
          m.ecritures.length === 0 && JSON.stringify(m.stockage) === stAvant, m.ecritures.join(","));

  // Une sauvegarde de novembre lue le 20 decembre : la bascule est calculee, pas ecrite.
  var mn = monde({ stockage: { echos_breches_v1: novembre } });
  mn.ctx.Journal.ouvrir();
  var en2 = mn.ctx.Journal.etat(), tn = mn.statiques["journal-corps"].textContent;
  verifie("sauvegarde de novembre lue en decembre : on voit decembre, a zero, avec le trophee de saison",
          en2.mois === "2026-12" && en2.possedees === 0 && en2.actives.length === 0 && en2.victoires.length === 8 &&
          en2.trophees.saisons.length === 1 && tn.indexOf("décembre 2026") === 0 && tn.indexOf("Aucune brèche en cours.") !== -1, tn);
  verifie("... et la sauvegarde de novembre n'est pas touchee (le jeu basculera lui-meme)",
          mn.stockage.echos_breches_v1 === novembre && mn.ecritures.length === 0 && JSON.parse(mn.stockage.echos_breches_v1).saison === "2026-11");

  var code = source("js/journal.js").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  verifie("js/journal.js n'appelle aucune fonction qui ecrit",
          !/setItem|removeItem|\.clear\(|sauverBreches|sauverJoueur|preparer\(|victoire\(|simulerVictoire|effacerTest/.test(code));

  // La cle : la vraie hors mode test ; celle du mode test quand il est actif.
  var autre = JSON.stringify({ saison: "2026-12", breches: [], journal: [], trophees: [], saisons_passees: [] });
  var mr = monde({ stockage: { echos_breches_v1: dec, echos_breches_test_v1: autre } });
  var mt = monde({ modeTest: true, brechesTest: true, actif: false,
                   stockage: { echos_breches_v1: dec, echos_breches_test_v1: autre } });
  verifie("la vraie partie lit echos_breches_v1 ; le mode test (Breches : Oui) lit sa propre cle",
          mr.ctx.Journal.etat().victoires.length === 18 && mt.ctx.Journal.visible() === true &&
          mt.ctx.Journal.etat().vide === true && mt.ecritures.length === 0);


  bloc("Journal : mise en page iPhone");

  var css = source("css/style.css");
  function regle(sel) {
    var i = css.indexOf(sel + " {");
    return i === -1 ? "" : css.slice(i, css.indexOf("}", i));
  }
  verifie("le corps defile en hauteur seulement, les mots longs passent a la ligne",
          /overflow-x:\s*hidden/.test(regle("#journal-corps")) && /overflow-y:\s*auto/.test(regle("#journal-corps")) &&
          /overflow-wrap:\s*anywhere/.test(regle("#journal-corps")), regle("#journal-corps"));
  verifie("la carte tient dans 390 px : largeur 100 %, au plus 420 px, marges comprises",
          /width:\s*100%/.test(regle("#journal-carte")) && /max-width:\s*420px/.test(regle("#journal-carte")) &&
          /box-sizing:\s*border-box/.test(regle("#journal-carte")) && /box-sizing:\s*border-box/.test(regle("#journal")));
  verifie("zones de toucher d'au moins 44 px : bouton Journal, Fermer, chaque ligne",
          /min-height:\s*44px/.test(regle("#btn-aide-journal")) && /min-height:\s*44px/.test(regle("#btn-fermer-journal")) &&
          /min-height:\s*44px/.test(regle(".journal-element")));
  verifie("mode sombre : fond sombre, texte clair",
          /background:\s*#14101a/.test(regle("#journal-carte")) && /color:\s*#ddd/.test(regle("#journal-carte")));
}


module.exports = { lancerTestsJournal: lancerTestsJournal };
