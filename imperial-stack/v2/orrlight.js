/* The Imperial Stack v2 · orrlight.js (round OR-B1, 10 Dec 2026; design: imperial-stack-work prototypes/or-d1/REVIEW-OR-D1.md, direction B in 2D)
   The order's light, as one layer that can be swapped whole (OR-D2 may try a WebGL layer with the same three calls):
     X.orrLight(C, SG) → { frame(now), event(kind), destroy() }   or null where it cannot run (no canvas).
   C is the picture's context from orrery.js (svg, defs, Vw, list, st, wrap, stage), SG the stage from stage8.js.
   What it draws, under the picture (a 2D canvas, no blur, no backdrop-filter: PERF-1's lesson):
   · the United States as a sun: a warm glow, a faint flare and the ring plane lit round it;
   · China as a second light whose glow grows with its share (faint in 1995, a second centre by 2026);
   · every body shaded as a lit sphere from its own light (an SVG circle over it, the dark side at SHADE), the far half of each ring dimmer;
   · step 2: the 2008 double shockwave and the silicon curtain's sweep (event('wave'), event('sweep'));
   · step 3: dust drifting in the ring plane, moving a little with the pointer (DUST, PARALLAX below).
   Nothing here moves a body, a name or a figure; it only lights what orrery.js has placed. Reduced motion: the light stands still and
   no event plays; the shading stays (it is not motion). */
