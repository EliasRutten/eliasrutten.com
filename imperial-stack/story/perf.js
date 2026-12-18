/* Story mode · the look, fourth pass (round SJ-1c, 29–30 Nov 2026). SMOOTH DELIVERY, part 1: the screen's rhythm.
   A bench file, not site code. Three jobs, all found necessary on Elias's own laptop (a 4K screen at 175%, built-in graphics):
   1. know the screen: how many pictures a second it shows, and how many of its dots make one of the page's pixels,
      so that everything timed (the letters) and everything drawn from squares (the pixel typeface) can be fitted to it;
   2. let the page choose its own sharpness for the globe: start modest, step down when pictures come late, step up
      again only when there is room, and never try a level twice that was too heavy (a dynamic resolution, as games do it);
   3. a meter that says, in numbers, how smooth a stretch was, so "it feels laggy" can be checked on the machine that feels it.
   Nothing here touches the page: the page asks PERF for its numbers and tells it when a picture was drawn. */
(() => {
'use strict';
const RATES = [48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240];
const P = window.PERF = {
  hz: 60, T: 1000 / 60,            /* the screen's rhythm: pictures a second, and the time one picture is shown */
  dpr: window.devicePixelRatio || 1,
  scale: 1, level: 0, levels: [1], /* the globe's sharpness, as a pixel ratio, and where it stands on its ladder */
  auto: true, onScale: null, onHz: null, log: [],
};
const q = (a, p) => a[Math.min(a.length - 1, Math.max(0, Math.floor(a.length * p)))];

/* 1 · the rhythm. Measured in the first four tenths of a second, from the shortest gaps between pictures (a slow start must not
   pass for a slow screen); 60 when there is too little to go on. Afterwards the page keeps listening: if pictures keep arriving
   closer together than the rhythm it assumed, the screen is faster than was thought, and the rhythm is corrected (P.onHz). */
const nearest = hz => RATES.reduce((a, b) => Math.abs(b - hz) < Math.abs(a - hz) ? b : a);
P.measure = (ms = 400) => new Promise(res => { const t = []; let l = 0, t0 = 0;
  const f = x => { if (!t0) t0 = x; if (l && x - l > 1) t.push(x - l); l = x; if (x - t0 < ms) requestAnimationFrame(f); else { if (t.length >= 8) { t.sort((a, b) => a - b); P.hz = nearest(1000 / q(t, .2)); P.T = 1000 / P.hz; } res(P.hz); } };
  requestAnimationFrame(f); });
let gapMin = 1e9, gapN = 0;
function listen(dt) { if (dt > 2 && dt < gapMin) gapMin = dt; if (++gapN < 180) return; const hz = nearest(1000 / gapMin); gapN = 0; gapMin = 1e9; if (hz > P.hz * 1.12) { P.hz = hz; P.T = 1000 / hz; if (P.onHz) P.onHz(hz); } }

/* the pixel grid: a value in the page's pixels, moved to the nearest whole screen pixel */
P.snap = v => Math.round(v * P.dpr) / P.dpr;
/* a pixel typeface drawn on a grid of `em` squares looks sharp only when one square is a whole number of screen pixels.
   Returns the size (in the page's pixels) nearest to `want` for which that holds, within [lo, hi]; null when none does */
P.gridSize = (want, em = 11, lo = want * .8, hi = want * 1.25) => { const per = want * P.dpr / em, c = [Math.floor(per), Math.ceil(per)].filter(n => n >= 1).map(n => [n, em * n / P.dpr]).filter(([, s]) => s >= lo - .01 && s <= hi + .01);
  if (!c.length) return null; c.sort((a, b) => Math.abs(a[1] - want) - Math.abs(b[1] - want) || b[1] - a[1]); return { n: c[0][0], px: c[0][1] }; };

/* 2 · the globe's own sharpness */
function ladder() { const top = Math.min(2, P.dpr), s = [2, 1.75, 1.5, 1.25, 1, .85, .7].filter(v => v < top - .04); s.unshift(+top.toFixed(3)); return s; }
let acc = 0, cnt = 0, slow = 0, calm = 0, ceil = 0, lastStep = 0, tried = 0;
function setLevel(i, why) { i = Math.max(ceil, Math.min(P.levels.length - 1, i)); if (i === P.level) return; P.level = i; P.scale = P.levels[i]; lastStep = performance.now(); P.log.push([Math.round(lastStep), P.scale, why]); if (P.log.length > 40) P.log.shift();
  try { sessionStorage.setItem('sj4-scale', String(P.scale)); } catch (e) { /* storage may be missing */ } if (P.onScale) P.onScale(P.scale, why); }
P.init = (force) => { P.dpr = window.devicePixelRatio || 1; P.levels = ladder(); ceil = 0; slow = calm = 0;
  const room = Math.max(1, Math.min(1.5, Math.sqrt(4.2e6 / Math.max(1, innerWidth * innerHeight))));   /* PERF-2 (18 Dec): on a very large window (his 4K screen) it starts lower still, at about four million dots, instead of stuttering down to it */
  let want = P.levels.findIndex(v => v <= room + .001); if (want < 0) want = 0;                       /* start modest: at most one and a half */
  try { const s = +sessionStorage.getItem('sj4-scale'); if (s) { const k = P.levels.findIndex(v => Math.abs(v - s) < .01); if (k >= 0) want = k; } } catch (e) { /* ignore */ }
  if (force != null) { const k = P.levels.reduce((b, v, j) => Math.abs(v - force) < Math.abs(P.levels[b] - force) ? j : b, 0); want = k; }
  P.level = want; P.scale = P.levels[want]; if (P.onScale) P.onScale(P.scale, 'start'); };
/* called once a picture, with the time since the last one. Decides every 40 pictures */
P.frame = (dt, now) => {
  if (rec) rec.push(dt); listen(dt);
  if (!P.auto || dt > 250) return;                                                 /* a hidden tab says nothing about the machine */
  acc += dt; cnt++; if (cnt < 40) return; const r = acc / cnt / P.T; acc = 0; cnt = 0;
  if (now - lastStep < 900) return;                                                /* let a change settle before judging it */
  if (r > 1.17) { calm = 0; slow++; if (slow >= 2) { slow = 0; if (tried && now - tried < 5000) { ceil = P.level + 1; tried = 0; } setLevel(P.level + 1, 'late'); } }
  else if (r < 1.045) { slow = 0; calm++; if (calm >= 9 && P.level > ceil && now - lastStep > 7000) { calm = 0; tried = now; setLevel(P.level - 1, 'room'); } }
  else { slow = Math.max(0, slow - 1); calm = 0; }
};

/* 3 · the meter */
let rec = null;
P.meter = { start() { rec = []; }, stop() { const a = rec || []; rec = null; return P.stats(a); }, on: () => !!rec };
P.stats = a => { if (!a.length) return null; const tot = a.reduce((x, y) => x + y, 0), s = a.slice().sort((x, y) => x - y);
  return { n: a.length, fps: Math.round(a.length / tot * 10000) / 10, late: Math.round(a.filter(d => d > P.T * 1.5).length / a.length * 1000) / 10, worst: Math.round(s[s.length - 1]), p95: Math.round(q(s, .95) * 10) / 10 }; };
})();
