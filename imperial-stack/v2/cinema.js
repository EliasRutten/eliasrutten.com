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
   edge on the upper left) in place of globe.gl's flat blue atmosphere, and a soft glow under the flows (cinema.css hides the page's chrome). */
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
    ['halo', 'limb'].forEach(function (n) { if (st[n]) { G.scene().remove(st[n]); try { st[n].geometry.dispose(); st[n].material.dispose(); } catch (e) { /* ignore */ } st[n] = null; } });
    var rs = 1 + RIM.alt, xmax = Math.sqrt(1 - 1 / (rs * rs));
    st.halo = shell(k, 100 * rs, FRAG_HALO, 1, uniformsFor(100 * rs, RIM.haloOpacity, RIM.haloPow, xmax), -6, 'isx-rim-halo');
    G.scene().add(st.halo);
    if (!(W.ISXP && ISXP.tier === 'low')) { st.limb = shell(k, 101.4, FRAG_LIMB, 0, uniformsFor(101.4, RIM.limbOpacity, RIM.limbPow, 1), -5, 'isx-rim-limb'); G.scene().add(st.limb); }
    return true;
  }
  function paintRim(G) {
    var st = G.__cineRim; if (!st) return;
    [[st.halo, RIM.haloOpacity, RIM.haloPow], [st.limb, RIM.limbOpacity, RIM.limbPow]].forEach(function (a) {
      var m = a[0]; if (!m) return; var u = m.material.uniforms;
      u.uSlate.value = RIM.slate.slice(); u.uGold.value = RIM.gold.slice(); u.uOpacity.value = a[1]; u.uPow.value = a[2]; u.uGoldAmt.value = RIM.goldAmt; u.uLight.value = RIM.light.slice();
      m.visible = RIM.on;
    });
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
    var c = !!W.__ISX_CINE;
    try { G.arcCircularResolution(c ? 14 : 10).arcCurveResolution(c ? 160 : 96); } catch (e) { /* ignore */ }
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
  function glowOn() { return RIM.glow !== false && (!!W.__ISX_CINE || !(W.ISXP && ISXP.tier === 'low')); }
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
    glowLayer = true; X.globeLayer(haloLayer);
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
    var o = G.pointOfView;
    G.pointOfView = function (pov) { if (arguments.length && pov && typeof pov === 'object') { stopTween(); clearPitch(); } return o.apply(G, arguments); };
    try { G.controls().addEventListener('start', stopTween); } catch (e) { /* ignore */ }
  }

  /* ---------- the clean view ---------- */
  function isCinematic() { return !!W.__ISX_CINE; }
  function setCinematic(on, opts) {
    on = !!on; opts = opts || {};
    var cur = W.__ISX_CINE, l = LABELS.indexOf(opts.labels) >= 0 ? opts.labels : (cur && cur.labels) || 'none';
    if (on) { W.__ISX_CINE = { on: true, labels: l }; HTML.classList.add('isx-cine'); HTML.setAttribute('data-cine-labels', l); }
    else { W.__ISX_CINE = null; HTML.classList.remove('isx-cine'); HTML.removeAttribute('data-cine-labels'); }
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
  function attach(X) {
    if (apiOn) return; apiOn = true;
    X.setCamera = setCamera; X.getCamera = getCamera; X.setCinematic = setCinematic; X.isCinematic = isCinematic; X.cinema = API;
  }
  function enhance(G) {
    wrapPov(G); wrapUpdate(G); tuneArcs(G);
    installRim(G);
    texFix(G);
    if (W.__ISX_CINE) refit(G);
    lastGlobe = G;
    if (readyWaiters.length) { var w = readyWaiters; readyWaiters = []; w.forEach(function (r) { r(getCamera()); }); }
  }
  setInterval(function () {
    var X = W.ISX; if (!X) return; attach(X);
    var G = X.globe; if (!G) return;
    if (G !== lastGlobe) enhance(G);
    else { if (!G.__cineRimOn) installRim(G); texFix(G); }
    armGlow(X, G);
  }, 250);
})();
