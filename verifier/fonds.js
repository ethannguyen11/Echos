/* ============================================================
   LES TESTS DES FONDS DE COMBAT
   Lances par node verifier.js (section 11). Ne tournent pas dans
   le navigateur. Ils utilisent le faux navigateur de
   verifier/parcours.js (creerMonde, creerElement).

   Ce qu'on controle :
     - chaque type de lieu a un fond, le fichier existe, pese au plus
       FOND_POIDS_MAX_KO Ko, fait 320 x 240, sans degrade ni script,
       et outils/fonds.js le regenere a l'identique ;
     - la table FONDS_OUBLI couvre restaure et tous les niveaux de
       poche, du plus vif au plus terne ; le filtre et le choix de
       l'etat (gate break, defaut) ;
     - la pose, le repli (image absente ou en echec), sans exception ;
     - le branchement dans l'ecran a plusieurs, l'ancien ecran
       inchange, le prechargement ;
     - l'apercu du mode test, visible seulement en mode test ;
     - les textes bilingues, aucune cle de sauvegarde touchee, les
       contrastes de lisibilite (pire cas : un fond blanc).

   Chaque test doit pouvoir ECHOUER : verifier/mutations-fonds.js
   abime une ligne a la fois et controle qu'au moins un test d'ici
   passe au rouge :
     node verifier/mutations-fonds.js
   ============================================================ */

var parcours = require("./parcours.js");
var fs = require("fs"), path = require("path"), vm = require("vm");

var RACINE = path.join(__dirname, "..");
var TYPES = ["parc", "temple", "monument", "metro"];

function lancerTestsFonds(options) {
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

  /* Un monde avec tous les elements de la page, Ico et l'aide, le
     mode test allume (o.modeTest === false pour l'eteindre) et une
     equipe de deux Echos. #c3-fond est rattache a #combat3, comme
     dans la page. */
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
    var S = m.statiques;
    if (S["c3-fond"] && S.combat3) S["c3-fond"].parentNode = S.combat3;
    if (S["apercu-fonds-fond"] && S["apercu-fonds-scene"]) S["apercu-fonds-fond"].parentNode = S["apercu-fonds-scene"];
    if (S["mt-chapitre"]) S["mt-chapitre"].options = [parcours.creerElement("option")];
    ["js/ico.js", "js/aide.js"].forEach(function (f) {
      vm.runInContext(source(f), m.ctx, { filename: f });
    });
    var X = m.ctx;
    X.chargerJoueur();
    X.MODE_TEST = o.modeTest !== false;
    X.collection = {};
    X.equipe = [];
    [["hinezumi", 15], ["jinchan", 3]].forEach(function (e) { X.ajouterAlaCollection(e[0], e[1]); });
    X.sauverJoueur();
    X.majFiche();
    if (X.MODE_TEST) X.ModeTest.preparerPanneau();
    X.Ecran3.pourTests.reglerAlea(function () { return 0; });
    return m;
  }

  try {
    tester(monde, bloc, verifie, source);
  } catch (e) {
    verifie("les tests des fonds vont au bout sans exception", false,
            String(e && e.stack || e).split(/\r?\n/).slice(0, 3).join(" "));
  }
  return resultats;
}


/* ------------------------------------------------------------
   OUTILS
   ------------------------------------------------------------ */

function lieu(categorie, fictif) {
  return { id: "test/fond/" + categorie, lat: 48.85, lon: 2.35, nom: "Lieu d'essai", lieu: "Lieu",
           categorie: categorie, espece: "chiguo", niveau: 3, figement: 0,
           capture: false, dissipe: false, fictif: !!fictif };
}
function clic(b) { b.declencher("click", { target: null, stopPropagation: function () {} }); }
function etat3(m) { return m.ctx.Ecran3.pourTests.etat(); }
function imageDe(boite) {
  return boite.enfants.filter(function (e) { return e.className === "fond-img"; })[0] || null;
}
function voileDe(boite) {
  return boite.enfants.filter(function (e) { return e.className === "fond-brouillard"; })[0] || null;
}
function vide(boite) { return boite.enfants.length === 0 && boite.style.display === "none"; }

