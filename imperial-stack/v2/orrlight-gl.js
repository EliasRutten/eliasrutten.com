/* The Imperial Stack v2 · orrlight-gl.js (round OR-D2, 11 Dec 2026)
   The order's light drawn by the graphics card: the layer of v2/orrlight.js (OR-B1) with the same calls, the same look and the same
   strengths (localStorage 'isx-orl'), so that the light's drawing leaves the processor.
     X.orrLightGL(C, SG) → { frame(now), event(kind), destroy(), poke(), canvases, kind }, or the 2D layer, or null ({"OFF":1}).
   stage8.js takes it on the picture's first drawing in place of X.orrLight and pokes it on every drawing after that (one line).
   The 2D layer (v2/orrlight.js, unchanged) is used instead where WebGL is missing or would run in software (failIfMajorPerformanceCaveat:
   a graphics card the browser refuses), where the stage is tiny (under MINPX), where 'isx-orl' says {"GL":0}, and, without a reload, when
   the context is lost later. {"GL":2} forces WebGL even in software (only for a test on a machine without a graphics card).
   One canvas (pixel ratio at most 1.5), no antialiasing, premultiplied alpha, four small programs:
     LIGHT  the suns, the flare, the ring planes: one quad into a texture at half the CSS pixels (LRES, as the 2D canvas), only when the picture moved;
     BLIT   that texture onto the canvas (the first draw of a frame, so no clear);
     DUST   the dust as gl.POINTS, written once, turned in the vertex shader by a time uniform (the 2D layer's seed, so the same grains);
     FX     the 2008 shockwave and the silicon curtain's sweep, one quad cut to the event's box (scissor), only while one runs.
   It draws only when something moves. With no event and the dust still (reduced motion, Pause motion, DUST 0), or the tab hidden, the stage
   off screen or another view shown, it draws nothing and holds no loop: the picture's own drawing pokes it (a microtask). While the dust
   drifts it draws 20 times a second, as the 2D layer. The shading of the bodies stays SVG, as in the 2D layer (the same code).
   A canvas whose picture is rebuilt (a resize, the full screen) goes to a pool with its context and programs for the next picture. */
