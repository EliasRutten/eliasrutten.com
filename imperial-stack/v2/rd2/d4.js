/* RD-2 · direction 4 · editorial, three palettes (data-pal on #isx-root: a warm paper, b claret and ink, c cool grey-blue). The globe keeps
   RD-1's form (a map, not a planet: flat land on a flat sea, hairline coasts, almost no glow); only its tones change. On the two light
   grounds every flow colour is darkened until it holds 4.5:1 against the page (rd2/globe.js cfg.hue). */
(function () {
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
  const rgb = (h, s, l) => { const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map(v => Math.round(v * 255)); };
  const P = {
    a: { light: 1, bg: [246, 236, 223], ink: '29,26,23', sea: '#cfdbdd', land: 'rgba(253,249,242,.97)', landUS: 'rgba(240,229,212,.98)', coast: 'rgba(29,26,23,.34)', pax: 'rgba(22,82,160,.9)', endorse: 'rgba(22,82,160,.55)', waico: 'rgba(196,30,86,.9)', both: 'rgba(104,60,170,.9)', ai: 'rgba(122,88,0,.75)', us: 'rgba(29,26,23,.9)', grat: ['#1d1a17', .09] },
    b: { light: 0, bg: [28, 17, 22], ink: '255,248,239', sea: '#120a0e', land: 'rgba(244,234,223,.11)', landUS: 'rgba(244,234,223,.19)', coast: 'rgba(244,234,223,.26)', pax: 'rgba(125,180,250,.75)', endorse: 'rgba(125,180,250,.45)', waico: 'rgba(255,95,126,.85)', both: 'rgba(190,160,240,.85)', ai: 'rgba(240,200,140,.6)', us: 'rgba(244,234,223,.9)', grat: ['#f4eadf', .05] },
    c: { light: 1, bg: [229, 235, 239], ink: '19,32,42', sea: '#b3c4cf', land: 'rgba(246,249,251,.97)', landUS: 'rgba(226,234,240,.98)', coast: 'rgba(19,32,42,.36)', pax: 'rgba(18,78,158,.9)', endorse: 'rgba(18,78,158,.55)', waico: 'rgba(196,30,86,.9)', both: 'rgba(104,60,170,.9)', ai: 'rgba(122,88,0,.75)', us: 'rgba(19,32,42,.9)', grat: ['#13202a', .1] },
  };
  const pal = () => P[document.getElementById('isx-root').getAttribute('data-pal')] || P.b;
  const memo = {};
  const hue = c => { const p = pal(); if (!p.light) return c; const k = c + p.sea; if (memo[k]) return memo[k]; const v = window.RD2.rgb(c); let [h, s, l] = hsl(v[0], v[1], v[2]);
    if (s < .2) return (memo[k] = `rgb(${p.ink})`); s = Math.max(s, .72); l = Math.min(l, .42); let o = rgb(h, s, l); while (cr(o, p.bg) < 4.6 && l > .12) { l -= .01; o = rgb(h, s, l); } return (memo[k] = `rgb(${o[0]},${o[1]},${o[2]})`); };
  const flow = f => { const p = pal(), mark = p.light ? `rgba(${p.ink},.92)` : 'rgba(255,255,255,.95)', t = 3600 + f.d * 2600, o = [];
    if (f.trunk) { o.push({ track: 1, color: [f.rgba(.95), f.rgba(.95)], stroke: .13 + .82 * f.k }); o.push({ color: [mark, mark], stroke: .15 + .84 * f.k, dl: .018, dg: f.near ? .23 : .48, ig: (f.i * .37) % 1, time: t }); }
    else o.push({ track: 1, color: [f.rgba(.8), f.rgba(.8)], stroke: .08 + .5 * f.k, dl: .46, dg: .04, ig: (f.i * .23) % 1, time: t * 1.6 });
    return o; };
  const go = () => { const p = pal(); return window.RD2({
    land: p.land, landUS: p.landUS, coast: p.coast, pax: p.pax, endorse: p.endorse, waico: p.waico, both: p.both, ai: p.ai,
    blocFill: p.light ? 0 : .07, subjectFill: p.light ? .5 : .4, subjectStroke: 1, usStroke: p.us, alt: .004, tex: p.light ? [0, 0, 0] : [.02, .02, .025], emissive: [p.sea, 1], atmo: p.light ? false : ['#c9a9a0', .05], grat: p.grat, spin: false,
    hue, flow, altK: .8,
    ring: r => Object.assign({}, r, { r: r.r * .5, period: 2600, color: /255,\s*255,\s*255|#fff/i.test(r.color) ? (p.light ? `rgb(${p.ink})` : r.color) : hue(r.color) }),
    point: pt => { if (p.light && /255,\s*255,\s*255|#fff/i.test(pt.color)) pt.color = /\.2\)/.test(pt.color) ? `rgba(${p.ink},.25)` : `rgb(${p.ink})`; },
    pov: window.__rdPov || (innerWidth < 761 ? { lat: 30, lng: -42, altitude: ISX.stepPov().altitude } : { lat: 30, lng: -38, altitude: 1.62 }),
  }); };
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', hue((ISX.steps[ISX.step] || {}).c || '#f1efea'));
    if (pal().light) document.querySelectorAll('#isx-leg6 i.bar, #isx-leg6 i').forEach(i => { const c = getComputedStyle(i).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && !i.dataset.rd) { i.dataset.rd = 1; i.style.background = hue(c); } }); };
  window.__rdGo = () => { const r = go(); sw(); return r; };
})();
