/* ============================================================
   LE JOURNAL DES BRECHES (LECTURE SEULE)

   Un ecran ouvert depuis le panneau d'aide "?" (bouton "Journal"),
   montre seulement quand les breches sont allumees
   (BrechesJeu.actif() : BRECHES_PERMANENTES_ACTIF, ou l'interrupteur
   "Breches" du mode test). Il montre :
     - la saison en cours (le mois, et le nom de sa saison) ;
     - le nombre de breches possedees ce mois-ci ;
     - les breches en cours, avec leur jour et leur cran ;
     - l'historique des victoires, du plus recent au plus ancien ;
     - les trophees.

   IL N'ECRIT JAMAIS RIEN. Il lit la cle de BrechesJeu.cle()
   (echos_breches_v1 dans la vraie partie, la cle de test en mode
   test) avec chargerBreches, qui ne fait que localStorage.getItem.
   Si la sauvegarde date d'un mois passe, la bascule est calculee EN
   MEMOIRE (basculerSaison est pure) pour montrer la bonne saison :
   c'est le jeu, plus tard, qui l'enregistrera. Il n'appelle pas
   BrechesJeu.preparer(), qui, lui, peut ecrire.

   Les textes viennent de js/langues.js (cles "journal.*") et sont
   relus a chaque ouverture. Les noms venus des donnees (lieux
   OpenStreetMap) sont echappes avant d'entrer dans la page.

   Depend de js/config.js, js/langues.js, js/especes.js,
   js/saisons.js, js/breches.js et js/brechesjeu.js (au moment de
   l'appel seulement). Ce fichier expose un seul global :
   window.Journal.
   ============================================================ */

