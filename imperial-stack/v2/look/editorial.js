/* RD-3 · Editorial's globe (6 Dec 2026): RD-2's d4.js with the Substack palette (e), claret and ink reworked (b: a neutral land fill in
   place of the mauve, no blue glow), the earlier claret kept as b0, and WAICO's dashed coast as in Original. RD-2's note follows.
   RD-2 · direction 4 · editorial, three palettes, (data-pal on #isx-root: a warm paper, b claret and ink, c slate teal, d ink and salmon; the pale grey-blue one was dropped on his word, 5 Dec). The globe keeps
   RD-1's form (a map, not a planet: flat land on a flat sea, hairline coasts, almost no glow); only its tones change. On the light ground (a) every flow colour is darkened until it holds 4.5:1 against the page (cfg.hue). */
(function () {
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
  const rgb = (h, s, l) => { const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map(v => Math.round(v * 255)); };
  const P = {
    a: { light: 1, bg: [246, 236, 223], ink: '29,26,23', sea: '#cfdbdd', land: 'rgba(253,249,242,.97)', landUS: 'rgba(240,229,212,.98)', coast: 'rgba(29,26,23,.34)', pax: 'rgba(22,82,160,.9)', endorse: 'rgba(22,82,160,.55)', waico: 'rgba(196,30,86,.9)', both: 'rgba(104,60,170,.9)', ai: 'rgba(122,88,0,.75)', us: 'rgba(29,26,23,.9)', grat: ['#1d1a17', .09] },
    d: { light: 0, bg: [16, 25, 36], ink: '255,248,239', sea: '#0a111a', land: 'rgba(246,234,221,.1)', landUS: 'rgba(246,234,221,.18)', coast: 'rgba(214,224,234,.26)', pax: 'rgba(125,180,250,.78)', endorse: 'rgba(125,180,250,.45)', waico: 'rgba(255,95,126,.85)', both: 'rgba(190,160,240,.85)', ai: 'rgba(240,200,140,.6)', us: 'rgba(246,234,221,.9)', grat: ['#d6e0ea', .05] },
    e: { light: 1, bg: [247, 228, 207], ink: '58,46,31', sea: '#ecd2b8', land: 'rgba(252,245,236,.97)', landUS: 'rgba(232,201,176,.98)', coast: 'rgba(58,46,31,.36)', pax: 'rgba(31,86,150,.88)', endorse: 'rgba(31,86,150,.5)', waico: 'rgba(168,40,80,.9)', both: 'rgba(104,60,150,.9)', ai: 'rgba(138,122,90,.95)', us: 'rgba(58,46,31,.9)', grat: ['#3a2e1f', .08], atmo: false },
    b: { light: 0, warm: 1, bg: [28, 17, 22], ink: '255,248,239', sea: '#150b10', land: 'rgba(86,80,78,.62)', landUS: 'rgba(128,120,116,.72)', coast: 'rgba(244,228,215,.36)', pax: 'rgba(125,180,250,.75)', endorse: 'rgba(125,180,250,.45)', waico: 'rgba(255,95,126,.85)', both: 'rgba(190,160,240,.85)', ai: 'rgba(240,200,140,.6)', us: 'rgba(244,234,223,.9)', grat: ['#f4eadf', .05], atmo: false },
    b0: { light: 0, warm: 1, bg: [28, 17, 22], ink: '255,248,239', sea: '#150b10', land: 'rgba(92,58,62,.78)', landUS: 'rgba(150,104,98,.82)', coast: 'rgba(244,220,205,.4)', pax: 'rgba(125,180,250,.75)', endorse: 'rgba(125,180,250,.45)', waico: 'rgba(255,95,126,.85)', both: 'rgba(190,160,240,.85)', ai: 'rgba(240,200,140,.6)', us: 'rgba(244,234,223,.9)', grat: ['#f4eadf', .05] },
    c: { light: 0, bg: [20, 42, 50], ink: '255,255,255', sea: '#0c1c22', land: 'rgba(238,245,244,.11)', landUS: 'rgba(238,245,244,.2)', coast: 'rgba(210,230,230,.28)', pax: 'rgba(130,185,255,.8)', endorse: 'rgba(130,185,255,.45)', waico: 'rgba(255,105,135,.88)', both: 'rgba(195,165,245,.85)', ai: 'rgba(241,205,140,.65)', us: 'rgba(238,245,244,.9)', grat: ['#d2e6e6', .06] },
  };
  /* RD-3 build: the Substack palette's two fixes (data-sub): the globe on a brown plate (e1) or the whole page at dusk (e2); 'cream' is phase 1's */
  P.e1 = { light: 0, warm: 1, bg: [42, 32, 24], ink: '247,228,207', sea: '#2a2018', land: 'rgba(232,201,176,.13)', landUS: 'rgba(232,201,176,.26)', coast: 'rgba(247,228,207,.34)', pax: 'rgba(125,180,250,.78)', endorse: 'rgba(125,180,250,.45)', waico: 'rgba(255,120,140,.85)', both: 'rgba(195,165,245,.85)', ai: 'rgba(240,200,140,.7)', us: 'rgba(247,228,207,.92)', grat: ['#F7E4CF', .05], atmo: false };
  P.e2 = P.e1;
  const pal = () => { const R = document.getElementById('isx-root'), k = R.getAttribute('data-pal'); if (k === 'e') { const s = R.getAttribute('data-sub'); return s === 'cream' ? P.e : s === 'dusk' ? P.e2 : P.e1; } return P[k] || P.b; };
  const memo = {};
  const hue = c => { const p = pal(); if (!p.light) return c; const k = c + p.sea; if (memo[k]) return memo[k]; const v = window.RD2.rgb(c); let [h, s, l] = hsl(v[0], v[1], v[2]);
    if (s < .2) return (memo[k] = `rgb(${p.ink})`); s = Math.max(s, .72); l = Math.min(l, .42); let o = rgb(h, s, l); while (cr(o, p.bg) < 4.6 && l > .12) { l -= .01; o = rgb(h, s, l); } return (memo[k] = `rgb(${o[0]},${o[1]},${o[2]})`); };
  const flow = f => { const p = pal(), mark = p.light ? `rgba(${p.ink},.92)` : 'rgba(255,255,255,.95)', t = 3600 + f.d * 2600, o = [];
    if (f.trunk) { o.push({ track: 1, color: [f.rgba(.95), f.rgba(.95)], stroke: .13 + .82 * f.k }); o.push({ color: [mark, mark], stroke: .15 + .84 * f.k, dl: .045, dg: f.near ? .205 : .455, ig: (f.i * .37) % 1, time: t });   /* CINE-2: a longer mark (the same pitch as before), so the comet's tail has room to fade */ }
    else o.push({ track: 1, color: [f.rgba(.8), f.rgba(.8)], stroke: .08 + .5 * f.k, dl: .46, dg: .04, ig: (f.i * .23) % 1, time: t * 1.6 });
    return o; };
  const pov = () => { if (window.__rdPov) return window.__rdPov; const p = ISX.stepPov(); if (innerWidth < 761) return p; return { lat: p.lat, lng: p.lng + 2, altitude: Math.min(1.8, Math.max(1.2, p.altitude * .74)) }; };
  const go = () => { const p = pal(); return window.RD2({
    land: p.land, landUS: p.landUS, coast: p.coast, pax: p.pax, endorse: p.endorse, waico: p.waico, both: p.both, ai: p.ai,
    blocFill: p.light || p.warm ? 0 : .07, subjectFill: p.light ? .5 : .4, subjectStroke: 1, usStroke: p.us, alt: .004, tex: p.light ? [0, 0, 0] : [.02, .02, .025], emissive: [p.sea, 1], atmo: p.atmo === false || p.light ? false : ['#b9c4d0', .05], waicoDash: { color: p.light ? 'rgba(150,30,70,.95)' : 'rgba(255,120,150,.95)', both: p.light ? 'rgba(90,50,140,.95)' : 'rgba(205,165,255,.95)', alt: .0055, dash: .85 }, grat: p.grat, spin: false,
    hue, flow, altK: window.__ISX_CINE ? 1.2 : .8, spread: window.__ISX_CINE ? .3 : null,   /* CINE-2: the cinematic view lifts Editorial's corridors as high and as far apart as Original's, so a turning camera shows the same parallax */
    ring: r => Object.assign({}, r, { r: r.r * .5, period: 2600, color: /255,\s*255,\s*255|#fff/i.test(r.color) ? (p.light ? `rgb(${p.ink})` : r.color) : hue(r.color) }),
    point: pt => { if (p.light && /255,\s*255,\s*255|#fff/i.test(pt.color)) pt.color = /\.2\)/.test(pt.color) ? `rgba(${p.ink},.25)` : `rgb(${p.ink})`; },
    pov,
  }); };
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', hue((ISX.steps[ISX.step] || {}).c || '#f1efea'));
    document.querySelectorAll('#isx-leg6 .lr').forEach(r => { if (/WAICO/.test(r.textContent)) { const i = r.querySelector('i'); if (i) i.classList.add('o-dash'); } });
    if (pal().light) document.querySelectorAll('#isx-leg6 i.bar, #isx-leg6 i').forEach(i => { const c = getComputedStyle(i).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && !i.dataset.rd) { i.dataset.rd = 1; i.style.background = hue(c); } }); };
  window.__rdGo = () => { const r = go(); sw(); return r; }; window.__rdStep = sw; window.__rdPovFn = typeof pov === 'function' ? pov : null;
})();
/* RD-3 build: the key sits at the foot of the column; on a step with a long key (07) in a laptop window it would run up under the step's
   words, so it folds there by itself (the reader can open it again; nothing is stored by this) */
(function () {
  let folded = '';
  setInterval(() => { const R = document.getElementById('isx-root'); if (!R || R.getAttribute('data-look') !== 'editorial' || !window.ISX || ISX.view !== 'map' || innerWidth < 761) return;
    const lb = document.getElementById('isx-legbox'), t = document.getElementById('isx-legtog'), c = document.getElementById('isx-tournarr'); if (!lb || !t || !c || lb.hidden) return;
    const k = ISX.step + ':' + innerWidth + 'x' + innerHeight; if (folded === k || t.getAttribute('aria-expanded') !== 'true') return;
    let cb = 0; [...c.children].forEach(e => { if (e.getClientRects().length) cb = Math.max(cb, e.getBoundingClientRect().bottom); });
    if (lb.getBoundingClientRect().top < cb + 10) { folded = k; let s = null; try { s = localStorage.getItem('isx-leg'); } catch (e) {} t.click(); if (s === null) { try { localStorage.removeItem('isx-leg'); } catch (e) {} } }
  }, 700);
})();
