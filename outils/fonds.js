/* ============================================================
   LE GENERATEUR DES FONDS DE COMBAT

   A lancer depuis le dossier du projet :
     node outils/fonds.js

   Ecrit assets/decors/parc.svg, temple.svg, monument.svg et
   metro.svg : 320 x 240 (4:3), aplats seulement, un horizon net,
   formes posees sur une grille de 4 px (effet "pixel" une fois
   agrandi). Le centre et le bas restent peu charges : les cartes
   des monstres et l'interface s'y posent.

   Premiere version volontairement simple : on la remplacera par de
   vrais dessins (voir FONDS_COMPTE_RENDU.md). Relancer ce script
   ecrase les quatre fichiers.
   ============================================================ */

var fs = require("fs");
var path = require("path");

var L = 320, H = 240;

/* La marque des fichiers generes. verifier/fonds.js ne compare au
   generateur que les fichiers qui la portent : ton propre dessin,
   sans elle, n'est pas compare au generateur. */
var MARQUE = "<!-- genere par outils/fonds.js -->";

// Un rectangle plein. Tout est arrondi a la grille de 4 px.
function g(v) { return Math.round(v / 4) * 4; }
function r(x, y, w, h, c) {
  return '<rect x="' + g(x) + '" y="' + g(y) + '" width="' + g(w) + '" height="' + g(h) + '" fill="' + c + '"/>';
}
// Un polygone plein (points deja sur la grille).
function p(points, c) {
  return '<polygon points="' + points.map(function (q) { return g(q[0]) + "," + g(q[1]); }).join(" ") +
         '" fill="' + c + '"/>';
}

function svg(titre, corps) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + L + '" height="' + H +
         '" viewBox="0 0 ' + L + ' ' + H + '" shape-rendering="crispEdges">\n' +
         MARQUE + '\n<title>' + titre + '</title>\n' + corps.join("\n") + '\n</svg>\n';
}

// Un arbre en "pixels" : tronc, puis trois etages de feuillage.
function arbre(x, y, t, fonce, clair) {
  return [
    r(x + t * 0.4, y + t * 1.6, t * 0.4, t * 0.9, "#6b4a2b"),
    r(x, y + t * 0.8, t * 1.2, t * 0.9, fonce),
    r(x + t * 0.2, y + t * 0.3, t * 0.8, t * 0.7, fonce),
    r(x + t * 0.4, y, t * 0.4, t * 0.4, fonce),
    r(x + t * 0.2, y + t * 0.9, t * 0.3, t * 0.3, clair),
    r(x + t * 0.4, y + t * 0.4, t * 0.2, t * 0.2, clair)
  ].join("\n");
}

function parc() {
  var c = [];
  c.push(r(0, 0, L, 152, "#a6dcf0"));                  // ciel
  c.push(r(28, 20, 40, 8, "#ffffff"), r(36, 12, 20, 8, "#ffffff"));   // nuages
  c.push(r(232, 32, 48, 8, "#ffffff"), r(244, 24, 24, 8, "#ffffff"));
  c.push(r(268, 8, 20, 20, "#fff2a8"));                // soleil
  c.push(p([[0, 152], [0, 128], [60, 112], [120, 128], [180, 116], [248, 124], [320, 108], [320, 152]], "#8acb84"));
  c.push(r(0, 152, L, 88, "#5fae55"));                 // sol (horizon net a 152)
  c.push(r(0, 152, L, 4, "#4e9a46"));
  c.push(p([[144, 240], [152, 152], [168, 152], [176, 240]], "#d8c48c"));   // allee
  c.push(arbre(4, 64, 40, "#2f7d3a", "#4fa457"));
  c.push(arbre(52, 88, 28, "#367f3e", "#58ad5c"));
  c.push(arbre(264, 60, 44, "#2f7d3a", "#4fa457"));
  c.push(arbre(232, 92, 26, "#367f3e", "#58ad5c"));
  c.push(r(20, 200, 8, 4, "#4e9a46"), r(272, 212, 8, 4, "#4e9a46"), r(88, 224, 8, 4, "#4e9a46"));
  return svg("Parc", c);
}

