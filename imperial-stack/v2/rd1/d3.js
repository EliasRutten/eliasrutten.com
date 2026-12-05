/* RD-1 · direction 3 · cinematic: the night picture brighter, the air taller, land as light only; long streaks of light along the flows. */
(function () {
  const go = () => window.RD1({
    land: 'rgba(60,110,200,.07)', landUS: 'rgba(80,140,230,.12)', coast: 'rgba(140,190,255,.26)', pax: 'rgba(175,215,255,.6)', endorse: 'rgba(175,215,255,.4)', waico: 'rgba(255,143,94,.75)', both: 'rgba(200,160,255,.8)', ai: 'rgba(255,214,140,.7)',
    blocFill: 0, subjectFill: .26, subjectStroke: 1, usStroke: 'rgba(255,255,255,.9)', alt: .005, tex: [1.5, 1.5, 1.6], emissive: ['#0b1d3a', .85], atmo: ['#4f9dff', .3], grat: ['#9fc4ff', .05], spin: false,
    arc: f => ({ track: { color: [f.rgba(.34), f.rgba(.85)], stroke: .1 + .6 * f.k },
      streams: [0, 1, 2].slice(0, f.k > .3 ? 3 : 2).map(i => ({ color: [f.rgba(.9), 'rgba(255,255,255,1)'], stroke: .13 + .64 * f.k, dl: .09 + .05 * f.k, dg: .42, ig: i * .17, time: 3800 })) }),
    pov: window.__rdPov || (innerWidth < 761 ? { lat: 30, lng: -42, altitude: ISX.stepPov().altitude } : { lat: 20, lng: -42, altitude: 1.62 }),
  });
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#eef3f8');
    document.querySelectorAll('#isx-leg6 i.bar').forEach(i => { const c = getComputedStyle(i).backgroundColor; if (/255, 95, 126/.test(c)) i.style.background = '#ff8f5e'; if (/63, 155, 255/.test(c)) i.style.background = '#afd7ff'; }); };
  window.__rdGo = () => { const r = go(); sw(); return r; };
})();
