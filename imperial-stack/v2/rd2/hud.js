/* RD-2 · the frame round the globe (directions 3 and 5): a thin ring with ticks, a slow scan, four brackets and a small readout.
   One SVG over the globe's box, no pointer events, redrawn when the camera moves. The scan is a CSS rotation (compositor only) and stands
   still under reduced motion. Draft copy: the readout's words (“Circuit · step 01”); the coordinates are the camera's own. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  let svg = null, read = null, raf = 0;
  const fmt = (v, pos, neg) => Math.abs(v).toFixed(1).padStart(5, '0') + '° ' + (v >= 0 ? pos : neg);
  const draw = () => { const ISX = window.ISX, g = ISX && ISX.globe, host = document.getElementById('isx-globe'); if (!g || !host || !window.RD2) return;
    const d = window.RD2.disc(), opt = window.RDHUD.opt || {};
    if (!svg) { svg = el('svg', { class: 'rd-hud', 'aria-hidden': 'true' }); host.appendChild(svg); read = document.createElement('div'); read.className = 'rd-read'; read.setAttribute('aria-hidden', 'true'); host.appendChild(read);
      try { g.controls().addEventListener('change', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }); } catch (e) {} }
    svg.setAttribute('viewBox', `0 0 ${d.w} ${d.h}`); svg.setAttribute('width', d.w); svg.setAttribute('height', d.h);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const R1 = d.r * 1.035, R2 = d.r * 1.05, R3 = d.r * 1.062, cx = d.x, cy = d.y;
    svg.appendChild(el('circle', { cx, cy, r: R1, class: 'rg' }));
    let p = ''; for (let a = 0; a < 360; a += 5) { const t = a * Math.PI / 180, long = a % 30 === 0, r0 = R1, r1 = long ? R3 : R2; p += `M${(cx + r0 * Math.cos(t)).toFixed(1)} ${(cy + r0 * Math.sin(t)).toFixed(1)}L${(cx + r1 * Math.cos(t)).toFixed(1)} ${(cy + r1 * Math.sin(t)).toFixed(1)}`; }
    svg.appendChild(el('path', { d: p, class: 'tk' }));
    /* the scan: a lit quarter of the ring that turns slowly */
    const s = el('g', { class: 'sc', style: `transform-origin:${cx}px ${cy}px` }); const a0 = -Math.PI / 2, a1 = a0 + Math.PI / 3.2, Rs = d.r * 1.035;
    s.appendChild(el('path', { d: `M${cx + Rs * Math.cos(a0)} ${cy + Rs * Math.sin(a0)}A${Rs} ${Rs} 0 0 1 ${cx + Rs * Math.cos(a1)} ${cy + Rs * Math.sin(a1)}`, class: 'sa' })); svg.appendChild(s);
    /* brackets: the corners of the square round the ring, kept inside the box */
    if (opt.brackets !== false) { const m = 14, mt = opt.top || 14, mb = opt.bottom || 14, L = 26, x0 = Math.max(m, cx - d.r * 1.12), x1 = Math.min(d.w - m, cx + d.r * 1.12), y0 = Math.max(mt, cy - d.r * 1.12), y1 = Math.min(d.h - mb, cy + d.r * 1.12);
      let b = ''; [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, sx, sy]) => { b += `M${x} ${y + sy * L}V${y + sy * 8}Q${x} ${y} ${x + sx * 8} ${y}H${x + sx * L}`; });
      svg.appendChild(el('path', { d: b, class: 'bk' }));
      read.style.left = Math.round(x0 + 14) + 'px'; read.style.top = Math.round(y0 + 12) + 'px'; }
    const st = ISX.steps[ISX.step] || {}, pv = g.pointOfView();
    read.innerHTML = `<b>${ISX.view === 'map' ? 'Circuit · step ' + (st.n || '00') : ''}</b><span>${fmt(pv.lat, 'N', 'S')} · ${fmt(((pv.lng + 540) % 360) - 180, 'E', 'W')}</span>`;
  };
  window.RDHUD = { draw, opt: {} };
})();
