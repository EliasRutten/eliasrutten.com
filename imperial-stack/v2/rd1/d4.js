/* RD-1 · direction 4 · editorial: a map, not a planet. Flat grey land on a near-black sea, hairline coasts, almost no glow;
   one colour for the step's subject and its flows; blocs as muted coast lines. */
(function () {
  const go = () => window.RD1({
    land: 'rgba(200,205,215,.1)', landUS: 'rgba(200,205,215,.17)', coast: 'rgba(205,210,220,.24)', pax: 'rgba(120,175,250,.7)', endorse: 'rgba(120,175,250,.45)', waico: 'rgba(240,140,95,.75)', both: 'rgba(190,160,240,.8)', ai: 'rgba(232,206,150,.6)',
    blocFill: .07, subjectFill: .4, subjectStroke: 1, usStroke: 'rgba(241,239,234,.9)', alt: .004, tex: [.02, .025, .03], emissive: ['#0d1014', 1], atmo: ['#9aa7b5', .05], grat: ['#c8ccd2', .04], spin: false,
    arc: f => ({ track: { color: [f.rgba(.95), f.rgba(.95)], stroke: .12 + .85 * f.k },
      streams: [0, 1].slice(0, f.k > .3 ? 2 : 1).map(i => ({ color: ['rgba(255,255,255,.95)', 'rgba(255,255,255,.95)'], stroke: .14 + .87 * f.k, dl: .018, dg: .36, ig: i * .19, time: 5600 })) }),
    ring: r => Object.assign({}, r, { r: r.r * .5, period: 2600 }),
    pov: window.__rdPov || (innerWidth < 761 ? { lat: 30, lng: -42, altitude: ISX.stepPov().altitude } : { lat: 30, lng: -38, altitude: 1.62 }),
  });
  const sw = () => { document.getElementById('isx-root').style.setProperty('--rd-step', (ISX.steps[ISX.step] || {}).c || '#f1efea');
    document.querySelectorAll('#isx-leg6 i.bar').forEach(i => { const c = getComputedStyle(i).backgroundColor; if (/255, 95, 126/.test(c)) i.style.background = '#f08c5f'; if (/63, 155, 255/.test(c)) i.style.background = '#78affa'; }); };
  window.__rdGo = () => { const r = go(); sw(); return r; };
})();