function temple() {
  var c = [];
  c.push(r(0, 0, L, 148, "#f3d9a8"));                  // ciel du soir
  c.push(p([[0, 148], [0, 104], [48, 76], [96, 112], [136, 96], [184, 120], [240, 84], [288, 108], [320, 96], [320, 148]], "#d9b98a"));
  // Le toit courbe : deux pans, les coins releves.
  c.push(p([[72, 60], [96, 52], [224, 52], [248, 60], [240, 68], [80, 68]], "#3b3a4a"));
  c.push(p([[92, 52], [116, 36], [204, 36], [228, 52]], "#46455a"));
  c.push(p([[64, 52], [76, 60], [72, 64]], "#3b3a4a"), p([[256, 52], [244, 60], [248, 64]], "#3b3a4a"));
  c.push(r(84, 68, 152, 8, "#b8322a"));                // poutre
  c.push(r(96, 76, 128, 64, "#7a2a24"));               // l'ombre sous le toit
  [96, 132, 176, 212].forEach(function (x) { c.push(r(x, 76, 12, 72, "#c8392c")); });   // piliers rouges
  c.push(r(84, 140, 152, 8, "#8d877c"));               // marche
  c.push(r(0, 148, L, 92, "#b9b3a6"));                 // sol de pierre (horizon a 148)
  for (var y = 164; y < H; y += 20) c.push(r(0, y, L, 4, "#a59f93"));
  [40, 120, 200, 280].forEach(function (x) { c.push(r(x, 148, 4, 92, "#aaa498")); });
  c.push(r(20, 112, 16, 36, "#8d877c"), r(16, 104, 24, 8, "#6f6a61"));   // lanternes de pierre
  c.push(r(284, 112, 16, 36, "#8d877c"), r(280, 104, 24, 8, "#6f6a61"));
  return svg("Temple", c);
}

function monument() {
  var c = [];
  c.push(r(0, 0, L, 156, "#cfe4f2"));                  // ciel
  c.push(r(40, 24, 32, 8, "#ffffff"), r(248, 40, 36, 8, "#ffffff"));
  // La ville au loin, en aplat pale.
  c.push(r(0, 128, 36, 28, "#b3c6d3"), r(36, 116, 28, 40, "#a9bdcb"), r(64, 132, 40, 24, "#b3c6d3"));
  c.push(r(216, 124, 36, 32, "#b3c6d3"), r(252, 112, 28, 44, "#a9bdcb"), r(280, 132, 40, 24, "#b3c6d3"));
  // La grande tour : un socle, un fut, un sommet en pointe.
  c.push(r(132, 136, 56, 20, "#7d7f8c"));
  c.push(r(144, 64, 32, 72, "#8e909e"));
  c.push(r(148, 64, 8, 72, "#a2a4b1"));
  c.push(r(140, 56, 40, 8, "#7d7f8c"));
  c.push(p([[148, 56], [160, 8], [172, 56]], "#8e909e"));
  c.push(r(0, 156, L, 84, "#ddd2bd"));                 // sol de dalles (horizon a 156)
  for (var y = 172; y < H; y += 20) c.push(r(0, y, L, 4, "#cbbfa8"));
  for (var x = 0; x < L; x += 40) c.push(r(x + (x % 80 ? 0 : 20), 156, 4, 84, "#cbbfa8"));
  return svg("Monument", c);
}

function metro() {
  var c = [];
  c.push(r(0, 0, L, 24, "#1d232c"));                   // plafond
  c.push(r(0, 12, L, 4, "#f4efc6"));                   // la ligne de lumiere
  c.push(r(0, 16, L, 4, "#c9c49e"));
  c.push(r(0, 24, L, 112, "#2e3a48"));                 // mur
  for (var y = 40; y < 136; y += 16) c.push(r(0, y, L, 4, "#344252"));   // carrelage
  c.push(r(0, 84, L, 8, "#3f7fb0"));                   // bandeau de ligne
  c.push(r(120, 44, 80, 20, "#e6e1c8"), r(124, 48, 72, 12, "#2e3a48"));   // panneau
  [24, 116, 196, 288].forEach(function (x) { c.push(r(x, 24, 16, 124, "#4a5668"), r(x, 24, 4, 124, "#5a6678")); });
  c.push(r(0, 136, L, 12, "#15191f"));                 // la voie, au fond
  c.push(r(0, 148, L, 92, "#878c94"));                 // le quai (horizon a 148)
  c.push(r(0, 148, L, 8, "#e3c246"));                  // ligne de securite
  for (var x = 0; x < L; x += 32) c.push(r(x, 172, 4, 68, "#7c8189"));
  return svg("Metro", c);
}

var FONDS = { parc: parc, temple: temple, monument: monument, metro: metro };

function generer() {
  var dossier = path.join(__dirname, "..", "assets", "decors");
  var bilan = [];
  Object.keys(FONDS).forEach(function (type) {
    var contenu = FONDS[type]();
    fs.writeFileSync(path.join(dossier, type + ".svg"), contenu);
    bilan.push(type + ".svg : " + contenu.length + " octets");
  });
  return bilan;
}

if (require.main === module) {
  generer().forEach(function (l) { console.log(l); });
}

module.exports = { FONDS: FONDS, generer: generer, MARQUE: MARQUE };
