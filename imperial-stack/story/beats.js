/* QW-1 (22 Dec 2026) · one event on the map for the passages where the map stood still, and an end for the flows that leave the picture.
   Loaded after cinema.js and before app.js; it reads window.__state (the passage on screen) and draws in the globe's own scene. It changes
   nothing in app.js: not the camera, not the flows, not the words. Off with ?cine=0, as cinema.js.

     spots   a soft light that swells on a place and one slow ring that runs out from it: the place the passage is about
     links   a line drawn between two places, with a light that runs along it in the direction of the money
     exits   in the close views of Europe (steps before the flight) the rents' flow leaves the picture: a small sign at the edge says where to

   Places are the ones the passage names (or the firms' and markets' own seats); a link shows a direction, never an amount. */
(function () {
  'use strict';
  var W = window, D = document, C = W.STORY_CINE; if (!C) return;
  var RM = /[?&]rm=1\b/.test(location.search) || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var GOLD = [255, 210, 122], CYAN = [110, 220, 240], VIO = [170, 178, 255], PINK = [255, 120, 160];
  var P = { SV: [37.4, -122.1], NY: [40.706, -74.009], DC: [38.9, -77.04], HS: [24.8, 120.97], SEL: [37.57, 126.98], VH: [51.42, 5.4], MEX: [19.43, -99.13], FRA: [50.11, 8.68], TYO: [35.68, 139.69], MEM: [35.15, -90.05], DAC: [32.35, -106.8] };
  /* passage: { s: [[place, colour, reach in degrees]], l: [[from, to, colour]] } */
  var B = {
    '0c':  { s: [['SV', PINK, 2.2]] },
    '17b': { s: [['HS', GOLD, 7], ['MEX', GOLD, 6], ['SEL', GOLD, 5]] },
    '18b': { s: [['HS', CYAN, 3.4]] },
    '21b': { s: [['VH', VIO, 2]] },
    '33b': { s: [['MEX', CYAN, 7]] },
    '34b': { s: [['SEL', GOLD, 6]] },
    '36':  { s: [['SEL', GOLD, 9], ['HS', GOLD, 9], ['FRA', GOLD, 9]] },
    '37':  { s: [['NY', GOLD, 3]] },
    '41':  { s: [['DC', GOLD, 2.4]] },
    '44b': { s: [['DC', GOLD, 6]] },
    '45b': { s: [['NY', GOLD, 13]] },
    '46':  { s: [['NY', GOLD, 9], ['SV', GOLD, 9]] },
    '46b': { l: [['SV', 'NY', GOLD]], s: [['SV', GOLD, 5], ['NY', GOLD, 5]] },
    '47':  { s: [['SV', GOLD, 4]] },
    '48':  { l: [['SV', 'DAC', CYAN], ['SV', 'MEM', CYAN]], s: [['DAC', CYAN, 3.4], ['MEM', CYAN, 3.4]] },
    '49':  { s: [['SV', GOLD, 4]] }
  };
  var RAD = Math.PI / 180, G = null, K = null, Attr = null, Buf = null, live = {}, cur = '', since = 0, last = 0, tag = null, exitAt = 0;

  function kit() {
    if (K) return true; K = C.borrow(); if (!K) return false;
    var probe = new K.Geo(1, 3, 2); Buf = Object.getPrototypeOf(K.Geo); Attr = Object.getPrototypeOf(probe.attributes.position.constructor);
    if (typeof Attr !== 'function' || typeof Buf !== 'function') { K = null; return false; }
    return true;
  }
  /* a cap on the surface: a soft light in the middle, one ring running outwards */
  var AV = 'varying vec3 vO; void main(){ vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  var SF = 'uniform vec3 uCol; uniform float uI; uniform float uR; uniform float uT; uniform float uC; varying vec3 vO;\n' +
    'void main(){ float a = acos(clamp(vO.y / length(vO), -1.0, 1.0)) / uR;\n' +
    '  float core = 1.0 - smoothstep(0.0, uC, a); core *= core;\n' +
    '  float d = (a - uT) / 0.055; float ring = exp(-d * d) * (1.0 - smoothstep(0.55, 1.0, uT)) * smoothstep(0.0, 0.12, uT);\n' +
    '  gl_FragColor = vec4(uCol, (core * 0.42 + ring * 0.75) * uI); }';
  function spot(k, col, deg) {
    var r = deg * RAD, u = { uCol: { value: col.map(function (v) { return v / 255; }) }, uI: { value: 0 }, uR: { value: r }, uC: { value: Math.min(.5, 1.7 / deg) }, uT: { value: RM ? .5 : 0 } };
    var m = new K.Mesh(new K.Geo(100.95, 72, 20, 0, Math.PI * 2, 0, r * 1.06), new K.Shader({ uniforms: u, vertexShader: AV, fragmentShader: SF, transparent: true, depthWrite: false, blending: 2 }));
    var V = m.position.constructor, p = G.getCoords(P[k][0], P[k][1], 0), n = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(p.x / n, p.y / n, p.z / n));
    return add(m, u, 'beat-spot');
  }
  /* a line over the surface, as wide on screen at every height */
  var LV = 'attribute vec3 aNext; attribute float aSide; attribute float aU; uniform float uW; uniform vec2 uRes; varying float vU; varying float vS;\n' +
    'void main(){ vU = aU; vS = aSide; vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec4 b = projectionMatrix * modelViewMatrix * vec4(aNext, 1.0);\n' +
    '  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = normalize(d + vec2(1e-5)); vec2 n = vec2(-d.y, d.x); a.xy += n * aSide * uW / uRes * a.w; gl_Position = a; }';
  var LF = 'uniform vec3 uCol; uniform float uI; uniform float uD; uniform float uT; varying float vU; varying float vS;\n' +
    'void main(){ if (vU > uD) discard; float e = 1.0 - smoothstep(0.35, 1.0, abs(vS)); float g = uT - vU; if (g < 0.0) g += 1.0;\n' +
    '  float comet = pow(1.0 - g, 9.0); gl_FragColor = vec4(mix(uCol, vec3(1.0), comet * 0.7), (0.5 + comet * 0.7) * e * uI); }';
  function link(a, b, col) {
    var A = P[a], Z = P[b], N = 72, v = function (ll) { var p = G.getCoords(ll[0], ll[1], 0), n = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z); return [p.x / n, p.y / n, p.z / n]; };
    var p = v(A), q = v(Z), w = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]), pts = [], i;
    for (i = 0; i <= N + 1; i++) { var t = i / N, s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w), h = 100.9 + 100 * w * .16 * Math.sin(Math.PI * Math.min(1, t)); pts.push([(p[0] * s1 + q[0] * s2) * h, (p[1] * s1 + q[1] * s2) * h, (p[2] * s1 + q[2] * s2) * h]); }
    var pos = [], nx = [], sd = [], us = [], ix = [];
    for (i = 0; i <= N; i++) { [-1, 1].forEach(function (s) { pos.push.apply(pos, pts[i]); nx.push.apply(nx, pts[i + 1]); sd.push(s); us.push(i / N); }); if (i < N) { var o = i * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    var g = new Buf(); g.setAttribute('position', new Attr(new Float32Array(pos), 3)); g.setAttribute('aNext', new Attr(new Float32Array(nx), 3)); g.setAttribute('aSide', new Attr(new Float32Array(sd), 1)); g.setAttribute('aU', new Attr(new Float32Array(us), 1)); g.setIndex(ix);
    var u = { uCol: { value: col.map(function (c) { return c / 255; }) }, uI: { value: 0 }, uD: { value: RM ? 1 : 0 }, uT: { value: 1 }, uW: { value: 5 }, uRes: { value: [W.innerWidth, W.innerHeight] } };
    return add(new K.Mesh(g, new K.Shader({ uniforms: u, vertexShader: LV, fragmentShader: LF, transparent: true, depthWrite: false, side: 2, blending: 2 })), u, 'beat-link');
  }
  function add(m, u, name) { m.name = name; m.renderOrder = 4; m.frustumCulled = false; m.raycast = function () { }; G.scene().add(m); return { m: m, u: u, link: name === 'beat-link', lv: 0, on: true, t: 0 }; }
  function drop(o) { G.scene().remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); }

  /* the sign at the edge: where the strongest rent flow leaves the picture */
  function exits(st) {
    var show = false, x = 0, y = 0, ang = 0;
    if (/^(I2b|[4-9]|9b|6b)$/.test(st.u) && !st.flying) {
      var best = null; G.arcsData().forEach(function (a) { var o = a && a.__threeObjArc; if (!a || a.__halo || !o || !o.visible || !a.e || !a.s || !(a.time > 0)) return; if (Math.abs(a.e[1] + 122) > 6 || a.s[1] < -30) return; if (!best || a.stroke > best.stroke) best = a; });
      var mesh = best && best.__threeObjArc.children[0], pa = mesh && mesh.geometry && mesh.geometry.attributes.position;
      if (pa) {
        var cam = G.camera(), V = cam.position.constructor, box = D.getElementById('box'), bot = box ? box.getBoundingClientRect().top - 18 : W.innerHeight, v = new V(), was = null, L = 14, R = W.innerWidth - 14, T = 62, step = Math.max(1, Math.floor(pa.count / 160)), i;
        for (i = 0; i < pa.count; i += step) {
          v.set(pa.getX(i), pa.getY(i), pa.getZ(i)); mesh.localToWorld(v); v.project(cam);
          var px = (v.x + 1) / 2 * W.innerWidth, py = (1 - v.y) / 2 * W.innerHeight, inn = v.z < 1 && px > L && px < R && py > T && py < bot;
          if (was && was.inn && !inn) { x = was.x; y = was.y; ang = Math.atan2(py - was.y, px - was.x); show = true; }
          was = { x: px, y: py, inn: inn };
        }
      }
    }
    if (show && !tag) { tag = D.createElement('div'); tag.id = 'beat-exit'; tag.setAttribute('aria-hidden', 'true'); tag.innerHTML = '<i></i><span>To Silicon Valley</span>'; D.getElementById('stage').appendChild(tag); }
    if (!tag) return;
    if (show) { var w = tag.offsetWidth || 150; tag.style.transform = 'translate(' + Math.round(Math.max(14, Math.min(W.innerWidth - w - 14, x - w / 2))) + 'px,' + Math.round(Math.max(66, y - 12)) + 'px)'; tag.firstChild.style.transform = 'rotate(' + ang.toFixed(2) + 'rad)'; }
    tag.classList.toggle('on', show);
  }

  function tick(now) {
    requestAnimationFrame(tick);
    var dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    try {
      G = G || C.globe(); var st = W.__state; if (!G || !st || C.low() || D.hidden) return;
      if (st.u !== cur) { cur = st.u; since = now; Object.keys(live).forEach(function (k) { live[k].on = false; }); }
      var b = st.started && B[cur];
      if (b && !st.flying && now - since > 350 && !live[cur + ':0'] && kit()) {
        var i = 0; (b.s || []).forEach(function (s) { live[cur + ':' + i++] = spot(s[0], s[1], s[2]); }); (b.l || []).forEach(function (l) { live[cur + ':' + i++] = link(l[0], l[1], l[2]); });
      }
      for (var k in live) {
        var o = live[k]; if (k.split(':')[0] === cur) o.on = true;
        o.lv += ((o.on ? 1 : 0) - o.lv) * (1 - Math.exp(-dt / (o.on ? .45 : .2)));
        if (!o.on && o.lv < .01) { drop(o); delete live[k]; continue; }
        o.t += dt; o.u.uI.value = o.lv;
        if (RM) continue;
        if (o.link) { o.u.uD.value = Math.min(1, o.t / 1.4); o.u.uT.value = o.t < 1.4 ? o.t / 1.4 : ((o.t - 1.4) / 3.2) % 1; o.u.uRes.value = [W.innerWidth, W.innerHeight]; }
        else o.u.uT.value = (o.t / 4.2) % 1;
      }
      if (now - exitAt > 180) { exitAt = now; exits(st); }
    } catch (e) { if (!tick.said) { tick.said = 1; console.warn('story beats: off', e); } }
  }
  requestAnimationFrame(tick);
  W.__beats = function () { return { cur: cur, live: Object.keys(live).map(function (k) { return [k, +live[k].lv.toFixed(2)]; }), exit: !!(tag && tag.classList.contains('on')) }; };
})();
