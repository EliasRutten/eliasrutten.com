/* The Imperial Stack v2 · flow.js (round MD-2, 23 Dec 2026)
   THE MONEY MOVES. (Elias: “it looked good when it was still moving”; “you removed some of the shininess and cool rendering when the flows used to connect”.)
   The lines themselves stand still, so they can be read; light runs along them, from the box that pays to the box that is paid.
   · at rest: quiet streaks on every line that carries money or goods, one for each 420 units of its length;
   · in focus (a sentence of T. Bill's, a dispatch, a lever, a box): brighter streaks on the lit lines only, none elsewhere;
   · a line that connects: its light runs ahead and draws the line behind it; where it arrives the box lights up, one gleam across it. Lines that follow
     from one another connect in that order, so a chain reads as a chain.
   One canvas over the board's drawing (#isx-flow), so a picture of the flow repaints no line and no box. Thirty pictures a second, sixty while something
   connects; the page's own registry (v2/perf.js) stops it off screen, in a hidden tab and under reduced motion. Phones keep the page's own moving dots.
   Seam: ISX.flow { on(), sync(hover), connect([edges], { sweep, quick }) }. It reads the lines the page drew (.fe: data-tb while he briefs, .on otherwise). */
(function () {
  'use strict';
  var X = window.ISX, P = window.ISXP; if (!X || !P) return;
  var root = X.root, $ = X.$, F = X.flow = {}, cv = null, cx = null, first = null, L = [], mode = 'rest', sparks = [], hits = [], run = false, raf = 0, was = 0, W = 0, H = 0, dpr = 1, sprite = {}, held = null;
  var still = function () { return !!X.reduce || root.classList.contains('rm') || (P.k && P.k.still); };
  F.on = function () { return window.innerWidth > 760 && !still(); };
  var here = function () { return X.view === 'fin' && X.finMode === 'plumb' && window.innerWidth > 760 && !!$('rmap'); };
  var rgb = function (h) { var n = parseInt(String(h || '#8597a6').slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  /* 31 Dec 2026: opening the machinery took a second and a half, and four fifths of it was the browser being asked, 20,000 times, where a point on a line lies
     (getPointAtLength), again for each of the board's three drawings. The lines are straight runs with round corners (M, L, Q), so the points are worked out here,
     and kept by the line's own shape. A shape this does not know is still asked of the browser. */
  var seenD = {};
  function walk(d) {
    var T = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], P = [], i = 0, x = 0, y = 0, c = '', N = function () { return +T[i++]; }, k, u, x1, y1, x2, y2;
    while (i < T.length) {
      if (/[a-zA-Z]/.test(T[i])) c = T[i++];
      if (c === 'M' || c === 'L') { x = N(); y = N(); } else if (c === 'H') x = N(); else if (c === 'V') y = N();
      else if (c === 'Q') { x1 = N(); y1 = N(); x2 = N(); y2 = N(); for (k = 1; k < 8; k++) { u = k / 8; P.push([(1 - u) * (1 - u) * x + 2 * u * (1 - u) * x1 + u * u * x2, (1 - u) * (1 - u) * y + 2 * u * (1 - u) * y1 + u * u * y2]); } x = x2; y = y2; }
      else return null;
      if (!isFinite(x) || !isFinite(y)) return null; P.push([x, y]);
    }
    if (P.length < 2) return null;
    var S = [0], j = 1; for (k = 1; k < P.length; k++) S.push(S[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    var len = S[S.length - 1], n = Math.max(2, Math.ceil(len / 4)), a = new Float32Array((n + 1) * 2), s, f; if (!len) return null;
    for (k = 0; k <= n; k++) { s = len * k / n; while (j < S.length - 1 && S[j] < s) j++; f = S[j] > S[j - 1] ? (s - S[j - 1]) / (S[j] - S[j - 1]) : 0; a[k * 2] = P[j - 1][0] + (P[j][0] - P[j - 1][0]) * f; a[k * 2 + 1] = P[j - 1][1] + (P[j][1] - P[j - 1][1]) * f; }
    return { len: len, n: n, a: a };
  }
  function ask(p) { var len = p.getTotalLength(), n = Math.max(2, Math.ceil(len / 4)), a = new Float32Array((n + 1) * 2), i, q; for (i = 0; i <= n; i++) { q = p.getPointAtLength(len * i / n); a[i * 2] = q.x; a[i * 2 + 1] = q.y; } return { len: len, n: n, a: a }; }

  /* the lines, sampled once for every drawing of the board: a point each 4 units along the way */
  function read() {
    var svg = $('rmap'), E = [].slice.call(svg.querySelectorAll('.fe')), R = X.sim.relations;
    first = E[0]; L = E.map(function (p) {
      var d = p.getAttribute('d') || '', g = seenD[d] || (seenD[d] = walk(d) || ask(p)), len = g.len, n = g.n, a = g.a;
      var k = +p.dataset.e, c = p.getAttribute('class');
      return { p: p, i: k, len: len, n: n, a: a, c: rgb(p.getAttribute('stroke')), dot: /\b(rule|sig)\b/.test(c), from: R[k] && R[k][0], to: R[k] && R[k][1], ph: (k * .618) % 1, lit: false };
    });
    sparks = []; hits = [];
  }
  function fresh() { var svg = $('rmap'), e = svg && svg.querySelector('.fe'); if (!e) return false; if (e !== first) { read(); state(); } return true; }
  function state() {
    var tb = root.classList.contains('tb-on'), n = 0;
    L.forEach(function (l) { l.lit = tb ? !!l.p.dataset.tb : l.p.classList.contains('on'); if (l.lit) n++; });
    mode = !n ? (tb && root.classList.contains('tb-focus') || root.querySelector('#isx-rmap .fn.dim') ? 'none' : 'rest') : n > L.length * .8 ? 'all' : 'lit';
  }
  F.sync = function () { if (!here() || !fresh()) return; state(); P.sync(); };

  /* ---------- connecting ---------- */
  F.connect = function (ids, o) {
    o = o || {}; if (!F.on() || !here() || !fresh() || document.hidden) return false;
    sparks.forEach(end); sparks = []; hits = [];
    var S = ids.map(function (i) { return L.filter(function (l) { return l.i === i; })[0]; }).filter(Boolean), t = performance.now(), by = {};
    if (o.sweep) S = S.slice().sort(function (a, b) { return a.a[0] - b.a[0]; });
    var made = S.map(function (l) { return { l: l, dur: o.sweep ? 520 : Math.max(420, Math.min(900, 260 + l.len * 1.15)) * (o.quick ? .7 : 1), t0: null }; });
    if (o.sweep) made.forEach(function (s, j) { s.t0 = t + 80 + j * 20; });
    else {   /* a line waits for the one that feeds it; a ring starts at its first line */
      var place = function (s, seen) { if (s.t0 != null) return s.t0; if (seen.indexOf(s) >= 0) return t; var at = t;
        made.forEach(function (q) { if (q !== s && q.l.to === s.l.from && made.indexOf(q) < made.indexOf(s)) at = Math.max(at, place(q, seen.concat([s])) + q.dur * .8); }); s.t0 = at; return at; };
      made.forEach(function (s, j) { place(s, []); if (s.t0 === t) s.t0 = t + Math.min(j, 5) * 70; });
    }
    made.forEach(function (s) { s.hit = !by[s.l.to]; by[s.l.to] = 1; s.soft = !!o.sweep; set(s, 0); });
    sparks = made; kick(); return true;
  };
  function set(s, e) { var p = s.l.p; if (s.l.dot) { p.style.strokeOpacity = e ? '' : '0'; } else { p.style.strokeDasharray = s.l.len + ' ' + s.l.len; p.style.strokeDashoffset = (s.l.len * (1 - e)).toFixed(1); } p.style.setProperty('marker-end', 'none', 'important'); }
  function end(s) { var p = s.l.p; p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; p.style.strokeOpacity = ''; p.style.markerEnd = ''; if (p.dataset.tb) { var m = p.getAttribute('marker-end'); if (m) p.style.setProperty('marker-end', m, 'important'); } }

  /* ---------- the picture ---------- */
  function size() {
    var svg = $('rmap'), st = svg && svg.parentNode; if (!st) return false;
    if (!cv || cv.parentNode !== st) { cv = document.createElement('canvas'); cv.id = 'isx-flow'; cv.setAttribute('aria-hidden', 'true'); st.appendChild(cv); cx = cv.getContext('2d'); W = 0; }
    var w = svg.clientWidth, h = svg.clientHeight, d = Math.min(P.tier === 'low' ? 1.25 : 1.6, window.devicePixelRatio || 1); if (!w || !h) return false;
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    return true;
  }
  function glow(c) {   /* a soft disc of one colour, drawn once */
    var k = c.join(); if (sprite[k]) return sprite[k]; var s = document.createElement('canvas'); s.width = s.height = 64; var g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.14, 'rgba(' + c.map(function (v) { return Math.round(v + (255 - v) * .55); }).join() + ',.95)'); r.addColorStop(.36, 'rgba(' + k + ',.38)'); r.addColorStop(1, 'rgba(' + k + ',0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return sprite[k] = s;
  }
  function at(l, s) { var u = Math.max(0, Math.min(.99999, s / l.len)) * l.n, j = u | 0, f = u - j; return [l.a[j * 2] + (l.a[j * 2 + 2] - l.a[j * 2]) * f, l.a[j * 2 + 1] + (l.a[j * 2 + 3] - l.a[j * 2 + 1]) * f]; }
  function streak(l, s, len, al, w) {
    if (al <= .01) return; var N = 6, j, a, b, q, i, i1, col = l.c.join(), hot = l.c.map(function (v) { return Math.round(v + (255 - v) * .45); }).join();
    for (j = 0; j < N; j++) {
      a = s - len * (1 - j / N); b = s - len * (1 - (j + 1) / N); if (b <= 0) continue; a = Math.max(0, a);
      cx.beginPath(); q = at(l, a); cx.moveTo(q[0], q[1]); i1 = Math.floor(b / l.len * l.n); for (i = Math.ceil(a / l.len * l.n + .001); i <= i1; i++) cx.lineTo(l.a[i * 2], l.a[i * 2 + 1]); q = at(l, b); cx.lineTo(q[0], q[1]);
      cx.strokeStyle = 'rgba(' + (j > 3 ? hot : col) + ',' + (al * Math.pow((j + 1) / N, 1.7)).toFixed(3) + ')'; cx.lineWidth = w * (.6 + .5 * (j + 1) / N); cx.stroke();
    }
    q = at(l, s); var r = w * 4.4; cx.globalAlpha = al; cx.drawImage(glow(l.c), q[0] - r, q[1] - r, r * 2, r * 2); cx.globalAlpha = 1;
  }
  function rr(x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); }
  function hit(h, now) {   /* the box is reached: a ring that opens and goes, and one gleam across its face */
    var u = (now - h.t0) / 760; if (u >= 1) return false; var b = h.b, c = h.c.join(), k = (h.soft ? .55 : 1), o = 1 + 7 * ease(u), f = Math.pow(1 - u, 1.8) * k;
    [[7, .13], [3.4, .3], [1.3, .85]].forEach(function (q) { cx.strokeStyle = 'rgba(' + c + ',' + (f * q[1]).toFixed(3) + ')'; cx.lineWidth = q[0]; rr(b.x - o, b.y - o, b.w + o * 2, b.h + o * 2, b.r + o); cx.stroke(); });
    if (u < .75) { var v = ease(u / .75), gx = b.x - 40 + (b.w + 80) * v, g = cx.createLinearGradient(gx - 26, b.y, gx + 26, b.y + 14); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,' + (.34 * k).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      cx.save(); rr(b.x, b.y, b.w, b.h, b.r); cx.clip(); cx.fillStyle = g; cx.fillRect(b.x, b.y, b.w, b.h); cx.restore(); }
    return true;
  }
  function boxOf(n) { var r = root.querySelector('#isx-rmap .fn[data-n="' + n + '"] .fnr'); if (!r) return null; var g = function (k) { return +r.getAttribute(k) || 0; }; return { x: g('x'), y: g('y'), w: g('width'), h: g('height'), r: g('rx') }; }

  function draw(now) {
    if (!here() || !fresh() || !size()) return;
    var svg = $('rmap'), v = (svg.getAttribute('viewBox') || '0 0 1 1').split(' ').map(Number), k = Math.min(W / v[2], H / v[3]) * dpr, ox = (cv.width - v[2] * k) / 2 - v[0] * k, oy = (cv.height - v[3] * k) / 2 - v[1] * k;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(k, 0, 0, k, ox, oy); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round'; cx.lineJoin = 'round';
    var busy = {}; sparks.forEach(function (s) { if (now < s.t0 + s.dur) busy[s.l.i] = 1; });
    var M = mode === 'rest' ? { v: 50, len: 40, gap: 420, al: .72, w: 2 } : mode === 'all' ? { v: 78, len: 38, gap: 330, al: .85, w: 2.2 } : { v: 92, len: 46, gap: 190, al: 1, w: 2.6 };
    if (mode !== 'none') L.forEach(function (l) {
      if (busy[l.i] || (mode === 'rest' ? l.dot : !l.lit)) return;
      var span = l.len + M.len, n = Math.max(1, Math.round(span / M.gap)), j, s, e;
      if (l.dot && mode === 'all') return;
      for (j = 0; j < n; j++) { s = ((now / 1000 * M.v + (l.ph + j / n) * span) % span); e = Math.min(1, s / 16, Math.max(0, (l.len - s) / 10)); if (s < l.len) streak(l, s, M.len, M.al * e * (l.dot ? .7 : 1), M.w); }
    });
    sparks = sparks.filter(function (s) {
      var u = (now - s.t0) / s.dur; if (u < 0) return true; var e = ease(Math.min(1, u)); set(s, e || .001); if (u < 1) { streak(s.l, s.l.len * e, 70, 1, s.soft ? 2.6 : 3.4); return true; }
      end(s); if (s.hit) { var b = boxOf(s.l.to); if (b) hits.push({ b: b, c: s.l.c, t0: now, soft: s.soft }); } return false;
    });
    hits = hits.filter(function (h) { return hit(h, now); });
  }
  function frame(now) { if (!run) return; if (now - was > (sparks.length || hits.length ? 14 : P.tier === 'low' ? 48 : 31)) { was = now; draw(now); } raf = requestAnimationFrame(frame); }
  function start() { if (run) return; run = true; if (X.simFlow && root.querySelector('#isx-fpart > *')) X.simFlow();   /* the page's dots, drawn before this file was read, leave */
    raf = requestAnimationFrame(frame); }
  function stop() { run = false; cancelAnimationFrame(raf); sparks.forEach(end); sparks = []; hits = []; if (cx) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); } }
  var kick = function () { P.sync(); };
  P.loop({ name: 'flow', el: $('scene-fin'), want: function () { return here() && F.on(); }, start: start, stop: stop });
  X.on('maplay', function () { first = null; }); X.on('fin', function () { first = null; setTimeout(F.sync, 0); }); X.on('view', function () { setTimeout(P.sync, 0); }); window.addEventListener('resize', function () { setTimeout(F.sync, 60); });
  X.on('rstyle', function (e) {   /* the page restyled its lines: a dispatch's page, a lever or a chosen box connects; pointing only lights */
    if (!here()) return; var was0 = {}; L.forEach(function (l) { if (l.lit) was0[l.i] = 1; }); F.sync();
    if (!root.classList.contains('tb-on') && e && e.firm) { var add = L.filter(function (l) { return l.lit && !was0[l.i]; }).map(function (l) { return l.i; }); if (add.length && add.length < 30) F.connect(add, { quick: true }); }
  });
  setTimeout(F.sync, 0);
})();
