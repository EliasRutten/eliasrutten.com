/* STORY-CINE (20 Dec 2026) · the story's globe brought in line with the Circuit's cinematic pass (v2/cinema.js, CINE-1 to CINE-3, 18 Dec).
   Loaded after globe.gl and before app.js. It wraps the Globe factory so it can hold the story's globe the moment app.js makes it, and
   changes nothing in the story's own logic (scenes, camera, flows shown and hidden, labels). What it brings over, for every reader:

     picture    the same NASA Black Marble night picture as the Circuit (8,192 px; a 4,096 px copy where the graphics chip cannot hold that),
                sampled at full anisotropy, lit cooler and calmer than the Circuit (×0.81 / 0.89 / 1.11, the sea #0a1a33 at 0.7; QW-1, 22 Dec: halfway
                between the Circuit's light and a cool one, so the lights no longer outshine the flows in the close views)
     rim        the Fresnel rim in place of globe.gl's flat blue air: a thin slate-blue halo and limb, a trace of warm gold on the upper left
     twilight   the grazing light on one side: a sheen on the dark sea and a soft band where the light gives way
     grid       the Circuit's graticule colour (#7fb4e6 at 0.1)
     land       the Circuit's quiet land and coasts (base.css, body[data-globe="mix"]); the story's own lit countries are unchanged
     comets     every moving mark on a flow gets a bright head and a fading tail (the same shader as the Circuit's)
     glow       a wider, fainter twin under every strong flow, shown and hidden with it
     far limb   flows ease off towards the globe's edge
     hubs       two slow breathing rings on Wall Street, Hsinchu, Seoul, Tokyo and Eindhoven
     landings   a faint colour-matched glow on the surface where a major flow lifts off or lands

   Not brought over: the Circuit's step cross-fade and ghosts (the story grows and hides its own flows), the starfield and the ambient
   background (the Circuit's clean view only). Under reduced motion the rings stay off. Switch it all off with ?cine=0. */
