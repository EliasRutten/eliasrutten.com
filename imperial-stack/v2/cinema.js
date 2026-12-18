/* CINE-1 (18 Dec 2026) · the cinematic globe: a sharper picture, a planetary rim, luminous flows, a clean view and a camera that scripts can fly.
   Loaded right after perf.js (the page's own ISX does not exist yet); it waits for the globe and adds to window.ISX:

     ISX.setCamera({ lat, lng, altitude, pitch }, ms?)  → Promise<camera>   (also window.ISX_CINEMA.setCamera)
         lat, lng   degrees, the point on the surface under the camera (the globe's own pointOfView)
         altitude   the camera's height above the surface in globe radii (globe.gl's unit: 0.25 close, 1.7 the page's default, 4 far)
         pitch      degrees, 0 = looking at the globe's centre, + looks up past the horizon (the globe sinks in the frame), − looks down; −60…60
         Any key left out keeps its current value. Without ms the camera jumps at once and the promise resolves after the next picture is
         drawn (so a capture script can `await` and then take its frame). With ms > 0 the camera glides there (smootherstep; the altitude
         moves geometrically, longitude takes the short way round) and the promise resolves on arrival. A new call, or the reader taking
         hold of the globe, ends a glide. setCamera also stops the globe's own slow turn.
     ISX.getCamera()                       → { lat, lng, altitude, pitch }
     ISX.setCinematic(on, { labels })      the clean view (same as ?cinematic=1); labels: 'none' (default) | 'hubs' | 'all'
     ISX.isCinematic()

   Also here, for every visitor: a 4K night picture sampled at the card's full anisotropy, a Fresnel rim (deep slate-blue, a faint warm-gold
   edge on the upper left) in place of globe.gl's flat blue atmosphere, and a soft glow under the flows (cinema.css hides the page's chrome).

   CINE-2 (18 Dec 2026) adds, in the same spirit (muted slate and gold, nothing neon):
     comets       every moving mark on a flow gets a crisp bright head and a tail that fades out behind it (the arc's dash shader is replaced, no extra geometry)
     hub rings    two slow, thin breathing rings on the hero hubs (Wall Street, Hsinchu, Seoul, Tokyo, Eindhoven), drawn with or without labels
     twilight     a soft grazing light on one side of the globe: a sheen on the dark sea and a twilight band where the light gives way (a shell like the rim's)
     stars        a faint two-layer starfield behind the globe in the clean view (a canvas, so it costs nothing per picture), drifting a few pixels as the camera turns
     ambient      ?ambient=1 (or ISX.setAmbient(true)): the clean view as a living background: the Overview, every flow, no chrome and no labels, the camera
                  turning slowly (?rate= degrees a second, default 1.5) at a wide elevated angle (?alt= camera height, default 2.4), no interaction,
                  paused when the tab is hidden or the frame is off screen, still under reduced motion, and drawn at the device's own tier (see perf.js).
     ISX.setAmbient(on, { rate, altitude, lat, lng, pitch })   ISX.isAmbient()
     ISX_CINEMA.fx({ comets, rings, twilight, stars })   switches for the four looks above (true/false), ISX_CINEMA.twilight({ ... }) tunes the light */
