/* PERF-3 (22 Dec 2026, Elias: “whenever I load the website it takes up a shit ton of memory … without worsening the quality”) · the globe, drawn lighter.
   Measured on his laptop: a picture of the Circuit cost about 31 ms of the graphics chip's time, and 4 ms with the countries hidden. Loaded after cinema.js.

   1. LAND. The library draws every country as its own object, in three commands each (wall, top, outline), and each wall runs down to the
      earth's centre, with all of it under the surface thrown away dot by dot. Here all of them are joined into one shape and one set of lines, coloured
      per corner, and a wall stops at the surface. The library's own countries stay where they are, not drawn: hover, click, labels, colours
      and heights are still theirs, and before every picture what has changed on them is copied across. If anything is not as expected they
      are shown again and nothing is lost.
   2. EARTH. The large night picture (8192 × 4096) takes about 180 MB on the graphics chip, the 4096 one 45 MB. The small one shows first and the
      large one takes its place as soon as the globe is on screen (Elias, 23 Dec: the high-quality NASA map, “where you can see lots of lights”).
      A machine in the low tier keeps the light picture. ?earth=auto: the large one only when the view is close enough to need it, as on 22 Dec.
   3. REST. While another tab of the interactive is open, the globe hands back its drawing surface and the large picture; both return with it.

   To compare: ?land=split (countries as before), ?earth=auto (the large picture only when needed). ISX_LIGHT.state() says what is in use. */
