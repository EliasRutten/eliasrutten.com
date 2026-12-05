/* RD-2 · direction 6 · strategy table: a political map. Blocs are filled (blue for Pax Silica and partners, pink for WAICO), borders are
   crisp, the night picture is a faint texture; flows as solid routes with one moving mark each, bundled by corridor. */
(function () {
  const flow = f => { const t = 3400 + f.d * 2400, o = [];
    if (f.trunk) { o.push({ track: 1, color: [f.rgba(.6), f.rgba(.98)], stroke: .16 + .7 * f.k }); o.push({ color: ['rgba(255,255,255,.98)', 'rgba(255,255,255,.98)'], stroke: .19 + .72 * f.k, dl: .03, dg: f.near ? .22 : .47, ig: (f.i * .37) % 1, time: t }); }
    else o.push({ track: 1, color: [f.rgba(.3), f.rgba(.8)], stroke: .09 + .4 * f.k, dl: .36, dg: .14, ig: (f.i * .23) % 1, time: t * 1.5 });
    return o; };
  const pov = () => { if (window.__rdPov) return window.__rdPov; const p = ISX.stepPov(); if (innerWidth < 761) return p; return { lat: p.lat - 3, lng: p.lng, altitude: Math.min(1.8, Math.max(1.25, p.altitude * .8)) }; };
  const go = () => window.RD2({
    land: 'rgba(120,140,165,.2)', landUS: 'rgba(235,240,246,.3)', coast: 'rgba(190,205,222,.5)', pax: 'rgba(120,180,255,.95)', endorse: 'rgba(120,180,255,.6)', waico: 'rgba(255,110,140,.95)', both: 'rgba(200,160,255,.95)', ai: 'rgba(255,214,140,.85)',
    blocFill: .24, subjectFill: .5, subjectStroke: 1, usStroke: 'rgba(255,255,255,.95)', alt: .006, tex: [.42, .46, .56], emissive: ['#0a1422', .9], atmo: ['#5a8fd0', .12], grat: ['#9fb6cf', .1], spin: false,
    flow, pov, near: 1.15, altK: .78,
  });
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#eef3f8'); };
  window.__rdGo = () => { const r = go(); sw(); return r; }; window.__rdStep = sw; window.__rdPovFn = typeof pov === 'function' ? pov : null;
})();
