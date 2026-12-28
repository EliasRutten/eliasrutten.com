/* The Imperial Stack v2 · en5-mapkit.js (round EN-5c-pick3, 16 Dec 2026; handoff prototypes/en-5/HANDOFF-EN5c-pick3.md in imperial-stack-work)
   THE MAP ENGINE, SHARED. Elias, 16 Dec: “the orrery shows how the order works very well, but seen alone, scene after scene, it goes stale”:
   maps wherever a scene is about *where*, the orrery where it is about *how it works*. One engine for every map: the moving introduction,
   the map scenes, the small map beside the orrery and Arrighi's chart under Part one's card (which it replaces, unchanged in what it shows).
   A map is a world (v2/en5-world.js, or a regional sheet such as v2/en5-map.js) and a list of items, each shown from a moment on:
     seat  a named place: a dot, a ring, its name and one line under it
     leg   a route from a place to a place, drawn as it is travelled, with what travels on it (a ship, a steamer, a plane, a container, a coin)
     bloc  countries filled together (a camp, an empire, an alliance), lighting up in the order given
     lab   a line of words on the map (a sea, a flow's name)
     dome  an umbrella held out from a place (its pole) and opening over others (EN-5d)
     a bloc with drift: its countries, lit together, come apart from the one at their centre (hub) once dr is set (EN-5d)
   and a camera that travels between views (a box in longitude and latitude, fitted into the part of the stage the box and the left column
   leave free). Nothing moves at rest: an item moves while it arrives, the camera while it travels, then the drawing stops (thread 5).
   Reduced motion, Pause motion, Back and a hidden tab show the end state at once.
   Seam: ISX.mapkit.make(host, { world, cls, era, safe }) → { set(items, { now, instant }), view(box, ms), at(), fit(), stop(), el, proj } */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var U = X.util || {}, esc = U.esc || function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var NS = 'http://www.w3.org/2000/svg';
  var rmq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var still = function () { return X.reduce === true || (X.root && X.root.classList.contains('rm')) || !!(rmq && rmq.matches) || !!X.orrPaused || document.hidden; };
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var out = function (x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
  var G = {   /* what travels, drawn at 1 px a unit around (0, 0), facing east */
    ship: 'M-11 3h22l-4 4H-7zM-1 3V-12M5 3V-8M-1-11l-8 11h8M5-7l5 9H5M-1-10l7 6',
    steam: 'M-12 3h24l-4 5H-8zM-9 3V0h16v3M-4 0v-6h4v6M3 0v-5h3v5M-3-8q2-2 1-4M4-7q2-2 1-4',
    plane: 'M12 0 3-2-4-10h-3l3 8-7 1-3-3h-2l2 6-2 6h2l3-3 7 1-3 8h3l7-8z',
    box: 'M-13 4V-4h26v8zM-13 0h26M-6-4v8M1-4v8M8-4v8M-15 6h30l-3 4h-24z',
    coin: 'M0-6a6 6 0 1 0 .1 0zM0-3.2v6.4M-2 -1.6h3.2q1.6 0 1.6 1.6t-1.6 1.6',
    tank: 'M-13 4h26l-3 4h-20zM-10 4c0-5 4-8 10-8s10 3 10 8M0-4V-9',
    flag: 'M-3 7V-13M-3-13h13l-3.5 4.5L10-4H-3M-7 7h8'   /* EN-5c-pick3b: a banner on its pole, for an army on the march (the Spanish Road) */
  };
  /* EN-5c-pick3b: the ships are drawn as on the period's own charts (Unger, Ships on Maps, 2010): dark hull, light bellied sails, a pennant; one per era.
     facing east, waterline at y 0, about 46 units long; .hl hull, .sl sail, .sh sail shading, .rg rigging, .fg pennant, .wk wake, .smk smoke */
  var SAILS = function (x, w, y0, y1) { var m = x + w / 2, b = (y1 - y0) * .16; return '<path class="sl" d="M' + x + ' ' + y0 + 'Q' + m + ' ' + (y0 + 2) + ' ' + (x + w) + ' ' + y0 + 'Q' + (x + w + b) + ' ' + ((y0 + y1) / 2) + ' ' + (x + w) + ' ' + y1 + 'Q' + m + ' ' + (y1 + 1.6) + ' ' + x + ' ' + y1 + 'Q' + (x + b) + ' ' + ((y0 + y1) / 2) + ' ' + x + ' ' + y0 + 'Z"/><path class="sh" d="M' + (x + 1.5) + ' ' + (y0 * .35 + y1 * .65) + 'Q' + m + ' ' + (y0 * .35 + y1 * .65 + 1.2) + ' ' + (x + w - 1.5) + ' ' + (y0 * .35 + y1 * .65) + 'M' + (x + w * .62) + ' ' + (y0 - 1) + 'q' + b * .8 + ' ' + (y1 - y0) / 2 + ' 0 ' + (y1 - y0) + '"/>'; };
  var WAKE = '<path class="wk" d="M-21 1Q-32-1-46-3M-21 2.6Q-32 4.5-46 7.5M-19 3.2q-6 .8-12 .4"/><path class="wk bw" d="M22-1.5q3 1.2 5.5 3.6"/>';
  var V = {
    carrack: WAKE + '<g class="bob"><path class="rg" d="M-1-6V-35M11-9V-28M-12-11V-27M19-8l9-5M-1-35 19-8M-1-35-12-27M11-28l16 15.5M-1-35l-2 14"/>' +
      SAILS(-8, 14, -23, -13.5) + SAILS(-5.5, 9, -31, -24.5) + SAILS(6, 9.5, -24, -12) + SAILS(7.3, 6.7, -28, -24.6) +
      '<path class="sl" d="M-7-11-15-27-20-10Q-14-12.5-7-11Z"/><path class="rg" d="M-9-23H7M-9-13.5H7M-6.5-31H4.5M5-24h11M5-12h11"/>' +
      '<path class="hl" d="M-21-11h5l1 5H9l2-3h8l3 4-5 6Q2 4-15 2L-19-3Z"/><path class="hp" d="M-17-2Q1 1 18-2M-16-4.3H19.5"/>' +
      '<path class="fg" d="M-1-35q3.5-1.6 8 0q-4 1.4-8 3.2Z"/></g>',
    fluyt: WAKE + '<g class="bob"><path class="rg" d="M-2-6V-37M10-6V-31M-13-10V-26M18-5l9-4M-2-37 18-5M-2-37-13-26M10-31l17 22"/>' +
      SAILS(-9, 14, -24, -13) + SAILS(-7, 10, -32.5, -25.5) + SAILS(4.5, 11, -25, -12.5) + SAILS(6, 8, -30.5, -26) + SAILS(-16.5, 7, -24.5, -14) +
      '<path class="rg" d="M-10-24H6M-10-13H6M-8-32.5H4M3.5-25h13M3.5-12.5h13"/>' +
      '<path class="hl" d="M-21-12Q-18-13.5-16-12l1 6 27 1q7 0 10 2l-4 4Q2 4-15 2-21-3-21-12Z"/><path class="hp" d="M-18-2Q1 1 19-2M-17-4.5Q0-3.5 20-3.5"/>' +
      '<path class="fg" d="M-2-37q3.5-1.6 8 0q-4 1.4-8 3.2Z"/></g>',
    steam: '<g class="smk"><circle r="2"/><circle r="2"/><circle r="2"/><circle r="2"/></g>' + WAKE + '<g class="bob"><path class="rg" d="M-17-6V-26M15-6V-24M-17-26 15-24M-17-26-24-6M15-24l9 17"/>' +
      '<path class="sl" d="M-17.5-24-23-8h5.5Z"/><path class="sl" d="M14.5-22.5 9-8h5.5Z"/>' +
      '<path class="hl fn" d="M-5-9l1.5-11h5.5L.5-9ZM5-9l1.5-10.5H12L10.5-9Z"/><path class="sl" d="M-13-6v-3.5h22V-6Z"/><path class="hp" d="M-4.3-16.5h5.6M5.9-16h5.6"/>' +
      '<path class="hl" d="M-25-6h45l4-2-4 9Q0 3-21 1Z"/><path class="pt" d="M-19-2.6h.1M-15-2.6h.1M-11-2.6h.1M-7-2.6h.1M-3-2.6h.1M1-2.6h.1M5-2.6h.1M9-2.6h.1M13-2.6h.1"/>' +
      '<path class="fg" d="M-17-26q-3.5-1.6-8 0q4 1.4 8 3.2Z"/></g>',
    box: WAKE + '<g class="bob"><path class="hl" d="M-26-5H21q4 0 4.5 2.5L22 2H-23Z"/><path class="hp" d="M-24-2.4H23"/>' +
      '<path class="sl br" d="M-23-5v-13h7v13ZM-24.5-18h10"/><path class="rg" d="M-20-18v-4"/>' +
      (function () { var o = '', c = 0; for (var x = -13; x < 19; x += 6.4) { var h = [3, 4, 4, 3, 4, 3][c % 6]; for (var k = 0; k < h; k++) o += '<rect class="ct' + ((c * 3 + k) % 5 === 0 ? ' gc' : (c + k) % 7 === 0 ? ' cc' : '') + '" x="' + x.toFixed(1) + '" y="' + (-8 - k * 3) + '" width="6" height="3"/>'; c++; } return o; })() +
      '</g>'
  };
  var VK = { ship: 'carrack', carrack: 'carrack', fluyt: 'fluyt', steam: 'steam', box: 'box' };
  var ARW = 'M-7-4.5 0 0l-7 4.5';   /* an arrow's head, facing east */

  function proj(W, lon, lat) {
    if (W.K) return [W.X0 + W.K * lon * Math.PI / 180, W.Y0 - W.K * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))];
    return [0, 0];
  }
  /* a place is [lon, lat], or the name of a point the world carries (W.pts), or [x, y, 'xy'] in the world's own units */
  function pt(W, p) { if (typeof p === 'string') return W.pts && W.pts[p] ? W.pts[p].slice(0, 2) : [0, 0]; if (p[2] === 'xy') return [p[0], p[1]]; return proj(W, p[0], p[1]); }
  function qpt(a, b, bow, t) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cx = mx - dy * bow, cy = my + dx * bow, u = 1 - t; return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]; }
  /* EN-5c-pick3b: a leg may pass through waypoints (via: [[lon, lat], …]); then it is a smooth curve through them, travelled at even speed */
  function poly(pp) { var o = [], N = 18; for (var i = 0; i < pp.length - 1; i++) { var p0 = pp[Math.max(0, i - 1)], p1 = pp[i], p2 = pp[i + 1], p3 = pp[Math.min(pp.length - 1, i + 2)];
      for (var j = 0; j < N; j++) { var t = j / N, t2 = t * t, t3 = t2 * t; o.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
    o.push(pp[pp.length - 1]); var L = [0]; for (var k = 1; k < o.length; k++) L.push(L[k - 1] + Math.hypot(o[k][0] - o[k - 1][0], o[k][1] - o[k - 1][1])); return { p: o, L: L }; }
  function LP(it, t) { if (!it.pl) return qpt(it.pa, it.pb, it.bow || .18, t); var P = it.pl.p, L = it.pl.L, d = Math.max(0, Math.min(1, t)) * L[L.length - 1], i = 1; while (i < L.length - 1 && L[i] < d) i++; var u = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; }
  function LT(it, t) { if (!it.pl) return qtan(it.pa, it.pb, it.bow || .18, t); var a = LP(it, Math.max(0, t - .01)), b = LP(it, Math.min(1, t + .01)); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
  function qtan(a, b, bow, t) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cx = mx - dy * bow, cy = my + dx * bow; return Math.atan2(2 * (1 - t) * (cy - a[1]) + 2 * t * (b[1] - cy), 2 * (1 - t) * (cx - a[0]) + 2 * t * (b[0] - cx)); }
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

  function make(host, o) {
    o = o || {}; var W = o.world || X.en5World; if (!W || !host) return null;
    var root = document.createElement('div'); root.className = 'en5-mk ' + (o.cls || '');   /* pick4: the drawing and its caption are hidden from assistive technology, the card buttons are not */ var M0vsz = /mini/.test(o.cls || '') ? .62 : /intro/.test(o.cls || '') ? 1.45 : 1.1;
    var sv = el('svg', { preserveAspectRatio: 'xMidYMid meet' }), defs = '';
    var land = '<path class="ld" id="' + (o.id || 'mk' + Math.random().toString(36).slice(2, 7)) + '-l" d="' + W.land + '"/>';
    var wrap = W.K ? '<use class="ld2" href="#' + land.match(/id="([^"]+)"/)[1] + '" x="' + W.W + '"/><use class="ld2" href="#' + land.match(/id="([^"]+)"/)[1] + '" x="' + (-W.W) + '"/>' : '';
    /* OI-1: the land and the sea stand on a sheet of their own (bs), so a camera on its way moves that sheet as one picture (a transform, the compositor's work) and only the names, roads and places
       are drawn again on each frame. The land was painted afresh sixty times a second before, which was all the time a frame had. */
    var bs = el('svg', { class: 'bs', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true', focusable: 'false' });
    bs.innerHTML = defs + '<path class="gr" d="' + (W.grat || '') + '"/><g class="wl"><path class="w1" d="' + W.land + '"/><path class="w2" d="' + W.land + '"/><path class="w3" d="' + W.land + '"/><path class="w4" d="' + W.land + '"/></g>' + land + wrap; sv.innerHTML = '<g class="cs"></g><g class="lb"></g><g class="lg"></g><g class="se"></g>';
    sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('focusable', 'false');
    root.appendChild(bs); root.appendChild(sv); var cap = document.createElement('p'); cap.className = 'cap'; cap.setAttribute('aria-hidden', 'true'); root.appendChild(cap);
    var hot = document.createElement('div'); hot.className = 'en5-hot'; root.appendChild(hot);   /* EN-5c-pick4: the buttons of items that open a card */
    var fx = el('svg', { class: 'fx', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true', focusable: 'false' }), fxK = ''; root.insertBefore(fx, sv.parentNode === root ? sv : cap);   /* OI-1: money on the move, on its own sheet, so a coin that moves never makes the browser draw the map again */
    host.appendChild(root);
    var gC = sv.querySelector('.cs'), gL = sv.querySelector('.lg'), gS = sv.querySelector('.se'), gB = sv.querySelector('.lb');
    var M = { el: root, sv: sv, W: W, items: [], cam: null, cam0: null, camT0: 0, camMs: 0, raf: 0, box: null, safe: o.safe, u: 1, k: '', vsz: M0vsz };
    M.proj = function (lon, lat) { return proj(W, lon, lat); };

    /* ---------- the camera: a box in the world's units, fitted into the free part of the host ---------- */
    /* EN-5c-pick6 (part B): measured once per frame at most (draw asked it on every frame of a camera move, each a forced layout); a resize clears it */
    var HR = null, HRt = -1e9; window.addEventListener('resize', function () { HR = null; });
    function hostRect() { var f = performance.now(); if (HR && f - HRt < (M.busy && M.busy() ? 200 : 0)) return HR;   /* PERF-2: five times a second while something moves, else fresh */ var r = host.getBoundingClientRect(); HRt = f; HR = { w: Math.max(1, r.width), h: Math.max(1, r.height), l: r.left, t: r.top }; return HR; }
    function fitBox(bx) {
      var R = hostRect(), S = (M.safe && M.safe(R)) || { l: 0, t: 0, r: R.w, b: R.h };
      var a = pt(W, [bx[0], bx[3]]), b = pt(W, [bx[2], bx[1]]);   /* [west, south, east, north] → upper left, lower right */
      if (bx[4] === 'xy') { a = [bx[0], bx[1]]; b = [bx[2], bx[3]]; }
      var bw = Math.max(1, b[0] - a[0]), bh = Math.max(1, b[1] - a[1]), sw = Math.max(40, S.r - S.l), sh = Math.max(40, S.b - S.t), s = Math.min(sw / bw, sh / bh);
      var cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
      return [cx - ((S.l + S.r) / 2) / s, cy - ((S.t + S.b) / 2) / s, R.w / s, R.h / s];
    }
    /* OI-1 (22 Dec 2026, review package 2: “one continuous camera inside an era in place of a new still per page”): a page without a view of its own no longer keeps the last still.
       lean: { p: [lon, lat], z }: the scene's view, closer by z round that place, which keeps its spot on the screen, so what the page adds comes nearer and nothing beside it is lost. */
    function leaned(to, ln) { if (!ln || !ln.z || ln.z === 1) return to; var R = hostRect(), S = (M.safe && M.safe(R)) || { l: 0, t: 0, r: R.w, b: R.h }, inS = function (c, q) { var x = (q[0] - c[0]) / c[2] * R.w, y = (q[1] - c[1]) / c[3] * R.h; return x > S.l + 14 && x < S.r - 14 && y > S.t - 10 && y < S.b - 14; }, K = (ln.keep || []).map(function (q) { return pt(W, q); }).filter(function (q) { return inS(to, q); });
      for (var z = ln.z; z > 1.03; z -= .03) { var c9 = lean1(to, ln.p, z); if (K.every(function (q) { return inS(c9, q); })) return c9; } return lean1(to, ln.p, 1.03); }   /* keep: the places in view stay in view */
    function lean1(to, lp, z) { var p = pt(W, lp), a = 1 / z, fx = Math.max(.12, Math.min(.88, (p[0] - to[0]) / to[2])), fy = Math.max(.12, Math.min(.72, (p[1] - to[1]) / to[3])); return [to[0] + to[2] * fx * (1 - a), to[1] + to[3] * fy * (1 - a), to[2] * a, to[3] * a]; }
    M.view = function (bx, ms, ln) { HR = null; loose();
      M.box = bx; if (ln !== undefined) M.lean = ln; var to = leaned(fitBox(bx), M.lean);
      if (!M.cam || !ms || still()) { M.cam = to; M.cam0 = null; M.camMs = 0; }
      else { M.cam0 = (M.camNow || M.cam).slice(); M.cam = to; M.camT0 = performance.now(); M.camMs = ms; }
      kick();
    };
    M.refit = function (ms) { HR = null; if (!M.box) return; var to = leaned(fitBox(M.box), M.lean), c = M.cam; if (c && Math.abs(to[0] - c[0]) + Math.abs(to[1] - c[1]) + Math.abs(to[2] - c[2]) < c[2] * .01) return;
      if (M.cam0) { var g9 = performance.now() - M.camT0; if (g9 < M.camMs * .3) { M.cam = to; return; } clearTimeout(M.rf); M.rf = setTimeout(function () { M.refit(ms); }, Math.max(60, M.camMs - g9 + 40)); return; }   /* OI-1: on its way already: the place it travels to is corrected early on, or after it has landed; never a stop and a new start in between */
      M.view(M.box, ms); };
    /* OI-1: the camera comes out of a place: it starts close on it, at the point of the screen where the orrery's centre stood, and rises to the view */
    M.dive = function (p, at, z) { if (still() || !M.cam) return; var R = hostRect(), q = pt(W, p), w = M.cam[2] / (z || 2.6), h = w * M.cam[3] / M.cam[2]; M.cam0 = [q[0] - w * at[0] / R.w, q[1] - h * at[1] / R.h, w, h]; M.camNow = M.cam0.slice(); M.camT0 = performance.now(); M.camMs = 1900; loose(); kick(); };
    M.at = function (p) { if (!M.camNow) return null; var q = pt(W, p); return [(q[0] - M.camNow[0]) / M.u, (q[1] - M.camNow[1]) / M.u]; };
    M.fit = function () { if (M.box) { M.cam = leaned(fitBox(M.box), M.lean); M.cam0 = null; } draw(performance.now()); };
    function camAt(now) {
      if (!M.cam0) return M.cam; var k = ease((now - M.camT0) / M.camMs); if (k >= 1) { M.cam0 = null; return M.cam; }
      var a = M.cam0, b = M.cam, lw = Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * k, w = Math.exp(lw), f = (w - a[2]) / ((b[2] - a[2]) || 1);
      if (!isFinite(f) || Math.abs(b[2] - a[2]) < 1e-3) f = k;   /* the zoom eases in log space; the centre follows it, so the travel reads as one move */
      var ac = [a[0] + a[2] / 2, a[1] + a[3] / 2], bc = [b[0] + b[2] / 2, b[1] + b[3] / 2], cx = ac[0] + (bc[0] - ac[0]) * f, cy = ac[1] + (bc[1] - ac[1]) * f, h = w * a[3] / a[2];
      return [cx - w / 2, cy - h / 2, w, h];
    }

    /* ---------- the items ---------- */
    function build(it) {
      var g;
      if (it.k === 'seat') { var p = pt(W, it.at); g = el('g', { class: 'st ' + (it.cls || '') + (it.war ? ' war' : '') }); g.innerHTML = (it.war ? '<path class="sw" d="M-7-7 7 7M7-7-7 7M-9-4.5-4.5-9M4.5-9 9-4.5M-7 7l-2.2 2.2M7 7l2.2 2.2"/>' : '<circle class="rg" r="9"/><circle class="dt" r="4.5"/>') + (it.n ? '<text class="n">' + esc(it.n) + '</text>' : '') + (it.d ? '<text class="d">' + esc(it.d) + '</text>' : ''); gS.appendChild(g); it.p = p; }
      else if (it.k === 'leg') { var a = pt(W, it.a), b = pt(W, it.b); if (it.east && b[0] < a[0]) b = [b[0] + W.W, b[1]]; if (it.west && b[0] > a[0]) b = [b[0] - W.W, b[1]];
        g = el('g', { class: 'lgg ' + (it.cls || '') }); g.innerHTML = '<path class="rt"/><path class="ah" d="' + ARW + '"/>' + (it.g ? (VK[it.g] ? '<g class="gl vs vs-' + VK[it.g] + '">' + V[VK[it.g]] + '</g>' : '<path class="gl" d="' + G[it.g] + '"/>') : '') + (it.n ? '<text class="ln">' + esc(it.n) + '</text>' : ''); gL.appendChild(g); it.pa = a; it.pb = b; if (it.via) it.pl = poly([a].concat(it.via.map(function (v) { return pt(W, v); })).concat([b])); }
      else if (it.k === 'bloc') { g = el('g', { class: 'bl ' + (it.cls || '') }); var h = ''; (it.iso || []).forEach(function (c, i) { var d = W.c && W.c[c]; if (!d) return; h += '<path data-i="' + i + '" d="' + d + '"/>'; if (W.K && it.wrap) h += '<path data-i="' + i + '" d="' + d + '" transform="translate(' + W.W + ' 0)"/>'; }); g.innerHTML = h; gC.appendChild(g);
        if (it.n) { var t = el('g', { class: 'bln ' + (it.cls || '') }); t.innerHTML = '<text class="n">' + esc(it.n) + '</text>' + (it.d ? '<text class="d">' + esc(it.d) + '</text>' : ''); gB.appendChild(t); it.t = t; it.p = pt(W, it.lab); } }
      else if (it.k === 'rise') {   /* EN-5c-pick3b: what war spending made rise, at the place it was made: two bars (before, after) and a ghost for a goal, or, with q, a plain rising mark */
        g = el('g', { class: 'rs ' + (it.cls || '') }); var ox = it.ox || 0, oy = it.oy || 0, h = '<path class="ld" d="M0 0L' + ox + ' ' + oy + '"/><circle class="pd" r="2.6"/><g class="ch" transform="translate(' + ox + ' ' + oy + ')">';
        if (it.q) h += '<path class="qm" d="M0 0v-6h5v6M7 0v-11h5V0M14 0v-17h5V0M-1 0h21M10-21l4.5-5 4.5 5"/><text class="n" x="26" y="-12">' + esc(it.n) + '</text>' + (it.d ? '<text class="d" x="26" y="3">' + esc(it.d) + '</text>' : '');
        else { var mx = Math.max(it.v0, it.v1, it.goal || 0), H = it.H || 54, h0 = Math.max(2, H * it.v0 / mx), h1 = H * it.v1 / mx, sp = it.sp || 44, bw = 16, c0 = bw / 2, c1 = sp + bw / 2, c2 = 2 * sp + bw / 2; it.h1 = h1;   /* pick3b, looked at: bars set wider apart, so the years under them no longer run together */
          h += '<text class="n" x="0" y="' + (-H - 36) + '">' + esc(it.n) + '</text>' + (it.d ? '<text class="d u" x="0" y="' + (-H - 21) + '">' + esc(it.d) + '</text>' : '') +
            '<rect class="b0" x="0" y="' + (-h0) + '" width="' + bw + '" height="' + h0 + '"/><rect class="b1" x="' + sp + '" y="0" width="' + bw + '" height="0"/>' +
            (it.goal ? '<rect class="bg" x="' + 2 * sp + '" y="' + (-H) + '" width="' + bw + '" height="' + H + '"/><text class="d v" x="' + c2 + '" y="' + (-H - 3) + '">' + esc(it.ag || '') + '</text><text class="d y" x="' + c2 + '" y="13">' + esc(it.yg || 'goal') + '</text>' : '') +
            '<path class="bs" d="M-3 0H' + ((it.goal ? 2 * sp : sp) + bw + 3) + '"/><text class="d v" x="' + c0 + '" y="' + (-h0 - 3) + '">' + esc(it.a0) + '</text><text class="d v v1" x="' + c1 + '" y="-3">' + esc(it.a1) + '</text>' +
            '<text class="d y" x="' + c0 + '" y="13">' + esc(it.y0) + '</text><text class="d y" x="' + c1 + '" y="13">' + esc(it.y1) + '</text>'; }
        g.innerHTML = h + '</g>'; gS.appendChild(g); it.p = pt(W, it.at); }
      else if (it.k === 'dome') {   /* EN-5d: drawn along +x at one unit across: the pole runs in from the left, the canopy bulges to the right, away from the hand */
        g = el('g', { class: 'dm ' + (it.cls || '') }); var fa = pt(W, it.from), ap = pt(W, it.at), ax = ap[0] - fa[0], ay = ap[1] - fa[1], sp = it.span ? Math.abs(pt(W, [it.at[0], it.span[0]])[1] - pt(W, [it.at[0], it.span[1]])[1]) : Math.hypot(ax, ay) * .5;
        it.pf = fa; it.ap = ap; it.sp = sp; it.len = Math.hypot(ax, ay) / sp; it.ang = Math.atan2(ay, ax) * 180 / Math.PI;
        var D = .36, rimY = [-.5, -.3, -.1, .1, .3, .5], cn = 'M' + (-D) + ' -.5C' + (-D * .28) + ' -.5 0 -.27 0 0C0 .27 ' + (-D * .28) + ' .5 ' + (-D) + ' .5', sc = ''; for (var si = 4; si >= 0; si--) sc += 'Q' + (-D + .075) + ' ' + ((rimY[si] + rimY[si + 1]) / 2).toFixed(2) + ' ' + (-D) + ' ' + rimY[si];
        var rb = ''; rimY.slice(1, 5).forEach(function (y) { rb += 'M0 0C' + (-D * .1) + ' ' + (y * .62).toFixed(3) + ' ' + (-D * .42) + ' ' + (y * 1.02).toFixed(3) + ' ' + (-D) + ' ' + y; });
        g.innerHTML = '<path class="dp"/><g class="dc"><path class="df" d="' + cn + sc + 'Z"/><path class="dr" d="' + rb + '"/><path class="do" d="' + cn + sc + 'Z"/></g><path class="dt"/>'; gL.appendChild(g);
        var dt = el('g', { class: 'bln dml' }); dt.innerHTML = '<text class="n">' + esc(it.n) + '</text>' + (it.d ? '<text class="d">' + esc(it.d) + '</text>' : ''); gB.appendChild(dt); it.t = dt; it.p = pt(W, it.lab || it.at); }
      else if (it.k === 'lab') { g = el('g', { class: 'la ' + (it.cls || '') }); g.innerHTML = '<text class="n">' + esc(it.n) + '</text>' + (it.d ? '<text class="d">' + esc(it.d) + '</text>' : ''); gB.appendChild(g); it.p = pt(W, it.at); if (it.ld) { it.q = pt(W, it.ld); g.insertAdjacentHTML('afterbegin', '<path class="ldr"/><circle class="ldd" r="2.6"/>'); }   /* EN-6: a label in open water, with a thin line to its place */ }
      else if (it.k === 'pulse') { g = el('g', { class: 'pu ' + (it.cls || '') }); g.innerHTML = '<circle/><circle/><circle/>'; gL.appendChild(g); it.p = pt(W, it.at); }   /* OI-1: a shock that runs out from a place, three rings, then gone */
      else if (it.k === 'gate') { g = el('g', { class: 'gt ' + (it.cls || '') }); g.innerHTML = '<circle pathLength="100"/>'; gL.appendChild(g); it.p = pt(W, it.at); }   /* OI-1: a barrier round a place: it stands, then its pieces draw apart and it is gone */
      else if (it.k === 'stamp') { g = el('g', { class: 'sp ' + (it.cls || '') }); g.innerHTML = '<path d="M-11-11 11 11M11-11-11 11"/>' + (it.n ? '<text class="n" x="18" y="5">' + esc(it.n) + '</text>' : ''); gS.appendChild(g); it.p = pt(W, it.at); }   /* OI-1: refused: a cross on a road */
      it.g = it.g || ''; it.el = g;
      if (it.card) {   /* EN-5c-pick4: one pattern for every card: a button beside the item; the card says what it is and where it comes from */
        var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'en5-ck'; bt.setAttribute('aria-expanded', 'false'); bt.setAttribute('aria-label', it.card[0] + ': open its card');
        bt.innerHTML = '<span aria-hidden="true">+</span>'; bt.style.visibility = 'hidden'; hot.appendChild(bt); it.btn = bt;
        bt.addEventListener('click', function (e) { e.stopPropagation(); if (M.cardOf === it) cardOff(true); else cardOn(it); });
      }
      return it;
    }
    /* the card: one at a time; Escape, its own close button, a click elsewhere or the item leaving closes it; focus goes back to the button */
    var cardEl = null; M.cardOf = null;
    function cardOn(it) {
      cardOff(false); var c = cardEl = document.createElement('div'), id = 'en5ck-' + Math.random().toString(36).slice(2, 7);
      c.className = 'en5-ckc'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-labelledby', id); c.tabIndex = -1;
      c.innerHTML = '<p class="t" id="' + id + '">' + esc(it.card[0]) + '</p><p class="b">' + esc(it.card[1]) + '</p><p class="s">' + esc(it.card[2]) + '</p><button type="button" class="x" aria-label="Close the card">×</button>';
      hot.appendChild(c); M.cardOf = it; it.btn.setAttribute('aria-expanded', 'true');
      c.querySelector('.x').addEventListener('click', function (e) { e.stopPropagation(); cardOff(true); });

      c.addEventListener('click', function (e) { e.stopPropagation(); });
      placeCard(); c.querySelector('.x').focus({ preventScroll: true });
      setTimeout(function () { document.addEventListener('click', outside, true); }, 0); window.addEventListener('keydown', escKey, true);   /* capture: the telling's own keys never see this Escape */
    }
    function escKey(e) { if (e.key === 'Escape' && cardEl) { e.stopImmediatePropagation(); e.preventDefault(); cardOff(true); } }
    function outside(e) { if (cardEl && !cardEl.contains(e.target) && !(M.cardOf && M.cardOf.btn === e.target)) cardOff(false); }
    function cardOff(back) { document.removeEventListener('click', outside, true); window.removeEventListener('keydown', escKey, true); if (!cardEl) return; var it = M.cardOf; if (cardEl.parentNode) cardEl.parentNode.removeChild(cardEl); cardEl = null; M.cardOf = null;
      if (it && it.btn) { it.btn.setAttribute('aria-expanded', 'false'); if (back && it.btn.isConnected) it.btn.focus({ preventScroll: true }); } }
    function placeCard() { if (!cardEl || !M.cardOf) return; var b = M.cardOf.btn, R = hostRect(), w = cardEl.offsetWidth, h = cardEl.offsetHeight, x = parseFloat(b.dataset.x) || 0, y = parseFloat(b.dataset.y) || 0;
      var l = x + 18 + w > R.w - 8 ? x - 18 - w : x + 18; cardEl.style.left = Math.max(8, Math.min(R.w - w - 8, l)) + 'px'; var nb = document.getElementById('isx-nrb'), fl = nb && nb.offsetHeight ? Math.min(R.h, nb.getBoundingClientRect().top - host.getBoundingClientRect().top) : R.h;   /* the card ends above the box of words, its source line too (28 Dec) */
      cardEl.style.top = Math.max(8, Math.min(fl - h - 8, y - 22)) + 'px'; }
    M.cardOff = cardOff;
    /* set the list: items keep their element (and their start) when their id stays; a new id arrives now; an id gone leaves */
    M.set = function (list, opt) {
      opt = opt || {}; var now = performance.now(), inst = !!opt.instant || still(), keep = {};
      M.items.forEach(function (it) { keep[it.id] = it; });
      var next = [];
      (list || []).forEach(function (s, j) { var id = s.id || (s.k + ':' + j), it = keep[id];
        if (!it) { it = build(Object.assign({}, s, { id: id, g: s.g })); it.on = inst ? -1e9 : now + (s.delay || 0); if (it.dr) it.dr = -1e9; }
        else if (it.drift) { if (s.dr && !it.dr) it.dr = inst ? -1e9 : Math.max(now, it.on + 260); else if (!s.dr) it.dr = 0; }   /* EN-5d: the break comes with its words; Back puts the pieces together again */
        delete keep[id]; next.push(it); });
      Object.keys(keep).forEach(function (id) { var it = keep[id]; if (it.el && it.el.parentNode) it.el.parentNode.removeChild(it.el); if (it.t && it.t.parentNode) it.t.parentNode.removeChild(it.t);
        if (it.btn) { if (M.cardOf === it) cardOff(false); if (it.btn.parentNode) it.btn.parentNode.removeChild(it.btn); } });
      M.items = next; loose(); kick();
    };
    M.caption = function (h) { cap.innerHTML = h || ''; cap.hidden = !h; };
    M.stop = function () { cancelAnimationFrame(M.raf); M.raf = 0; };
    M.finish = function (run) {   /* run (OI-1): what arrives is whole at once, the camera travels on */ M.items.forEach(function (it) { it.on = -1e9; if (it.dr) it.dr = -1e9; }); if (!run) M.cam0 = null; draw(performance.now()); if (run && M.cam0) kick(); };
    M.busy = function () { var now = performance.now(); return !!M.cam0 || M.items.some(function (it) { return now - it.on < dur(it) || (it.dr && now - it.dr < DRIFT); }); };
    var DRIFT = 2600;
    function dur(it) { return it.k === 'rise' ? 1500 : it.k === 'gate' ? 2600 : it.k === 'pulse' ? (it.ms || 3600) : it.k === 'stamp' ? 700 : it.k === 'leg' || it.k === 'dome' ? (it.ms || 1600) : it.k === 'bloc' ? 520 + ((it.iso || []).length - 1) * (it.step || 90) : 520; }
    /* ---------- EN-6 (19 Dec 2026) · the names find their room ----------
       Names were set where the list put them: on another name, under the card at the left, across the frame's edge (most on a phone). Once the camera rests, every
       name is measured against the frame, the clock, the card, the archive's piece, the box of words and the names already standing. It keeps its place, or steps
       aside by a few lines; a name whose place is out of view or under a card waits. The newest page's names and the hubs choose first. Positions only: no word changes. */
    var TD = [], SH = [], free6 = function (g) { g.style.translate = ''; g.style.visibility = ''; if (!g.querySelectorAll) return; [].forEach.call(g.querySelectorAll('text, .ldr, .ldd'), function (t) { t.style.translate = ''; t.style.display = ''; }); };
    function loose() { M.tk = (M.tk || 0) + 1; TD.forEach(clearTimeout); TD = []; SH.forEach(free6); SH = []; }
    function tidySoon() { TD.forEach(clearTimeout); TD = [0, 500, 1400, 2800].map(function (ms) { return setTimeout(tidy, ms); }); }
    function tidy() {
      if (!root.isConnected || !root.getClientRects().length || M.cam0 || !M.camNow) return; SH.forEach(free6); SH = [];
      var hr = host.getBoundingClientRect(), B = { l: Math.max(hr.left, 0) + 6, t: Math.max(hr.top, 0) + 6, r: Math.min(hr.right, window.innerWidth) - 6, b: Math.min(hr.bottom, window.innerHeight) - 6 }, O = [], u = M.u, full = root.classList.contains('full');
      var shown = function (e) { if (!e || !e.getClientRects().length) return null; var c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity < .1) return null; var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null; };
      if (full) { [].forEach.call(document.querySelectorAll('.en4-tri.on, .en4-plate.on .it, .orr.en .orr-fn, .orr.en .orr-yr, .orr.en .orr-enck, .oi-as.on, .en5-cb, #en6-top, .hud-top, #isx-nrb:not([hidden]) .nrb-holo, #isx-nrb:not([hidden]) .nrb-lens' + (window.innerWidth < 641 ? ', #isx-nrb:not([hidden])' : '')), function (e) { var r = shown(e); if (r) O.push([r.left - 4, r.top - 3, r.right + 4, r.bottom + 3]); });
        [].forEach.call(document.querySelectorAll('.orr-enhs .orr-enh > *'), function (g) { if (g.style.opacity !== '1') return; var r = shown(g.querySelector('.enh-plate') || g); if (r) O.push([r.left - 4, r.top - 3, r.right + 4, r.bottom + 3]); }); }
      else { var fc = shown(host.parentNode && host.parentNode.querySelector('figcaption')); if (fc) O.push([fc.left, fc.top, fc.right, fc.bottom]); }
      var cr = shown(cap.hidden ? null : cap); if (cr && cap.textContent) O.push([cr.left, cr.top, cr.right, cr.bottom]);
      var hits = function (r, A) { var s = 0; A.forEach(function (o) { var x = Math.min(r[2], o[2]) - Math.max(r[0], o[0]), y = Math.min(r[3], o[3]) - Math.max(r[1], o[1]); if (x > 1 && y > 1) s += x * y; }); return s; };
      var at = function (p) { return [hr.left + (p[0] - M.camNow[0]) / u, hr.top + (p[1] - M.camNow[1]) / u]; }, inO = function (q) { return O.some(function (o) { return q[0] > o[0] && q[0] < o[2] && q[1] > o[1] && q[1] < o[3]; }); };
      var boxOf = function (g) { var b = null; (g.tagName === 'text' ? [g] : [].slice.call(g.querySelectorAll('text'))).forEach(function (t) { if (!t.textContent || t.style.display === 'none' || getComputedStyle(t).display === 'none') return; var r = t.getBoundingClientRect(); if (!r.width) return; var h = (r.bottom - r.top) * .14; b = b ? [Math.min(b[0], r.left), Math.min(b[1], r.top + h), Math.max(b[2], r.right), Math.max(b[3], r.bottom - h)] : [r.left, r.top + h, r.right, r.bottom - h]; }); return b; };
      var hide = function (g) { g.style.visibility = 'hidden'; SH.push(g); }, P = [], L = [];
      M.items.forEach(function (it, i) { it.i6 = i; if (!it.el || performance.now() < it.on) return;
        if (it.k === 'rise') { var q0 = at(it.p), b0 = boxOf(it.el); if (!b0) return; if (q0[0] < B.l || q0[0] > B.r || q0[1] < B.t || q0[1] > B.b || b0[0] < B.l - 4 || b0[2] > B.r + 4 || inO(q0)) { hide(it.el); return; }
          var m6 = null; [[0, 0], [30, 0], [60, 0], [90, 0], [-40, 0], [0, 24], [0, 46], [40, 34], [76, 34], [0, -30], [0, -60], [60, -40], [110, 20]].forEach(function (t) { if (m6 && !m6[0]) return; var q = [b0[0] + t[0], b0[1] + t[1], b0[2] + t[0], b0[3] + t[1]]; if (q[0] < B.l - 4 || q[2] > B.r + 4 || q[1] < B.t || q[3] > B.b) return; var s = hits(q, O) * 3 + hits(q, P); if (!m6 || s < m6[0]) m6 = [s, t, q]; });
          if (m6 && (m6[1][0] || m6[1][1])) { it.el.style.translate = (m6[1][0] * u).toFixed(2) + 'px ' + (m6[1][1] * u).toFixed(2) + 'px'; SH.push(it.el); } P.push(m6 ? m6[2] : b0); return; }
        var g = it.k === 'bloc' || it.k === 'dome' ? it.t : it.k === 'leg' ? it.el.querySelector('.ln') : it.el; if (!g) return; if (it.k === 'seat') { var q = at(it.p); if (q[0] < B.l - 4 || q[0] > B.r + 4 || q[1] < B.t - 4 || q[1] > B.b + 4 || inO(q)) { hide(g); return; } P.push([q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6]); }
        if (it.n) L.push([(/hub/.test(it.cls || '') ? 1e6 : 0) + (it.k === 'bloc' ? 5e5 : 0) + i, it, g]); });
      L.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (x) { var it = x[1], g = x[2], own = it.k === 'seat', best = null, d = g.querySelector && g.querySelector('.d');
        for (var pass = 0; pass < (d ? 2 : 1) && !(best && !best[0]); pass++) { if (pass) d.style.display = 'none'; var r = boxOf(g); if (!r) return; var w = r[2] - r[0], h = r[3] - r[1], cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
          if (it.k === 'lab' && !it.ld && it.i6 < M.items.length - 2 && inO(at(it.p))) { hide(g); return; }
          if (!own && (cx < B.l - 60 || cx > B.r + 60 || cy < B.t - 20 || cy > B.b + 20)) { hide(g); return; }
          var sx = r[0] < B.l ? B.l - r[0] : r[2] > B.r ? B.r - r[2] : 0, sy = r[1] < B.t ? B.t - r[1] : r[3] > B.b ? B.b - r[3] : 0, T = [[0, 0]]; [h + 4, 2 * h + 6, 3 * h + 8].forEach(function (k) { T.push([0, k], [0, -k]); }); [w * .35, w * .7, w + 26].forEach(function (k) { T.push([k, 0], [-k, 0], [k, h + 4], [-k, h + 4], [k, -h - 4], [-k, -h - 4]); });
          if (own && T.length > 1) T = T.slice(0, 3).concat([[w + 26, 0], [-w - 26, 0], [w * .5 + 13, h + 4], [-w * .5 - 13, h + 4], [w * .5 + 13, -h - 4], [-w * .5 - 13, -h - 4], [0, 2 * h + 6], [0, -2 * h - 6]]);
          T.forEach(function (t, j) { if (best && !best[0]) return; var a = sx + t[0], b = sy + t[1], q = [r[0] + a, r[1] + b, r[2] + a, r[3] + b]; if (q[0] < B.l - 1 || q[2] > B.r + 1 || q[1] < B.t - 1 || q[3] > B.b + 1) return; var s = hits(q, O) * 3 + hits(q, P); if (!best || s < best[0] - .5) best = [s, a, b, q, pass]; }); }
        if (d && (!best || best[4] === 0)) d.style.display = ''; else if (d) SH.push(g);
        if (!best || best[0] > 24) { if (d) d.style.display = ''; hide(g); return; }
        if (best[1] || best[2]) { SH.push(g); if (own || it.ld) [].forEach.call(g.querySelectorAll('text, .ldr, .ldd'), function (t) { if (t.tagName === 'text') t.style.translate = best[1].toFixed(1) + 'px ' + best[2].toFixed(1) + 'px'; else t.style.display = 'none'; });   /* a place's dot stays where the place is: only its name moves */
          else g.style.translate = (best[1] * u).toFixed(2) + 'px ' + (best[2] * u).toFixed(2) + 'px'; } P.push([best[3][0] - 3, best[3][1] - 1, best[3][2] + 3, best[3][3] + 1]); });
    }
    M.tidy = tidy;
    function kick() { if (!M.raf) M.raf = requestAnimationFrame(tick); }
    function tick(now) { M.raf = 0; M.frameNo = (M.frameNo || 0) + 1; draw(now); if (!still() && M.busy()) { M.raf = requestAnimationFrame(tick); if (!M.cam0 && M.td0 !== M.tk) { M.td0 = M.tk; tidySoon(); } } else tidySoon(); if (still()) { M.items.forEach(function (it) { if (now - it.on < dur(it)) it.on = -1e9; if (it.dr) it.dr = -1e9; }); M.cam0 = null; draw(now); } }

    var BB = null, bsK = '';
    function base(v, u, R) {
      if (!M.cam0) { if (BB || bsK !== v.join()) { BB = null; bsK = v.join(); bs.style.cssText = ''; bs.setAttribute('viewBox', v.map(function (x) { return x.toFixed(2); }).join(' ')); } return; }
      var a = v, b = M.cam, inB = function (c) { return BB && c[0] >= BB.x - .5 && c[1] >= BB.y - .5 && c[0] + c[2] <= BB.x + BB.w + .5 && c[1] + c[3] <= BB.y + BB.h + .5; };
      if (!inB(a) || !inB(b)) { var x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]), x1 = Math.max(a[0] + a[2], b[0] + b[2]), y1 = Math.max(a[1] + a[3], b[1] + b[3]), w = Math.max(x1 - x0, (y1 - y0) * R.w / R.h) * 1.02, h = w * R.h / R.w; if (w / a[2] > 2.3) { BB = null; bsK = ''; bs.style.cssText = ''; bs.setAttribute('viewBox', v.map(function (q) { return q.toFixed(2); }).join(' ')); return; }   /* a long rise from very close: the sheet would have to be painted several times larger than the screen, so it is drawn frame by frame as before */
        var z = Math.max(1, Math.min(1.7, w / b[2]));
        BB = { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2, w: w, h: h, z: z, u: w / (R.w * z) }; bsK = ''; bs.setAttribute('viewBox', [BB.x, BB.y, w, h].map(function (q) { return q.toFixed(2); }).join(' ')); bs.style.cssText = 'inset:auto;left:0;top:0;width:' + (R.w * z).toFixed(1) + 'px;height:' + (R.h * z).toFixed(1) + 'px;transform-origin:0 0;will-change:transform;'; }
      bs.style.transform = 'translate(' + ((BB.x - v[0]) / u).toFixed(2) + 'px, ' + ((BB.y - v[1]) / u).toFixed(2) + 'px) scale(' + (BB.u / u).toFixed(5) + ')';
    }
    function draw(now) {
      if (!M.cam) return; var v = camAt(now); M.camNow = v; var R = hostRect(), u = v[2] / R.w; M.u = u;
      sv.setAttribute('viewBox', v.map(function (x) { return x.toFixed(2); }).join(' ')); base(v, u, R); root.style.setProperty('--u', u.toFixed(4));
      M.items.forEach(function (it) {
        var t = now - it.on, f = Math.max(0, Math.min(1, t / dur(it))), g = it.el; if (!g) return;
        if (it.k === 'seat') { var s = out(t / 480); g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + (u * (.6 + .4 * s)).toFixed(4) + ')'); g.style.opacity = t < 0 ? 0 : Math.min(1, t / 380).toFixed(2);
          var sd = it.side || 'r', dx = sd === 'l' ? -13 : sd === 'r' ? 13 : 0, an = sd === 'l' ? 'end' : sd === 'r' ? 'start' : 'middle', dy = sd === 't' ? -16 - (it.d ? 17 : 0) : sd === 'b' ? 24 : 5;
          if (it.dx) dx += it.dx; if (it.dy) dy += it.dy;
          var far = it.dz && u > it.dz; g.classList.toggle('far', !!far); if (far && it.far) { sd = it.far; dx = sd === 'l' ? -11 : sd === 'r' ? 11 : 0; an = sd === 'l' ? 'end' : sd === 'r' ? 'start' : 'middle'; dy = sd === 't' ? -13 : sd === 'b' ? 21 : 5; }
          /* EN-6: a place's name that the frame would cut turns to the other side of its dot, or steps inside (“NEW YOR”, “DOLLAR RESERV” on the small map) */
          var sx6 = (it.p[0] - v[0]) / u, tx6 = g.querySelectorAll('text'); if (sx6 > 0 && sx6 < R.w) { if (!it.w6 || it.we !== root.dataset.era) { it.we = root.dataset.era; it.w6 = 0; [].forEach.call(tx6, function (tx) { try { it.w6 = Math.max(it.w6, tx.getComputedTextLength()); } catch (e) { /* not laid out */ } }); }
            var a6 = sx6 + dx - (an === 'end' ? it.w6 : an === 'middle' ? it.w6 / 2 : 0), b6 = a6 + it.w6; if (b6 > R.w - 8) { if (an === 'start' && sx6 - 13 - it.w6 > 8) { an = 'end'; dx = -13; } else dx -= b6 - R.w + 8; } else if (a6 < 8) { if (an === 'end' && sx6 + 13 + it.w6 < R.w - 8) { an = 'start'; dx = 13; } else dx += 8 - a6; } }
          tx6.forEach(function (tx, j) { tx.setAttribute('x', dx); tx.setAttribute('y', dy + j * 17); tx.setAttribute('text-anchor', an); }); }
        else if (it.k === 'leg') { var a = it.pa, b = it.pb, bow = it.bow || .18, rt = g.querySelector('.rt'), ah = g.querySelector('.ah'), gl = g.querySelector('.gl'), ln = g.querySelector('.ln'), d = '';
          var e = ease(f), fr = gl ? e : f;   /* the line and what travels on it share one parameter */
          if (fr > 0) { var n = Math.max(2, Math.round(56 * fr)); for (var j = 0; j <= n; j++) { var q = LP(it, fr * j / n); d += (j ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } }
          rt.setAttribute('d', d || 'M0 0'); var q2 = LP(it, fr), an2 = LT(it, Math.max(.001, fr));
          ah.setAttribute('transform', 'translate(' + q2[0].toFixed(1) + ' ' + q2[1].toFixed(1) + ') rotate(' + (an2 * 180 / Math.PI).toFixed(1) + ') scale(' + (u * 1.1).toFixed(4) + ')'); ah.style.opacity = f >= 1 ? 1 : 0;
          if (gl && gl.classList.contains('vs')) { var west = b[0] < a[0], hd = LT(it, Math.max(.001, Math.min(.999, e))) * 180 / Math.PI; if (west) hd = hd > 0 ? hd - 180 : hd + 180; hd = Math.max(-8, Math.min(8, hd));
            var vs = u * (M.vsz || .95), sail = f > 0 && f < 1 && !still(), ph = now / 1000;
            gl.setAttribute('transform', 'translate(' + q2[0].toFixed(1) + ' ' + q2[1].toFixed(1) + ') rotate(' + hd.toFixed(1) + ') scale(' + (vs * (west ? -1 : 1)).toFixed(4) + ' ' + vs.toFixed(4) + ')');
            var bb = gl.querySelector('.bob'); if (bb) bb.setAttribute('transform', sail ? 'translate(0 ' + (Math.sin(ph * 4.4) * .7).toFixed(2) + ') rotate(' + (Math.sin(ph * 2.2) * 3.2).toFixed(2) + ')' : '');
            var fg = gl.querySelector('.fg'); if (fg) fg.style.transform = sail ? 'skewY(' + (Math.sin(ph * 7) * 9).toFixed(1) + 'deg) scaleX(' + (.9 + .1 * Math.sin(ph * 5.3)).toFixed(3) + ')' : '';
            gl.querySelectorAll('.wk').forEach(function (w) { w.style.strokeDashoffset = (sail ? (ph * 22) % 8 : 0).toFixed(2); w.style.opacity = sail ? '' : 0; });
            gl.querySelectorAll('.smk circle').forEach(function (c, i) { var pp = ((ph * .75) + i / 4) % 1; c.setAttribute('cx', (2 - pp * 20 + (i % 2) * 6).toFixed(1)); c.setAttribute('cy', (-21 - pp * 7).toFixed(1)); c.setAttribute('r', (1.6 + pp * 4).toFixed(2)); c.style.opacity = sail ? ((1 - pp) * .55).toFixed(2) : 0; });
            gl.style.opacity = f > 0 && f < 1 ? Math.min(1, f * 6, (1 - f) * 6).toFixed(2) : (it.stay && f >= 1 ? 1 : 0); }
          else if (gl) { var q3 = LP(it, e), west = b[0] < a[0]; gl.setAttribute('transform', 'translate(' + q3[0].toFixed(1) + ' ' + q3[1].toFixed(1) + ') scale(' + (u * 1.15 * (west ? -1 : 1)).toFixed(4) + ' ' + (u * 1.15).toFixed(4) + ')'); gl.style.opacity = f > 0 && f < 1 ? Math.min(1, f * 6, (1 - f) * 6).toFixed(2) : (it.stay && f >= 1 ? 1 : 0); }
          if (ln) { var m = LP(it, it.lt != null ? it.lt : .5); ln.setAttribute('transform', 'translate(' + m[0].toFixed(1) + ' ' + m[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); ln.setAttribute('x', it.lx || 0); ln.setAttribute('y', it.ly != null ? it.ly : -9); ln.setAttribute('text-anchor', it.la || 'middle'); ln.style.opacity = Math.max(0, Math.min(1, (f - .55) / .3)).toFixed(2); } }
        else if (it.k === 'bloc') { var P = g.querySelectorAll('path'), st = it.step || 90; P.forEach(function (p) { var k = +p.dataset.i, o2 = Math.max(0, Math.min(1, (t - k * st) / 420)); p.style.opacity = o2.toFixed(2); });
          if (it.drift) { var dq = it.dr ? ease((now - it.dr) / DRIFT) : 0; g.style.setProperty('--brk', dq.toFixed(3)); g.classList.toggle('gone', dq >= 1);
            if (!it.dv) { var hb = null, hi = (it.iso || []).indexOf(it.hub); it.dv = []; P.forEach(function (p) { var b = null; try { b = p.getBBox(); } catch (e) { b = null; } var c = b ? [b.x + b.width / 2, b.y + b.height / 2] : [0, 0]; it.dv[+p.dataset.i] = c; }); hb = pt(W, [44, 55.5]);   /* from the heart of the Union (its west, where the pieces met), not from the middle of Siberia */
              it.dv = it.dv.map(function (c, k) { if (!c || k === hi) return [0, 0]; var dx = c[0] - hb[0], dy = c[1] - hb[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; }); }
            P.forEach(function (p) { var w = it.dv[+p.dataset.i] || [0, 0], a = 17 * u * dq; p.setAttribute('transform', dq ? 'translate(' + (w[0] * a).toFixed(2) + ' ' + (w[1] * a).toFixed(2) + ')' : ''); }); }
          if (it.t) { it.t.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); it.t.style.opacity = Math.max(0, Math.min(1, (t - 200) / 400)).toFixed(2); it.t.querySelectorAll('text').forEach(function (tx, j) { tx.setAttribute('x', 0); tx.setAttribute('y', j * 17); tx.setAttribute('text-anchor', it.la || 'middle'); }); } }
        else if (it.k === 'dome') { var e1 = out(f / .45), e2 = ease((f - .3) / .7), x1 = it.pf[0] + (it.ap[0] - it.pf[0]) * e1, y1 = it.pf[1] + (it.ap[1] - it.pf[1]) * e1; g.style.opacity = f > 0 ? 1 : 0;
          g.querySelector('.dp').setAttribute('d', 'M' + it.pf[0].toFixed(1) + ' ' + it.pf[1].toFixed(1) + 'L' + x1.toFixed(1) + ' ' + y1.toFixed(1));
          g.querySelector('.dc').setAttribute('transform', 'translate(' + it.ap[0].toFixed(1) + ' ' + it.ap[1].toFixed(1) + ') rotate(' + it.ang.toFixed(1) + ') scale(' + it.sp.toFixed(2) + ') scale(' + (1.35 - .35 * e2).toFixed(3) + ' ' + (.08 + .92 * e2).toFixed(3) + ')'); g.querySelector('.dc').style.opacity = Math.max(0, Math.min(1, (f - .28) / .12)).toFixed(2);
          it.t.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); it.t.style.opacity = Math.max(0, Math.min(1, (f - .45) / .3)).toFixed(2); it.t.querySelectorAll('text').forEach(function (tx, j) { tx.setAttribute('x', 0); tx.setAttribute('y', j * 17); tx.setAttribute('text-anchor', it.la || 'middle'); }); }
        else if (it.k === 'rise') { g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); g.style.opacity = Math.max(0, Math.min(1, t / 400)).toFixed(2);
          var b1 = g.querySelector('.b1'), v1 = g.querySelector('.v1'); if (b1) { var hh = it.h1 * out((t - 350) / 1000); b1.setAttribute('y', (-hh).toFixed(1)); b1.setAttribute('height', Math.max(0, hh).toFixed(1)); if (v1) { v1.setAttribute('y', (-hh - 3).toFixed(1)); v1.style.opacity = Math.max(0, Math.min(1, (t - 1000) / 300)).toFixed(2); } } }
        else if (it.k === 'pulse') { g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); [].forEach.call(g.children, function (c, j) { var q = Math.max(0, Math.min(1, (f * 1.5 - j * .25))); c.setAttribute('r', (8 + (it.r || 90) * out(q)).toFixed(1)); c.style.opacity = q > 0 && q < 1 ? ((1 - q) * .9).toFixed(2) : 0; }); }
        else if (it.k === 'gate') { g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); var gq = ease((f - .35) / .65), gc = g.firstChild; if (it.shut) gq = 1 - ease(f / .6);   /* EN-6b: shut: 1, the barrier closes instead, and stays */ gc.setAttribute('r', ((it.r || 46) * (1 + .5 * gq)).toFixed(1)); gc.setAttribute('stroke-dasharray', (6 * (1 - gq)).toFixed(2) + ' ' + (2 + 6 * gq).toFixed(2)); g.style.opacity = (Math.min(1, Math.max(0, t / 300)) * (1 - gq * (it.leave || 1))).toFixed(2); }
        else if (it.k === 'stamp') { g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + (u * (1.8 - .8 * out(f))).toFixed(4) + ')'); g.style.opacity = Math.max(0, Math.min(1, t / 180)).toFixed(2); }
        else if (it.k === 'lab') { g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); g.style.opacity = Math.max(0, Math.min(1, t / 500)).toFixed(2); g.querySelectorAll('text').forEach(function (tx, j) { tx.setAttribute('x', 0); tx.setAttribute('y', j * 16); tx.setAttribute('text-anchor', it.la || 'middle'); }); if (it.q) { var lx = (it.q[0] - it.p[0]) / u, ly = (it.q[1] - it.p[1]) / u, x0 = it.hw || (it.hw = 0, [].forEach.call(g.querySelectorAll('text'), function (tx) { try { it.hw = Math.max(it.hw, tx.getComputedTextLength() / 2 + 8); } catch (e) { it.hw = 74; } }), it.hw); if (lx < 0) x0 = -x0; g.firstChild.setAttribute('d', 'M' + x0 + ' -4L' + lx.toFixed(1) + ' ' + ly.toFixed(1)); g.children[1].setAttribute('cx', lx.toFixed(1)); g.children[1].setAttribute('cy', ly.toFixed(1)); } }
        if (it.btn) {   /* pick4: the button stands at the end of the item's first line of words, in the host's pixels */
          var tn = g.querySelector('text.n'), bb = null; try { bb = tn && tn.getBBox(); } catch (e) { bb = null; }
          var px = (it.p[0] - v[0]) / u, py = (it.p[1] - v[1]) / u; if (it.k === 'rise') { px += (it.ox || 0); py += (it.oy || 0); }
          if (bb && bb.width) { px += bb.x + bb.width + 14; py += bb.y + bb.height / 2; } else px += 16;
          var op = +g.style.opacity; it.btn.dataset.x = px.toFixed(1); it.btn.dataset.y = py.toFixed(1); it.btn.style.transform = 'translate(' + px.toFixed(1) + 'px, ' + py.toFixed(1) + 'px)';
          var vis = op > .6 && px > 0 && py > 0 && px < R.w && py < R.h; it.btn.style.visibility = vis ? '' : 'hidden'; if (!vis && M.cardOf === it) cardOff(false); }
      });
      placeCard(); fx.setAttribute('viewBox', sv.getAttribute('viewBox')); streams();
    }
    function streams() {
      var now = performance.now(), Q = M.items.filter(function (it) { return it.k === 'leg' && it.stream && it.el && (still() || now - it.on > dur(it)); }), st9 = still(), key = Q.map(function (it) { return it.id + it.stream; }).join('|') + (st9 ? 's' : 'm');
      if (key === fxK) { if (fx.pauseAnimations) { if (document.hidden || X.orrPaused) fx.pauseAnimations(); else fx.unpauseAnimations(); } return; } fxK = key; fx.innerHTML = '';
      Q.forEach(function (it) { var n = it.stream, s = it.sec || 5, d = it.el.querySelector('.rt').getAttribute('d'); for (var i = 0; i < n; i++) { var g = el('g', { class: 'fxc ' + (it.cls || '') }); g.innerHTML = '<circle class="o"/><circle class="i"/>';
        if (st9) { var q = LP(it, (i + .5) / n); g.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ')'); } else g.appendChild(el('animateMotion', { dur: s + 's', begin: (-s * i / n).toFixed(2) + 's', repeatCount: 'indefinite', path: d })); fx.appendChild(g); } });
    }
    M.streams = streams;
    M.draw = function () { draw(performance.now()); };
    M.destroy = function () { cardOff(false); M.stop(); if (root.parentNode) root.parentNode.removeChild(root); };
    return M;
  }
  X.mapkit = { make: make, proj: proj, G: G, V: V };
})();
