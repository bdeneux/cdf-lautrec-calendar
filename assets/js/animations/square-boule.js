/* Special animation "square-boule" — only loaded on the day that uses it.
   1. every tile turns into a square steel boule;
   2. a big square boule is thrown from the bottom of the screen;
   3. on impact, "Carreau !" and all tiles get knocked around (small
      home-made physics: friction, collisions, bouncing off the edges);
   4. the card opens. On close, everything slides back into place. */
(function () {
  "use strict";
  var api = window.CALENDAR_API;
  var grid = api.grid, root = api.root, openCard = api.openCard;

  var running = false, thrownBall = null, ballShadow = null;

  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function lockScroll(on) { root.style.overflow = on ? "hidden" : ""; }

  function start(day) {
    if (running) return;
    running = true;
    var doors = grid.querySelectorAll(".day-door");
    for (var p = 0; p < doors.length; p++) {
      if (!doors[p].querySelector(".day-steel")) {
        var steel = document.createElement("span");
        steel.className = "day-steel";
        steel.style.setProperty("--i", p);
        doors[p].insertBefore(steel, doors[p].firstChild);
      }
    }
    var gr = grid.getBoundingClientRect();
    var scrollDelta = gr.top + gr.height / 2 - window.innerHeight / 2;
    window.scrollBy({ top: scrollDelta, behavior: "smooth" });
    wait(Math.abs(scrollDelta) > 20 ? 500 : 50).then(function () {
      lockScroll(true);
      grid.classList.add("balls");
      return wait(700);
    }).then(function () {
      return throwBall();
    }).then(function () {
      return wait(300);
    }).then(function () {
      openCard(day);
    });
  }

  function addOverlay(cls) {
    var el = document.createElement("div");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    return el;
  }

  function throwBall() {
    return new Promise(function (done) {
      var W = window.innerWidth, H = window.innerHeight;
      var gr = grid.getBoundingClientRect();
      var tx = gr.left + gr.width * 0.42;
      var ty = Math.max(90, Math.min(H - 140, gr.top + gr.height * 0.42));
      var sx = W * 0.62, sy = H + 90;
      thrownBall = addOverlay("thrown-ball");
      ballShadow = addOverlay("ball-shadow");
      var duration = 820, t0 = performance.now();

      function flight(now) {
        var t = Math.min(1, (now - t0) / duration);
        var x = sx + (tx - sx) * t, y = sy + (ty - sy) * t;
        var height = Math.sin(Math.PI * t) * 190;
        thrownBall.style.transform = "translate(" + x + "px," + (y - height) + "px) scale(" + (1 + height / 210) + ") rotate(" + (t * 630) + "deg)";
        ballShadow.style.transform = "translate(" + x + "px," + (y + 30) + "px) scale(" + (1 - height / 380) + ")";
        ballShadow.style.opacity = String(0.15 + 0.35 * (1 - height / 190));
        if (t < 1) requestAnimationFrame(flight);
        else impact(tx, ty, (tx - sx) / duration * 1000 * 0.5, -980, done);
      }
      requestAnimationFrame(flight);
    });
  }

  function impact(tx, ty, vx0, vy0, done) {
    var W = window.innerWidth, H = window.innerHeight;
    var main = document.querySelector(".content");
    main.classList.add("quake");
    setTimeout(function () { main.classList.remove("quake"); }, 450);
    var label = addOverlay("shot-label");
    label.textContent = "Carreau !";
    label.style.left = tx + "px"; label.style.top = (ty - 70) + "px";
    setTimeout(function () { label.remove(); }, 1300);
    ballShadow.style.opacity = "0";

    // Physics bodies: every tile plus the thrown ball
    var bodies = [];
    var tiles = grid.querySelectorAll(".day");
    for (var i = 0; i < tiles.length; i++) {
      var r = tiles[i].getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = cx - tx, dy = cy - ty, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var shock = 1500 * Math.exp(-d / 170);
      bodies.push({
        el: tiles[i], x0: cx, y0: cy, x: cx, y: cy,
        vx: dx / d * shock + (Math.random() - .5) * 60,
        vy: dy / d * shock + (Math.random() - .5) * 60,
        a: 0, va: (Math.random() < .5 ? -1 : 1) * shock * 0.5,
        r: Math.min(r.width, r.height) * 0.4, m: 1,
      });
    }
    bodies.push({ el: null, x: tx, y: ty, vx: vx0, vy: vy0, a: 630, va: 400, r: 34, m: 3 });

    var prev = performance.now(), begin = prev;
    function step(now) {
      var dt = Math.min(1 / 30, (now - prev) / 1000); prev = now;
      var linearDamping = Math.pow(0.14, dt), angularDamping = Math.pow(0.2, dt), energy = 0;
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        b.vx *= linearDamping; b.vy *= linearDamping; b.va *= angularDamping;
        // screen edges
        if (b.x - b.r < 4) { b.x = 4 + b.r; b.vx = Math.abs(b.vx) * .55; b.va *= -1; }
        if (b.x + b.r > W - 4) { b.x = W - 4 - b.r; b.vx = -Math.abs(b.vx) * .55; b.va *= -1; }
        if (b.y - b.r < 4) { b.y = 4 + b.r; b.vy = Math.abs(b.vy) * .55; }
        if (b.y + b.r > H - 4) { b.y = H - 4 - b.r; b.vy = -Math.abs(b.vy) * .55; }
        energy += b.vx * b.vx + b.vy * b.vy;
      }
      // ball-to-ball collisions (treated as circles)
      for (var a = 0; a < bodies.length; a++) {
        for (var c = a + 1; c < bodies.length; c++) {
          var p = bodies[a], q = bodies[c];
          var dx = q.x - p.x, dy = q.y - p.y, dist = Math.sqrt(dx * dx + dy * dy), min = p.r + q.r;
          if (dist >= min || dist === 0) continue;
          var nx = dx / dist, ny = dy / dist, overlap = min - dist, mt = p.m + q.m;
          p.x -= nx * overlap * q.m / mt; p.y -= ny * overlap * q.m / mt;
          q.x += nx * overlap * p.m / mt; q.y += ny * overlap * p.m / mt;
          var vrel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (vrel < 0) {
            var J = -(1 + 0.6) * vrel / (1 / p.m + 1 / q.m);
            p.vx -= J / p.m * nx; p.vy -= J / p.m * ny;
            q.vx += J / q.m * nx; q.vy += J / q.m * ny;
            p.va += (Math.random() - .5) * J * 0.9 / p.m;
            q.va += (Math.random() - .5) * J * 0.9 / q.m;
          }
        }
      }
      for (var k = 0; k < bodies.length; k++) {
        var o = bodies[k];
        if (o.el) o.el.style.transform = "translate(" + (o.x - o.x0) + "px," + (o.y - o.y0) + "px) rotate(" + o.a + "deg)";
        else thrownBall.style.transform = "translate(" + o.x + "px," + o.y + "px) rotate(" + o.a + "deg)";
      }
      var elapsed = now - begin;
      if ((energy / bodies.length < 120 && elapsed > 900) || elapsed > 3200) done();
      else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function reset(immediate) {
    if (!grid.classList.contains("balls")) return;
    var tiles = grid.querySelectorAll(".day");
    for (var i = 0; i < tiles.length; i++) {
      tiles[i].style.transition = immediate ? "" : "transform .8s cubic-bezier(.3,1.3,.5,1)";
      tiles[i].style.transform = "";
    }
    if (thrownBall) {
      var ball = thrownBall; thrownBall = null;
      ball.style.transition = "opacity .4s"; ball.style.opacity = "0";
      setTimeout(function () { ball.remove(); }, 450);
    }
    if (ballShadow) { ballShadow.remove(); ballShadow = null; }
    setTimeout(function () {
      grid.classList.remove("balls");
      for (var j = 0; j < tiles.length; j++) tiles[j].style.transition = "";
      lockScroll(false);
      running = false;
    }, immediate ? 0 : 850);
  }

  window.ANIMATIONS = window.ANIMATIONS || {};
  window.ANIMATIONS["square-boule"] = { start: start, reset: reset };
})();
