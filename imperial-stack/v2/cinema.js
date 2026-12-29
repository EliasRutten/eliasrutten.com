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
                  HOME-1 (19 Dec 2026): ?lat= and ?pitch= set the camera's angle, and the page that frames it can switch the step, pause and resume it by postMessage (see ambTell).
     ISX.setAmbient(on, { rate, altitude, lat, lng, pitch })   ISX.isAmbient()
     CINE-3 (18 Dec 2026): a 300 ms cross-fade between steps with the other steps' flows left as a 7% ghost, flow volume in the arcs' weight and light,
                  far-limb dimming, a swell at the hero hubs when a major corridor's comet arrives, and a faint colour-matched glow where major arcs land
                  (ISX_CINEMA.finish({ crossfade, ghost, ms, volume, limb, swell, bounce }))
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
    glowLayer = true; X.globeLayer(volumeLayer); X.globeLayer(haloLayer); X.globeLayer(hubLayer); X.globeLayer(ambientLayer); X.globeLayer(finLayer);   /* CINE-3: volume weights before the glow twins are made; the cross-fade and the ghosts after everything else */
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
      m.__comet = 1; if (m.__fin) { m.__fin = 0; finPatchMat(m); } m.needsUpdate = true; n++;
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
  var AMB = { rate: 1.5, alt: 2.4, lat: 24, lng: -30, pitch: 4, started: false, on: false, vis: true, hold: false, raf: 0, last: 0, seen: 0, io: null, hooked: false };
  function ambParams() {
    var q = null; try { q = new URLSearchParams(W.location.search); } catch (e) { /* ignore */ }
    var get = function (k, d, lo, hi) { var v = q ? parseFloat(q.get(k)) : NaN; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
    AMB.rate = get('rate', AMB.rate, .2, 4); AMB.alt = get('alt', AMB.alt, 1.6, 4.5);
    AMB.lat = get('lat', AMB.lat, -60, 75); AMB.pitch = get('pitch', AMB.pitch, -30, 30);   /* HOME-1: ?lat= and ?pitch= frame the background from higher up */
  }
  function ambAlt() {   /* a tall, narrow frame needs the camera further off, as the page's own steps do */
    var h = D.getElementById('isx-globe'), w = h ? h.clientWidth : W.innerWidth, t = h ? h.clientHeight : W.innerHeight, asp = w / Math.max(1, t), k = asp < .95 ? .95 / asp : 1;
    return (1 + AMB.alt) * k - 1;
  }
  function ambSync() {
    AMB.on = AMB.started && AMB.vis && !AMB.hold && !D.hidden && !reduced();
    var G = globeOf(); if (!G || !AMB.started) return;
    try { if (AMB.vis && !AMB.hold && !D.hidden) G.resumeAnimation(); else G.pauseAnimation(); } catch (e) { /* ignore */ }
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
    nextFrame().then(function () { setTimeout(function () { HTML.classList.add('isx-ambient-on'); ambTell('ready'); }, 500); });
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
  /* HOME-1 (19 Dec 2026): the homepage holds this background in a frame of its own address and talks to it with postMessage.
     In:  { isx: 'ambient', hash: '#globe' | '#circuit/NN' }  shows that step of the Circuit and turns the globe to face it
          { isx: 'ambient', paused: true | false }            holds or resumes the turn and the drawing
          { isx: 'ambient', ping: true }                      asks for the state
     Out: { isx: 'ambient', state: 'ready' | 'step' | 'loading', step: n }
     Only the parent page, only from this site's own address, and only while the background is on. */
  function ambTell(what) {
    try { if (W.parent && W.parent !== W) W.parent.postMessage({ isx: 'ambient', state: what, step: W.ISX ? W.ISX.step : 0 }, W.location.origin); } catch (e) { /* ignore */ }
  }
  function ambGo(hash) {
    var X = W.ISX; if (!X || !X.booted || X.view !== 'map' || !AMB.started) return;
    var m = /^#\/?(globe|circuit)(?:\/(\d{1,2}))?\/?$/i.exec(hash); if (!m) return;
    var n = m[2] ? +m[2] : 0, S = X.steps; if (!S || !(n >= 0 && n < S.length)) return;
    if (n !== X.step) { try { X.stopPlay(); } catch (e) { /* ignore */ } X.setStep(n); }
    var s = S[n];
    if (n > 0 && s && s.pov && !reduced()) { try { setCamera({ lng: s.pov.lng }, 1600); } catch (e) { /* ignore */ } }
    ambTell('step');
  }
  W.addEventListener('message', function (e) {
    if (e.origin !== W.location.origin || e.source !== W.parent || e.source === W || !ambientOn()) return;
    var d = e.data; if (!d || d.isx !== 'ambient') return;
    if (d.paused != null) { AMB.hold = !!d.paused; ambSync(); }
    if (typeof d.hash === 'string') ambGo(d.hash);
    if (d.ping) ambTell(AMB.started && HTML.classList.contains('isx-ambient-on') ? 'ready' : 'loading');
  });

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

  /* ---------- CINE-3 (18 Dec 2026): the finishing touches ---------- */
  /* 1  cross-fade     a step's flows fade in over FIN.ms (300) while the last step's fade out; while one step is shown the other steps' flows stay as a ghost (FIN.ghost, 7%)
     2  volume         stroke and core light follow the flow's dollar volume against every step's (ISX.flows(key)[i].v), a refined ±15 %, no labels needed
     3  far limb       arc alpha and light ease off towards the horizon edge of the sphere (view angle, in the arc's own shader: uLimbK, uLimbFloor)
     4  reception      a restrained, brief swell of the hub's surface glow when a comet of a major corridor arrives at Wall Street, Hsinchu, Seoul, Tokyo or Eindhoven
     5  bounce         a whisper of colour-matched light on the surface where a major arc lifts off or lands
     Every part is a switch: ISX_CINEMA.finish({ crossfade, ghost, ms, volume, limb, swell, bounce }) (ghost 0 = none). No part touches the comets' pace. */
  var FIN = { crossfade: true, ghost: .07, ghostMax: 40, ms: 300, volume: true, limb: true, swell: true, bounce: true, floor: .42, floorPhone: .3,
    key: null, t0: -1e9, last: [], outs: [], want: {}, anch: {}, arr: [], data: null, pend: false, fc: null, fcSteps: null, vr: null, raf: 0, lastT: 0, mode: -1, settled: true, lightFlag: null };
  var ANCH_R = 6 * DEG0();
  function DEG0() { return Math.PI / 180; }
  function now0() { return (W.performance && performance.now) ? performance.now() : Date.now(); }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease5(k) { k = clamp01(k); return k * k * k * (k * (k * 6 - 15) + 10); }
  function rgbParse(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || ''); if (m) { var p = m[1].split(','); return [+p[0], +p[1], +p[2], p.length > 3 ? parseFloat(p[3]) : 1]; }
    m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c || '').trim()); if (!m) return null;
    var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1], n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255, 1];
  }
  function rgbaOf(p, a) { return 'rgba(' + Math.round(p[0]) + ',' + Math.round(p[1]) + ',' + Math.round(p[2]) + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }
  function liftCol(col, t, aMul) {   /* t of the way to a warm white, alpha × aMul (at most 1) */
    var p = rgbParse(col); if (!p) return col;
    return rgbaOf([p[0] + (255 - p[0]) * t, p[1] + (247 - p[1]) * t, p[2] + (232 - p[2]) * t], p[3] * aMul);
  }
  function hubIdx(ll) {   /* which hero hub (within 4.5 degrees) a point is, or -1 */
    var best = -1, bd = 4.5 * DEG, la = ll[0] * DEG, lo = ll[1] * DEG;
    HUBS.forEach(function (h, i) { var a = h.ll[0] * DEG, b = h.ll[1] * DEG, c = Math.sin(la) * Math.sin(a) + Math.cos(la) * Math.cos(a) * Math.cos(lo - b), d = Math.acos(Math.max(-1, Math.min(1, c))); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function akey(ll) { return Math.round(ll[0]) + ',' + Math.round(ll[1]); }

  /* flows of a step with their dollar volumes (cached; an empty answer is not kept, the page's data may not be there yet) */
  function flowList(key) {
    var X = W.ISX; if (!X) return [];
    if (FIN.fcSteps !== X.steps) { FIN.fcSteps = X.steps; FIN.fc = {}; FIN.vr = null; }
    if (FIN.fc[key]) return FIN.fc[key];
    var out = []; try { out = X.flows(key) || []; } catch (e) { out = []; }
    if (out.length) FIN.fc[key] = out;
    return out;
  }
  function volRange() {
    var X = W.ISX; if (!X) return null;
    if (FIN.vr) return FIN.vr;
    var hi = 0; (X.steps || []).forEach(function (s) { flowList(s.key).forEach(function (f) { if (f.v > hi) hi = f.v; }); });
    if (!(hi > 20)) return null;
    return (FIN.vr = [20, hi]);
  }
  function volW(v) { var r = volRange(); if (!r || !(v > 0)) return null; return clamp01(Math.log(v / r[0]) / Math.log(r[1] / r[0])); }

  /* ---- the arc shader: a fade uniform and the far-limb attenuation, added to whichever fragment shader the arc has (the library's or the comet's) ---- */
  var FIN_DECL = 'uniform float uFade; uniform float uLimbK; uniform float uLimbFloor; uniform float uLimbDark; varying vec3 vFinP;\n' +
    'float finDepth() {\n' +
    '  float L = length(cameraPosition);\n' +
    '  float cd = dot(normalize(vFinP), cameraPosition / L);\n' +
    '  float t = (cd - 100.0 / L) / (1.0 - 100.0 / L);\n' +
    '  return mix(1.0, mix(uLimbFloor, 1.0, smoothstep(-0.14, 0.40, t)), uLimbK);\n}\n';
  var FIN_TAIL = '  float fd = finDepth(); gl_FragColor.a *= fd * uFade; gl_FragColor.rgb *= mix(1.0, mix(0.78, 1.0, fd), uLimbDark);\n';
  function limbFloor() { return W.innerWidth < 761 ? FIN.floorPhone : FIN.floor; }
  function finPatchMat(m) {
    if (!m || !m.isShaderMaterial || !m.uniforms || !m.uniforms.dashSize) return false;
    var vs = m.vertexShader, fs = m.fragmentShader, ok = vs.indexOf('vFinP') >= 0;
    if (!ok && vs.indexOf('vColor = color;') >= 0) { vs = 'varying vec3 vFinP;\n' + vs.replace('vColor = color;', 'vColor = color; vFinP = (modelMatrix * vec4(position, 1.0)).xyz;'); m.vertexShader = vs; ok = true; }
    if (!ok) return false;
    if (fs.indexOf('uFade') < 0) { var i = fs.lastIndexOf('}'); if (i < 0) return false; m.fragmentShader = FIN_DECL + fs.slice(0, i) + FIN_TAIL + fs.slice(i); }
    var u = m.uniforms;
    if (!u.uFade) u.uFade = { value: 1 };
    if (!u.uLimbK) u.uLimbK = { value: FIN.limb ? 1 : 0 };
    if (!u.uLimbFloor) u.uLimbFloor = { value: limbFloor() };
    if (!u.uLimbDark) u.uLimbDark = { value: lightPal() ? 0 : 1 };
    m.__fin = 1; m.needsUpdate = true; return true;
  }
  function matOf(o) { return o && o.children && o.children[0] && o.children[0].material || null; }

  /* ---- 2. volume: the weights, then a refined stroke and light ---- */
  function volumeLayer(G) {
    if (!FIN.volume || !G || !G.arcs || G.rev || !G.step) return;
    var list = flowList(G.step.key); if (!list.length) return;
    var map = {}; list.forEach(function (f) { map[f.from + '>' + f.to] = f; });
    G.arcs.forEach(function (a) {
      var f = map[a.from + '>' + a.to]; if (!f || a.__halo) return;
      var w = f.v != null ? volW(f.v) : null; if (w == null) w = .3;
      a.__w = w;
      a.stroke = a.stroke * (.88 + .30 * w);
      if (Array.isArray(a.color)) a.color = [liftCol(a.color[0], .06 * w, .88 + .22 * w), liftCol(a.color[1], .20 * w, .92 + .12 * w)];
      else a.color = liftCol(a.color, .14 * w, .9 + .15 * w);
    });
  }

  /* ---- 1. the cross-fade and the ghost of the other steps ---- */
  function fadeVal(a, t) {   /* an arc's fade factor now */
    if (a.__ghost) return FIN.ghost;
    var e = ease5((t - FIN.t0) / FIN.ms);
    if (a.__out) return (a.__o0 == null ? 1 : a.__o0) * (1 - e);
    if (a.__in) return e;
    return 1;
  }
  function ghostArcs(G, cur) {
    var X = W.ISX, key = G.step && G.step.key;
    if (!(FIN.ghost > 0) || !X || G.rev || X.view !== 'map' || lowTier() || !key || key === 'all' || key === 'mall' || key === 'opening') return [];   /* 'opening': the one-minute argument draws only the flows it speaks of (v2/welcome.js) */
    var seen = {}, out = [], LL = X.data && X.data.LL; if (!LL) return [];
    cur.forEach(function (a) { seen[a.from + '>' + a.to] = 1; });
    (X.steps || []).forEach(function (st) {
      if (!st || st.key === key || st.key === 'all' || st.key === 'mall') return;
      var c = rgbParse(st.c) || [228, 235, 241, 1], col = rgbaOf(c, .9);
      flowList(st.key).forEach(function (f) {
        var id = f.from + '>' + f.to; if (seen[id] || !LL[f.from] || !LL[f.to]) return; seen[id] = 1;
        out.push({ s: LL[f.from], e: LL[f.to], color: [col, col], stroke: Math.max(.3, (.12 + .95 * (f.k || .3)) * .8), dl: 1, dg: 0, ig: 0, time: 0, label: '', from: f.from, to: f.to, track: 1, on: true, __ghost: 1, __gk: (f.v || 0) + 1e3 * (f.k || 0) });
      });
    });
    out.sort(function (x, y) { return y.__gk - x.__gk; });
    return out.slice(0, FIN.ghostMax);   /* the strongest 40: a ghost is a whisper, not a second picture to draw */
  }
  function finLayer(G) {
    if (!G || !G.arcs) return;
    var t = now0(), key = G.rev ? 'rev' : (G.step && G.step.key) || '', arcs = G.arcs;
    if (FIN.key !== null && key !== FIN.key && FIN.crossfade && !reduced()) {
      var outs = [];
      FIN.last.concat(FIN.outs).forEach(function (a) { if (outs.indexOf(a) >= 0) return; var v = fadeVal(a, t); if (v > .03) { a.__o0 = v; outs.push(a); } });
      outs.forEach(function (a) { a.__out = 1; a.__in = 0; });
      FIN.outs = outs; FIN.t0 = t; FIN.settled = false;
    }
    FIN.key = key;
    var fading = FIN.crossfade && !reduced() && (t - FIN.t0) < FIN.ms;
    if (fading) { arcs.forEach(function (a) { a.__in = 1; a.__out = 0; }); FIN.outs.forEach(function (a) { if (arcs.indexOf(a) < 0) arcs.push(a); }); }
    else { FIN.outs.forEach(function (a) { a.__out = 0; a.__in = 0; }); FIN.outs = []; arcs.forEach(function (a) { a.__in = 0; a.__out = 0; }); }
    var live = arcs.filter(function (a) { return !a.__out; });
    FIN.last = live.slice();
    ghostArcs(G, live).forEach(function (g) { arcs.push(g); });
    /* the anchors: where the major corridors lift off and land (the surface glow and the hubs' swell are drawn from this) */
    var want = {}, inFlux = false;
    live.forEach(function (a) {
      if (a.__halo || a.__ghost || a.__w == null || a.__w < .5) return;
      [a.s, a.e].forEach(function (ll) { var k = akey(ll), r = want[k]; if (!r || a.__w > r.w) want[k] = { ll: ll, w: a.__w, col: rgbParse(Array.isArray(a.color) ? a.color[0] : a.color) || [200, 215, 235, 1], hub: hubIdx(ll) }; });
    });
    FIN.want = want;
  }

  /* ---- 4 and 5: the surface glow and the hubs' reception swell ---- */
  var FIN_AV = 'varying vec3 vO; void main(){ vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  var FIN_AF = 'uniform vec3 uCol; uniform float uI; uniform float uR; varying vec3 vO;\n' +
    'void main(){ float a = acos(clamp(vO.y / length(vO), -1.0, 1.0)); float g = 1.0 - smoothstep(0.0, uR, a); g *= g; gl_FragColor = vec4(uCol, g * uI); }';
  function finGeo(k) { return FIN.geo || (FIN.geo = new k.Geo(100.8, 40, 6, 0, Math.PI * 2, 0, ANCH_R)); }
  function mkAnchor(G, k, ent) {
    var u = { uCol: { value: [1, 1, 1] }, uI: { value: 0 }, uR: { value: .04 } };
    var mat = new k.Shader({ uniforms: u, vertexShader: FIN_AV, fragmentShader: FIN_AF, transparent: true, depthWrite: false, blending: lightPal() ? 1 : 2 });
    var mesh = new k.Mesh(finGeo(k), mat);
    mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.raycast = function () { }; mesh.name = 'isx-anchor-glow'; mesh.visible = false;
    var V = mesh.position.constructor, p = G.getCoords(ent.ll[0], ent.ll[1], 0), n = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z) || 1;
    mesh.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(p.x / n, p.y / n, p.z / n));
    G.scene().add(mesh);
    return { mesh: mesh, u: u, lv: 0, tgt: 1, w: ent.w, col: ent.col, hub: ent.hub, t0: -1e9, amp: 0, ll: ent.ll };
  }
  function envOf(a, t) { var s = (t - a.t0) / 1000; if (s < 0) return 0; return a.amp * (s < .14 ? ease5(s / .14) : Math.exp(-(s - .14) / .38)); }
  function syncAnchors(G, t, dt) {
    var k = borrow(G), on = k && !lowTier() && (FIN.bounce || FIN.swell), light = lightPal();
    var want = on ? FIN.want : {}, key;
    for (key in want) { var ent = want[key], a = FIN.anch[key]; if (!a) { a = FIN.anch[key] = mkAnchor(G, k, ent); } a.tgt = 1; a.w = ent.w; a.col = ent.col; a.hub = ent.hub; }
    var f = 1 - Math.exp(-dt / .11), n = 0;
    for (key in FIN.anch) {
      var an = FIN.anch[key]; if (!want[key]) an.tgt = 0;
      an.lv += (an.tgt - an.lv) * f;
      var env = FIN.swell && !reduced() ? envOf(an, t) : 0, base = FIN.bounce ? (.075 + .09 * an.w) * (light ? .8 : 1) : 0, c = an.col;
      if (an.lv < .01 && an.tgt === 0 && env < .005) { an.mesh.visible = false; an.lv = 0; continue; }
      var amb = ambientOn() ? 1.3 : 1, r = (1.5 + 2.3 * an.w) * (an.hub >= 0 ? 1.25 : 1) * amb * DEG * (1 + .22 * env);
      an.u.uCol.value = [(c[0] + (255 - c[0]) * .22) / 255, (c[1] + (247 - c[1]) * .22) / 255, (c[2] + (232 - c[2]) * .22) / 255];
      an.u.uI.value = an.lv * (base + env * .5); an.u.uR.value = Math.min(ANCH_R, r);
      an.mesh.material.blending = light ? 1 : 2;
      an.mesh.visible = an.u.uI.value > .004; n++;
    }
    FIN.nAnch = n;
  }
  function rebuildArrivals(data) {   /* the comets of a major corridor that end at a hero hub */
    var arr = [];
    for (var i = 0; i < data.length; i++) {
      var d = data[i]; if (d.track || d.__halo || d.__ghost || d.__out || d.__w == null || d.__w < .45 || !(d.time > 0)) continue;
      if (hubIdx(d.e) < 0) continue;
      arr.push({ d: d, key: akey(d.e), w: d.__w, ph: null });
    }
    FIN.arr = arr;
  }
  function arrivals(t) {
    if (!FIN.swell || reduced() || lowTier()) return;
    for (var i = 0; i < FIN.arr.length; i++) {
      var r = FIN.arr[i], o = r.d.__threeObjArc, m = matOf(o), u = m && m.uniforms; if (!u || !u.dashTranslate) continue;
      var P = u.dashSize.value + u.gapSize.value; if (!(P > 0)) continue;
      var ph = ((((u.dashTranslate.value - u.dashOffset.value) % P) + P) % P) / P;
      if (r.ph != null && r.ph - ph > .5) {   /* the phase wrapped: a head has just reached the end of its flow */
        var a = FIN.anch[r.key]; if (a && a.tgt) { var amp = .16 + .24 * r.w, cur = envOf(a, t); a.amp = Math.max(cur, amp); a.t0 = t; }
      }
      r.ph = ph;
    }
  }

  /* ---- the frame loop: patches new arcs the frame after they exist, sets the fades, and runs the glow ---- */
  function finStep(G, t, dt) {
    var data = G.arcsData && G.arcsData() || [], fresh = false;
    if (data !== FIN.data || FIN.pend) {
      var miss = 0;
      for (var i = 0; i < data.length; i++) {
        var d = data[i], o = d.__threeObjArc; if (!o) { miss++; continue; }
        if (!o.__finOk) { o.__finOk = 1; fresh = true; }
      }
      if (fresh) { try { cometPatch(G); } catch (e) { /* ignore */ } }
      for (var j = 0; j < data.length; j++) { var oj = data[j].__threeObjArc, mj = matOf(oj); if (mj && !mj.__fin) finPatchMat(mj); }
      if (data !== FIN.data) rebuildArrivals(data);
      FIN.data = data; FIN.pend = miss > 0; fresh = true;
    }
    var fading = (t - FIN.t0) < FIN.ms + 40;
    if (fresh || fading || !FIN.settled || FIN.mode !== 0) {
      for (var k = 0; k < data.length; k++) {
        var dk = data[k], ok = dk.__threeObjArc; if (!ok) continue;
        var mk = matOf(ok), u = mk && mk.uniforms; if (!u || !u.uFade) continue;
        var v = fadeVal(dk, t); u.uFade.value = v; ok.visible = v > .004;
      }
      FIN.mode = 0;
      if (!fading && !FIN.settled) {   /* the fade is over: the last step's flows leave the scene (a hidden flow could still answer the pointer) */
        FIN.settled = true; FIN.outs = [];
        var keep = data.filter(function (x) { return !x.__out; });
        if (keep.length !== data.length) { try { G.arcsData(keep); } catch (e) { /* ignore */ } }
      }
    }
    var lp = lightPal() ? 0 : 1;
    if (lp !== FIN.lightFlag) { FIN.lightFlag = lp; for (var q = 0; q < data.length; q++) { var mq = matOf(data[q].__threeObjArc), uq = mq && mq.uniforms; if (uq && uq.uLimbDark) uq.uLimbDark.value = lp; } }
    arrivals(t);
    syncAnchors(G, t, dt);
  }
  function finFrame() {
    /* EN-6 (19 Dec 2026): another tab is open (the order, the Machinery): the Circuit's globe is not on screen, so its finishing loop stops; it starts again with the view */
    if (W.ISX && W.ISX.view && W.ISX.view !== 'map' && !ambientOn()) { FIN.raf = 0; FIN.lastT = 0; if (!FIN.bound && W.ISX.on) { FIN.bound = true; W.ISX.on('view', function () { if (!FIN.raf) FIN.raf = W.requestAnimationFrame(finFrame); }); } if (FIN.bound) return; }
    FIN.raf = W.requestAnimationFrame(finFrame);
    var G = globeOf(); if (!G || D.hidden) { FIN.lastT = 0; return; }
    if (ambientOn() && !AMB.on && AMB.started) return;
    var t = now0(), dt = FIN.lastT ? Math.min(.25, (t - FIN.lastT) / 1000) : .016; FIN.lastT = t;
    try { finStep(G, t, dt); } catch (e) { /* the finishing touches never break the globe */ }
  }
  function finInstall(G) {   /* once per globe: a quick look at new arcs the moment the page hands them over */
    if (G.__cineFin) return; G.__cineFin = 1;
    var o = G.arcsData.bind(G);
    G.arcsData = function (d) { var r = o.apply(null, arguments); if (arguments.length) { FIN.pend = true; FIN.data = null; [0, 6, 16].forEach(function (ms) { setTimeout(function () { var T = now0(); try { finStep(G, T, .016); } catch (e) { /* ignore */ } }, ms); }); } return r; };
    if (!FIN.raf) FIN.raf = W.requestAnimationFrame(finFrame);
  }
  function finSwitches(o) {
    o = o || {}; for (var k in o) if (k in FIN && typeof FIN[k] !== 'object') FIN[k] = typeof FIN[k] === 'boolean' ? !!o[k] : +o[k];
    var G = globeOf(); if (G) {
      var d = G.arcsData && G.arcsData() || [];
      for (var i = 0; i < d.length; i++) { var u = matOf(d[i].__threeObjArc); u = u && u.uniforms; if (u && u.uLimbK) { u.uLimbK.value = FIN.limb ? 1 : 0; u.uLimbFloor.value = limbFloor(); } }
      FIN.mode = -1; try { W.ISX.renderGlobe(false); } catch (e) { /* ignore */ }
    }
    return FIN;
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
  API.setAmbient = setAmbient; API.isAmbient = isAmbient; API.finish = finSwitches; API._fin = function () { return FIN; };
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
    wrapRings(G); finInstall(G);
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
