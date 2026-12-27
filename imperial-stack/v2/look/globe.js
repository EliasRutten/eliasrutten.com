/* RD-3 (6 Dec 2026): RD-2's globe.js with three additions: cfg.spread (how far apart the strands of one corridor rise), cfg.side (walls,
   for the allegiance test), cfg.capOf/strokeOf (a look's own say per country). RD-2's note follows.
   RD-2 (5 Dec 2026): the globe, redrawn per direction through the page's own hooks. Nothing here changes a figure or which
   data is drawn: it changes how land, blocs, flows and light are drawn. window.RD2(cfg) is called by a direction's script.
   New against RD-1's globe.js:
   - flows are bundled by corridor (flows that leave or reach one hub in the same direction): the largest is the trunk, the rest are strands;
   - altitude by rank inside a corridor, so the routes of one corridor stop crossing at one height;
   - one object per strand (its track is the moving mark), so a busy step draws about half the objects live draws;
   - more marks when the camera is close (cfg.near), fewer at world view;
   - every flow moves and none is dimmed (Elias, 4 Dec); the page's own selection dimming (a.on) is kept as the page does it.
   cfg: { land, landUS, coast, pax, waico, endorse, ai, both, blocFill, subjectFill, subjectStroke, usStroke, alt, tex:[r,g,b], emissive:[hex,k],
          atmo:[hex,alt]|false, grat:[hex,opacity]|false, hue(col)->col (a look's own flow colours), flow(f)->[arc…], ring(r)->r, point(p),
          pov:{lat,lng,altitude}|null, spin:false, eurOnly:true (tint only the European part of a country: French Guiana stays plain) } */
