/* ============================================================
   LES FONDS DE COMBAT (ECRAN A PLUSIEURS)

   Un fond plat par type de lieu (DECORS_3D[type].image, dans
   js/config.js), pose derriere les cartes de js/ecran3.js, agrandi
   sans lissage, et terni selon l'Oubli (FONDS_OUBLI).

   Repli : si le type n'a pas d'image, ou si l'image echoue, le fond
   est retire et l'ecran redevient exactement celui d'avant. Rien
   n'est jamais lance en exception vers l'appelant.

   L'ancien ecran (js/combat.js) n'utilise pas ce fichier.
   Ce fichier expose un seul global : window.Fonds.
   ============================================================ */

window.Fonds = (function () {

var precharges = false;

function possede(objet, cle) {
  return !!objet && typeof cle === "string" && Object.prototype.hasOwnProperty.call(objet, cle);
}


/* ------------------------------------------------------------
   1. QUEL FICHIER, QUEL ETAT
   ------------------------------------------------------------ */

// Le chemin du fond d'un type de lieu, ou null s'il n'y en a pas.
function chemin(categorie) {
  var d = possede(DECORS_3D, categorie) ? DECORS_3D[categorie] : null;
  return d && typeof d.image === "string" && d.image !== "" ? d.image : null;
}

/* Le niveau d'Oubli d'un gate break : celui de GATE_BREAK dont le
   malus est le plus grand sans depasser celui recu. null si le
   malus est nul ou absurde. */
function niveauDuMalus(malus) {
  var m = Number(malus);
  if (!(m > 0) || !isFinite(m)) return null;
  var meilleur = null, plus = -1;
  for (var n in GATE_BREAK) {
    if (!possede(GATE_BREAK, n) || !possede(FONDS_OUBLI, n)) continue;
    var v = GATE_BREAK[n].malus;
    if (v <= m && v > plus) { plus = v; meilleur = n; }
  }
  return meilleur;
}

// L'etat d'Oubli d'un combat : le gate break, sinon le defaut.
function niveauOubli(malus) {
  var n = niveauDuMalus(malus);
  if (n) return n;
  return possede(FONDS_OUBLI, FOND_OUBLI_DEFAUT) ? FOND_OUBLI_DEFAUT : FONDS_OUBLI_ORDRE[0];
}

/* Les valeurs du filtre d'un etat : la chaine CSS et l'opacite du
   brouillard. Un etat inconnu prend FOND_OUBLI_DEFAUT. */
function filtre(niveau) {
  var f = possede(FONDS_OUBLI, niveau) ? FONDS_OUBLI[niveau] : FONDS_OUBLI[FOND_OUBLI_DEFAUT];
  return {
    css: "saturate(" + f.saturation + ") hue-rotate(" + f.teinte + "deg) brightness(" + f.luminosite + ")",
    brouillard: f.brouillard
  };
}

/* Le fond d'un combat : le type du lieu et l'etat d'Oubli. Sur le
   terrain d'essai du mode test, les reglages de l'apercu des fonds
   decident (fond force ou "aucun", etat choisi). */
function choixCombat(donjon, malus) {
  var choix = { categorie: donjon ? donjon.categorie : null, niveau: niveauOubli(malus) };
  if (donjon && donjon.fictif && typeof ModeTest !== "undefined" && ModeTest.actif() && ModeTest.fondTest) {
    var t = ModeTest.fondTest();
    if (t.fond === "aucun") choix.categorie = null;
    else if (t.fond !== "auto") choix.categorie = t.fond;
    if (possede(FONDS_OUBLI, t.oubli)) choix.niveau = t.oubli;
  }
  return choix;
}


/* ------------------------------------------------------------
   2. POSER ET RETIRER
   ------------------------------------------------------------ */

function vider(boite) {
  while (boite.firstChild) boite.removeChild(boite.firstChild);
}

/* Retire le fond : la boite est videe et cachee, et l'ecran perd la
   classe "avec-fond" (les voiles de lisibilite disparaissent avec). */
function retirer(boite) {
  if (!boite) return;
  vider(boite);
  boite.style.display = "none";
  if (boite.parentNode && boite.parentNode.classList) boite.parentNode.classList.remove("avec-fond");
}

/* Pose le fond d'un type dans la boite, terni par l'etat d'Oubli.
   Rend true si une image a ete demandee. Si elle echoue, elle se
   retire seule (repli : l'ecran d'avant), puis siEchec() est appele
   s'il est donne (l'apercu du mode test le dit en clair). */
function poser(boite, categorie, niveau, siEchec) {
  if (!boite) return false;
  retirer(boite);
  var src = chemin(categorie);
  if (!src) return false;

  var f = filtre(niveau);
  var img = document.createElement("img");
  img.className = "fond-img";
  img.alt = "";
  img.style.filter = f.css;
  img.onerror = function () {
    retirer(boite);
    if (typeof siEchec === "function") siEchec();
  };

  var voile = document.createElement("div");
  voile.className = "fond-brouillard";
  voile.style.background = FOND_BROUILLARD_COULEUR;
  voile.style.opacity = String(f.brouillard);

  boite.appendChild(img);
  boite.appendChild(voile);
  boite.style.display = "block";
  if (boite.parentNode && boite.parentNode.classList) boite.parentNode.classList.add("avec-fond");
  img.src = src;
  return true;
}

// Le fond d'un combat de l'ecran a plusieurs. Jamais d'exception.
function poserCombat(boite, donjon, malus) {
  try {
    if (boite) boite.style.height = FOND_HAUTEUR_POURCENT + "%";
    var c = choixCombat(donjon, malus);
    return poser(boite, c.categorie, c.niveau);
  } catch (e) {
    try { retirer(boite); } catch (e2) { /* rien : l'ecran reste celui d'avant */ }
    return false;
  }
}

/* Demande les quatre fonds une fois, pendant la marche (appele par
   mettreAJourHud, js/carte.js, comme prechargerEspece). Un echec ici
   ne fait rien : poser() a son propre repli. */
function precharger() {
  if (precharges) return 0;
  precharges = true;
  if (typeof Image === "undefined") return 0;   // le faux navigateur de verifier.js
  var n = 0;
  Object.keys(DECORS_3D).forEach(function (type) {
    var src = chemin(type);
    if (!src) return;
    var avance = new Image();
    avance.src = src;
    n++;
  });
  return n;
}

return {
  chemin: chemin,
  niveauDuMalus: niveauDuMalus,
  niveauOubli: niveauOubli,
  filtre: filtre,
  choixCombat: choixCombat,
  poser: poser,
  poserCombat: poserCombat,
  retirer: retirer,
  precharger: precharger
};

})();