(function () {
  'use strict';
  var W = window, D = document, Q = location.search;
  var SPLIT = /[?&]land=split\b/.test(Q), BIGONLY = !/[?&]earth=auto\b/.test(Q);
  var R0 = 100;                                    /* globe.gl's globe radius */
  var SMALL = '/imperial-stack/vendor/earth-night-bm-4k.jpg', BIG = '/imperial-stack/vendor/earth-night-4k.jpg';   /* the second is 8192 wide, whatever its name says */
  var G = null, L = null, why = '', tries = 0;
  function globe() { try { return W.ISX && W.ISX.globe; } catch (e) { return null; } }
  function cine() { return !!(W.__ISX_CINE && !W.__ISX_CINE.ambient); }

  /* ---------- 1 · the countries ---------- */
  function polys(sc) { var a = []; sc.traverse(function (o) { if (o.__globeObjType === 'polygon') a.push(o); }); return a; }
  function pair(o) { var m = null, l = null; o.children.forEach(function (c) { if (c.isLineSegments) l = c; else if (c.isMesh) m = c; }); return m && l ? { m: m, l: l } : null; }
  function ready(p) { return p.m.geometry && p.m.geometry.index && Array.isArray(p.m.material) && p.l.geometry && p.l.geometry.attributes.position; }

  function drop(show) {
    if (!L) return;
    if (show) L.parts.forEach(function (p) { p.m.visible = true; p.l.material.visible = true; });
    try { if (L.box.parent) L.box.parent.remove(L.box); [L.fill, L.line].forEach(function (o) { o.geometry.dispose(); o.material.dispose(); }); } catch (e) { /* ignore */ }
    L = null;
  }
  function build(g) {
    var gs = polys(g.scene()); if (gs.length < 60) { why = 'countries not built yet'; return false; }
    var home = gs[0].parent, ps = gs.map(pair);
    if (ps.some(function (p) { return !p || !ready(p); }) || gs.some(function (o) { return o.parent !== home; })) { why = 'unexpected country'; return false; }
    var m0 = ps[0].m, l0 = ps[0].l, mat0 = m0.material.filter(Boolean)[0];
    var Geo = Object.getPrototypeOf(m0.geometry.constructor), Attr = m0.geometry.attributes.position.constructor;
    if (typeof Geo !== 'function' || !new Geo().isBufferGeometry || !mat0.isMeshBasicMaterial) { why = 'unexpected geometry'; return false; }
    var fi = [], li = [], nf = 0, nl = 0, parts = [];
    ps.forEach(function (p, k) {
      var pa = p.m.geometry.attributes.position, ix = p.m.geometry.index.array, wall = null, segs = [];
      p.m.geometry.groups.forEach(function (z) {   /* wall and top own separate corners */
        var lo = Infinity, hi = -1; for (var i = z.start; i < z.start + z.count; i++) { var v = ix[i]; if (v < lo) lo = v; if (v > hi) hi = v; fi.push(nf + v); }
        if (hi >= lo) segs.push({ mi: z.materialIndex, a: lo, b: hi + 1, s: '' });
      });
      /* a wall's second half are its feet, all at the centre: each takes the direction of the corner above it */
      segs.forEach(function (s) { var n = s.b - s.a, h = n / 2; if (n % 2) return; var i = s.a + h; if (Math.hypot(pa.getX(i), pa.getY(i), pa.getZ(i)) < 1) { s.foot = h; wall = s; } });
      var la = p.l.geometry.attributes.position, lx = p.l.geometry.index ? p.l.geometry.index.array : null, i;
      if (lx) for (i = 0; i < lx.length; i++) li.push(nl + lx[i]); else for (i = 0; i < la.count; i++) li.push(nl + i);
      parts.push({ o: gs[k], m: p.m, l: p.l, mg: p.m.geometry, lg: p.l.geometry, f0: nf, l0: nl, segs: segs, sf: NaN, sl: NaN, cl: '' });
      nf += pa.count; nl += la.count;
    });
    function geo(n, idx) { var q = new Geo(); q.setAttribute('position', new Attr(new Float32Array(n * 3), 3)); q.setAttribute('color', new Attr(new Float32Array(n * 4), 4)); q.setIndex(idx); return q; }
    var fill = new m0.constructor(geo(nf, fi), new mat0.constructor({ vertexColors: true, transparent: true, side: 2, depthWrite: true }));
    var line = new l0.constructor(geo(nl, li), new l0.material.constructor({ vertexColors: true, transparent: true }));
    [fill, line].forEach(function (o) { o.frustumCulled = false; o.raycast = function () { }; });
    fill.name = 'isx-land'; line.name = 'isx-coast'; fill.renderOrder = -2; line.renderOrder = -1;
    var box = new gs[0].constructor(); box.name = 'isx-land-box'; box.__data = { isxLand: 1 }; box.add(fill); box.add(line);
    /* the grid was drawn before the countries and still is */
    g.scene().traverse(function (o) { if (o.isLineSegments && !(o.parent && o.parent.__data) && o.renderOrder === 0) o.renderOrder = -3; });
    home.add(box);
    L = { g: g, home: home, box: box, fill: fill, line: line, parts: parts };
    parts.forEach(function (p) { p.m.visible = false; p.l.material.visible = false; });
    why = ''; return true;
  }
  /* the library made, dropped or reshaped a country since */
  function stale() {
    var c = L.home.children, n = 0, i;
    for (i = 0; i < c.length; i++) if (c[i] !== L.box) n++;
    if (n !== L.parts.length) return true;
    for (i = 0; i < L.parts.length; i++) { var p = L.parts[i]; if (p.o.parent !== L.home || p.m.geometry !== p.mg || p.l.geometry !== p.lg) return true; }
    return false;
  }
  function copy(src, a, b, dst, at, k) { var s = src.array, d = dst.array; for (var i = a * 3, j = (at + a) * 3; i < b * 3; i++, j++) d[j] = s[i] * k; }
  function tint(dst, a, b, c, al) { var d = dst.array; for (var i = a * 4; i < b * 4; i += 4) { d[i] = c.r; d[i + 1] = c.g; d[i + 2] = c.b; d[i + 3] = al; } }
  function follow() {
    var fp = L.fill.geometry.attributes.position, fc = L.fill.geometry.attributes.color, lp = L.line.geometry.attributes.position, lc = L.line.geometry.attributes.color, up = [0, 0, 0, 0];
    for (var i = 0; i < L.parts.length; i++) {
      var p = L.parts[i], s = p.m.scale.x, t = p.l.scale.x;
      if (s !== p.sf) {
        p.sf = s; up[0] = 1;
        for (var q = 0; q < p.segs.length; q++) { var z = p.segs[q], pa = p.mg.attributes.position;
          if (z.foot) { copy(pa, z.a, z.a + z.foot, fp, p.f0, s); for (var k = z.a; k < z.a + z.foot; k++) { var j = (p.f0 + k + z.foot) * 3; fp.array[j] = pa.array[k * 3]; fp.array[j + 1] = pa.array[k * 3 + 1]; fp.array[j + 2] = pa.array[k * 3 + 2]; } }
          else copy(pa, z.a, z.b, fp, p.f0, s); }
      }
      if (t !== p.sl) { p.sl = t; up[2] = 1; copy(p.lg.attributes.position, 0, p.lg.attributes.position.count, lp, p.l0, t); }
      for (q = 0; q < p.segs.length; q++) { z = p.segs[q]; var m = p.m.material[z.mi]; if (!m) continue; var c = m.color, key = c.r + ',' + c.g + ',' + c.b + ',' + m.opacity;
        if (key !== z.s) { z.s = key; up[1] = 1; tint(fc, p.f0 + z.a, p.f0 + z.b, c, m.opacity); } }
      m = p.l.material; c = m.color; var al = p.l.visible ? m.opacity : 0; key = c.r + ',' + c.g + ',' + c.b + ',' + al;
      if (key !== p.cl) { p.cl = key; up[3] = 1; tint(lc, p.l0, p.l0 + p.lg.attributes.position.count, c, al); }
    }
    if (up[0]) fp.needsUpdate = true; if (up[1]) fc.needsUpdate = true; if (up[2]) lp.needsUpdate = true; if (up[3]) lc.needsUpdate = true;
  }
  var off = SPLIT;
  function before(g) {   /* just before a picture is drawn, and before the renderer lists what to draw */
    if (off) return;
    try {
      if (L && (L.g !== g || stale())) drop(true);
      if (!L) { if (!build(g)) { if (++tries > 600) { off = true; drop(true); } return; } }
      follow();
    } catch (e) { why = String(e); off = true; drop(true); console.warn('Imperial Stack: countries stay as the library draws them.', e); }
  }

  /* ---------- 2 · the earth's picture ---------- */
  var big = false, busy = false, bigTex = null, smallTex = null;
  function low() { return !!(W.ISXP && W.ISXP.tier === 'low') && !cine(); }
  function shown(g) { var h = D.getElementById('isx-globe'); return !!(h && h.clientWidth > 1 && h.clientHeight > 1 && h.getClientRects().length); }
  function density(g) {   /* dots of the screen per radian of the earth's surface, at the point nearest the eye */
    var c = g.camera(), d = Math.hypot(c.position.x, c.position.y, c.position.z) / R0 - 1, h = g.renderer().domElement.height;
    return h / 2 / Math.tan(c.fov * Math.PI / 360) / Math.max(.05, d);
  }
  function dress(t, from) { t.colorSpace = from.colorSpace; t.anisotropy = g0().renderer().capabilities.getMaxAnisotropy(); t.minFilter = 1008; t.magFilter = 1006; t.generateMipmaps = true; t.wrapS = from.wrapS; t.wrapT = from.wrapT; t.__cine = 1; return t; }
  function g0() { return G; }
  function sharpen(g) {
    if (busy || big || !W.createImageBitmap || !W.fetch) return; busy = true;
    var m = g.globeMaterial();
    fetch(BIG).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) { return createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none' }); })   /* unpacked beside the page, not in its way */
      .then(function (bmp) {
        busy = false;
        if (G !== g || !shown(g) || !m.map || bmp.width !== 8192) { bmp.close(); return; }
        smallTex = m.map; var t = dress(new smallTex.constructor(bmp), smallTex); t.flipY = false;
        t.onUpdate = function () { t.onUpdate = null; try { bmp.close(); } catch (e) { /* ignore */ } };   /* the unpacked copy (134 MB) goes once the chip has its own */
        t.needsUpdate = true; bigTex = t; big = true; m.map = t; smallTex.dispose();   /* its picture is kept; only the chip's copy goes */
      }).catch(function (e) { busy = false; bigTries++; });
  }
  var bigTries = 0, near = 0;
  function soften(g) { if (!big || !smallTex) return; var m = g.globeMaterial(); m.map = smallTex; smallTex.needsUpdate = true; bigTex.dispose(); bigTex = null; big = false; }

  /* ---------- 3 · rest ---------- */
  var asleep = false, restT = 0;
  function rest() {
    restT = 0; var g = G; if (!g || asleep || cine() || shown(g)) return;
    try { asleep = true; g.renderer().setPixelRatio(.02); soften(g); } catch (e) { /* ignore */ }
  }
  function wake() {
    clearTimeout(restT); restT = 0; var g = G; if (!g || !asleep) return; asleep = false;
    try { var h = D.getElementById('isx-globe'), k = W.ISXP.k.dpr; g.renderer().setPixelRatio(Math.min(W.ISXP.px(h.clientWidth || innerWidth, h.clientHeight || innerHeight), innerWidth < 761 ? Math.min(1.5, k) : k)); } catch (e) { /* the page's own fit() sets it on the next change of size */ }
  }
  function look() {
    var g = G; if (!g) return;
    if (shown(g)) wake(); else { if (!asleep && !restT) restT = setTimeout(rest, 4000); return; }
    if (D.hidden || low() || big || busy || bigTries > 2) return;
    var m = g.globeMaterial(), img = m && m.map && m.map.image;
    if (!(img && img.width === 4096 && (BIGONLY || density(g) > 4096 / (2 * Math.PI)))) { near = 0; return; }
    if (++near >= (BIGONLY ? 1 : 3)) sharpen(g);   /* held for about a second: a camera flying past does not fetch it */
  }

  /* ---------- start: the globe is made (and after a lost context, made again) by the page ---------- */
  function hook(g) {
    G = g; L = null; tries = 0; big = busy = asleep = false; bigTex = smallTex = null;
    var sc = g.scene(), was = sc.onBeforeRender;
    sc.onBeforeRender = function () { before(g); if (was) return was.apply(this, arguments); };
  }
  function tick() { var g = globe(); if (g && g !== G) hook(g); if (g && G) look(); }
  setInterval(tick, 400);
  var t = setInterval(function () { if (W.ISX && W.ISX.on) { clearInterval(t); W.ISX.on('view', tick); } }, 60);

  W.ISX_LIGHT = {
    state: function () { return { land: L ? 'joined' : 'split', countries: L ? L.parts.length : 0, why: why, earth: big ? 8192 : 'small', asleep: asleep, density: G ? Math.round(density(G)) : 0 }; },
    split: function (on) { off = !!on; if (off) drop(true); tries = 0; }
  };
})();
