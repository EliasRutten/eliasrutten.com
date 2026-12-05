/* RD-1 · direction 1 · the story's globe on the map: the night picture at full strength, calm navy land, thin coasts, colour only on
   the step's subject; signatories keep a thin gold coast (no walls), WAICO an orange one. */
(function () {
  const go = () => window.RD1({
    land: 'rgba(52,92,160,.2)', landUS: 'rgba(70,120,200,.26)', coast: 'rgba(125,170,228,.42)', pax: 'rgba(160,205,255,.78)', endorse: 'rgba(160,205,255,.5)', waico: 'rgba(255,143,94,.9)', both: 'rgba(200,160,255,.9)', ai: 'rgba(255,210,122,.85)',
    blocFill: 0, subjectFill: .3, subjectStroke: .9, usStroke: 'rgba(255,220,154,.95)', alt: .006, tex: [1, 1, 1], emissive: ['#0a1626', .6], atmo: ['#3d8eff', .2], spin: false,
    arc: f => ({ track: { color: [f.rgba(.9), f.rgba(.9)], stroke: .14 + .7 * f.k },
      streams: [0, 1, 2].slice(0, f.k > .3 ? 3 : 1).map(i => ({ color: ['rgba(255,255,255,.95)', 'rgba(255,255,255,.95)'], stroke: .17 + .72 * f.k, dl: .03 + .03 * f.k, dg: .3, ig: i * .11, time: 4200 })) }),
    pov: window.__rdPov || (innerWidth < 761 ? { lat: 30, lng: -42, altitude: ISX.stepPov().altitude } : { lat: 26, lng: -40, altitude: 1.5 }),
  });
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#e4ecf3');
    document.querySelectorAll('#isx-leg6 i.bar').forEach(i => { const c = getComputedStyle(i).backgroundColor; if (/255, 95, 126/.test(c)) i.style.background = '#ff8f5e'; if (/63, 155, 255/.test(c)) i.style.background = '#a0cdff'; }); };
  window.__rdGo = () => { const r = go(); sw(); return r; };
})();
