/* RD-2 · direction 3 · cinematic, second pass: the night picture bright, a lit grid, a rim of air; flows bundled by corridor (one bright
   trunk with fine moving strands), altitude by rank, about a third of live's moving objects at world view. A ring with ticks, a slow scan
   and four brackets are drawn round the globe (rd2/hud.js). */
(function () {
  const flow = f => { const t = 3000 + f.d * 2400, o = [];
    if (f.trunk) {
      o.push({ track: 1, color: [f.rgba(.2), f.rgba(.95)], stroke: .15 + .6 * f.k });
      o.push({ color: [f.rgba(.85), 'rgba(255,255,255,1)'], stroke: .2 + .66 * f.k, dl: .06 + .04 * f.k, dg: f.near ? .27 : .44, ig: (f.i * .37) % 1, time: t });
    } else {
      o.push({ track: 1, color: [f.rgba(.1), f.rgba(.66)], stroke: .07 + .3 * f.k, dl: .3, dg: .2, ig: (f.i * .23) % 1, time: t * 1.5 });
      if (f.near && f.cap >= 1) o.push({ color: [f.rgba(.7), 'rgba(255,255,255,.95)'], stroke: .12 + .34 * f.k, dl: .04, dg: .46, ig: (f.i * .41) % 1, time: t });
    }
    return o; };
  const pov = () => { if (window.__rdPov) return window.__rdPov; const p = ISX.stepPov(); if (innerWidth < 761) return { lat: p.lat, lng: p.lng, altitude: p.altitude };
    return { lat: p.lat - 6, lng: p.lng, altitude: Math.min(1.75, Math.max(1.2, p.altitude * .82)) }; };
  const go = () => window.RD2({
    land: 'rgba(60,110,200,.08)', landUS: 'rgba(80,140,230,.13)', coast: 'rgba(140,190,255,.3)', pax: 'rgba(120,190,255,.75)', endorse: 'rgba(120,190,255,.45)', waico: 'rgba(255,95,126,.85)', both: 'rgba(200,160,255,.85)', ai: 'rgba(255,214,140,.7)',
    blocFill: 0, subjectFill: .26, subjectStroke: 1, usStroke: 'rgba(255,255,255,.9)', alt: .005, tex: [1.5, 1.5, 1.6], emissive: ['#0b1d3a', .85], atmo: ['#4f9dff', .26], grat: ['#7fd0ff', .16], spin: false,
    flow, pov, near: 1.15, altK: .72, after: () => { if (window.RDHUD) { window.RDHUD.opt = { top: 78, bottom: 112 }; window.RDHUD.draw(); } },
  });
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#eef3f8'); };
  window.__rdGo = () => { const r = go(); sw(); return r; }; window.__rdStep = sw; window.__rdPovFn = typeof pov === 'function' ? pov : null;
})();
