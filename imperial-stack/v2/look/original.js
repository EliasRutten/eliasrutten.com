/* RD-3 build (6 Dec 2026): the live Circuit's globe in Original, plus the dock-rail's two helpers (the rail's “More” control in the small
   window, labels kept off the docks) and Relief (raised bloc members, opt-in, off by default, never at the low tier).
   Allegiance is (a) flat fills in the bloc colour (his pick, 6 Dec); Relief raises the members' land and draws their walls as ONE merged
   mesh (one draw call), not one wall per country as phase 1's (c) did. Phase 1's note follows.
   RD-3 · “Original”, redesigned: the globe (6 Dec 2026). The live Circuit's globe, kept in its logic (the page's own camera per step, its
   own flows, figures, rings and labels), drawn better:
   - flows bundled by corridor (rd3/globe.js): one bright trunk, fine strands that keep moving, height by rank; every flow moves, none is dimmed;
     the strands of one corridor rise close together (spread .16), so a busy step reads as a sheaf, not a fan of faint threads;
   - allegiance readable at a glance again, three ways to compare (data-alg on #isx-root): a = flat fills in the bloc colour, b = coloured
     coasts with a light fill, c = low walls on bloc members only. In all three the June 2026 AI statement's signatories keep a gold edge
     and WAICO has a dashed coast, so it differs from the rents' pink by form too;
   - only the European part of a country takes Europe's tint (French Guiana stays plain);
   - labels: a hub's name sits under its point (arcs end above it), and a second pass keeps 8 px between labels, so names no longer stack.
   window.RD3O.go() applies it; window.RD3O.alg(x) switches the allegiance way. */
