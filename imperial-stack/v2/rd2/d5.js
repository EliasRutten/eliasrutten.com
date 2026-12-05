/* RD-2 · direction 5 · bridge: the globe is a viewscreen. The camera frames the whole disc inside the screen; a ring with ticks and a slow
   scan sit round it (no brackets: the bezel does that job); flows as in direction 3. */
(function () {
  const flow = f => { const t = 3000 + f.d * 2400, o = [];
    if (f.trunk) { o.push({ track: 1, color: [f.rgba(.22), f.rgba(.95)], stroke: .15 + .6 * f.k }); o.push({ color: [f.rgba(.85), 'rgba(255,255,255,1)'], stroke: .2 + .66 * f.k, dl: .06 + .04 * f.k, dg: f.near ? .27 : .44, ig: (f.i * .37) % 1, time: t }); }
    else { o.push({ track: 1, color: [f.rgba(.1), f.rgba(.66)], stroke: .07 + .3 * f.k, dl: .3, dg: .2, ig: (f.i * .23) % 1, time: t * 1.5 }); }
    return o; };
  const pov = () => { if (window.__rdPov) return window.__rdPov; const p = ISX.stepPov(); if (innerWidth < 761) return p; return { lat: p.lat, lng: p.lng, altitude: Math.min(1.9, Math.max(1.35, p.altitude * .9)) }; };
  const go = () => window.RD2({
    land: 'rgba(60,110,200,.1)', landUS: 'rgba(80,140,230,.16)', coast: 'rgba(140,190,255,.34)', pax: 'rgba(120,190,255,.78)', endorse: 'rgba(120,190,255,.45)', waico: 'rgba(255,95,126,.85)', both: 'rgba(200,160,255,.85)', ai: 'rgba(255,214,140,.7)',
    blocFill: 0, subjectFill: .28, subjectStroke: 1, usStroke: 'rgba(255,255,255,.9)', alt: .005, tex: [1.35, 1.35, 1.45], emissive: ['#0b1d3a', .8], atmo: ['#4f9dff', .22], grat: ['#7fd0ff', .18], spin: false,
    flow, pov, near: 1.15, altK: .72, after: () => { if (window.RDHUD) { window.RDHUD.opt = { brackets: false }; window.RDHUD.draw(); const r = document.querySelector('#isx-globe .rd-read'); if (r) { r.style.left = '26px'; r.style.top = '22px'; } } },
  });
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#eef3f8'); };
  window.__rdGo = () => { const r = go(); sw(); return r; }; window.__rdStep = sw; window.__rdPovFn = typeof pov === 'function' ? pov : null;
})();
