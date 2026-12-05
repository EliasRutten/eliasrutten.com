/* RD-3 · “Original”, redesigned: the globe (6 Dec 2026). The live Circuit's globe, kept in its logic (the page's own camera per step, its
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
  /* land, per allegiance way */
  const capOf = (iso, b, s, y) => { const w = alg();
    if (s === 1) return null;                                     /* the step's subject: globe.js tints it in the step's colour */
    if (!b) return iso === 'USA' ? 'rgba(110,170,240,.2)' : 'rgba(70,120,200,.07)';
    const col = BLOC[b] || BLOC.pax;
    if (w === 'a') return A(col, b === 'waico' ? .26 : .24);
    if (w === 'b') return A(col, .08);
    return A(col, .14); };
  const strokeOf = (iso, b, s, y) => { const w = alg();
    if (s === 1) return null;
    if (y && y.ai) return GOLD;                                    /* signed the June 2026 AI statement: the gold edge */
    if (b === 'waico') return w === 'b' ? 'rgba(255,95,126,.25)' : 'rgba(255,95,126,.12)';   /* the dashes carry it */
    if (b) return A(BLOC[b] || BLOC.pax, w === 'b' ? .95 : .7);
    return iso === 'USA' ? 'rgba(200,225,255,.6)' : 'rgba(140,180,230,.24)'; };
  const side = (iso, b, y) => { if (alg() !== 'c' || !b) return null; return y && y.ai ? 'rgba(255,214,140,.46)' : A(BLOC[b] || BLOC.pax, .4); };
  const altOf = (iso, b, y) => (alg() === 'c' && b ? (y && y.ai ? .013 : .01) : null);
  /* the page's own framing per step, brought a little closer (the globe was small for the space it has) */
  const pov = () => { if (window.__rdPov) return window.__rdPov; const p = ISX.stepPov(); if (innerWidth < 761) return p; return { lat: p.lat, lng: p.lng, altitude: Math.max(1.15, p.altitude * .86) }; };
  const go = () => window.RD2({
    land: 'rgba(70,120,200,.07)', landUS: 'rgba(110,170,240,.2)', coast: 'rgba(140,180,230,.24)', pax: A(BLOC.pax, .8), endorse: A(BLOC.endorse, .6), waico: A(BLOC.waico, .85), both: A(BLOC.both, .85), ai: GOLD,
    blocFill: 0, subjectFill: .3, subjectStroke: .95, usStroke: 'rgba(220,235,255,.75)', alt: .005,
    capOf, strokeOf, side, altOf,
    waicoDash: { color: 'rgba(255,120,150,.95)', both: 'rgba(205,165,255,.95)', alt: alg() === 'c' ? .0115 : .0068, dash: .85 },
    tex: [1.22, 1.22, 1.3], emissive: ['#0a1a33', .7], atmo: ['#4a82cc', .2], grat: ['#7fb4e6', .1],
    flow, near: 1.15, altK: .9, spread: .16, pov,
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
    const kept = [...document.querySelectorAll('#isx-resbar .res, #isx-tournarr, #isx-zoom, #isx-legbox, #isx-tabs .rt, .hud-top')].map(e => e.getBoundingClientRect()).filter(r => r.width), chrome = kept.length, hide = new Set();
    els.forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return;
      if (kept.some(k => r.left < k.right + M && r.right > k.left - M && r.top < k.bottom + M * .6 && r.bottom > k.top - M * .6)) { hide.add(e); return; }
      kept.push(r); });
    els.forEach(e => { const h = hide.has(e); if (h !== e.classList.contains('o-hide')) e.classList.toggle('o-hide', h); }); };
  const start = () => { if (lt) return; lt = setInterval(declutter, 260); };
  window.RD3O = { go: () => { const r = go(); sw(); start(); return r; }, step: sw, alg: x => { root().setAttribute('data-alg', x); try { localStorage.setItem('rd3-alg', x); } catch (e) {} go(); } };
  window.__rdGo = window.RD3O.go; window.__rdStep = sw; window.__rdPovFn = pov;
})();
