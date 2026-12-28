/* The Imperial Stack v2 · orderflow.js (round OI-1, 22 Dec 2026; handoff claude/handoffs/review-quick-wins-22-dec.md, package 2 “the Order, immersion”, without its sound)
   THE TELLING AS ONE MOVING PICTURE. Not a sentence of the telling is changed here. This file gives every page three things it did not always have:
   · a clock that only turns forward (CLOCK): the clock says how far the telling has come. A page that looks back or ahead names its year on a tab beside
     the clock and on the box's header. One exception, because the text says so: the first page stands in 1944 and the second goes back to the thirteenth century;
   · a camera that moves on every page (CAM for the orrery, leanOf for the maps), and that goes on when the picture changes from orrery to map or back
     (the dive: v2/en5-mapkit.js dive(); leave(), below). It comes to rest; nothing drifts while the reader reads;
   · one event a page where nothing moved: 1914 to 1918, 1960, 1971, 1974, the five claims, 2014, multiplex imperialism, “every order”.
   Every figure is one the telling's text or its sources (D.src, v2/en4-lines.js) already carry. New words on the picture are drafts (the round's report lists them).
   Reduced motion, Back and Pause motion show each event's end at once.
   Seam: ISX.orderFlow { clockOf(beat), aside(stage, row, clock), free(o), draw(o), leanOf(), hubOf(), stood(), leave() }, asked by orderin.js, stage8.js, en5-maps.js. */
