/* RD-2 · direction 1 · the story's globe on the map, second pass: the night picture at full strength, calm navy land, thin coasts, colour
   only on the step's subject; flows bundled by corridor; WAICO pink again; no boxed tags. */
(function () {
  const flow = f => { const t = 3200 + f.d * 2400, o = [];
    if (f.trunk) { o.push({ track: 1, color: [f.rgba(.5), f.rgba(.92)], stroke: .14 + .68 * f.k }); o.push({ color: ['rgba(255,255,255,.95)', 'rgba(255,255,255,.95)'], stroke: .17 + .7 * f.k, dl: .03 + .03 * f.k, dg: f.near ? .25 : .45, ig: (f.i * .37) % 1, time: t }); }
    else o.push({ track: 1, color: [f.rgba(.2), f.rgba(.7)], stroke: .08 + .34 * f.k, dl: .32, dg: .18, ig: (f.i * .23) % 1, time: t * 1.5 });
    return o; };
  const pov = () => { if (window.__rdPov) return window.__rdPov; const p = ISX.stepPov(); if (innerWidth < 761) return { lat: p.lat, lng: p.lng, altitude: p.altitude };
    return { lat: p.lat - 4, lng: p.lng, altitude: Math.min(1.7, Math.max(1.15, p.altitude * .74)) }; };
  const go = () => window.RD2({
    land: 'rgba(52,92,160,.2)', landUS: 'rgba(70,120,200,.26)', coast: 'rgba(125,170,228,.42)', pax: 'rgba(125,185,255,.8)', endorse: 'rgba(125,185,255,.5)', waico: 'rgba(255,95,126,.9)', both: 'rgba(200,160,255,.9)', ai: 'rgba(255,210,122,.85)',
    blocFill: 0, subjectFill: .3, subjectStroke: .9, usStroke: 'rgba(255,220,154,.95)', alt: .006, tex: [1, 1, 1], emissive: ['#0a1626', .6], atmo: ['#3d8eff', .2], spin: false,
    flow, pov, altK: .8,
  });
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#e4ecf3'); };
  window.__rdGo = () => { const r = go(); sw(); return r; }; window.__rdStep = sw; window.__rdPovFn = typeof pov === 'function' ? pov : null;
})();