// Avance jusqu'a la main ou la fin.
function attendreMain(m) {
  for (var i = 0; i < 400; i++) {
    var e = etat3(m);
    if (!e || e.phase === "commande" || e.phase === "fin") return e;
    m.horloge.avancer(250);
  }
  return etat3(m);
}

// Joue en attaquant jusqu'a la fin, puis attend le recit de fin.
function finir(m) {
  for (var i = 0; i < 300; i++) {
    var e = attendreMain(m);
    if (!e || e.phase === "fin") break;
    clic(e.cmd.attaquer);
    if (e.phase === "ciblage") clic(e.cartes[e.cibles[0]].racine);
  }
  m.horloge.avancer(120000);
  return etat3(m);
}

// Les dimensions d'un fond : attributs du SVG, ou en-tete du PNG.
function dimensions(fichier) {
  var b = fs.readFileSync(fichier);
  if (/\.png$/i.test(fichier)) return { l: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  var s = b.toString("utf8");
  var l = /<svg[^>]*\bwidth="(\d+)"/.exec(s), h = /<svg[^>]*\bheight="(\d+)"/.exec(s);
  return { l: l ? Number(l[1]) : 0, h: h ? Number(h[1]) : 0 };
}

// Contraste WCAG entre deux couleurs [r, g, b] (0 a 255).
function luminance(c) {
  var v = c.map(function (x) {
    x /= 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
function contraste(a, b) {
  var la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
// Un voile rgba() pose sur du blanc pur (le pire cas).
function surBlanc(rgba) {
  var m = /rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/.exec(rgba);
  if (!m) return [255, 255, 255];
  var a = Number(m[4]);
  return [1, 2, 3].map(function (i) { return Number(m[i]) * a + 255 * (1 - a); });
}
// La valeur d'une propriete dans le bloc CSS d'un selecteur exact.
function regle(css, selecteur, propriete) {
  var i = css.indexOf(selecteur + " {");
  if (i === -1) return null;
  var bloc = css.slice(i, css.indexOf("}", i));
  // La derniere declaration gagne, comme dans le navigateur.
  var re = new RegExp("(?:^|[;{\\s])" + propriete + ":\\s*([^;]+);", "g"), m, dernier = null;
  while ((m = re.exec(bloc))) dernier = m[1].trim();
  return dernier;
}


/* ------------------------------------------------------------
   LES TESTS
   ------------------------------------------------------------ */

function tester(monde, bloc, verifie, source) {
  var m, X, S;

  // --- Les fichiers ---
  bloc("Fonds : les fichiers");
  X = monde().ctx;
  verifie("chaque type de lieu (et seulement eux) a un fond, au chemin assets/decors/<type>.svg ou .png",
          Object.keys(X.DECORS_3D).sort().join(",") === TYPES.slice().sort().join(",") &&
          TYPES.every(function (t) {
            return new RegExp("^assets/decors/" + t + "\\.(svg|png)$").test(X.DECORS_3D[t].image);
          }),
          TYPES.map(function (t) { return t + "=" + X.DECORS_3D[t].image; }).join(" "));
  verifie("le poids maximal est de 40 Ko, la resolution 320 x 240 (4:3)",
          X.FOND_POIDS_MAX_KO === 40 && X.FOND_LARGEUR === 320 && X.FOND_HAUTEUR === 240,
          X.FOND_POIDS_MAX_KO + " / " + X.FOND_LARGEUR + "x" + X.FOND_HAUTEUR);
  var fautes = [];
  TYPES.forEach(function (t) {
    var rel = String(X.DECORS_3D[t].image);
    var f = path.join(RACINE, rel);
    if (!fs.existsSync(f)) { fautes.push(t + " : absent"); return; }
    if (/\.svg$/.test(f)) {
      // Lu par source() : la preuve par mutations peut l'abimer.
      var s = source(rel);
      var ko = Buffer.byteLength(s, "utf8") / 1024;
      if (ko > X.FOND_POIDS_MAX_KO) fautes.push(t + " : " + ko.toFixed(1) + " Ko");
      var l = /<svg[^>]*\bwidth="(\d+)"/.exec(s), h = /<svg[^>]*\bheight="(\d+)"/.exec(s);
      if (!l || !h || Number(l[1]) !== X.FOND_LARGEUR || Number(h[1]) !== X.FOND_HAUTEUR) {
        fautes.push(t + " : " + (l && l[1]) + "x" + (h && h[1]));
      }
      if (/Gradient|<script|<image|href=|<filter/i.test(s)) fautes.push(t + " : degrade, script ou lien");
      if (s.indexOf('shape-rendering="crispEdges"') === -1) fautes.push(t + " : contours lisses");
    } else {
      var kob = fs.statSync(f).size / 1024;
      if (kob > X.FOND_POIDS_MAX_KO) fautes.push(t + " : " + kob.toFixed(1) + " Ko");
      var d = dimensions(f);
      if (d.l !== X.FOND_LARGEUR || d.h !== X.FOND_HAUTEUR) fautes.push(t + " : " + d.l + "x" + d.h);
    }
  });
  verifie("les 4 fichiers existent, pesent au plus 40 Ko, font 320 x 240, sans degrade, script ni lien",
          fautes.length === 0, fautes.join(" | "));
  // Le generateur, lu par source() lui aussi, execute a part.
  var gen = { exports: {} };
  new Function("module", "exports", "require", "__dirname", source("outils/fonds.js"))(
    gen, gen.exports, require, path.join(RACINE, "outils"));
  gen = gen.exports;
  // Seuls les fichiers qui portent la marque du generateur sont
  // compares : un dessin a toi (sans la marque) n'est pas concerne.
  var generes = TYPES.filter(function (t) {
    var rel = "assets/decors/" + t + ".svg";
    return fs.existsSync(path.join(RACINE, rel)) && !!gen.MARQUE && source(rel).indexOf(gen.MARQUE) !== -1;
  });
  var ecarts = generes.filter(function (t) {
    var rel = "assets/decors/" + t + ".svg";
    return !gen.FONDS || !gen.FONDS[t] ||
           source(rel).replace(/\r\n/g, "\n") !== gen.FONDS[t]().replace(/\r\n/g, "\n");
  });
  verifie("outils/fonds.js regenere a l'identique chaque fichier marque comme genere (" + generes.length + " sur 4)",
          ecarts.length === 0, ecarts.join(",") + " / generes : " + generes.join(","));

  // --- Les palettes d'Oubli ---
  bloc("Fonds : les palettes d'Oubli");
  var ordre = X.FONDS_OUBLI_ORDRE;
  var attendu = ["restaure"].concat(Object.keys(X.POCHES_NIVEAUX));
  verifie("la table couvre restaure et chaque niveau de poche (leger, profond, critique), dans cet ordre",
          ordre.join(",") === "restaure,leger,profond,critique" &&
          attendu.join(",") === ordre.join(",") &&
          Object.keys(X.GATE_BREAK).every(function (n) { return ordre.indexOf(n) !== -1; }) &&
          Object.keys(X.FONDS_OUBLI).sort().join(",") === ordre.slice().sort().join(","),
          ordre.join(",") + " / " + Object.keys(X.FONDS_OUBLI).join(","));
  var champs = ordre.map(function (n) { return X.FONDS_OUBLI[n]; });
  var bornes = champs.every(function (f) {
    return f && f.saturation >= 0 && f.saturation <= 2 && f.luminosite > 0 && f.luminosite <= 2 &&
           f.brouillard >= 0 && f.brouillard < 1 && f.teinte >= 0 && f.teinte <= 90;
  });
  var monotone = true;
  for (var i = 1; i < champs.length; i++) {
    var a = champs[i - 1], b = champs[i];
    if (!(b.saturation < a.saturation && b.luminosite < a.luminosite &&
          b.brouillard > a.brouillard && b.teinte > a.teinte)) monotone = false;
  }
  verifie("valeurs bornees, et chaque niveau plus terne, plus sombre, plus froid et plus voile que le precedent",
          bornes && monotone, JSON.stringify(X.FONDS_OUBLI));
  verifie("restaure : couleurs vives (saturation >= 1), aucun voile",
          champs[0].saturation >= 1 && champs[0].brouillard === 0 && champs[0].teinte === 0);
  verifie("le defaut documente est leger, et le brouillard est bleu-gris (#8fa3b8)",
          X.FOND_OUBLI_DEFAUT === "leger" && X.FOND_BROUILLARD_COULEUR === "#8fa3b8",
          X.FOND_OUBLI_DEFAUT + " / " + X.FOND_BROUILLARD_COULEUR);
  var F = X.Fonds;
  var fc = F.filtre("critique");
  verifie("le filtre de critique : saturate(0.15) hue-rotate(30deg) brightness(0.75), voile 0.4",
          fc.css === "saturate(0.15) hue-rotate(30deg) brightness(0.75)" && fc.brouillard === 0.4,
          JSON.stringify(fc));
  verifie("un etat inconnu prend le filtre du defaut",
          F.filtre("nimporte").css === F.filtre("leger").css && F.filtre(undefined).css === F.filtre("leger").css);
  var malus = [0, 1, 2, 3, 4, 5, 99, -1, NaN, "3", null].map(function (v) { return F.niveauDuMalus(v); });
  verifie("gate break -> etat : 0 rien, 1-2 leger, 3-4 profond, 5 et plus critique, absurde rien",
          JSON.stringify(malus) === JSON.stringify([null, "leger", "leger", "profond", "profond", "critique",
                                                    "critique", null, null, "profond", null]),
          JSON.stringify(malus));
  verifie("sans gate break, l'etat d'un combat est le defaut (leger) ; avec, celui du gate break",
          F.niveauOubli(0) === "leger" && F.niveauOubli(5) === "critique" && F.niveauOubli(1) === "leger");
  X.FOND_OUBLI_DEFAUT = "inconnu";
  verifie("un defaut mal ecrit dans config.js retombe sur restaure", F.niveauOubli(0) === "restaure", F.niveauOubli(0));

  // --- La pose et le repli ---
  bloc("Fonds : la pose et le repli");
  m = monde(); X = m.ctx; S = m.statiques; F = X.Fonds;
  var boite = S["c3-fond"];
  var pose = F.poser(boite, "temple", "profond");
  var img = imageDe(boite), voile = voileDe(boite);
  verifie("poser : l'image du type, le filtre de l'etat, le voile, la boite visible, l'ecran marque",
          pose === true && !!img && img.src === "assets/decors/temple.svg" &&
          img.style.filter === "saturate(0.45) hue-rotate(18deg) brightness(0.85)" &&
          !!voile && voile.style.opacity === "0.25" && voile.style.background === "#8fa3b8" &&
          boite.style.display === "block" && S.combat3.classList.contains("avec-fond") &&
          boite.enfants.length === 2,
          JSON.stringify({ src: img && img.src, f: img && img.style.filter, o: voile && voile.style.opacity }));
  var echec = 0;
  F.poser(boite, "parc", "leger", function () { echec++; });
  imageDe(boite).onerror();
  verifie("l'image echoue : le fond est retire, l'ecran redevient celui d'avant, et on le signale",
          vide(boite) && !S.combat3.classList.contains("avec-fond") && echec === 1);
  F.poser(boite, "metro", "leger");
  F.poser(boite, "parc", "leger");
  verifie("poser deux fois ne laisse qu'un fond", boite.enfants.length === 2 && imageDe(boite).src === "assets/decors/parc.svg");
  verifie("un type inconnu ou absent : rien n'est pose",
          F.poser(boite, "piscine", "leger") === false && vide(boite) &&
          F.poser(boite, null, "leger") === false && vide(boite) && !S.combat3.classList.contains("avec-fond"));
  X.DECORS_3D.parc.image = null;
  verifie("image a null dans config.js : rien n'est pose", F.poser(boite, "parc", "leger") === false && vide(boite));
  X.DECORS_3D.parc.image = "assets/decors/parc.svg";
  verifie("poser sans boite ne plante pas", F.poser(null, "parc", "leger") === false);
  var sauve = X.FONDS_OUBLI;
  X.FONDS_OUBLI = null;
  var r1, exc = null;
  try { r1 = F.poserCombat(boite, lieu("parc"), 0); } catch (e) { exc = e; }
  X.FONDS_OUBLI = sauve;
  verifie("poserCombat avec une table abimee : aucune exception, rien de pose", exc === null && r1 === false && vide(boite),
          String(exc));
  var images = [];
  X.Image = function () { images.push(this); };
  var n1 = F.precharger(), n2 = F.precharger();
  verifie("prechargement : les 4 fonds une fois, rien au second appel",
          n1 === 4 && n2 === 0 && images.map(function (i) { return i.src; }).sort().join(",") ===
          TYPES.map(function (t) { return "assets/decors/" + t + ".svg"; }).sort().join(","),
          n1 + " / " + n2);
  verifie("mettreAJourHud (js/carte.js) precharge les fonds, a cote de prechargerEspece",
          /prechargerEspece\(donjonProche\.espece\);\s*\r?\n[^\n]*\r?\n\s*if \(typeof Fonds !== "undefined"\) Fonds\.precharger\(\);/
            .test(source("js/carte.js")));

  // --- Dans le combat a plusieurs ---
  bloc("Fonds : dans le combat a plusieurs");
  m = monde(); X = m.ctx; S = m.statiques;
  X.ModeTest.reglages.multi = true;
  X.Ecran3.lancer(lieu("parc", false), false);
  img = imageDe(S["c3-fond"]);
  verifie("un vrai lieu (parc) : le fond du parc, a l'etat par defaut (leger), sur 62 % de la hauteur",
          X.Ecran3.enCours() && !!img && img.src === "assets/decors/parc.svg" &&
          img.style.filter === X.Fonds.filtre("leger").css && S["c3-fond"].style.height === "62%" &&
          S.combat3.classList.contains("avec-fond"),
          img ? img.src + " " + img.style.filter : "aucune image");
  var e = attendreMain(m);
  img.onerror();
  e = attendreMain(m);
  verifie("l'image echoue en plein combat : fond retire, le combat continue",
          vide(S["c3-fond"]) && !S.combat3.classList.contains("avec-fond") && e && e.phase === "commande",
          e && e.phase);
  e = finir(m);
  if (e && e.cmd && e.cmd.sortie) clic(e.cmd.sortie);
  verifie("a la sortie du combat, le fond est retire", !X.Ecran3.enCours() && vide(S["c3-fond"]));

  m = monde(); X = m.ctx; S = m.statiques;
  X.ModeTest.reglages.multi = true;
  X.malusGateBreak = function () { return 3; };
  X.Ecran3.lancer(lieu("monument", false), false);
  img = imageDe(S["c3-fond"]);
  verifie("une poche profonde cassee a cote (malus 3) : le monument, a l'etat profond",
          !!img && img.src === "assets/decors/monument.svg" && img.style.filter === X.Fonds.filtre("profond").css,
          img ? img.style.filter : "aucune image");

  m = monde(); X = m.ctx; S = m.statiques;
  X.ModeTest.reglages.multi = true;
  X.DECORS_3D.temple.image = null;
  X.Ecran3.lancer(lieu("temple", false), false);
  e = attendreMain(m);
  verifie("un type sans image : pas de fond, le combat s'affiche comme avant",
          X.Ecran3.enCours() && vide(S["c3-fond"]) && !S.combat3.classList.contains("avec-fond") &&
          e && e.phase === "commande");

  m = monde(); X = m.ctx; S = m.statiques;
  X.ModeTest.reglages.multi = false;
  X.Ecran3.lancer(lieu("parc", false), false);
  verifie("l'ancien ecran (1 contre 1) n'a pas de fond", X.combat !== null && !X.Ecran3.enCours() &&
          S["c3-fond"].enfants.length === 0 && S["c3-fond"].style.display !== "block");
  verifie("js/combat.js ne connait pas les fonds", source("js/combat.js").indexOf("Fonds") === -1);

  // --- Le mode test ---
  bloc("Fonds : l'apercu du mode test");
  var html = source("index.html");
  verifie("le bouton est dans le panneau du mode test, l'apercu est un ecran a part",
          /<div id="mode-test">[\s\S]*<button id="btn-apercu-fonds"[\s\S]*<div id="apercu-fonds">/.test(html) &&
          html.indexOf('<div id="c3-fond" class="fond-boite"') !== -1);
  m = monde(); X = m.ctx; S = m.statiques;
  verifie("le bouton du panneau porte son texte", S["btn-apercu-fonds"].textContent === "Fonds de combat",
          S["btn-apercu-fonds"].textContent);
  var avant = JSON.stringify(m.stockage);
  clic(S["btn-apercu-fonds"]);
  var choix = S["apercu-fonds-choix"].innerHTML;
  var c = S["apercu-fonds-oubli"];
  img = imageDe(S["apercu-fonds-fond"]);
  verifie("l'apercu s'ouvre : 6 choix (auto, aucun, 4 fonds), curseur 0 a 3, sur leger",
          S["apercu-fonds"].classList.contains("actif") &&
          (choix.match(/<option /g) || []).length === 6 &&
          ['value="auto">Lieu (auto)', 'value="aucun">Aucun', 'value="parc">Parc', 'value="temple">Temple',
           'value="monument">Monument', 'value="metro">Métro'].every(function (o) { return choix.indexOf(o) !== -1; }) &&
          c.min === "0" && c.max === "3" && c.step === "1" && c.value === "1" &&
          S["apercu-fonds-oubli-texte"].textContent === "Niveau d'Oubli : Léger",
          choix + " | " + c.min + "-" + c.max + " " + c.value);
  verifie("sur auto, l'apercu montre le fond du terrain d'essai (temple), avec la carte et la ligne d'exemple",
          !!img && img.src === "assets/decors/temple.svg" && S["apercu-fonds-etat"].textContent === "" &&
          S["apercu-fonds-nom"].textContent === "Écho d'essai" &&
          S["apercu-fonds-ligne"].textContent.indexOf("lisible") !== -1,
          img ? img.src : "aucune image");
  function choisir(v) { S["apercu-fonds-choix"].value = v; S["apercu-fonds-choix"].declencher("change"); }
  function glisser(v) { c.value = String(v); c.declencher("input"); }
  choisir("metro");
  glisser(3);
  img = imageDe(S["apercu-fonds-fond"]);
  verifie("metro + curseur a 3 : le metro, filtre critique, libelle Critique",
          !!img && img.src === "assets/decors/metro.svg" && img.style.filter === X.Fonds.filtre("critique").css &&
          S["apercu-fonds-oubli-texte"].textContent === "Niveau d'Oubli : Critique" && c.value === "3");
  glisser(0);
  verifie("curseur a 0 : restaure", X.ModeTest.reglages.oubli === "restaure" &&
          imageDe(S["apercu-fonds-fond"]).style.filter === X.Fonds.filtre("restaure").css);
  glisser(99); var haut = X.ModeTest.reglages.oubli;
  glisser(-4); var bas = X.ModeTest.reglages.oubli;
  glisser("abc"); var nimp = X.ModeTest.reglages.oubli;
  verifie("curseur borne (99 -> critique, -4 -> restaure), absurde -> defaut",
          haut === "critique" && bas === "restaure" && nimp === "leger", [haut, bas, nimp].join(","));
  choisir("aucun");
  verifie("Aucun : pas de fond, et l'apercu le dit",
          vide(S["apercu-fonds-fond"]) && S["apercu-fonds-etat"].textContent === "Pas de fond : le combat s'affiche comme avant.");
  choisir("piscine");
  verifie("un choix inconnu revient sur auto", X.ModeTest.reglages.fond === "auto");
  choisir("parc");
  imageDe(S["apercu-fonds-fond"]).onerror();
  verifie("image en echec dans l'apercu : repli, et l'apercu le dit",
          vide(S["apercu-fonds-fond"]) && S["apercu-fonds-etat"].textContent === "Image introuvable : le combat s'affiche comme avant.");
  choisir("monument");
  glisser(3);
  clic(S["btn-apercu-fonds-fermer"]);
  verifie("Fermer ferme l'apercu et retire son fond",
          !S["apercu-fonds"].classList.contains("actif") && vide(S["apercu-fonds-fond"]));
  verifie("l'apercu n'ecrit rien dans la sauvegarde", JSON.stringify(m.stockage) === avant);

  X.ModeTest.reglages.multi = true;
  var dTest = X.ModeTest.donjonDeTest(48.85, 2.35);
  var cles = Object.keys(m.stockage).sort().join(",");
  var joueur = m.stockage.echos_joueur_v5;
  X.Ecran3.lancer(dTest, false);
  img = imageDe(S["c3-fond"]);
  verifie("le terrain d'essai suit l'apercu : monument, critique",
          !!img && img.src === "assets/decors/monument.svg" && img.style.filter === X.Fonds.filtre("critique").css,
          img ? img.src + " " + img.style.filter : "aucune image");
  e = finir(m);
  var finAvecFond = !!imageDe(S["c3-fond"]);
  if (e && e.cmd && e.cmd.sortie) clic(e.cmd.sortie);
  verifie("le fond tient jusqu'a la fin du combat, et la sortie le retire",
          finAvecFond && !X.Ecran3.enCours() && vide(S["c3-fond"]) && !S.combat3.classList.contains("avec-fond"));
  verifie("un combat d'essai avec fond ne cree ni ne modifie aucune cle de sauvegarde",
          Object.keys(m.stockage).sort().join(",") === cles && m.stockage.echos_joueur_v5 === joueur,
          Object.keys(m.stockage).sort().join(","));
  X.ModeTest.reglages.fond = "aucun";
  X.Ecran3.lancer(X.ModeTest.donjonDeTest(48.85, 2.35), false);
  verifie("terrain d'essai sur Aucun : pas de fond", vide(S["c3-fond"]));

  m = monde({ modeTest: false }); X = m.ctx; S = m.statiques;
  X.ModeTest.reglages.fond = "metro";
  X.ModeTest.reglages.oubli = "critique";
  X.ModeTest.ouvrirApercuFonds();
  var ch = X.Fonds.choixCombat(lieu("parc", true), 0);
  verifie("mode test eteint : pas d'apercu, et les reglages du panneau ne comptent plus",
          !S["apercu-fonds"].classList.contains("actif") && X.ModeTest.fondTest() === null &&
          ch.categorie === "parc" && ch.niveau === "leger", JSON.stringify(ch));

  // --- Les textes ---
  bloc("Fonds : les textes");
  m = monde(); X = m.ctx; S = m.statiques;
  var srcLangues = source("js/langues.js");
  var clesFr = [], clesEn = [];
  var coupe = srcLangues.indexOf("en: {");
  srcLangues.replace(/"(fonds\.[a-z.]+)":/g, function (t, k, pos) { (coupe !== -1 && pos > coupe ? clesEn : clesFr).push(k); });
  verifie("chaque texte fonds.* existe en francais et en anglais",
          clesFr.length >= 21 && clesFr.slice().sort().join(",") === clesEn.slice().sort().join(","),
          clesFr.length + " fr / " + clesEn.length + " en");
  var niveaux = X.FONDS_OUBLI_ORDRE.concat(["auto", "aucun"]).concat(TYPES);
  X.definirLangue("en");
  clic(S["btn-apercu-fonds"]);
  var textes = ["apercu-fonds-titre", "apercu-fonds-choix-texte", "apercu-fonds-oubli-texte", "apercu-fonds-note",
                "apercu-fonds-nom", "apercu-fonds-info", "apercu-fonds-ligne", "btn-apercu-fonds-fermer"]
    .map(function (id) { return S[id].textContent; }).concat([S["apercu-fonds-choix"].innerHTML]);
  verifie("en anglais : Battle backgrounds, Oblivion level: Light, Subway... aucune cle brute",
          textes[0] === "Battle backgrounds" && textes[2] === "Oblivion level: Light" &&
          textes[8].indexOf(">Subway<") !== -1 && textes[8].indexOf(">Place (auto)<") !== -1 &&
          textes.every(function (t) { return t && t.indexOf("fonds.") === -1; }) &&
          niveaux.length === 10,
          textes.join(" | "));
  X.definirLangue("fr");

  // --- La lisibilite ---
  bloc("Fonds : la lisibilite");
  var css = source("css/combat3.css");
  verifie("le fond est sous tout le reste, ne recoit aucun toucher, et s'agrandit sans lissage",
          regle(css, "#c3-fond", "z-index") === "0" && regle(css, "#c3-fond", "pointer-events") === "none" &&
          regle(css, ".fond-boite .fond-img", "image-rendering") === "pixelated" &&
          regle(css, "#c3-lieu, #c3-adversaires, #c3-ordre, #c3-equipe, #c3-journal, #c3-commandes", "z-index") === "1");
  var fondCarte = /rgba\(10, 6, 16, ([\d.]+)\) 0, rgba\(10, 6, 16, \1\) 96px/.exec(css);
  var carte = fondCarte ? surBlanc("rgba(10, 6, 16, " + fondCarte[1] + ")") : [255, 255, 255];
  var lieuFond = surBlanc(regle(css, "#combat3.avec-fond #c3-lieu", "background") || "");
  var lieuTexte = regle(css, "#combat3.avec-fond #c3-lieu", "color") || "#000000";
  var jeton = surBlanc(regle(css, "#combat3.avec-fond .c3-jeton:not(.c3-actif)", "background") || "");
  var tourFond = surBlanc(regle(css, "#combat3.avec-fond .c3-tour", "background") || "");
  var tourTexte = regle(css, "#combat3.avec-fond .c3-tour", "color") || "#000000";
  var mesures = {
    nomCarte: contraste(hex("#eeeeee"), carte),
    infoCarte: contraste(hex("#b9b0c8"), carte),
    lieu: contraste(hex(lieuTexte), lieuFond),
    jetonJoueur: contraste(hex("#cfeacf"), jeton),
    jetonEnnemi: contraste(hex("#f0c9c4"), jeton),
    tour: contraste(hex(tourTexte), tourFond)
  };
  var faibles = Object.keys(mesures).filter(function (k) { return !(mesures[k] >= 4.5); });
  verifie("contrastes >= 4,5:1 sur un fond blanc pur (nom et infos des cartes, lieu, jetons, tour)",
          faibles.length === 0,
          Object.keys(mesures).map(function (k) { return k + " " + mesures[k].toFixed(2); }).join(", "));
}

module.exports = { lancerTestsFonds: lancerTestsFonds };

if (require.main === module) {
  lancerTestsFonds().forEach(function (r) {
    console.log((r.ok ? "  OK  " : " ECHEC") + "  " + r.quoi + (r.ok ? "" : "  -> " + r.detail));
  });
}