(function () {
  const X = window.ISX; if (!X) return;
  const OV = (() => { try { return JSON.parse(localStorage.getItem('isx-orl') || '{}') || {}; } catch (e) { return {}; } })(), K = (k, d) => (typeof OV[k] === 'number' ? OV[k] : d);
  const SHADE = K('SHADE', .75), BLOOM = K('BLOOM', 1), DUST = K('DUST', 1), PARALLAX = K('PARALLAX', 1), MASK = K('MASK', 1), LRES = K('LRES', .5);
  const GL = K('GL', 1);                     /* 1: WebGL where the graphics card does it; 0: always the 2D layer; 2: WebGL even in software (tests) */
  const DPR = 1.5, MINPX = 320 * 200;        /* the canvas's pixel ratio at most; under this many CSS pixels of stage, the 2D layer */
  const ND = Math.max(0, Math.round(220 * DUST));
  const NS = 'http://www.w3.org/2000/svg', LANE = '.orr-view line.lane, .orr-view .orr-lane line, .orr-view line';
  const sv = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const num = (e, a) => (e ? +e.getAttribute(a) || 0 : 0);
  /* counts for a test or a look in the console (no timing): renders, draw calls, light passes, the loop, contexts made */
  const stat = X.orrLightGLStat = { kind: '', layers: 0, contexts: 0, renders: 0, draws: 0, lights: 0, loop: false, uniforms: 0, points: ND };

  /* ---------- shaders (GLSL ES 1.00, WebGL 1) ---------- */
  const FP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const OVER = 'vec4 over(vec4 d, vec3 c, float a) { a = clamp(a, 0., 1.); return vec4(c * a, a) + d * (1. - a); }\n';
  const VQ = 'attribute vec2 aQ; varying vec2 vUV; void main() { vUV = aQ * .5 + .5; gl_Position = vec4(aQ, 0., 1.); }';
  /* the light: the numbers are the 2D layer's (drawLight in orrlight.js), stop for stop, mixed unpremultiplied as a canvas gradient */
  const FL = FP + OVER + `
uniform vec2 uRes, uCss; uniform vec4 uU, uC, uCg, uA, uB;
vec4 glow(vec4 o, vec2 p, vec2 c, float r0, float R, vec3 c0, vec3 c1, float a) {
  float d = length(p - c); if (d >= R || a <= 0.) return o;
  float t = clamp((d - r0) / max(R - r0, .001), 0., 1.), a0 = min(.95 * a, 1.), a1 = min(.42 * a, 1.), a2 = min(.1 * a, 1.);
  if (t < .18) return over(o, mix(c0, c1, t / .18), mix(a0, a1, t / .18));
  if (t < .5) return over(o, c1, mix(a1, a2, (t - .18) / .32));
  return over(o, c1, a2 * (1. - (t - .5) / .5));
}
void main() {
  vec2 fc = gl_FragCoord.xy, p = vec2(fc.x, uRes.y - fc.y) * uCss / uRes; float B = uU.w; vec4 o = vec4(0.);
  if (uA.z > 0.) { vec2 d = p - uU.xy; float t = length(vec2(d.x, d.y / uA.y)) / uA.x;
    if (t < 1.) { if (t < .35) o = over(o, mix(vec3(255., 214., 140.), vec3(255., 190., 110.), t / .35) / 255., mix(min(.16 * B, 1.), min(.07 * B, 1.), t / .35));
      else o = over(o, mix(vec3(255., 190., 110.), vec3(255., 170., 90.), (t - .35) / .65) / 255., min(.07 * B, 1.) * (1. - (t - .35) / .65)); } }
  o = over(o, vec3(255., 196., 120.) / 255., min(.06 * B, 1.) * (1. - min(1., length(p - uU.xy) / (max(uCss.x, uCss.y) * .75))));
  o = glow(o, p, uU.xy, uU.z * .6, uU.z * 8.5, vec3(255., 250., 232.) / 255., vec3(255., 196., 104.) / 255., B);
  float fw = uU.z * 14.;
  if (fw > 0. && abs(p.x - uU.x) < fw) { float u = (p.x - uU.x + fw) / (2. * fw), k = uRes.y / uCss.y, h = .5 / k;
    float cv = clamp((min(p.y + h, uU.y + 1.1) - max(p.y - h, uU.y - 1.1)) * k, 0., 1.), q = u < .5 ? u / .5 : (1. - u) / .5;
    o = over(o, mix(vec3(255., 210., 140.), vec3(255., 226., 170.), q) / 255., min(.3 * B, 1.) * q * cv); }
  o = glow(o, p, uC.xy, uC.z * .6, uCg.x, vec3(236., 255., 253.) / 255., vec3(120., 220., 230.) / 255., uC.w);
  if (uB.z > 0.) { vec2 d = p - uC.xy; float t = length(vec2(d.x, d.y / uB.y)) / uB.x; if (t < 1.) o = over(o, vec3(140., 225., 235.) / 255., min(uB.w, 1.) * (1. - t)); }
  float n = fract(52.9829189 * fract(dot(fc, vec2(.06711056, .00583715)))) - .5;
  o.rgb = min(clamp(o.rgb + n / 255., 0., 1.), vec3(o.a));
  gl_FragColor = o;
}`;
  const FB = FP + 'uniform sampler2D uTex; varying vec2 vUV; void main() { gl_FragColor = texture2D(uTex, vUV); }';
  /* the dust: aD = (radius as a share of the ring, angle, speed, size; the size negative for a grain of China's system) */
  const VD = `attribute vec4 aD; uniform float uT, uDpr; uniform vec2 uCss, uPar; uniform vec4 uUA, uCB; varying vec4 vC; varying float vS;
void main() {
  bool cn = aD.w < 0. && uCB.z > 0.; vec4 G = cn ? uCB : uUA; float s = abs(aD.w), a = aD.y + aD.z * 6. * uT;
  if (G.z <= 0.) { gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 1.; vC = vec4(0.); vS = 0.; return; }
  vec2 q = G.xy + vec2(G.z * aD.x * cos(a), G.w * aD.x * sin(a)) + uPar + s * .5;
  bool near = sin(a) > 0.;
  vC = cn ? vec4(170. / 255., 235. / 255., 240. / 255., near ? .5 : .2) : vec4(1., 226. / 255., 170. / 255., near ? .5 : .18);
  vS = s * uDpr; gl_PointSize = ceil(vS) + 2.;
  gl_Position = vec4(q.x / uCss.x * 2. - 1., 1. - q.y / uCss.y * 2., 0., 1.);
}`;
  const FD = FP + `varying vec4 vC; varying float vS;
float cov(float q, float h) { return clamp(min(q + .5, h) - max(q - .5, -h), 0., 1.); }
void main() { vec2 q = (gl_PointCoord - .5) * (ceil(vS) + 2.); float a = vC.a * cov(q.x, vS * .5) * cov(q.y, vS * .5); gl_FragColor = vec4(vC.rgb * a, a); }`;
  /* the events: the canvas's shadowBlur as a Gaussian (sigma = blur / 2) of the stroke, then the stroke, as the 2D layer draws them */
  const FX = FP + OVER + `
uniform vec2 uRes, uCss, uSg; uniform vec4 uW, uR0, uR1, uS0, uS1;
float erf1(float x) { float a = abs(x), t = 1. / (1. + .47047 * a); return sign(x) * (1. - t * (.3480242 + t * (-.0958798 + t * .7478556)) * exp(-a * a)); }
float band(float x, float h, float s) { float k = .70710678 / s; return .5 * (erf1((x + h) * k) - erf1((x - h) * k)); }
float cov(float q, float h) { return clamp(min(q + .5, h) - max(q - .5, -h), 0., 1.); }
vec4 ring(vec4 o, vec2 p, vec4 R, vec3 c, float k) {
  if (R.w <= 0.) return o;
  float s = uW.w / uW.z; vec2 d = p - uW.xy, l = vec2(d.x, d.y / s); float rl = length(l);
  float gm = max(length(vec2(l.x, l.y / s)) / max(rl, .001), .001), x = (rl - R.x) / gm, h = .5 * R.y / gm;
  o = over(o, vec3(255., 200., 120.) / 255., .9 * R.z * band(x, h, uSg.x));
  return over(o, c, R.z * cov(x * k, h * k));
}
void main() {
  vec2 fc = gl_FragCoord.xy, kk = uRes / uCss, p = vec2(fc.x, uRes.y - fc.y) / kk; float k = kk.x; vec4 o = vec4(0.);
  o = ring(o, p, uR0, vec3(255., 248., 230.) / 255., k);
  o = ring(o, p, uR1, vec3(255., 214., 150.) / 255., k);
  if (uS1.w > 0.) {
    vec2 a = uS0.xy, f = uS0.zw, ab = f - a; float L = length(ab), fade = uS1.x;
    if (L > .01) { vec2 dr = ab / L; float al = dot(p - a, dr), x = dot(p - a, vec2(-dr.y, dr.x)), u = clamp(al / L, 0., 1.); vec3 gc; float ga;
      if (u < .7) { gc = mix(vec3(120., 230., 240.), vec3(150., 240., 245.), u / .7); ga = .35 * fade * u / .7; }
      else { gc = mix(vec3(150., 240., 245.), vec3(235., 255., 255.), (u - .7) / .3); ga = mix(.35, .95, (u - .7) / .3) * fade; }
      o = over(o, vec3(120., 235., 240.) / 255., ga * band(x, 2.5, uSg.y) * band(al - L * .5, L * .5, uSg.y));
      o = over(o, gc / 255., ga * cov(x * k, 2.5 * k) * cov((al - L * .5) * k, L * .5 * k)); }
    float dh = length(p - f);
    if (dh < 116.) { float t = dh / 110.;
      if (t < 1.) { if (t < .2) o = over(o, mix(vec3(240., 255., 255.), vec3(140., 235., 240.), t / .2) / 255., mix(fade, .45 * fade, t / .2));
        else o = over(o, vec3(140., 235., 240.) / 255., .45 * fade * (1. - (t - .2) / .8)); }
      for (int i = 0; i < 14; i++) { float fi = float(i), side = mod(fi, 2.) > .5 ? 1. : -1., ag = fract(uS1.y * 3. + fract(fi * 97.3)), dd = 8. + ag * 70.;
        vec2 q = f + (uS1.z > .5 ? vec2(side * dd, -ag * 22.) : vec2(-ag * 22., side * dd)) + 1.;
        float c = cov((p.x - q.x) * k, k) * cov((p.y - q.y) * k, k); if (c > 0.) o = over(o, vec3(200., 250., 252.) / 255., (1. - ag) * .8 * fade * c); } }
  }
  gl_FragColor = o;
}`;

  /* ---------- a canvas with its context and programs (made once, then pooled) ---------- */
  const pool = [];
  function compile(gl, vs, fs, attr, names) {
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
    const v = mk(gl.VERTEX_SHADER, vs), f = mk(gl.FRAGMENT_SHADER, fs), p = gl.createProgram();
    gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, attr); gl.linkProgram(p); gl.deleteShader(v); gl.deleteShader(f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.deleteProgram(p); return null; }
    const u = {}; names.forEach(n => { u[n] = gl.getUniformLocation(p, n); }); return { p, u, n: gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) };
  }
  function makeRes() {
    const cv = document.createElement('canvas'); let gl = null;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: GL !== 2 }); } catch (e) { gl = null; }
    if (!gl) return null;
    const pr = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE); if (!pr || pr[1] < 5) return null;
    const L = compile(gl, VQ, FL, 'aQ', ['uRes', 'uCss', 'uU', 'uC', 'uCg', 'uA', 'uB']), B = compile(gl, VQ, FB, 'aQ', ['uTex']),
      D = compile(gl, VD, FD, 'aD', ['uT', 'uDpr', 'uCss', 'uPar', 'uUA', 'uCB']), F = compile(gl, VQ, FX, 'aQ', ['uRes', 'uCss', 'uSg', 'uW', 'uR0', 'uR1', 'uS0', 'uS1']);
    if (!L || !B || !D || !F) return null;
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    /* the dust, from the 2D layer's seed and in its order of draws, so the grains lie where they lie in 2D */
    const arr = new Float32Array(Math.max(1, ND) * 4); let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < ND; i++) { const t = .14 + Math.pow(rnd(), .8) * 1.06, a = rnd() * Math.PI * 2, w = .012 + rnd() * .02, s = .6 + rnd() * 1.1, sys = rnd() < .5 ? 0 : 1; arr.set([t, a, w, sys ? -s : s], i * 4); }
    const db = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enableVertexAttribArray(0); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const R = { cv, gl, L, B, D, F, q, db, tex, fb, tw: 1, th: 1, owner: null, lost: false };
    cv.addEventListener('webglcontextlost', () => { R.lost = true; const i = pool.indexOf(R); if (i >= 0) pool.splice(i, 1); if (R.owner) R.owner.lost(); }, false);
    stat.contexts++; stat.uniforms = L.n + B.n + D.n + F.n;
    return R;
  }
  const takeRes = () => { while (pool.length) { const r = pool.pop(); if (!r.lost && !r.gl.isContextLost()) return r; } return makeRes(); };

  /* ---------- one loop for every GL light, only while one of them has something moving (site registry, v2/perf.js) ---------- */
  const layers = new Set(); let raf = 0;
  const want = () => { for (const L of layers) if (L.need()) return true; return false; };
  const tick = now => { raf = 0; layers.forEach(L => L.tick(now)); if (!document.hidden && want()) raf = requestAnimationFrame(tick); stat.loop = !!raf; };
  const start = () => { if (!raf && !document.hidden && want()) { raf = requestAnimationFrame(tick); stat.loop = true; } };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; stat.loop = false; layers.forEach(L => L.settle()); };
  const PF = window.ISXP;
  if (PF && PF.loop) PF.loop({ name: 'orrery-light-gl', want, start, stop }); else document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (X.on) X.on('view', start);

  /* ---------- the layer ---------- */
  function make(C, onLost) {
    const { stage, svg, defs, Vw, wrap } = C, st = C.st;
    const R = takeRes(); if (!R) return null;
    const gl = R.gl, cv = R.cv, reduce = () => C.reduce();
    cv.className = 'orr-light gl'; cv.setAttribute('aria-hidden', 'true'); cv.style.transform = ''; cv.style.transformOrigin = ''; stage.insertBefore(cv, svg);
    /* the SVG half, as the 2D layer: the shading of a lit sphere (16 directions), the rings' far half dimmer, a shade circle over every body */
    const made = [];
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, x1 = .5 + .5 * Math.cos(a), y1 = .5 + .5 * Math.sin(a);
      const lg = sv('linearGradient', { id: 'orl-sh' + C.gid + '-' + k, x1, y1, x2: 1 - x1, y2: 1 - y1 });
      [[0, '#fff8e6', .42], [.32, '#fff8e6', 0], [.58, '#02040a', 0], [1, '#02040a', SHADE]].forEach(([o, c, op]) => lg.append(sv('stop', { offset: o, 'stop-color': c, 'stop-opacity': op })));
      defs.append(lg); made.push(lg);
    }
    const gRings = svg.querySelector('.orr-rings'), rings = [...svg.querySelectorAll('.orr-rings ellipse.rg')];
    if (MASK && gRings && !(C.L && C.L.ph)) {
      const gid = 'orl-fg' + C.gid, mid = 'orl-fm' + C.gid;
      const lg = sv('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }); [[0, .32], [.45, .58], [.62, 1], [1, 1]].forEach(([o, op]) => lg.append(sv('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': op })));
      const mk = sv('mask', { id: mid, maskContentUnits: 'objectBoundingBox', x: '-5%', y: '-10%', width: '110%', height: '120%' }); mk.append(sv('rect', { x: -.05, y: -.1, width: 1.1, height: 1.2, fill: 'url(#' + gid + ')' }));
      defs.append(lg, mk); made.push(lg, mk); gRings.setAttribute('mask', 'url(#' + mid + ')');
    }
    C.list.forEach(q => { if (q.core || !q.c2) return; const s = sv('circle', { class: 'orl-sh', r: 3 }); s.setAttribute('aria-hidden', 'true'); q.c2.after(s); q.__sh = s; });
    const sunU = svg.querySelector('.orr-sun.u .co'), sunC = svg.querySelector('.orr-sun.c .co'), sunCg = svg.querySelector('.orr-sun.c');
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = e => { const r = stage.getBoundingClientRect(); par.tx = (e.clientX - r.left) / r.width * 2 - 1; par.ty = (e.clientY - r.top) / r.height * 2 - 1; };
    if (PARALLAX > 0) stage.addEventListener('pointermove', onMove, { passive: true });
    let wave = null, sweep = null, key = '', gone = false, fxN = 0, w = 0, h = 0, T = 0, lastD = 0, vis = true, queued = false,
      dirty = true, sized = false, shownDust = false, shownFx = false;
    const live = () => !document.hidden && vis && !(X.view && X.view !== 'profit' && !C.full);
    const dustOn = rm => ND > 0 && !rm && !X.orrPaused;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { if (!wrap.isConnected) { destroy(); return; } vis = es[es.length - 1].isIntersecting; if (vis) start(); }, { threshold: 0.02 }) : null; if (io) io.observe(stage);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { sized = false; dirty = true; if (!raf) flush(); }) : null; if (ro) ro.observe(stage);

    function geom() {   /* the 2D layer's geom(), unchanged */
      const k = Vw.k, P = (x, y) => [Vw.x + x * k, Vw.y + y * k];
      const all = rings, visE = el => el && +(el.style.opacity === '' ? 1 : el.style.opacity) > .4 && el.style.display !== 'none';
      const main = all[12], pu = all[13], pc = all[14];
      const two = !visE(main) && visE(pu);
      const G = el => el ? { c: P(num(el, 'cx'), num(el, 'cy')), rx: num(el, 'rx') * k, ry: num(el, 'ry') * k } : null;
      return { k, P, U: P(num(sunU, 'cx'), num(sunU, 'cy')), rU: num(sunU, 'r') * k, Cn: P(num(sunC, 'cx'), num(sunC, 'cy')), rC: num(sunC, 'r') * k,
        oC: sunCg ? +(sunCg.style.opacity || getComputedStyle(sunCg).opacity || 1) : 0, A: G(two ? pu : main), B: two ? G(pc) : null };
    }
    function shade() {   /* the 2D layer's shade(), unchanged */
      const Uv = [num(sunU, 'cx'), num(sunU, 'cy')], Cv = [num(sunC, 'cx'), num(sunC, 'cy')], rUv = num(sunU, 'r'), cnOn = sunCg && +(sunCg.style.opacity || 1) > .3;
      C.list.forEach(q => { const s = q.__sh; if (!s || !q.p) return; const m = q.g.dataset.m, on = m === 'norm' || m === 'bk' || m === 'grp';
        if (!on) { if (s.__on !== 0) { s.style.display = 'none'; s.__on = 0; } return; } if (s.__on !== 1) { s.style.display = ''; s.__on = 1; }
        const L = q.g.dataset.s === 'cn' && cnOn ? Cv : Uv, a = Math.atan2(L[1] - q.p[1], L[0] - q.p[0]), b = (Math.round(a / (Math.PI * 2) * 16) + 16) % 16;
        if (s.__b !== b) { s.setAttribute('fill', 'url(#orl-sh' + C.gid + '-' + b + ')'); s.__b = b; } const r = q.c.getAttribute('r'); if (s.__r !== r) { s.setAttribute('r', r); s.__r = r; }
        const cx = q.c.getAttribute('cx'), cy = q.c.getAttribute('cy'); if (s.__x !== cx || s.__y !== cy) { if (cx != null) s.setAttribute('cx', cx); if (cy != null) s.setAttribute('cy', cy); s.__x = cx; s.__y = cy; }
        const far = q.p[1] < L[1] - 1, behind = far && L === Uv && Math.hypot(q.p[0] - Uv[0], q.p[1] - Uv[1]) < rUv * 1.25, z = behind ? 'b' : far ? 'f' : 'n';
        if (q.g.dataset.orlz !== z) q.g.dataset.orlz = z; });
    }
    function size() {   /* only on a stage resize (and on the first drawing) */
      const nw = svg.clientWidth || C.W, nh = svg.clientHeight || C.H, dpr = Math.min(DPR, devicePixelRatio || 1), pw = Math.max(1, Math.round(nw * dpr)), ph = Math.max(1, Math.round(nh * dpr));
      if (nw !== w || nh !== h || cv.width !== pw || cv.height !== ph) { w = nw; h = nh; cv.width = pw; cv.height = ph; cv.style.width = w + 'px'; cv.style.height = h + 'px'; key = ''; }
      const tw = Math.max(1, Math.round(w * LRES)), th = Math.max(1, Math.round(h * LRES));
      if (tw !== R.tw || th !== R.th) { gl.bindTexture(gl.TEXTURE_2D, R.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); R.tw = tw; R.th = th; key = ''; }
      sized = true;
    }
    const quad = () => { gl.bindBuffer(gl.ARRAY_BUFFER, R.q); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); stat.draws++; };
    function drawLight(Gm) {
      const { U, rU, Cn, rC, oC, A, B } = Gm, shC = Math.min(1, Math.pow(rC / Math.max(1, rU), 2)), u = R.L.u;
      gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb); gl.viewport(0, 0, R.tw, R.th); gl.disable(gl.BLEND); gl.useProgram(R.L.p);
      gl.uniform2f(u.uRes, R.tw, R.th); gl.uniform2f(u.uCss, w, h); gl.uniform4f(u.uU, U[0], U[1], rU, BLOOM);
      gl.uniform4f(u.uC, Cn[0], Cn[1], rC, oC > .05 ? oC * (.35 + .65 * shC) * BLOOM : 0); gl.uniform4f(u.uCg, rC * (4 + 5 * shC), 0, 0, 0);
      gl.uniform4f(u.uA, A ? A.rx * 1.25 : 1, A ? (A.ry / A.rx || .4) : 1, A && A.rx > 0 ? 1 : 0, 0);
      gl.uniform4f(u.uB, B ? B.rx * 1.2 : 1, B ? (B.ry / B.rx || .4) : 1, B && oC > .5 && B.rx > 0 ? 1 : 0, (.12 * shC + .03) * BLOOM);
      quad(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); stat.lights++;
    }
    function drawFx(Gm, now, cw, ch) {
      const { U, A, P } = Gm, r = [null, null]; let S = null, on = false;
      if (wave) { if (now - wave.t0 > 2000) wave = null; else if (A && A.rx > 0 && A.ry > 0) [0, 260].forEach((lag, j) => { const t = (now - wave.t0 - lag) / 1500; if (t < 0 || t > 1) return;
        const e = 1 - Math.pow(1 - t, 2); r[j] = [A.rx * 1.35 * e, (j ? 2 : 4.5) * (1 - t) + .6, (j ? .5 : .95) * (1 - t), 1]; on = true; }); }
      if (sweep) { const t = (now - sweep.t0) / 1300, lane = svg.querySelector(LANE);
        if (lane && t > 0 && t < 1.4) { const a = P(num(lane, 'x1'), num(lane, 'y1')), b = P(num(lane, 'x2'), num(lane, 'y2')), q = Math.min(1, t), e = q * q * (3 - 2 * q);
          S = { a, f: [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], fade: t > 1 ? 1 - (t - 1) / .4 : 1, t, vert: Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) ? 1 : 0 }; on = true; }
        if (t > 1.5) sweep = null; }
      if (!on) return false;
      const dpf = Math.min(1, devicePixelRatio || 1), sw = 7 / dpf, ss = 13 / dpf; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      const box = (x, y, rx, ry) => { x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx); y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry); };
      if (r[0] || r[1]) box(U[0], U[1], A.rx * 1.35 + 4 * sw + 4, A.ry * 1.35 + 4 * sw + 4);
      if (S) { box(S.a[0], S.a[1], 4 * ss + 6, 4 * ss + 6); box(S.f[0], S.f[1], 120, 120); box((S.a[0] + S.f[0]) / 2, (S.a[1] + S.f[1]) / 2, Math.abs(S.f[0] - S.a[0]) / 2 + 4 * ss + 6, Math.abs(S.f[1] - S.a[1]) / 2 + 4 * ss + 6); }
      const kx = cw / w, ky = ch / h, sx = Math.max(0, Math.floor(x0 * kx)), ex = Math.min(cw, Math.ceil(x1 * kx)), sy = Math.max(0, Math.floor(y0 * ky)), ey = Math.min(ch, Math.ceil(y1 * ky));
      if (ex <= sx || ey <= sy) return true;
      const u = R.F.u; gl.enable(gl.SCISSOR_TEST); gl.scissor(sx, ch - ey, ex - sx, ey - sy); gl.useProgram(R.F.p);
      gl.uniform2f(u.uRes, cw, ch); gl.uniform2f(u.uCss, w, h); gl.uniform2f(u.uSg, sw, ss);
      gl.uniform4f(u.uW, U[0], U[1], A ? A.rx || 1 : 1, A ? A.ry || 1 : 1);
      gl.uniform4fv(u.uR0, r[0] || [0, 0, 0, 0]); gl.uniform4fv(u.uR1, r[1] || [0, 0, 0, 0]);
      gl.uniform4f(u.uS0, S ? S.a[0] : 0, S ? S.a[1] : 0, S ? S.f[0] : 0, S ? S.f[1] : 0); gl.uniform4f(u.uS1, S ? S.fade : 0, S ? S.t : 0, S ? S.vert : 0, S ? 1 : 0);
      quad(); gl.disable(gl.SCISSOR_TEST); return true;
    }
    /* one frame on the canvas: the light (only if the picture moved), the copy, the dust, the events */
    function render(now) {
      if (gone || R.lost) return; if (!sized) size(); if (!w || !h) return;
      const Gm = geom(), k2 = [Vw.k, Vw.x, Vw.y, Gm.U, Gm.rU, Gm.Cn, Gm.rC, Gm.oC.toFixed(2), Gm.A && [Gm.A.rx, Gm.A.ry], Gm.B && [Gm.B.c, Gm.B.rx], st.yf, w, h].join('|');
      if (k2 !== key) { key = k2; drawLight(Gm); shade(); }
      const cw = gl.drawingBufferWidth, ch = gl.drawingBufferHeight, rm = reduce(), dOn = dustOn(rm);
      gl.viewport(0, 0, cw, ch); gl.disable(gl.BLEND); gl.useProgram(R.B.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.tex); gl.uniform1i(R.B.u.uTex, 0); quad();
      gl.enable(gl.BLEND);
      if (dOn) { T += Math.min(.05, lastD ? Math.max(0, now - lastD) / 1000 : 1 / 60); const u = R.D.u, { U, Cn, A, B } = Gm;
        gl.useProgram(R.D.p); gl.uniform1f(u.uT, T); gl.uniform1f(u.uDpr, cw / w); gl.uniform2f(u.uCss, w, h); gl.uniform2f(u.uPar, par.x * 14 * PARALLAX, par.y * 9 * PARALLAX);
        gl.uniform4f(u.uUA, U[0], U[1], A ? A.rx : 0, A ? A.ry : 0); gl.uniform4f(u.uCB, Cn[0], Cn[1], B ? B.rx : 0, B ? B.ry : 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, R.db); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, ND); stat.draws++; }
      shownFx = drawFx(Gm, now, cw, ch); shownDust = dOn; lastD = now; dirty = false; stat.renders++;
    }
    function flush() { queued = false; if (gone || R.lost) return; if (!wrap.isConnected) { destroy(); return; } if (live() && dirty) render(performance.now()); start(); }
    function poke() { dirty = true; if (raf || queued) return; queued = true; queueMicrotask(flush); }
    function tick(now) {
      if (gone || R.lost) return; if (!wrap.isConnected) { destroy(); return; } if (!live()) return;
      const rm = reduce(), dOn = dustOn(rm);
      if (PARALLAX > 0 && !rm && !X.orrPaused) { par.x += (par.tx - par.x) * .06; par.y += (par.ty - par.y) * .06; }
      fxN = (fxN + 1) % 3;
      if ((dOn && fxN === 0) || wave || sweep || dirty || shownFx || (shownDust && !dOn)) render(now);
    }
    function need() { if (gone || R.lost || !live()) return false; const dOn = dustOn(reduce()); return dOn || !!wave || !!sweep || dirty || shownFx || (shownDust && !dOn); }
    function settle() { if (dirty && !gone) { queued = false; poke(); } }
    function event(kind) { if (reduce() || X.orrMotion === false) return; const t0 = performance.now(); if (kind === 'wave') wave = { t0: t0 + 150 }; if (kind === 'sweep') sweep = { t0: t0 + 200 }; start(); }
    function destroy() {
      if (gone) return; gone = true; layers.delete(me); stat.layers = layers.size; R.owner = null;
      stage.removeEventListener('pointermove', onMove); if (io) io.disconnect(); if (ro) ro.disconnect();
      made.forEach(e => e.remove()); if (gRings) gRings.removeAttribute('mask'); C.list.forEach(q => { if (q.__sh) { q.__sh.remove(); q.__sh = null; } if (q.g) delete q.g.dataset.orlz; });
      cv.remove(); cv.style.transform = ''; cv.style.transformOrigin = '';
      if (!R.lost && !gl.isContextLost() && pool.length < 2) { cv.width = 1; cv.height = 1; gl.bindTexture(gl.TEXTURE_2D, R.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); R.tw = 1; R.th = 1; pool.push(R); }
    }
    const me = { tick, need, settle, check: () => { if (!gone && !wrap.isConnected) destroy(); }, lost: () => { if (!gone) onLost(); } };
    R.owner = me; layers.add(me); stat.layers = layers.size; poke();
    return { frame: tick, event, destroy, poke, canvases: [cv] };
  }

  /* the call stage8.js makes: the GL layer, or the 2D layer in its place (now or after a lost context), behind one stable object */
  X.orrLightGL = function (C, SG) {
    if (OV.OFF) return null;
    layers.forEach(L => L.check());   /* a picture rebuilt (resize, full screen closed): the old layer gives its canvas back first */
    const twoD = () => (X.orrLight ? X.orrLight(C, SG) : null), w0 = (C.svg && C.svg.clientWidth) || C.W || 0, h0 = (C.svg && C.svg.clientHeight) || C.H || 0;
    let inner = null, dead = false;
    if (GL !== 0 && w0 * h0 >= MINPX) inner = make(C, () => { const was = inner; inner = null; if (was) was.destroy(); if (!dead) { inner = twoD(); stat.kind = '2d'; } });
    const gl = !!inner; if (!inner) inner = twoD(); stat.kind = gl ? 'gl' : '2d'; if (!inner) return null;
    return { frame: n => { if (inner) inner.frame(n); }, event: k => { if (inner) inner.event(k); }, poke: () => { if (inner && inner.poke) inner.poke(); },
      destroy: () => { dead = true; if (inner) inner.destroy(); inner = null; },
      get canvases() { return inner && inner.canvases ? inner.canvases : []; }, get kind() { return inner ? (inner.poke ? 'gl' : '2d') : ''; } };
  };
})();