(function () {
  'use strict';
  var W = window, D = document, HTML = D.documentElement;
  var LABELS = ['none', 'hubs', 'all'];
  var K = null;            /* three.js constructors, borrowed from the globe's own objects (the library bundles three and exports none) */
  var lastGlobe = null, apiOn = false, tween = null, glowLayer = false, readyWaiters = [], pitchDeg = 0;

  /* ---------- the rim ---------- */
  var RIM = { on: true, alt: .17, slate: [.18, .30, .52], gold: [.88, .68, .38], haloOpacity: .5, haloPow: 2.7, goldAmt: .5, limbOpacity: .24, limbPow: 3.4, light: [-.6, .55] };   /* understated: a thin slate-blue veil, a trace of warm gold on the upper left */
  var VERT = 'varying vec3 vNw; varying vec3 vPw;\n' +
    'void main(){ vNw = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vPw = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }';
  var FRAG_HEAD = 'uniform vec3 uSlate; uniform vec3 uGold; uniform float uOpacity; uniform float uPow; uniform float uGoldAmt; uniform vec2 uLight; uniform float uXmax;\n' +
    'varying vec3 vNw; varying vec3 vPw;\n';
  /* the halo: the far inside of a larger sphere, seen only as a ring round the globe's edge. -dot(N,V) runs from 0 at the sphere's own
     edge to sqrt(1-(R/Rs)^2) at the globe's edge whatever the camera's distance, so t = 0…1 maps the ring exactly */
  var FRAG_HALO = FRAG_HEAD + 'void main(){\n' +
    '  vec3 N = normalize(vNw); vec3 V = normalize(cameraPosition - vPw);\n' +
    '  float t = clamp(max(0.0, -dot(N, V)) / uXmax, 0.0, 1.0);\n' +
    '  float body = pow(t, uPow), hair = pow(t, uPow * 4.0);\n' +
    '  vec3 Nv = normalize((viewMatrix * vec4(N, 0.0)).xyz);\n' +
    '  float lit = clamp(dot(normalize(Nv.xy + 1e-4), normalize(uLight)) * 0.5 + 0.5, 0.0, 1.0);\n' +
    '  float gold = uGoldAmt * mix(0.2, 1.0, lit) * smoothstep(0.6, 1.0, t);\n' +
    '  gl_FragColor = vec4(mix(uSlate, uGold, gold), (body * 0.5 + hair * 0.5) * uOpacity);\n}';
  /* the limb: a skin a hair above the land, bright only where the surface turns away from the eye */
  var FRAG_LIMB = FRAG_HEAD + 'void main(){\n' +
    '  vec3 N = normalize(vNw); vec3 V = normalize(cameraPosition - vPw);\n' +
    '  float d = clamp(dot(N, V), 0.0, 1.0);\n' +
    '  float f = pow(1.0 - d, uPow) * smoothstep(0.0, 0.1, d);\n' +
    '  vec3 Nv = normalize((viewMatrix * vec4(N, 0.0)).xyz);\n' +
    '  float lit = clamp(dot(normalize(Nv.xy + 1e-4), normalize(uLight)) * 0.5 + 0.5, 0.0, 1.0);\n' +
    '  float gold = uGoldAmt * mix(0.15, 1.0, lit) * smoothstep(0.7, 1.0, 1.0 - d);\n' +
    '  gl_FragColor = vec4(mix(uSlate, uGold, gold), f * uOpacity);\n}';

  /* ---------- CINE-2: switches, helpers, the twilight light ---------- */
  var FX = { comets: true, rings: true, twilight: true, stars: true };
  function reduced() { return !!((W.ISX && W.ISX.reduce) || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches)); }
  function lowTier() { return !!(W.ISXP && ISXP.tier === 'low'); }
  function ambientOn() { return !!(W.__ISX_CINE && W.__ISX_CINE.ambient); }
  function lightPal() {   /* Editorial's paper palettes: a lit sea, no stars, no sheen, no white heads */
    var r = D.getElementById('isx-root'); if (!r || r.getAttribute('data-look') !== 'editorial') return false;
    var p = r.getAttribute('data-pal'); return p === 'a' || (p === 'e' && r.getAttribute('data-sub') === 'cream');
  }
  /* the twilight: light comes from the upper left and a little from behind the globe (view space), so the eye sees the lit side only at a grazing angle:
     a sheen on the sea along that limb, and a soft band where the surface turns from lit to unlit. A shell a hair above the land, added to what is under it. */
  var TWI = { on: true, opacity: .26, slate: [.22, .36, .62], gold: [.93, .74, .44], light: [-.55, .42, -.62], radius: 100.7 };
  var FRAG_TWI = 'uniform vec3 uSlate; uniform vec3 uGold; uniform float uOpacity; uniform vec3 uL;\n' +
    'varying vec3 vNw; varying vec3 vPw;\n' +
    'void main(){\n' +
    '  vec3 N = normalize(vNw); vec3 V = normalize(cameraPosition - vPw);\n' +
    '  vec3 Nv = normalize((viewMatrix * vec4(N, 0.0)).xyz);\n' +
    '  float ndl = dot(Nv, uL);\n' +
    '  float d = clamp(dot(N, V), 0.0, 1.0);\n' +
    '  float band = smoothstep(-0.2, 0.0, ndl) * (1.0 - smoothstep(0.0, 0.46, ndl));\n' +
    '  float graze = pow(1.0 - d, 2.4) * smoothstep(-0.05, 0.45, ndl) * smoothstep(0.0, 0.12, d);\n' +
    '  vec3 col = mix(uSlate, uGold, clamp(smoothstep(0.0, 0.6, ndl) * 0.5 + graze * 0.45, 0.0, 1.0));\n' +
    '  gl_FragColor = vec4(col, (band * 0.5 + graze * 1.0) * uOpacity);\n}';
  function twiUniforms() {
    var L = TWI.light, n = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]) || 1;
    return { uSlate: { value: TWI.slate.slice() }, uGold: { value: TWI.gold.slice() }, uOpacity: { value: TWI.opacity }, uL: { value: [L[0] / n, L[1] / n, L[2] / n] } };
  }
  function twiVisible() { return FX.twilight && TWI.on && !lowTier() && !lightPal(); }

  function borrow(G) {
    if (K && K.Mesh && K.Geo && K.Shader) return K;
    var k = K || {};
    try {
      G.scene().traverse(function (o) {
        if (!o.isMesh) return;
        var m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!k.Mesh) k.Mesh = o.constructor;
        if (!k.Geo && o.geometry && o.geometry.type === 'SphereGeometry') k.Geo = o.geometry.constructor;
        if (!k.Shader && m && m.isShaderMaterial) k.Shader = m.constructor;
      });
    } catch (e) { /* ignore */ }
    K = k;
    return K.Mesh && K.Geo && K.Shader ? K : null;
  }
  function uniformsFor(radius, opacity, pow, xmax) {
    return { uSlate: { value: RIM.slate.slice() }, uGold: { value: RIM.gold.slice() }, uOpacity: { value: opacity }, uPow: { value: pow }, uGoldAmt: { value: RIM.goldAmt }, uLight: { value: RIM.light.slice() }, uXmax: { value: xmax } };
  }
  function shell(k, radius, frag, side, u, order, name) {
    var mat = new k.Shader({ uniforms: u, vertexShader: VERT, fragmentShader: frag, transparent: true, depthWrite: false, side: side, blending: 2 });
    var mesh = new k.Mesh(new k.Geo(radius, 128, 64), mat);
    mesh.renderOrder = order; mesh.frustumCulled = false; mesh.name = name; mesh.raycast = function () { };   /* never picked: the globe's hover and click go through it */
    return mesh;
  }
  function buildRim(G) {
    var k = borrow(G); if (!k) return false;
    var st = G.__cineRim = G.__cineRim || {};
    ['halo', 'limb', 'twi'].forEach(function (n) { if (st[n]) { G.scene().remove(st[n]); try { st[n].geometry.dispose(); st[n].material.dispose(); } catch (e) { /* ignore */ } st[n] = null; } });
    var rs = 1 + RIM.alt, xmax = Math.sqrt(1 - 1 / (rs * rs));
    st.halo = shell(k, 100 * rs, FRAG_HALO, 1, uniformsFor(100 * rs, RIM.haloOpacity, RIM.haloPow, xmax), -6, 'isx-rim-halo');
    G.scene().add(st.halo);
    if (!(W.ISXP && ISXP.tier === 'low')) { st.limb = shell(k, 101.4, FRAG_LIMB, 0, uniformsFor(101.4, RIM.limbOpacity, RIM.limbPow, 1), -5, 'isx-rim-limb'); G.scene().add(st.limb); }
    if (!lowTier()) { st.twi = shell(k, TWI.radius, FRAG_TWI, 0, twiUniforms(), -4, 'isx-twilight'); st.twi.visible = twiVisible(); G.scene().add(st.twi); }
    return true;
  }
  function paintRim(G) {
    var st = G.__cineRim; if (!st) return;
    [[st.halo, RIM.haloOpacity, RIM.haloPow], [st.limb, RIM.limbOpacity, RIM.limbPow]].forEach(function (a) {
      var m = a[0]; if (!m) return; var u = m.material.uniforms;
      u.uSlate.value = RIM.slate.slice(); u.uGold.value = RIM.gold.slice(); u.uOpacity.value = a[1]; u.uPow.value = a[2]; u.uGoldAmt.value = RIM.goldAmt; u.uLight.value = RIM.light.slice();
      m.visible = RIM.on;
    });
    syncTwi(G);
  }
  function syncTwi(G) {   /* on or off with the look, the tier and the switches; the uniforms follow TWI */
    var st = G && G.__cineRim; if (!st || !st.twi) return;
    var u = st.twi.material.uniforms, t = twiUniforms();
    u.uSlate.value = t.uSlate.value; u.uGold.value = t.uGold.value; u.uOpacity.value = t.uOpacity.value; u.uL.value = t.uL.value;
    st.twi.visible = twiVisible();
  }
  function installRim(G) {
    if (G.__cineRimOn) { return true; }
    if (!buildRim(G)) return false;
    /* globe.gl's own atmosphere stays off in every look (the looks call showAtmosphere(true) each time they are applied) */
    var orig = G.showAtmosphere;
    G.__cineSA = orig;
    G.showAtmosphere = function (v) { if (!arguments.length) return RIM.on ? false : orig.call(G); return orig.call(G, RIM.on ? false : !!v); };
    try { orig.call(G, false); } catch (e) { /* ignore */ }
    G.__cineRimOn = true;
    return true;
  }

  /* ---------- the picture's sharpness ---------- */
  function texFix(G) {
    try {
      var m = G.globeMaterial(), t = m && m.map; if (!t || !t.image) return false;
      if (t.__cine) return true;
      t.anisotropy = G.renderer().capabilities.getMaxAnisotropy();
      t.minFilter = 1008; t.magFilter = 1006; t.generateMipmaps = true;   /* LinearMipmapLinear, Linear */
      t.needsUpdate = true; t.__cine = 1;
      return true;
    } catch (e) { return false; }
  }
  function tuneArcs(G) {
    var c = W.__ISX_CINE, am = !!(c && c.ambient);
    try { G.arcCircularResolution(am ? 12 : c ? 14 : 10).arcCurveResolution(am ? 120 : c ? 160 : 96); } catch (e) { /* ignore */ }
  }
  function refit(G) {   /* the renderer's pixel ratio, at once (the page's own fit() does it when the box changes size) */
    try {
      var h = D.getElementById('isx-globe'); if (!h || !W.ISXP) return;
      var w = h.clientWidth || W.innerWidth, t = h.clientHeight || W.innerHeight;
      var q = Math.min(ISXP.px(w, t), W.innerWidth < 761 ? Math.min(1.5, ISXP.k.dpr) : ISXP.k.dpr);
      if (Math.abs(G.renderer().getPixelRatio() - q) > .02) G.renderer().setPixelRatio(q);
    } catch (e) { /* ignore */ }
  }

  /* ---------- the flows' glow: a wider, fainter twin under every strong track and moving mark ---------- */
  function scaleA(col, k, cap, lift) {   /* alpha × k (at most cap), the colour lifted towards white so the glow reads as light, not as a grey casing */
    var m = /rgba?\(([^)]+)\)/.exec(col || ''); if (!m) return col;
    var p = m[1].split(','), a = p.length > 3 ? parseFloat(p[3]) : 1, L = lift || 0;
    var c = [0, 1, 2].map(function (i) { return Math.round(+p[i] + (255 - +p[i]) * L); });
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.min(cap, a * k).toFixed(3) + ')';
  }
  function glowOn() { return RIM.glow !== false && ((!!W.__ISX_CINE && !ambientOn()) || !lowTier()); }   /* CINE-2: the ambient background follows the device's tier */
  function haloLayer(G) {
    if (!glowOn() || !G || !G.arcs) return;
    var cine = !!W.__ISX_CINE, minS = cine ? 0 : .26, extra = [];
    G.arcs.forEach(function (a) {
      if (a.__halo || !(a.stroke >= minS)) return;
      var tr = !!a.track, wide = tr ? 2.6 : 2.1, k = tr ? .2 : .14, cap = tr ? .1 : .15;
      var col = Array.isArray(a.color) ? [scaleA(a.color[0], k, cap * .6, .4), scaleA(a.color[1], k, cap, .4)] : scaleA(a.color, k, cap, .4);
      var h = {}; for (var n in a) h[n] = a[n];
      h.color = col; h.stroke = a.stroke * wide + .06; h.__halo = 1;
      extra.push(h);
    });
    if (extra.length) G.arcs.unshift.apply(G.arcs, extra);
  }
  function armGlow(X, G) {
    if (glowLayer) return;
    if (!G.__rd2 && !(armGlow.t0 && Date.now() - armGlow.t0 > 6000)) { armGlow.t0 = armGlow.t0 || Date.now(); return; }   /* after the look's own layer, which rebuilds the arcs */
    glowLayer = true; X.globeLayer(haloLayer); X.globeLayer(hubLayer); X.globeLayer(ambientLayer);
    try { X.renderGlobe(false); } catch (e) { /* ignore */ }
  }

  /* ---------- the camera ---------- */
  var DEG = Math.PI / 180;
  function num(v, d) { v = +v; return isFinite(v) && v === v ? v : d; }
  function globeOf() { return W.ISX && W.ISX.globe || null; }
  function getCamera() {
    var G = globeOf(); if (!G) return null;
    var P = G.camera().position, r = Math.sqrt(P.x * P.x + P.y * P.y + P.z * P.z), lat, lng;
    if (typeof G.toGeoCoords === 'function') { var c = G.toGeoCoords({ x: P.x, y: P.y, z: P.z }); lat = c.lat; lng = c.lng; }
    else { lat = Math.asin(P.y / r) / DEG; lng = 90 - Math.atan2(P.z, P.x) / DEG; }
    lng = ((lng + 540) % 360) - 180;
    return { lat: lat, lng: lng, altitude: r / 100 - 1, pitch: pitchDeg };
  }
  function setNow(c) {
    var G = globeOf(); if (!G) return null;
    var cur = getCamera(), cam = G.camera(), ctl = G.controls();
    var lat = Math.max(-89.5, Math.min(89.5, num(c.lat, cur.lat))), lng = num(c.lng, cur.lng), pitch = Math.max(-60, Math.min(60, num(c.pitch, cur.pitch)));
    var lo = ctl.minDistance ? ctl.minDistance / 100 - 1 : .005, hi = ctl.maxDistance && isFinite(ctl.maxDistance) ? ctl.maxDistance / 100 - 1 : 60;
    var alt = Math.max(Math.max(.005, lo), Math.min(hi, num(c.altitude, cur.altitude)));
    var p = G.getCoords(lat, lng, alt);
    ctl.autoRotate = false;
    cam.position.set(p.x, p.y, p.z); cam.up.set(0, 1, 0);
    pitchDeg = Math.abs(pitch) < 1e-6 ? 0 : pitch;
    ctl.target.set(0, 0, 0);
    cam.lookAt(0, 0, 0);
    if (ctl._sphericalDelta && ctl._sphericalDelta.set) ctl._sphericalDelta.set(0, 0, 0);   /* no leftover drag inertia */
    if (ctl._panOffset && ctl._panOffset.set) ctl._panOffset.set(0, 0, 0);
    ctl._scale = 1;
    ctl.update();
    return getCamera();
  }
  function nextFrame() {
    return new Promise(function (res) {
      var done = false, f = function () { if (done) return; done = true; res(getCamera()); };
      requestAnimationFrame(function () { requestAnimationFrame(f); }); setTimeout(f, 150);   /* a hidden tab draws no frames */
    });
  }
  function stopTween() { if (tween) { cancelAnimationFrame(tween.raf); var r = tween.res; tween = null; if (r) r(getCamera()); } }
  function setCamera(c, ms) {
    c = c || {}; var G = globeOf();
    if (!G) return Promise.reject(new Error('ISX.setCamera: the globe is not running yet'));
    stopTween();
    ms = num(ms, 0);
    if (ms <= 0) { setNow(c); return nextFrame(); }
    var from = getCamera(), to = { lat: num(c.lat, from.lat), lng: num(c.lng, from.lng), altitude: Math.max(.005, num(c.altitude, from.altitude)), pitch: num(c.pitch, from.pitch) };
    var dl = ((to.lng - from.lng + 540) % 360) - 180, t0 = null;
    return new Promise(function (res) {
      tween = { res: res, raf: 0 };
      var step = function (now) {
        if (!tween) return;
        if (t0 === null) t0 = now;
        var k = Math.max(0, Math.min(1, (now - t0) / ms)), e = k * k * k * (k * (k * 6 - 15) + 10);
        setNow({ lat: from.lat + (to.lat - from.lat) * e, lng: from.lng + dl * e, altitude: from.altitude * Math.pow(to.altitude / from.altitude, e), pitch: from.pitch + (to.pitch - from.pitch) * e });
        if (k < 1) tween.raf = requestAnimationFrame(step); else { var r = tween.res; tween = null; r(getCamera()); }
      };
      tween.raf = requestAnimationFrame(step);
    });
  }
  function clearPitch() { pitchDeg = 0; }
  /* The library's own 'change' handler puts controls.target back at the centre every time (so a target offset cannot carry the pitch).
     The pitch is applied after every controls.update() instead: the camera looks at the centre, then tips about its own right-hand axis.
     Nothing downstream (labels, picking, the picture) can tell it from a camera that was built that way. */
  function wrapUpdate(G) {
    var ctl = G.controls(); if (ctl.__cineUp) return; ctl.__cineUp = 1;
    var o = ctl.update.bind(ctl), cam = G.camera();
    ctl.update = function () { var r = o.apply(null, arguments); if (pitchDeg) { cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); cam.rotateX(pitchDeg * DEG); cam.updateMatrixWorld(true); } return r; };
  }
  function wrapPov(G) {   /* the page's own camera moves (a step, a country) look at the centre again; the getter is untouched */
    if (G.__cinePov) return; G.__cinePov = 1;
    var o = G.pointOfView; G.__cineOrigPov = o;
    G.pointOfView = function (pov) { if (arguments.length && pov && typeof pov === 'object') { if (AMB.started && ambientOn()) return G; stopTween(); clearPitch(); } return o.apply(G, arguments); };   /* CINE-2: while the ambient turn runs the page's own camera moves are ignored */
    try { G.controls().addEventListener('start', stopTween); } catch (e) { /* ignore */ }
  }

  /* ---------- CINE-2: comets ---------- */
  /* globe.gl draws a moving mark as a dash on the arc's tube: `vRelDistance` runs 1 at the start of the flow to 0 at its end and the dash pattern slides towards 0,
     so a dash's leading edge is where mod(vRelDistance - offset, dash + gap) is smallest. The stock shader paints the dash in one flat colour (the arc's own gradient).
     This one keeps that colour for the body, fades the body's alpha out towards the tail and lifts the first fifth of the dash (the head) to a warm white at full alpha.
     uHead 1 = head (the marks), 0 = tail only (the glow twins under them). Only short dashes qualify: the long, nearly continuous dashes of Editorial's strands do not. */
  var COMET_FRAG = 'uniform float dashOffset; uniform float dashSize; uniform float gapSize; uniform float uHead; uniform float uTail; uniform float uHeadLen;\n' +
    'varying vec4 vColor; varying float vRelDistance;\n' +
    'void main(){\n' +
    '  if (vRelDistance < dashOffset) discard;\n' +
    '  float m = mod(vRelDistance - dashOffset, dashSize + gapSize);\n' +
    '  if (m > dashSize) discard;\n' +
    '  float u = m / dashSize;\n' +
    '  float tail = pow(1.0 - u, uTail);\n' +
    '  float head = smoothstep(uHeadLen, 0.0, u) * uHead;\n' +
    '  vec3 col = mix(vColor.rgb, vec3(1.0, 0.97, 0.90), head * 0.92);\n' +
    '  float a = vColor.a * mix(0.05 + 0.95 * tail, 1.0, head);\n' +
    '  gl_FragColor = vec4(col, a);\n}';
  var cometSig = null, cometPending = 0;
  function cometPatch(G) {
    if (!FX.comets) return 0;
    var n = 0, light = lightPal();
    G.scene().traverse(function (o) {
      if (o.__globeObjType !== 'arc') return;
      var m = o.children && o.children[0] && o.children[0].material;
      if (!m || !m.isShaderMaterial || !m.uniforms || !m.uniforms.dashSize || m.__comet) return;
      var d = o.__data || {};
      if (d.track || !(m.uniforms.gapSize.value > .05) || m.uniforms.dashSize.value > .2) return;
      var ph = W.innerWidth < 761;   /* a phone: a longer body and a larger head on the same pitch, so the direction still reads at that size */
      if (ph) { var ds = m.uniforms.dashSize.value, gs = m.uniforms.gapSize.value; m.uniforms.dashSize.value = ds * 1.6; m.uniforms.gapSize.value = Math.max(.02, gs - ds * .6); }
      m.fragmentShader = COMET_FRAG;
      m.uniforms.uHead = { value: d.__halo || light ? 0 : 1 };
      m.uniforms.uHeadLen = { value: ph ? .36 : .24 };
      m.uniforms.uTail = { value: 1.5 };
      m.__comet = 1; m.needsUpdate = true; n++;
    });
    return n;
  }
  function cometsTick(G) {   /* new arcs come with every render of the page's globe: patch them within a few ticks of the data changing */
    var sig = G.arcsData && G.arcsData();
    if (sig !== cometSig) { cometSig = sig; cometPending = 4; }
    if (cometPending > 0) { cometPending--; try { cometPatch(G); } catch (e) { /* ignore */ } }
  }

  /* ---------- CINE-2: hub rings ---------- */
  /* Two thin rings round each hero hub that swell and fade slowly, one after the other (gold, then slate). They are rings the page's own globe draws
     (one-pixel lines), added to its ring list after the look has made its own, so they show with or without labels. None under reduced motion or on the low tier. */
  var HUBS = [
    { n: 'Wall Street', ll: [40.706, -74.009], r: 2.3 },
    { n: 'Hsinchu', ll: [24.80, 120.97], r: 1.8 },
    { n: 'Seoul', ll: [37.57, 126.98], r: 1.8 },
    { n: 'Tokyo', ll: [35.68, 139.69], r: 2.0 },
    { n: 'Eindhoven', ll: [51.44, 5.47], r: 1.5 }
  ];
  function hubFade(d) {
    return function (t) { var s = Math.sin(Math.PI * Math.min(1, Math.max(0, t))); return 'rgba(' + d.rgb + ',' + (d.peak * Math.pow(s, 1.35)).toFixed(3) + ')'; };
  }
  function wrapRings(G) {
    if (G.__cineRings) return; G.__cineRings = 1;
    var base = G.ringColor();
    G.ringColor(function (d) { return d && d.hub ? hubFade(d) : base(d); });
  }
  function hubLayer(Gd) {
    if (!FX.rings || lowTier() || reduced() || lightPal()) return;
    var k = ambientOn() ? 1.45 : 1;   /* seen from further off, the same rings would be specks */
    HUBS.forEach(function (h) {
      var r1 = h.r * k, r2 = h.r * 1.75 * k;
      Gd.rings.push({ ll: h.ll, hub: 1, rgb: '232,196,128', peak: .4, color: 'rgba(232,196,128,.4)', r: r1, speed: r1 / 5.2, period: 5200 });
      Gd.rings.push({ ll: h.ll, hub: 1, rgb: '150,182,222', peak: .28, color: 'rgba(150,182,222,.28)', r: r2, speed: r2 / 7.8, period: 7800 });
    });
  }
  function ambientLayer(Gd) { if (ambientOn()) Gd.html.length = 0; }   /* no labels in the background: no label elements for the library to move every picture */

  /* ---------- CINE-2: the starfield ---------- */
  var stars = null;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function paintStars(cv, w, h, dpr, density, rmin, rmax, amin, amax, seed) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var x = cv.getContext('2d'), rnd = mulberry(seed), n = Math.round(w * h * density);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    for (var i = 0; i < n; i++) {
      var px = rnd() * w, py = rnd() * h, r = rmin + (rmax - rmin) * Math.pow(rnd(), 2), a = amin + (amax - amin) * Math.pow(rnd(), 1.6), warm = rnd() < .12;
      x.fillStyle = warm ? 'rgba(236,214,178,' + a.toFixed(3) + ')' : 'rgba(188,204,228,' + a.toFixed(3) + ')';
      x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill();
    }
  }
  function ensureStars() {
    var on = !!W.__ISX_CINE && FX.stars && !lightPal();
    var host = D.querySelector('#isx-scene-map .globebox'); if (!host) return;
    if (!on) { if (stars) stars.el.style.display = 'none'; return; }
    var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    if (stars && stars.host === host && stars.w === w && stars.h === h) { stars.el.style.display = ''; return; }
    if (!stars || stars.host !== host) {
      var el = D.createElement('div'); el.className = 'isx-stars'; el.id = 'isx-stars'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<canvas class="far"></canvas><canvas class="near"></canvas>';
      host.insertBefore(el, host.firstChild);
      stars = { el: el, far: el.firstChild, near: el.lastChild, host: host, w: 0, h: 0, tx: 1e9, ty: 1e9 };
    }
    var dpr = Math.min(1.5, W.devicePixelRatio || 1), cw = w * 1.1, ch = h * 1.1;
    paintStars(stars.far, cw, ch, dpr, 1 / 5200, .35, .8, .1, .34, 7);
    paintStars(stars.near, cw, ch, dpr, 1 / 15000, .6, 1.25, .18, .46, 19);
    stars.w = w; stars.h = h; stars.el.style.display = ''; stars.tx = 1e9;
    starShift();
  }
  function starShift() {   /* ultra-slow parallax: a few pixels, round the camera's azimuth, so a full turn comes back to where it began (no jump at the date line) */
    if (!stars || stars.el.style.display === 'none') return;
    var G = globeOf(); if (!G) return;
    var p = G.camera().position, rxz = Math.sqrt(p.x * p.x + p.z * p.z) || 1, r = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z) || 1, az = p.x / rxz, el = p.y / r;
    var tx = az * 26, ty = el * 12;
    if (Math.abs(tx - stars.tx) < .08 && Math.abs(ty - stars.ty) < .08) return;
    stars.tx = tx; stars.ty = ty;
    stars.far.style.transform = 'translate3d(' + (tx * .45).toFixed(2) + 'px,' + (ty * .45).toFixed(2) + 'px,0)';
    stars.near.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
  }

  /* ---------- CINE-2: ambient ---------- */
  /* The camera turns about the polar axis (latitude, height and pitch stay), driven by the clock rather than by the frame count, so the pace is the same at 30 and 144 Hz.
     The page's own camera moves (steps, countries) are ignored while it runs; ISX.setCamera still works, and the turn goes on from wherever it leaves the camera. */
  var AMB = { rate: 1.5, alt: 2.4, lat: 24, lng: -30, pitch: 4, started: false, on: false, vis: true, raf: 0, last: 0, seen: 0, io: null, hooked: false };
  function ambParams() {
    var q = null; try { q = new URLSearchParams(W.location.search); } catch (e) { /* ignore */ }
    var get = function (k, d, lo, hi) { var v = q ? parseFloat(q.get(k)) : NaN; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
    AMB.rate = get('rate', AMB.rate, .2, 4); AMB.alt = get('alt', AMB.alt, 1.6, 4.5);
  }
  function ambAlt() {   /* a tall, narrow frame needs the camera further off, as the page's own steps do */
    var h = D.getElementById('isx-globe'), w = h ? h.clientWidth : W.innerWidth, t = h ? h.clientHeight : W.innerHeight, asp = w / Math.max(1, t), k = asp < .95 ? .95 / asp : 1;
    return (1 + AMB.alt) * k - 1;
  }
  function ambSync() {
    AMB.on = AMB.started && AMB.vis && !D.hidden && !reduced();
    var G = globeOf(); if (!G || !AMB.started) return;
    try { if (AMB.vis && !D.hidden) G.resumeAnimation(); else G.pauseAnimation(); } catch (e) { /* ignore */ }
  }
  function ambLoop(now) {
    AMB.raf = requestAnimationFrame(ambLoop);
    var dt = AMB.last ? Math.min(.25, (now - AMB.last) / 1000) : 0; AMB.last = now;   /* a tab coming back from hidden must not jump */
    if (!AMB.on || dt <= 0 || tween) return;
    var G = globeOf(); if (!G) return;
    var cam = G.camera(), ctl = G.controls(), a = -AMB.rate * DEG * dt, c = Math.cos(a), s = Math.sin(a), x = cam.position.x, z = cam.position.z;
    ctl.autoRotate = false;   /* the page switches its own turn on at every step; this one is the clock's */
    cam.position.x = x * c + z * s; cam.position.z = -x * s + z * c;
    starShift();
  }
  function startAmbient(G) {
    if (AMB.started) return; AMB.started = true; ambParams();
    var ctl = G.controls(); ctl.autoRotate = false; ctl.enabled = false; ctl.enableZoom = false; ctl.enablePan = false;
    var o = G.__cineOrigPov;   /* the page's first move to the Overview may still be gliding: settle the camera where it is, then take over */
    try { if (o) { var cur = getCamera(); o.call(G, { lat: cur.lat, lng: cur.lng, altitude: cur.altitude }, 0); } } catch (e) { /* ignore */ }
    stopTween();
    setNow({ lat: AMB.lat, lng: AMB.lng, altitude: ambAlt(), pitch: AMB.pitch });
    ambSync();
    if ('IntersectionObserver' in W && !AMB.io) {
      var el = D.getElementById('isx-globe');
      if (el) { AMB.io = new IntersectionObserver(function (es) { es.forEach(function (e) { AMB.vis = e.isIntersecting; }); ambSync(); }, { threshold: 0 }); AMB.io.observe(el); }
    }
    if (!AMB.hooked) {
      AMB.hooked = true;
      D.addEventListener('visibilitychange', ambSync);
      try { var mq = W.matchMedia('(prefers-reduced-motion: reduce)'); (mq.addEventListener ? mq.addEventListener('change', ambSync) : mq.addListener(ambSync)); } catch (e) { /* ignore */ }
      var rt = 0; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (AMB.started && ambientOn()) { try { setNow({ altitude: ambAlt() }); } catch (e) { /* ignore */ } } }, 150); });
    }
    if (!AMB.raf) AMB.raf = requestAnimationFrame(ambLoop);
    nextFrame().then(function () { setTimeout(function () { HTML.classList.add('isx-ambient-on'); }, 500); });
    try { W.ISX.renderGlobe(false); } catch (e) { /* ignore */ }
  }
  function stopAmbient(G) {
    AMB.started = false; AMB.on = false; if (AMB.raf) { cancelAnimationFrame(AMB.raf); AMB.raf = 0; } AMB.last = 0;
    HTML.classList.remove('isx-ambient-on');
    if (!G) return;
    try { var ctl = G.controls(); ctl.enabled = true; ctl.enableZoom = false; ctl.enablePan = true; G.resumeAnimation(); } catch (e) { /* ignore */ }
  }
  function setAmbient(on, o) {
    o = o || {}; on = !!on; var G = globeOf();
    if (o.rate != null) AMB.rate = Math.max(.2, Math.min(4, +o.rate || AMB.rate));
    if (o.altitude != null) AMB.alt = Math.max(1.6, Math.min(4.5, +o.altitude || AMB.alt));
    if (o.lat != null) AMB.lat = +o.lat; if (o.lng != null) AMB.lng = +o.lng; if (o.pitch != null) AMB.pitch = +o.pitch;
    if (on) {
      W.__ISX_CINE = { on: true, labels: 'none', ambient: true };
      HTML.classList.add('isx-cine', 'isx-ambient'); HTML.setAttribute('data-cine-labels', 'none');
      if (G && AMB.started) { setNow({ lat: AMB.lat, altitude: ambAlt(), pitch: AMB.pitch }); }
      else if (G) { AMB.seen = AMB.seen || (Date.now() - 2000); }
    } else {
      W.__ISX_CINE = null; HTML.classList.remove('isx-cine', 'isx-ambient', 'isx-ambient-on'); HTML.removeAttribute('data-cine-labels');
      stopAmbient(G);
    }
    if (G) { tuneArcs(G); W.dispatchEvent(new Event('resize')); try { W.ISX.renderGlobe(false); } catch (e) { /* ignore */ } }
    return on;
  }
  function isAmbient() { return ambientOn(); }

  /* ---------- the clean view ---------- */
  function isCinematic() { return !!W.__ISX_CINE; }
  function setCinematic(on, opts) {
    on = !!on; opts = opts || {};
    var cur = W.__ISX_CINE, l = LABELS.indexOf(opts.labels) >= 0 ? opts.labels : (cur && cur.labels) || 'none';
    if (on) { if (ambientOn()) { stopAmbient(globeOf()); HTML.classList.remove('isx-ambient', 'isx-ambient-on'); } W.__ISX_CINE = { on: true, labels: l }; HTML.classList.add('isx-cine'); HTML.setAttribute('data-cine-labels', l); }
    else { var wasAmb = ambientOn(); W.__ISX_CINE = null; HTML.classList.remove('isx-cine', 'isx-ambient', 'isx-ambient-on'); HTML.removeAttribute('data-cine-labels'); if (wasAmb) stopAmbient(globeOf()); }
    var G = globeOf();
    if (G) {
      try { if (on && W.ISXP) ISXP.set('high', 'cinema'); } catch (e) { /* ignore */ }
      tuneArcs(G);
      W.dispatchEvent(new Event('resize'));
      setTimeout(function () {
        try { refit(G); if (W.RD3O && RD3O.go && (!W.RD3LOOK || RD3LOOK.look === 'original')) RD3O.go(); W.ISX.relabel && W.ISX.relabel(); W.ISX.renderGlobe(false); } catch (e) { /* ignore */ }
      }, 80);
    }
    return on;
  }

  /* ---------- wiring ---------- */
  var API = W.ISX_CINEMA = {
    setCamera: setCamera, getCamera: getCamera, setCinematic: setCinematic, isCinematic: isCinematic,
    ready: function () { return globeOf() && lastGlobe === globeOf() ? Promise.resolve(getCamera()) : new Promise(function (r) { readyWaiters.push(r); }); },
    /* the rim: ISX_CINEMA.rim({ on, alt, slate:[r,g,b], gold:[r,g,b], haloOpacity, haloPow, goldAmt, limbOpacity, limbPow, light:[x,y], glow }) (colours 0…1) */
    rim: function (o) {
      o = o || {}; var altChanged = o.alt != null && o.alt !== RIM.alt;
      for (var k in o) if (k in RIM || k === 'glow') RIM[k] = o[k];
      var G = globeOf(); if (!G) return RIM;
      if (RIM.on && !G.__cineRimOn) installRim(G);
      else if (G.__cineRim) { if (altChanged) buildRim(G); paintRim(G); if (!RIM.on) { try { G.__cineSA.call(G, false); } catch (e) { /* ignore */ } } }
      try { W.ISX.renderGlobe(false); } catch (e) { /* ignore */ }
      return RIM;
    }
  };
  API.setAmbient = setAmbient; API.isAmbient = isAmbient;
  API.fx = function (o) { o = o || {}; for (var k in o) if (k in FX) FX[k] = !!o[k]; var G = globeOf(); if (G) { syncTwi(G); try { W.ISX.renderGlobe(false); } catch (e) { /* ignore */ } ensureStars(); } return FX; };
  API.twilight = function (o) { o = o || {}; for (var k in o) if (k in TWI) TWI[k] = o[k]; var G = globeOf(); if (G) { syncTwi(G); try { W.ISX.renderGlobe(false); } catch (e) { /* ignore */ } } return TWI; };
  function attach(X) {
    if (apiOn) return; apiOn = true;
    X.setCamera = setCamera; X.getCamera = getCamera; X.setCinematic = setCinematic; X.isCinematic = isCinematic; X.setAmbient = setAmbient; X.isAmbient = isAmbient; X.cinema = API;
  }
  function enhance(G) {
    wrapPov(G); wrapUpdate(G); tuneArcs(G);
    installRim(G);
    texFix(G);
    if (W.__ISX_CINE && !ambientOn()) refit(G);
    wrapRings(G);
    if (!AMB.seen) AMB.seen = Date.now();
    lastGlobe = G;
    if (readyWaiters.length) { var w = readyWaiters; readyWaiters = []; w.forEach(function (r) { r(getCamera()); }); }
  }
  setInterval(function () {
    var X = W.ISX; if (!X) return; attach(X);
    var G = X.globe; if (!G) return;
    if (G !== lastGlobe) enhance(G);
    else { if (!G.__cineRimOn) installRim(G); texFix(G); }
    armGlow(X, G);
    try {
      cometsTick(G); syncTwi(G); ensureStars(); if (!AMB.raf) starShift();
      if (ambientOn() && !AMB.started && G === lastGlobe && X.booted && Date.now() - AMB.seen > 1800) startAmbient(G);   /* after the page's own opening move has settled (the globe is still hidden) */
    } catch (e) { /* the extras never break the globe */ }
  }, 250);
})();