(function () {
  const root = () => document.getElementById('isx-root');
  const A = (c, a) => window.RD2.A(c, a);
  const BLOC = { pax: '#3f9bff', endorse: '#73c8ff', waico: '#ff5f7e', both: '#c08cff' };
  const GOLD = 'rgba(255,214,140,.92)';
  const lowTier = () => ((window.ISXP && ISXP.tier) || (window.ISX && ISX.perf && ISX.perf.tier)) === 'low';
  const relief = () => root().getAttribute('data-relief') === 'on' && !lowTier();
  const alg = () => (root().getAttribute('data-alg') || 'a');
  const flow = f => { const t = 2800 + f.d * 2400, o = [];
    if (f.trunk) {
      o.push({ track: 1, color: [f.rgba(.3), f.rgba(.95)], stroke: .16 + .62 * f.k });
      o.push({ color: [f.rgba(.9), 'rgba(255,255,255,1)'], stroke: .22 + .66 * f.k, dl: .07 + .04 * f.k, dg: f.near ? .26 : .42, ig: (f.i * .37) % 1, time: t });
    } else {
      o.push({ track: 1, color: [f.rgba(.42), f.rgba(.78)], stroke: .09 + .3 * f.k });
      o.push({ color: [f.rgba(.75), 'rgba(255,255,255,.95)'], stroke: .12 + .34 * f.k, dl: .045, dg: f.near ? .4 : .7, ig: (f.i * .41) % 1, time: t * 1.15 });
    }
    return o; };
  const onRents = () => { const s = ISX.steps[ISX.step]; return ISX.view === 'map' && !!s && s.key === 'rent'; };
  /* land, per allegiance way */
  const capOf = (iso, b, s, y) => { const w = alg();
    if (s === 1) return null;                                     /* the step's subject: globe.js tints it in the step's colour */
    if (!b) return iso === 'USA' ? 'rgba(110,170,240,.2)' : 'rgba(70,120,200,.07)';
    const col = BLOC[b] || BLOC.pax;
    if (w === 'a') return A(col, b === 'waico' ? (onRents() ? .07 : .26) : .24);   /* QW-1 (22 Dec): on step 01 the rents own the pink; WAICO keeps its dashed coast there and a whisper of fill */
    if (w === 'b') return A(col, .08);
    return A(col, .14); };
  const strokeOf = (iso, b, s, y) => { const w = alg();
    if (s === 1) return null;
    if (y && y.ai) return GOLD;                                    /* signed the June 2026 AI statement: the gold edge */
    if (b === 'waico') return w === 'b' ? 'rgba(255,95,126,.25)' : 'rgba(255,95,126,.12)';   /* the dashes carry it */
    if (b) return A(BLOC[b] || BLOC.pax, w === 'b' ? .95 : .7);
    return iso === 'USA' ? 'rgba(200,225,255,.6)' : 'rgba(140,180,230,.24)'; };
  const side = (iso, b, y) => { if (alg() !== 'c' || !b) return null; return y && y.ai ? 'rgba(255,214,140,.46)' : A(BLOC[b] || BLOC.pax, .4); };
  const RA = .012; /* Relief's height (globe radii) */
  const altOf = (iso, b, y) => (relief() && b ? RA : alg() === 'c' && b ? (y && y.ai ? .013 : .01) : null);
  /* the page's own framing per step, brought a little closer (the globe was small for the space it has) */
  const pov = () => { if (window.__rdPov) return window.__rdPov; const p = ISX.stepPov(); if (innerWidth < 761) return p; return { lat: p.lat, lng: p.lng, altitude: Math.max(1.15, p.altitude * .86) }; };
  const go = () => window.RD2({
    land: 'rgba(70,120,200,.07)', landUS: 'rgba(110,170,240,.2)', coast: 'rgba(140,180,230,.24)', pax: A(BLOC.pax, .8), endorse: A(BLOC.endorse, .6), waico: A(BLOC.waico, .85), both: A(BLOC.both, .85), ai: GOLD,
    blocFill: 0, subjectFill: .3, subjectStroke: .95, usStroke: 'rgba(220,235,255,.75)', alt: .005,
    capOf, strokeOf, side, altOf,
    waicoDash: { color: 'rgba(255,120,150,.95)', both: 'rgba(205,165,255,.95)', alt: relief() ? RA + .0012 : alg() === 'c' ? .0115 : .0068, dash: .85 },
    tex: [1.22, 1.22, 1.3], emissive: ['#0a1a33', .7], atmo: ['#4a82cc', .2], grat: ['#7fb4e6', window.__ISX_CINE ? .065 : .1],   /* CINE-2: in the clean view the graticule is a whisper over the dark sea */
    flow, near: 1.15, altK: window.__ISX_CINE ? 1.2 : .95, spread: window.__ISX_CINE ? .3 : .2, pov,   /* CINE-1: corridors rise further apart, so a turning camera shows real parallax (cinematic: more) */
  });
  /* the step's colour, for the card's rule, figure and kicker */
  const sw = () => { const c = (ISX.steps[ISX.step] || {}).c || '#ebcd90'; root().style.setProperty('--rd-step', c); keyDash(); };
  /* the key: WAICO's swatch becomes a dashed mark */
  const keyDash = () => { document.querySelectorAll('#isx-leg6 .lr').forEach(r => { if (!/WAICO/.test(r.textContent)) return; const i = r.querySelector('i'); if (i && !i.classList.contains('o-dash')) i.classList.add('o-dash'); }); };
  /* labels: a second pass after the page's own, 8 px apart; the lower priority yields */
  let lt = null;
  const declutter = () => { const box = document.getElementById('isx-globe'); if (!box || !root().classList.contains('v-map')) return;
    const els = [...box.querySelectorAll('.glab')].filter(e => e.style.visibility !== 'hidden' && e.style.opacity !== '0' && e.textContent.trim());
    els.sort((a, b) => +b.dataset.pri - +a.dataset.pri);
    const M = innerWidth < 761 ? 5 : 8;
    /* the chrome counts as taken space too: no label under the figures, the card, the key or the zoom */
    const kept = [...document.querySelectorAll(root().classList.contains('wl-stage') ? '#isx-root .hud-top .brand, #isx-fv .fv-in' : '#isx-root .hud-top, #isx-resbar, #isx-tournarr, #isx-zoom, #isx-legbox, #isx-tabs .rt, #isx-root .o-relief')].map(e => e.getBoundingClientRect()).filter(r => r.width), chrome = kept.length, hide = new Set();
    els.forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return;
      if (kept.some(k => r.left < k.right + M && r.right > k.left - M && r.top < k.bottom + M * .6 && r.bottom > k.top - M * .6)) { hide.add(e); return; }
      kept.push(r); });
    els.forEach(e => { const h = hide.has(e); if (h !== e.classList.contains('o-hide')) e.classList.toggle('o-hide', h); }); };
  /* PERF-1 (6 Dec): the second pass runs only when something it reads has changed (the camera, the step, the window, which labels the page
     shows) and never in a hidden tab; reading every label's box forces the browser to lay the page out, four times a second, for nothing */
  let dk = '';
  const dkKey = () => { const g = ISX.globe, p = g ? g.pointOfView() : {}, box = document.getElementById('isx-globe'); let v = '';
    if (box) box.querySelectorAll('.glab').forEach(e => { v += (e.style.visibility === 'hidden' || e.style.opacity === '0' ? '0' : '1'); });
    return [ISX.view, ISX.step, innerWidth, innerHeight, (+p.lat || 0).toFixed(2), (+p.lng || 0).toFixed(2), (+p.altitude || 0).toFixed(3), v].join('|'); };
  const tick = () => { if (document.hidden || !root().classList.contains('v-map')) return; const k = dkKey(); if (k === dk) return; dk = k; declutter(); };
  const start = () => { if (lt) return; lt = setInterval(tick, 260); };
  /* ---- Relief: one merged mesh for every member's walls (one draw call), built once and kept; hidden when Relief is off ---- */
  let walls = null;
  const buildWalls = () => { const g = ISX.globe; if (!g || walls) return walls; let Mesh = null, Geo = null, Attr = null, Mat = null;
    g.scene().traverse(o => { if (!Mesh && o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position && o.material && !Array.isArray(o.material) && o.material.isMeshBasicMaterial) { Mesh = o.constructor; Geo = o.geometry.constructor; Attr = o.geometry.attributes.position.constructor; Mat = o.material.constructor; } });
    if (!Mesh) g.scene().traverse(o => { if (!Mesh && o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position && o.material) { const m = Array.isArray(o.material) ? o.material[0] : o.material; Mesh = o.constructor; Geo = o.geometry.constructor; Attr = o.geometry.attributes.position.constructor; Mat = m.constructor; } });
    if (!Mesh) return null;
    const CTY = ISX.data.CTY, pos = [], col = [], lo = .0052, hi = RA;
    const bl = c => (c.waico && c.pax ? 'both' : c.waico ? 'waico' : c.endorse ? 'endorse' : (c.pax || c.eu) ? 'pax' : null);
    g.polygonsData().forEach(f => { const y = CTY[f.properties.iso]; if (!y || f.properties.__far) return; const b = bl(y); if (!b) return; const gm = f.geometry; if (!gm) return;
      const rgb = window.RD2.rgb(y.ai ? 'rgb(255,214,140)' : BLOC[b] || BLOC.pax).map(v => v / 255), k = y.ai ? .62 : .5;
      (gm.type === 'Polygon' ? [gm.coordinates] : gm.type === 'MultiPolygon' ? gm.coordinates : []).forEach(pl => { const ring = pl[0]; if (!ring) return;
        for (let i = 1; i < ring.length; i++) { const a = ring[i - 1], c = ring[i]; const p1 = g.getCoords(a[1], a[0], lo), p2 = g.getCoords(c[1], c[0], lo), p3 = g.getCoords(c[1], c[0], hi), p4 = g.getCoords(a[1], a[0], hi);
          [p1, p2, p3, p1, p3, p4].forEach((p, j) => { pos.push(p.x, p.y, p.z); const t = j === 2 || j === 4 || j === 5 ? 1 : .35; col.push(rgb[0] * t * k + .02, rgb[1] * t * k + .02, rgb[2] * t * k + .03); }); } }); });
    const geo = new Geo(); geo.setAttribute('position', new Attr(new Float32Array(pos), 3)); geo.setAttribute('color', new Attr(new Float32Array(col), 3));
    const mat = new Mat({ vertexColors: true, transparent: true, opacity: .85, depthWrite: false }); try { mat.side = 2; } catch (e) {}
    if (mat.color && mat.color.setRGB) mat.color.setRGB(1, 1, 1); if (mat.emissive) { mat.emissive.setRGB(0, 0, 0); }
    walls = new Mesh(geo, mat); walls.renderOrder = 2; walls.name = 'o-relief-walls'; walls.visible = false; g.scene().add(walls); return walls; };
  const setRelief = on => { const R = root(); R.setAttribute('data-relief', on ? 'on' : 'off'); try { localStorage.setItem('o-relief', on ? 'on' : 'off'); } catch (e) {}
    if (window.RD3LOOK && RD3LOOK.look !== 'original') return; go(); const w = relief() ? buildWalls() : walls; if (w) w.visible = relief() && ISX.view === 'map'; try { ISX.renderGlobe(false); ISX.repaint(); } catch (e) {} syncRelief(); };
  const syncRelief = () => { const b = document.querySelector('#isx-root .o-relief'); if (!b) return; b.hidden = lowTier(); b.setAttribute('aria-pressed', String(relief())); };
  const mountRelief = () => { const box = document.getElementById('isx-legbox'); if (!box || box.querySelector('.o-relief')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'o-relief'; b.setAttribute('aria-pressed', 'false'); b.title = 'Raise the bloc members on the globe (a heavier picture)';
    b.innerHTML = '<span>Relief</span><i aria-hidden="true"></i>'; b.addEventListener('click', () => setRelief(!relief())); box.appendChild(b); syncRelief(); };
  /* ---- the rail's “More” control (small window): the first three figures, and the other three on demand ---- */
  const mountMore = () => { const rb = document.getElementById('isx-resbar'); if (!rb || rb.querySelector('.o-more')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'o-more'; b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span>More</span><svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'; b.setAttribute('aria-label', 'Show all six figures');
    b.addEventListener('click', ev => { ev.stopPropagation(); const open = !rb.classList.contains('o-open'); rb.classList.toggle('o-open', open); b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open ? 'Show three figures' : 'Show all six figures'); b.querySelector('span').textContent = open ? 'Less' : 'More'; });
    rb.appendChild(b); };
  /* the small window: the key starts folded (it would cover the globe); the reader's own choice is kept, and nothing is stored by this */
  let folded = false;
  const smallWin = () => matchMedia('(min-width: 761px) and (max-width: 1000px), (min-width: 761px) and (max-height: 640px)').matches;
  const foldKey = () => { if (folded || !smallWin() || ISX.view !== 'map') return; let stored = null; try { stored = localStorage.getItem('isx-leg'); } catch (e) {} if (stored !== null) { folded = true; return; }
    const t = document.getElementById('isx-legtog'); if (!t || t.getAttribute('aria-expanded') !== 'true') return; folded = true; t.click(); try { localStorage.removeItem('isx-leg'); } catch (e) {} };
  const keep = () => { mountRelief(); mountMore(); foldKey(); const rb = document.getElementById('isx-resbar'); const m = rb && rb.querySelector('.o-more'); if (m && m !== rb.lastElementChild) rb.appendChild(m);
    if (walls) walls.visible = relief() && ISX.view === 'map' && (!window.RD3LOOK || RD3LOOK.look === 'original'); };
  try { if (localStorage.getItem('o-relief') === 'on' && !root().getAttribute('data-relief')) root().setAttribute('data-relief', 'on'); } catch (e) {}
  setInterval(() => { if (!document.hidden) keep(); }, 700);
  window.RD3O = { go: () => { const r = go(); sw(); start(); keep(); if (relief()) buildWalls(); return r; }, step: sw, relief: setRelief, off: () => { if (walls) walls.visible = false; }, alg: x => { root().setAttribute('data-alg', x); try { localStorage.setItem('rd3-alg', x); } catch (e) {} go(); } };
  window.__rdGo = window.RD3O.go; window.__rdStep = sw; window.__rdPovFn = pov;
})();