(function () {
  const X = window.ISX; if (!X) return;
  /* the strengths, one constant each, so that each can be halved. For a measurement on a real GPU each can be set for one browser without
     a build: localStorage 'isx-orl' = JSON, e.g. {"DUST":0,"PARALLAX":0,"MASK":0,"OFF":1} (OFF: no light layer at all, as live) */
  const OV = (() => { try { return JSON.parse(localStorage.getItem('isx-orl') || '{}') || {}; } catch (e) { return {}; } })(), K = (k, d) => (typeof OV[k] === 'number' ? OV[k] : d);
  const SHADE = K('SHADE', .75);      /* how dark the shadow side of a sphere goes (0 to 1) */
  const BLOOM = K('BLOOM', 1);        /* the suns' glow */
  const DUST = K('DUST', 1);          /* the dust in the ring plane: 1 as mocked, .5 half, 0 none */
  const PARALLAX = K('PARALLAX', 1);  /* the pointer's parallax on the dust and the light: 1 as mocked, .5 half, 0 none */
  const MASK = K('MASK', 1);
  const LRES = K('LRES', .5);         /* the light's canvas: pixels per CSS pixel (it is all soft gradients) */          /* the rings' far half dimmer (a mask on the rings) */
  const FLY = K('FLY', 1);            /* the camera's fly-in on each chapter (stage8.js reads it): 1 as mocked, .5 half, 0 none */
  X.orrLightK = { SHADE, BLOOM, DUST, PARALLAX, MASK, FLY };
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const num = (e, a) => (e ? +e.getAttribute(a) || 0 : 0);

  /* one loop for every light on the page (the page and its full screen), in the site's registry (v2/perf.js): paused when the tab is
     hidden or the order is not shown. It runs under reduced motion too (still: true), but then it only redraws when the picture moves */
  const layers = new Set(); let raf = 0;
  /* EN-6 (19 Dec 2026, the lag): the loop ran 60 times a second for as long as the tab was open: over the flat maps, over the drawn scenes of 1800–1971 and under
     “Compare the orders”, where nothing of the light moves, and its canvases lie there under the era's filter and blend, so each new picture made the browser
     filter the whole stage again (1971: 11 pictures a second in software, 51 without). Now the light is drawn when the picture moves (X.orrLightPoke, called at the
     end of every drawing of the stage); the dust drifts on a 10 Hz clock, and only where it is seen (today's era and the working view). */
  let tmo = 0;
  const flat = () => !!(X.orrFlat && X.orrFlat()), alive = () => { let b = 0; layers.forEach(L => { b = Math.max(b, L.busy ? L.busy() : 0); }); return b; };
  const tickAll = now => { raf = 0; layers.forEach(L => L.frame(now)); const b = layers.size && !document.hidden ? alive() : 0; if (b === 2) raf = requestAnimationFrame(tickAll); else if (b === 1) { clearTimeout(tmo); tmo = setTimeout(start, 100); } };
  const start = () => { tmo = 0; if (!raf && layers.size) raf = requestAnimationFrame(tickAll); }, stop = () => { cancelAnimationFrame(raf); raf = 0; clearTimeout(tmo); tmo = 0; };
  let tr1 = 0, tr2 = 0;
  X.orrLightPoke = () => { if (!document.hidden && want()) { clearTimeout(tmo); start(); clearTimeout(tr1); clearTimeout(tr2); tr1 = setTimeout(() => want() && start(), 620); tr2 = setTimeout(() => want() && start(), 1800); } };   /* and twice more after the last call: a light that was still fading in, or a camera that came to rest later, left its old suns behind */
  const PF = window.ISXP, want = () => layers.size > 0 && (X.view === 'profit' || !!document.querySelector('#isx-root .orr-fs .orr.stg'));
  if (PF && PF.loop) PF.loop({ name: 'orrery-light', want, start, stop, still: true });
  const sync = () => { if (PF && PF.sync) PF.sync(); else if (want() && !document.hidden) start(); else stop(); };
  if (X.on) X.on('view', sync);

  X.orrLight = function (C) {
    if (OV.OFF) return null;
    const { stage, svg, defs, Vw, wrap } = C, st = C.st;
    const cv = document.createElement('canvas'); if (!cv.getContext) return null;
    const g = cv.getContext('2d'); if (!g) return null;
    cv.className = 'orr-light'; cv.setAttribute('aria-hidden', 'true'); stage.insertBefore(cv, svg);
    const fx = document.createElement('canvas'); fx.className = 'orr-light fx'; fx.setAttribute('aria-hidden', 'true'); stage.insertBefore(fx, svg);
    const gf = fx.getContext('2d');
    const reduce = () => C.reduce();
    /* the shading of a lit sphere: one gradient per direction to its light (16 directions) */
    const made = [];
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, x1 = .5 + .5 * Math.cos(a), y1 = .5 + .5 * Math.sin(a);
      const lg = sv('linearGradient', { id: 'orl-sh' + C.gid + '-' + k, x1, y1, x2: 1 - x1, y2: 1 - y1 });
      [[0, '#fff8e6', .42], [.32, '#fff8e6', 0], [.58, '#02040a', 0], [1, '#02040a', SHADE]].forEach(([o, c, op]) => lg.append(sv('stop', { offset: o, 'stop-color': c, 'stop-opacity': op })));
      defs.append(lg); made.push(lg);
    }
    /* the rings: their far half (the top) dimmer than their near half; a mask on the group keeps every ring's own colour and its lit state.
       A phone's picture stands upright (one system above the other), so there the rings are left as they are */
    const gRings = svg.querySelector('.orr-rings'), rings = [...svg.querySelectorAll('.orr-rings ellipse.rg')];
    if (MASK && gRings && !(C.L && C.L.ph)) {
      const gid = 'orl-fg' + C.gid, mid = 'orl-fm' + C.gid;
      const lg = sv('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }); [[0, .32], [.45, .58], [.62, 1], [1, 1]].forEach(([o, op]) => lg.append(sv('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': op })));
      const mk = sv('mask', { id: mid, maskContentUnits: 'objectBoundingBox', x: '-5%', y: '-10%', width: '110%', height: '120%' }); mk.append(sv('rect', { x: -.05, y: -.1, width: 1.1, height: 1.2, fill: 'url(#' + gid + ')' }));
      defs.append(lg, mk); made.push(lg, mk); gRings.setAttribute('mask', 'url(#' + mid + ')');
    }
    /* a shade circle over every body; it never takes a press */
    C.list.forEach(q => { if (q.core || !q.c2) return; const s = sv('circle', { class: 'orl-sh', r: 3 }); s.setAttribute('aria-hidden', 'true'); q.c2.after(s); q.__sh = s; });
    const sunU = svg.querySelector('.orr-sun.u .co'), sunC = svg.querySelector('.orr-sun.c .co'), sunCg = svg.querySelector('.orr-sun.c');
    /* dust: drifting in the ring plane of each system (step 3) */
    const dust = []; let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const ND = Math.round(220 * DUST); for (let i = 0; i < ND; i++) dust.push({ t: .14 + Math.pow(rnd(), .8) * 1.06, a: rnd() * Math.PI * 2, w: .012 + rnd() * .02, s: .6 + rnd() * 1.1, sys: rnd() < .5 ? 0 : 1 });
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = e => { const r = stage.getBoundingClientRect(); par.tx = (e.clientX - r.left) / r.width * 2 - 1; par.ty = (e.clientY - r.top) / r.height * 2 - 1; };
    if (PARALLAX > 0) stage.addEventListener('pointermove', onMove, { passive: true });
    let wave = null, sweep = null, key = '', lastNow = 0, gone = false, size = '', fxN = 0, edgeR = 0;

    function geom() {
      const k = Vw.k, P = (x, y) => [Vw.x + x * k, Vw.y + y * k];
      const all = rings, vis = el => el && +(el.style.opacity === '' ? 1 : el.style.opacity) > .4 && el.style.display !== 'none';
      const main = all[12], pu = all[13], pc = all[14];
      const two = !vis(main) && vis(pu);
      const G = el => el ? { c: P(num(el, 'cx'), num(el, 'cy')), rx: num(el, 'rx') * k, ry: num(el, 'ry') * k } : null;
      return { k, P, U: P(num(sunU, 'cx'), num(sunU, 'cy')), rU: num(sunU, 'r') * k, Cn: P(num(sunC, 'cx'), num(sunC, 'cy')), rC: num(sunC, 'r') * k,
        oC: sunCg ? +(sunCg.style.opacity || getComputedStyle(sunCg).opacity || 1) : 0, A: G(two ? pu : main), B: two ? G(pc) : null };
    }
    function fit(c, w, h, dpr) { if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; } }
    const glow = (p, r0, R, c0, c1, a) => { const gg = g.createRadialGradient(p[0], p[1], r0 * .6, p[0], p[1], R); gg.addColorStop(0, `rgba(${c0},${.95 * a})`); gg.addColorStop(.18, `rgba(${c1},${.42 * a})`); gg.addColorStop(.5, `rgba(${c1},${.1 * a})`); gg.addColorStop(1, `rgba(${c1},0)`); g.fillStyle = gg; g.beginPath(); g.arc(p[0], p[1], R, 0, 7); g.fill(); };
    const plane = (p, G, R, stops) => { g.save(); g.translate(p[0], p[1]); g.scale(1, G.ry / G.rx || .4); const pg = g.createRadialGradient(0, 0, 0, 0, 0, R); stops.forEach(s => pg.addColorStop(s[0], s[1])); g.fillStyle = pg; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); };

    /* the light: drawn again only when the picture has moved */
    function drawLight(Gm, w, h) {
      g.clearRect(0, 0, w, h);
      const { U, rU, Cn, rC, oC, A, B } = Gm;
      if (A) plane(U, A, A.rx * 1.25, [[0, `rgba(255,214,140,${.16 * BLOOM})`], [.35, `rgba(255,190,110,${.07 * BLOOM})`], [1, 'rgba(255,170,90,0)']]);
      /* the sun's light spills past the rim to the corners, so the stage is lit and not a box (the review's one idea taken from C) */
      const sp = g.createRadialGradient(U[0], U[1], 0, U[0], U[1], Math.max(w, h) * .75); sp.addColorStop(0, `rgba(255,196,120,${.06 * BLOOM})`); sp.addColorStop(1, 'rgba(255,196,120,0)'); g.fillStyle = sp; g.fillRect(0, 0, w, h);
      glow(U, rU, rU * 8.5, '255,250,232', '255,196,104', BLOOM);
      const fl = g.createLinearGradient(U[0] - rU * 14, 0, U[0] + rU * 14, 0); fl.addColorStop(0, 'rgba(255,210,140,0)'); fl.addColorStop(.5, `rgba(255,226,170,${.3 * BLOOM})`); fl.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = fl; g.fillRect(U[0] - rU * 14, U[1] - 1.1, rU * 28, 2.2);
      const shC = Math.min(1, Math.pow(rC / Math.max(1, rU), 2));
      if (oC > .05) glow(Cn, rC, rC * (4 + 5 * shC), '236,255,253', '120,220,230', oC * (.35 + .65 * shC) * BLOOM);
      if (B && oC > .5) plane(Cn, B, B.rx * 1.2, [[0, `rgba(140,225,235,${(.12 * shC + .03) * BLOOM})`], [1, 'rgba(140,225,235,0)']]);
      /* EN-1b (13 Dec): where the picture ends short of its stage (a laptop's right gutter), the light fades into the page instead of stopping
         at a seam. With the camera moved in the sun's light reaches that edge (seen in the order's 1944 beat, and in the old prologue's close-up) */
      if (edgeR) { g.save(); g.globalCompositeOperation = 'destination-out'; const eg = g.createLinearGradient(w - edgeR, 0, w, 0); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = eg; g.fillRect(w - edgeR, 0, edgeR, h); g.restore(); }
    }
    /* the bodies: lit from their light, the far side a little dimmer, hidden behind the sun */
    function shade() {
      const Uv = [num(sunU, 'cx'), num(sunU, 'cy')], Cv = [num(sunC, 'cx'), num(sunC, 'cy')], rUv = num(sunU, 'r'), cnOn = sunCg && +(sunCg.style.opacity || 1) > .3;
      C.list.forEach(q => { const s = q.__sh; if (!s || !q.p) return; const m = q.g.dataset.m, on = m === 'norm' || m === 'bk' || m === 'grp';
        if (!on) { if (s.__on !== 0) { s.style.display = 'none'; s.__on = 0; } return; } if (s.__on !== 1) { s.style.display = ''; s.__on = 1; }
        const L = q.g.dataset.s === 'cn' && cnOn ? Cv : Uv, a = Math.atan2(L[1] - q.p[1], L[0] - q.p[0]), b = (Math.round(a / (Math.PI * 2) * 16) + 16) % 16;
        if (s.__b !== b) { s.setAttribute('fill', 'url(#orl-sh' + C.gid + '-' + b + ')'); s.__b = b; } const r = q.c.getAttribute('r'); if (s.__r !== r) { s.setAttribute('r', r); s.__r = r; }
        const cx = q.c.getAttribute('cx'), cy = q.c.getAttribute('cy'); if (s.__x !== cx || s.__y !== cy) { if (cx != null) s.setAttribute('cx', cx); if (cy != null) s.setAttribute('cy', cy); s.__x = cx; s.__y = cy; }
        const far = q.p[1] < L[1] - 1, behind = far && L === Uv && Math.hypot(q.p[0] - Uv[0], q.p[1] - Uv[1]) < rUv * 1.25, z = behind ? 'b' : far ? 'f' : 'n';
        if (q.g.dataset.orlz !== z) q.g.dataset.orlz = z; });
    }
    /* what moves on its own: the events, the dust (fx canvas, cleared when nothing runs) */
    let fxOn = false;
    function drawFx(Gm, w, h, now) {
      const rm = reduce(), dustOn = ND > 0 && !rm && !X.orrPaused && !flat();
      if (!dustOn && !wave && !sweep) { if (fxOn) { gf.clearRect(0, 0, w, h); fxOn = false; } return; }
      fxOn = true; gf.clearRect(0, 0, w, h);
      const { U, Cn, A, B, P } = Gm;
      if (dustOn) {
        const dt = Math.min(.05, (now - lastNow) / 1000 || 1 / 60); gf.save(); gf.translate(par.x * 14 * PARALLAX, par.y * 9 * PARALLAX);
        dust.forEach(d => { d.a += d.w * dt * 6; const G = d.sys && B ? B : A; if (!G) return; const c = d.sys && B ? Cn : U, x = c[0] + G.rx * d.t * Math.cos(d.a), y = c[1] + G.ry * d.t * Math.sin(d.a), near = Math.sin(d.a) > 0;
          gf.fillStyle = d.sys && B ? `rgba(170,235,240,${near ? .5 : .2})` : `rgba(255,226,170,${near ? .5 : .18})`; gf.fillRect(x, y, d.s, d.s); });
        gf.restore();
      }
      /* 2008: two rings out from the sun through the plane */
      if (wave && A) { [0, 260].forEach((lag, j) => { const t = (now - wave.t0 - lag) / 1500; if (t < 0 || t > 1) return; const e = 1 - Math.pow(1 - t, 2), R = A.rx * 1.35 * e;
          gf.save(); gf.translate(U[0], U[1]); gf.scale(1, A.ry / A.rx); gf.strokeStyle = j ? `rgba(255,214,150,${.5 * (1 - t)})` : `rgba(255,248,230,${.95 * (1 - t)})`; gf.lineWidth = (j ? 2 : 4.5) * (1 - t) + .6; gf.shadowColor = 'rgba(255,200,120,.9)'; gf.shadowBlur = 14; gf.beginPath(); gf.arc(0, 0, R, 0, 7); gf.stroke(); gf.restore(); });
        if (now - wave.t0 > 2000) wave = null; }
      /* Pax Silica: the silicon curtain drawn by a light front shedding sparks */
      const lane = svg.querySelector('.orr-view line.lane, .orr-view .orr-lane line, .orr-view line');
      if (sweep && lane) { const t = (now - sweep.t0) / 1300; if (t > 0 && t < 1.4) { const a = P(num(lane, 'x1'), num(lane, 'y1')), b = P(num(lane, 'x2'), num(lane, 'y2')), q = Math.min(1, t), e = q * q * (3 - 2 * q), fx0 = a[0] + (b[0] - a[0]) * e, fy0 = a[1] + (b[1] - a[1]) * e, fade = t > 1 ? 1 - (t - 1) / .4 : 1;
          const lgr = gf.createLinearGradient(a[0], a[1], fx0, fy0); lgr.addColorStop(0, 'rgba(120,230,240,0)'); lgr.addColorStop(.7, `rgba(150,240,245,${.35 * fade})`); lgr.addColorStop(1, `rgba(235,255,255,${.95 * fade})`);
          gf.strokeStyle = lgr; gf.lineWidth = 5; gf.shadowColor = 'rgba(120,235,240,1)'; gf.shadowBlur = 26; gf.beginPath(); gf.moveTo(a[0], a[1]); gf.lineTo(fx0, fy0); gf.stroke(); gf.shadowBlur = 0;
          const hg = gf.createRadialGradient(fx0, fy0, 0, fx0, fy0, 110); hg.addColorStop(0, `rgba(240,255,255,${fade})`); hg.addColorStop(.2, `rgba(140,235,240,${.45 * fade})`); hg.addColorStop(1, 'rgba(140,235,240,0)'); gf.fillStyle = hg; gf.beginPath(); gf.arc(fx0, fy0, 110, 0, 7); gf.fill();
          const vert = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
          for (let i = 0; i < 14; i++) { const sd2 = (i * 97.3) % 1, side = i % 2 ? 1 : -1, age = (t * 3 + sd2) % 1, d = 8 + age * 70; gf.fillStyle = `rgba(200,250,252,${(1 - age) * .8 * fade})`; gf.fillRect(fx0 + (vert ? side * d : -age * 22), fy0 + (vert ? -age * 22 : side * d), 2, 2); } }
        if (t > 1.5) sweep = null; }
    }

    function frame(now) {
      if (gone) return; if (!wrap.isConnected) { destroy(); return; }
      if (document.hidden || (X.view && X.view !== 'profit' && !C.full)) { lastNow = now; return; }
      if (now - (frame.vt || 0) > 500) { frame.vt = now; const cs = getComputedStyle(cv); frame.off = cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0; }   /* EN-5c-pick6 (part B): an era that hides the light (the 1800s' paper) no longer draws it every frame */
      if (frame.off) { lastNow = now; return; }
      if (X.root && X.root.classList.contains('en4-landing')) { lastNow = now; return; }   /* PERF-2: behind the entry screen nothing is drawn */
      const rm = reduce();
      /* the pointer's parallax (step 3): on the dust only, which is drawn on its own canvas. Moving the SVG's stars made the browser paint the
         whole picture again on every frame (in this sandbox 25 ms a frame became 100 ms), so the stars stay where they are */
      if (PARALLAX > 0 && !rm && !X.orrPaused) { par.x += (par.tx - par.x) * .3; par.y += (par.ty - par.y) * .3; }   /* EN-6: ten steps a second, not sixty */
      /* the light is soft (gradients only), so its canvas is drawn at half the CSS pixels and scaled up; the dust's at one pixel a CSS pixel.
         Both cost the same on every screen, whatever its pixel ratio (measured: the full-resolution light made a chapter change 70 % slower here) */
      const w = svg.clientWidth || C.W, h = svg.clientHeight || C.H, dpr = LRES, dpf = Math.min(1, devicePixelRatio || 1), sz = w + 'x' + h;
      if (sz !== size) { size = sz; fit(cv, w, h, dpr); fit(fx, w, h, dpf); key = ''; }
      const eR = (stage.clientWidth || w) - w > 8 ? 72 : 0; if (eR !== edgeR) { edgeR = eR; key = ''; }   /* the picture ends short of its stage (a laptop's right gutter): see drawLight */
      const Gm = geom();
      const k2 = [Vw.k, Vw.x, Vw.y, Gm.U, Gm.rU, Gm.Cn, Gm.rC, Gm.oC.toFixed(2), Gm.A && [Gm.A.rx, Gm.A.ry], Gm.B && [Gm.B.c, Gm.B.rx], st.yf].join('|');
      if (k2 !== key) { key = k2; g.setTransform(dpr, 0, 0, dpr, 0, 0); drawLight(Gm, w, h); shade(); }
      /* the dust drifts slowly: drawn 10 times a second (PERF-2), unless an event is running */
      const bt = Math.floor(performance.now() / 100); if (bt !== fxN || wave || sweep || !fxOn) { fxN = bt; gf.setTransform(dpf, 0, 0, dpf, 0, 0); drawFx(Gm, w, h, now); lastNow = now; }
    }
    function event(kind) { if (reduce() || X.orrMotion === false) return; const t0 = performance.now(); if (kind === 'wave') wave = { t0: t0 + 150 }; if (kind === 'sweep') sweep = { t0: t0 + 200 }; start(); }
    function destroy() { if (gone) return; gone = true; layers.delete(api); stage.removeEventListener('pointermove', onMove); cv.remove(); fx.remove(); made.forEach(e => e.remove()); if (gRings) gRings.removeAttribute('mask'); C.list.forEach(q => { if (q.__sh) { q.__sh.remove(); q.__sh = null; } if (q.g) delete q.g.dataset.orlz; }); }
    const busy = () => (wave || sweep ? 2 : ND > 0 && !reduce() && !X.orrPaused && !flat() && !(X.root && X.root.classList.contains('en4-landing')) ? 1 : 0);
    const api = { frame, event, destroy, busy, canvases: [cv, fx] }; layers.add(api); sync(); start();
    return api;
  };
})();