(function () {
  'use strict';
  var X = window.ISX; if (!X || !X.LINES || !X.LINES.profit || !X.LINES.profit.en4) return;
  var D = X.LINES.profit, I = D.intro, U = X.util || {}, esc = U.esc || function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var rmq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var still = function () { return X.reduce === true || (X.root && X.root.classList.contains('rm')) || !!(rmq && rmq.matches) || !!X.orrPaused || document.hidden; };
  var PH = function () { return window.innerWidth < 641; };
  var beat = function (id) { for (var i = 0; i < I.length; i++) if (I[i].id === id) return I[i]; return null; };
  var on = function (id, k, flags) { var b = beat(id), p = b && b.pages[k]; if (p) p.on = (p.on || []).concat(flags); };
  var cue = function (id, k, words, flags) { var b = beat(id), p = b && b.pages[k]; if (p && p.s.indexOf(words) >= 0) p.cue = (p.cue || []).concat([[words].concat(flags)]); };
  var where = function () { try { return (X.narrator && X.narrator.where && X.narrator.where()) || null; } catch (e) { return null; } };
  /* the sentence the box is on, for this beat (the stage draws a new beat before the box has turned to it) */
  var sentOf = function (b) { var w = where(); return w && w.mode === 'intro' && w.beat === I.indexOf(b) && w.sent >= 0 ? w.sent : 0; };

  /* ================= the clock ================= [the clock, the year this page tells when that is another one, which way: b back · a ahead], by sentence; the last row
     holds for the sentences after it. No row: the picture's own year (the data scenes from 1995 on, which already run forward). */
  var CLOCK = {
    l1: [['1944'], ['12']],
    l2: [['12'], ['13'], ['13'], ['1378'], ['1424'], ['1440'], ['1454'], ['15'], ['155'], ['1567']],
    l2x: [['1567', '2026', 'a']],
    l3: [['1689']], l4: [['18']],
    war: [['1914'], ['1914'], ['1914'], ['1917'], ['1918']],
    war2: [['1939'], ['1939', '1945', 'a']],
    two: [['1955']],
    l9: [['1960'], ['1960', '1957', 'b'], ['1960', '1956', 'b'], ['1963']],
    l10a: [['1974'], ['1974', '1971', 'b'], ['1974', '1976–78', 'a']],
    l10b: [['1974', '1973', 'b'], ['1975'], ['1975', 'late 1970s', 'a']],
    l11: [['1975']],
    l11b: [['1980'], ['1982']],
    l12: [['1998', '1997', 'b']],
    l13a: [['1998', '1990', 'b'], ['1998', '1990–94', 'b'], ['1998', '1994', 'b'], ['1998', '1990s', 'b']],
    l13: [['1999'], ['1999', '1992', 'b'], ['1999'], ['1999', '2003–05', 'a'], ['1999', '2000s', 'a']],
    l14: [['2012', '1944–82', 'b'], ['2012', '1997–2008', 'b'], ['2012', '1998–2007', 'b'], ['2012', '2008', 'b'], ['2012']],
    l15: [['2014'], ['2014'], ['2014', '2025', 'a'], ['2014']],
    china: [['2014', '2016', 'a']],
    'e-14': [['2014']],
    lmx: [['2021', '2017', 'b'], ['2021', '2019', 'b'], ['2021', '2020', 'b'], ['2021']]
  };
  var SPAN = { '12': '1200s', '13': '1300s', '15': '1500s', '155': '1550s', '18': '1800s' };
  function clockOf(b) { var T = b && CLOCK[b.id]; if (!T) return null; var r = T[Math.min(T.length - 1, sentOf(b))]; return { c: SPAN[r[0]] || r[0], t: r[1] || '', w: r[2] || '' }; }
  /* the picture's own year goes forward too: after 2014 the three scenes on the manager and the pillars stood in 2012 */
  (beat('l15').on = beat('l15').on || []).push('Y:2014'); ['manager', 'pillars', 'second', 'china'].forEach(function (id) { beat(id).y = 2014; });
  D.time.forEach(function (e) { if (e[0] === 'l1') e[1] = '1200s'; if (e[0] === 'manager') e[1] = '2014'; });   /* “the thirteenth century” is the 1200s (it read 1300s) */

  /* the tab beside the clock */
  function aside(stage, q, ck) {
    if (!stage) return; var t = stage.querySelector(':scope > .oi-as'); if (!q) { if (t) t.classList.remove('on'); return; }
    if (!t) { t = document.createElement('div'); t.className = 'oi-as'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<span></span><b></b>'; stage.appendChild(t); }
    var s = q.w === 'a' ? 'Looking ahead to' : 'Looking back to'; t.dataset.w = q.w; if (t.firstChild.textContent !== s) t.firstChild.textContent = s; if (t.lastChild.textContent !== q.t) t.lastChild.textContent = q.t;
    var put = function () { if (!ck || !ck.isConnected) return; var r = ck.getBoundingClientRect(), sr = stage.getBoundingClientRect(); if (!r.width) return; var last = ck.querySelector('.fl:last-child'), lr = last ? last.getBoundingClientRect() : r; t.style.left = Math.round(lr.right - sr.left + (PH() ? 7 : 10)) + 'px'; t.style.top = Math.round(lr.top - sr.top) + 'px'; t.style.height = Math.round(lr.height) + 'px'; };
    put(); requestAnimationFrame(put); setTimeout(put, 700); t.classList.add('on');
  }

  var seen = {};
  /* ================= the camera on the orrery ================= every page has a place of its own; the camera travels there from wherever it is */
  [['e-rivals', 0, 'all'],
    ['rivals', 0, 'gb:lon+ger+usa'], ['war', 0, 'all'], ['war', 1, 'gb:@303x1.3+lon'], ['war', 2, 'gb:ger+lon'], ['war', 3, 'gb:@246x1.5+lon'], ['war', 4, 'gb:usa+lon'],
    ['l5', 0, 'gb:@180x0.75+@0x0.75'], ['l5', 1, 'all'],
    ['l7', 1, 'to:USA~1.16'],
    ['history', 0, 'all'], ['history', 1, 'al'], ['pyramid', 0, 'all'], ['again', 0, 'to:USA~1.12'], ['again', 1, 'all'], ['l12', 0, 'to:KOR+THA+PHL~1.35'],
    ['trips', 0, 'to:USA~1.3'], ['recycle', 0, 'to:CHN+USA~1.12'], ['recycle', 1, 'to:USA~1.2'],
    ['l14', 0, 'to:USA~1.15'], ['l14', 1, 'to:CHN+KOR~1.3'], ['l14', 2, 'to:USA~1.55'], ['l14', 3, 'to:USA~1.25'], ['l14', 4, 'all'],
    ['l15', 0, 'to:CHN+JPN~1.25'], ['l15', 1, 'all'], ['l15', 2, 'to:USA~1.35'], ['l15', 3, 'to:USA~1.7'], ['l15', 4, 'all'],
    ['manager', 0, 'all'], ['manager', 1, 'to:USA~1.4'], ['pillars', 0, 'all'], ['second', 0, 'to:USA~1.15'], ['second', 1, 'to:CHN~1.25'], ['second', 2, 'to:USA~1.55'],
    ['west', 0, 'all'], ['lmx', 0, 'all'], ['lmx', 1, 'to:USA~1.06'], ['lmx', 2, 'to:CHN~1.06'], ['lmx', 3, 'to:USA~1.12'], ['lmx', 4, 'to:USA~1.02'], ['lmx', 5, 'to:USA~1.1'], ['lmx', 6, 'to:USA~1.02'],
    ['crisis', 0, 'all'], ['crisis', 1, 'to:USA+CHN~1.12'], ['l17', 0, 'to:USA+CHN~1.18'], ['l17', 1, 'all'], ['l18', 0, 'all'],
    ['interregnum', 0, 'to:USA+CHN~1.1'], ['interregnum', 1, 'to:USA~1.3'], ['interregnum', 2, 'all']
  ].forEach(function (c) { if (PH() && c[0] === 'war' && c[1]) return;   /* on a phone the front pages fill the picture: the camera stays home, so no name slips under the clock */ var k = c[0] + c[2]; seen[k] = (seen[k] || 0) + 1; on(c[0], c[1], ['C:' + c[2] + (seen[k] > 1 ? '#' + seen[k] : '')]); });   /* #2: the same place a second time in one scene (a flag counts only once) */
  cue('manager', 0, 'the manager', ['C:to:USA~1.35']); cue('manager', 0, 'the producer', ['C:to:CHN~1.35']);
  cue('pyramid', 1, 'At the bottom', ['C:to:CHN~1.2']); cue('pyramid', 1, 'At the top', ['C:to:USA~1.45']);

  /* the room the whole picture may take: under the bar of glass, above the box of words, right of what stands in the left column, left of an archive piece */
  var LEFT = /^(pil|count|ghost|iph|arr|roy|oiC\d|oiD\d)$/, NEWS = { p1914a: .5, p1914b: .5, p1917: .5, p1918: .54, nixon: .52, fuku: .9, door: .92, abdulla: .92, empire: .92 };
  function free(o) {
    if (PH() || !o.stage) return null; var W = o.stage.clientWidth, H = o.stage.clientHeight, b = o.b, w = where(), pg = b && b.pages && b.pages[sentOf(b)], x = 1;
    ((pg && pg.cue) || []).forEach(function (c) { c.slice(1).forEach(function (f) { var m = /^A:(\w+)$/.exec(f); if (m && NEWS[m[1]]) x = Math.min(x, NEWS[m[1]]); }); });
    o.F.forEach(function (f) { var m = /^A:(\w+)$/.exec(f); if (m && NEWS[m[1]]) x = Math.min(x, NEWS[m[1]]); });
    if (o.cmp) return { l: o.scene === 'gb' ? 170 : 20, t: 96, r: W - 20, b: H - (window.innerHeight >= 740 ? 262 : 238), scene: o.scene };
    var left = o.F.some(function (f) { return LEFT.test(f); }) || !!o.stage.querySelector('.en4-tri.on') || !!o.stage.querySelector('.en5-mini.on') || !!(X.en5Maps && w && X.en5Maps.S[b.id] && X.en5Maps.S[b.id].form === 'mini' && X.en5Maps.S[b.id].pages[sentOf(b)]);
    return { l: left ? o.hp[0] + 290 : 138, t: 58, r: x < 1 ? W * x : W - 18, b: H - (window.innerHeight >= 740 ? 268 : 244), scene: o.scene };
  }

  /* ================= the camera on the maps ================= */
  var ptOf = function (it) { var p = it.k === 'leg' ? it.b : it.lab && it.k !== 'seat' ? it.lab : it.at; return p && typeof p !== 'string' && p[2] !== 'xy' ? p : null; };
  function leanOf(sp, pg, sub, items) {
    var own = function (i) { return (sp.pages[i] || []).some(function (it) { return it.k === 'view'; }); }, n = 0, i = pg; while (i > 0 && !own(i)) { n++; i--; }
    if (!n) return null; var N = (sp.pages[pg] || []).map(ptOf).filter(Boolean), p = N.length ? [N.reduce(function (s, q) { return s + q[0]; }, 0) / N.length, N.reduce(function (s, q) { return s + q[1]; }, 0) / N.length] : hubOf(sp, pg);
    if (!p || (PH() && N.length)) return null; var z = [1.14, 1.24, 1.1, 1.2][(n - 1) % 4]; return { p: p, z: PH() ? 1.045 : z, keep: (items || []).filter(function (it) { return it.k === 'seat' && it.n && typeof it.at !== 'string' && it.at[2] !== 'xy'; }).map(function (it) { return it.at; }) };
  }
  function hubOf(sp, pg) { var h = null, l = null; (sp.pages || []).slice(0, pg + 1).forEach(function (L) { (L || []).forEach(function (it) { if (it.k !== 'seat' || typeof it.at === 'string') return; l = it.at; if (/hub/.test(it.cls || '')) h = h || it.at; }); }); return h || l; }
  /* did the orrery stand on the stage just before this map, in the same era? Then the camera goes on; else (a new era, a title card) the change is the rupture's */
  function stood(b) { var w = where(); if (!w || still()) return false; var i = I.indexOf(b); if (w.beat === i && w.page > 0) return true; var p = I[i - 1]; return !!(p && p.era === b.era && !p.est && stood.at === i - 1); }
  var svgs = function (stage) { return [].slice.call(stage.querySelectorAll(':scope > svg.orr-svg, :scope > canvas.orr-light')); };
  function zoom(stage, a, b, ms, ease) { var c = X.orrEnLive && X.orrEnLive.centre && X.orrEnLive.centre(); if (!c) return; svgs(stage).forEach(function (e) { if (!e.animate) return; var ox = e.clientWidth / 2 || stage.clientWidth / 2, oy = e.clientHeight / 2 || stage.clientHeight / 2, T = function (s) { return 'translate(' + ((1 - s) * (c.x - ox)).toFixed(1) + 'px, ' + ((1 - s) * (c.y - oy)).toFixed(1) + 'px) scale(' + s + ')'; }; e.animate([{ transform: T(a) }, { transform: T(b) }], { duration: ms, easing: ease }); }); }
  /* the map goes: the camera pushes on into the place at its heart, and the orrery stands where it was */
  function leave(M, stage) {
    var w = where(), b = w && I[w.beat]; if (!b || still() || PH() || !stage || !M.el.animate || M.el.dataset.era !== b.era || b.est || !X.root.classList.contains('orr-en-on') || !M.at) return;
    var pb = leave.b, sp = pb && X.en5Maps && X.en5Maps.S[pb.id], h = sp && hubOf(sp, 99), p = h && M.at(h), c = X.orrEnLive.centre(); if (!p) return;
    M.el.animate([{ transformOrigin: p[0] + 'px ' + p[1] + 'px', transform: 'none' }, { transformOrigin: p[0] + 'px ' + p[1] + 'px', transform: 'translate(' + (c.x - p[0]).toFixed(1) + 'px, ' + (c.y - p[1]).toFixed(1) + 'px) scale(1.9)' }], { duration: 640, easing: 'cubic-bezier(.5, 0, .75, .6)' });
    zoom(stage, .8, 1, 1000, 'cubic-bezier(.2, .8, .2, 1)');
  }

  /* ================= the events ================= drawn on a sheet of their own, in the stage's pixels, under the panels. T0: when a flag came up */
  on('war', 1, ['oiW1']); cue('war', 2, 'at war with Germany', ['oiW2']); cue('war', 3, 'a state stood outside the world market', ['oiW3']); cue('war', 4, 'now owed money to New York', ['oiW4']);
  on('l7', 0, ['oiB1']); cue('l7', 0, 'vetoed it', ['oiB2']);
  on('l10', 0, ['oiG1']); cue('l10', 0, 'the gold link was severed', ['oiG2']);
  on('l14', 0, ['oiC1']); on('l14', 1, ['oiC2']); on('l14', 2, ['oiC3']); on('l14', 3, ['oiC4']); on('l14', 4, ['oiC5']);
  on('l15', 0, ['oiD1']); on('l15', 1, ['oiD2']); on('l15', 2, ['oiD3']); on('l15', 3, ['oiD4']);
  [0, 1, 2, 3, 4, 5, 6].forEach(function (i) { on('lmx', i, ['oiM' + (i + 1)]); });
  on('l18', 0, ['oiO1']);
  var DUR = { oiW1: 2600, oiW2: 1500, oiW3: 2400, oiW4: 1600, oiB1: 900, oiB2: 700, oiG1: 700, oiG2: 1900, oiC1: 900, oiC2: 900, oiC3: 900, oiC4: 900, oiC5: 1400, oiD1: 900, oiD2: 3200, oiD3: 1500, oiD4: 1200, oiM1: 800, oiM2: 800, oiM3: 800, oiM4: 1900, oiM5: 1500, oiM6: 1300, oiM7: 1500, oiO1: 8200 };
  var T0 = {}, last = null, raf = 0, sheet = null, was = '', K = Object.keys(DUR);
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, eo = function (x) { return 1 - Math.pow(1 - cl(x), 3); }, eio = function (x) { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var P = function (f) { return T0[f] == null ? 0 : cl((performance.now() - T0[f]) / DUR[f]); }, W = function (t, a, b) { return cl((t - a) / (b - a)); };
  var running = function () { return K.some(function (f) { return T0[f] != null && performance.now() - T0[f] < DUR[f]; }); };
  /* the sheet's own hand */
  var out = [], n1 = function (x) { return (+x).toFixed(1); };
  function E(tag, a, cls, op) { if (op === 0) return; var s = '<' + tag + ' class="' + (cls || '') + '"'; for (var k in a) s += ' ' + k + '="' + (typeof a[k] === 'number' ? n1(a[k]) : a[k]) + '"'; out.push(s + (op != null && op < 1 ? ' style="opacity:' + op.toFixed(2) + '"' : '') + '/>'); }
  function T(x, y, s, cls, a, op) { if (op === 0) return; out.push('<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + (cls || 'l') + '" text-anchor="' + (a || 'middle') + '"' + (op != null && op < 1 ? ' style="opacity:' + op.toFixed(2) + '"' : '') + '>' + esc(s) + '</text>'); }
  var M2 = function (a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }, Q = function (a, b, bend, u) { var c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend]; u = u == null ? 1 : u; var c1 = M2(a, c, u), m = M2(c, b, u), e = M2(c1, m, u); return 'M' + n1(a[0]) + ' ' + n1(a[1]) + 'Q' + n1(c1[0]) + ' ' + n1(c1[1]) + ' ' + n1(e[0]) + ' ' + n1(e[1]); };
  var QA = function (a, b, bend, u) { var c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend]; return M2(M2(a, c, u), M2(c, b, u), u); };
  function coin(p, r, op) { E('circle', { cx: p[0], cy: p[1], r: r }, 'co', op); E('circle', { cx: p[0], cy: p[1], r: r * .5 }, 'ci', op); }
  function cross(p, s, cls, op) { E('path', { d: 'M' + n1(p[0] - s) + ' ' + n1(p[1] - s) + 'L' + n1(p[0] + s) + ' ' + n1(p[1] + s) + 'M' + n1(p[0] + s) + ' ' + n1(p[1] - s) + 'L' + n1(p[0] - s) + ' ' + n1(p[1] + s) }, cls, op); }

  function war(o) {
    var L = o.c0, pt = function (a, f) { var t = a * Math.PI / 180; return [o.c0[0] + o.ra[0] * f * Math.cos(t), o.c0[1] + o.ra[1] * f * Math.sin(t)]; }, g = o.pos('ger'), us = o.pos('usa'), s = o.ph ? .75 : 1; if (!g || !us) return;
    if (o.has('oiW1') && !o.has('oiW2')) { var q = P('oiW1'), S = pt(303, 1.3); [0, .16, .32].forEach(function (d) { var u = W(q, d, d + .68); E('ellipse', { cx: S[0], cy: S[1], rx: 10 + 330 * s * eo(u), ry: 6 + 200 * s * eo(u) }, 'shock', u > 0 && u < 1 ? (1 - u) * .85 : 0); });
      E('circle', { cx: S[0], cy: S[1], r: 5.5 * s }, 'red', eo(q * 4)); T(S[0], S[1] + 22, 'SARAJEVO', 'l red', 'middle', eo(q * 3)); T(S[0], S[1] + 37, '28 June 1914', 's', 'middle', eo(q * 3)); }
    if (o.has('oiW2')) { var w = P('oiW2'), a = M2(L, g, .5), dim = o.has('oiW3') ? .35 : 1, d = Math.hypot(g[0] - L[0], g[1] - L[1]) || 1, gs = M2(L, g, 1 - 18 / d), ls = M2(L, g, 24 / d), u2 = eio(W(w, 0, .55)), hit = W(w, .5, 1);
      E('path', { d: 'M' + n1(ls[0]) + ' ' + n1(ls[1]) + 'L' + n1(mix(ls[0], a[0], u2)) + ' ' + n1(mix(ls[1], a[1], u2)) }, 'front', dim); E('path', { d: 'M' + n1(gs[0]) + ' ' + n1(gs[1]) + 'L' + n1(mix(gs[0], a[0], u2)) + ' ' + n1(mix(gs[1], a[1], u2)) }, 'front', dim);
      E('circle', { cx: g[0], cy: g[1], r: 15 * s }, 'redr', u2 * dim); if (hit) { E('circle', { cx: a[0], cy: a[1], r: 10 + 40 * eo(hit) }, 'shock', (1 - hit) * .9); cross(a, 9 * s, 'x', Math.min(1, hit * 4) * dim); } }
    if (o.has('oiW3')) { var r = P('oiW3'), dim3 = o.has('oiW4') ? .45 : 1, R0 = pt(246, 1.3), R1 = pt(246, 1.72), p = M2(R0, R1, eio(W(r, .35, 1))), br = W(r, .3, .5), e1 = M2(L, R0, .52), e0 = M2(L, R0, .16);
      E('path', { d: 'M' + n1(e0[0]) + ' ' + n1(e0[1]) + 'L' + n1(mix(R0[0], e1[0], eo(br))) + ' ' + n1(mix(R0[1], e1[1], eo(br))) }, 'cut', (1 - .75 * eo(W(r, .5, 1))) * dim3);
      E('circle', { cx: p[0], cy: p[1], r: 10 * s }, 'red', eo(r * 5) * dim3); E('circle', { cx: p[0], cy: p[1], r: 10 * s + 26 * eo(W(r, .3, .9)) }, 'shock', r < .9 && r > .3 ? .8 * (1 - W(r, .3, .9)) : 0); T(p[0] + 18, p[1] - 1, 'RUSSIA', 'l red', 'start', eo(r * 4) * dim3); T(p[0] + 18, p[1] + 14, 'outside the world market', 's', 'start', eo(W(r, .5, .9)) * dim3); }
    if (o.has('oiW4')) { var m = P('oiW4'), A = M2(L, us, 26 / Math.hypot(us[0] - L[0], us[1] - L[1])), B = M2(L, us, 1 - 24 / Math.hypot(us[0] - L[0], us[1] - L[1])); E('path', { d: Q(A, B, .42, eo(m)) }, 'gold'); flow('w4', A, B, .42, 4, 3.6, m >= 1); var mm = QA(A, B, .42, .5); T(mm[0] - (window.innerWidth > 1100 ? 50 : 0), mm[1] + (B[0] < A[0] ? -13 : 24), PH() ? '' : 'WHAT BRITAIN NOW OWES', 'l au', 'middle', eo(W(m, .4, 1))); E('circle', { cx: us[0], cy: us[1], r: 22 * s + 4 * eo(m) }, 'goldr', eo(m)); }
  }
  /* coins that keep running along a road (SMIL, so a redraw never makes them jump): kept apart from the sheet's redrawn part */
  var fl = {};
  function flow(id, a, b, bend, n, sec, go) { fl[id] = go ? [a, b, bend, n, sec] : null; }
  function flows() { var g = sheet.lastChild, key = still() ? 's' : 'm', h = ''; Object.keys(fl).forEach(function (k) { if (fl[k]) key += k + Q(fl[k][0], fl[k][1], fl[k][2]); }); if (g.__k === key) return; g.__k = key;
    Object.keys(fl).forEach(function (k) { var f = fl[k]; if (!f) return; for (var i = 0; i < f[3]; i++) { if (still()) { var q = QA(f[0], f[1], f[2], (i + .5) / f[3]); h += '<g transform="translate(' + n1(q[0]) + ' ' + n1(q[1]) + ')"><circle class="co" r="4.4"/><circle class="ci" r="2.2"/></g>'; } else h += '<g><circle class="co" r="4.4"/><circle class="ci" r="2.2"/><animateMotion dur="' + f[4] + 's" begin="' + (-f[4] * i / f[3]).toFixed(2) + 's" repeatCount="indefinite" path="' + Q(f[0], f[1], f[2]) + '"/></g>'; } }); g.innerHTML = h; }

  function bancor(o) { if (o.ph) return; var p = P('oiB1'), v = o.has('oiB2') ? P('oiB2') : 0, c = [o.U[0] + 205, o.U[1] - 118], r = 27; if (c[1] < 96) c[1] = 96; var op = eo(p);
    E('circle', { cx: c[0], cy: c[1], r: r * (.7 + .3 * op) }, 'coin', op); E('circle', { cx: c[0], cy: c[1], r: r * .76 }, 'coin2', op); T(c[0], c[1] + 7, 'B', 'big', 'middle', op); T(c[0] + r + 12, c[1] - 3, 'THE BANCOR', 'l', 'start', op); T(c[0] + r + 12, c[1] + 13, 'Keynes’s clearing currency', 's', 'start', op);
    if (v) { var s = 1.7 - .7 * eo(v); cross(c, 24 * s, 'veto', Math.min(1, v * 3)); T(c[0] + r + 12, c[1] + 31, 'vetoed by the United States', 's red', 'start', eo(W(v, .4, 1))); } }

  function gold(o) { var p = eo(P('oiG1')), v = o.has('oiG2') ? P('oiG2') : 0, U0 = o.U, s = o.ph ? .8 : 1, g = [U0[0] + 4, U0[1] + 128 * s], fall = eio(W(v, .12, .75)), cutA = [U0[0], U0[1] + 34 * s], cutB = [g[0], g[1] - 44 * s], mid = (cutA[1] + cutB[1]) / 2, gp = 10 * eo(W(v, 0, .3));
    E('path', { d: 'M' + n1(cutA[0]) + ' ' + n1(cutA[1]) + 'L' + n1(cutA[0] + 4 * v) + ' ' + n1(mid - gp) }, 'chain', p); E('path', { d: 'M' + n1(cutB[0] - 4 * v) + ' ' + n1(mid + gp + fall * 14) + 'L' + n1(cutB[0]) + ' ' + n1(cutB[1] + fall * 16) }, 'chain', p * (1 - .55 * fall)); if (v) E('circle', { cx: cutA[0], cy: mid, r: 6 + 34 * eo(W(v, 0, .5)) }, 'shock', (1 - W(v, 0, .5)) * .9);
    var bw = 19 * s, bh = 8.5 * s, i = 0; [5, 4, 3, 2].forEach(function (n, row) { for (var j = 0; j < n; j++, i++) { var x = g[0] - n * bw / 2 + j * bw, y = g[1] - row * bh + fall * 16; E('path', { d: 'M' + n1(x) + ' ' + n1(y) + 'l' + n1(bw * .12) + ' ' + n1(-bh) + 'h' + n1(bw * .74) + 'l' + n1(bw * .12) + ' ' + n1(bh) + 'z' }, 'bar', p * (1 - .5 * fall)); } });
    T(g[0], g[1] + 22 + fall * 16, '$35 = ONE OUNCE OF GOLD', 'l au', 'middle', p * (1 - .45 * fall)); if (fall) { E('path', { d: 'M' + n1(g[0] - 92 * eo(W(v, .5, .9))) + ' ' + n1(g[1] + 18 + fall * 16) + 'H' + n1(g[0] + 92 * eo(W(v, .5, .9))) }, 'strike', eo(W(v, .5, .6))); T(g[0], g[1] + 40 + fall * 16, 'the link cut, August 1971', 's', 'middle', eo(W(v, .7, 1))); } }

  /* a plate in the left column, under the clock */
  function plate(o, h) { out.push('<g transform="translate(' + n1(o.hp[0]) + ' ' + n1(o.hp[1] + (o.ph ? 6 : 4)) + ')">'); E('rect', { x: 0, y: 0, width: o.pw, height: h, rx: 14 }, 'plate'); }
  /* the five claims, in the words and with the figures of l14's five sentences */
  var CL = [['1944–71', 'dollars tied to gold'], ['1974–82', 'oil money, through the banks'], ['1997–2008', 'reserves: $970bn → $5.2tn'], ['2001–07', 'mortgages: about $2.5tn'], ['from 2008', 'the government’s own debt']];
  function claims(o) { var k = o.has('oiC5') ? 5 : o.has('oiC4') ? 4 : o.has('oiC3') ? 3 : o.has('oiC2') ? 2 : 1, h = o.ph ? 150 : 196, rh = o.ph ? 23 : 31, y0 = o.ph ? 43 : 52, p = P('oiC' + k), top = k === 1 ? 2 : k + 0; plate(o, h); T(14, 22, 'WHAT THE WORLD HELD', 'hd', 'start');
    var nOn = k === 1 ? 1 + W(p, .45, .9) : k === 5 ? 5 : k + eo(p) - 0; nOn = k === 1 ? nOn : k === 5 ? 5 : k + eo(p);
    CL.forEach(function (c, i) { var a = cl(nOn - i), y = y0 + i * rh, now = k === 5 ? 1 : (k === 1 ? i < 2 : i === k) ? 1 : 0; if (a <= 0) { E('circle', { cx: 20, cy: y - 4, r: 3 }, 'dot0'); return; }
      if (i) E('path', { d: 'M20 ' + n1(y - 4 - rh + 7) + 'V' + n1(mix(y - 4 - rh + 7, y - 11, a)) }, 'link'); E('circle', { cx: 20, cy: y - 4, r: 4.6 }, now ? 'dot1' : 'dot2', a); if (k === 5) { var u = W(p, i * .14, i * .14 + .4); E('circle', { cx: 20, cy: y - 4, r: 5 + 12 * u }, 'ringp', u > 0 && u < 1 ? 1 - u : 0); }
      T(34, y - (o.ph ? 0 : 6), o.ph ? c[0] + ' · ' + c[1] : c[0], now ? 'yr' : 'yr dim', 'start', a); if (!o.ph) T(34, y + 8, c[1], now ? 'tx' : 'tx dim', 'start', a); }); out.push('</g>'); }
  /* 2014: the official buyers, year by year; the private buyers of shares; the deficit in profits. TIC and NIPA figures of D.src */
  var OF = [-18, -229, -371, -130, -181, -378, -75, -161, -182, 64, 30, 53];
  function dry(o) { var k = o.has('oiD4') ? 4 : o.has('oiD3') ? 3 : o.has('oiD2') ? 2 : 1, w = o.pw, h = o.ph ? 150 : 204; plate(o, h);
    if (k < 4) { var x0 = 16, bw = (w - (k === 3 ? 86 : 30)) / 12, zy = k === 3 ? (o.ph ? 92 : 118) : o.ph ? 58 : 66, sc = k === 3 ? (o.ph ? .076 : .098) : (o.ph ? .15 : .235), p = P('oiD2'), n = k === 1 ? 1 : k === 2 ? 1 + 11 * p : 12;
      T(14, 20, k === 3 ? 'WHO BUYS FROM AMERICA, $BN A YEAR' : 'FOREIGN OFFICIAL NET BUYING OF', 'hd', 'start'); if (k < 3) T(14, 34, 'US TREASURIES, $BN A YEAR', 'hd', 'start');
      E('path', { d: 'M12 ' + n1(zy) + 'H' + n1(k === 3 ? w - 66 : w - 12) }, 'axis'); OF.forEach(function (v, i) { var a = k === 1 && !i ? eo(P('oiD1')) : eo(cl(n - i)); if (!a) return; var hh = Math.abs(v) * sc * a; E('rect', { x: x0 + i * bw + 1, y: v < 0 ? zy : zy - hh, width: bw - 3, height: Math.max(1, hh) }, v < 0 ? 'neg' : 'pos'); });
      T(x0 + bw / 2, zy - 6, '2014', 'ax', 'middle'); if (n >= 12) T(x0 + 11.5 * bw, zy + 14, k === 3 ? '’25' : '2025', 'ax', 'middle'); if (k === 1) T(x0 + bw + 6, zy + 18, '−18', 'tx', 'start', eo(P('oiD1')));
      if (k === 2) { T(14, h - (o.ph ? 10 : 24), '2014–22: −$1.72tn', 'big2', 'start', eo(W(p, .7, .95))); if (!o.ph) T(14, h - 9, 'US Treasury, TIC', 'src', 'start'); }
      if (k === 3) { var q = eo(P('oiD3')), hh3 = 685.6 * sc * q; E('rect', { x: w - 46, y: zy - hh3, width: 26, height: hh3 }, 'shr'); T(w - 33, zy - hh3 - 7, '$686bn', 'yr', 'middle', q); T(w - 14, zy + 14, 'shares', 'ax', 'end', q); T(14, h - (o.ph ? 10 : 24), o.ph ? 'Private money buys US shares' : 'Official demand dried up; private', 'tx', 'start', q); if (!o.ph) T(14, h - 9, 'money buys US shares. Treasury, TIC', 'tx', 'start', q); } }
    else { var z = P('oiD4'), H2 = o.ph ? 62 : 96, by = o.ph ? 122 : 158; T(14, 20, 'WHERE US PROFITS COME FROM', 'hd', 'start'); T(14, 34, '% OF GDP A YEAR, 2014–25', 'hd', 'start'); [['the deficit', 6.3, 'shr'], ['net investment', 4.5, 'neu']].forEach(function (b, i) { var a = eo(W(z, i * .3, .7 + i * .3)), hh = H2 * b[1] / 6.3 * a, x = 34 + i * 112; E('rect', { x: x, y: by - hh, width: 60, height: hh }, b[2]); T(x + 30, by - hh - 7, b[1].toFixed(1), 'yr', 'middle', a); T(x + 30, by + 15, b[0], 'tx', 'middle'); }); E('path', { d: 'M14 ' + by + 'H' + n1(w - 14) }, 'axis'); if (!o.ph) T(14, h - 9, 'BEA, national accounts', 'src', 'start'); }
    out.push('</g>'); }

  /* multiplex imperialism: three named mechanisms, the dots nobody joined, joined; then the cinema: several films at once, one projector; then the same two states,
     joined on one screen and apart on the next (no state is named: an illustration of the sentence) */
  var MX = [['A MULTIPLEX WORLD', 'Acharya, 2017'], ['WEAPONISED INTERDEPENDENCE', 'Farrell and Newman, 2019'], ['TRADE WARS ARE CLASS WARS', 'Klein and Pettis, 2020']];
  function multiplex(o) {
    var W0 = o.stage.clientWidth, H0 = o.stage.clientHeight, l = o.ph ? 10 : o.hp[0] + 300, r = W0 - (o.ph ? 10 : 24), t = o.ph ? 70 : 64, b = o.ph ? Math.min(H0 * .52, o.c0[1] + 150) : H0 - (window.innerHeight >= 740 ? 276 : 252), w = r - l, h = b - t, cx = l + w / 2, cy = t + h / 2, s = o.ph ? .8 : 1;
    var nd = o.ph ? [[l + w * .27, t + h * .2], [l + w * .73, t + h * .42], [l + w * .3, t + h * .84]] : [[l + w * .18, t + h * .26], [l + w * .82, t + h * .26], [l + w * .5, t + h * .9]], ce = o.ph ? [cx, t + h * .6] : [cx, t + h * .47];
    if (!o.has('oiM5')) { var j = o.has('oiM4') ? P('oiM4') : 0; if (j) { nd.forEach(function (p, i) { var u = eio(W(j, i * .16, i * .16 + .45)); E('path', { d: 'M' + n1(p[0]) + ' ' + n1(p[1]) + 'L' + n1(mix(p[0], ce[0], u)) + ' ' + n1(mix(p[1], ce[1], u)) }, 'join', u ? 1 : 0); }); var c = eo(W(j, .72, 1)); E('circle', { cx: ce[0], cy: ce[1], r: 18 + 60 * W(j, .75, 1) }, 'ringp', j > .75 && j < 1 ? 1 - W(j, .75, 1) : 0); lab(ce, 'MULTIPLEX IMPERIALISM', '', c, 'k', s); }
      nd.forEach(function (p, i) { if (!o.has('oiM' + (i + 1))) return; var a = eo(P('oiM' + (i + 1))); E('circle', { cx: p[0], cy: p[1], r: (10 + 30 * W(P('oiM' + (i + 1)), 0, 1)) * s }, 'ringp', a < 1 ? 1 - a : 0); lab([p[0], p[1] - 10 * (1 - a)], MX[i][0], MX[i][1], a, '', s); }); return; }
    var q = P('oiM5'), six = o.has('oiM6') ? P('oiM6') : 0, sev = o.has('oiM7') ? P('oiM7') : 0, cols = 3, gw = o.ph ? 8 : 18, sw = Math.min((w - gw * 2) / 3, (h - gw - (o.ph ? 0 : 44)) / 2 * 1.75), sh = sw / 1.75, tw = sw * 3 + gw * 2, x0 = cx - tw / 2, y0 = t + (o.ph ? 0 : 4), pr = [cx, y0 + sh * 2 + gw + (o.ph ? 20 : 34)];
    for (var i = 0; i < 6; i++) { var a = eo(W(q, i * .1, i * .1 + .45)), x = x0 + (i % cols) * (sw + gw), y = y0 + Math.floor(i / cols) * (sh + gw), mx = x + sw / 2, my = y + sh / 2; if (!a) continue;
      var bm = six ? function () { var g6 = eo(W(six, i * .08, i * .08 + .5)); E('path', { d: 'M' + n1(pr[0]) + ' ' + n1(pr[1]) + 'L' + n1(x + sw * .06) + ' ' + n1(y + sh) + 'H' + n1(x + sw * .94) + 'Z' }, 'beam', g6); E('rect', { x: x, y: y, width: sw, height: sh, rx: 7 }, 'glow', g6); } : null;
      E('rect', { x: mx - sw / 2 * (.8 + .2 * a), y: my - sh / 2 * (.8 + .2 * a), width: sw * (.8 + .2 * a), height: sh * (.8 + .2 * a), rx: 7 }, 'scr', a); if (bm) bm(); film(i, mx, my, sw, sh, a, sev ? eo(W(sev, i * .1, i * .1 + .45)) : 0, s); }
    if (six) { var z = eo(six); E('rect', { x: pr[0] - 17, y: pr[1] - 3, width: 34, height: 19, rx: 4 }, 'proj', z); E('circle', { cx: pr[0], cy: pr[1] - 4, r: 6 }, 'projl', z); if (!o.ph) T(pr[0] + 28, pr[1] + 12, 'ONE PROJECTOR: ECONOMICS AND CLASS STRUGGLE', 'l', 'start', z); }
  }
  function lab(p, a, b, op, cls, s) { if (!op) return; var w = Math.max(a.length * (cls === 'k' ? 10.2 : 8.6), b.length * 6.6) * s + 28, h = (b ? 44 : 34) * s; E('rect', { x: p[0] - w / 2, y: p[1] - h / 2, width: w, height: h, rx: h / 2.6 }, 'tag ' + cls, op); T(p[0], p[1] + (b ? -3 : 5) * s, a, 'l ' + cls, 'middle', op); if (b) T(p[0], p[1] + 13 * s, b, 's', 'middle', op); }
  /* the six films, in small signs: a container, a chip, a coin, a missile's arc, a barrel, a cable. mt: 1 = the two states have taken their places */
  function film(i, x, y, w, h, op, mt, s) { var d = h * .2, g = ['M-1.6-.8h3.2v1.6h-3.2zM-.8-.8v1.6M0-.8v1.6M.8-.8v1.6', 'M-.9-.9h1.8v1.8h-1.8zM-.4-1.4v.5M.4-1.4v.5M-.4.9v.5M.4.9v.5M-1.4-.4h.5M-1.4.4h.5M.9-.4h.5M.9.4h.5', 'M0-1.2a1.2 1.2 0 1 0 .01 0zM0-.6v1.2M-.4-.3h.6q.3 0 .3.3t-.3.3h-.5', 'M-1.7.9Q0-1.9 1.7.9M1.7.9l-.1-.7M1.7.9l-.7-.2', 'M-.8-1.1h1.6v2.2h-1.6zM-.8-.4h1.6M-.8.4h1.6', 'M-1.7.4q.8-1.6 1.7-.4t1.7-.4M-1.7.4v.5M1.7-.4v.5'][i];
    out.push('<path class="ic" transform="translate(' + n1(x) + ' ' + n1(y - h * .1 * mt) + ') scale(' + n1(d * (1 - .25 * mt)) + ')" vector-effect="non-scaling-stroke" d="' + g + '" style="opacity:' + (op * (1 - .45 * mt)).toFixed(2) + '"/>');
    if (mt) { var ally = i % 2 === 0, yy = y + h * .29, dx = w * (ally ? .13 : .3), A = [x - mix(w * .4, dx, mt), yy], B = [x + mix(w * .4, dx, mt), yy], r = 5.2 * s; if (ally) E('path', { d: 'M' + n1(A[0]) + ' ' + n1(yy) + 'H' + n1(B[0]) }, 'bond', mt); else cross([x, yy], 4.6 * s, 'x', mt); E('circle', { cx: A[0], cy: yy, r: r }, 'sa', mt); E('circle', { cx: B[0], cy: yy, r: r }, 'sb', mt); } }

  /* every order: four rings, each grown from the crack in the one before; the last is not closed. Names and years: the tabs of “Compare the orders” (approved 19 Dec) */
  var OR = [['BRITAIN’S ORDER', 'c. 1913'], ['AMERICA’S ORDER', '1944–71'], ['ONE WORLD MARKET', '1995'], ['THE INTERREGNUM', '2026']];
  function orders(o) {
    var W0 = o.stage.clientWidth, H0 = o.stage.clientHeight, l = o.ph ? 8 : o.hp[0] + 300, r = W0 - (o.ph ? 8 : 30), w = r - l, p = P('oiO1'), cy = o.ph ? o.c0[1] : 58 + (H0 - (window.innerHeight >= 740 ? 268 : 244) - 58) * .47, st = w / 4, R = Math.min(st * .36, o.ph ? 34 : 88);
    OR.forEach(function (d, i) { var x = l + st * (i + .5), a = W(p, i * .235, i * .235 + .13), ck = i < 3 ? W(p, i * .235 + .13, i * .235 + .19) : 0, sd = i < 3 ? W(p, i * .235 + .18, i * .235 + .25) : 0, g = eo(a); if (!a) return; var rr = R * g, C = 2 * Math.PI * rr, op = ck ? 1 - .45 * ck : 1;
      E('circle', { cx: x, cy: cy, r: rr, 'stroke-dasharray': i === 3 ? '3 7' : ck ? n1(C - 13 * ck) + ' ' + n1(13 * ck) : 'none' }, 'ord' + (i === 3 ? ' open' : ''), op); E('circle', { cx: x, cy: cy, r: rr * .62 }, 'ord in', op * .5); if (i < 3) E('circle', { cx: x, cy: cy, r: 9 * g }, 'ordc', op); else { E('circle', { cx: x - 13 * g, cy: cy, r: 7 * g }, 'ordc'); E('circle', { cx: x + 13 * g, cy: cy, r: 7 * g }, 'ordc b'); }
      if (ck) E('path', { d: 'M' + n1(x + rr) + ' ' + n1(cy) + 'l' + n1(-9 * ck) + ' ' + n1(-7 * ck) + 'l' + n1(-4 * ck) + ' ' + n1(9 * ck) + 'l' + n1(-11 * ck) + ' ' + n1(-6 * ck) }, 'crk');
      if (sd) { var a0 = [x + rr + 4, cy], b0 = [x + st - 10, cy], q = M2(a0, b0, eio(sd)); E('path', { d: 'M' + n1(a0[0]) + ' ' + n1(cy) + 'H' + n1(q[0]) }, 'seedl', .8); E('circle', { cx: q[0], cy: cy, r: 4.6 }, 'seed', sd < 1 ? 1 : 0); }
      T(x, cy + R + (o.ph ? 20 : 30), o.ph ? d[0].replace(/^(BRITAIN’S|AMERICA’S) ORDER$/, '$1').replace('ONE WORLD MARKET', 'ONE MARKET').replace('THE ', '') : d[0], 'l', 'middle', g); T(x, cy + R + (o.ph ? 34 : 48), d[1], 's', 'middle', g); });
  }

  /* EN-6b (28 Dec 2026): scenes of another file bring their own events (v2/en6b-scenes.js): add({ flag: ms }, { scene: { draw(o, kit), dim(o) } }); same hand, same clock of events, same rules at rest */
  var MORE = {}, KIT = { E: E, T: T, P: P, W: W, eo: eo, eio: eio, mix: mix, M2: M2, Q: Q, QA: QA, flow: flow, coin: coin, cross: cross, n1: n1, lab: lab, PH: PH, still: still, put: function (h) { out.push(h); } };
  function add(durs, scenes) { Object.keys(durs).forEach(function (f) { DUR[f] = durs[f]; }); K = Object.keys(DUR); Object.keys(scenes).forEach(function (k) { MORE[k] = scenes[k]; }); }
  function paint() {
    var o = last; if (!sheet) return; out = []; fl = {};
    if (o && o.on && !X.root.classList.contains('en5-mapon')) { if (o.id === 'war' && o.pos) war(o); else if (o.id === 'l7') bancor(o); else if (o.id === 'l10') gold(o); else if (o.id === 'l14') claims(o); else if (o.id === 'l15') dry(o); else if (o.id === 'lmx') multiplex(o); else if (o.id === 'l18') orders(o); else if (MORE[o.id]) MORE[o.id].draw(o, KIT); }
    var h = out.join(''); if (h !== was) { was = h; sheet.firstChild.innerHTML = h; } flows();
  }
  function tick() { raf = 0; paint(); if (running() && !still()) raf = requestAnimationFrame(tick); else { if (still()) K.forEach(function (f) { if (T0[f] != null) T0[f] = -1e9; }); paint(); } }
  function draw(o) {
    if (!o) { last = null; if (sheet) paint(); return; } last = o;
    if (!sheet || sheet.parentNode !== o.stage) { sheet = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sheet.setAttribute('class', 'oi-ev'); sheet.setAttribute('aria-hidden', 'true'); sheet.setAttribute('focusable', 'false'); sheet.innerHTML = '<g></g><g></g>'; o.stage.insertBefore(sheet, o.before || null); was = ''; }
    sheet.dataset.era = o.era || 'now'; var fresh = draw.id !== o.id; draw.id = o.id; if (fresh) T0 = {};
    var now = performance.now(), w = where(), bk = draw.k != null && w && w.beat < draw.k; if (w) { stood.at = w.beat; draw.k = w.beat; }
    K.forEach(function (f) { var h = o.has(f); if (!h) delete T0[f]; else if (T0[f] == null) T0[f] = still() || bk ? -1e9 : now; });
    /* a page that was read before this one stands whole */
    K.forEach(function (f, i) { if (T0[f] > 0 && T0[K[i + 1]] === now && T0[f] === now && f.slice(0, 3) === (K[i + 1] || '').slice(0, 3)) T0[f] = -1e9; });
    var m6 = MORE[o.id], d6 = m6 && m6.dim ? m6.dim(o) : 0; o.wrap.classList.toggle('oi-dim', (o.id === 'l18' && o.has('oiO1')) || o.id === 'lmx' || d6 > 0); o.wrap.classList.toggle('oi-dim2', (o.id === 'lmx' && o.has('oiM5')) || d6 > 1); o.wrap.classList.toggle('oi-dim3', d6 > 2); o.wrap.classList.toggle('oi-dry', o.id === 'l15' && o.has('oiD2'));
    if (running()) { if (!raf) raf = requestAnimationFrame(tick); } paint();
  }

  /* ================= 1960 and 1974 on the map ================= added to the scenes of v2/en5-maps.js; the words that stood there stay */
  function maps() {   /* what has no name goes in front of the page's list: the newest names choose their room first (v2/en5-mapkit.js tidy) */
    var S = X.en5Maps && X.en5Maps.S; if (!S) return; var lo = [-0.13, 51.51], ny = [-74.0, 40.71], wa = [-77.04, 38.91], mo = [37.62, 55.75], gf = [50.1, 26.29], br = [4.35, 50.85], tk = [139.69, 35.69], mx = [-99.13, 19.43], bs = [-47.88, -15.79], ba = [-58.38, -34.6];
    var leg = function (id, o) { Object.keys(S).forEach(function (k) { if (k !== o.s) return; S[k].pages.forEach(function (L) { (L || []).forEach(function (it) { if (it.k === 'leg' && it.id === id) Object.assign(it, o.a); }); }); }); };
    /* 1960: the dollars keep coming; 1957, sterling's crisis runs out from London; 1956, the road to New York is refused and the bloc's dollars turn to London */
    leg('d', { s: 'l9', a: { stream: 4, sec: 6 } }); leg('sv', { s: 'l9', a: { stream: 3, sec: 5, delay: 2300 } }); leg('us', { s: 'l9', a: { stream: 5, sec: 4.4 } });
    S.l9.pages[1].unshift({ k: 'pulse', id: 'p57', at: lo, r: 120, ms: 3200, cls: 'red', until: 1 });
    if (!PH()) S.l9.pages[2].unshift({ k: 'leg', id: 'no', a: mo, b: [-30, 56.5], bow: .1, cls: 'mf no', ms: 1500, delay: 200, until: 2 }, { k: 'stamp', id: 'fz', at: [-30, 56.5], delay: 1650, until: 2, cls: 'red' });
    S.l9.pages[3].unshift({ k: 'pulse', id: 'p63', at: ny, r: 90, ms: 2600, cls: 'gd' });
    /* January 1974: the barrier round the United States opens, and the money crosses both ways */
    S.l10a.pages[0].unshift({ k: 'gate', id: 'gt', at: wa, r: 62, delay: 700 }, { k: 'leg', id: 'o1', a: ny, b: br, bow: -.16, cls: 'ln', ms: 1300, delay: 2600, stream: 3, sec: 5 }, { k: 'leg', id: 'o2', a: br, b: ny, bow: -.16, cls: 'ln', ms: 1300, delay: 3100, stream: 3, sec: 5 });
    S.l10a.pages[1].unshift({ k: 'pulse', id: 'cn', at: wa, r: 150, ms: 3400, cls: 'red', until: 1 });
    S.l10a.pages[2].unshift({ k: 'view', box: [-128, 4, 60, 62], pbox: [-104, 8, 24, 58] }, { k: 'leg', id: 'o3', a: ny, b: bs, bow: -.14, cls: 'ln', ms: 1400, stream: 3, sec: 5 }, { k: 'leg', id: 'o4', a: ny, b: [31.2, 30], bow: -.18, cls: 'ln', ms: 1500, delay: 400, stream: 3, sec: 6 });
    /* the oil shock: the price as two bars; the road through the IMF, refused; the road to New York, taken */
    S.l10b.pages[0].push({ k: 'rise', id: 'oil', at: gf, ox: -196, oy: 118, ph: { ox: -120, oy: 104, sp: 52 }, n: 'OIL, A BARREL', v0: 3.02, v1: 11.6, a0: '$3.02', a1: '$11.60', y0: 'before', y1: 'late 1973', H: 62, sp: 62, until: 0 });
    S.l10b.pages[1].unshift({ k: 'leg', id: 'im', a: gf, b: [-70, 38], bow: .2, cls: 'mf no', ms: 1700, delay: 200, until: 1 }, { k: 'stamp', id: 'vt', at: [-69.5, 37.8], delay: 1900, until: 1, cls: 'red' });
    leg('om', { s: 'l10b', a: { stream: 5, sec: 5.5 } });
    /* the bailiff: a crisis in the periphery runs out, and the money runs back to Wall Street */
    leg('o', { s: 'l11', a: { stream: 4, sec: 5 } }); ['m', 'b', 'a'].forEach(function (q) { leg(q, { s: 'l11', a: { until: 0 } }); });
    S.l11.pages[1] = [{ k: 'pulse', id: 'c1', at: mx, r: 70, ms: 2600, cls: 'red', until: 1 }, { k: 'pulse', id: 'c2', at: bs, r: 80, ms: 2600, delay: 350, cls: 'red', until: 1 }, { k: 'pulse', id: 'c3', at: ba, r: 70, ms: 2600, delay: 700, cls: 'red', until: 1 }]
      .concat([mx, bs, ba].map(function (p, i) { return { k: 'leg', id: 'r' + i, a: p, b: ny, bow: [-.2, .12, .18][i], cls: 'gd', ms: 1300, delay: 1300 + i * 250, stream: 3, sec: 4 }; }));
    S.l11.pages[2] = [{ k: 'pulse', id: 'ws', at: ny, r: 130, ms: 3200, cls: 'gd' }];
  }
  /* the clock and the camera's memory follow the box's pages */
  function hook() { if (hook.on || typeof X.emit !== 'function') return; hook.on = 1; var e0 = X.emit; X.emit = function (n, d) { var r = e0.apply(this, arguments); if (n === 'narrator' && d && d.id === 'profit' && d.act === 'page') { leave.b = I[d.beat]; if (X.orrEnLive && X.orrEnLive.page) try { X.orrEnLive.page(); } catch (e) { /* the next beat sets it */ } } return r; }; }
  maps(); hook();
  X.orderFlow = { clockOf: clockOf, aside: aside, free: free, draw: draw, leanOf: leanOf, hubOf: hubOf, stood: stood, leave: leave, CLOCK: CLOCK, add: add };
})();
