/* RD-1 · direction 2 · the calm instrument: a matte, cartographic globe. No night picture, flat land, hairline coasts; blocs as coast lines
   (blue for Pax Silica, orange for WAICO: the pair red-green colour-blind eyes tell apart); the step's subject carries the only fill. */
(function () {
  const go = () => window.RD1({
    land: 'rgba(120,140,160,.13)', landUS: 'rgba(120,140,160,.2)', coast: 'rgba(150,170,190,.3)', pax: 'rgba(96,165,250,.85)', endorse: 'rgba(96,165,250,.5)', waico: 'rgba(255,143,94,.9)', both: 'rgba(200,160,255,.9)', ai: 'rgba(255,214,140,.62)',
    blocFill: .1, subjectFill: .34, subjectStroke: .95, usStroke: 'rgba(240,244,248,.8)', alt: .005, tex: [.05, .07, .1], emissive: ['#0b1118', 1], atmo: ['#5d7fa3', .09], grat: ['#8fa3b6', .05], spin: false,
    arc: f => ({ track: { color: [f.rgba(.5), f.rgba(.5)], stroke: .16 + 1.0 * f.k },
      streams: [0, 1, 2].slice(0, f.k > .3 ? 3 : 2).map(i => ({ color: [f.rgba(.95), 'rgba(255,255,255,.95)'], stroke: .22 + 1.05 * f.k, dl: .05, dg: .28, ig: i * .11, time: 5200 })) }),
    ring: r => Object.assign({}, r, { r: r.r * .55, period: 2400 }),
    pov: window.__rdPov || (innerWidth < 761 ? { lat: 30, lng: -42, altitude: ISX.stepPov().altitude } : { lat: 30, lng: -38, altitude: 1.62 }),
  });
  const sw = () => { const cmd = document.getElementById('isx-cmd'), rb = document.getElementById('isx-resbar'), lb = document.getElementById('isx-legbox'); if (cmd && rb && rb.parentNode !== cmd && innerWidth > 760 && ISX.view === 'map') { cmd.prepend(rb); cmd.append(lb); }
    document.documentElement.style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#e6ebf0'); document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#e6ebf0');
    document.querySelectorAll('#isx-leg6 i.bar').forEach(i => { const c = getComputedStyle(i).backgroundColor; if (/255, 95, 126/.test(c)) i.style.background = '#ff8f5e'; if (/63, 155, 255/.test(c)) i.style.background = '#60a5fa'; }); };
  window.__rdGo = () => { const r = go(); sw(); return r; };
})();
