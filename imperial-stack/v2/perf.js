/* The Imperial Stack v2 · perf.js
   Loaded before the page script. Two jobs:
   1. a device tier (high, mid, low) that sets how much is drawn: particle and stream counts, pixel ratio, glow;
   2. one registry for every continuous animation loop, so each can be paused when its stage is off-screen,
      the browser tab is hidden, another tab of the interactive is open, or reduced motion is on.
   Nothing here touches the page; the page script asks ISXP.k for its budget and registers its loops. */
(function () {
  'use strict';
  var nav = navigator, doc = document;
  var mq = function (q) { try { return window.matchMedia(q); } catch (e) { return { matches: false }; } };
  var K = {
    high: { dpr: 2,   streams: 1,   sim: 1,   arm: 1,   rings: 2, glow: true  },
    mid:  { dpr: 1.5, streams: .67, sim: .67, arm: .75, rings: 2, glow: true  },
    low:  { dpr: 1,   streams: .34, sim: .34, arm: .5,  rings: 1, glow: false }   /* rings 1: hubs only */
  };
  function guess() {
    var cores = nav.hardwareConcurrency || 4, mem = nav.deviceMemory || 4;
    var coarse = mq('(pointer: coarse)').matches, small = Math.min(window.innerWidth, window.innerHeight) < 500;
    var save = !!(nav.connection && nav.connection.saveData);
    if (save || cores <= 2 || mem <= 2) return 'low';
    if (cores <= 4 || mem <= 4 || (coarse && small)) return 'mid';
    return 'high';
  }
  var forced = null;
  try { forced = (location.search.match(/[?&]tier=(high|mid|low)\b/) || [])[1] || null; } catch (e) { /* ignore */ }
  if (!forced && window.__ISX_CINE && !window.__ISX_CINE.ambient) forced = 'high';   /* CINE-1: the clean view is drawn at full quality and the watchdog leaves it alone. CINE-2: not the ambient background, which keeps the device's own tier and the watchdog */
  var tier = forced || guess(), subs = [], loops = [], seen = new Map(), io = null;
  var rm = mq('(prefers-reduced-motion: reduce)');

  function apply() {
    var r = doc.getElementById('isx-root'); if (!r) return;
    r.setAttribute('data-tier', tier);
    r.classList.toggle('rm', !!rm.matches);
  }
  function setTier(t, why) {
    if (!K[t] || t === tier) return;
    tier = t; api.tier = t; api.k = K[t]; apply();
    subs.forEach(function (f) { try { f(t, why); } catch (e) { /* a listener must not break the page */ } });
  }

  /* ---- loops ---- */
  function visible(l) { var el = typeof l.el === 'function' ? l.el() : l.el; if (!el) return true; return seen.has(el) ? seen.get(el) : true; }
  function sync() {
    loops.forEach(function (l) {
      var on = !doc.hidden && !(rm.matches && !l.still) && (!l.want || l.want()) && visible(l);
      try { if (on) l.start(); else l.stop(); } catch (e) { /* ignore */ }
    });
  }
  function loop(l) {
    loops.push(l);
    var el = typeof l.el === 'function' ? l.el() : l.el;
    if (el && 'IntersectionObserver' in window) {
      if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen.set(e.target, e.isIntersecting); }); sync(); }, { threshold: 0.02 });
      io.observe(el);
    }
    return l;
  }
  doc.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  var onRm = function () { apply(); subs.forEach(function (f) { try { f(tier, 'motion'); } catch (e) { /* ignore */ } }); sync(); };
  if (rm.addEventListener) rm.addEventListener('change', onRm); else if (rm.addListener) rm.addListener(onRm);

  /* ---- PERF-2 (Elias, 18 Dec: “the website takes a heavy toll on my laptop … it needs to move smoother”): the globe's own economy.
     His laptop shows 4K at 175 % on built-in graphics; the globe was drawn at every one of those dots, 60 times a second, also while only the
     flows were moving. Three rules, asked by the globe library itself (vendor/globe.gl: three small hooks in its picture loop):
     px(w, h)     how sharp: at most a set number of dots for the whole globe, less when pictures come late (cut);
     skip(camera) 30 pictures a second while the camera stands still, every picture the screen can show while it moves or is held;
     still(pos)   what lies under the pointer is looked up when the pointer or the camera has moved, not on every picture. ---- */
  var DOTS = { high: 3.2e6, mid: 2.2e6, low: 1.4e6 }, cut = 1, act = 0, drawn = 0, cam = '', ray = '', rayT = 0;
  function px(w, h) { if (window.__ISX_CINE && !window.__ISX_CINE.ambient) return Math.min(2, window.devicePixelRatio || 1);   /* CINE-1: cinematic view honours the screen's own ratio, at most 2 */
    return Math.max(.8, Math.min(1, cut * Math.sqrt(DOTS[tier] / Math.max(1, w * h * Math.pow(window.devicePixelRatio || 1, 2)))) * (window.devicePixelRatio || 1)); }
  function wake() { act = performance.now(); }
  function skip(c) {
    if (window.__ISX_CINE) {
      var t0 = performance.now();
      if (window.__ISX_CINE.ambient) {   /* CINE-2: the live background turns all the time, so the picture rate is capped by tier (about 60, 35 and 25 a second), and a still scene (reduced motion) is redrawn twice a second */
        if (t0 - drawn < (rm.matches ? 500 : tier === 'high' ? 15 : tier === 'mid' ? 27 : 40)) return true;
        drawn = t0; return false;
      }
      drawn = t0; return false;   /* CINE-1: every picture, also while the camera stands still */
    }
    var now = performance.now(), p = c.position, k = p.x.toFixed(3) + ',' + p.y.toFixed(3) + ',' + p.z.toFixed(3);
    if (k !== cam) { cam = k; act = now; }
    if (now - act > 400 && now - drawn < 30) return true;
    drawn = now; return false;
  }
  function still(pos) {
    var now = performance.now(), k = pos.x + ',' + pos.y + ',' + cam;
    if (k === ray || now - rayT < 45) return true;
    ray = k; rayT = now; return false;
  }
  ['pointerdown', 'wheel', 'keydown'].forEach(function (k) { window.addEventListener(k, wake, { passive: true, capture: true }); });
  window.addEventListener('pointermove', function (e) { if (e.buttons) wake(); }, { passive: true, capture: true });

  /* ---- watchdog: if frames stay slow while the page is in view, step down one tier (at most twice). PERF-2: judged against the screen's own rhythm (a steady 30 a second on a 60 Hz screen used to pass as
     fast enough), looked at again every few seconds, and the globe's sharpness is lowered twice before anything is taken away ---- */
  var drops = 0, watching = false, rhythm = 1000 / 60, looks = 0;
  function watch() {
    if (watching || forced || rm.matches || (cut <= .65 && (drops >= 2 || tier === 'low'))) return;
    watching = true;
    var n = 0, last = 0, gaps = [];
    function f(ts) {
      if (doc.hidden) { watching = false; return; }
      if (last) { var d = ts - last; if (d < 250) { n++; gaps.push(d); } }
      last = ts;
      if (n < 120) { requestAnimationFrame(f); return; }
      watching = false;
      gaps.sort(function (a, b) { return a - b; }); rhythm = Math.min(rhythm, Math.max(6, gaps[12]));
      var late = gaps.filter(function (d) { return d > rhythm * 1.6; }).length / n;
      if (late > .35) { if (cut > .65) { cut *= .8; subs.forEach(function (f) { try { f(tier, 'sharpness'); } catch (e) { /* ignore */ } }); } else { drops++; setTier(tier === 'high' ? 'mid' : 'low', 'slow'); } setTimeout(watch, 3000); }
      else if (++looks < 40) setTimeout(watch, 10000);
    }
    requestAnimationFrame(f);
  }

  var api = window.ISXP = {
    tier: tier, k: K[tier], forced: !!forced,
    reduced: function () { return !!rm.matches; },
    on: function (f) { subs.push(f); },
    set: setTier, px: px, skip: skip, still: still, loop: loop, sync: sync, watch: watch, apply: apply,
    loops: function () { return loops.map(function (l) { return l.name; }); }
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', apply); else apply();
})();