(function () {
  'use strict';
  var W = window, D = document;
  var OFF = /[?&]cine=0\b/.test(location.search);
  if (OFF || typeof W.Globe !== 'function') return;
  D.documentElement.classList.add('story-cine');   /* now, before app.js reads the land's colours from the sheets */
  var RM = /[?&]rm=1\b/.test(location.search) || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PHONE = W.innerWidth <= 640;
  var LIGHT = { tex: [.81, .89, 1.11], sea: '#0a1a33', seaK: .7, grat: '#7fb4e6', gratA: .1 };
  var STORY_TEX = /earth-night-4k\.jpg$/;   /* the story's own picture (pass3/vendor/…), replaced by the Circuit's */
  var DEG = Math.PI / 180;

  /* ---------- the rim, the limb and the twilight (v2/cinema.js, verbatim shaders) ---------- */
  var RIM = { alt: .17, slate: [.18, .30, .52], gold: [.88, .68, .38], haloOpacity: .5, haloPow: 2.7, goldAmt: .5, limbOpacity: .24, limbPow: 3.4, light: [-.6, .55] };
  var TWI = { opacity: .26, slate: [.22, .36, .62], gold: [.93, .74, .44], light: [-.55, .42, -.62], radius: 100.7 };
  var VERT = 'varying vec3 vNw; varying vec3 vPw;\n' +
    'void main(){ vNw = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vPw = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }';
  var FRAG_HEAD = 'uniform vec3 uSlate; uniform vec3 uGold; uniform float uOpacity; uniform float uPow; uniform float uGoldAmt; uniform vec2 uLight; uniform float uXmax;\n' +
    'varying vec3 vNw; varying vec3 vPw;\n';
  var FRAG_HALO = FRAG_HEAD + 'void main(){\n' +
    '  vec3 N = normalize(vNw); vec3 V = normalize(cameraPosition - vPw);\n' +
    '  float t = clamp(max(0.0, -dot(N, V)) / uXmax, 0.0, 1.0);\n' +
    '  float body = pow(t, uPow), hair = pow(t, uPow * 4.0);\n' +
    '  vec3 Nv = normalize((viewMatrix * vec4(N, 0.0)).xyz);\n' +
    '  float lit = clamp(dot(normalize(Nv.xy + 1e-4), normalize(uLight)) * 0.5 + 0.5, 0.0, 1.0);\n' +
    '  float gold = uGoldAmt * mix(0.2, 1.0, lit) * smoothstep(0.6, 1.0, t);\n' +
    '  gl_FragColor = vec4(mix(uSlate, uGold, gold), (body * 0.5 + hair * 0.5) * uOpacity);\n}';
  var FRAG_LIMB = FRAG_HEAD + 'void main(){\n' +
    '  vec3 N = normalize(vNw); vec3 V = normalize(cameraPosition - vPw);\n' +
    '  float d = clamp(dot(N, V), 0.0, 1.0);\n' +
    '  float f = pow(1.0 - d, uPow) * smoothstep(0.0, 0.1, d);\n' +
    '  vec3 Nv = normalize((viewMatrix * vec4(N, 0.0)).xyz);\n' +
    '  float lit = clamp(dot(normalize(Nv.xy + 1e-4), normalize(uLight)) * 0.5 + 0.5, 0.0, 1.0);\n' +
    '  float gold = uGoldAmt * mix(0.15, 1.0, lit) * smoothstep(0.7, 1.0, 1.0 - d);\n' +
    '  gl_FragColor = vec4(mix(uSlate, uGold, gold), f * uOpacity);\n}';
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

  /* ---------- the flows: comets, far limb (v2/cinema.js) ---------- */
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
  var FIN_DECL = 'uniform float uLimbK; uniform float uLimbFloor; varying vec3 vFinP;\n' +
    'float finDepth() {\n' +
    '  float L = length(cameraPosition);\n' +
    '  float cd = dot(normalize(vFinP), cameraPosition / L);\n' +
    '  float t = (cd - 100.0 / L) / (1.0 - 100.0 / L);\n' +
    '  return mix(1.0, mix(uLimbFloor, 1.0, smoothstep(-0.14, 0.40, t)), uLimbK);\n}\n';
  var FIN_TAIL = '  float fd = finDepth(); gl_FragColor.a *= fd; gl_FragColor.rgb *= mix(0.78, 1.0, fd);\n';

  /* ---------- the hubs (the Circuit's five) ---------- */
  var HUBS = [
    { ll: [40.706, -74.009], r: 2.3 }, { ll: [24.80, 120.97], r: 1.8 }, { ll: [37.57, 126.98], r: 1.8 }, { ll: [35.68, 139.69], r: 2.0 }, { ll: [51.44, 5.47], r: 1.5 }
  ];

  var G = null, K = null, low = false, arcsIn = null, twins = [], sig = null, pend = 0, anch = {}, last = 0, n = 0;

  /* ---------- hold the globe as app.js makes it ---------- */
  W.STORY_CINE = { globe: function () { return G; }, borrow: function () { return G ? borrow() : null; }, low: function () { return low; } };   /* for story/beats.js */
  var G0 = W.Globe;
  var wrapped = function () {
    var f = G0.apply(this, arguments);
    if (typeof f !== 'function') return f;
    var g = function (el) { var inst = f.apply(this, arguments); try { hook(inst || f); } catch (e) { console.warn('story cinema: not applied', e); } return inst; };
    for (var k in f) { try { g[k] = f[k]; } catch (e) { /* ignore */ } }
    return g;
  };
  for (var k0 in G0) { try { wrapped[k0] = G0[k0]; } catch (e) { /* ignore */ } }
  W.Globe = wrapped;

  function hook(g) {
    if (!g || G) return; G = g;
    try { var r = g.renderer(), gl = r.getContext(); low = !gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192 || (navigator.deviceMemory && navigator.deviceMemory <= 2); } catch (e) { low = true; }
    var TEX = '/imperial-stack/vendor/' + (low || PHONE ? 'earth-night-bm-4k.jpg' : 'earth-night-4k.jpg');
    /* the picture: the story asks for its own; it gets the Circuit's */
    var gi = g.globeImageUrl;
    g.globeImageUrl = function (u) { if (arguments.length && typeof u === 'string' && STORY_TEX.test(u)) return gi.call(g, TEX); return gi.apply(g, arguments); };
    /* the air: globe.gl's flat atmosphere stays off; the rim takes its place */
    var sa = g.showAtmosphere;
    g.showAtmosphere = function (v) { if (!arguments.length) return false; return sa.call(g, false); };
    /* the flows: a glow twin under every strong flow, added to what the story hands the globe */
    var ad = g.arcsData;
    g.arcsData = function (a) { if (!arguments.length) return ad.call(g); arcsIn = a; return ad.call(g, withTwins(a)); };
    requestAnimationFrame(tick);
  }

  /* ---------- the glow twins ---------- */
  function scaleA(col, k, cap, lift) {
    var m = /rgba?\(([^)]+)\)/.exec(col || ''); if (!m) return col;
    var p = m[1].split(','), a = p.length > 3 ? parseFloat(p[3]) : 1, L = lift || 0;
    var c = [0, 1, 2].map(function (i) { return Math.round(+p[i] + (255 - +p[i]) * L); });
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.min(cap, a * k).toFixed(3) + ')';
  }
  function withTwins(arr) {
    twins = [];
    if (low || !Array.isArray(arr)) return arr;
    arr.forEach(function (a) {
      if (!a || !(a.stroke >= .26) || /255,255,255/.test(String(a.color))) return;   /* not the hair-thin copies, not the white cores */
      var tr = !(a.time > 0), wide = tr ? 2.6 : 2.1, kk = tr ? .2 : .14, cap = tr ? .1 : .15;
      var h = {}; for (var x in a) h[x] = a[x];
      h.color = Array.isArray(a.color) ? [scaleA(a.color[0], kk, cap * .6, .4), scaleA(a.color[1], kk, cap, .4)] : scaleA(a.color, kk, cap, .4);
      h.stroke = a.stroke * wide + .06; h.__halo = 1; h.__par = a;
      twins.push(h);
    });
    return twins.concat(arr);   /* twins first: drawn under their flows */
  }
  function syncTwins() {
    for (var i = 0; i < twins.length; i++) {
      var t = twins[i], o = t.__threeObjArc, po = t.__par.__threeObjArc; if (!o) continue;
      var vis = !!(po && po.visible); if (o.visible !== vis) o.visible = vis;
      if (!vis) continue;
      var m = o.children[0], pm = po.children[0]; if (!m || !pm || !m.geometry || !pm.geometry) continue;
      var dr = pm.geometry.drawRange.count; if (m.geometry.drawRange.count !== dr) m.geometry.setDrawRange(0, dr);
    }
  }

  /* ---------- patches that need the scene ---------- */
  function borrow() {
    if (K) return K; var k = {};
    G.scene().traverse(function (o) {
      if (!o.isMesh) return; var m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!k.Mesh) k.Mesh = o.constructor;
      if (!k.Geo && o.geometry && o.geometry.type === 'SphereGeometry') k.Geo = o.geometry.constructor;
      if (!k.Shader && m && m.isShaderMaterial) k.Shader = m.constructor;
    });
    return (K = k.Mesh && k.Geo && k.Shader ? k : null);
  }
  function shell(radius, frag, side, u, order, name) {
    var mat = new K.Shader({ uniforms: u, vertexShader: VERT, fragmentShader: frag, transparent: true, depthWrite: false, side: side, blending: 2 });
    var mesh = new K.Mesh(new K.Geo(radius, 128, 64), mat);
    mesh.renderOrder = order; mesh.frustumCulled = false; mesh.name = name; mesh.raycast = function () { };
    G.scene().add(mesh); return mesh;
  }
  function rimU(opacity, pow, xmax) { return { uSlate: { value: RIM.slate.slice() }, uGold: { value: RIM.gold.slice() }, uOpacity: { value: opacity }, uPow: { value: pow }, uGoldAmt: { value: RIM.goldAmt }, uLight: { value: RIM.light.slice() }, uXmax: { value: xmax } }; }
  var rimDone = false;
  function buildRim() {
    if (rimDone || !borrow()) return; rimDone = true;
    var rs = 1 + RIM.alt, xmax = Math.sqrt(1 - 1 / (rs * rs));
    shell(100 * rs, FRAG_HALO, 1, rimU(RIM.haloOpacity, RIM.haloPow, xmax), -6, 'story-rim-halo');
    if (low) return;
    shell(101.4, FRAG_LIMB, 0, rimU(RIM.limbOpacity, RIM.limbPow, 1), -5, 'story-rim-limb');
    var L = TWI.light, nl = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]);
    shell(TWI.radius, FRAG_TWI, 0, { uSlate: { value: TWI.slate.slice() }, uGold: { value: TWI.gold.slice() }, uOpacity: { value: TWI.opacity }, uL: { value: [L[0] / nl, L[1] / nl, L[2] / nl] } }, -4, 'story-twilight');
  }
  var texDone = false;
  function material() {
    var m = G.globeMaterial(); if (!m) return;
    /* the story sets the picture's brightness (0.92 to 1 by height); the Circuit's light is laid over it */
    if (m.color && !m.color.__cine) { var c = m.color, o = c.setRGB; c.setRGB = function (r, g, b) { return o.call(c, r * LIGHT.tex[0], g * LIGHT.tex[1], b * LIGHT.tex[2]); }; c.__cine = 1; o.call(c, c.r * LIGHT.tex[0], c.g * LIGHT.tex[1], c.b * LIGHT.tex[2]); }
    if (m.emissive && (m.emissive.getHexString() !== LIGHT.sea.slice(1) || m.emissiveIntensity !== LIGHT.seaK)) { m.emissive.set(LIGHT.sea); m.emissiveIntensity = LIGHT.seaK; }
    var t = m.map; if (!texDone && t && t.image) { try { t.anisotropy = G.renderer().capabilities.getMaxAnisotropy(); t.needsUpdate = true; texDone = true; } catch (e) { /* ignore */ } }
  }
  var gratDone = false;
  function grid() {
    if (gratDone) return;
    G.scene().traverse(function (o) {
      if (gratDone || !o.isLineSegments || !o.material || o.material.vertexColors || (o.parent && o.parent.__data)) return;
      var p = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (!p || p.count < 2000) return;
      try { o.material.color.set(LIGHT.grat); o.material.opacity = LIGHT.gratA; o.material.transparent = true; o.material.needsUpdate = true; gratDone = true; } catch (e) { /* ignore */ }
    });
  }
  function patchArcs() {
    var cnt = 0;
    G.scene().traverse(function (o) {
      if (o.__globeObjType !== 'arc') return;
      var m = o.children && o.children[0] && o.children[0].material, d = o.__data || {};
      if (!m || !m.isShaderMaterial || !m.uniforms || !m.uniforms.dashSize || m.__scine) return;
      if (!(d.time > 0) || !(m.uniforms.gapSize.value > .05) || m.uniforms.dashSize.value > .2) { /* a still track: no comet */ }
      else {
        if (PHONE) { var ds = m.uniforms.dashSize.value, gs = m.uniforms.gapSize.value; m.uniforms.dashSize.value = ds * 1.6; m.uniforms.gapSize.value = Math.max(.02, gs - ds * .6); }
        m.fragmentShader = COMET_FRAG;
        m.uniforms.uHead = { value: d.__halo || /255,255,255/.test(String(d.color)) ? 0 : 1 };
        m.uniforms.uHeadLen = { value: PHONE ? .36 : .24 };
        m.uniforms.uTail = { value: 1.5 };
      }
      if (!low) {   /* the far limb */
        var vs = m.vertexShader, fs = m.fragmentShader;
        if (vs.indexOf('vFinP') < 0 && vs.indexOf('vColor = color;') >= 0) m.vertexShader = 'varying vec3 vFinP;\n' + vs.replace('vColor = color;', 'vColor = color; vFinP = (modelMatrix * vec4(position, 1.0)).xyz;');
        if (m.vertexShader.indexOf('vFinP') >= 0 && fs.indexOf('uLimbK') < 0) { var i = fs.lastIndexOf('}'); m.fragmentShader = FIN_DECL + fs.slice(0, i) + FIN_TAIL + fs.slice(i); m.uniforms.uLimbK = { value: 1 }; m.uniforms.uLimbFloor = { value: PHONE ? .3 : .42 }; }
      }
      m.__scine = 1; m.needsUpdate = true; cnt++;
    });
    return cnt;
  }

  /* ---------- the hubs' rings ---------- */
  var ringsOn = false;
  function rings() {
    if (ringsOn || low || RM) return; ringsOn = true;
    var data = [];
    HUBS.forEach(function (h) {
      data.push({ lat: h.ll[0], lng: h.ll[1], rgb: '232,196,128', peak: .4, r: h.r, speed: h.r / 5.2, period: 5200 });
      data.push({ lat: h.ll[0], lng: h.ll[1], rgb: '150,182,222', peak: .28, r: h.r * 1.75, speed: h.r * 1.75 / 7.8, period: 7800 });
    });
    G.ringsData(data).ringLat(function (d) { return d.lat; }).ringLng(function (d) { return d.lng; }).ringAltitude(.007)
      .ringColor(function (d) { return function (t) { var s = Math.sin(Math.PI * Math.min(1, Math.max(0, t))); return 'rgba(' + d.rgb + ',' + (d.peak * Math.pow(s, 1.35)).toFixed(3) + ')'; }; })
      .ringMaxRadius(function (d) { return d.r; }).ringPropagationSpeed(function (d) { return d.speed; }).ringRepeatPeriod(function (d) { return d.period; });
  }

  /* ---------- the landings: a faint glow where a major flow lifts off or lands ---------- */
  var AV = 'varying vec3 vO; void main(){ vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  var AF = 'uniform vec3 uCol; uniform float uI; uniform float uR; varying vec3 vO;\n' +
    'void main(){ float a = acos(clamp(vO.y / length(vO), -1.0, 1.0)); float g = 1.0 - smoothstep(0.0, uR, a); g *= g; gl_FragColor = vec4(uCol, g * uI); }';
  var AR = 6 * DEG, ageo = null;
  function rgbOf(c) { var m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; var p = m[1].split(','); return [+p[0], +p[1], +p[2]]; }
  function anchorsWanted() {
    var want = {};
    (arcsIn || []).forEach(function (a) {
      var f = a && a.f, o = a && a.__threeObjArc; if (!f || !(f.k >= .5) || !o || !o.visible || !(a.p > .6) || !(a.time > 0)) return;
      [a.s, a.e].forEach(function (ll) { var key = Math.round(ll[0]) + ',' + Math.round(ll[1]), r = want[key]; if (!r || f.k > r.w) want[key] = { ll: ll, w: Math.min(1, f.k), col: rgbOf(Array.isArray(a.color) ? a.color[1] : a.color) || [200, 215, 235] }; });
    });
    return want;
  }
  function anchors(dt) {
    if (low || !borrow()) return;
    var want = anchorsWanted(), key;
    for (key in want) {
      var e = want[key], a = anch[key];
      if (!a) {
        ageo = ageo || new K.Geo(100.8, 40, 6, 0, Math.PI * 2, 0, AR);
        var u = { uCol: { value: [1, 1, 1] }, uI: { value: 0 }, uR: { value: .04 } };
        var mesh = new K.Mesh(ageo, new K.Shader({ uniforms: u, vertexShader: AV, fragmentShader: AF, transparent: true, depthWrite: false, blending: 2 }));
        mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.raycast = function () { }; mesh.name = 'story-anchor-glow'; mesh.visible = false;
        var V = mesh.position.constructor, p = G.getCoords(e.ll[0], e.ll[1], 0), nn = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z) || 1;
        mesh.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(p.x / nn, p.y / nn, p.z / nn));
        G.scene().add(mesh); a = anch[key] = { mesh: mesh, u: u, lv: 0 };
      }
      a.tgt = 1; a.w = e.w; a.col = e.col;
    }
    var f = 1 - Math.exp(-dt / .11);
    for (key in anch) {
      var an = anch[key]; if (!want[key]) an.tgt = 0;
      an.lv += (an.tgt - an.lv) * f;
      if (an.lv < .01 && an.tgt === 0) { an.mesh.visible = false; an.lv = 0; continue; }
      var c = an.col;
      an.u.uCol.value = [(c[0] + (255 - c[0]) * .22) / 255, (c[1] + (247 - c[1]) * .22) / 255, (c[2] + (232 - c[2]) * .22) / 255];
      an.u.uI.value = an.lv * (.075 + .09 * an.w); an.u.uR.value = Math.min(AR, (1.5 + 2.3 * an.w) * DEG);
      an.mesh.visible = an.u.uI.value > .004;
    }
  }

  /* ---------- every picture ---------- */
  function tick(now) {
    requestAnimationFrame(tick);
    var dt = last ? Math.min(.25, (now - last) / 1000) : 0; last = now; n++;
    try {
      material();
      if (!rimDone) buildRim();
      if (n % 30 === 0) grid();
      var s = G.arcsData();
      if (s !== sig) { sig = s; pend = 6; }
      if (pend > 0) { pend--; patchArcs(); }
      syncTwins();
      if (n % 4 === 0) anchors(dt * 4);
      if (n > 20) rings();
    } catch (e) { /* the story goes on as it was */ }
  }
})();