window.Journal = (function () {

function echapper(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function visible() {
  return typeof BrechesJeu !== "undefined" && BrechesJeu.actif();
}

function deuxChiffres(n) { return (n < 10 ? "0" : "") + n; }

function nomDuMois(mois) {
  return txt("journal.moisAnnee", { mois: txt("journal.mois." + mois.slice(5, 7)), annee: mois.slice(0, 4) });
}

function dateLisible(jour) {
  var d = dateDuJour(jour);
  return txt("journal.date", { j: d.quantieme, mois: txt("journal.mois." + deuxChiffres(d.mois)), a: d.annee });
}

// Le nom d'un lieu : celui de l'arene si on la connait encore.
function nomLieu(id) {
  if (typeof donjons !== "undefined" && donjons && donjons[id] && donjons[id].nom) return donjons[id].nom;
  var essai = /^test\/breche\/(\d+)$/.exec(String(id));
  if (essai) return txt("journal.lieuEssai", { n: essai[1] });
  return txt("journal.lieuInconnu");
}

function nomEspece(id) {
  return ESPECES[id] && ESPECES[id].nom ? ESPECES[id].nom : String(id);
}

function nomSaison(mois) {
  var s = saisonDuMois(mois, SAISONS_BRECHES);
  if (!s || !s.nom) return "";
  return s.nom[langueCourante()] || s.nom.fr || "";
}

function force(m) { return String(Math.round(m * 100) / 100); }

/* LE MODELE : tout ce que l'ecran montre, sans HTML. Rend null si
   le jour est illisible. Ne lit que le stockage, n'ecrit rien. */
function etat() {
  var jour = BrechesJeu.aujourdhui();
  var mois = moisDuJour(jour);
  if (!mois) return null;
  var d = chargerBreches(BrechesJeu.cle(), mois);
  d = basculerSaison(d, mois, BRECHES_JOUEUR_ID).donnees;     // en memoire seulement

  var actives = [];
  d.breches.forEach(function (b) {
    if (b.possedee) return;
    var cran = cranDuJour(b, jour);
    var e = etapeDuCran(cran);
    if (cran <= 0 || !e) return;
    actives.push({
      areneId: b.arene_id, lieu: nomLieu(b.arene_id),
      jourDuCycle: e.jourDuCycle, role: e.role, cranDuRole: e.cranDuRole,
      multiplicateur: multiplicateurDuCran(cran),
      eteinte: b.dernier_jour !== null && jour <= b.dernier_jour
    });
  });

  // Le plus recent d'abord ; a jour egal, l'ordre d'inscription inverse.
  var victoires = d.journal.map(function (e, i) { return { e: e, i: i }; })
    .sort(function (x, y) { return y.e.jour - x.e.jour || y.i - x.i; })
    .map(function (x) {
      var e = x.e, et = etapeDuCran(e.cran);
      return {
        jour: e.jour, date: dateLisible(e.jour), lieu: nomLieu(e.arene_id), boss: nomEspece(e.espece),
        jourDuCycle: et.jourDuCycle, role: et.role, cranDuRole: et.cranDuRole
      };
    });

  var trophees = { victoires: 0, possessions: [], saisons: [] };
  d.trophees.forEach(function (t) {
    if (t.type === "victoire") trophees.victoires++;
    else if (t.type === "possession") trophees.possessions.push({ jour: t.jour, date: dateLisible(t.jour), lieu: nomLieu(t.arene_id) });
    else if (t.type === "saison") trophees.saisons.push({ saison: t.saison, nom: nomSaison(t.saison), mois: nomDuMois(t.saison), possedees: t.possedees });
  });
  trophees.possessions.sort(function (x, y) { return y.jour - x.jour; });
  trophees.saisons.sort(function (x, y) { return x.saison < y.saison ? 1 : (x.saison > y.saison ? -1 : 0); });

  // La saison des donnees : celle du mois, sauf horloge qui recule
  // (un mois deja passe ne revient jamais, voir basculerSaison).
  return {
    mois: d.saison, moisLisible: nomDuMois(d.saison), nomSaison: nomSaison(d.saison),
    possedees: compterPossedees(d),
    actives: actives,
    victoires: victoires,
    trophees: trophees,
    vide: d.journal.length === 0 && d.trophees.length === 0 && actives.length === 0
  };
}

function ligneCran(jourDuCycle, role, cranDuRole) {
  if (role === "final") return txt("journal.cranFinal", { jour: jourDuCycle, cycle: BRECHES_CYCLE_JOURS });
  return txt("journal.cran", { jour: jourDuCycle, cycle: BRECHES_CYCLE_JOURS, cran: cranDuRole, crans: BRECHES_CRANS_PAR_BOSS });
}

function section(titre, contenu) {
  return '<section class="journal-section"><h3>' + echapper(titre) + "</h3>" + contenu + "</section>";
}

function element(principal, detail) {
  return '<li class="journal-element"><div class="journal-principal">' + echapper(principal) +
         '</div><div class="journal-detail">' + echapper(detail) + "</div></li>";
}

function liste(items) { return '<ul class="journal-liste">' + items.join("") + "</ul>"; }

function vide(texte) { return '<p class="journal-vide">' + echapper(texte) + "</p>"; }

// Le HTML de l'ecran, a partir du modele.
function html(m) {
  var tete = '<div class="journal-saison">' + echapper(m.moisLisible) +
             (m.nomSaison ? " · " + echapper(m.nomSaison) : "") + "</div>" +
             '<div class="journal-compteur">' + echapper(txt("journal.possedees", { n: m.possedees })) + "</div>";

  if (m.vide) {
    return tete + '<div class="journal-etat-vide"><p class="journal-vide-titre">' + echapper(txt("journal.vide")) +
           '</p><p class="journal-vide">' + echapper(txt("journal.videAide", { cycle: BRECHES_CYCLE_JOURS })) + "</p></div>";
  }

  var actives = m.actives.length ? liste(m.actives.map(function (a) {
    var detail = ligneCran(a.jourDuCycle, a.role, a.cranDuRole) + " · " + txt("journal.force", { force: force(a.multiplicateur) }) +
                 (a.eteinte ? " · " + txt("journal.refermee") : "");
    return element(a.lieu, detail);
  })) : vide(txt("journal.aucuneActive"));

  var max = JOURNAL_HISTORIQUE_AFFICHE;
  var historique = m.victoires.length ? liste(m.victoires.slice(0, max).map(function (v) {
    return element(v.date + " · " + v.lieu, v.boss + " · " + ligneCran(v.jourDuCycle, v.role, v.cranDuRole));
  })) + (m.victoires.length > max ? vide(txt("journal.plusAnciennes", { n: m.victoires.length - max })) : "")
    : vide(txt("journal.aucuneVictoire"));

  var t = m.trophees;
  var trophees = '<div class="journal-compteur">' +
                 echapper(txt("journal.tropheesCompte", { v: t.victoires, p: t.possessions.length, s: t.saisons.length })) + "</div>";
  var lignes = t.saisons.map(function (s) {
    return element(txt("journal.tropheeSaison", { mois: s.mois }) + (s.nom ? " · " + s.nom : ""),
                   txt("journal.possedees", { n: s.possedees }));
  }).concat(t.possessions.map(function (p) {
    return element(txt("journal.tropheePossession", { lieu: p.lieu }), p.date);
  }));
  if (lignes.length) trophees += liste(lignes);

  return tete +
         section(txt("journal.actives"), actives) +
         section(txt("journal.historique"), historique) +
         section(txt("journal.trophees"), trophees);
}

function dessiner() {
  elem("journal-titre").textContent = txt("journal.titre");
  elem("btn-fermer-journal").textContent = txt("journal.fermer");
  var m = etat();
  elem("journal-corps").innerHTML = m ? html(m) : vide(txt("journal.vide"));
  return m;
}

function ouvrir() {
  if (!visible()) return;
  dessiner();
  elem("journal").classList.add("actif");
}

function fermer() {
  elem("journal").classList.remove("actif");
}

return {
  visible: visible,
  ouvrir: ouvrir,
  fermer: fermer,

  // Pour verifier/journal.js
  etat: etat,
  echapper: echapper
};

})();
