/* =====================================================================
   Lautrec en fête · Calendrier de l'avent — logique du site
   Le contenu et les réglages sont dans contenu.js (à la racine).
   ===================================================================== */
(function () {
  "use strict";

  var DONNEES = window.CALENDRIER || { reglages: {}, jours: {} };
  var R = Object.assign({
    annee: new Date().getFullYear(),
    premierJour: 10,
    dernierJour: 24,
    style: "jour",
    ouverture: "grattage",
    fuseau: "Europe/Paris",
    apercuAutorise: true,
  }, DONNEES.reglages || {});
  var JOURS = DONNEES.jours || {};

  var COULEURS = [
    { c: "#C8102E", t: "#fff" },   // rouge occitan
    { c: "#0B7A3E", t: "#fff" },   // vert foncé
    { c: "#FFDD00", t: "#1f2418" },// jaune
    { c: "#2C6E6A", t: "#fff" },   // canard (fanions)
    { c: "#4DB52E", t: "#fff" },   // vert prairie
    { c: "#F07A5A", t: "#fff" },   // corail (fanions)
  ];

  /* Icônes dessinées (trait), viewBox 24×24 */
  var ICONES = {
    biere: '<path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><path d="M4.5 8c0-2 1.6-3 3-2.3C8.3 4 10.6 3.6 11.6 5.2c1.4-.9 3.9-.2 3.6 2.8"/><path d="M8.5 11.5v6M11.5 11.5v6"/>',
    note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    sapin: '<path d="M12 2.5l4 5h-2.5l4 5h-2.5l4 5.5H5l4-5.5H6.5l4-5H8z"/><path d="M12 18v3.5"/>',
    etoile: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4l-5.3 3 1.2-6-4.5-4.1 6-.7z"/>',
    cadeau: '<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M3 7h18v3H3zM12 7v13"/><path d="M12 7C11 4 7 3.5 7 5.5S12 7 12 7zM12 7c1-3 5-3.5 5-1.5S12 7 12 7z"/>',
    flocon: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.6 10.4l3.4-.9-.9-3.4M20.4 13.6l-3.4.9.9 3.4"/>',
    micro: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
    cloche: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0M12 3V2"/>',
    verres: '<path d="M4 4h6l-.6 6a2.4 2.4 0 0 1-4.8 0zM14 4h6l-.6 6a2.4 2.4 0 0 1-4.8 0z"/><path d="M7 12.5V20M17 12.5V20M5 20h4M15 20h4"/><path d="M11 3l1-1.5L13 3"/>',
    guitare: '<path d="M14 10l6-6M18.5 2.5l3 3"/><path d="M13 11a3.5 3.5 0 0 0-5-.5c-1 1-1 2-2 2.5S2.5 14 3 17s4 4.5 7 4 2-3 2.6-4c.5-1 1.5-1 2.4-2a3.5 3.5 0 0 0-.5-5z"/><circle cx="9" cy="15" r="1.4"/>',
    bonnet: '<path d="M5 17c0-7 4-12 10-12 2 0 3 1 3 3-2 0-3 2-3 5"/><rect x="3.5" y="16.5" width="15" height="4" rx="2"/><circle cx="19" cy="9" r="2"/>',
  };
  var ORDRE_ICONES = ["biere", "note", "sapin", "verres", "cadeau", "micro", "flocon", "guitare", "etoile", "cloche", "bonnet"];
  var CADENAS = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';

  function svg(path, cls) {
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  var MOIS = "décembre";
  var JOURS_SEMAINE = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

  /* ---------- Date du jour (fuseau de Paris), aperçu ---------- */
  var params = new URLSearchParams(location.search);
  var apercu = !!window.APERCU || (R.apercuAutorise && params.has("apercu"));
  var dateApercu = (window.APERCU && window.APERCU.date) || params.get("date");
  if (window.APERCU && window.APERCU.style) R.style = window.APERCU.style;
  if (apercu && params.get("style")) R.style = params.get("style");
  if (apercu && params.get("ouverture")) R.ouverture = params.get("ouverture");

  function aujourdHui() {
    if (apercu && dateApercu && /^\d{4}-\d{2}-\d{2}$/.test(dateApercu)) {
      var p = dateApercu.split("-");
      return { a: +p[0], m: +p[1], j: +p[2] };
    }
    try {
      var f = new Intl.DateTimeFormat("fr-CA", { timeZone: R.fuseau, year: "numeric", month: "2-digit", day: "2-digit" });
      var p2 = f.format(new Date()).split("-");
      return { a: +p2[0], m: +p2[1], j: +p2[2] };
    } catch (e) {
      var d = new Date();
      return { a: d.getFullYear(), m: d.getMonth() + 1, j: d.getDate() };
    }
  }
  var AUJ = aujourdHui();

  /* Un jour est disponible si on est le jour même ou après */
  function estDisponible(jour) {
    if (AUJ.a > R.annee) return true;
    if (AUJ.a < R.annee) return false;
    if (AUJ.m < 12) return false;
    return AUJ.j >= jour;
  }
  function estAujourdhui(jour) { return AUJ.a === R.annee && AUJ.m === 12 && AUJ.j === jour; }

  function nomDuJour(jour) {
    var d = new Date(R.annee, 11, jour);
    return JOURS_SEMAINE[d.getDay()] + " " + jour + " " + MOIS;
  }

  /* ---------- Mémoire des cases ouvertes (par visiteur) ---------- */
  var CLE = "lautrec-avent-" + R.annee;
  function lireOuvertes() {
    try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; }
  }
  var ouvertes = lireOuvertes();
  function marquerOuverte(jour) {
    ouvertes[jour] = 1;
    try { localStorage.setItem(CLE, JSON.stringify(ouvertes)); } catch (e) { /* stockage indisponible */ }
  }

  /* ---------- Thème ---------- */
  var racine = document.documentElement;
  racine.setAttribute("data-style", R.style === "jour" ? "jour" : "nuit");
  racine.setAttribute("data-ouverture", R.ouverture === "porte" ? "porte" : "grattage");

  /* ---------- Bandeau d'accueil ---------- */
  function majBandeau() {
    var el = document.getElementById("bandeau");
    var avant = AUJ.a < R.annee || (AUJ.a === R.annee && (AUJ.m < 12 || AUJ.j < R.premierJour));
    var apres = AUJ.a > R.annee || (AUJ.a === R.annee && AUJ.m === 12 && AUJ.j > R.dernierJour);
    if (avant) {
      el.innerHTML = "Patience ! La première case s'ouvre le <strong>" + nomDuJour(R.premierJour) + "</strong>.";
    } else if (apres) {
      el.innerHTML = "Le calendrier est terminé : toutes les cases sont ouvertes. <strong>Joyeuses fêtes !</strong>";
    } else {
      el.innerHTML = "Nous sommes le <strong>" + nomDuJour(AUJ.j) + "</strong>. " +
        (R.ouverture === "porte" ? "Ouvrez" : "Grattez") + " la case du jour et retrouvez les précédentes.";
    }
  }

  /* ---------- Construction de la grille ---------- */
  var grille = document.getElementById("grille");
  var nb = R.dernierJour - R.premierJour + 1;

  function span(colonnes) {
    var reste = (nb - 1) % colonnes;
    return colonnes - reste; // la dernière case remplit la ligne
  }

  function construireGrille() {
    grille.innerHTML = "";
    var s3 = span(3), s4 = span(4);
    for (var jour = R.premierJour; jour <= R.dernierJour; jour++) {
      var i = jour - R.premierJour;
      var coul = COULEURS[i % COULEURS.length];
      var icone = ICONES[ORDRE_ICONES[i % ORDRE_ICONES.length]];
      var dispo = estDisponible(jour);
      var dernier = jour === R.dernierJour;

      var li = document.createElement("li");
      if (dernier) {
        li.style.setProperty("--s3", s3);
        li.style.setProperty("--s4", s4);
        li.className = "derniere";
      }
      var b = document.createElement("button");
      b.type = "button";
      b.className = "case" + (dispo ? "" : " verrouillee") + (estAujourdhui(jour) ? " aujourdhui" : "") +
        (ouvertes[jour] && dispo ? " ouverte" : "");
      b.dataset.jour = jour;
      b.style.setProperty("--c", coul.c);
      b.style.setProperty("--c-texte", coul.t);
      b.setAttribute("aria-label", "Case du " + nomDuJour(jour) + (dispo ? "" : " (verrouillée)"));
      if (!dispo) b.setAttribute("aria-disabled", "true");

      var etiquette = dispo ? (ouvertes[jour] ? "Ouverte" : (R.ouverture === "porte" ? "Ouvrir" : "À gratter")) : "Bientôt";
      if (dernier && !ouvertes[jour]) etiquette = "Dernière case";

      b.innerHTML =
        '<span class="case-fond">' + svg(ICONES.etoile) + "</span>" +
        '<span class="case-porte">' +
          '<span class="case-icone">' + svg(icone) + "</span>" +
          '<span class="case-numero">' + jour + "</span>" +
          '<span class="case-etiquette">' + etiquette + "</span>" +
          (dispo ? "" : '<span class="case-cadenas">' + svg(CADENAS) + "</span>") +
        "</span>";
      if (dernier && s3 > 1) b.classList.add("large");
      b.addEventListener("click", clicCase);
      li.appendChild(b);
      grille.appendChild(li);
    }
  }

  var styleSpan = document.createElement("style");
  styleSpan.textContent =
    ".grille > li.derniere{grid-column:span var(--s3)}" +
    "@media (min-width:700px){.grille > li.derniere{grid-column:span var(--s4)}.grille > li.derniere .case{aspect-ratio:auto;height:100%}}";
  document.head.appendChild(styleSpan);

  function clicCase(e) {
    var b = e.currentTarget;
    var jour = +b.dataset.jour;
    if (!estDisponible(jour)) {
      b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue");
      toast("Patience ! Cette case s'ouvre le " + nomDuJour(jour) + ".");
      return;
    }
    var anim = animationDe(jour);
    if (anim) {
      anim.lancer(jour);
    } else if (R.ouverture === "porte" && !ouvertes[jour]) {
      b.classList.add("ouvre");
      setTimeout(function () {
        b.classList.remove("ouvre");
        ouvrirCarte(jour, true);
      }, 650);
    } else {
      ouvrirCarte(jour, !!ouvertes[jour]);
    }
  }

  /* ---------- Fenêtre d'une case ---------- */
  var carte = document.getElementById("carte");
  var ticket = document.getElementById("ticket");
  var contenu = document.getElementById("ticket-contenu");
  var grattoir = document.getElementById("grattoir");
  var btnDevoiler = document.getElementById("tout-devoiler");
  var jourCourant = null;

  function echapper(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function mettreEnForme(texte) {
    return echapper(texte).split(/\n\s*\n/).map(function (para) {
      return "<p>" + para.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }
  function htmlVideo(v) {
    if (!v || v === "A_REMPLACER") {
      return '<div class="video"><div class="video-attente"><div><span>▶</span>La vidéo s\'affichera ici</div></div></div>';
    }
    if (/\.(mp4|webm|mov)$/i.test(v)) {
      return '<div class="video"><video src="' + echapper(v) + '" controls playsinline preload="metadata"></video></div>';
    }
    return '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v) +
      '" title="Vidéo" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
  }

  var CATEGORIES = { annonce: "Annonce", souvenir: "Souvenir", jeu: "Jeu concours" };

  function remplir(jour) {
    var d = JOURS[jour] || { titre: "Ça arrive !", texte: "La case du jour est en train d'être déposée sous le sapin. Revenez dans quelques minutes !" };
    var h = "<h2 id=\"carte-titre\">" + echapper(d.titre || "") + "</h2>";
    if (d.image) {
      h += "<figure><img src=\"" + echapper(d.image) + "\" alt=\"" + echapper(d.legende || d.titre || "") + "\">" +
        (d.legende ? "<figcaption>" + echapper(d.legende) + "</figcaption>" : "") + "</figure>";
    }
    if (d.video !== undefined) h += htmlVideo(d.video);
    if (d.texte) h += mettreEnForme(d.texte);
    if (d.lien && d.lien.url) {
      h += '<p><a class="bouton bouton-lien" href="' + echapper(d.lien.url) + '" target="_blank" rel="noopener">' +
        echapper(d.lien.texte || "En savoir plus") + "</a></p>";
    }
    contenu.innerHTML = h;
  }

  function ouvrirCarte(jour, dejaDevoile) {
    jourCourant = jour;
    var cat = JOURS[jour] && CATEGORIES[JOURS[jour].categorie];
    document.getElementById("carte-date").innerHTML = "Case du " + nomDuJour(jour) +
      (cat ? ' <span class="categorie categorie-' + JOURS[jour].categorie + '">' + cat + "</span>" : "");
    remplir(jour);
    if (typeof carte.showModal === "function") carte.showModal(); else carte.setAttribute("open", "");
    try { history.replaceState(null, "", location.pathname + location.search + "#jour-" + jour); } catch (e) { /* rien */ }

    if (dejaDevoile || R.ouverture === "porte") {
      devoile(false);
      if (!ouvertes[jour]) { marquerOuverte(jour); majCase(jour); feuArtifice(); }
    } else {
      preparerGrattage();
    }
  }

  function fermerCarte() {
    if (carte.open && typeof carte.close === "function") carte.close(); else carte.removeAttribute("open");
  }
  carte.addEventListener("close", function () {
    rangerAnimations(false);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* rien */ }
    jourCourant = null;
  });
  document.getElementById("carte-fermer").addEventListener("click", fermerCarte);
  carte.addEventListener("click", function (e) { if (e.target === carte) fermerCarte(); });

  function majCase(jour) {
    var b = grille.querySelector('.case[data-jour="' + jour + '"]');
    if (!b) return;
    b.classList.add("ouverte");
    var et = b.querySelector(".case-etiquette");
    if (et) et.textContent = "Ouverte";
  }

  /* ---------- Grattage ---------- */
  var ctx = null, grattage = false, dernierPoint = null, compteur = 0, fini = false;

  function devoile(anime) {
    fini = true;
    ticket.classList.remove("cache");
    ticket.classList.add("devoile");
    btnDevoiler.hidden = true;
    if (anime) {
      grattoir.classList.add("fini");
      setTimeout(function () { grattoir.hidden = true; }, 600);
    } else {
      grattoir.hidden = true;
    }
  }

  function preparerGrattage() {
    fini = false;
    ticket.classList.add("cache");
    ticket.classList.remove("devoile");
    grattoir.hidden = false;
    grattoir.classList.remove("fini");
    btnDevoiler.hidden = false;
    ticket.scrollTop = 0;
    requestAnimationFrame(dessinerCouche);
    var imgs = contenu.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      if (!imgs[i].complete) imgs[i].addEventListener("load", function () { if (!fini && compteur === 0) dessinerCouche(); });
    }
  }

  function dessinerCouche() {
    var r = ticket.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    grattoir.width = Math.max(1, Math.round(r.width * dpr));
    grattoir.height = Math.max(1, Math.round(r.height * dpr));
    ctx = grattoir.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var w = r.width, h = r.height;
    compteur = 0;

    // Fond doré façon ticket à gratter
    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#f7d34a"); g.addColorStop(.35, "#fff1a0");
    g.addColorStop(.6, "#e9b72a"); g.addColorStop(1, "#ffe27a");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Petits flocons et étoiles imprimés
    ctx.strokeStyle = "rgba(120, 80, 0, .25)";
    ctx.lineWidth = 1.5;
    for (var y = 18; y < h; y += 38) {
      for (var x = (y / 38) % 2 ? 14 : 34; x < w; x += 40) {
        flocon(ctx, x, y, 6);
      }
    }
    // Texte central
    ctx.fillStyle = "#0B7A3E";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "28px 'Lilita One', 'Arial Black', sans-serif";
    ctx.fillText("Grattez ici !", w / 2, h / 2 - 12);
    ctx.font = "bold 14px Nunito, system-ui, sans-serif";
    ctx.fillStyle = "#5a4300";
    ctx.fillText("avec le doigt ou la souris", w / 2, h / 2 + 18);
    // Cadre pointillé
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(90, 60, 0, .45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.setLineDash([]);
  }

  function flocon(c, x, y, r) {
    c.beginPath();
    for (var k = 0; k < 3; k++) {
      var a = k * Math.PI / 3;
      c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.stroke();
  }

  function point(e) {
    var r = grattoir.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function gratter(p) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = 42;
    ctx.beginPath();
    var a = dernierPoint || p;
    ctx.moveTo(a.x, a.y); ctx.lineTo(p.x + .01, p.y);
    ctx.stroke();
    dernierPoint = p;
    if (++compteur % 8 === 0) verifier();
  }
  function verifier() {
    var w = grattoir.width, h = grattoir.height;
    var data = ctx.getImageData(0, 0, w, h).data;
    var vides = 0, total = 0, pas = 4 * 24;
    for (var i = 3; i < data.length; i += pas) { total++; if (data[i] < 40) vides++; }
    if (vides / total > 0.5) terminerGrattage();
  }
  function terminerGrattage() {
    if (fini) return;
    devoile(true);
    marquerOuverte(jourCourant);
    majCase(jourCourant);
    feuArtifice();
  }

  grattoir.addEventListener("pointerdown", function (e) {
    if (fini || !ctx) return;
    grattage = true; dernierPoint = null;
    try { grattoir.setPointerCapture(e.pointerId); } catch (er) { /* rien */ }
    gratter(point(e));
  });
  grattoir.addEventListener("pointermove", function (e) { if (grattage && !fini) gratter(point(e)); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) {
    grattoir.addEventListener(t, function () { grattage = false; dernierPoint = null; });
  });
  btnDevoiler.addEventListener("click", terminerGrattage);

  /* ---------- Animations spéciales ----------
     Une case peut avoir « animation: "nom" » : au lieu du grattage, le
     fichier assets/js/animations/nom.js (ajouté le jour de la case) joue
     son animation puis ouvre la case. Sans ce fichier, grattage normal. */
  window.ANIMATIONS = window.ANIMATIONS || {};
  function animationDe(jour) {
    var nom = JOURS[jour] && JOURS[jour].animation;
    if (!nom || reduit) return null;
    return window.ANIMATIONS[nom] || null;
  }
  function rangerAnimations(immediat) {
    for (var nom in window.ANIMATIONS) {
      if (window.ANIMATIONS[nom].ranger) window.ANIMATIONS[nom].ranger(immediat);
    }
  }

  /* ---------- Partage ---------- */
  document.getElementById("partager").addEventListener("click", function () {
    var url = location.origin + location.pathname + "#jour-" + jourCourant;
    var titre = "Calendrier de l'avent de Lautrec en fête · case du " + jourCourant + " décembre";
    if (navigator.share) {
      navigator.share({ title: titre, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { toast("Lien copié !"); }, function () { toast(url); });
    } else {
      toast(url);
    }
  });

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById("toast"), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("visible"); }, 2800);
  }

  /* ---------- Confettis ---------- */
  var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function feuArtifice() {
    if (reduit) return;
    var cols = ["#FFDD00", "#C8102E", "#0B7A3E", "#4DB52E", "#F07A5A", "#7EC8C8", "#ffffff"];
    for (var i = 0; i < 60; i++) {
      var c = document.createElement("i");
      c.className = "confetti";
      c.style.background = cols[i % cols.length];
      document.body.appendChild(c);
      var x0 = window.innerWidth / 2, y0 = window.innerHeight * .45;
      var ang = Math.random() * Math.PI * 2, v = 120 + Math.random() * 220;
      c.animate([
        { transform: "translate(" + x0 + "px," + y0 + "px) rotate(0)", opacity: 1 },
        { transform: "translate(" + (x0 + Math.cos(ang) * v) + "px," + (y0 + Math.sin(ang) * v + 260) + "px) rotate(" + (Math.random() * 720) + "deg)", opacity: 0 }
      ], { duration: 1400 + Math.random() * 800, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = (function (el) {
        return function () { el.remove(); };
      })(c);
    }
  }

  /* ---------- Guirlande lumineuse et fanions ---------- */
  function guirlande() {
    var el = document.getElementById("guirlande");
    var w = el.clientWidth || window.innerWidth, h = 46;
    var cols = ["#FFDD00", "#C8102E", "#7EC8C8", "#4DB52E", "#F07A5A"];
    var n = Math.max(6, Math.round(w / 42));
    var s = '<svg viewBox="0 0 ' + w + " " + h + '">';
    var d = "M0 6";
    var seg = w / 3;
    for (var k = 0; k < 3; k++) d += " Q" + (seg * k + seg / 2) + " 30 " + (seg * (k + 1)) + " 6";
    s += '<path class="fil" d="' + d + '"/>';
    for (var i = 0; i < n; i++) {
      var x = (i + .5) * (w / n);
      var t = (x % seg) / seg;
      var y = 6 + 2 * t * (1 - t) * 24; // posée sur la courbe du fil
      var col = cols[i % cols.length];
      s += '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ') rotate(' + (i % 2 ? 8 : -8) + ')">' +
        '<rect class="culot" x="-3" y="-1" width="6" height="5" rx="1"/>' +
        '<ellipse class="ampoule" cx="0" cy="10" rx="5.5" ry="8" fill="' + col + '" style="color:' + col + ";animation-delay:" + ((i % 5) * .45) + 's"/></g>';
    }
    el.innerHTML = s + "</svg>";
  }
  function fanions() {
    var el = document.getElementById("fanions");
    var w = el.clientWidth || window.innerWidth, h = 40;
    var cols = ["#F07A5A", "#2C6E6A", "#7EC8C8", "#C8102E", "#F4A06B", "#0B7A3E", "#FFDD00"];
    var n = Math.max(6, Math.round(w / 34));
    var s = '<svg viewBox="0 0 ' + w + " " + h + '"><path class="corde" d="M0 4 Q' + (w / 2) + " 22 " + w + ' 4"/>';
    for (var i = 0; i < n; i++) {
      var x = (i + .5) * (w / n), t = x / w;
      var y = 4 + 2 * t * (1 - t) * 18;
      s += '<path class="fanion" d="M' + (x - 11).toFixed(1) + " " + y.toFixed(1) + " L" + (x + 11).toFixed(1) + " " + y.toFixed(1) +
        " L" + x.toFixed(1) + " " + (y + 22).toFixed(1) + 'Z" fill="' + cols[i % cols.length] + '"/>';
    }
    el.innerHTML = s + "</svg>";
  }

  /* ---------- Neige ---------- */
  function neige() {
    var cv = document.getElementById("neige");
    if (!cv || reduit) return;
    var c = cv.getContext("2d"), flocons = [], W, H, dpr;
    function taille() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    taille();
    window.addEventListener("resize", taille);
    var n = Math.round(Math.min(70, W / 8));
    for (var i = 0; i < n; i++) {
      flocons.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3.2, v: .3 + Math.random() * .9, o: Math.random() * 6.28, dessine: Math.random() < .18 });
    }
    var rgb = getComputedStyle(document.documentElement).getPropertyValue("--flocon").trim() || "255,255,255";
    function boucle() {
      c.clearRect(0, 0, W, H);
      for (var i = 0; i < flocons.length; i++) {
        var f = flocons[i];
        f.y += f.v; f.o += .01; f.x += Math.sin(f.o) * .4;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        if (f.dessine) {
          c.strokeStyle = "rgba(" + rgb + ",.9)";
          c.lineWidth = 1.4;
          flocon(c, f.x, f.y, f.r * 2.2);
        } else {
          c.fillStyle = "rgba(" + rgb + ",.8)";
          c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.28); c.fill();
        }
      }
      requestAnimationFrame(boucle);
    }
    boucle();
  }

  /* ---------- Barre d'aperçu ---------- */
  function barreApercu() {
    if (!apercu) return;
    var bar = document.createElement("div");
    bar.className = "apercu";
    var opts = "";
    for (var j = R.premierJour - 2; j <= R.dernierJour + 1; j++) {
      var v = R.annee + "-12-" + (j < 10 ? "0" + j : j);
      opts += '<option value="' + v + '"' + (AUJ.j === j && AUJ.m === 12 ? " selected" : "") + ">" + j + " déc.</option>";
    }
    bar.innerHTML = "<b>Aperçu</b>" +
      '<label for="ap-date">Date simulée <select id="ap-date">' + opts + "</select></label>" +
      '<label for="ap-style">Design <select id="ap-style"><option value="nuit">Nuit de fête</option><option value="jour">Jour de fête</option></select></label>' +
      '<label for="ap-ouv">Ouverture <select id="ap-ouv"><option value="grattage">Grattage</option><option value="porte">Porte</option></select></label>' +
      '<button type="button" id="ap-raz">Refermer les cases</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    bar.querySelector("#ap-style").value = R.style;
    bar.querySelector("#ap-ouv").value = R.ouverture;
    bar.querySelector("#ap-date").addEventListener("change", function (e) {
      var p = e.target.value.split("-"); AUJ = { a: +p[0], m: +p[1], j: +p[2] };
      rangerAnimations(true); construireGrille(); majBandeau();
    });
    bar.querySelector("#ap-style").addEventListener("change", function (e) {
      R.style = e.target.value; racine.setAttribute("data-style", R.style);
    });
    bar.querySelector("#ap-ouv").addEventListener("change", function (e) {
      R.ouverture = e.target.value; racine.setAttribute("data-ouverture", R.ouverture);
      construireGrille(); majBandeau();
    });
    bar.querySelector("#ap-raz").addEventListener("click", function () {
      ouvertes = {}; try { localStorage.removeItem(CLE); } catch (e) { /* rien */ }
      construireGrille(); toast("Toutes les cases sont refermées.");
    });
  }

  /* ---------- Lien direct #jour-15 ---------- */
  function lienDirect() {
    var m = /^#jour-(\d{1,2})$/.exec(location.hash);
    if (!m) return;
    var jour = +m[1];
    if (jour < R.premierJour || jour > R.dernierJour) return;
    if (!estDisponible(jour)) { toast("Patience ! Cette case s'ouvre le " + nomDuJour(jour) + "."); return; }
    var b = grille.querySelector('.case[data-jour="' + jour + '"]');
    if (b) b.scrollIntoView({ block: "center" });
    setTimeout(function () {
      var anim = animationDe(jour);
      if (anim) anim.lancer(jour);
      else ouvrirCarte(jour, !!ouvertes[jour]);
    }, 350);
  }

  /* ---------- Questions fréquentes et réseaux ---------- */
  function remplacerDates(t) {
    return String(t).replace(/\{debut\}/g, R.premierJour).replace(/\{fin\}/g, R.dernierJour);
  }
  function majFaq() {
    var sec = document.getElementById("faq");
    var liste = document.getElementById("faq-liste");
    var faq = DONNEES.faq || [];
    if (!sec || !liste) return;
    sec.hidden = !faq.length;
    liste.innerHTML = faq.map(function (q, i) {
      return '<details class="faq-item"' + (i === 0 ? " open" : "") + "><summary>" + echapper(remplacerDates(q.question)) +
        "</summary>" + mettreEnForme(remplacerDates(q.reponse || "")) + "</details>";
    }).join("");
  }
  var ICONES_RESEAUX = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>',
    facebook: '<path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H9v3h2.5V21"/>',
  };
  function majReseaux() {
    var el = document.getElementById("reseaux");
    if (!el || !R.reseaux) return;
    el.innerHTML = R.reseaux.map(function (r) {
      var ic = ICONES_RESEAUX[String(r.nom).toLowerCase()] || ICONES.etoile;
      return '<a class="reseau" href="' + echapper(r.url) + '" target="_blank" rel="noopener">' + svg(ic) +
        "<span>" + echapper(r.nom) + "</span></a>";
    }).join("");
  }

  /* ---------- Ce que les animations peuvent utiliser ---------- */
  window.CALENDRIER_API = {
    grille: grille,
    racine: racine,
    ouvrirCarte: function (jour) { ouvrirCarte(jour, true); },
  };

  /* ---------- Démarrage ---------- */
  barreApercu();
  majFaq();
  majReseaux();
  majBandeau();
  construireGrille();
  guirlande();
  fanions();
  neige();
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { guirlande(); fanions(); }, 150); });
  window.addEventListener("hashchange", lienDirect);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lienDirect); else lienDirect();
})();
