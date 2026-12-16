/* The Imperial Stack v2 · en5-mapkit.js (round EN-5c-pick3, 16 Dec 2026; handoff prototypes/en-5/HANDOFF-EN5c-pick3.md in imperial-stack-work)
   THE MAP ENGINE, SHARED. Elias, 16 Dec: “the orrery shows how the order works very well, but seen alone, scene after scene, it goes stale”:
   maps wherever a scene is about *where*, the orrery where it is about *how it works*. One engine for every map: the moving introduction,
   the map scenes, the small map beside the orrery and Arrighi's chart under Part one's card (which it replaces, unchanged in what it shows).
   A map is a world (v2/en5-world.js, or a regional sheet such as v2/en5-map.js) and a list of items, each shown from a moment on:
     seat  a named place: a dot, a ring, its name and one line under it
     leg   a route from a place to a place, drawn as it is travelled, with what travels on it (a ship, a steamer, a plane, a container, a coin)
     bloc  countries filled together (a camp, an empire, an alliance), lighting up in the order given
     lab   a line of words on the map (a sea, a flow's name)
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
    tank: 'M-13 4h26l-3 4h-20zM-10 4c0-5 4-8 10-8s10 3 10 8M0-4V-9'
  };
  var ARW = 'M-7-4.5 0 0l-7 4.5';   /* an arrow's head, facing east */

  function proj(W, lon, lat) {
    if (W.K) return [W.X0 + W.K * lon * Math.PI / 180, W.Y0 - W.K * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))];
    return [0, 0];
  }
  /* a place is [lon, lat], or the name of a point the world carries (W.pts), or [x, y, 'xy'] in the world's own units */
  function pt(W, p) { if (typeof p === 'string') return W.pts && W.pts[p] ? W.pts[p].slice(0, 2) : [0, 0]; if (p[2] === 'xy') return [p[0], p[1]]; return proj(W, p[0], p[1]); }
  function qpt(a, b, bow, t) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cx = mx - dy * bow, cy = my + dx * bow, u = 1 - t; return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]; }
  function qtan(a, b, bow, t) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cx = mx - dy * bow, cy = my + dx * bow; return Math.atan2(2 * (1 - t) * (cy - a[1]) + 2 * t * (b[1] - cy), 2 * (1 - t) * (cx - a[0]) + 2 * t * (b[0] - cx)); }
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

  function make(host, o) {
    o = o || {}; var W = o.world || X.en5World; if (!W || !host) return null;
    var root = document.createElement('div'); root.className = 'en5-mk ' + (o.cls || ''); root.setAttribute('aria-hidden', 'true');
    var sv = el('svg', { preserveAspectRatio: 'xMidYMid meet' }), defs = '';
    var land = '<path class="ld" id="' + (o.id || 'mk' + Math.random().toString(36).slice(2, 7)) + '-l" d="' + W.land + '"/>';
    var wrap = W.K ? '<use class="ld2" href="#' + land.match(/id="([^"]+)"/)[1] + '" x="' + W.W + '"/><use class="ld2" href="#' + land.match(/id="([^"]+)"/)[1] + '" x="' + (-W.W) + '"/>' : '';
    sv.innerHTML = defs + '<path class="gr" d="' + (W.grat || '') + '"/><g class="wl"><path class="w1" d="' + W.land + '"/><path class="w2" d="' + W.land + '"/><path class="w3" d="' + W.land + '"/><path class="w4" d="' + W.land + '"/></g>' + land + wrap + '<g class="cs"></g><g class="lb"></g><g class="lg"></g><g class="se"></g>';
    root.appendChild(sv); var cap = document.createElement('p'); cap.className = 'cap'; root.appendChild(cap);
    host.appendChild(root);
    var gC = sv.querySelector('.cs'), gL = sv.querySelector('.lg'), gS = sv.querySelector('.se'), gB = sv.querySelector('.lb');
    var M = { el: root, sv: sv, W: W, items: [], cam: null, cam0: null, camT0: 0, camMs: 0, raf: 0, box: null, safe: o.safe, u: 1, k: '' };
    M.proj = function (lon, lat) { return proj(W, lon, lat); };

    /* ---------- the camera: a box in the world's units, fitted into the free part of the host ---------- */
    function hostRect() { var r = host.getBoundingClientRect(); return { w: Math.max(1, r.width), h: Math.max(1, r.height), l: r.left, t: r.top }; }
    function fitBox(bx) {
      var R = hostRect(), S = (M.safe && M.safe(R)) || { l: 0, t: 0, r: R.w, b: R.h };
      var a = pt(W, [bx[0], bx[3]]), b = pt(W, [bx[2], bx[1]]);   /* [west, south, east, north] → upper left, lower right */
      if (bx[4] === 'xy') { a = [bx[0], bx[1]]; b = [bx[2], bx[3]]; }
      var bw = Math.max(1, b[0] - a[0]), bh = Math.max(1, b[1] - a[1]), sw = Math.max(40, S.r - S.l), sh = Math.max(40, S.b - S.t), s = Math.min(sw / bw, sh / bh);
      var cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
      return [cx - ((S.l + S.r) / 2) / s, cy - ((S.t + S.b) / 2) / s, R.w / s, R.h / s];
    }
    M.view = function (bx, ms) {
      M.box = bx; var to = fitBox(bx);
      if (!M.cam || !ms || still()) { M.cam = to; M.cam0 = null; M.camMs = 0; }
      else { M.cam0 = (M.camNow || M.cam).slice(); M.cam = to; M.camT0 = performance.now(); M.camMs = ms; }
      kick();
    };
    M.refit = function (ms) { if (!M.box) return; var to = fitBox(M.box), c = M.cam; if (c && Math.abs(to[0] - c[0]) + Math.abs(to[1] - c[1]) + Math.abs(to[2] - c[2]) < c[2] * .01) return; M.view(M.box, ms); };
    M.fit = function () { if (M.box) { M.cam = fitBox(M.box); M.cam0 = null; } draw(performance.now()); };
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
      if (it.k === 'seat') { var p = pt(W, it.at); g = el('g', { class: 'st ' + (it.cls || '') }); g.innerHTML = '<circle class="rg" r="9"/><circle class="dt" r="4.5"/>' + (it.n ? '<text class="n">' + esc(it.n) + '</text>' : '') + (it.d ? '<text class="d">' + esc(it.d) + '</text>' : ''); gS.appendChild(g); it.p = p; }
      else if (it.k === 'leg') { var a = pt(W, it.a), b = pt(W, it.b); if (it.east && b[0] < a[0]) b = [b[0] + W.W, b[1]]; if (it.west && b[0] > a[0]) b = [b[0] - W.W, b[1]];
        g = el('g', { class: 'lgg ' + (it.cls || '') }); g.innerHTML = '<path class="rt"/><path class="ah" d="' + ARW + '"/>' + (it.g ? '<path class="gl" d="' + G[it.g] + '"/>' : '') + (it.n ? '<text class="ln">' + esc(it.n) + '</text>' : ''); gL.appendChild(g); it.pa = a; it.pb = b; }
      else if (it.k === 'bloc') { g = el('g', { class: 'bl ' + (it.cls || '') }); var h = ''; (it.iso || []).forEach(function (c, i) { var d = W.c && W.c[c]; if (!d) return; h += '<path data-i="' + i + '" d="' + d + '"/>'; if (W.K && it.wrap) h += '<path data-i="' + i + '" d="' + d + '" transform="translate(' + W.W + ' 0)"/>'; }); g.innerHTML = h; gC.appendChild(g);
        if (it.n) { var t = el('g', { class: 'bln ' + (it.cls || '') }); t.innerHTML = '<text class="n">' + esc(it.n) + '</text>' + (it.d ? '<text class="d">' + esc(it.d) + '</text>' : ''); gB.appendChild(t); it.t = t; it.p = pt(W, it.lab); } }
      else if (it.k === 'lab') { g = el('g', { class: 'la ' + (it.cls || '') }); g.innerHTML = '<text class="n">' + esc(it.n) + '</text>' + (it.d ? '<text class="d">' + esc(it.d) + '</text>' : ''); gB.appendChild(g); it.p = pt(W, it.at); }
      it.g = it.g || ''; it.el = g; return it;
    }
    /* set the list: items keep their element (and their start) when their id stays; a new id arrives now; an id gone leaves */
    M.set = function (list, opt) {
      opt = opt || {}; var now = performance.now(), inst = !!opt.instant || still(), keep = {};
      M.items.forEach(function (it) { keep[it.id] = it; });
      var next = [];
      (list || []).forEach(function (s, j) { var id = s.id || (s.k + ':' + j), it = keep[id];
        if (!it) { it = build(Object.assign({}, s, { id: id, g: s.g })); it.on = inst ? -1e9 : now + (s.delay || 0); }
        delete keep[id]; next.push(it); });
      Object.keys(keep).forEach(function (id) { var it = keep[id]; if (it.el && it.el.parentNode) it.el.parentNode.removeChild(it.el); if (it.t && it.t.parentNode) it.t.parentNode.removeChild(it.t); });
      M.items = next; kick();
    };
    M.caption = function (h) { cap.innerHTML = h || ''; cap.hidden = !h; };
    M.stop = function () { cancelAnimationFrame(M.raf); M.raf = 0; };
    M.finish = function () { M.items.forEach(function (it) { it.on = -1e9; }); M.cam0 = null; draw(performance.now()); };
    M.busy = function () { var now = performance.now(); return !!M.cam0 || M.items.some(function (it) { return now - it.on < dur(it); }); };
    function dur(it) { return it.k === 'leg' ? (it.ms || 1600) : it.k === 'bloc' ? 520 + ((it.iso || []).length - 1) * (it.step || 90) : 520; }
    function kick() { if (!M.raf) M.raf = requestAnimationFrame(tick); }
    function tick(now) { M.raf = 0; draw(now); if (!still() && M.busy()) M.raf = requestAnimationFrame(tick); else if (still()) { M.items.forEach(function (it) { if (now - it.on < dur(it)) it.on = -1e9; }); M.cam0 = null; draw(now); } }

    function draw(now) {
      if (!M.cam) return; var v = camAt(now); M.camNow = v; var R = hostRect(), u = v[2] / R.w; M.u = u;
      sv.setAttribute('viewBox', v.map(function (x) { return x.toFixed(2); }).join(' ')); root.style.setProperty('--u', u.toFixed(4));
      M.items.forEach(function (it) {
        var t = now - it.on, f = Math.max(0, Math.min(1, t / dur(it))), g = it.el; if (!g) return;
        if (it.k === 'seat') { var s = out(t / 480); g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + (u * (.6 + .4 * s)).toFixed(4) + ')'); g.style.opacity = t < 0 ? 0 : Math.min(1, t / 380).toFixed(2);
          var sd = it.side || 'r', dx = sd === 'l' ? -13 : sd === 'r' ? 13 : 0, an = sd === 'l' ? 'end' : sd === 'r' ? 'start' : 'middle', dy = sd === 't' ? -16 - (it.d ? 17 : 0) : sd === 'b' ? 24 : 5;
          if (it.dx) dx += it.dx; if (it.dy) dy += it.dy;
          var far = it.dz && u > it.dz; g.classList.toggle('far', !!far); if (far && it.far) { sd = it.far; dx = sd === 'l' ? -11 : sd === 'r' ? 11 : 0; an = sd === 'l' ? 'end' : sd === 'r' ? 'start' : 'middle'; dy = sd === 't' ? -13 : sd === 'b' ? 21 : 5; }
          g.querySelectorAll('text').forEach(function (tx, j) { tx.setAttribute('x', dx); tx.setAttribute('y', dy + j * 17); tx.setAttribute('text-anchor', an); }); }
        else if (it.k === 'leg') { var a = it.pa, b = it.pb, bow = it.bow || .18, rt = g.querySelector('.rt'), ah = g.querySelector('.ah'), gl = g.querySelector('.gl'), ln = g.querySelector('.ln'), d = '';
          if (f > 0) { var n = Math.max(2, Math.round(56 * f)); for (var j = 0; j <= n; j++) { var q = qpt(a, b, bow, f * j / n); d += (j ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } }
          rt.setAttribute('d', d || 'M0 0'); var e = ease(f), q2 = qpt(a, b, bow, f), an2 = qtan(a, b, bow, Math.max(.001, f));
          ah.setAttribute('transform', 'translate(' + q2[0].toFixed(1) + ' ' + q2[1].toFixed(1) + ') rotate(' + (an2 * 180 / Math.PI).toFixed(1) + ') scale(' + (u * 1.1).toFixed(4) + ')'); ah.style.opacity = f >= 1 ? 1 : 0;
          if (gl) { var q3 = qpt(a, b, bow, e), west = b[0] < a[0]; gl.setAttribute('transform', 'translate(' + q3[0].toFixed(1) + ' ' + q3[1].toFixed(1) + ') scale(' + (u * 1.15 * (west ? -1 : 1)).toFixed(4) + ' ' + (u * 1.15).toFixed(4) + ')'); gl.style.opacity = f > 0 && f < 1 ? Math.min(1, f * 6, (1 - f) * 6).toFixed(2) : (it.stay && f >= 1 ? 1 : 0); }
          if (ln) { var m = qpt(a, b, bow, it.lt != null ? it.lt : .5); ln.setAttribute('transform', 'translate(' + m[0].toFixed(1) + ' ' + m[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); ln.setAttribute('x', it.lx || 0); ln.setAttribute('y', it.ly != null ? it.ly : -9); ln.setAttribute('text-anchor', it.la || 'middle'); ln.style.opacity = Math.max(0, Math.min(1, (f - .55) / .3)).toFixed(2); } }
        else if (it.k === 'bloc') { var P = g.querySelectorAll('path'), st = it.step || 90; P.forEach(function (p) { var k = +p.dataset.i, o2 = Math.max(0, Math.min(1, (t - k * st) / 420)); p.style.opacity = o2.toFixed(2); });
          if (it.t) { it.t.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); it.t.style.opacity = Math.max(0, Math.min(1, (t - 200) / 400)).toFixed(2); it.t.querySelectorAll('text').forEach(function (tx, j) { tx.setAttribute('x', 0); tx.setAttribute('y', j * 17); tx.setAttribute('text-anchor', it.la || 'middle'); }); } }
        else if (it.k === 'lab') { g.setAttribute('transform', 'translate(' + it.p[0].toFixed(1) + ' ' + it.p[1].toFixed(1) + ') scale(' + u.toFixed(4) + ')'); g.style.opacity = Math.max(0, Math.min(1, t / 500)).toFixed(2); g.querySelectorAll('text').forEach(function (tx, j) { tx.setAttribute('x', 0); tx.setAttribute('y', j * 16); tx.setAttribute('text-anchor', it.la || 'middle'); }); }
      });
    }
    M.draw = function () { draw(performance.now()); };
    M.destroy = function () { M.stop(); if (root.parentNode) root.parentNode.removeChild(root); };
    return M;
  }
  X.mapkit = { make: make, proj: proj, G: G };
})();
