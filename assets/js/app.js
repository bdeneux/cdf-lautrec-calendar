/* =====================================================================
   Lautrec en fête · Advent calendar — site logic
   Settings and content live in content.js (repository root).
   User-facing text stays in French.
   ===================================================================== */
(function () {
  "use strict";

  var DATA = window.CALENDAR || { settings: {}, days: {} };
  var S = Object.assign({
    year: new Date().getFullYear(),
    firstDay: 10,
    lastDay: 24,
    style: "day",
    reveal: "scratch",
    lights: "chase",
    timeZone: "Europe/Paris",
    previewEnabled: true,
  }, DATA.settings || {});
  var DAYS = DATA.days || {};

  var COLORS = [
    { c: "#C8102E", t: "#fff" },    // Occitan red
    { c: "#0B7A3E", t: "#fff" },    // dark green
    { c: "#FFDD00", t: "#1f2418" }, // yellow
    { c: "#2C6E6A", t: "#fff" },    // teal (pennants)
    { c: "#4DB52E", t: "#fff" },    // meadow green
    { c: "#F07A5A", t: "#fff" },    // coral (pennants)
  ];

  /* Hand-drawn line icons, 24×24 viewBox */
  var ICONS = {
    beer: '<path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><path d="M4.5 8c0-2 1.6-3 3-2.3C8.3 4 10.6 3.6 11.6 5.2c1.4-.9 3.9-.2 3.6 2.8"/><path d="M8.5 11.5v6M11.5 11.5v6"/>',
    note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    tree: '<path d="M12 2.5l4 5h-2.5l4 5h-2.5l4 5.5H5l4-5.5H6.5l4-5H8z"/><path d="M12 18v3.5"/>',
    star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4l-5.3 3 1.2-6-4.5-4.1 6-.7z"/>',
    gift: '<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M3 7h18v3H3zM12 7v13"/><path d="M12 7C11 4 7 3.5 7 5.5S12 7 12 7zM12 7c1-3 5-3.5 5-1.5S12 7 12 7z"/>',
    snowflake: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.6 10.4l3.4-.9-.9-3.4M20.4 13.6l-3.4.9.9 3.4"/>',
    mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0M12 3V2"/>',
    glasses: '<path d="M4 4h6l-.6 6a2.4 2.4 0 0 1-4.8 0zM14 4h6l-.6 6a2.4 2.4 0 0 1-4.8 0z"/><path d="M7 12.5V20M17 12.5V20M5 20h4M15 20h4"/><path d="M11 3l1-1.5L13 3"/>',
    guitar: '<path d="M14 10l6-6M18.5 2.5l3 3"/><path d="M13 11a3.5 3.5 0 0 0-5-.5c-1 1-1 2-2 2.5S2.5 14 3 17s4 4.5 7 4 2-3 2.6-4c.5-1 1.5-1 2.4-2a3.5 3.5 0 0 0-.5-5z"/><circle cx="9" cy="15" r="1.4"/>',
    hat: '<path d="M5 17c0-7 4-12 10-12 2 0 3 1 3 3-2 0-3 2-3 5"/><rect x="3.5" y="16.5" width="15" height="4" rx="2"/><circle cx="19" cy="9" r="2"/>',
  };
  var ICON_ORDER = ["beer", "note", "tree", "glasses", "gift", "mic", "snowflake", "guitar", "star", "bell", "hat"];
  var LOCK = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';

  function svg(path, cls) {
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  // French labels shown to visitors
  var MONTH = "décembre";
  var WEEKDAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

  /* ---------- Today's date (Paris time zone) and preview mode ---------- */
  var params = new URLSearchParams(location.search);
  var preview = !!window.PREVIEW || (S.previewEnabled && params.has("preview"));
  var previewDate = (window.PREVIEW && window.PREVIEW.date) || params.get("date");
  if (window.PREVIEW && window.PREVIEW.style) S.style = window.PREVIEW.style;
  if (preview && params.get("style")) S.style = params.get("style");
  if (preview && params.get("reveal")) S.reveal = params.get("reveal");

  function currentDate() {
    if (preview && previewDate && /^\d{4}-\d{2}-\d{2}$/.test(previewDate)) {
      var p = previewDate.split("-");
      return { y: +p[0], m: +p[1], d: +p[2] };
    }
    try {
      var f = new Intl.DateTimeFormat("fr-CA", { timeZone: S.timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
      var p2 = f.format(new Date()).split("-");
      return { y: +p2[0], m: +p2[1], d: +p2[2] };
    } catch (e) {
      var now = new Date();
      return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    }
  }
  var TODAY = currentDate();

  /* A day can be opened on that day or any day after */
  function isAvailable(day) {
    if (TODAY.y > S.year) return true;
    if (TODAY.y < S.year) return false;
    if (TODAY.m < 12) return false;
    return TODAY.d >= day;
  }
  function isToday(day) { return TODAY.y === S.year && TODAY.m === 12 && TODAY.d === day; }

  function dayName(day) {
    var date = new Date(S.year, 11, day);
    return WEEKDAYS[date.getDay()] + " " + day + " " + MONTH;
  }

  /* ---------- Opened days, remembered per visitor ---------- */
  var STORAGE_KEY = "lautrec-avent-" + S.year;
  function readOpened() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) { return {}; }
  }
  var opened = readOpened();
  function markOpened(day) {
    opened[day] = 1;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(opened)); } catch (e) { /* storage unavailable */ }
  }

  /* ---------- Theme ---------- */
  var root = document.documentElement;
  root.setAttribute("data-style", S.style === "night" ? "night" : "day");
  root.setAttribute("data-reveal", S.reveal === "door" ? "door" : "scratch");
  root.setAttribute("data-lights", S.lights);

  /* ---------- Welcome banner ---------- */
  function updateBanner() {
    var el = document.getElementById("banner");
    var before = TODAY.y < S.year || (TODAY.y === S.year && (TODAY.m < 12 || TODAY.d < S.firstDay));
    var after = TODAY.y > S.year || (TODAY.y === S.year && TODAY.m === 12 && TODAY.d > S.lastDay);
    if (before) {
      el.innerHTML = "Patience ! La première case s'ouvre le <strong>" + dayName(S.firstDay) + "</strong>.";
    } else if (after) {
      el.innerHTML = "Le calendrier est terminé : toutes les cases sont ouvertes. <strong>Joyeuses fêtes !</strong>";
    } else {
      el.innerHTML = "Nous sommes le <strong>" + dayName(TODAY.d) + "</strong>. " +
        (S.reveal === "door" ? "Ouvrez" : "Grattez") + " la case du jour et retrouvez les précédentes.";
    }
  }

  /* ---------- Day grid ---------- */
  var grid = document.getElementById("grid");
  var dayCount = S.lastDay - S.firstDay + 1;

  function span(columns) {
    var rest = (dayCount - 1) % columns;
    return columns - rest; // the last tile fills its row
  }

  function buildGrid() {
    grid.innerHTML = "";
    var s3 = span(3), s4 = span(4);
    for (var day = S.firstDay; day <= S.lastDay; day++) {
      var i = day - S.firstDay;
      var color = COLORS[i % COLORS.length];
      var icon = ICONS[ICON_ORDER[i % ICON_ORDER.length]];
      var available = isAvailable(day);
      var isLast = day === S.lastDay;

      var li = document.createElement("li");
      if (isLast) {
        li.style.setProperty("--s3", s3);
        li.style.setProperty("--s4", s4);
        li.className = "last";
      }
      var b = document.createElement("button");
      b.type = "button";
      b.className = "day" + (available ? "" : " locked") + (isToday(day) ? " today" : "") +
        (opened[day] && available ? " opened" : "");
      b.dataset.day = day;
      b.style.setProperty("--c", color.c);
      b.style.setProperty("--c-text", color.t);
      b.setAttribute("aria-label", "Case du " + dayName(day) + (available ? "" : " (verrouillée)"));
      if (!available) b.setAttribute("aria-disabled", "true");

      var label = available ? (opened[day] ? "Ouverte" : (S.reveal === "door" ? "Ouvrir" : "À gratter")) : "Bientôt";
      if (isLast && !opened[day]) label = "Dernière case";

      b.innerHTML =
        '<span class="day-back">' + svg(ICONS.star) + "</span>" +
        '<span class="day-door">' +
          '<span class="day-icon">' + svg(icon) + "</span>" +
          '<span class="day-number">' + day + "</span>" +
          '<span class="day-label">' + label + "</span>" +
          (available ? "" : '<span class="day-lock">' + svg(LOCK) + "</span>") +
        "</span>";
      if (isLast && s3 > 1) b.classList.add("wide");
      b.addEventListener("click", onDayClick);
      li.appendChild(b);
      grid.appendChild(li);
    }
  }

  var spanStyle = document.createElement("style");
  spanStyle.textContent =
    ".grid > li.last{grid-column:span var(--s3)}" +
    "@media (min-width:700px){.grid > li.last{grid-column:span var(--s4)}.grid > li.last .day{aspect-ratio:auto;height:100%}}";
  document.head.appendChild(spanStyle);

  function onDayClick(e) {
    var b = e.currentTarget;
    var day = +b.dataset.day;
    if (!isAvailable(day)) {
      b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
      toast("Patience ! Cette case s'ouvre le " + dayName(day) + ".");
      return;
    }
    var anim = animationFor(day);
    if (anim) {
      anim.start(day);
    } else if (S.reveal === "door" && !opened[day]) {
      b.classList.add("opening");
      setTimeout(function () {
        b.classList.remove("opening");
        openCard(day, true);
      }, 650);
    } else {
      openCard(day, !!opened[day]);
    }
  }

  /* ---------- Day card (dialog) ---------- */
  var card = document.getElementById("card");
  var ticket = document.getElementById("ticket");
  var ticketContent = document.getElementById("ticket-content");
  var scratchLayer = document.getElementById("scratch-layer");
  var revealAllButton = document.getElementById("reveal-all");
  var currentDay = null;

  function escapeHtml(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Paragraphs on blank lines, line breaks on \n, **bold**
  function formatText(text) {
    return escapeHtml(text).split(/\n\s*\n/).map(function (para) {
      return "<p>" + para.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }
  function videoHtml(v) {
    if (!v || v === "TO_REPLACE") {
      return '<div class="video"><div class="video-placeholder"><div><span>▶</span>La vidéo s\'affichera ici</div></div></div>';
    }
    if (/\.(mp4|webm|mov)$/i.test(v)) {
      return '<div class="video"><video src="' + escapeHtml(v) + '" controls playsinline preload="metadata"></video></div>';
    }
    return '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v) +
      '" title="Vidéo" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
  }

  function fillCard(day) {
    var d = DAYS[day] || { title: "Ça arrive !", text: "La case du jour est en train d'être déposée sous le sapin. Revenez dans quelques minutes !" };
    var h = "<h2 id=\"card-title\">" + escapeHtml(d.title || "") + "</h2>";
    if (d.image) {
      h += "<figure><img src=\"" + escapeHtml(d.image) + "\" alt=\"" + escapeHtml(d.caption || d.title || "") + "\">" +
        (d.caption ? "<figcaption>" + escapeHtml(d.caption) + "</figcaption>" : "") + "</figure>";
    }
    if (d.video !== undefined) h += videoHtml(d.video);
    if (d.text) h += formatText(d.text);
    if (d.link && d.link.url) {
      h += '<p><a class="button button-link" href="' + escapeHtml(d.link.url) + '" target="_blank" rel="noopener">' +
        escapeHtml(d.link.label || "En savoir plus") + "</a></p>";
    }
    ticketContent.innerHTML = h;
  }

  function openCard(day, alreadyRevealed) {
    currentDay = day;
    document.getElementById("card-date").textContent = "Case du " + dayName(day);
    fillCard(day);
    if (typeof card.showModal === "function") card.showModal(); else card.setAttribute("open", "");
    try { history.replaceState(null, "", location.pathname + location.search + "#jour-" + day); } catch (e) { /* ignore */ }

    if (alreadyRevealed || S.reveal === "door") {
      reveal(false);
      if (!opened[day]) { markOpened(day); refreshTile(day); confetti(); }
    } else {
      prepareScratch();
    }
  }

  function closeCard() {
    if (card.open && typeof card.close === "function") card.close(); else card.removeAttribute("open");
  }
  card.addEventListener("close", function () {
    resetAnimations(false);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ }
    currentDay = null;
  });
  document.getElementById("card-close").addEventListener("click", closeCard);
  card.addEventListener("click", function (e) { if (e.target === card) closeCard(); });

  function refreshTile(day) {
    var b = grid.querySelector('.day[data-day="' + day + '"]');
    if (!b) return;
    b.classList.add("opened");
    var label = b.querySelector(".day-label");
    if (label) label.textContent = "Ouverte";
  }

  /* ---------- Scratch card ---------- */
  var ctx = null, scratching = false, lastPoint = null, strokeCount = 0, done = false;

  function reveal(animated) {
    done = true;
    ticket.classList.remove("covered");
    ticket.classList.add("revealed");
    revealAllButton.hidden = true;
    if (animated) {
      scratchLayer.classList.add("done");
      setTimeout(function () { scratchLayer.hidden = true; }, 600);
    } else {
      scratchLayer.hidden = true;
    }
  }

  function prepareScratch() {
    done = false;
    ticket.classList.add("covered");
    ticket.classList.remove("revealed");
    scratchLayer.hidden = false;
    scratchLayer.classList.remove("done");
    revealAllButton.hidden = false;
    ticket.scrollTop = 0;
    requestAnimationFrame(drawCover);
    var imgs = ticketContent.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      if (!imgs[i].complete) imgs[i].addEventListener("load", function () { if (!done && strokeCount === 0) drawCover(); });
    }
  }

  function drawCover() {
    var r = ticket.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    scratchLayer.width = Math.max(1, Math.round(r.width * dpr));
    scratchLayer.height = Math.max(1, Math.round(r.height * dpr));
    ctx = scratchLayer.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var w = r.width, h = r.height;
    strokeCount = 0;

    // Gold scratch-ticket background
    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#f7d34a"); g.addColorStop(.35, "#fff1a0");
    g.addColorStop(.6, "#e9b72a"); g.addColorStop(1, "#ffe27a");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Printed snowflake pattern
    ctx.strokeStyle = "rgba(120, 80, 0, .25)";
    ctx.lineWidth = 1.5;
    for (var y = 18; y < h; y += 38) {
      for (var x = (y / 38) % 2 ? 14 : 34; x < w; x += 40) {
        drawSnowflake(ctx, x, y, 6);
      }
    }
    // Centred call to action
    ctx.fillStyle = "#0B7A3E";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "28px 'Lilita One', 'Arial Black', sans-serif";
    ctx.fillText("Grattez ici !", w / 2, h / 2 - 12);
    ctx.font = "bold 14px Nunito, system-ui, sans-serif";
    ctx.fillStyle = "#5a4300";
    ctx.fillText("avec le doigt ou la souris", w / 2, h / 2 + 18);
    // Dashed border
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(90, 60, 0, .45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.setLineDash([]);
  }

  function drawSnowflake(c, x, y, r) {
    c.beginPath();
    for (var k = 0; k < 3; k++) {
      var a = k * Math.PI / 3;
      c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.stroke();
  }

  function pointerPos(e) {
    var r = scratchLayer.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function scratch(p) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = 42;
    ctx.beginPath();
    var a = lastPoint || p;
    ctx.moveTo(a.x, a.y); ctx.lineTo(p.x + .01, p.y);
    ctx.stroke();
    lastPoint = p;
    if (++strokeCount % 8 === 0) checkProgress();
  }
  // Reveal everything once more than half of the cover is scratched off
  function checkProgress() {
    var w = scratchLayer.width, h = scratchLayer.height;
    var data = ctx.getImageData(0, 0, w, h).data;
    var cleared = 0, total = 0, step = 4 * 24;
    for (var i = 3; i < data.length; i += step) { total++; if (data[i] < 40) cleared++; }
    if (cleared / total > 0.5) finishScratch();
  }
  function finishScratch() {
    if (done) return;
    reveal(true);
    markOpened(currentDay);
    refreshTile(currentDay);
    confetti();
  }

  scratchLayer.addEventListener("pointerdown", function (e) {
    if (done || !ctx) return;
    scratching = true; lastPoint = null;
    try { scratchLayer.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    scratch(pointerPos(e));
  });
  scratchLayer.addEventListener("pointermove", function (e) { if (scratching && !done) scratch(pointerPos(e)); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) {
    scratchLayer.addEventListener(t, function () { scratching = false; lastPoint = null; });
  });
  revealAllButton.addEventListener("click", finishScratch);

  /* ---------- Special animations ----------
     A day can set `animation: "name"`: instead of the scratch card, the file
     assets/js/animations/name.js (added on that day) plays its animation and
     then opens the card. Without that file, the normal scratch card is used. */
  window.ANIMATIONS = window.ANIMATIONS || {};
  function animationFor(day) {
    var name = DAYS[day] && DAYS[day].animation;
    if (!name || reducedMotion) return null;
    return window.ANIMATIONS[name] || null;
  }
  function resetAnimations(immediate) {
    for (var name in window.ANIMATIONS) {
      if (window.ANIMATIONS[name].reset) window.ANIMATIONS[name].reset(immediate);
    }
  }

  /* ---------- Share ---------- */
  document.getElementById("share").addEventListener("click", function () {
    var url = location.origin + location.pathname + "#jour-" + currentDay;
    var title = "Calendrier de l'avent de Lautrec en fête · case du " + currentDay + " décembre";
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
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

  /* ---------- Confetti ---------- */
  var reducedMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function confetti() {
    if (reducedMotion) return;
    var colors = ["#FFDD00", "#C8102E", "#0B7A3E", "#4DB52E", "#F07A5A", "#7EC8C8", "#ffffff"];
    for (var i = 0; i < 60; i++) {
      var piece = document.createElement("i");
      piece.className = "confetti";
      piece.style.background = colors[i % colors.length];
      document.body.appendChild(piece);
      var x0 = window.innerWidth / 2, y0 = window.innerHeight * .45;
      var angle = Math.random() * Math.PI * 2, speed = 120 + Math.random() * 220;
      piece.animate([
        { transform: "translate(" + x0 + "px," + y0 + "px) rotate(0)", opacity: 1 },
        { transform: "translate(" + (x0 + Math.cos(angle) * speed) + "px," + (y0 + Math.sin(angle) * speed + 260) + "px) rotate(" + (Math.random() * 720) + "deg)", opacity: 0 }
      ], { duration: 1400 + Math.random() * 800, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = (function (el) {
        return function () { el.remove(); };
      })(piece);
    }
  }

  /* ---------- String lights and pennants ---------- */
  function drawGarland() {
    var el = document.getElementById("garland");
    var w = el.clientWidth || window.innerWidth, h = 46;
    var colors = ["#FFDD00", "#C8102E", "#7EC8C8", "#4DB52E", "#F07A5A"];
    var n = Math.max(6, Math.round(w / 42));
    var s = '<svg viewBox="0 0 ' + w + " " + h + '">';
    var d = "M0 6";
    var seg = w / 3;
    for (var k = 0; k < 3; k++) d += " Q" + (seg * k + seg / 2) + " 30 " + (seg * (k + 1)) + " 6";
    s += '<defs><filter id="glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3.5"/></filter></defs>';
    s += '<path class="wire" d="' + d + '"/>';
    for (var i = 0; i < n; i++) {
      var x = (i + .5) * (w / n);
      var t = (x % seg) / seg;
      var y = 6 + 2 * t * (1 - t) * 24; // sits on the wire's curve
      var col = colors[i % colors.length];
      // --d: random delay so the bulbs do not all blink together;
      // group-N: used by the "chase" effect (three groups taking turns)
      var delay = "--d:" + (-Math.random() * 6).toFixed(2) + "s";
      s += '<g class="light group-' + (i % 3) + '" style="' + delay + '" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ') rotate(' + (i % 2 ? 8 : -8) + ')">' +
        '<ellipse class="halo" cx="0" cy="10" rx="10" ry="12" fill="' + col + '" filter="url(#glow)"/>' +
        '<rect class="bulb-cap" x="-3" y="-1" width="6" height="5" rx="1"/>' +
        '<ellipse class="bulb-off" cx="0" cy="10" rx="5.5" ry="8"/>' +
        '<ellipse class="bulb" cx="0" cy="10" rx="5.5" ry="8" fill="' + col + '"/>' +
        '<ellipse class="bulb-shine" cx="-1.8" cy="6.5" rx="1.6" ry="2.6"/></g>';
    }
    el.innerHTML = s + "</svg>";
  }
  function drawBunting() {
    var el = document.getElementById("bunting");
    var w = el.clientWidth || window.innerWidth, h = 40;
    var colors = ["#F07A5A", "#2C6E6A", "#7EC8C8", "#C8102E", "#F4A06B", "#0B7A3E", "#FFDD00"];
    var n = Math.max(6, Math.round(w / 34));
    var s = '<svg viewBox="0 0 ' + w + " " + h + '"><path class="rope" d="M0 4 Q' + (w / 2) + " 22 " + w + ' 4"/>';
    for (var i = 0; i < n; i++) {
      var x = (i + .5) * (w / n), t = x / w;
      var y = 4 + 2 * t * (1 - t) * 18;
      s += '<path class="pennant" d="M' + (x - 11).toFixed(1) + " " + y.toFixed(1) + " L" + (x + 11).toFixed(1) + " " + y.toFixed(1) +
        " L" + x.toFixed(1) + " " + (y + 22).toFixed(1) + 'Z" fill="' + colors[i % colors.length] + '"/>';
    }
    el.innerHTML = s + "</svg>";
  }

  /* ---------- Falling snow ---------- */
  function startSnow() {
    var cv = document.getElementById("snow");
    if (!cv || reducedMotion) return;
    var c = cv.getContext("2d"), flakes = [], W, H, dpr;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    var n = Math.round(Math.min(70, W / 8));
    for (var i = 0; i < n; i++) {
      flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3.2, v: .3 + Math.random() * .9, o: Math.random() * 6.28, drawn: Math.random() < .18 });
    }
    var rgb = getComputedStyle(document.documentElement).getPropertyValue("--snowflake").trim() || "255,255,255";
    function loop() {
      c.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v; f.o += .01; f.x += Math.sin(f.o) * .4;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        if (f.drawn) {
          c.strokeStyle = "rgba(" + rgb + ",.9)";
          c.lineWidth = 1.4;
          drawSnowflake(c, f.x, f.y, f.r * 2.2);
        } else {
          c.fillStyle = "rgba(" + rgb + ",.8)";
          c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.28); c.fill();
        }
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------- Preview bar ---------- */
  function previewBar() {
    if (!preview) return;
    var bar = document.createElement("div");
    bar.className = "preview";
    var opts = "";
    for (var d = S.firstDay - 2; d <= S.lastDay + 1; d++) {
      var v = S.year + "-12-" + (d < 10 ? "0" + d : d);
      opts += '<option value="' + v + '"' + (TODAY.d === d && TODAY.m === 12 ? " selected" : "") + ">" + d + " déc.</option>";
    }
    bar.innerHTML = "<b>Aperçu</b>" +
      '<label for="pv-date">Date simulée <select id="pv-date">' + opts + "</select></label>" +
      '<label for="pv-style">Design <select id="pv-style"><option value="night">Nuit de fête</option><option value="day">Jour de fête</option></select></label>' +
      '<label for="pv-lights">Guirlande <select id="pv-lights"><option value="soft">Scintillement doux</option><option value="chase">Chenillard lent</option><option value="sparkle">Étincelles</option><option value="steady">Fixe</option></select></label>' +
      '<label for="pv-reveal">Ouverture <select id="pv-reveal"><option value="scratch">Grattage</option><option value="door">Porte</option></select></label>' +
      '<button type="button" id="pv-reset">Refermer les cases</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    bar.querySelector("#pv-style").value = S.style;
    bar.querySelector("#pv-reveal").value = S.reveal;
    bar.querySelector("#pv-lights").value = S.lights;
    bar.querySelector("#pv-lights").addEventListener("change", function (e) {
      S.lights = e.target.value; root.setAttribute("data-lights", S.lights);
    });
    bar.querySelector("#pv-date").addEventListener("change", function (e) {
      var p = e.target.value.split("-"); TODAY = { y: +p[0], m: +p[1], d: +p[2] };
      resetAnimations(true); buildGrid(); updateBanner();
    });
    bar.querySelector("#pv-style").addEventListener("change", function (e) {
      S.style = e.target.value; root.setAttribute("data-style", S.style);
    });
    bar.querySelector("#pv-reveal").addEventListener("change", function (e) {
      S.reveal = e.target.value; root.setAttribute("data-reveal", S.reveal);
      buildGrid(); updateBanner();
    });
    bar.querySelector("#pv-reset").addEventListener("click", function () {
      opened = {}; try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
      buildGrid(); toast("Toutes les cases sont refermées.");
    });
  }

  /* ---------- Deep link #jour-15 (French URL kept for sharing) ---------- */
  function openFromHash() {
    var m = /^#jour-(\d{1,2})$/.exec(location.hash);
    if (!m) return;
    var day = +m[1];
    if (day < S.firstDay || day > S.lastDay) return;
    if (!isAvailable(day)) { toast("Patience ! Cette case s'ouvre le " + dayName(day) + "."); return; }
    var b = grid.querySelector('.day[data-day="' + day + '"]');
    if (b) b.scrollIntoView({ block: "center" });
    setTimeout(function () {
      var anim = animationFor(day);
      if (anim) anim.start(day);
      else openCard(day, !!opened[day]);
    }, 350);
  }

  /* ---------- FAQ and social links ---------- */
  function fillDates(t) {
    return String(t).replace(/\{first\}/g, S.firstDay).replace(/\{last\}/g, S.lastDay);
  }
  function renderFaq() {
    var section = document.getElementById("faq");
    var list = document.getElementById("faq-list");
    var faq = DATA.faq || [];
    if (!section || !list) return;
    section.hidden = !faq.length;
    list.innerHTML = faq.map(function (q, i) {
      return '<details class="faq-item"' + (i === 0 ? " open" : "") + "><summary>" + escapeHtml(fillDates(q.question)) +
        "</summary>" + formatText(fillDates(q.answer || "")) + "</details>";
    }).join("");
  }
  var SOCIAL_ICONS = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>',
    facebook: '<path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H9v3h2.5V21"/>',
  };
  function renderSocials() {
    var el = document.getElementById("socials");
    if (!el || !S.socials) return;
    el.innerHTML = S.socials.map(function (s) {
      var icon = SOCIAL_ICONS[String(s.name).toLowerCase()] || ICONS.star;
      return '<a class="social" href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener">' + svg(icon) +
        "<span>" + escapeHtml(s.name) + "</span></a>";
    }).join("");
  }

  /* ---------- What special animations may use ---------- */
  window.CALENDAR_API = {
    grid: grid,
    root: root,
    openCard: function (day) { openCard(day, true); },
  };

  /* ---------- Start ---------- */
  previewBar();
  renderFaq();
  renderSocials();
  updateBanner();
  buildGrid();
  drawGarland();
  drawBunting();
  startSnow();
  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { drawGarland(); drawBunting(); }, 150);
  });
  window.addEventListener("hashchange", openFromHash);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(openFromHash); else openFromHash();
})();