(function () {
  const EUR = new Set(['NOR','FRA','SWE','POL','AUT','HUN','ROU','LTU','LVA','EST','DEU','BGR','GRC','HRV','CHE','LUX','BEL','NLD','PRT','ESP','IRL','ITA','DNK','GBR','SVN','FIN','SVK','CZE','CYP','SRB','ISL','ALB','MKD','BIH','MNE','MLT','UKR','MDA','BLR']);
  const rgbOf = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (m) return m[1].split(',').slice(0, 3).map(Number); const n = parseInt(String(s).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const A = (c, a) => { const p = rgbOf(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  const R = Math.PI / 180;
  const dist = (a, b) => { const p1 = a[0] * R, p2 = b[0] * R, dl = (b[1] - a[1]) * R; return Math.acos(Math.max(-1, Math.min(1, Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl)))); };
  const brg = (a, b) => { const p1 = a[0] * R, p2 = b[0] * R, dl = (b[1] - a[1]) * R; return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / R; };
  /* EN-5c-land (Elias, 17 Dec: the flow from Australia to Wall Street dives through the globe): globe.gl draws an arc as a cubic
     Bézier whose two control points stand 1.5 × alt above the great circle at a quarter and three quarters of the way. For flows wider
     than about 100° the heights below put the curve's middle inside the earth (Australia → Wall Street, 152°: 0.86 of the radius), so
     it vanished and came out of the ocean. altFloor(x, h) is the height at which the middle stands h radii above the surface. */
  const altFloor = (x, h) => ((1 + h - .25 * Math.cos(x / 2)) / (.75 * Math.cos(x / 4)) - 1) / 1.5;
  let CFG = null;
  window.RD3G = window.RD2 = function (cfg) {
    const ISX = window.ISX, g = ISX && ISX.globe; if (!g) return 'no globe';
    CFG = cfg;
    const CTY = ISX.data.CTY;
    const bloc = iso => { const c = CTY[iso]; if (!c) return null; if (c.waico && c.pax) return 'both'; if (c.waico) return 'waico'; if (c.endorse) return 'endorse'; if (c.pax || c.eu) return 'pax'; return null; };
    /* 27 Dec 2026: while the opening runs (v2/welcome.js) only its own countries carry colour; the blocs wait for the map itself */
    const film = () => (ISX.view === 'map' && ISX.welcome && ISX.welcome.film) || null;
    const subject = (iso, f) => { if (f && f.properties.__far) return 0; const F = film(); if (F) return F.on.indexOf(iso) >= 0 ? 1 : iso === 'USA' ? 2 : 0; const k = ISX.steps[ISX.step] && ISX.steps[ISX.step].key; if (ISX.view !== 'map') return 0; if (k === 'rent') return EUR.has(iso) ? 1 : iso === 'USA' ? 2 : 0; return 0; };
    const hue = c => (CFG.hue ? CFG.hue(c) : c);
    const stepCol = () => hue((film() || ISX.steps[ISX.step] || {}).c || '#e4ebf1');
    const special = iso => iso && (iso === ISX.sel.iso);
    const W = {
      polygonCapColor: (f, base) => { const c = CFG, iso = f.properties.iso; if (film()) { const s = subject(iso, f); return s === 1 ? A(stepCol(), c.subjectFill || .3) : s === 2 ? c.landUS || c.land : c.land; } if (c.capOf && !special(iso)) { const v = c.capOf(iso, bloc(iso), subject(iso, f), CTY[iso]); if (v) return v; } if (special(iso) || /255,\s*255,\s*255/.test(base || '') && /\.5\d?\)$/.test(base)) return base; const s = subject(iso, f), b = bloc(iso);
        if (s === 1) return A(stepCol(), c.subjectFill); if (s === 2) return c.landUS || c.land;
        if (b && c.blocFill) return A(c[b] || c.pax, c.blocFill); return iso === 'USA' ? (c.landUS || c.land) : c.land; },
      polygonStrokeColor: (f, base) => { const c = CFG, iso = f.properties.iso; if (film()) { const s = subject(iso, f); return s === 1 ? A(stepCol(), c.subjectStroke || .95) : s === 2 ? c.usStroke || c.coast : c.coast; } if (special(iso)) return base; if (c.strokeOf) { const v = c.strokeOf(iso, bloc(iso), subject(iso, f), CTY[iso]); if (v) return v; } const s = subject(iso, f), b = bloc(iso), y = CTY[iso];
        if (s === 1 && c.subjectStroke) return A(stepCol(), c.subjectStroke);
        if (s === 2 && c.usStroke) return c.usStroke; if (y && y.ai && c.ai) return c.ai; if (b) return c[b] || c.pax; return c.coast; },
      polygonSideColor: (f) => (CFG.side ? CFG.side(f.properties.iso, bloc(f.properties.iso), CTY[f.properties.iso]) : null),   /* no walls unless a look asks (RD-1: this is where the speed came from) */
      polygonAltitude: (f, base) => special(f.properties.iso) ? (CFG.alt || .006) * 2.2 : (CFG.altOf ? CFG.altOf(f.properties.iso, bloc(f.properties.iso), CTY[f.properties.iso]) : null) || (CFG.alt || .006),
    };
    if (!g.__rd2) { g.__rd2 = 1;
      Object.keys(W).forEach(m => { const o = g[m].bind(g); g[m] = function (fn) { if (!arguments.length) return o(); return o(f => W[m](f, typeof fn === 'function' ? fn(f) : fn)); }; });
      g.arcAltitude(d => { if (!d.s || !d.e) return d.alt == null ? null : d.alt; const x = dist(d.s, d.e); return Math.max(d.alt == null ? x / 2 * .3 : d.alt, altFloor(x, .04)); });   /* .3: the page's own arcAltitudeAutoScale */
      ISX.globeLayer(G => { const cfg = CFG; if (!cfg || !cfg.flow) return;
        const LL = ISX.data.LL, key = G.step && G.step.key, ks = {}; try { ISX.flows(key).forEach(f => { ks[f.from + '>' + f.to] = f.k; }); } catch (e) {}
        /* 1. the flows, once each (the page draws a track and up to three marks per flow) */
        const fl = [], seen = new Set();
        G.arcs.forEach(a => { if (!a.track) return; const id = a.from + '>' + a.to; if (seen.has(id)) return; seen.add(id);
          fl.push({ a, id, care: !!a.care, k: ks[id] != null ? ks[id] : Math.max(0, (a.stroke / .8 - .12) / .95), col: hue(A(a.color[0], 1)), d: dist(a.s, a.e) }); });
        /* (RD-3 build) a flow the page marked “read with care” (insight.js) keeps its broken track; reduced motion: nothing moves */
        G.arcs.forEach(a => { if (a.care) { const f = fl.find(x => x.id === a.from + '>' + a.to); if (f) f.care = true; } });
        const still = !!(ISX.reduce || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
        if (!fl.length) return;
        /* 2. corridors: at each hub, flows whose far ends lie in the same direction (within 16 degrees of the next) */
        const deg = {}; fl.forEach(f => { deg[f.a.from] = (deg[f.a.from] || 0) + 1; deg[f.a.to] = (deg[f.a.to] || 0) + 1; });
        const byHub = {};
        fl.forEach(f => { const hubFrom = (deg[f.a.from] || 0) > (deg[f.a.to] || 0); f.hub = hubFrom ? f.a.from : f.a.to; const h = hubFrom ? f.a.s : f.a.e, o = hubFrom ? f.a.e : f.a.s; f.b = brg(h, o); (byHub[f.hub + (hubFrom ? '>' : '<')] = byHub[f.hub + (hubFrom ? '>' : '<')] || []).push(f); });
        Object.values(byHub).forEach(list => { list.sort((x, y) => x.b - y.b); let cur = [];
          const close = () => { if (!cur.length) return; cur.sort((x, y) => y.k - x.k); const sum = cur.reduce((s, x) => s + x.k, 0); cur.forEach((f, r) => { f.rank = r; f.n = cur.length; f.sum = sum; f.trunk = r === 0; }); cur = []; };
          list.forEach((f, i) => { if (i && f.b - list[i - 1].b > 16) close(); cur.push(f); }); close(); });
        /* 3. draw: small first, leading flows last */
        const pov = g.pointOfView(), near = pov.altitude < (cfg.near || 1.15), cap = Math.min(1, (ISX.perf.k && ISX.perf.k.streams) || 1);
        const kmax = Math.max(.001, ...fl.map(f => f.k));
        fl.sort((x, y) => x.k - y.k);
        const out = [];
        fl.forEach((f, i) => { const a = f.a, sc = f.n > 1 ? .2 + .26 * (1 - f.rank / (f.n - 1)) : .3;
          const sp = cfg.spread == null ? .26 : cfg.spread, sc2 = f.n > 1 ? .2 + sp * (1 - f.rank / (f.n - 1)) : .3; const alt = Math.max(.012, f.d / 2 * sc2 * (cfg.altK || 1), altFloor(f.d, .04 + .25 * (sc2 - .2)));   /* strands of one long corridor keep apart */
          const mk = o => Object.assign({ s: a.s, e: a.e, label: a.label, from: a.from, to: a.to, on: a.on, dl: 1, dg: 0, ig: 0, time: 0, alt }, o);
          const list = cfg.flow({ k: f.k, rel: f.k / kmax, col: f.col, lead: f.k >= .45, on: a.on, trunk: f.trunk, rank: f.rank, n: f.n, sum: f.sum, near, cap, i, d: f.d, rgba: al => A(f.col, a.on ? al : al * .22) }) || [];
          list.forEach(o => { const m = mk(o); if (f.care) { m.care = 1; if (o.track) { m.dl = .016; m.dg = .011; m.time = 0; } } if (still) m.time = 0; out.push(m); }); });
        G.arcs.splice(0, G.arcs.length, ...out);
        if (cfg.ring) { const r2 = G.rings.map(cfg.ring).filter(Boolean); G.rings.splice(0, G.rings.length, ...r2); }
        if (cfg.point) G.points.forEach(cfg.point);
      });
      if (cfg.eurOnly !== false) { /* French Guiana: only the European part of a shape takes Europe's tint */
        const pd = g.polygonsData(); const split = []; let changed = false;
        pd.forEach(f => { if (f.geometry && f.geometry.type === 'MultiPolygon' && EUR.has(f.properties.iso)) { const eu = [], far = []; f.geometry.coordinates.forEach(p => { const c = p[0][0]; (c[0] > -32 && c[0] < 45 && c[1] > 27 ? eu : far).push(p); });
            if (far.length && eu.length) { changed = true; const part = (properties, coordinates) => { const o = Object.assign({}, f, { properties, geometry: { type: 'MultiPolygon', coordinates } }); delete o.__id; return o; };   /* the globe's own id must not be copied: two shapes under one id and mainland France was never drawn */
              split.push(part(f.properties, eu)); split.push(part(Object.assign({}, f.properties, { __far: 1 }), far)); return; } }
          split.push(f); });
        if (changed) g.polygonsData(split); }
    }
    /* WAICO by form as well as colour (RD-3): a dashed coast, drawn as one dashed line per outer ring (cfg.waicoDash: {color, alt, dash} or false) */
    if (cfg.waicoDash) { if (!g.__rd3dash) { const P = [];
        g.polygonsData().forEach(f => { const y = CTY[f.properties.iso]; if (!y || !y.waico || f.properties.__far) return; const gm = f.geometry; if (!gm) return;
          const polys = gm.type === 'Polygon' ? [gm.coordinates] : gm.type === 'MultiPolygon' ? gm.coordinates : []; polys.forEach(pl => { const ring = pl[0]; if (!ring || ring.length < 6) return;
            const pts = ring.map(c => [c[1], c[0]]); let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]) / R; if (L < .8) return; P.push({ pts, L, both: !!y.pax }); }); });
        g.__rd3dash = P; }
      const d = cfg.waicoDash, dl = d.dash || .9;
      g.pathsData(g.__rd3dash).pathPoints('pts').pathPointLat(p => p[0]).pathPointLng(p => p[1]).pathPointAlt(d.alt || .0075).pathTransitionDuration(0)
        .pathColor(p => p.both && d.both ? d.both : d.color).pathStroke(d.stroke == null ? null : d.stroke).pathDashLength(p => Math.min(.5, dl / p.L)).pathDashGap(p => Math.min(.5, dl * .7 / p.L)).pathDashAnimateTime(0);
    } else if (g.__rd3dash) g.pathsData([]);
    /* light: the night picture's strength, the globe's own glow, the air, the grid */
    const mat = g.globeMaterial();
    if (cfg.tex && mat.color) mat.color.setRGB(cfg.tex[0], cfg.tex[1], cfg.tex[2]);
    if (cfg.emissive && mat.emissive) { mat.emissive.set(cfg.emissive[0]); mat.emissiveIntensity = cfg.emissive[1]; }
    if (cfg.atmo) g.showAtmosphere(true).atmosphereColor(cfg.atmo[0]).atmosphereAltitude(cfg.atmo[1]); if (cfg.atmo === false) g.showAtmosphere(false);
    if (cfg.grat === false) g.showGraticules(false);
    else if (cfg.grat) { g.showGraticules(true); g.scene().traverse(o => { if (o.isLineSegments && o.material && o.material.opacity != null && o.geometry && o.geometry.attributes.position.count > 2000 && !o.parent.__data) { try { o.material.color.set(cfg.grat[0]); o.material.opacity = cfg.grat[1]; o.material.transparent = true; } catch (e) {} } }); }
    const c = g.controls(); if (cfg.spin === false) c.autoRotate = false;
    ISX.renderGlobe(false); ISX.repaint();
    const pov = typeof cfg.pov === 'function' ? cfg.pov() : cfg.pov;
    /* PERF-2: not on the Revenue map, which has its own view: this one is the Circuit's step, and landing second it turned the Revenue map to the empty Pacific */
    if (pov && ISX.view !== 'arm') setTimeout(() => { c.autoRotate = false; g.pointOfView(pov, 0); ISX.relabel(); ISX.renderGlobe(false); if (cfg.after) cfg.after(pov); }, 60);
    return 'ok';
  };
  window.RD2.A = A; window.RD2.EUR = EUR; window.RD2.rgb = rgbOf;
  /* the globe's disc on the screen (centre and radius in CSS px inside #isx-globe), for a ring or brackets drawn round it */
  window.RD2.disc = function () { const g = window.ISX.globe, el = document.getElementById('isx-globe'), r = el.getBoundingClientRect(), cam = g.camera(), alt = g.pointOfView().altitude;
    const th = Math.asin(1 / (1 + alt)), rad = (r.height / 2) * Math.tan(th) / Math.tan((cam.fov / 2) * R); return { x: r.width / 2, y: r.height / 2, r: rad, w: r.width, h: r.height }; };
})();
