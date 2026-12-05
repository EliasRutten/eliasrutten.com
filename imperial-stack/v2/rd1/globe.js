/* RD-1 (5 Dec 2026): the globe, redrawn per direction through the page's own hooks. Nothing here changes a figure or which
   data is drawn: it changes how land, blocs, flows and light are drawn. window.RD1(cfg) is called once by a direction's script.
   cfg: { land, landUS, coast, pax, waico, endorse, ai, both, blocFill, subjectFill, subjectStroke, alt, tex:[r,g,b], emissive:[hex,k],
          atmo:[hex,alt], grat:[hex,opacity]|false, arc(flow)->{track,streams}, ring(r)->r, pov:{lat,lng,altitude}|null, spin:false } */
(function () {
  const EUR = new Set(['NOR','FRA','SWE','POL','AUT','HUN','ROU','LTU','LVA','EST','DEU','BGR','GRC','HRV','CHE','LUX','BEL','NLD','PRT','ESP','IRL','ITA','DNK','GBR','SVN','FIN','SVK','CZE','CYP','SRB','ISL','ALB','MKD','BIH','MNE','MLT','UKR','MDA','BLR']);
  const rgbOf = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (m) return m[1].split(',').slice(0, 3).map(Number); const n = parseInt(String(s).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const A = (c, a) => { const p = rgbOf(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  window.RD1 = function (cfg) {
    const ISX = window.ISX, g = ISX && ISX.globe; if (!g) return 'no globe';
    const CTY = ISX.data.CTY;
    const bloc = iso => { const c = CTY[iso]; if (!c) return null; if (c.waico && c.pax) return 'both'; if (c.waico) return 'waico'; if (c.endorse) return 'endorse'; if (c.pax || c.eu) return 'pax'; return null; };
    /* the step's subject: who the step is about (drawn as a tint, the story's way). Step 01: Europe pays, the United States collects. */
    const subject = iso => { const k = ISX.steps[ISX.step] && ISX.steps[ISX.step].key; if (ISX.view !== 'map') return 0; if (k === 'rent') return EUR.has(iso) ? 1 : iso === 'USA' ? 2 : 0; return 0; };
    const stepCol = () => (ISX.steps[ISX.step] || {}).c || '#e4ebf1';
    const special = iso => iso && (iso === ISX.sel.iso);
    const W = {
      polygonCapColor: (f, base) => { const iso = f.properties.iso; if (special(iso) || /255,\s*255,\s*255/.test(base || '') && /\.5\d?\)$/.test(base)) return base; const s = subject(iso), b = bloc(iso);
        if (s === 1) return A(stepCol(), cfg.subjectFill); if (s === 2) return cfg.landUS || cfg.land;
        if (b && cfg.blocFill) return A(cfg[b] || cfg.pax, cfg.blocFill); return iso === 'USA' ? (cfg.landUS || cfg.land) : cfg.land; },
      polygonStrokeColor: (f, base) => { const iso = f.properties.iso; if (special(iso)) return base; const s = subject(iso), b = bloc(iso), c = CTY[iso];
        if (s === 1 && cfg.subjectStroke) return A(stepCol(), cfg.subjectStroke);
        if (s === 2 && cfg.usStroke) return cfg.usStroke; if (c && c.ai && cfg.ai) return cfg.ai; if (b) return cfg[b] || cfg.pax; return cfg.coast; },
      polygonSideColor: () => null,   /* no walls: nothing is drawn for a country's side (live draws gold walls for the June 2026 signatories; here they keep a gold coast) */
      polygonAltitude: (f, base) => special(f.properties.iso) ? (cfg.alt || .006) * 2.2 : (cfg.alt || .006),
    };
    if (!g.__rd1) { g.__rd1 = 1; Object.keys(W).forEach(m => { const o = g[m].bind(g); g[m] = function (fn) { if (!arguments.length) return o(); return o(f => W[m](f, typeof fn === 'function' ? fn(f) : fn)); }; }); }
    /* flows: one track and its moving marks per flow, restyled; every flow stays, at full strength (Elias, 4 Dec: flows are not dimmed) */
    ISX.globeLayer(G => {
      if (!cfg.arc) return; const key = G.step && G.step.key, ks = {}; try { ISX.flows(key).forEach(f => { ks[f.from + '>' + f.to] = f.k; }); } catch (e) {}
      const out = [], seen = new Set();
      G.arcs.forEach(a => { if (!a.track) return; const id = a.from + '>' + a.to; if (seen.has(id)) return; seen.add(id);
        const k = ks[id] != null ? ks[id] : Math.max(0, (a.stroke / .8 - .12) / .95), col = A(a.color[0], 1), lead = k >= .45;
        const st = cfg.arc({ k, col, lead, on: a.on, rgba: al => A(col, al) });
        const mk = o => Object.assign({ s: a.s, e: a.e, label: a.label, from: a.from, to: a.to, on: a.on, dl: 1, dg: 0, ig: 0, time: 0 }, o);
        (st.under || []).forEach(u => out.push(mk(u)));
        out.push(mk(Object.assign({ track: 1 }, st.track)));
        const ns = st.streams || [], keep = Math.max(1, Math.round(ns.length * Math.min(1, (ISX.perf.k && ISX.perf.k.streams) || 1)));   /* the page's own speed tiers still decide how many marks run */
        ns.slice(0, keep).forEach(s => out.push(mk(s))); });
      G.arcs.splice(0, G.arcs.length, ...out);
      if (cfg.ring) { const r2 = G.rings.map(cfg.ring).filter(Boolean); G.rings.splice(0, G.rings.length, ...r2); }
      if (cfg.point) G.points.forEach(cfg.point);
    });
    /* light: the night picture's strength, the globe's own glow, the air, the grid */
    const mat = g.globeMaterial();
    if (cfg.tex && mat.color) mat.color.setRGB(cfg.tex[0], cfg.tex[1], cfg.tex[2]);
    if (cfg.emissive && mat.emissive) { mat.emissive.set(cfg.emissive[0]); mat.emissiveIntensity = cfg.emissive[1]; }
    if (cfg.atmo) g.atmosphereColor(cfg.atmo[0]).atmosphereAltitude(cfg.atmo[1]); if (cfg.atmo === false) g.showAtmosphere(false);
    if (cfg.grat === false) g.showGraticules(false);
    else if (cfg.grat) g.scene().traverse(o => { if (o.isLineSegments && o.material && o.material.opacity != null && o.geometry && o.geometry.attributes.position.count > 2000 && !o.parent.__data) { try { o.material.color.set(cfg.grat[0]); o.material.opacity = cfg.grat[1]; o.material.transparent = true; } catch (e) {} } });
    const c = g.controls(); if (cfg.spin === false) c.autoRotate = false;
    ISX.renderGlobe(false); ISX.repaint();
    if (cfg.pov) setTimeout(() => { c.autoRotate = false; g.pointOfView(cfg.pov, 0); ISX.relabel(); }, 60);
    return 'ok';
  };
  window.RD1.A = A; window.RD1.EUR = EUR;
})();
