/* Story mode · the feel (round SJ-6, 1 Dec 2026). MADE BY scripts/make-page.py from src/parts/*.js; edit those, not this file. */
(async () => {
'use strict';
/* ===== 00-head.js ===== */
const Q = new URLSearchParams(location.search), qs = (k, d) => Q.has(k) ? Q.get(k) : d, qn = (k, d) => Q.has(k) ? +Q.get(k) : d, qb = (k, d) => Q.has(k) ? Q.get(k) === '1' : d;
/* SJ-10 (T12 P4): on the site (…/imperial-stack/story/) the map is the page one level up and opens in this tab; in the bench it is the live
   address in a new tab. Bench settings show on the site only with ?bench=1 */
const ONSITE = /\/imperial-stack\/story\/(index\.html)?$/.test(location.pathname), SITE = ONSITE ? new URL('../', location.href).href : 'https://eliasrutten.com/imperial-stack/', MAPT = ONSITE ? '_self' : '_blank', BENCH = !ONSITE || Q.has('bench');
document.body.classList.toggle('onsite', ONSITE); document.body.classList.toggle('nobench', !BENCH);
const ST = { skin: 'default',   /* SJ-12: one guide (the Analyst view removed; ?skin= is ignored) */
   holo: qs('holo', 'b'), steps: qs('steps', 'new'), vivid: qb('vivid', true), cb: qb('cb', false), tin: qs('tin', 'glow'), pace: qs('pace', 'std'), mo: qn('mo', 2), pane: qs('pane', 'arch'), pic: qs('pic', '2'), size: qn('size', 115), auto: qb('auto', false), text: qs('text', 'reg'), face: qs('face', 'mono'), coins: qb('coins', true), paper: qb('paper', true),
  input: 'steps', globe: qs('globe', 'mix'), lang: qs('lang', 'en'), view: qs('view', ''), sharp: qs('sharp', 'auto'), merge: qb('merge', true),
  stamp: qb('stamp', true), lad: qb('lad', true), usd: qb('usd', true), jets: qb('jets', true), route: qb('route', true), dos: qb('dos', true), sig: qb('sig', true), arrows: qb('arrows', false), speed: qn('speed', 1), cam: qs('cam', 'lively'),
  lab: 'new', flows: 'new', tri: 'new',
  rm: Q.has('rm') ? Q.get('rm') === '1' : matchMedia('(prefers-reduced-motion: reduce)').matches, rec: Q.get('rec') === '1' };
const PERF = window.PERF, LINE = window.LINE, hzReady = PERF.measure();
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
document.body.classList.toggle('rec', ST.rec);

const [J, C, IC, STORY, FX, UKR] = await Promise.all(['pass3/data/journey.json', 'data/countries.json', 'pass3/data/step-icons.json', 'data/story.json', 'data/facts.json', 'data/ukraine.json'].map(u => fetch(u).then(r => r.json())));
Object.assign(J.LL, FX.places);
if (ONSITE) { const re = /^https:\/\/eliasrutten\.com\/imperial-stack\//; for (const o of [FX.score, FX.order, FX.links]) for (const k in o) if (typeof o[k] === 'string' && re.test(o[k])) o[k] = o[k].replace(re, SITE); FX.links.map = SITE + '#circuit'; }   /* SJ-10: the map's doors, on this site */   /* the places this round adds (Kyiv, Cannes, Brussels, Nijmegen, New York …) */
const tx = o => (o && (o[ST.lang] || o.en)) || '';   /* a text in the reader's language; English where that column is still empty */
const bn = v => '$' + (v >= 1000 ? (v / 1000).toFixed(2) + 'tn' : (v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + 'bn');
const LL = J.LL, CITY = J.CITY, at = k => CITY[k] ? [CITY[k][0], CITY[k][1]] : LL[k];
const RENT = Object.fromEntries(J.rent.regions.map(r => [r[0], r])), IMP = Object.fromEntries(J.imp.rows);
const pair = (a, b) => J.tools.pairs.find(f => f[0] === a && f[1] === b)[2];
const FIRM5 = J.rent.firms.slice().sort((a, b) => b.abroad - a.abroad);
const KM = Math.round(J.km_veldhoven_hsinchu / 100) * 100;

/* every colour the engine draws with is read from the tokens (tokens.css), so a skin or a switch changes the page and the globe together */
const COL = {};
function readTokens() { const cs = getComputedStyle(document.body), v = k => cs.getPropertyValue(k).trim();
  Object.assign(COL, { rent: v('--rent'), rentT: v('--rent-t'), dollar: v('--capex'), dollarT: v('--capex-t'), tools: v('--tools'), toolsT: v('--tools-t'), goods: v('--chips'), goodsT: v('--chips-t'), gold: v('--gold'),
    holo: v('--holo'), holoT: v('--holo-t'), land: v('--land'), landUS: v('--land-us'), coast: v('--coast'), atmo: v('--atmo'), typed: +v('--typed') !== 0, glow: +v('--glow'), pixel: +v('--pixel') !== 0, tint: +v('--tint') || .1, kitT: v('--kit-t') }); }
readTokens();
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const calm = (() => {
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, gam = v => { v = v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055; return Math.round(clamp(v) * 255); };
  return (hex, kc, a) => { const n = parseInt(hex.slice(1), 16), r = lin(n >> 16), g = lin((n >> 8) & 255), b = lin(n & 255);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = (1.9779984951 * l - 2.428592205 * m + .4505937099 * s) * kc, B = (.0259040371 * l + .7827717662 * m - .808675766 * s) * kc;
    const l2 = Math.pow(L + .3963377774 * A + .2158037573 * B, 3), m2 = Math.pow(L - .1055613458 * A - .0638541728 * B, 3), s2 = Math.pow(L - .0894841775 * A - 1.291485548 * B, 3);
    return `rgba(${gam(4.0767416621 * l2 - 3.3077115913 * m2 + .2309699292 * s2)},${gam(-1.2684380046 * l2 + 2.6097574011 * m2 - .3413193965 * s2)},${gam(-.0041960863 * l2 - .7034186147 * m2 + 1.707614701 * s2)},${a})`; };
})();
/* SJ-11 (F3; Elias, 3 Dec: “You also say “(NOV 2026)” but it is december.”): the self-reported counts in one place, each with the date it was
   taken, so the next change is one edit. Hours: his own estimate to 3 Dec 2026 (SJ-10b's basis). Supporters: Buy Me a Coffee's count as the
   Circuit carries it (14 Nov 2026; a November figure, so its label says so). Readers and countries: the homepage's own figures (index.html,
   read 3 Dec 2026; his profile of earlier notes said 3,000+ in 94 countries: his to confirm, REVIEW-11.md) */
const COUNTS = { hours: 200, days: 30, worked: 29, from: '4 Nov', to: '3 Dec 2026', asOf: '3 Dec 2026', wage: '€14.99', work: '€3,000', ai: '€300',
  supporters: 151, supAsOf: '14 Nov 2026', readers: '4,000+', countries: 100, readAsOf: '3 Dec 2026',
  thesis: 'https://eliasrutten.substack.com/p/its-war-but-no-one-sees-it' };   /* the Circuit's “Read the preliminary thesis” (his 20 Nov wording, the same address) */
/* ===== 01-has.js ===== */
/* ---------- SJ-15 (speed) · NO :has() IN THE SHEETS. Twelve rules read “#box:has(#pane.spk)”, “body:has(.paper.on)” and the like. The
   browser answers a :has() by restyling, on every change inside that element (a letter added, a readout's text, a class), everything
   the rule could reach: with the passage in the box that was every letter, several times a second while Max types (the trace of 4 Dec:
   about 2,000 letter restyles in six seconds, all from these rules). The same conditions are now plain classes, kept true by one
   observer that looks only at class and hidden changes: h-spk (Max speaks), h-q (the question shows), h-susp, h-how, h-sup, h-ch
   (choices shown), h-pg (the pager has pages), h-pap (a paper is out), h-hav, h-ord, h-amb, h-away. The sheets' rules keep their weight. ---------- */
const HAS = (() => { const g = id => document.getElementById(id), set = (e, c, v) => { if (e && e.classList.contains(c) !== v) e.classList.toggle(c, v); }, cl = (id, c) => { const e = g(id); return !!e && e.classList.contains(c); };
  let pgO = null; const sync = () => { const b = document.body, bx = g('box'), bar = g('bar'), ch = g('choices'), pg = g('pager');
    if (pg && !pgO) { try { pgO = new MutationObserver(sync); pgO.observe(pg, { childList: true }); } catch (e) { pgO = 1; } }   /* the pager is made later (44-readouts) */
    set(bx, 'h-spk', cl('pane', 'spk')); set(bx, 'h-q', cl('question', 'on')); set(g('says'), 'h-susp', cl('susp', 'on'));
    set(bar, 'h-how', cl('howto', 'on')); set(bar, 'h-sup', cl('support', 'on')); set(bar, 'h-ch', !!ch && !ch.hidden); set(g('foot'), 'h-pg', !!pg && pg.childNodes.length > 0);
    set(b, 'h-pap', !!document.querySelector('.paper.on')); set(b, 'h-hav', cl('haven', 'on')); set(g('paxp'), 'h-ord', cl('orderp', 'on')); set(g('case'), 'h-amb', cl('lic', 'amber')); set(g('sheet'), 'h-away', cl('box', 'away')); };
  try { new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); } catch (e) { /* without an observer the classes are set once, below */ }
  sync(); return { sync }; })();
/* ===== 02-sfx.js ===== */
/* ---------- SJ-15 · SOUND. Elias, 4 Dec: “if you are able to actually make suitable sounds that don't sound crap I'd say on by default …
   just make sure it's good.” The model cannot hear, so the default stays OFF until his ears say yes: SOUND_DEFAULT is the one constant
   to flip. Everything else is as the brief's §4b and SND1 ask:
     · nothing is fetched and no audio is made before the reader's first press (Begin, or the Sound switch): browsers demand the gesture;
     · the files (sound/*.m4a; .ogg where a browser cannot play AAC, which is the bench's own test browser) load lazily, only when sound is on;
     · one master gain, one “duck” gain (SFX.duck / SFX.unduck: the voice-over of SJ-16 lowers every layer with one call);
     · everything fades, never cuts; everything stops with one switch (in the bar, on the start screen, key S);
     · the tab hidden: the audio clock is suspended; back: it resumes;
     · reduced motion keeps sound but gets the quieter set (no seal thud, no shimmer);
     · the choice is stored (sj-sound) in try/catch; with audio blocked or files missing every call is a silent no-op, never an error;
     · every sound is started from the same line of code as the picture it belongs to (SFX.play(name) beside the visual cue), never from
       the mouse's position or a scroll's speed;
     · haptics on phones ride the same switch: a few very short pulses (navigator.vibrate; iOS has none, a silent no-op there).
   The levels below are a mix, set from the measured files (REVIEW-15.md has the table); every file is normalised, so these are the only volumes. ---------- */
const SOUND_DEFAULT = false;
const SFX = (() => {
  const TAKES = { paper: 3 }, ONE = ['close', 'file', 'seal', 'down', 'up', 'land', 'insight', 'note-9', 'end'];   /* SJ-15 pass 3 (Elias, 5 Dec): the ticks, the walking notes and the room tone are cut; what stays is “on the way” and “the big moments” */
  const GAIN = { close: .85, paper: .8, file: .8, seal: 1, down: 1, up: .9, land: .8, insight: 1, note: .85, end: 1 };
  const QUIET_SKIP = new Set(['seal']), HAPT = { close: 12, seal: [8, 40, 16], land: 10 };
  const TOUCH = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
  let on = SOUND_DEFAULT, ctx = null, master = null, duckG = null, loading = null, begun = false, t0 = performance.now();
  const bufs = {}, last = {}, LOG = Q.has('sfxlog') ? [] : null;
  try { const v = localStorage.getItem('sj-sound'); if (v != null) on = v === '1'; } catch (e) { /* no storage: the default */ }
  if (Q.has('sound')) on = Q.get('sound') === '1';
  const can = t => { try { return !!document.createElement('audio').canPlayType(t); } catch (e) { return false; } }, canOgg = can('audio/ogg; codecs="opus"');
  let ext = can('audio/mp4; codecs="mp4a.40.2"') ? 'm4a' : canOgg ? 'ogg' : '';
  /* a host that does not carry the .m4a files (the private preview's host serves only .ogg) gets the .ogg set, where the browser can play it */
  const pick = () => ext !== 'm4a' ? Promise.resolve() : fetch('sound/close.m4a', { method: 'HEAD' }).then(r => { if (!r.ok) ext = canOgg ? 'ogg' : ''; }).catch(() => { ext = canOgg ? 'ogg' : ''; });
  const names = () => { const n = []; Object.entries(TAKES).forEach(([k, c]) => { for (let i = 1; i <= c; i++) n.push(`${k}-${i}`); }); return n.concat(ONE); };
  const ensure = () => { if (ctx) return true; if (!ext) return false;
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); master = ctx.createGain(); duckG = ctx.createGain(); master.gain.value = 0; duckG.connect(master); master.connect(ctx.destination); } catch (e) { ctx = null; }
    return !!ctx; };
  const load = () => loading || (loading = pick().then(() => !ext ? null : Promise.all(names().map(n => fetch(`sound/${n}.${ext}`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error('missing'))).then(b => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej))).then(b => { bufs[n] = b; }).catch(() => { /* a missing or undecodable file is a silent gap */ })))));
  const ramp = (g, v, s) => { try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); } catch (e) { /* no audio */ } };
  const wake = () => { if (!on || !begun || !ensure()) return; try { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); } catch (e) { /* stays silent */ } ramp(master, 1, .4); load(); };
  const rest = () => { if (!ctx) return; ramp(master, 0, 1); setTimeout(() => { try { if (!on && ctx.state === 'running') ctx.suspend(); } catch (e) { /* already stopped */ } }, 1100); };
  /* 5 Dec, after Elias saw the story “bug” when he entered with sound on: with sound on, everything audio used to start at the instant of Begin
     (the audio device opened, twelve files fetched and decoded) in the same moment as the first camera flight and the first typing, which
     can stall a real laptop for a second. A reader who has switched sound on (stored from an earlier visit, or the switch on the start
     screen) has asked for it, so the context and the files are now got ready while the start screen stands, as soon as the page is
     ready; Begin then only resumes the clock. With sound off nothing is fetched or opened, as before. */
  const prewarm = () => { if (!on || ctx || !ext) return; if (ensure()) load(); };
  if (on) { let n = 0; const iv = setInterval(() => { if (window.__ready || ++n > 60) { clearInterval(iv); setTimeout(prewarm, 600); } }, 500); }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; try { if (document.hidden) ctx.suspend(); else if (on && begun) ctx.resume(); } catch (e) { /* stays as it is */ } });
  const paint = () => document.querySelectorAll('[data-snd]').forEach(b => { b.setAttribute('aria-checked', String(on)); b.title = on ? 'Sound is on: a few soft sounds at the big moments. Press to switch it off (S)' : 'Sound is off. Press for a few soft sounds at the big moments (S)'; const l = b.querySelector('b'); if (l) l.textContent = on ? 'Sound on' : 'Sound off'; });
  const play = (name, o = {}) => { if (LOG) LOG.push([Math.round(performance.now() - t0 + (o.delay || 0) * 1000), name, o.gain || 1]); if (!on) return;
    if (HAPT[name] && TOUCH && navigator.vibrate) { try { navigator.vibrate(HAPT[name]); } catch (e) { /* no haptics */ } }
    if (!ctx || ctx.state !== 'running' || (ST.rm && QUIET_SKIP.has(name))) return;
    let key = name; const c = TAKES[name]; if (c) { let i; do { i = 1 + Math.floor(Math.random() * c); } while (c > 1 && i === last[name]); last[name] = i; key = `${name}-${i}`; }
    const b = bufs[key]; if (!b) return;
    try { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = (GAIN[name.split('-')[0]] || .5) * (o.gain || 1); s.connect(g); g.connect(duckG); s.start(ctx.currentTime + (o.delay || 0)); } catch (e) { /* a sound that cannot start is skipped */ } };
  return {
    play, get on() { return on; },
    /* the first press of Begin: the gesture that lets audio start. Nothing is fetched unless sound is on */
    begin() { begun = true; t0 = performance.now(); if (LOG) LOG.length = 0; wake(); },
    set(v) { on = !!v; try { localStorage.setItem('sj-sound', on ? '1' : '0'); } catch (e) { /* no storage */ } paint(); if (on) { wake(); prewarm(); } else rest(); },
    toggle() { this.set(!on); },
    /* SJ-16's voice lowers every layer with one call, and lets them back up */
    duck(v = .3, s = .25) { if (ctx) ramp(duckG, v, s); }, unduck(s = .6) { if (ctx) ramp(duckG, 1, s); },
    /* the staged joke: with no room tone there is nothing to hush; the call stays so the joke's code need not change */
    hush() {},
    paint, stat: () => ({ on, ctx: !!ctx, state: ctx ? ctx.state : '', loaded: Object.keys(bufs).length, missing: ctx && loading ? names().filter(n => !bufs[n]) : [], begun, ext, def: SOUND_DEFAULT, log: LOG }),
  };
})();
window.__sfx = () => SFX.stat();
/* ===== 05-geo.js ===== */
/* ---------- geometry on the sphere ---------- */
const RAD = Math.PI / 180;
const vec = ([la, lo]) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
function gc(a, b, t) { const A = vec(a), B = vec(b), d = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 1e-6;
  const s1 = Math.sin((1 - t) * d) / Math.sin(d), s2 = Math.sin(t * d) / Math.sin(d), v = [A[0] * s1 + B[0] * s2, A[1] * s1 + B[1] * s2, A[2] * s1 + B[2] * s2];
  return [Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD, Math.atan2(v[1], v[0]) / RAD]; }
const gcDist = (a, b) => { const A = vec(a), B = vec(b); return Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)); };
/* ===== 06-style.js ===== */
/* ---------- SJ-6c · THE STYLE SHEET (NOTES.md, “Style sheet”): every line, bar, glow, coin and arc this round draws or changes takes
   its values from here and from the same names in polish.css. A value outside the sheet is a bug (Elias, 1 Dec: “just make sure to
   safeguard for amateurish looks”). Three stroke weights, round caps and joins, one easing, one glow (the globe's own: the site
   blue #3d8eff, as the atmosphere), twelve named colours, one radius per size. ---------- */
const SS = {
  w: { hair: 1, line: 1.75, bold: 2.5 },            /* the three stroke weights, in CSS pixels */
  casing: 3,                                        /* a dark under-stroke this much wider than the line, so it reads on any ground */
  glow: [[9, .09], [4.5, .17]],                     /* the glow recipe: two soft strokes under the line, wider by 9 and 4.5 px, at these alphas */
  C: { ink: '#e4ecf3', dim: '#8295a3', glass: '#080e16', site: '#3d8eff', ice: '#bfe0ff', ukr: '#7cc8ff', gold: '#ffd27a',
       rent: '#ff5d8f', capex: '#ffb547', tools: '#9aa4ff', chips: '#44d7ec', east: '#ff8f5e' },
  r: { xs: 3, s: 8, m: 12, l: 16, dev: 24 },        /* radius per size: segment, chip, control, panel, device (pills: full) */
};
/* the one easing: cubic-bezier(.2,.8,.2,1), the site's --ease, solved for x (Newton, then bisection) */
const EZ = (() => { const x1 = .2, y1 = .8, x2 = .2, y2 = 1, cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t, dX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => { x = clamp(x); let t = x; for (let i = 0; i < 6; i++) { const d = X(t) - x, s = dX(t); if (Math.abs(d) < 1e-5) return Y(t); if (Math.abs(s) < 1e-6) break; t -= d / s; }
    let a = 0, b = 1; t = x; for (let i = 0; i < 24; i++) { const v = X(t); if (Math.abs(v - x) < 1e-5) break; if (v < x) a = t; else b = t; t = (a + b) / 2; } return Y(t); }; })();
/* one drawn line, the sheet's way: casing, glow (if asked), core; round caps and joins. draw() lays the path and strokes it */
function sline(draw, col, w, o = {}) { const g = g2; g.lineCap = 'round'; g.lineJoin = 'round'; const a = o.a == null ? 1 : o.a;
  if (o.casing !== false) { g.lineWidth = w + SS.casing; g.strokeStyle = `rgba(4,7,12,${.62 * a})`; draw(); }
  if (o.glow) SS.glow.forEach(([dw, ga]) => { g.lineWidth = w + dw; g.strokeStyle = rgba(col, ga * a * (o.glow === true ? 1 : o.glow)); draw(); });
  g.lineWidth = w; g.strokeStyle = o.grad || rgba(col, .96 * a); draw(); }
/* a terminal: a round end mark (ring on a dark disc) where a line arrives */
function sdot(x, y, col, r = 5, a = 1) { const g = g2; g.fillStyle = `rgba(8,13,20,${.94 * a})`; g.beginPath(); g.arc(x, y, r + 1.5, 0, 6.283); g.fill(); g.lineWidth = SS.w.line; g.strokeStyle = rgba(col, a); g.stroke(); g.fillStyle = rgba(col, a); g.beginPath(); g.arc(x, y, r * .42, 0, 6.283); g.fill(); }
/* a path along points on the globe, not stroked. close: back to the first point. begin: start a new path. box: return its screen box */
function ppath(pts, alt, p = 1, close = false, begin = true, box = false) { const n = Math.max(2, Math.round(pts.length * p)); let pen = false, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, seen = 0; if (begin) g2.beginPath();
  for (let i = 0; i < n; i++) { const q = P(pts[i], alt); if (q.hid || !q.ok) { pen = false; continue; } seen++; if (q.x < x0) x0 = q.x; if (q.x > x1) x1 = q.x; if (q.y < y0) y0 = q.y; if (q.y > y1) y1 = q.y; if (pen) g2.lineTo(q.x, q.y); else { g2.moveTo(q.x, q.y); pen = true; } }
  if (close && pen) g2.closePath(); return box ? (seen > 2 ? { x0, y0, x1, y1 } : null) : undefined; }
/* a path along a curve in space (arcCurve), stroked */
function cpath(fn, t0, t1, n = 70, stroke = true) { let pen = false; g2.beginPath(); for (let i = 0; i <= n; i++) { const q = proj(fn(lerp(t0, t1, i / n))); if (q.hid || !q.ok) { pen = false; continue; } if (pen) g2.lineTo(q.x, q.y); else { g2.moveTo(q.x, q.y); pen = true; } } if (stroke) g2.stroke(); }
/* segmented gauges (SJ-6c, Elias: the bars “are currently too generic”): n round segments; a fraction lights whole ones and part of the next */
function segs(el, n) { if (!el || el.__n === n) return; el.__n = n; el.innerHTML = '<i></i>'.repeat(n); }
function segSet(el, fr) { if (!el || !el.__n) return; const n = el.__n, f = clamp(fr) * n, full = Math.floor(f + 1e-6), k = Math.round((f - full) * 20) / 20, sig = full + ':' + k; if (el.__s === sig) return; el.__s = sig;
  [...el.children].forEach((c, i) => { const on = i < full, part = !on && i === full && k >= .1; c.className = on ? 'on' : part ? 'part' : ''; if (part) c.style.setProperty('--p', k); }); }
/* ===== 10-route.js ===== */
/* ---------- the route (SJ-6): the start, steps 01 to 04 without the castle, the keynote, the triangle and the score.
   A segment is a place (P) or a flight (T). The camera is still a function of the story's position (y); what moves y now is the
   stage table (12-stage.js): each cue of a scene or interlude names a segment and how far into it the camera should be ---------- */
const POV = {
  HOME: [24, -52, 2.3], SYS: [64, -35, 3.3], USW: [39.5, -99, 1.5], CAL: [37.8, -119.6, .95], SVC: [37.6, -122.15, .34], USA: [40.5, -92, 1.62], ATL: [47, -27, 1.7], EU: [48.6, 7.5, .98], WIDE: [77, -8, 3.35], UKR: [48.1, 36.1, .3], UKRW: [50.2, 20.5, 1.08], EUH: [50.6, 5.5, .8], EUW: [46.6, 4.6, .6],
  DUB: [53, -7.3, .36], DUB2: [51.2, 11, .66], ATLT: [39, -44, 1.55], LON: [51.6, -1.5, .36], HIGH: [61, -78, 2.35], PAC: [54, -172, 2.9],
  SV: [42.6, -118.6, .86], SVO: [31, -128, 1.7], TW: [24.6, 122.3, .62], CHW: [31, 108, 1.7], VELD: [51.75, 5.95, .3], EUE: [49, 26, 1.4],
  DEAL: [49, -26, 2.15], PAX: [58, 45, 3], HAGUE: [52.25, 4.75, .26], NL: [52.0, 5.25, .34], HSIN: [24.7, 121.25, .42], CHN: [28.5, 114.5, 1],
  FAR: [43, 62, 2.65], CHN2: [27, 113.5, .82], POLE: [81, 65, 7.7],
  /* SJ-7 (R3): steps 05 to 10 and the ending */
  TWUS: [56, -172, 3.7], MEX: [27, -104, 1.35], NAM: [33, -112, 2.2], KOR: [33, 126, 1.05], SURP: [62, 12, 3.4], NY: [40.6, -73.6, .42], RUSW: [52, 25, 2.3],
  CAY: [21.5, -79, .78], LUX: [50.4, 1.5, .72], DC: [39.3, -74.2, .42], NBO: [18, -18, 2.6], ATLC: [38, -42, 2.3], DCW: [39, -84, 1.15], USA9: [39, -97, 1.6],
  WIS: [42.7, -87.9, .42], USA8: [37, -98, 1.75], END: [30, -40, 2.4] };
const POVLL = { CAL: [37.44, -122.14], EU: [50, 10], DUB: [53.35, -6.26], LON: [51.51, -.09], SV: [37.4, -121.9], TW: [24.8, 120.97], VELD: [51.42, 5.4], HAGUE: [52.08, 4.31], HSIN: [24.8, 120.97], CHN: [22.54, 114.06], UKR: [50.45, 30.52] };
/* id · kind · where · step · length (of the story's position; a flight's length sets how long it takes) · bump (how high a flight climbs) · ride (the flow a jet follows) */
const SEGS = [
  { id: 's0', k: 'P', pov: 'HOME', step: 1, still: 1, L: 20 },
  /* SJ-6b: the guides introduce themselves over America first (Max at Palo Alto, Seigniora over the whole country), then the moat */
  { id: 'tUa', k: 'T', step: 1, bump: 0, L: 40 }, { id: 'pUa', k: 'P', pov: 'USW', step: 1 },
  { id: 'tS', k: 'T', step: 1, bump: 0, L: 40 }, { id: 'pS', k: 'P', pov: 'CAL', step: 1 },
  /* SJ-8 (T14): the system preview (0p): far out, every flow of the finale at once, then back to Silicon Valley for the moat */
  { id: 'tSy', k: 'T', step: 1, bump: 0, L: 40 }, { id: 'pSy', k: 'P', pov: 'SYS', step: 1, still: 1 },
  { id: 'tS2', k: 'T', step: 1, bump: 0, L: 34 }, { id: 'pS2', k: 'P', pov: 'SVC', step: 1 },
  { id: 'tUS', k: 'T', step: 1, bump: 0, L: 44 }, { id: 'pUS', k: 'P', pov: 'USA', step: 1 },
  { id: 'tA', k: 'T', step: 1, bump: .06, L: 56 }, { id: 'pA', k: 'P', pov: 'ATL', step: 1 },
  { id: 'tB', k: 'T', step: 1, bump: 0, L: 46 }, { id: 'pE', k: 'P', pov: 'EU', step: 1 },
  /* the dive to the front (I1), the test ground (3), then the pull-back (I2) and back to Europe (I2b): Elias's order, 1 Dec */
  { id: 'tU', k: 'T', step: 1, bump: 0, L: 58 }, { id: 'pU', k: 'P', pov: 'UKR', step: 1 },
  /* SJ-6c: from the front west across Europe, to the market and its pushback (3c), before the pull-back */
  { id: 'tU2', k: 'T', step: 1, bump: 0, L: 40 }, { id: 'pU2', k: 'P', pov: 'UKRW', step: 1 },
  { id: 'tW', k: 'T', step: 1, bump: 0, L: 62 }, { id: 'pW', k: 'P', pov: 'WIDE', step: 1, still: 1 },
  { id: 'tE2', k: 'T', step: 1, bump: 0, L: 56 }, { id: 'pE2', k: 'P', pov: 'EU', step: 1 },
  { id: 'tC4', k: 'T', step: 1, bump: 0, L: 30 }, { id: 'pC4', k: 'P', pov: 'EUW', step: 1 },
  { id: 'tE4', k: 'T', step: 1, bump: 0, L: 30 }, { id: 'pE4', k: 'P', pov: 'EU', step: 1 },
  { id: 'tH', k: 'T', step: 1, bump: 0, L: 30 }, { id: 'pH0', k: 'P', pov: 'EUH', step: 1 },
  { id: 't1', k: 'T', step: 1, bump: .04, L: 46, ride: ['R_EUR', 'DUB'], jet: 1 }, { id: 'pD', k: 'P', pov: 'DUB', step: 1 },
  { id: 'tD2', k: 'T', step: 1, bump: 0, L: 30 }, { id: 'pD2', k: 'P', pov: 'DUB2', step: 1 },
  { id: 'tT', k: 'T', step: 1, bump: .1, L: 56 }, { id: 'pT', k: 'P', pov: 'ATLT', step: 1, still: 1, L: 16 },
  { id: 'tL', k: 'T', step: 1, bump: 0, L: 56, ride: ['DUB', 'LON'], jet: 1 }, { id: 'pL', k: 'P', pov: 'LON', step: 1 },
  { id: 't3', k: 'T', step: 1, bump: .1, L: 70, ride: ['LON', 'PLAT', 0, .5], jet: 1 }, { id: 'pHi', k: 'P', pov: 'HIGH', step: 1, still: 1 },
  { id: 'tP', k: 'T', step: 1, bump: 0, L: 50 }, { id: 'pP', k: 'P', pov: 'PAC', step: 1, still: 1 },
  { id: 't3b', k: 'T', step: 1, bump: 0, L: 60, ride: ['LON', 'PLAT', .5, 1], jet: 1 }, { id: 'p1', k: 'P', pov: 'SV', step: 1 },
  { id: 'k0', k: 'P', pov: 'SV', step: 1, still: 1, L: 60 },
  { id: 'tO', k: 'T', step: 2, bump: 0, L: 40 }, { id: 'pO', k: 'P', pov: 'SVO', step: 2 },
  { id: 't4', k: 'T', step: 2, bump: .5, L: 74, ride: ['PLAT', 'TWN'], jet: 1 }, { id: 'p2', k: 'P', pov: 'TW', step: 2 },
  { id: 't5', k: 'T', step: 3, bump: .2, L: 54, ride: ['TWN', 'NLD', 0, .3], jet: 1 }, { id: 'pC', k: 'P', pov: 'CHW', step: 3 },
  { id: 't5b', k: 'T', step: 3, bump: .4, L: 70, ride: ['TWN', 'NLD', .3, 1], jet: 1 }, { id: 'pE3', k: 'P', pov: 'EU', step: 3 },
  { id: 'tV', k: 'T', step: 3, bump: 0, L: 40 }, { id: 'p3', k: 'P', pov: 'VELD', step: 3 },
  { id: 'tEE', k: 'T', step: 3, bump: 0, L: 44 }, { id: 'pEE', k: 'P', pov: 'EUE', step: 3 },
  { id: 'tDl', k: 'T', step: 3, bump: 0, L: 56 }, { id: 'pDl', k: 'P', pov: 'DEAL', step: 3, still: 1 },
  { id: 't6', k: 'T', step: 3, bump: 0, L: 60 }, { id: 'pPx', k: 'P', pov: 'PAX', step: 3, still: 1 },
  { id: 't7', k: 'T', step: 3, bump: 0, L: 54 }, { id: 'pHg', k: 'P', pov: 'HAGUE', step: 3 },
  { id: 'tN', k: 'T', step: 3, bump: 0, L: 26 }, { id: 'pN', k: 'P', pov: 'NL', step: 3 },
  { id: 't8', k: 'T', step: 3, bump: .5, L: 90, ride: ['NLD', 'TWN'], jet: 1 }, { id: 'p4', k: 'P', pov: 'HSIN', step: 4 },
  { id: 't10', k: 'T', step: 4, bump: .1, L: 40, ride: ['TWN', 'R_CHN'] }, { id: 'p5', k: 'P', pov: 'CHN', step: 4 },
  { id: 'tF', k: 'T', step: 4, bump: 0, L: 50 }, { id: 'pF', k: 'P', pov: 'FAR', step: 4, still: 1 },
  { id: 'tC2', k: 'T', step: 4, bump: 0, L: 50 }, { id: 'p5b', k: 'P', pov: 'CHN2', step: 4 },
  { id: 't9', k: 'T', step: 4, tilt: true, L: 70 }, { id: 'p6', k: 'P', pov: 'POLE', step: 4, still: 1 },
  /* SJ-7 (R3): steps 05 to 10, and the ending */
  { id: 't11', k: 'T', step: 5, L: 70 }, { id: 'pTU', k: 'P', pov: 'TWUS', step: 5 },
  { id: 'tMX', k: 'T', step: 5, L: 44 }, { id: 'pMX', k: 'P', pov: 'MEX', step: 5 },
  { id: 'tNA', k: 'T', step: 5, L: 40 }, { id: 'pNA', k: 'P', pov: 'NAM', step: 5 },
  { id: 'tK', k: 'T', step: 6, bump: .3, L: 80, jet: 1 }, { id: 'pK', k: 'P', pov: 'KOR', step: 6 },
  { id: 'tWo', k: 'T', step: 6, L: 50 }, { id: 'pWo', k: 'P', pov: 'SURP', step: 6, still: 1 },
  { id: 't12', k: 'T', step: 7, bump: .2, L: 76, jet: 1 }, { id: 'pNY', k: 'P', pov: 'NY', step: 7 },
  { id: 'tRU', k: 'T', step: 7, L: 54 }, { id: 'pRU', k: 'P', pov: 'RUSW', step: 7, still: 1 },
  { id: 'tCY', k: 'T', step: 7, bump: .2, L: 70, jet: 1 }, { id: 'pCY', k: 'P', pov: 'CAY', step: 7 },
  { id: 'tLX', k: 'T', step: 7, bump: .15, L: 70, jet: 1 }, { id: 'pLX', k: 'P', pov: 'LUX', step: 7 },
  { id: 't13', k: 'T', step: 8, bump: .15, L: 66, jet: 1 }, { id: 'pDC', k: 'P', pov: 'DC', step: 8 },
  { id: 'tNB', k: 'T', step: 8, L: 56 }, { id: 'pNB', k: 'P', pov: 'NBO', step: 8, still: 1 },
  { id: 'tFC', k: 'T', step: 8, L: 46 }, { id: 'pFC', k: 'P', pov: 'ATLC', step: 8, still: 1 },
  { id: 'tDC2', k: 'T', step: 8, L: 46 }, { id: 'pDC2', k: 'P', pov: 'DCW', step: 8 },
  { id: 'tUSA', k: 'T', step: 9, L: 44 }, { id: 'pUSA', k: 'P', pov: 'USA9', step: 9 },
  { id: 't14', k: 'T', step: 10, bump: .1, L: 64, jet: 1 }, { id: 'pSV2', k: 'P', pov: 'SV', step: 10 },
  { id: 'tWI', k: 'T', step: 10, bump: .05, L: 60, jet: 1 }, { id: 'pWI', k: 'P', pov: 'WIS', step: 10 },
  { id: 'tU8', k: 'T', step: 10, L: 46 }, { id: 'pU8', k: 'P', pov: 'USA8', step: 10 },
  { id: 't15', k: 'T', step: 10, bump: .45, L: 92, jet: 1 }, { id: 'pTW3', k: 'P', pov: 'TW', step: 10 },
  { id: 'tSy2', k: 'T', step: 10, bump: 0, L: 40 }, { id: 'pSy2', k: 'P', pov: 'SYS', step: 10, still: 1 },   /* SJ-8 (reader 5, O2): the callback shows the preview's own picture */
  { id: 'tEnd', k: 'T', step: 10, L: 70 }, { id: 'pEnd', k: 'P', pov: 'END', step: 10, L: 60 },
];
const S = {}, SEGI = {}; let TOTAL = 0;
{ let y = 0; SEGS.forEach((s, i) => { if (!s.L) s.L = s.k === 'P' ? 40 : 46; s.len = s.L; s.y0 = y; y += s.L; s.y1 = y; S[s.id] = s; SEGI[s.id] = i; }); TOTAL = y;
  /* a place drifts a little while its lines are said: the camera is still a function of the position.
     SJ-8 (T1): DRIFT = 0. Each cue inside a place nudged the camera by up to 1.4°, so between flights it kept moving a little: part of
     the “old man holding a camera”. One motion at a time: the camera moves when the story goes somewhere, and is still otherwise */
  const DRIFT = 0;
  SEGS.forEach(s => { if (s.k !== 'P' || s.still) return; const p = POV[s.pov], d = DRIFT * Math.min(1, p[2]); s.kf = [[0, p[0] + .5 * d, p[1] + 1.4 * d, p[2] * (1 + .04 * DRIFT)], [s.L * .5, p[0], p[1], p[2]], [s.L, p[0] - .4 * d, p[1] - 1.3 * d, p[2] * (1 - .03 * DRIFT)]]; });
  S.p6.kf = [[0, 81, 57, 7.7], [S.p6.L, 81, 75, 7.7]]; S.pEnd.kf = [[0, 30, -40, 2.4], [S.pEnd.L, 30, -8, 2.4]];   /* SJ-7: the globe turns slowly at the end */ S.k0.kf = [[0, ...S.p1.kf[2].slice(1)]]; }
const Y = (seg, off = 0) => S[seg].y0 + off;
const STEPS = [
  { n: '', t: 'Start', hide: 1, get c() { return COL.gold; }, get ct() { return COL.gold; }, ic: 'all' },
  { n: '01', t: 'Rents', get c() { return COL.rent; }, get ct() { return COL.rentT; }, ic: 'rent' },
  { n: '02', t: 'Orders', get c() { return COL.dollar; }, get ct() { return COL.dollarT; }, ic: 'capex' },
  { n: '03', t: 'Machines', get c() { return COL.tools; }, get ct() { return COL.toolsT; }, ic: 'inputs' },
  { n: '04', t: 'Chips', get c() { return COL.goods; }, get ct() { return COL.goodsT; }, ic: 'chips' },
  /* SJ-7 (R3): steps 05 to 10, in the site's own step colours (the Circuit: 05 chips, 06 and 07 the orders' amber, 08 and 09 gold, 10 amber) */
  { n: '05', t: 'Hardware', get c() { return COL.goods; }, get ct() { return COL.goodsT; }, ic: 'chips' },
  { n: '06', t: 'Surpluses', get c() { return COL.dollar; }, get ct() { return COL.dollarT; }, ic: 'capex' },
  { n: '07', t: 'Wall Street', get c() { return COL.dollar; }, get ct() { return COL.dollarT; }, ic: 'capex' },
  { n: '08', t: 'Washington', get c() { return COL.gold; }, get ct() { return COL.gold; }, ic: 'all' },
  { n: '09', t: 'The K', get c() { return COL.gold; }, get ct() { return COL.gold; }, ic: 'all' },
  { n: '10', t: 'Next round', get c() { return COL.dollar; }, get ct() { return COL.dollarT; }, ic: 'capex' },
];
const ic = (k, sz = 16) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || IC.all}</svg>`;
const eurPct = Math.round(RENT.EUR[3]);
/* who is who on the map, for the scenes that light whole groups (lists and sources in data/facts.json) */
const NATO = new Set(FX.nato.iso), WAICO = new Set(FX.waico.iso), EASTS = new Set(['RUS', 'CHN']), SELL4 = new Set(['JPN', 'SGP', 'NLD', 'USA']);
/* ===== 12-stage.js ===== */
/* ---------- THE STAGE TABLE (SJ-6): the grammar, as data.
   The script (data/story.json) says what is said: scenes (one press each) and interludes (they play by themselves), each a
   passage of one to four script lines. This table says what CHANGES ON SCREEN, and at which words: every unit has cues.
     [key, segment, how far into it (0..1), Max's words, Seigniora's words]
   · the words are a script line's id (the cue fires as that line begins) or [id, 'words in it'] (it fires when those words are typed);
   · a cue with a segment moves the camera there; a cue without one only shows or changes something;
   · every picture, label, panel, paper and coin is switched by a cue's name ("7.msft"), never by a clock of its own;
   · words given as false: the cue does not exist in that view (a picture only one guide's words call for).
   The rule (the addendum): every beat changes something the reader can see.
   SJ-6b: a press is one logical unit; new scenes have letters (0a, 4b): numbers stay what they were in SCRIPT-v3. scripts/beats.js walks every cue and checks it.
   Scenes 32 to 53 follow the same pattern: add their cues here, and their pictures in 44 to 58. ---------- */
const STG = {
  /* SJ-6b: the guides introduce themselves, then the moat (their business, then America's), then Europe and the front */
  '0a': [['home', 'pS', .5, 'M0.1', false], ['title', null, 0, ['M0.1', 'Count of Palo Alto'], ['SG.0a2', 'Countess of Palo Alto']], ['desk', 'pUa', .5, false, 'SG.0a']],
  '0p': [['sys', 'pSy', .5, ['M0.P1', 'the system'], ['SG.0p', 'the whole system']], ['cx', null, 0, ['M0.P2', 'Complex'], ['SG.0p2', 'complex']], ['fade', null, 0, ['M0.P2', 'as well as I do'], ['SG.0p2', 'read it']]],   /* SJ-8 (T14) */
  '0b': [['note', null, 0, false, ['SG.S', 'oldest monopoly']], ['ring', 'pS2', .4, ['S4a', 'a ring of water'], ['SG.01.0', 'tech giants']], ['keep', null, 0, ['S4b', 'rivals, regulators'], false]],   /* SJ-11 (F8, F9): her money label at “oldest monopoly”, held through the scene; the Washington marker is gone */
  '0c': [['pat', null, 0, ['S4c', 'patents'], false], ['rails', null, 0, false, ['SG.01.0b', 'Card networks']]],   /* SJ-11: her money label moved to 0b */   /* SJ-8 (T13): her opening argues the system, not Tether */
  '0d': [['us', 'pUS', .5, ['S4d', 'United States of America'], ['SG.0c', 'American']], ['wash', null, 0, ['S4d', 'imperial machinery'], ['SG.0c', 'American government']]],
  '1': [['band', 'pA', .3, ['01.M', 'an ocean wide'], ['SG.1', 'an ocean wide']], ['allies', 'pA', .7, ['01.M', 'allies'], ['SG.1', 'allies']]],
  '2': [['eu', 'pE', .3, '01.G1', 'SG.01.G'], ['q', 'pE', .5, ['01.G1', 'Ask yourself'], false]],
  '2b': [['walls', 'pE', .85, '01.G2', ['SG.01.G', 'The feudal lord']]],
  'I1': [['in', 'pU', .45, '01.F', 'SG.I1a'], ['nato', null, 0, ['01.F', 'the gates'], ['SG.I1a', 'walls']], ['front', null, 0, ['01.F', 'a war'], ['SG.I1a', 'a war']], ['east', null, 0, ['01.F', 'Russia'], ['SG.I1a', 'Russia']]],
  '3': [['test', 'pU', .6, '01.T1', 'SG.01.T'], ['pltr', 'pU', .8, ['01.T2', 'its boss said'], ['SG.01.T', 'its chief executive said']]],
  '3b': [['data', null, 0, false, ['SG.01.T2', 'Brave1 Dataroom']]],
  /* SJ-6c (Elias, 1 Dec): Ukraine as a market to expand into, and the pushback at home that threatens it */
  '3c': [['west', 'pU2', .5, ['01.T4', 'in Europe'], ['SG.01.T4', 'Europe’s armies']], ['ftm', null, 0, ['01.T4', 'the military police'], ['SG.01.T4', 'the military police']], ['push', null, 0, ['01.T4', 'Questions are bad'], ['SG.01.T4', 'public pushback']]],
  'I2': [['out', 'pW', .4, '01.P', 'SG.I1'], ['nato2', null, 0, ['01.P', 'thirty-two'], ['SG.I1', 'thirty-two']], ['us', null, 0, ['01.P', 'my country'], ['SG.I1', 'American guarantee']], ['china', null, 0, ['01.P', 'China'], ['SG.I1', 'China']]],
  'I2b': [['back', 'pE2', .12, '01.0', 'SG.I2b'], ['dues', null, 0, ['01.0', 'pays the dues'], ['SG.I2b', 'what it pays']]],
  '4': [['riv', 'pC4', .4, '02ab', false], ['cannes', null, 0, ['02ab', 'Cannes'], false], ['brus', null, 0, ['02ab', 'regulate me'], false]],
  '4b': [['svc', 'pE4', .3, '02c', ['SG.02', 'the fees']], ['fig', 'pE4', .5, ['02c', '$379bn'], ['SG.02', '$379bn']]],
  '5': [['net', 'pE4', .82, ['02d', 'Europe has'], ['SG.02b', 'kept']]],
  '6': [['rent', null, 0, ['03a', 'rent'], false], ['serv', null, 0, ['03a', '“service”'], false]],
  '6b': [['svc', 'pH0', .3, '03b', 'SG.03a'], ['wash', null, 0, ['03b', 'when Washington calls'], ['SG.03a', 'When Washington']], ['off', 'pH0', .7, ['03b', 'his banks closed'], ['SG.03a', 'had to comply']], ['dark', null, 0, ['03b', 'dark'], ['SG.03a', 'one sanctioned judge']]],   /* SJ-7 A1: the bank and card cuts carry the claim (AP, 12 Dec 2025); 'dark' flickers the device's screen (SERVICE SUSPENDED) */
  'I3': [['leave', 'pD', .1, '04a', 'SG.I3']],
  '7': [['msft', 'pD', .5, ['04b', 'Dublin.'], 'SG.04a']],
  '7b': [['shift', 'pD2', .3, ['04b2', '$1.04tn'], ['SG.04a2', '$1.04tn']]],
  '8': [['cay', 'pD2', .6, ['04b3', '15% tax'], ['SG.04a2', 'US groups paid']]],
  '8b': [['irl', 'pD', .5, ['04c', 'Irish independence'], false]],   /* SJ-8: the camera closes in on Ireland (the place's drift, retired, had been its only change) */
  'I4': [['thread', 'pT', .5, ['04c2', 'more foreign money'], ['SG.04c2', 'more money']]],
  '9': [['city', 'pL', .4, ['04d', 'London.'], 'SG.04b']],
  '9b': [['web', 'pL', .8, ['04e', 'six of its islands'], ['SG.04c', 'six of its']]],
  'I5': [['cross', 'pHi', .5, '05b', 'SG.05a'], ['apac', null, 0, ['05b', '$228bn'], ['SG.05a', '$228bn']], ['amer', null, 0, ['05b', '$110bn'], ['SG.05a', '$110bn']], ['mea', null, 0, ['05b', '$67bn'], ['SG.05a', '$67bn']]],
  '10': [['thin', 'pP', .3, ['05c', '$32bn'], ['SG.05b', '$32bn']], ['wall', 'pP', .5, ['05c', 'their own moat'], ['SG.05b', 'its own walls']]],
  '10b': [['wash', 'pP', .65, ['05c2', 'Washington'], ['SG.05b2', 'Washington']], ['club', 'pP', .78, ['05c2', 'a whole club'], ['SG.05b2', 'Pax Silica']], ['waico', 'pP', .9, false, ['SG.05b2', 'WAICO']]],
  'I6': [['land', 'p1', .1, null, null]],
  '11': [['stack', 'p1', .3, ['06b', '$816bn'], ['SG.06a', '$816bn']], ['split', 'p1', .5, ['06c', '$195bn'], ['SG.06b', '$195bn']]],
  '12': [['five', 'p1', .85, ['06d', '84%'], ['SG.06c', '84%']]],
  '13': [['slide', 'k0', .1, 'K1', 'SG.K1'], ['ai', null, 0, ['K1', 'trading algorithms'], false]],
  '13b': [['n1', 'k0', .2, ['K24', '$717bn'], ['SG.K1', '$717bn']], ['abroad', null, 0, ['K24', 'from abroad'], ['SG.K1', 'from abroad']]],
  '14': [['n2', 'k0', .3, ['K3', 'we buy chips'], ['SG.K3a', 'buy chips']]],
  '14b': [['n3', 'k0', .4, ['K6b', '$730bn'], ['SG.K3', '$730bn']], ['gauge', null, 0, ['K6b', '92%'], ['SG.K3', '92%']], ['n4', 'k0', .5, ['K6c', 'a third'], ['SG.K3', 'a third']]],
  '15': [['n5', 'k0', .6, ['K7', 'pulls the world’s money in'], ['SG.K7', 'draws capital']], ['idx', null, 0, ['K7', '72%'], ['SG.K7', '72%']]],
  '15b': [['n6', 'k0', .7, ['06g', 'We reward'], ['SG.K7b', 'two forms']]],
  '16': [['hold', 'k0', .8, 'K8', 'SG.K8'], ['loop', 'k0', .9, ['K9', 'How do we finance it?'], ['SG.K8', 'financed']]],
  '17': [['out', 'pO', .3, ['02.2', 'I place orders'], 'SG.02.1'], ['mex', null, 0, ['02.2', 'Mexico'], ['SG.02.1', 'Mexico']], ['pac', null, 0, ['02.2', 'far more'], ['SG.02.1', 'far more']]],
  '17b': [['imp', 'pO', .7, ['02.3', '$601bn'], ['SG.02.2', '$601bn']]],
  'I7': [['fly', 'p2', .1, 'I7.M', 'SG.I7']],
  '18': [['tw', 'p2', .4, ['02.4', '$147bn'], ['SG.02.2b', '$147bn']]],
  '18b': [['dots', 'p2', .8, ['02.5', 'the machines'], ['SG.02.5', 'machines']]],
  'I8': [['west', 'pC', .1, '03.1', 'SG.I8']],
  '19': [['chn', 'pC', .3, ['03.2', '$51.6bn'], ['SG.03.2', '$51.6bn']]],
  '19b': [['wash', null, 0, ['03.2b', 'Washington has noticed'], 'SG.03.2b'], ['bill', null, 0, ['03.2b', 'MATCH Act'], ['SG.03.2b', 'a bill in Congress']]],
  '20': [['four', 'pC', .85, ['03.3', 'Four economies'], ['SG.03.3', 'Four economies']]],
  '20b': [['home', 'pE3', .5, '03.4', 'SG.03.4']],
  '21': [['veld', 'p3', .2, ['03.5', 'Veldhoven'], ['SG.03.5', '$29.4bn']]],
  '21b': [['only', 'p3', .35, ['03.5b', 'the only machine'], ['SG.03.5', 'Production is']]],
  '22': [['rep', 'p3', .5, ['03.6', 'In a report'], ['SG.03.6', 'a report']], ['quote', null, 0, ['03.6', 'Listen.'], ['SG.03.6', 'public money']]],
  '23': [['more', 'p3', .8, ['03.7', 'more machines'], ['SG.03.7', 'subsidies']]],
  '24': [['walk', 'pEE', .3, ['03.8', 'walk off'], 'SG.03.9'], ['bars', 'pEE', .7, ['03.9', '$8.69bn'], ['SG.03.9', '$8.69bn']], ['asml', null, 0, ['03.9', 'in 2025'], ['SG.03.9', '33%']]],
  '25': [['deal', 'pDl', .5, ['03.10', 'We made a deal'], 'SG.03.11']],
  'I9': [['w1', 'pPx', .2, ['03.11', 'seven countries'], 'SG.03.14'], ['w2', 'pPx', .4, ['03.12', 'the Gulf'], ['SG.03.14', 'the declaration’s members']], ['w3', 'pPx', .6, ['03.13', '26 signatories'], ['SG.03.14', 'From 1995']], ['bind', 'pPx', .8, ['03.13b', 'nothing binding'], ['SG.03.14', 'a chosen few']]],
  '26': [['sign', 'pHg', .3, ['03.15', 'signed'], 'SG.03.16'], ['resist', 'pHg', .7, ['03.16', 'objected'], ['SG.03.16', 'A signature']], ['nov', null, 0, ['03.16', 'in November'], ['SG.03.16', 'In November']]],   /* SJ-7 A2: November's pushback (NL Times, 26 Nov 2026) */
  '27': [['nij', 'pN', .5, ['03.17', 'It has happened'], ['SG.27', 'It has happened']]],
  'I10': [['ship', 't8', .22, '03.19', 'SG.04.1'], ['km', 'p4', .02, ['04.1', '9,500 kilometres'], ['SG.04.1', 'kilometres']]],
  '28': [['fabs', 'p4', .5, ['04.2', 'Hsinchu.'], ['SG.28', 'Hsinchu']], ['chips', null, 0, ['04.2', 'the chips come out'], ['SG.28', 'eight of its']]],
  '29': [['chn', 'p5', .5, ['04.3', '48%'], ['SG.04.3', '48%']], ['hk', null, 0, ['04.3', '$153bn'], ['SG.04.3', 'China’s customs']]],
  '29b': [['empty', 'pF', .5, ['04.4', 'Not one'], ['SG.04.3b', 'Not one']]],
  '30': [['tap', 'p5b', .5, ['04.5', 'Washington keeps'], ['SG.04.5', 'Export controls']]],
  'I11': [['up', 't9', .3, '04.7', 'SG.04.7'], ['above', 't9', .62, 'T1', 'SG.T1'], ['s1', 'p6', .3, ['T2', 'rents'], ['SG.T2', 'rents']], ['s2', null, 0, ['T2', 'orders'], ['SG.T2', 'orders']], ['s3', null, 0, ['T2', 'machines'], ['SG.T2', 'machines']]],
  '31': [['score', 'p6', .8, ['31.1', '42%'], ['SG.31', '42%']], ['gdp', null, 0, ['31.1', 'a quarter'], ['SG.31', '26%']]],
  /* ---------- SJ-7 (R3): step 05, the hardware comes home ---------- */
  '32': [['svr', 'pTU', .4, '05.1', 'SG.05.2'], ['tw', 'pTU', .6, ['05.2', '$133bn'], ['SG.05.2', '$133bn']]],
  '32b': [['mex', 'pMX', .4, ['05.3', 'Mexico'], ['SG.05.2b', 'Mexico']], ['parts', null, 0, ['05.3', 'Taiwanese and Chinese'], ['SG.05.2b', 'Taiwanese and Chinese']], ['fig', 'pMX', .6, ['05.3', '$93.6bn'], ['SG.05.2b', '$93.6bn']], ['near', null, 0, ['05.3', 'nearshoring'], false]],
  '33': [['bloc', 'pNA', .4, ['05.4', '48%'], ['SG.05.4', '48%']], ['sig', null, 0, ['05.4', '11%'], ['SG.05.4', '11%']], ['twn', null, 0, ['05.5', 'not signed'], false]],
  '33b': [['mid', 'pNA', .6, ['05.6', 'neither camp'], ['SG.05.4b', 'neither camp']], ['waico', null, 0, ['05.6', 'WAICO'], ['SG.05.4b', 'WAICO']]],
  /* step 06, the surpluses */
  '34': [['boom', 'pK', .4, '06.1', 'SG.06.2'], ['twca', null, 0, ['06.2', '20.0%'], ['SG.06.2', '20.0%']], ['kor', 'pK', .6, ['06.2', '$279bn'], ['SG.06.2', '$279bn']]],
  '34b': [['tech', null, 0, ['06.3', '62%'], false]],
  '35': [['tall', 'pWo', .3, ['06.4', 'China'], 'SG.06.5'], ['ger', null, 0, ['06.4', 'Germany'], false], ['usd', 'pWo', .6, ['06.5', '$1.18tn'], ['SG.06.5', '$1.18tn']]],
  '36': [['gm', null, 0, '06.7', false], ['hist', null, 0, ['06.7', 'German wage'], false]],
  '36b': [['arrows', null, 0, ['06.8', 'lent abroad'], ['SG.06.8', 'lent abroad']], ['guess', null, 0, ['06.8', 'Guess where'], ['SG.06.8', 'United States']]],
  /* step 07, Wall Street */
  'I12': [['ny', 'pNY', .45, '07.1', 'SG.I12'], ['ws', null, 0, ['07.1', 'Wall Street'], ['SG.I12', 'New York']]],
  '37': [['back', null, 0, '07.1b', false], ['buy', null, 0, ['07.2', '$1.32tn'], ['SG.07.2', '$1.32tn']], ['shares', null, 0, ['07.2', '$399bn'], ['SG.07.2', '$399bn']]],
  '38': [['cb', 'pNY', .7, ['07.3', 'Central banks'], ['SG.07.3', 'central banks']], ['tsy', null, 0, ['07.3', '$166bn'], ['SG.07.3', '$166bn']], ['eq', null, 0, ['07.3', '$151bn'], ['SG.07.3', '$151bn']]],
  '38b': [['ru', 'pRU', .5, ['07.4', 'until someone'], ['SG.07.4', 'Russia']], ['frz', null, 0, ['07.4', 'you may not'], ['SG.07.4', 'every central bank']]],
  '39': [['who', 'pCY', .4, '07.6', 'SG.07.6a'], ['cay', null, 0, ['07.6', '$2.16tn'], ['SG.07.6a', '$2.16tn']], ['fed', null, 0, ['07.7', 'Federal Reserve'], ['SG.07.6a', 'Federal Reserve']], ['home', null, 0, ['07.7', 'back from its holiday'], false]],
  '40': [['dub', null, 0, ['07.8', 'Dublin again'], false], ['lux', 'pLX', .5, ['07.8', 'Luxembourg'], ['SG.07.6b', '43%']], ['pct', null, 0, ['07.9', '43%'], ['SG.07.6b', 'custody centres']]],
  /* step 08, Washington keeps the lights on */
  'I13': [['dc', 'pDC', .45, '08.1', 'SG.08.1'], ['tf', null, 0, ['08.1', 'Wall Street'], ['SG.08.1', 'its own debt']]],
  '41': [['kit', 'pDC', .6, ['08.2', 'Quite a toolkit'], ['SG.08.3', 'The tools']], ['bills', null, 0, ['08.3', '23%'], ['SG.08.3', '23%']]],
  '41b': [['bb', null, 0, ['08.4', 'Buybacks'], ['SG.08.3', 'buybacks of long bonds']], ['lev', null, 0, ['08.4', 'leverage rule'], ['SG.08.3', 'leverage rule']]],
  '42': [['fed', null, 0, ['08.5', 'The Fed bought'], ['SG.08.3', 'Fed purchases']], ['gen', null, 0, ['08.5', 'GENIUS Act'], ['SG.08.3', 'GENIUS Act']], ['tok', 'pDC', .8, ['08.5', 'buyers of bills'], ['SG.08.5', 'stablecoin issuers']]],
  '42b': [['nbo', 'pNB', .5, ['08.6', 'Nairobi'], false], ['tether', null, 0, ['08.6', 'Tether'], false]],
  '43': [['seven', 'pFC', .5, ['08.8', 'seven financial centres'], ['SG.08.8', 'seven financial centres']], ['x3', null, 0, ['08.8', 'two and a half times'], ['SG.08.8', 'two and a half times']], ['hf', null, 0, ['08.9', '$1.85tn'], ['SG.08.8', '$1.85tn']], ['lon', null, 0, ['08.9', 'London'], false]],
  '44': [['y10', 'pDC2', .5, ['08.10', '5.33%'], ['SG.08.10', '5.33%']]],
  '44b': [['doors', null, 0, '08.11', 'SG.08.11']],
  /* step 09, the shopper at the top of the K */
  '45': [['us', 'pUSA', .4, '09.1', 'SG.09.1'], ['nw', null, 0, ['09.2', '$185.7tn'], ['SG.09.1', '$185.7tn']], ['q', null, 0, ['09.2', '$12.5tn'], ['SG.09.1', '$12.5tn']]],
  '45b': [['tenth', 'pUSA', .6, ['09.3', '88%'], ['SG.09.3', '88%']], ['spend', null, 0, ['09.3', '45%'], ['SG.09.3', '45%']]],
  '46': [['k', null, 0, ['09.4', 'K-shaped'], false], ['top', null, 0, ['09.4', 'top of the K'], false]],
  '46b': [['ai', null, 0, ['09.5', '49%'], ['SG.09.5', '49%']], ['bet', null, 0, ['09.5', 'same bet'], ['SG.09.5', 'one exposure']]],
  /* step 10, the next round: the financing the keynote promised */
  'I14': [['sv', 'pSV2', .45, '10.0', null], ['card', null, 0, ['10.0', 'how do we pay'], null]],
  '47': [['loop', null, 0, ['K5', 'hand it back'], ['SG.K2', 'Buybacks recycle']], ['fig', null, 0, ['K5', '$279bn'], ['SG.K2', 'lift share prices']], ['fin', null, 0, ['KL1b', 'financial economy'], ['SG.KL1b', 'financial economy']]],
  '48': [['brk', null, 0, ['KL2', 'data centres'], ['SG.KL', 'capital spending']], ['bor', null, 0, ['KL2', 'borrow'], ['SG.KL', 'borrow']], ['bonds', null, 0, ['10.2', '$194bn'], false], ['wash', null, 0, false, ['SG.KL2', 'Washington']]],
  '49': [['sgb', null, 0, false, ['SG.10.2', '$194bn']], ['meta', null, 0, ['10.3', '$37.5bn'], ['SG.10.2', '$37.5bn']], ['nobb', null, 0, ['10.3', 'bought back none'], ['SG.10.2', 'bought back none']]],
  '50': [['cheap', 'pWI', .2, '10.1', false], ['wi', 'pWI', .5, ['10.4', 'Mount Pleasant'], false], ['gw', null, 0, ['10.4', '2.26 GW'], false]],
  '50b': [['eight', 'pU8', .5, ['10.5', 'Eight campuses'], false], ['orders', null, 0, ['10.5', 'orders'], false]],
  'I15': [['tw', 'pTW3', .4, '10.6', 'SG.10.6'], ['all', null, 0, ['10.6', 'round we go'], ['SG.10.6', 'asset prices']], ['call', 'pSy2', .5, ['10.6b', 'picture from the start'], ['SG.10.6b', 'picture from the start']], ['jets', null, 0, ['10.7', 'sixteen jets'], false]],
  '51': [['idea', 'pEnd', .05, '10.8', 'SG.10.8']],
  /* the ending */
  '52': [['turn', 'pEnd', .3, 'E1', 'SG.E1'], ['state', 'pEnd', .6, ['E2', 'state institutions'], ['SG.E1', 'state institutions']]],
  '53': [['essay', null, 0, 'E3', 'SG.E3'], ['doors', 'pEnd', .9, 'E10', 'SG.E10']],
};
/* the units of this view, and when each cue fires on the story's clock.
   The clock (KP) is the unit's number plus how much of its passage has been said: 7.0 as scene 7 begins, 7.99 when it stands whole. */
let UL = [], KMAP = {}, KP = 0; const WORDLESS = new Set();   /* cues of a scene that is not a stop in this view: part of the stop before, not beats of their own */
/* interludes that end on a full picture (a list to read, the triangle): they play by themselves and then wait for the reader */
const WAITS = new Set(['I9', 'I11']);
function buildUnits() {
  const v = 'max', bi = 3;   /* SJ-12: one guide (the Analyst view removed) */ KMAP = {}; WORDLESS.clear();
  const all = STORY.units.map(u => ({ u: u.u, kind: u.kind, step: u.step, title: u.title, flag: u.flag, lines: u[v].map(l => ({ id: l.id, text: tx(l.text), dfn: l.dfn || [] })), site: u.site || [], notes: u.notes || [], quotes: u.quotes || [], choice: u.choice || null, cues: STG[u.u] || [] }));
  /* a scene without a line in this view is not a stop; a choice it carried moves to the scene before it */
  const kept = []; all.forEach(u => { if (u.kind === 'scene' && !u.lines.length) { const p = kept.filter(q => q.kind === 'scene').pop(); if (u.choice && p && !p.choice) p.choice = u.choice; u.dropped = true; } else kept.push(u); });
  UL = kept; UL.forEach((u, i) => { u.i = i; let o = 0; u.lines.forEach(l => { l.s = o; l.e = o + l.text.length; o = l.e + 1; }); u.text = u.lines.map(l => l.text).join(' '); u.len = Math.max(1, u.text.length); u.silent = !u.lines.length; u.cams = []; u.wait = WAITS.has(u.u);
    /* what stands beside the passage to be read (the site's own lines, notes, quotes) asks for time of its own in auto mode */
    u.extra = Math.min(12000, (u.site.reduce((a, s) => a + tx(s.text).length, 0) + u.notes.reduce((a, q) => a + tx(q.text).length, 0) + u.quotes.length * 240) / 17 * 1000); });
  let prevI = -1;
  all.forEach(u => { const base = u.dropped ? prevI + .9990 : u.i; if (!u.dropped) prevI = u.i; let last = base;
    /* a scene that is not a stop in this view: its cues fire at the end of the stop before it, but "until that scene" means until the next stop */
    KMAP[u.u] = u.dropped ? prevI + 1 : u.i; KMAP[u.u + '$'] = u.dropped ? prevI + 1 : u.i + .9996;
    u.cues.forEach((c, n) => { const b = c[bi]; let K = null;
      if (b === false) { KMAP[u.u + '.' + c[0]] = Infinity; return; }
      if (b) { const [id, frag] = [].concat(b), host = UL.find(q => q.lines.some(l => l.id === id)); if (!host) throw new Error(`cue ${u.u}.${c[0]}: no line ${id} in this view`);
        const l = host.lines.find(q => q.id === id); let off = l.s + 1; if (frag) { const j = l.text.indexOf(frag); if (j < 0) throw new Error(`cue ${u.u}.${c[0]}: “${frag}” is not in ${id}`); off = l.s + j + Math.max(1, Math.round(frag.length * .6)); }
        K = host.i + Math.min(.998, off / (host.len + 1)); }
      else if (u.dropped) { K = base + .0001 * (n + 1); WORDLESS.add(u.u + '.' + c[0]); }
      else K = u.silent ? u.i + .998 * (n + 1) / (u.cues.length + .5) : Math.min(u.i + .998, last + .0002);
      last = K; KMAP[u.u + '.' + c[0]] = K;
      if (c[1] && !u.dropped) u.cams.push({ K, y: S[c[1]].y0 + S[c[1]].L * c[2], seg: c[1], key: c[0] }); }); });
}
const KA = k => { const v = KMAP[k]; if (v == null) throw new Error('no such cue: ' + k); return v; };
const on = k => KP >= KA(k);
const btw = (a, b) => KP >= KA(a) && (b == null || KP < KA(b));
const unitOf = k => UL.find(u => u.u === k);
/* ---------- the land's lights: which countries a scene lights, on top of the step's own focus ----------
   walls: how many of Europe's states have their borders lit (the gates); nato: 0 off, 1 lit, 2 flash; east: Russia and China in
   the opposite colour; us: America in gold; waico: China's bloc, faintly; four: the four that sell the machines */
const LS = { walls: 0, nato: 0, east: 0, us: 0, waico: 0, four: 0, allies: 0, ukr: 0, order: null, hi: null };   /* SJ-7: hi, a map of country → colour for steps 05 to 10 */
const C_NATO = '#cfe6ff', C_EAST = '#ff8f5e', C_CHN = '#f3c27f', C_UKR = SS.C.ukr;   /* SJ-6c: Ukraine in a second blue, inside the Western sphere, cooler than the allies’ */   /* SJ-6b: China in a shade of its own, apart from Russia */
function lsCap(k) {
  if (LS.hi && LS.hi[k]) return rgba(LS.hi[k], k === 'TWN' && LS.hi.faint ? .14 : .3);
  if (LS.ukr && k === 'UKR') return rgba(C_UKR, .36);
  if (LS.east && EASTS.has(k) && (k !== 'CHN' || LS.east > 1)) return k === 'CHN' ? rgba(C_CHN, .2) : rgba(C_EAST, .3);
  if (LS.us && k === 'USA') return rgba(COL.gold, .3);   /* SJ-6c (a reader): America's gold before NATO's pale, so the map matches the key */
  if (LS.nato && NATO.has(k)) return rgba(C_NATO, LS.nato === 2 ? .7 : .44);
  if (LS.waico && WAICO.has(k)) return rgba(C_EAST, k === 'CHN' ? .26 : .13);
  if (LS.four && SELL4.has(k)) return rgba(k === 'USA' ? COL.gold : COL.tools, .3);
  if (LS.walls && LS.order && LS.order[k] != null && LS.order[k] < LS.walls) return 'rgba(176,212,255,.36)';
  if (LS.allies && LS.order && LS.order[k] != null) return 'rgba(176,212,255,.15)';
  return null;
}
function lsStroke(k) {
  if (LS.hi && LS.hi[k]) return rgba(LS.hi[k], .92);
  if (LS.ukr && k === 'UKR') return rgba(C_UKR, .9);
  if (LS.east && EASTS.has(k) && (k !== 'CHN' || LS.east > 1)) return k === 'CHN' ? rgba(C_CHN, .9) : rgba(C_EAST, .95);
  if (LS.us && k === 'USA') return rgba(COL.gold, .95);
  if (LS.nato && NATO.has(k)) return rgba(C_NATO, LS.nato === 2 ? 1 : .7);
  if (LS.waico && WAICO.has(k)) return rgba(C_EAST, k === 'CHN' ? .9 : .5);
  if (LS.four && SELL4.has(k)) return rgba(k === 'USA' ? COL.gold : COL.toolsT, .95);
  if (LS.walls && LS.order && LS.order[k] != null && LS.order[k] < LS.walls) return 'rgba(214,232,255,.98)';
  if (LS.allies && LS.order && LS.order[k] != null) return 'rgba(190,220,255,.62)';
  return null;
}
/* ===== 20-globe.js ===== */
/* ---------- the globe ---------- */
const host = $('globe');
if (typeof Globe !== 'function') { host.innerHTML = '<p style="padding:90px 30px;color:#adbdc9;font:16px Saira,sans-serif">The 3D globe could not load in this browser.</p>'; return; }
const isUS = k => k === 'USA';
let roles = false, focus = '', dirty = true, paxN = 0;
const ROLE = { USA: 'dom', GBR: 'dom', NLD: 'det', TWN: 'det', KOR: 'det', JPN: 'det' };
const EUR = new Set(['NOR', 'FRA', 'SWE', 'POL', 'AUT', 'HUN', 'ROU', 'LTU', 'LVA', 'EST', 'DEU', 'BGR', 'GRC', 'HRV', 'CHE', 'LUX', 'BEL', 'NLD', 'PRT', 'ESP', 'IRL', 'ITA', 'DNK', 'GBR', 'SVN', 'FIN', 'SVK', 'CZE', 'CYP', 'SRB']);
/* which countries a scene lights: who pays (rents), who is paid (orders), who sells the machines, who makes the chips */
const LIT = { capex: new Set(J.imp.rows.slice(0, 7).map(r => r[0])), tools: new Set(['JPN', 'SGP', 'NLD']), chips: new Set(['TWN', 'KOR', 'CHN']), sides: new Set(['NLD', 'TWN', 'KOR']) };
const PAXO = FX.pax.filter(p => p.order).sort((a, b) => a.order - b.order).map(p => p.iso), PAXI = {}; PAXO.forEach((k, i) => { PAXI[k] = i; });
/* a signatory is lit; the EU signed as the EU, so its members that did not sign themselves stay unlit; Taiwan takes part without signing, and is lit faintly */
const paxLit = k => paxN > 0 && k in PAXI && PAXI[k] < paxN ? 1 : (paxN >= 26 && k === 'TWN') ? 2 : 0;
const focusCol = k => !focus ? null : focus === 'rent' ? (EUR.has(k) ? COL.rent : isUS(k) ? COL.gold : null) : isUS(k) ? COL.gold : LIT[focus] && LIT[focus].has(k) ? (focus === 'capex' ? COL.dollar : focus === 'tools' ? COL.tools : COL.goods) : null;
const capCol = f => { const k = f.properties.iso; if (roles) return ROLE[k] === 'dom' ? rgba(COL.gold, .5) : ROLE[k] === 'det' ? rgba(COL.goods, .5) : 'rgba(120,150,180,.07)';
  { const c = lsCap(k); if (c) return c; }
  const px = paxLit(k); if (px) return rgba(COL.gold, px === 1 ? .34 : .14);
  const fc = focusCol(k); return fc && !isUS(k) ? rgba(fc, focus === 'rent' ? COL.tint : focus === 'capex' ? .09 : .16) : isUS(k) ? COL.landUS : COL.land; };
const strokeCol = f => { const k = f.properties.iso; if (roles) return ROLE[k] === 'dom' ? rgba(COL.gold, .95) : ROLE[k] === 'det' ? rgba(COL.goods, .95) : 'rgba(140,170,200,.2)';
  { const c = lsStroke(k); if (c) return c; }
  if (paxLit(k)) return rgba(COL.gold, .9);
  const fc = focusCol(k); return fc && (isUS(k) || focus !== 'rent') ? rgba(fc, .8) : COL.coast; };
/* animateIn off: the library would grow the globe from a point in its first second, and countries joined during that second came out the size of a pea
   (seen once the machine was busy). The page fades the globe in itself (body.up), which costs nothing to draw */
const globe = Globe({ animateIn: false, rendererConfig: { antialias: !Q.has('noaa'), alpha: true, powerPreference: 'high-performance' } })(host)
  .backgroundColor('rgba(0,0,0,0)').showAtmosphere(true).showGraticules(true)
  .polygonsData(C.features).polygonCapCurvatureResolution(4).polygonCapColor(capCol).polygonSideColor(() => 'rgba(0,0,0,0)').polygonStrokeColor(strokeCol).polygonAltitude(.006).polygonsTransitionDuration(0)
  .arcsData([]).arcStartLat(d => d.s[0]).arcStartLng(d => d.s[1]).arcEndLat(d => d.e[0]).arcEndLng(d => d.e[1])
  .arcColor(d => d.color).arcStroke(d => d.stroke).arcDashLength(d => d.dl).arcDashGap(d => d.dg).arcDashInitialGap(d => d.ig).arcDashAnimateTime(d => d.time).arcAltitudeAutoScale(.3).arcsTransitionDuration(0)
  .arcCircularResolution(innerWidth <= 640 ? 6 : 8).arcCurveResolution(innerWidth <= 640 ? 64 : 96)   /* 31 Dec: round tubes on a finer curve, as on the Circuit's globe (the library's own six sides showed as corners). Eight by 96: with the white bars gone the picture stays about as light as it was for a laptop's own graphics */
  .enablePointerInteraction(false);
/* ready when the night picture is on the globe (asked of the globe itself: the library's own signal fires once, and too early here) */
const globeReady = new Promise(r => { const t0 = performance.now(), look = () => { const m = globe.globeMaterial(); if ((m && m.map && m.map.image) || performance.now() - t0 > 9000) r(); else setTimeout(look, 60); }; setTimeout(look, 60); });

/* The countries as ONE drawing. The globe library draws every country as its own object: 169 of them, each with a top, an unseen
   side wall and an outline, each drawn twice because they are see-through. That is 815 drawing commands for every picture, for
   74 thousand triangles: the graphics chip is idle while the processor queues commands. Here the library builds the countries as
   before, then their tops are joined into one mesh and their outlines into one set of lines, coloured per corner; the library's
   own copies are dropped. The picture is the same (checked by laying one over the other); the count falls to about 25.
   The classes are taken from the library's own objects, so nothing is loaded twice. If anything differs from what is expected,
   the function returns false and the library's own countries stay. */
let LAND = null, landWhy = '';
const LIN = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
const RGBA = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (m) { const p = m[1].split(',').map(Number); return [LIN(p[0]), LIN(p[1]), LIN(p[2]), p.length > 3 ? p[3] : 1]; } const n = parseInt(String(s).slice(1), 16); return [LIN(n >> 16), LIN((n >> 8) & 255), LIN(n & 255), 1]; };
function mergeLand() {
  if (LAND || !ST.merge) return !!LAND;
  try {
    const sc = globe.scene(), groups = []; sc.traverse(o => { if (o.type === 'Group' && o.__data && o.__data.data && o.children.length === 2 && o.children.some(c => c.isLineSegments) && o.children.some(c => c.isMesh && Array.isArray(c.material))) groups.push(o); });
    if (groups.length < 60) { landWhy = 'countries not built yet: ' + groups.length; return false; }
    const m0 = groups[0].children.find(c => c.isMesh), l0 = groups[0].children.find(c => c.isLineSegments);
    const Mesh = m0.constructor, Lines = l0.constructor, Geo = Object.getPrototypeOf(m0.geometry.constructor), Attr = m0.geometry.attributes.position.constructor, MeshMat = m0.material[1].constructor, LineMat = l0.material.constructor;
    if (typeof Geo !== 'function' || !m0.geometry.isBufferGeometry || !m0.geometry.index || !new Geo().isBufferGeometry) { landWhy = 'unexpected geometry'; return false; }
    const cp = [], ci = [], lp = [], li = [], parts = [];
    for (const gp of groups) { const m = gp.children.find(c => c.isMesh), l = gp.children.find(c => c.isLineSegments); m.updateWorldMatrix(true, false); l.updateWorldMatrix(true, false);
      const g1 = m.geometry.groups.find(z => z.materialIndex === 1), pa = m.geometry.attributes.position, ix = m.geometry.index.array, e = m.matrixWorld.elements, c0 = cp.length / 3; if (!g1) continue;
      for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k); cp.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); }
      for (let k = g1.start; k < g1.start + g1.count; k++) ci.push(c0 + ix[k]);
      const la = l.geometry.attributes.position, lx = l.geometry.index ? l.geometry.index.array : null, e2 = l.matrixWorld.elements, b0 = lp.length / 3;
      for (let k = 0; k < la.count; k++) { const x = la.getX(k), y = la.getY(k), z = la.getZ(k); lp.push(e2[0] * x + e2[4] * y + e2[8] * z + e2[12], e2[1] * x + e2[5] * y + e2[9] * z + e2[13], e2[2] * x + e2[6] * y + e2[10] * z + e2[14]); }
      if (lx) for (let k = 0; k < lx.length; k++) li.push(b0 + lx[k]); else for (let k = 0; k < la.count; k++) li.push(b0 + k);
      parts.push({ f: gp.__data.data, c0, c1: cp.length / 3, l0: b0, l1: lp.length / 3 }); }
    { let rm = 0; for (let k = 0; k < cp.length; k += 291) rm = Math.max(rm, Math.hypot(cp[k], cp[k + 1], cp[k + 2])); const want = globe.getGlobeRadius() * 1.006; if (!(Math.abs(rm - want) < want * .01)) { landWhy = 'the globe is still settling (countries at ' + rm.toFixed(1) + ')'; return false; } }   /* joined only at their true size */
    const mk = (pos, idx) => { const g = new Geo(); g.setAttribute('position', new Attr(pos, 3)); g.setAttribute('color', new Attr(new Array(pos.length / 3 * 4).fill(0), 4)); g.setIndex(idx); return g; };
    const cap = new Mesh(mk(cp, ci), new MeshMat({ vertexColors: true, transparent: true, side: 2, depthWrite: true })), line = new Lines(mk(lp, li), new LineMat({ vertexColors: true, transparent: true }));
    cap.frustumCulled = false; line.frustumCulled = false; cap.renderOrder = -2; line.renderOrder = -1;
    sc.traverse(o => { if (!groups.includes(o.parent) && (o.isLineSegments || (o.isMesh && o.material && o.material.type === 'ShaderMaterial' && o.geometry && o.geometry.type === 'SphereGeometry'))) o.renderOrder = -3; });   /* the grid and the air are drawn first, as they were */
    sc.add(cap); sc.add(line); globe.polygonsData([]);
    LAND = { cap, line, parts }; paintLand(); dirty = true; return true;
  } catch (e) { landWhy = String(e); console.warn('countries stay as the library draws them:', e); return false; }
}
function paintLand() { if (!LAND) return; const ca = LAND.cap.geometry.attributes.color, la = LAND.line.geometry.attributes.color;
  for (const p of LAND.parts) { const c = RGBA(capCol(p.f)), s = RGBA(strokeCol(p.f)); for (let k = p.c0; k < p.c1; k++) ca.setXYZW(k, c[0], c[1], c[2], c[3]); for (let k = p.l0; k < p.l1; k++) la.setXYZW(k, s[0], s[1], s[2], s[3]); }
  ca.needsUpdate = true; la.needsUpdate = true; }
const repaintLand = () => { if (LAND) paintLand(); else globe.polygonCapColor(capCol).polygonStrokeColor(strokeCol); };
/* the night picture's brightness. The library drops the globe's own colour once the picture has loaded, so it is put back here */
let texTint = [1, 1, 1];
function texBright(k) { const m = globe.globeMaterial(); if (!m) return; if (!m.color && m.emissive) m.color = new m.emissive.constructor(1, 1, 1); if (m.color) { m.color.setRGB(k * texTint[0], k * texTint[1], k * texTint[2]); }   /* SJ-9 (P5): no needsUpdate: the colour is a uniform, set every picture; asking for a new material in mid-flight made three.js look up the shader program again */ }
/* the pixel globe (an option for Elias, 30 Nov): the night picture brought down to about a third of a degree a square and to four shades, shown without smoothing,
   so the city lights are squares, as a game of that age would draw them. The coasts and the flows stay as fine as they are. Made once, on first use */
let texOrig = null, texPix = null, texIsPix = false;
function texMode(pix) { const m = globe.globeMaterial(), map = m && m.map; if (!map || !map.image) return; if (!texOrig) texOrig = map.image; if (pix === texIsPix) return; texIsPix = pix;
  if (pix) { if (!texPix) { const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(texOrig, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), a = d.data, PAL = [[4, 8, 16], [20, 40, 78], [84, 136, 214], [226, 238, 255]];
      for (let i = 0; i < a.length; i += 4) { const l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255, q = PAL[l < .07 ? 0 : l < .2 ? 1 : l < .45 ? 2 : 3]; a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; } x.putImageData(d, 0, 0); texPix = c; }
    map.image = texPix; map.magFilter = 1003; map.minFilter = 1003; map.generateMipmaps = false; }
  else { map.image = texOrig; map.magFilter = 1006; map.minFilter = 1008; map.generateMipmaps = true; }
  map.dispose(); map.needsUpdate = true; dirty = true; }
let texLoaded = false;
function applyGlobe() {
  /* SJ-6b (Elias, 1 Dec: “I think calmer blue is nicer to look at but the glow of the globe in the sites blue globe is better”): 'mix' is the
     calmer blue's land and coasts with the site's own air (imperial-stack/index.html: atmosphere #3d8eff at 0.2, the globe lit #0a1626 at 0.6) */
  const G = ST.globe, live = G !== 'calm', holo = G === 'holo';
  texTint = holo ? [.5, 1, .74] : [1, 1, 1]; texMode(false);
  if (!texLoaded) { texLoaded = true; globe.globeImageUrl('pass3/vendor/earth-night-4k.jpg'); }
  globe.atmosphereColor(COL.atmo).atmosphereAltitude(live ? .2 : .16); repaintLand();
  const mat = globe.globeMaterial(); if (mat.emissive) { mat.emissive.set(holo ? '#06170f' : live ? '#0a1626' : '#081220'); mat.emissiveIntensity = live ? .6 : .5; } if ('shininess' in mat) mat.shininess = 4; texK = -1;
}
const ctr = globe.controls(); ctr.enableZoom = false; ctr.enableDamping = false; ctr.autoRotate = false; ctr.enabled = false;
const cam = globe.camera(), FOV0 = cam.fov;
let W = 0, H = 0, DPR = 1, ODPR = 1, SVH = 9, OFFY = 0, texK = -1;
const ov = $('ov'), g2 = ov.getContext('2d');
/* SJ-9 (P5): the line-drawing layer is a canvas the size of the screen, laid over the globe. On most scenes nothing is drawn on it, but the
   browser still put it together with the globe in every picture. Now it is hidden while it is empty: one full-screen layer fewer for
   the graphics chip in every picture of a flight. Each drawing call marks the picture as having lines */
let OVD = false, ovShown = true; ['stroke', 'fill', 'fillText', 'drawImage', 'fillRect', 'strokeRect'].forEach(k => { const f = g2[k].bind(g2); g2[k] = (...a) => { OVD = true; return f(...a); }; });
const ovShow = on => { if (on === ovShown) return; ovShown = on; ov.style.visibility = on ? '' : 'hidden'; };
let PH = false, AKN = 1, AKP = 1, DK = 1, OFFX = 0;
const setSharp = s => { try { globe.renderer().setPixelRatio(s); } catch (e) { /* ignore */ } };
PERF.onScale = s => { setSharp(s); dirty = true; };
function fit() {
  W = innerWidth; H = innerHeight; SVH = H / 100; DPR = window.devicePixelRatio || 1; PERF.dpr = DPR; PH = W <= 640; DK = PH ? .4 : 1;
  /* a narrow screen sees the same places from further off: near views from 1.75 times the height, the view from above from 1.42 times the distance */
  AKN = PH ? 1.75 : 1; AKP = PH ? 1.42 : 1;
  globe.width(W).height(H); setSharp(PERF.scale);
  ODPR = Math.min(DPR, PH ? 2 : 1.5);                                             /* the see-through layer: thin lines need no more than this */
  OFFY = PH ? -Math.round(H * .21) : -Math.round(Math.min(168, H * .16)); OFFX = 0; if (globe.globeOffset) globe.globeOffset([OFFX, OFFY]);
  ov.width = Math.round(W * ODPR); ov.height = Math.round(H * ODPR); ov.style.width = W + 'px'; ov.style.height = H + 'px'; dirty = true;
}
const altFor = a => lerp(a * AKN, (1 + a) * AKP - 1, smooth(1.2, 6, a));
fit();
/* ===== 22-flows.js ===== */
/* ---------- flows (SJ-6). The fourth pass's look, kept: a quiet track, a few long streams that end in the flow's own light tint,
   a thin bright core on the lead flows. What changed is how they are switched: EVERY flow of the route is built once and stays
   on the globe; a cue only shows or hides it (and lets it grow in). In SJ-4 each change of scene, and each time the camera
   crossed the height where thin lines replace thick ones, handed the library a new list, and it rebuilt every tube: a stall in
   the middle of a flight. Now nothing is rebuilt while the story runs. ---------- */
function mkArcs(flows) {
  const out = [];
  flows.forEach(f => { const a = at(f.from), b = at(f.to), w = (.12 + .95 * f.k) * (f.thin ? .34 : 1), d = gcDist(a, b);
    const ta = f.solid ? .85 : .24 + .3 * Math.min(1, f.k), sa = .7 + .3 * Math.min(1, f.k * 1.5), tm = ST.rm ? 0 : 1500 + d * 3100, n = f.thin ? 1 : 1 + Math.round(f.k);
    out.push({ s: a, e: b, color: [rgba(f.c, ta), rgba(f.c, ta)], stroke: f.solid ? .8 : Math.max(f.thin ? .17 : .5, w * .84), dl: 1, dg: 0, ig: 0, time: 0, f });
    if (ST.cb && f.side != null) { const o = out[out.length - 1]; o.pat = 1; o.dl = f.side === 1 ? .05 : f.side === 2 ? .012 : 1; o.dg = f.side === 1 ? .022 : f.side === 2 ? .02 : 0; }
    if (f.solid) return;
    /* 31 Dec (Elias: the flows do “not yet look as good as on the original globe”): the Circuit's own recipe. The marks were twice as long and half as
       many, and the lead flows carried a second, plain white bar on top, cut off square at both ends: seen from afar they read as white sticks. Now short
       comets, closer together, on a firmer track; the bright head is the comet's own (story/cinema.js) */
    for (let i = 0; i < n; i++) { const dl = .04 + .03 * f.k, dg = .19 + rnd() * .09, ig = (i + rnd() * .6) / n;
      out.push({ s: a, e: b, color: [rgba(f.c, sa * .55), rgba(f.ct || f.c, 1)], stroke: w * 1.15 + (f.thin ? .05 : .12), dl, dg, ig, time: tm, f }); }
  });
  return out;
}
const known = k => !!(CITY[k] || LL[k]);
const scaled = (rows, c, ct, set) => { rows = rows.filter(r => known(r[0]) && known(r[1])); const mx = Math.max(...rows.map(r => r[2])); return rows.map(([a, b, v]) => ({ from: a, to: b, v, c, ct, k: v / mx, set, id: set + ':' + a + '>' + b })); };
const F_RENT = () => scaled(J.rent.regions.map(r => ['R_' + r[0], 'PLAT', r[2]]), COL.rent, COL.rentT, 'rent');
const F_CAPEX = () => scaled(J.imp.rows.slice(0, 9).map(r => ['PLAT', r[0], r[1]]), COL.dollar, COL.dollarT, 'capex');
const F_TOOLS = () => scaled(J.tools.pairs.filter(p => p[1] !== 'FAB'), COL.tools, COL.toolsT, 'tools');
const F_CHIPS = () => scaled(J.chips.flows, COL.goods, COL.goodsT, 'chips');
/* SJ-7 (R3): the hardware coming home (05), the savings going to New York (06–07), the campuses' orders back to Taiwan (10) */
const F_HW = () => scaled([['TWN', 'PLAT', FX.r3.hw.tw], ['MEX', 'PLAT', FX.r3.hw.mx], ['TWN', 'MEX', 1], ['CHN', 'MEX', 1]], COL.goods, COL.goodsT, 'hw').map(f => f.to === 'MEX' ? { ...f, k: .12 } : f);   /* the parts into Mexico: thin lines, no figure */
const F_SAVE = () => scaled([['CHN', 'NYCC', 724], ['TWN', 'NYCC', 300], ['KOR', 'NYCC', 300], ['DEU', 'NYCC', 228], ['JPN', 'NYCC', 217]], COL.dollar, COL.dollarT, 'save').map(f => ({ ...f, k: .45 }));   /* arrows, not measures: one width (the label says so) */
const F_CAMP = () => ['D_ABI', 'D_ATL', 'D_HYP', 'D_MEM', 'D_NC', 'D_NM', 'D_TWF', 'D_WI'].map(k => ({ from: k, to: 'TWN', v: 1, c: COL.dollar, ct: COL.dollarT, k: .2, set: 'camp', id: 'camp:' + k }));
const F_SIDES = () => [{ from: 'R_EUR', to: 'PLAT', v: RENT.EUR[2], c: COL.rent, ct: COL.rentT, k: 1, side: 0 }, { from: 'NLD', to: 'TWN', v: pair('NLD', 'TWN'), c: COL.tools, ct: COL.toolsT, k: 1, side: 1 }, { from: 'PLAT', to: 'TWN', v: IMP.TWN, c: COL.dollar, ct: COL.dollarT, k: 1, side: 2 }].map(f => ({ ...f, solid: true, set: 'sides', id: 'sides:' + f.side }));
let ARCS = [], thinNow = false;
function buildScenes() { seed = 7; const sets = [...F_RENT(), ...F_CAPEX(), ...F_TOOLS(), ...F_CHIPS(), ...F_HW(), ...F_SAVE(), ...F_CAMP()];
  ARCS = [...mkArcs(sets), ...mkArcs(sets.map(f => ({ ...f, thin: true }))), ...mkArcs(F_SIDES())];
  if (ST.cb) ARCS.forEach(o => { o.stroke *= 1.3; });
  ARCS.forEach(o => { o.p = -1; }); globe.arcsData(ARCS); flowKey = ''; }
/* how much of a flow is shown (0 hidden, 1 whole), from the story's clock. One place says which flows a moment shows */
const RENT_ON = { EUR: 'I2b.back', APAC: 'I5.apac', AMER: 'I5.amer', MEA: 'I5.mea', CHN: '10.thin' };
function flowWant(f) {
  if (!started) return f.set === 'sides' ? 0 : 1;                                  /* EN-4: the start screen shows the whole Circuit, every flow, close in (was: the rents alone) */
  if (f.set === 'sides') return btw('I11.s' + (f.side === 0 ? 1 : f.side === 2 ? 2 : 3), '32') ? 1 : 0;
  /* SJ-8 (T14): the preview at the start: the finale's picture, every flow at once.
     SJ-9 (P1): from the press that opens the preview (so they stand whole by its first letter) until the camera leaves for the moat.
     Before, they came in at “the system” and went at “as well as I do”, both on the same page: the page, read whole, showed none */
  if (started && UL[U] && UL[U].u === '0p' || btw('0p', '0b.ring')) return f.set === 'sides' ? 0 : 1;
  /* SJ-7 (R3): at I15 the whole circuit turns at once: every flow of the route */
  if (on('I15.all') && !on('51')) return f.set === 'sides' ? 0 : 1;
  if (f.set === 'hw') return btw('32.svr', '34') ? (f.from === 'TWN' && f.to === 'PLAT' ? 1 : f.from === 'MEX' ? +on('32b.fig') : +on('32b.parts')) : 0;
  if (f.set === 'save') return btw('36b.arrows', '38') ? 1 : 0;
  if (f.set === 'camp') return btw('50b.orders', 'I15.all') ? 1 : 0;   /* SJ-9: they stay until the whole circuit takes them up (before: gone at I15, drawn again two seconds later) */
  if (on('I11.above')) return 0;
  if (f.set === 'rent') { const r = f.from.slice(2); return (btw(RENT_ON[r], '17') || (r === 'EUR' && btw('23.more', '24'))) ? 1 : 0; }
  if (f.set === 'capex') return btw('17.out', 'I8') && (f.to === 'MEX' ? on('17.mex') : f.to === 'TWN' ? on('17.pac') : on('17b.imp')) ? 1 : 0;
  if (f.set === 'tools') { if (btw('24.walk', '25')) return f.from === 'NLD' && (f.to === 'CHN' || f.to === 'TWN') ? 1 : 0; return btw('18b.dots', '28') && !btw('22', '24') ? (btw('18b.dots', 'I8') ? +(f.from === 'NLD' && f.to === 'TWN') : 1) : 0; }
  if (f.set === 'chips') return btw('28.chips', 'I11.above') ? (on('29.chn') || f.from === 'TWN' ? 1 : 0) : 0;
  return 0;
}
let flowKey = '', flowAnim = false, flowT = 0;
/* SJ-15 (a trial for stills only, never on by default: Elias judges it first): ?dim=0.2 draws the flows that are not the current step's
   own at a fifth of their strength, so the step's flows stand out. Which set belongs to which step: */
const DIM15K = Q.has('dim') ? qn('dim', .2) : null, DIM15 = { rent: [1], capex: [2], tools: [3], chips: [4], hw: [5], save: [6, 7], camp: [10] };
/* SJ-9 (P1 and the ending): two faults made the flows look broken where many are shown at once (the preview, the finale's callback).
   (1) The thin copies are chosen by the camera's height, but only when it is not flying: on a zoom-out (Taiwan to the pole) the hair-thin
   copies were carried all the way up, then on landing every flow was taken back and drawn again from its start as a thick one. Now a
   zoom-out takes the thick copies at take-off (the height it will land at decides), and a swap carries each flow's drawn share across, so
   a flow that stands whole stays whole. (2) A flow grew by a fixed share per picture (4.5%): 0.3 s at 75 Hz, several seconds on a slow
   machine. It now grows in 320 ms and goes in 220 ms, whatever the screen's rate */
const FLOW_IN = 320, FLOW_OUT = 220;
let WARMING = false;   /* SJ-9 (P5): while the shapes are handed to the graphics chip (90-boot.js), flowSync leaves them be */
function flowSync(now, alt) { if (WARMING) return;
  const dt = clamp(now - (flowT || now), 0, 250); flowT = now;   /* a slow picture grows a flow as far as its time, up to a quarter second */
  /* seen from close by a flow is drawn thinner: the thin copies take over (see above for flights) */
  const land = tw && tw.fl ? tw.fl.at(1).alt : null, a = tw ? (land != null && land > alt ? land : null) : alt;
  if (a != null) { const t = a < (thinNow ? .8 : .72); if (t !== thinNow) { const pBy = {}; for (const d of ARCS) if (d.f.set !== 'sides' && !!d.f.thin === thinNow && d.p > 0) pBy[d.f.id] = Math.max(pBy[d.f.id] || 0, d.p);
      thinNow = t; for (const d of ARCS) if (d.f.set !== 'sides') { if (!!d.f.thin === thinNow) d.p = pBy[d.f.id] || 0; else d.p = 0; } flowKey = ''; } }
  const key = CUEI + (thinNow ? 't' : 'T') + (started ? 1 : 0) + ':' + U; if (key === flowKey && !flowAnim) return; flowKey = key; flowAnim = false;
  const up = ST.rm ? 1 : dt / FLOW_IN, dn = ST.rm ? 1 : dt / FLOW_OUT;
  for (const d of ARCS) { const f = d.f, want = f.set === 'sides' ? flowWant(f) : (!!f.thin === thinNow ? flowWant(f) : 0);
    if (d.p < 0) d.p = want; if (d.p !== want) { d.p = want > d.p ? Math.min(want, d.p + Math.max(up, 1e-3)) : Math.max(want, d.p - Math.max(dn, 1e-3)); flowAnim = true; }
    const o = d.__threeObjArc, m = o && o.children[0]; if (!m || !m.geometry) { if (want) flowAnim = true; continue; }
    const vis = d.p > .001; if (o.visible !== vis) o.visible = vis; if (!vis) continue;
    if (DIM15K != null) { const st = UL[U] ? UL[U].step : 0, act = !DIM15[f.set] || DIM15[f.set].includes(st), k = act ? 1 : DIM15K; if (m.__dim !== k) { const ca = m.geometry.attributes.color; if (ca && ca.itemSize === 4) { if (!m.__c0) m.__c0 = ca.array.slice(); for (let i = 3; i < ca.array.length; i += 4) ca.array[i] = m.__c0[i] * k; ca.needsUpdate = true; m.__dim = k; } } }
    const ix = m.geometry.index, n = ix ? ix.count : (m.geometry.attributes.position || { count: 0 }).count, pp = ease(d.p), cnt = pp >= 1 ? Infinity : ix ? Math.floor(clamp(pp) * 64) * (n / 64) : Math.floor(clamp(pp) * n);
    if (m.__dr !== cnt) { m.geometry.setDrawRange(0, cnt); m.__dr = cnt; } }
  if (flowAnim) { dirty = true; FR.mark('flows'); }
}
/* ===== 24-proj.js ===== */
/* ---------- projecting onto the stage ---------- */
const GR = globe.getGlobeRadius ? globe.getGlobeRadius() : 100;
let MV, PR, CP;
function camSync() { ctr.update(); cam.updateMatrixWorld();   /* the library turns the camera to face the globe only when it next draws; asked here, so labels are placed with this picture's view, not the last one's */ MV = cam.matrixWorldInverse.elements; PR = cam.projectionMatrix.elements; CP = cam.position; }
function proj(p) {
  const x = p.x, y = p.y, z = p.z, vx = MV[0] * x + MV[4] * y + MV[8] * z + MV[12], vy = MV[1] * x + MV[5] * y + MV[9] * z + MV[13], vz = MV[2] * x + MV[6] * y + MV[10] * z + MV[14];
  const cx = PR[0] * vx + PR[4] * vy + PR[8] * vz + PR[12], cy = PR[1] * vx + PR[5] * vy + PR[9] * vz + PR[13], cw = PR[3] * vx + PR[7] * vy + PR[11] * vz + PR[15];
  const dx = x - CP.x, dy = y - CP.y, dz = z - CP.z, a = dx * dx + dy * dy + dz * dz, b = 2 * (CP.x * dx + CP.y * dy + CP.z * dz), c = CP.x * CP.x + CP.y * CP.y + CP.z * CP.z - GR * GR * .998, disc = b * b - 4 * a * c;
  let hid = false; if (disc > 0) { const s = (-b - Math.sqrt(disc)) / (2 * a); hid = s > 0 && s < .999; }
  return { x: (cx / cw * .5 + .5) * W, y: (1 - (cy / cw * .5 + .5)) * H, hid, ok: cw > 0 };
}
const P = (ll, alt = 0) => proj(globe.getCoords(ll[0], ll[1], alt));
function arcCurve(a, b) {
  const alt = gcDist(a, b) / 2 * .3, c0 = globe.getCoords(a[0], a[1], 0), c3 = globe.getCoords(b[0], b[1], 0), m1 = gc(a, b, .25), m2 = gc(a, b, .75), c1 = globe.getCoords(m1[0], m1[1], alt * 1.5), c2 = globe.getCoords(m2[0], m2[1], alt * 1.5);
  return t => { const u = 1 - t, k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t; return { x: k0 * c0.x + k1 * c1.x + k2 * c2.x + k3 * c3.x, y: k0 * c0.y + k1 * c1.y + k2 * c2.y + k3 * c3.y, z: k0 * c0.z + k1 * c1.z + k2 * c2.z + k3 * c3.z }; };
}
const atp = k => at(k) || POVLL[k];
/* ===== 26-camera.js ===== */
let turn = 0;
/* EN-4 (Elias, 14 Dec): on the start screen the Circuit turns close in, so its flows read behind the doors (the story's first flight starts under the fade) */
const STARTPOV = [31, -46, 1.08], preStart = () => { try { return !started; } catch (e) { return true; } };   /* started is declared later (60-start.js) */
function pAt(s, off) { const pv = POV[s.pov], kf = ST.rm ? null : s.kf; if (preStart() && (s.pov === 'HOME' || pv === POV.HOME)) return [STARTPOV[0], STARTPOV[1] + turn * .55, STARTPOV[2]]; if (!kf) return s.pov === 'HOME' || pv === POV.HOME ? [pv[0], pv[1] + turn, pv[2]] : pv;
  let i = 0; while (i < kf.length - 1 && off >= kf[i + 1][0]) i++; if (i >= kf.length - 1 || off <= kf[0][0]) { const q = kf[off <= kf[0][0] ? 0 : kf.length - 1]; return [q[1], q[2], q[3]]; }
  const a = kf[i], b = kf[i + 1], u = smooth(a[0], b[0], off); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; }
const fovOf = s => s.pov === 'POLE' ? 24 : FOV0;
function pose(y) {
  const s = SEGS.find(q => y < q.y1) || SEGS[SEGS.length - 1];
  if (s.k === 'P') { const p = pAt(s, y - s.y0); return { lat: p[0], lng: p[1], alt: p[2], fov: fovOf(s), s, u: 0, tt: 0 }; }
  const i = SEGI[s.id], sa = SEGS[i - 1], sb = SEGS[i + 1], tt = clamp((y - s.y0) / s.L), u = s.glide ? tt : ease(tt),   /* SJ-7: a long hop is crossed evenly; its clock carries the glide */ A = pAt(sa, sa.L), B = pAt(sb, 0);
  if (ST.rm) { const e = tt < .5 ? A : B; return { lat: e[0], lng: e[1], alt: e[2], fov: tt >= .5 ? fovOf(sb) : fovOf(sa), s, u: tt < .5 ? 0 : 1, tt, cut: 1 - Math.min(1, Math.abs(tt - .5) / .06) }; }
  if (s.tilt) return { lat: lerp(A[0], B[0], u), lng: lerp(A[1], B[1], u), alt: lerp(A[2], B[2], u), fov: lerp(fovOf(sa), fovOf(sb), u), s, u, tt };
  const d = gcDist([A[0], A[1]], [B[0], B[1]]), p = d < 1e-4 ? [A[0], A[1]] : gc([A[0], A[1]], [B[0], B[1]], u); return { lat: p[0], lng: p[1], alt: lerp(A[2], B[2], u) + (s.bump || 0) * Math.sin(Math.PI * u), fov: FOV0, s, u, tt };
}
/* ---------- SJ-7 (A5) marked the long hops (GLIDE_DEG of arc or GLIDE_ALT of altitude): `s.glide`. Auto waits for them and the
   arrival theatre (the front's bursts, the landing pulse) starts when one lands. SJ-8 keeps the marks and replaces the curve (below). ---------- */
const GLIDE_DEG = 18, GLIDE_ALT = .9;
const hopOf = s => { const i = SEGI[s.id], A = pAt(SEGS[i - 1], SEGS[i - 1].L), B = pAt(SEGS[i + 1], 0); return { deg: gcDist([A[0], A[1]], [B[0], B[1]]) * 180 / Math.PI, dalt: Math.abs(B[2] - A[2]) }; };
SEGS.forEach(s => { if (s.k !== 'T' || s.tilt) return; const h = hopOf(s); s.hop = h; if (h.deg >= GLIDE_DEG || h.dalt >= GLIDE_ALT) s.glide = 1; });
/* the camera as a point in space (globe radii), for path lengths */
const camXYZ = ps => { const v = vec([ps.lat, ps.lng]), r = 1 + ps.alt; return [v[0] * r, v[1] * r, v[2] * r]; };
/* ---------- SJ-8 (T1) · THE FLIGHT. Elias, 2 Dec: “like an old man holding a camera … it should go slow → fast → slow, as if it is
   a flying thing going fast and then landing”; zoom-outs fast, then settling. Measured cause (REVIEW-8.md, T1, the real camera sampled each picture):
   the speed rose slowly (k^1.5) and peaked late, at 37–48% of the time, so a flight read as a slow lift-off and a hesitant middle;
   the NATO-and-Russia pull-back took 4.5 s (4.9 s on Elias's machine); short hops ran one symmetric ease twice over; and every cue
   inside a place nudged the camera by up to 1.4° (the drift), so between flights it kept shifting a little.
   Now a move is planned once, from where the camera is to where it must land, in the camera's own terms (van Wijk and Nuij 2003):
   one speed hump with a quick take-off (the peak at 12–18% of the time) and a long landing; the pan along the great circle; the
   altitude on a log scale, leading the pan when it zooms out and following it when it zooms in; long hops rise a little in the
   middle; the duration from the move's perceived length (screenfuls), with a hard cap on the peak speed. No overshoot, no roll.
   Places no longer drift between cues (DRIFT in 10-route.js). Three presets (Camera feel in Bench settings). ---------- */
const CAMFEEL = {
  calm: { kp: .18, b: 2.6, long: [2600, 3200], zo: [2000, 2600], short: [1000, 1700], v: .7, cap: 1.6 },
  default: { kp: .15, b: 3.1, long: [2200, 2800], zo: [1600, 2200], short: [850, 1400], v: .95, cap: 2.3 },
  lively: { kp: .12, b: 3.5, long: [1800, 2300], zo: [1300, 1700], short: [700, 1100], v: 1.25, cap: 3.1 } };
const FEEL = () => CAMFEEL[ST.cam] || CAMFEEL.default;
/* the speed profile: a smooth rise to the peak at kp (sin²), then v = (1 − s)^b · (1 + b s): no kink at the peak, zero speed and zero
   acceleration at both ends. Returned as the share of the way covered at each share of the time */
const PROF_C = {};
function flightCurve(P) { const key = P.kp + '|' + P.b; if (PROF_C[key]) return PROF_C[key]; const N = 600, c = new Float32Array(N + 1); let sum = 0;
  for (let i = 1; i <= N; i++) { const k = (i - .5) / N, v = k < P.kp ? Math.pow(Math.sin(Math.PI / 2 * k / P.kp), 2) : (() => { const x = (k - P.kp) / (1 - P.kp); return Math.pow(1 - x, P.b) * (1 + P.b * x); })(); sum += v; c[i] = sum; }
  for (let i = 0; i <= N; i++) c[i] /= sum;
  return (PROF_C[key] = k => { k = clamp(k); const x = k * N, i = Math.min(N - 1, Math.floor(x)); return c[i] + (c[i + 1] - c[i]) * (x - i); }); }
const TANH = () => Math.tan((FOV0 || 40) * Math.PI / 360);
const scrW = alt => Math.min(2.6, 2 * Math.max(.02, alt) * TANH());   /* how much of the globe (in radii) one screen spans at this altitude */
const camScale = () => clamp(1 / Math.sqrt(SPD()), .75, 1.15);   /* SJ-8 (T2): faster auto shortens flights, never below 0.75 of their length */
/* plan one move from pose A to pose B (raw altitudes, as pose() gives them). y0, y1: the story's positions, to find a long hop */
function planFlight(A, B, y0, y1, v0 = 0) { const P0 = FEEL(), P = v0 > 0 ? { ...P0, kp: 0 } : P0, F = flightCurve(P),   /* SJ-8 (reader 1, C1): a flight that takes over from one in the air starts at the speed the camera has, with no second take-off */ d = gcDist([A.lat, A.lng], [B.lat, B.lng]), la = Math.log(A.alt + .05), lb = Math.log(B.alt + .05);
  if (d < 2e-4 && Math.abs(lb - la) < .01 && Math.abs((A.fov || FOV0) - (B.fov || FOV0)) < .05) return null;
  const lo = Math.min(y0, y1), hi = Math.max(y0, y1), gs = SEGS.filter(s => s.glide && s.y1 > lo + 1e-6 && s.y0 < hi - 1e-6), seg = gs.length ? (y1 >= y0 ? gs[gs.length - 1] : gs[0]).id : null;
  const deg = d * 180 / Math.PI, kind = lb - la > .45 && deg < 30 ? 'zo' : seg ? 'long' : 'short', scr = d / scrW(Math.max(A.alt, B.alt));
  const bump = kind === 'long' ? Math.min(Math.log(1.6), .2 * Math.log(1 + 1.5 * scr)) : 0, out = lb > la, f0 = A.fov || FOV0, f1 = B.fov || FOV0;
  /* the path first, by a parameter s (0 → 1): the pan along the great circle; log altitude leads the pan when zooming out (1 − (1 − s)²)
     and follows it when zooming in (s²); a long hop rises a little in the middle. Then the time: the path is measured in screenfuls
     and walked so that the share of the way covered follows the profile. So the felt speed has exactly one hump, at kp */
  const geo = s2 => { const z = out ? 1 - (1 - s2) * (1 - s2) : s2 * s2, ll = d < 2e-4 ? [B.lat, B.lng] : gc([A.lat, A.lng], [B.lat, B.lng], s2);
    return { lat: ll[0], lng: ll[1], alt: Math.exp(la + (lb - la) * z + bump * Math.sin(Math.PI * s2)) - .05, fov: lerp(f0, f1, s2), p: s2 }; };
  const N = 240, Ls = new Float32Array(N + 1); let S = 0, prev = geo(0);
  for (let i = 1; i <= N; i++) { const q = geo(i / N); S += Math.hypot(gcDist([prev.lat, prev.lng], [q.lat, q.lng]) / scrW((prev.alt + q.alt) / 2), Math.log((q.alt + .05) / (prev.alt + .05))); Ls[i] = S; prev = q; }
  if (S < 1e-6) return null; for (let i = 0; i <= N; i++) Ls[i] /= S;
  const at = k => { const f = F(k); let lo2 = 0, hi2 = N; while (hi2 - lo2 > 1) { const m = (lo2 + hi2) >> 1; if (Ls[m] < f) lo2 = m; else hi2 = m; } const t = Ls[hi2] - Ls[lo2] > 1e-9 ? (f - Ls[lo2]) / (Ls[hi2] - Ls[lo2]) : 0; return geo(k >= 1 ? 1 : (lo2 + t) / N); };
  let pk = 0; { const M = 200; for (let i = 1; i <= M; i++) pk = Math.max(pk, (F(i / M) - F((i - 1) / M)) * M); }   /* the profile's peak, in shares of the way per share of the time */
  const R = P[kind]; let dur = v0 > 0 ? clamp(pk * S / v0 * 1000, R[0] * .5, R[1]) : clamp(S / P.v * 1000, R[0], R[1]); pk = pk * S / (dur / 1000);
  if (pk > P.cap) dur = Math.min(R[1] * 1.35, dur * pk / P.cap);   /* the hard cap on the peak speed */
  dur *= camScale();
  return { at, dur: Math.round(dur), kind, seg, S, F, cont: v0 > 0 }; }
/* the felt speed of a flight in the air, in screenfuls a second, at share k of its time */
const flightSpeed = (fl, k) => { const d = .004, a = clamp(k - d), b = clamp(k + d); return fl.S * (fl.F(b) - fl.F(a)) / ((b - a) * fl.dur / 1000 || 1); };
/* the check (T1): every move of this view between two of its camera cues, flown on the planner at 60 pictures a second, in the
   reader's order. For each: kind, ms, peak over average speed, the share of the time before the peak, the share of the way covered in
   the last third and the last 45% of the time, the peak in screenfuls a second, one maximum only (the speed rises, then falls), and
   the largest move of the landing place on screen in the last 150 ms */
function glideCheck(Hpx = innerHeight) { const out = []; let prev = null, A = null;
  UL.forEach(u => u.cams.forEach(c => { if (prev != null && Math.abs(c.y - prev) > 1e-6) { const pa = A || pose(prev), pb = pose(c.y), fl = planFlight(pa, pb, prev, c.y);
    if (fl) { const n = Math.max(8, Math.round(fl.dur / 1000 * 60)), P0 = []; for (let i = 0; i <= n; i++) P0.push(fl.at(i / n));
      const sp = P0.slice(1).map((q, i) => Math.hypot(gcDist([P0[i].lat, P0[i].lng], [q.lat, q.lng]) / scrW((q.alt + P0[i].alt) / 2), Math.log((q.alt + .05) / (P0[i].alt + .05)))), avg = sp.reduce((a, b) => a + b, 0) / sp.length || 1e-9;
      const iPk = sp.indexOf(Math.max(...sp)), cum = []; sp.reduce((a, b, i) => (cum[i] = a + b), 0); const tot = cum[cum.length - 1] || 1e-9, share = f => 1 - (cum[Math.floor(n * f) - 1] || 0) / tot;
      let humps = 0; for (let i = 1; i < sp.length - 1; i++) if (sp[i] > sp[i - 1] + 1e-9 && sp[i] >= sp[i + 1] && sp[i] > avg * .3) humps++;
      const T = vec([pb.lat, pb.lng]), scr = p => { const C = camXYZ(p), v = [T[0] - C[0], T[1] - C[1], T[2] - C[2]], fz = [-C[0], -C[1], -C[2]], cos = clamp((v[0] * fz[0] + v[1] * fz[1] + v[2] * fz[2]) / Math.hypot(...v) / Math.hypot(...fz), -1, 1); return Math.tan(Math.acos(cos)) / TANH() * Hpx / 2; };
      const px = P0.map(scr), last = Math.max(1, Math.round(.15 * 60)), steps = px.slice(n - last).map((x, i) => Math.abs(x - px[n - last - 1 + i]));
      out.push({ unit: u.u, kind: fl.kind, hop: fl.seg || '', ms: fl.dur, peak: +(sp[iPk] / avg).toFixed(2), tPeak: +(iPk / n).toFixed(2), last3: +share(2 / 3).toFixed(3), last45: +share(.55).toFixed(3), maxScr: +(sp[iPk] * 60).toFixed(2), humps, step: +Math.max(...steps).toFixed(2) }); }
    A = null; } prev = c.y; }));
  return out; }
/* ===== 28-flags.js ===== */
/* ---------- flags, drawn small and simple; firm tags (name, ticker, flag, what the firm does there) ---------- */
const FLAG = {
  US: '<rect width="20" height="14" fill="#f4f6f8"/><path d="M0 1h20M0 3h20M0 5h20M0 7h20M0 9h20M0 11h20M0 13h20" stroke="#b5384a" stroke-width="1.08"/><rect width="9" height="7.500" fill="#2b4170"/>',
  NL: '<rect width="20" height="14" fill="#f4f6f8"/><rect width="20" height="4.700" fill="#ad2b3c"/><rect y="9.300" width="20" height="4.700" fill="#274a8f"/>',
  IE: '<rect width="20" height="14" fill="#f4f6f8"/><rect width="6.700" height="14" fill="#2c8b5b"/><rect x="13.300" width="6.700" height="14" fill="#e58a3c"/>',
  TW: '<rect width="20" height="14" fill="#c8323f"/><rect width="10" height="7" fill="#243e8c"/><circle cx="5" cy="3.500" r="1.700" fill="#f4f6f8"/>',
  KR: '<rect width="20" height="14" fill="#f4f6f8"/><path d="M6.600 7a3.400 3.400 0 016.800 0z" fill="#c8323f"/><path d="M6.600 7a3.400 3.400 0 006.800 0z" fill="#274a8f"/><path d="M2.600 3.400l2-1.700M3.400 4.400l2-1.700M14.600 10.300l2-1.700M15.400 11.300l2-1.700M15.200 2.300l1.800 1.900M14.300 3.200l1.800 1.900M3 10.800l1.800 1.900M3.900 9.900l1.800 1.900" stroke="#1c2630" stroke-width=".8"/>',
};
const flag = k => `<span class="fl"><svg viewBox="0 0 20 14" aria-hidden="true">${FLAG[k]}</svg></span>`;
const TICK = { Alphabet: 'GOOGL', Amazon: 'AMZN', Microsoft: 'MSFT', Meta: 'META', Apple: 'AAPL' };
const ftag1 = (fl, name, tick, what) => `<span class="ftag one">${flag(fl)}<b>${esc(name)}${tick ? `<i>${esc(tick)}</i>` : ''}</b><em>${esc(what)}</em></span>`;
const ftag = (fl, name, tick, val, what, ct) => `<span class="ftag"${ct ? ` style="--ct:${ct}"` : ''}>${flag(fl)}<b>${esc(name)}${tick ? `<i>${esc(tick)}</i>` : ''}</b>${val ? `<strong>${esc(val)}</strong>` : '<span></span>'}${what ? `<small>${esc(what)}<a title="The link to the firm web is wired in the build" role="link" aria-disabled="true">Firm web ›</a></small>` : ''}</span>`;
/* draft, for the data round (SJ-3) to check: where each firm sits, its ticker and what it does there */
const FIRMS_NL = [['NL', 'ASML', 'ASML', 'lithography', 'Veldhoven'], ['NL', 'ASM Int’l', 'ASM', 'deposition', 'Almere'], ['NL', 'BESI', 'BESI', 'packaging', 'Duiven']];
const FIRMS_AS = [['TW', 'TSMC', '2330', 'contract fabs', 'Hsinchu'], ['KR', 'Samsung', '005930', 'memory, fabs', 'Pyeongtaek'], ['KR', 'SK hynix', '000660', 'AI memory', 'Icheon']];
/* ===== 30-taginf.js ===== */
/* ---------- tags on the globe ---------- */
const TAGS = [], tagsEl = $('tags');
function tag(o) { const e = document.createElement('div'); e.className = 'tag ' + (o.cls || ''); e.style.setProperty('--c', o.c || '#adbdc9'); e.style.setProperty('--ct', o.ct || '#e4ecf3'); e.innerHTML = `<i class="dot" style="left:${-(o.dx || 0) - 3.5}px;top:${-(o.dy || 0) - 3.5}px"></i><span class="p">${o.html}</span>`; if (o.nodot) e.firstChild.remove(); else o.dot = e.firstChild; tagsEl.appendChild(e); o.el = e; o.on = false; TAGS.push(o); return o; }
const st = i => ({ c: STEPS[i].c, ct: STEPS[i].ct });
/* landmarks (Elias, 30 Nov): a small building at each place the story stops at or names, drawn in the guide's own light, labelled,
   shown when the camera arrives and still at rest. One sheet of line drawings; they are placed like every other label */
const LM = {
  icc: '<path d="M3 21h26M6 21V9h6v12M13 21V5h7v16M21 21V11h5v10M15 8h3M15 12h3M15 16h3"/>',
  peace: '<path d="M3 21h26M5 21v-8h16v8M8 13V9l5-3 5 3v4M23 21V4l2-2 2 2v17M9 21v-4h3v4M15 21v-4h3v4"/>',
  binnen: '<path d="M3 21h26M9 21V10l7-6 7 6v11M6 21V7l1.500-3L9 7M23 7l1.500-3L26 7v14M14 21v-5a2 2 0 014 0v5M16 9v2"/>',
  dock: '<path d="M2 20h28M5 20V8l5-2v14M12 20V4h6v16M20 20V10l6 2v8M2 23q2-1.500 4 0t4 0 4 0 4 0 4 0 4 0 4 0"/>',
  city: '<path d="M3 21h26M8 21V12q0-8 3.500-8T15 12v9M18 21V7h6v14M20 10h2M20 13h2M20 16h2M9 12h5M9 16h5"/>',
  wall: '<path d="M3 21h26M5 10l11-6 11 6M6 10h20M8 12v7M12 12v7M16 12v7M20 12v7M24 12v7"/>',
  campus: '<ellipse cx="16" cy="12" rx="12" ry="6"/><ellipse cx="16" cy="12" rx="6.500" ry="3"/><path d="M4 12v4q12 7 24 0v-4"/>',
  fab: '<path d="M3 21h26M5 21V11l6 3v-3l6 3v-3l6 3v7M25 21V5h3v16M8 17h3M14 17h3"/>',
  gov: '<path d="M3 21h26M6 21v-7h20v7M11 14q0-7 5-7t5 7M16 7V3M10 21v-4M14 21v-4M18 21v-4M22 21v-4"/>',
  dc: '<path d="M2 21h28M4 21v-8h10v8M17 21v-8h11v8M6 16h6M19 16h7M9 13V9M22 13V9"/>',
};
const lm = (k, name, sub) => `<span class="lmk"><svg viewBox="0 0 32 24" width="32" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LM[k]}</svg><span><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></span>`;
/* ===== 32-tags.js ===== */
/* ---------- rides, and every label on the globe (SJ-6). A label is shown between two cues of the stage table, so the picture
   changes when the story does. New labels are drafts; figures are the engine's own data (journey.json, facts.json) ---------- */
const RIDE = {}; SEGS.filter(s => s.ride).forEach(s => { const f = arcCurve(atp(s.ride[0]), atp(s.ride[1])), a = s.ride[2] || 0, b = s.ride[3] == null ? 1 : s.ride[3]; RIDE[s.id] = t => f(a + (b - a) * t); });
const SIDE = [arcCurve(at('R_EUR'), at('PLAT')), arcCurve(at('NLD'), at('TWN')), arcCurve(at('PLAT'), at('TWN'))];
const ISLES = [['Jersey', [49.21, -2.13], 4.3], ['Guernsey', [49.45, -2.58], 2.8], ['Isle of Man', [54.24, -4.55], 2.7]], FAR = [['Bermuda', [32.3, -64.78], 5.4], ['Cayman Islands', [19.31, -81.25], 6.7], ['British Virgin Islands', [18.43, -64.62], 7.0]];
/* a hard word inside a label: the same hover-over as in the guide's line */
const df = (key, text) => `<dfn class="df" data-d="${key}" tabindex="0">${esc(text)}</dfn>`;
const ARC_WH = arcCurve(at('WASH'), at('HAGUE')), ARC_WS = arcCurve(at('WASH'), at('SHEN')), ARC_TN = arcCurve(at('TWN'), at('NLD'));
function buildTags() {
  TAGS.forEach(t => t.el.remove()); TAGS.length = 0; const nw = !PH, H0 = { c: COL.holo, ct: COL.holoT }, G0 = { c: COL.gold, ct: COL.gold }, E0 = { c: C_EAST, ct: '#ffc4a8' }, N0 = { c: C_NATO, ct: '#d4e8ff' };
  /* SJ-8: 8b's beat was only the place's drift, which T1 retired; the joke about Irish independence now lights a label (a draft) */
  tag({ ll: at('DUB'), dx: 30, dy: 44, pdx: 12, pdy: 30, cls: 'two', ...H0, nodot: 1, html: `<span>Ireland</span><small>a republic since 1949</small>`, show: () => btw('8b.irl', '9') });
  /* SJ-8 (T14): the system preview, and the finale's callback to it */
  tag({ ll: [44, -33], dx: -80, dy: -30, pdx: -80, pdy: -60, cls: 'big two', ...H0, nodot: 1, html: `<span>The Circuit</span><small>every flow of this route, at once</small>`, show: () => btw('0p.cx', '0p.fade') });
  tag({ ll: [56, -28], dx: -120, dy: -60, pdx: -120, pdy: -70, cls: 'big two', ...H0, nodot: 1, html: `<span>The picture from the start</span><small>every flow of this route, now named</small>`, show: () => btw('I15.call', '51') });
  /* SJ-6b · the introduction: Max at Palo Alto; the moat round Silicon Valley, then the Atlantic (SJ-12: Seigniora's desk in New York removed) */
  tag({ ll: [37.44, -122.14], dx: -250, dy: -70, pdx: -150, pdy: -80, cls: 'lm', ...H0, html: lm('campus', 'Palo Alto', 'home'), show: () => btw('0a.home', '1') });
  tag({ ll: [37.44, -122.14], dx: 34, dy: 26, pdx: -60, pdy: 40, cls: 'big two title-tag', ...G0, html: `<span><svg class="crest" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17h16l1.5-9-5 3.5L12 5 7.5 11.5 2.5 8z"/></svg>Title 1 · <b>Count of Palo Alto</b></span><small>more to come along the way</small>`, show: () => btw('0a.title', '0b') });
  /* SJ-11 (F8; Elias, 3 Dec: the marker “dollar is issued here” “disappears as quickly as it appears and is thus unreadable. I wonder how relevant it is.”):
     it lived from “issuing money” to “monopolies”, two clauses of one passage, and Washington is off the close camera on Silicon Valley. Gone; the new
     opening carries the point. Her money label below now holds through the whole scene */
  /* SJ-11b (Elias, 3 Dec, after seeing the Analyst: “random tabs … they aren't in the Max one either. Remove them.”): the Analyst-only labels “money · the oldest monopoly”, “Silicon Valley · where the platforms are run” and “Brave1 Dataroom” are gone; the Analyst's floating labels are now the same set as Max's (only the words of the held ones differ). The facts stay in the passages. */
  [[[39.1, -124.2], -150, -14, 'Rivals'], [[39.15, -120.2], 14, -14, 'Regulators'], [[35.75, -121.4], 14, 8, 'Ideas about our margins']].forEach(([ll, dx, dy, a]) => tag({ ll, dx, dy, pdx: dx * .6, pdy: dy, cls: 'held', ...E0, nodot: 1, html: a, show: () => btw('0b.keep', '0c.pat') }));


  /* his own moats sit inside the ring, in his light, where the threats stood outside it (a reader took them for more enemies) */
  [[[38.0, -122.25], -40, -76, 'Patents'], [[37.85, -121.35], 16, -40, 'Networks'], [[36.95, -122.0], -40, 20, 'Sheer size']].forEach(([ll, dx, dy, c]) => tag({ ll, dx, dy, pdx: dx * .6, pdy: dy, cls: 'big', ...H0, nodot: 1, html: c, show: () => btw('0c.pat', '0d.us') }));
  /* SJ-8 (T13): the Tether label at 0c is gone; Tether stays in Washington (08.6, 42b and its detour) */
  tag({ ll: at('WASH'), dx: 18, dy: -58, pdx: -60, pdy: -60, cls: 'lm', ...G0, html: lm('gov', 'Washington', 'the government'), show: () => btw('0d.wash', '1') });
  tag({ ll: [45, -38], dx: -60, dy: -40, pdx: -60, pdy: -40, cls: 'big two', c: '#8ccaff', ct: '#d6ecff', nodot: 1, html: `<span>The moat</span><small>an ocean wide</small>`, show: () => btw('1.band', 'I1') });
  tag({ ll: [50, 9], dx: -20, dy: -30, pdx: -40, pdy: -30, cls: 'two', ...N0, nodot: 1, html: `<span>The allies</span><small>across the water</small>`, show: () => btw('1.allies', '2b.walls') });
  { const f = arcCurve(at('R_EUR'), at('PLAT')); tag({ xyz: () => f(.1), dx: -60, dy: -64, pdx: -100, pdy: -64, cls: 'two', ...st(1), nodot: 1, html: `<span>the dues</span><small>Europe → Silicon Valley</small>`, show: () => btw('I2b.dues', '4') }); }
  tag({ ll: [49.2, 31.6], dx: -30, dy: 14, pdx: -30, pdy: 14, cls: 'big', c: C_UKR, ct: '#dff2ff', nodot: 1, html: 'Ukraine', show: () => btw('I1.front', '3c.west') });
  /* SJ-6c: Crimea, with its own outline in Ukraine's blue and hatched as occupied; the market's line west, and where it meets pushback */
  tag({ ll: [45.15, 34.1], dx: -170, dy: 46, pdx: -120, pdy: 26, cls: 'two', c: C_UKR, ct: '#dff2ff', nodot: 1, html: `<span>Crimea</span><small>Ukraine · occupied by Russia since 2014</small>`, show: () => btw('I1.east', '3c.west') });
  tag({ ll: at('HAGUE'), dx: -250, dy: 26, pdx: -170, pdy: 30, cls: 'two', ...G0, nodot: 1, html: `<span>The Netherlands</span><small>a contract kept from parliament</small>`, show: () => btw('3c.push', 'I2.out') });
  { const f = arcCurve(at('KYIV'), at('HAGUE')); tag({ xyz: () => f(.62), dx: -70, dy: -66, pdx: -80, pdy: -60, cls: 'two', c: SS.C.ice, ct: '#eef7ff', nodot: 1, html: `<span>the market</span><small>Europe’s armies and police</small>`, show: () => btw('3c.west', 'I2.out') }); }
  tag({ ll: at('KYIV'), dx: 18, dy: 18, pdx: -40, pdy: 20, cls: 'two', c: C_UKR, ct: '#dff2ff', nodot: 1, html: `<span>Ukraine</span><small>the test ground</small>`, show: () => btw('3c.west', 'I2.out') });
  /* the opening: the front (I1, the zoom in), then the alliance and the other side (I2, the pull-back) */
  tag({ ll: [55, -32], dx: -70, dy: -24, pdx: -90, pdy: -40, cls: 'big', ...N0, nodot: 1, html: `${df('nato', 'NATO')} <b>${FX.nato.n} members</b>`, show: () => btw('I2.nato2', 'I2b.back') });
  tag({ ll: [61, 62], dx: -30, dy: -20, pdx: -30, pdy: -20, ...E0, nodot: 1, html: 'Russia', show: () => btw('I1.east', 'I2b.back') });
  tag({ ll: at('CHNC'), dx: -24, dy: -10, pdx: -30, pdy: -10, c: C_CHN, ct: '#f8dcb0', nodot: 1, html: 'China', show: () => btw('I2.china', 'I2b.back') });
  tag({ ll: [41, -99], dx: -50, dy: -20, pdx: -40, pdy: -20, cls: 'big', ...G0, nodot: 1, html: 'The United States', show: () => btw('I2.us', 'I2b.back') });   /* SJ-6b: America is behind the limb from above Europe; its gold alone would not be seen */
  tag({ ll: UKR.line[0], dx: 40, dy: -64, pdx: 16, pdy: -84, cls: 'two', ...E0, html: `<span>${df('front', 'Front line')}, estimated</span><small>an approximation through places named by the Institute for the Study of War, ${esc(FX.front.date)}; not its map</small>`, show: () => btw('I1.front', '3c.west') });   /* SJ-6c (a reader): its dot on the line's north end; the approximation said here, not in a second card */   /* SJ-6b: over Russia, off the line it names, and gone as the camera pulls back */
  tag({ ll: at('KYIV'), dx: -190, dy: -64, pdx: -130, pdy: -70, cls: 'lm', ...H0, html: lm('gov', 'Kyiv', ''), show: () => btw('I1.front', '3c.west') });
  /* 01 · over Europe */
  tag({ ll: at('CANNES'), dx: 30, dy: 26, pdx: -40, pdy: 30, cls: 'lm', ...H0, html: lm('dock', 'Cannes', 'summer office'), show: () => btw('4.cannes', '4b') });
  tag({ ll: at('BRUS'), dx: 30, dy: -76, pdx: -60, pdy: -70, cls: 'lm', ...H0, html: lm('gov', 'Brussels', 'the EU’s rule-makers'), show: () => btw('4.brus', '4b') });
  { const f = arcCurve(at('R_EUR'), at('PLAT')); tag({ xyz: () => f(.12), dx: -40, dy: -70, pdx: -120, pdy: -70, cls: 'two', ...st(1), nodot: 1, html: `<span>search · ads · app stores · cloud · cards</span><small>what Europe pays for</small>`, show: () => btw('4b.svc', '5') }); }
  tag({ ll: at('R_EUR'), dx: -330, dy: 150, pdx: -170, pdy: 120, cls: 'big', ...st(1), html: `Rent <b>${bn(RENT.EUR[2])}</b><small>a year, from Europe</small>`, show: () => btw('6.rent', '6.serv') });
  tag({ ll: at('R_EUR'), dx: -330, dy: 150, pdx: -170, pdy: 120, cls: 'big', ...st(1), html: `“Service” <b>${bn(RENT.EUR[2])}</b><small>a year, from Europe</small>`, show: () => btw('6.serv', '6b') });
  tag({ ll: at('R_EUR'), dx: -330, dy: 150, pdx: -170, pdy: 120, cls: 'big', ...st(1), html: `Europe <b>${bn(RENT.EUR[2])}</b><small>${eurPct}% of US tech’s take abroad</small>`, show: () => btw('4b.fig', '6.rent') || btw('23.more', '24') });
  tag({ ll: at('HAGUE'), dx: -250, dy: -74, pdx: -150, pdy: -80, cls: 'lm', ...H0, html: lm('icc', 'The Hague', nw ? 'the International Criminal Court' : 'the Court'), show: () => btw('6b.wash', 'I3') });
  tag({ xyz: () => ARC_WH(.86), dx: -150, dy: -52, pdx: -20, pdy: -50, ...G0, nodot: 1, html: '← Washington', show: () => btw('6b.wash', 'I3') });
  /* Dublin, the havens, London */
  tag({ ll: at('DUB'), dx: 30, dy: -84, pdx: -150, pdy: 150, cls: 'lm', ...H0, html: lm('dock', 'Dublin', nw ? 'the docklands: the platforms’ European offices' : '') + `<span class="flagup">${flag('IE')}</span>`, show: () => btw('7.msft', 'I4.thread'), flagAt: '8b.irl' });
  [['AMS', 'Netherlands', 1, 26, -88], ['LUXC', 'Luxembourg', 4, 26, 2], ['ZUR', 'Switzerland', 3, 26, 30]].forEach(([k, n, i, dx, dy]) => tag({ ll: at(k), dx, dy, pdx: 10, pdy: dy * .6, ...G0, html: `${n} <b>${bn(FX.haven.places[i][1])}</b>`, show: () => btw('7b.shift', 'I4.thread') }));
  tag({ ll: at('DUB'), dx: 26, dy: 26, pdx: -40, pdy: 30, ...G0, html: `Ireland <b>${bn(FX.haven.places[0][1])}</b>`, show: () => btw('7b.shift', '8.cay') });
  tag({ ll: at('DUB'), dx: 26, dy: 26, pdx: -40, pdy: 30, cls: 'big two', ...G0, html: `<span>Ireland <b>15%</b></span><small>tax US groups paid on their profit here</small>`, show: () => btw('8.cay', 'I4.thread') });
  tag({ ll: at('DUB'), dx: -214, dy: 104, pdx: -170, pdy: 84, cls: 'big two', ...G0, nodot: 1, html: `<span>← Cayman Islands <b>under 0.5%</b></span><small>the same tax, on profit booked there</small>`, show: () => btw('8.cay', 'I4.thread') });
  tag({ ll: at('NYCC'), dx: -150, dy: -40, pdx: -100, pdy: -40, ...G0, html: 'New York', show: () => btw('I4.thread', '9') });
  tag({ ll: at('CAYM'), dx: -180, dy: 20, pdx: -120, pdy: 20, ...G0, html: 'Cayman Islands', show: () => btw('I4.thread', '9') });
  tag({ ll: POVLL.LON, dx: 30, dy: 18, pdx: -40, pdy: 24, cls: 'lm', ...H0, html: lm('city', 'City of London', ''), show: () => btw('9.city', 'I5') });
  tag({ ll: POVLL.LON, dx: -330, dy: -70, pdx: -150, pdy: -80, cls: 'two', ...G0, nodot: 1, html: `<span>the ${df('eurodollar', 'offshore dollar')} market</span><small>in London from the late 1950s</small>`, show: () => btw('9.city', '9b.web') });
  if (nw) ISLES.forEach(([n, ll, v], i) => tag({ ll, dx: i === 0 ? 16 : -170, dy: i === 0 ? 4 : i === 1 ? -36 : -14, ...G0, html: `${n} <b>${v}%</b>`, show: () => btw('9b.web', 'I5') }));
  if (nw) FAR.forEach(([n, ll, v], i) => tag({ ll: POVLL.LON, dx: -Math.min(470, innerWidth * .38), dy: -72 + i * 35, ...G0, nodot: 1, html: `← ${n} <b>${v.toFixed(1)}%</b>`, show: () => btw('9b.web', 'I5') }));
  /* across the Atlantic: who else pays; China's own moat */
  [['EUR', .7, -196, -40, 'from Europe', 'I5.cross'], ['APAC', .78, -214, -40, 'from Asia-Pacific', 'I5.apac'], ['AMER', .8, 22, -44, 'from the Americas', 'I5.amer'], ['MEA', .74, 30, 34, 'from the Middle East and Africa', 'I5.mea'], ['CHN', .86, -196, 12, 'from Greater China', '10.thin']].forEach(([r, t, dx, dy, lab, cue]) => { const fn = arcCurve(at('R_' + r), at('PLAT'));
    tag({ xyz: () => fn(t), dx, dy, pdx: dx * .5, pdy: dy, ...st(1), html: `${PH ? lab.replace('from the ', '').replace('from ', '') : lab} <b>${bn(RENT[r][2])}</b>`, show: () => btw(cue, r === 'CHN' ? 'I6' : '11.split') }); });
  tag({ ll: at('CHNC'), dx: -40, dy: -96, pdx: -60, pdy: -90, cls: 'big', ...E0, nodot: 1, html: `“${df('digsov', 'digital sovereignty')}”`, show: () => btw('10.wall', 'I6') });
  tag({ ll: at('WASH'), dx: 18, dy: -58, pdx: -60, pdy: -60, cls: 'lm', ...G0, html: lm('gov', 'Washington', ''), show: () => btw('10b.wash', 'I6') || btw('25.deal', 'I9.w1') });
  tag({ ll: [24, 112], dx: -40, dy: 56, pdx: -80, pdy: 40, cls: 'two', ...E0, nodot: 1, html: `<span>${df('waico', 'WAICO')} <b>${FX.waico.n} members</b></span><small>China’s bloc</small>`, show: () => btw('10b.waico', 'I6') });
  /* Silicon Valley */
  tag({ ll: at('SV'), dx: -250, dy: 24, pdx: -150, pdy: 40, cls: 'lm', ...H0, html: lm('campus', 'Silicon Valley', ''), show: () => btw('I6.land', '11.stack') });
  tag({ ll: at('SV'), top: 1, dx: 26, dy: -40, pdx: -196, pdy: Math.round(innerHeight * .25) - 64, cls: 'big two', ...st(1), html: `<span>Silicon Valley <b>~${bn(J.rent.tot)}</b></span><small>${nw ? 'earned outside the US in a year by 15 platform, cloud, AI and payment firms (their filings; regional split partly estimated)' : 'earned abroad by 15 firms in a year'}</small>`, show: () => btw('11.stack', '11.split') });
  tag({ ll: at('SV'), top: 2, dx: -30, dy: -34, right: 1, pdx: -196, pdy: 30, cls: 'big two', ...G0, html: `<span><b>${FX.bop.v}</b></span><small>shows in the US ${df('bop', 'balance of payments')}</small>`, show: () => btw('11.split', '12') });
  tag({ ll: at('SV'), top: 3, dx: 30, dy: -34, pdx: 10, pdy: 30, cls: 'big two', ...st(1), html: `<span>the rest</span><small>mostly booked by ${df('subsidiary', 'subsidiaries')} abroad</small>`, show: () => btw('11.split', '12') });
  tag({ ll: at('SV'), top: 1, dx: 34, dy: -52, pdx: -100, pdy: -70, cls: 'big', ...st(1), nodot: 1, html: `Five names <b>84%</b>`, show: () => btw('12.five', '13') });
  /* 02 · the orders */
  tag({ ll: at('MEX'), dx: 24, dy: -44, ...st(2), html: `Mexico <b>${bn(IMP.MEX)}</b>`, show: () => btw('17.mex', 'I7') });
  { const f = arcCurve(at('PLAT'), at('TWN')); tag({ xyz: () => f(.2), dx: 26, dy: -84, pdx: -150, pdy: -96, cls: 'two', ...st(2), html: `<span>US imports of computers and parts <b>$601bn</b></span><small>a year, at the rate of mid-2026: four times the rate of 2023</small>`, show: () => btw('17b.imp', 'I7') }); }
  tag({ ll: at('TWN'), dx: 44, dy: -96, pdx: -150, pdy: -110, cls: 'big two', ...st(2), html: `<span>Taiwan <b>${bn(IMP.TWN)}</b></span><small>computers, parts and chips to the US, 2025: more than any other country</small>`, show: () => btw('18.tw', 'I8') });
  tag({ xyz: () => ARC_TN(.07), dx: -170, dy: -56, pdx: -130, pdy: -60, ...st(3), nodot: 1, html: '← the machines', show: () => btw('18b.dots', 'I8') });
  /* 03 · the machines */
  tag({ ll: at('CHN'), dx: 40, dy: -110, pdx: -170, pdy: -90, cls: 'big two', ...st(3), html: `<span>China bought <b>$51.6bn</b></span><small>of ${df('chiptools', 'chip-making machines')} in 2025, almost a third of world trade</small>`, show: () => btw('19.chn', '20b.home') });
  tag({ ll: [30, 140], dx: -60, dy: 30, pdx: -150, pdy: -30, ...G0, nodot: 1, html: 'Washington →', show: () => btw('19b.wash', '19b.bill') });
  tag({ ll: [30, 140], dx: -110, dy: 30, pdx: -170, pdy: -30, cls: 'two', ...G0, nodot: 1, html: `<span>Washington → the ${df('match', 'MATCH Act')}</span><small>a bill in Congress</small>`, show: () => btw('19b.bill', '20b.home') });
  tag({ ll: at('VELD'), dx: 64, dy: 56, pdx: -150, pdy: -150, cls: 'big two', ...st(3), html: `<span>The Netherlands <b>${bn(J.tools.sold.find(r => r[0] === 'NLD')[1])}</b></span><small>chip-making machines sold abroad, 2025</small>`, show: () => btw('21.veld', '22') });
  tag({ ll: at('VELD'), dx: -270, dy: 30, pdx: -150, pdy: 30, cls: 'lm', ...H0, html: lm('fab', 'Veldhoven', 'ASML · lithography'), show: () => btw('21.veld', '24.walk') });
  tag({ ll: at('VELD'), dx: 40, dy: 130, pdx: -150, pdy: 96, cls: 'two', ...st(3), html: `<span>EUV lithography</span><small>one maker in the world: ASML</small>`, show: () => btw('21b.only', '22') });
  if (nw) { tag({ ll: [52.37, 5.22], dx: -214, dy: -52, cls: 'firms', c: COL.tools, ct: COL.toolsT, html: ftag1('NL', 'ASM Int’l', 'ASM', 'Almere · deposition'), show: () => btw('21.veld', '22') });
    tag({ ll: [51.95, 6.02], dx: 40, dy: -8, cls: 'firms', c: COL.tools, ct: COL.toolsT, html: ftag1('NL', 'BESI', 'BESI', 'Duiven · packaging'), show: () => btw('21.veld', '22') }); }
  { const f1 = arcCurve(at('NLD'), at('CHN')), f2 = arcCurve(at('NLD'), at('TWN'));
    tag({ xyz: () => f1(.16), dx: 30, dy: -74, pdx: -40, pdy: -80, cls: 'big', ...st(3), html: `to China <b>${bn(pair('NLD', 'CHN'))}</b>`, show: () => btw('24.bars', '25') });
    tag({ xyz: () => f2(.13), dx: 60, dy: 34, pdx: -40, pdy: 30, cls: 'big', ...st(3), html: `to Taiwan <b>${bn(pair('NLD', 'TWN'))}</b>`, show: () => btw('24.bars', '25') }); }
  tag({ ll: at('VELD'), dx: -300, dy: -30, pdx: -160, pdy: -60, cls: 'two', ...st(3), html: `<span>ASML <b>${FX.asml_china.v}</b></span><small>of its sales went to China, 2025</small>`, show: () => btw('24.asml', '25') });
  if (nw) tag({ ll: at('WASH'), dx: 18, dy: -58, cls: 'lm', ...G0, html: lm('gov', 'Washington', '12 Dec 2025 · Pax Silica declared'), show: () => btw('I9.w1', '26') });
  if (nw) tag({ ll: at('HAGUE'), dx: 30, dy: 44, cls: 'lm three', ...H0, html: lm('binnen', 'The Binnenhof', 'parliament and government') + lm('peace', 'The Peace Palace', 'the International Court of Justice') + lm('icc', 'The ICC', 'the court sanctioned in 2025'), show: () => btw('26.sign', '27') });
  tag({ ll: at('NIJ'), dx: 30, dy: -70, pdx: -120, pdy: -80, cls: 'lm', ...G0, html: lm('fab', 'Nijmegen', 'Nexperia'), show: () => btw('27.nij', 'I10') });
  /* 04 · the chips */
  tag({ xyz: () => RIDE.t8(PS && PS.s.id === 't8' ? clamp(PS.u) : PS && SEGI[PS.s.id] > SEGI.t8 ? 1 : 0), dx: 34, dy: -92, pdx: -150, pdy: -90, cls: 'two', c: COL.tools, ct: COL.toolsT, html: `<span>one machine, <b id="kmn">about ${KM.toLocaleString('en-GB')} km</b></span><small>Veldhoven → Hsinchu, as the crow flies</small>`, show: () => btw('I10.ship', '28') });
  tag({ ll: at('HSIN'), dx: 46, dy: -118, pdx: -150, pdy: -120, cls: 'lm', c: COL.goods, ct: COL.goodsT, html: lm('fab', 'Hsinchu Science Park', 'TSMC · eight fabs'), show: () => btw('28.fabs', '29.chn') });
  tag({ ll: at('R_CHN'), dx: -330, dy: -84, pdx: -170, pdy: -100, cls: 'big two', ...st(4), html: `<span>China <b>${J.chips.china_share}%</b></span><small>of the chip flows on this map, 2025</small>`, show: () => btw('29.chn', 'I11.above') });
  { const f = arcCurve(at('TWN'), at('CHN')); tag({ xyz: () => f(.5), dx: 10, dy: 30, pdx: -60, pdy: 30, ...st(4), html: `from Taiwan <b>${bn(J.chips.flows[0][2])}</b>`, show: () => btw('29.hk', 'I11.above') }); }
  tag({ ll: at('R_CHN'), dx: -330, dy: -20, pdx: -170, pdy: -40, cls: 'two narrow fine', ...st(4), nodot: 1, html: `<small>China’s own customs figure. It already counts chips shipped ${df('hk', 'through Hong Kong')}; smuggled chips are not counted.</small>`, show: () => btw('29.hk', '29b.empty') });
  tag({ ll: at('NLD'), dx: -40, dy: -70, pdx: -30, pdy: -60, cls: 'big', c: COL.tools, ct: COL.toolsT, html: 'the machines', show: () => btw('29b.empty', '30') });
  tag({ ll: at('TWN'), dx: 40, dy: 74, pdx: -60, pdy: 60, cls: 'big', ...st(4), html: 'the chips', show: () => btw('29b.empty', '30') });
  tag({ ll: at('SHEN'), dx: -250, dy: 40, pdx: -150, pdy: 50, cls: 'lm', ...st(4), html: lm('fab', 'Shenzhen', 'Huawei'), show: () => btw('30.tap', 'I11') });
  tag({ xyz: () => ARC_WS(.9), dx: 30, dy: -66, pdx: -100, pdy: -70, cls: 'two', ...G0, nodot: 1, html: `<span>Washington’s ${df('exportcontrols', 'export controls')}</span><small>a hand on the tap</small>`, show: () => btw('30.tap', 'I11') });
  if (nw) tag({ ll: at('PYEONG'), dx: 34, dy: -60, cls: 'lm three', c: COL.goods, ct: COL.goodsT, html: lm('fab', 'Pyeongtaek', 'Samsung') + lm('fab', 'Icheon', 'SK hynix'), show: () => btw('29.chn', '29b.empty') });
  /* the view from above: the triangle's corners and sides (the fourth pass's, unchanged) */
  if (nw) {
    tag({ ll: at('SV'), dx: -250, dy: -56, cls: 'firms', nodot: 1, ...G0, html: `<span class="kick">1 · Silicon Valley · the rents are collected here</span>${ftag('US', 'Alphabet · Amazon · Microsoft · Meta · Apple', '', '', '', COL.gold)}`, show: () => btw('I11.s1', '31') });
    tag({ ll: at('VELD'), dx: -26, dy: -64, right: 1, cls: 'firms', nodot: 1, c: COL.goods, ct: COL.goodsT, html: `<span class="kick">2 · The Netherlands · machines</span>${FIRMS_NL.map(f => ftag1(f[0], f[1], f[2], f[3])).join('')}`, show: () => btw('I11.s3', '31') });
    tag({ ll: at('HSIN'), dx: 30, dy: 26, cls: 'firms', nodot: 1, c: COL.goods, ct: COL.goodsT, html: `<span class="kick">3 · Taiwan, Korea · chips</span>${FIRMS_AS.map(f => ftag1(f[0], f[1], f[2], f[3])).join('')}`, show: () => btw('I11.s2', '31') });
  }
  const big = nw ? 'big ' : '';
  tag({ xyz: () => SIDE[0](.5), dx: -16, dy: -6, pdx: -2, pdy: -44, right: 1, ...st(1), cls: big + 'side two', html: `<span>rents<i class="ast">*</i> <b>${bn(RENT.EUR[2])}</b></span><small>Europe → US platforms</small>`, show: () => btw('I11.s1', '32') });
  tag({ xyz: () => SIDE[2](.5), dx: -22, dy: -30, right: nw ? 1 : 0, pdx: -30, pdy: 20, c: COL.dollar, ct: COL.dollarT, cls: big + 'side two', html: `<span>orders<i class="ast">*</i> <b>${bn(IMP.TWN)}</b></span><small>US imports from Taiwan</small>`, show: () => btw('I11.s2', '32') });
  tag({ xyz: () => SIDE[1](.5), dx: 0, dy: 16, pdx: 0, pdy: 12, mid: 1, c: COL.tools, ct: COL.toolsT, cls: big + 'side two', html: `<span>machines<i class="ast">*</i> <b>${bn(pair('NLD', 'TWN'))}</b></span><small>the Netherlands → Taiwan${nw ? ` · about ${KM.toLocaleString('en-GB')} km` : ''}</small>`, show: () => btw('I11.s3', '32') });
  r3Tags(H0, G0, E0, nw);   /* SJ-7 (R3) */
}
/* ===== 34-detours.js ===== */
/* ---------- the detours: three case files from the site's own imperial arm, each offered as a choice (SL-flow's words, unchanged) ---------- */
const DOOR = id => `${SITE}#imperial-arm/${id}`, EP = Object.assign({}, J.episodes, FX.episodes);
const ILLS = {
  ukr: `<svg class="ill" viewBox="0 0 330 74" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="1.6" stroke="#e4ecf3"><rect x="14" y="22" width="84" height="26" rx="13"/><rect x="123" y="22" width="84" height="26" rx="13"/><rect x="232" y="22" width="84" height="26" rx="13"/><path d="M98 35h25M207 35h25" style="stroke:var(--gold)"/><path d="M56 22V10M165 22V10M274 22V10" style="stroke:var(--rent)" stroke-dasharray="2 4"/></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.1" fill="#adbdc9" text-anchor="middle"><text x="56" y="39">IMAGERY</text><text x="165" y="39">TARGETING</text><text x="274" y="39">LINK</text></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.1" fill="#8295a3" text-anchor="middle"><text x="165" y="66">EACH LAYER COMES WITH A SWITCH</text></g></svg>`,
  icc: `<svg class="ill" viewBox="0 0 330 74" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="1.6"><path d="M52 44C120 10 210 10 278 44" style="stroke:var(--gold)" stroke-dasharray="3 6"/><circle cx="52" cy="44" r="6" style="stroke:var(--gold)"/><circle cx="278" cy="44" r="6" stroke="#e4ecf3"/><rect x="151" y="12" width="28" height="16" rx="8" style="stroke:var(--rent)"/><circle cx="160" cy="20" r="4.5" style="fill:var(--rent)" stroke="none"/></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.2" fill="#8295a3"><text x="24" y="66">WASHINGTON</text><text x="246" y="66">THE HAGUE</text><text x="141" y="42">SWITCH</text></g></svg>`,
  nexperia: `<svg class="ill" viewBox="0 0 330 74" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="1.6"><path d="M44 42h108" style="stroke:var(--gold)"/><path d="M144 36l10 6-10 6" style="stroke:var(--gold)"/><path d="M182 42h108" style="stroke:var(--rent)" stroke-dasharray="3 6"/><path d="M190 36l-10 6 10 6" style="stroke:var(--rent)"/><circle cx="36" cy="42" r="6" style="stroke:var(--gold)"/><circle cx="167" cy="42" r="7" stroke="#e4ecf3"/><circle cx="298" cy="42" r="6" style="stroke:var(--rent)"/></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.2" fill="#8295a3"><text x="10" y="64">WASHINGTON</text><text x="138" y="64">THE HAGUE</text><text x="276" y="64">BEIJING</text><text x="66" y="30">RULES</text><text x="206" y="30">RETALIATION</text></g></svg>`,
  huawei: `<svg class="ill" viewBox="0 0 330 74" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="1.6" stroke="#e4ecf3"><rect x="64" y="12" width="150" height="13" rx="6.5"/><rect x="64" y="31" width="150" height="13" rx="6.5"/><rect x="64" y="50" width="150" height="13" rx="6.5"/><path d="M228 18.500h28M228 37.500h28M228 56.500h28" style="stroke:var(--rent)"/></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.2" fill="#adbdc9"><text x="76" y="22">OPERATING SYSTEM</text><text x="76" y="41">CHIP DESIGNS</text><text x="76" y="60">FACTORIES</text></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.2" style="fill:var(--rent-t)"><text x="262" y="22">2019</text><text x="262" y="41">2020</text><text x="262" y="60">2020</text></g></svg>`,
  russia: `<svg class="ill" viewBox="0 0 330 74" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="1.6"><rect x="40" y="20" width="110" height="34" rx="17" style="stroke:var(--gold)"/><rect x="180" y="20" width="110" height="34" rx="17" stroke="#e4ecf3"/><path d="M150 37h30" style="stroke:var(--rent)" stroke-dasharray="3 5"/><path d="M160 30l10 14M170 30l-10 14" style="stroke:var(--rent)"/></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.2" fill="#adbdc9"><text x="62" y="41">RESERVES</text><text x="205" y="41">FROZEN</text></g></svg>`,
  kenya: `<svg class="ill" viewBox="0 0 330 74" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="1.6"><rect x="30" y="16" width="26" height="42" rx="6" stroke="#e4ecf3"/><path d="M60 37C120 8 210 8 270 37" style="stroke:var(--gold)"/><circle cx="282" cy="37" r="9" style="stroke:var(--gold)"/></g><g font-family="Chakra Petch" font-size="9.5" letter-spacing="1.2" fill="#adbdc9"><text x="120" y="60">A TOKEN · A TREASURY BILL</text></g></svg>`,
};
const safe = (f, d) => { try { const v = f(); return v || d; } catch (e) { return d; } };
const EVS = {
  ukr: { ll: 'KYIV', date: `${EP.ukr.when} · Ukraine`, title: EP.ukr.h, text: `${EP.ukr.sum} ${EP.ukr.pltr}`, src: `${EP.ukr.src}. From this site’s case file.` },
  icc: { ll: 'HAGUE', date: '6 Feb 2025 · The Hague', title: EP.icc.h, text: `${EP.icc.steps[0].text.split('. ')[0]}. By December 2025, AP reported, his banks had closed his accounts and his US visa was revoked; a sanctioned judge lost her credit cards and her smart speaker stopped answering. In May 2025, ${EP.icc.steps[2].text}`, src: `${EP.icc.steps[0].src}; AP, 12 Dec 2025; ${EP.icc.steps[2].src}. From this site’s case file, with the AP’s report of 12 Dec 2025 added.` },   /* SJ-7 A1 */
  nexperia: { ll: 'HAGUE', date: `${EP.nexperia.when} · The Hague`, title: EP.nexperia.h, text: safe(() => EP.nexperia.sum.split('. ').slice(1).join('. '), EP.nexperia.sum), src: 'From this site’s case file: eight steps, each with its source.' },
  huawei: { ll: 'SHEN', date: `${EP.huawei.steps[0].date} · Shenzhen`, title: EP.huawei.h, text: safe(() => `${EP.huawei.steps[0].text} ${EP.huawei.steps[4].text.split('. ')[1].replace(/\.$/, '')}. ${EP.huawei.sum.split('. ')[2]}`, EP.huawei.sum), src: safe(() => `${EP.huawei.steps[0].src}; ${EP.huawei.steps[4].src}. From this site’s case file.`, 'From this site’s case file.') },
  /* SJ-7 (R3): Russia's reserves (38b) and Tether in Kenya (42b), from the site's own case files (scripts/cases-r3.py) */
  russia: { ll: 'RUSC', date: `${EP.russia.when} · Moscow, Brussels`, title: EP.russia.h, text: `${EP.russia.steps[0].text} ${EP.russia.steps[5] ? EP.russia.steps[5].text : ''}`.trim(), src: `${EP.russia.steps[0].src}${EP.russia.steps[5] ? '; ' + EP.russia.steps[5].src : ''}. From this site’s case file.` },
  kenya: { ll: 'NBOC', date: `${EP.kenya.when} · Nairobi`, title: EP.kenya.h, text: EP.kenya.sum, src: `${EP.kenya.steps.map(q => q.src).slice(0, 4).join('; ')}. From this site’s case file.` },
};
let detour = false, EVC = null, evOn = null;
/* SJ-10 (Elias, 2 Dec: on a phone the case card ran under Max's box, its buttons hidden): on a phone the card keeps to the room above the
   device; what does not fit scrolls inside the card, and the row with “Open the case” and “Back to the story” stays pinned to its foot */
/* SJ-15: on a low laptop window (1160 x 727 at 125%, one of Elias's own) the case card ran under Max's box too: the end of its text, its
   source and both buttons were hidden behind the box. Where the card is taller than the room above the box it now keeps to that room, as
   on a phone: the text scrolls inside the card and the row with “Open the case” and “Back to the story” stays pinned to its foot */
function evFit(el) { if (!el) return; if (!PH) { el.style.maxHeight = ''; el.classList.remove('fit15'); const room = Math.round($('box').getBoundingClientRect().top - el.offsetTop - 12); if (room > 170 && el.scrollHeight > room) { el.style.maxHeight = room + 'px'; el.classList.add('fit15'); } return; } const b = $('box').getBoundingClientRect(), top = el.getBoundingClientRect().top || 60; el.style.maxHeight = Math.max(180, Math.round((b.top > 0 ? b.top : innerHeight) - top - 10)) + 'px'; }
addEventListener('resize', () => { if (evOn) { evFit(evOn.el); RECT.ev = evOn.el.getBoundingClientRect(); } });
Object.entries(EVS).forEach(([id, e]) => { const d = document.createElement('article'); d.className = 'ev'; d.style.top = '92px'; d.style.left = '34px'; e.id = id;
  d.innerHTML = `<span class="date">${esc(e.date)}</span><span class="stamp">CASE FILE · DETOUR</span>${ILLS[id]}<h3>${esc(e.title)}</h3><p>${esc(e.text)}</p><p class="src">${esc(e.src)}</p><div class="row"><a class="door" href="${DOOR(id)}" target="_blank" rel="noopener">Open the case <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9 8h7v7"/></svg></a><span class="mins">${FX.detours[id] ? FX.detours[id].min : 2} min</span><button class="ack" type="button">Back to the story</button></div>`;
  d.querySelector('.ack').addEventListener('click', () => { less(); }); $('events').appendChild(d); e.el = d; });
/* the note about the net: one line at rest, the whole note on hover, a click or the Down key (context first, more behind a click) */
const NOTE_NET = (() => { const d = document.createElement('button'); d.type = 'button'; d.className = 'note chip'; d.id = 'netnote'; d.setAttribute('aria-expanded', 'false');
  d.innerHTML = `<b>About this drawing<i class="ast">*</i></b><span class="short">sums, not places or contracts</span><span class="long">A drawing: each ring stands for one firm’s European revenue, latest fiscal year (company filings; the split by region is partly estimated). It marks no place and no contract.</span>`;
  d.addEventListener('click', () => { const o = !d.classList.contains('open'); d.classList.toggle('open', o); d.setAttribute('aria-expanded', String(o)); barKey = ''; if (PS) barSync(PS.s.step); }); $('bubbles').appendChild(d); return d; })();
const BNOTE = (() => { const d = document.createElement('p'); d.id = 'bnote'; d.textContent = PH ? 'End of this build. Steps 05 to 10 come with the next round.' : 'End of this build: the start screen to the triangle and the score after it. Steps 05 to 10, the idea and the ending come with the next round.'; $('stage').appendChild(d); return d; })();
/* ===== 40-director.js ===== */
/* ---------- THE DIRECTOR (SJ-6): how the story arrives.
   · A SCENE is one box and one press: its two to four sentences type as one passage, with breaths; the picture changes at
     the words that name it (the stage table's cues). When it stands whole, the story waits for the reader.
   · An INTERLUDE plays by itself: the camera travels while its line types, the line holds long enough to read, and the story
     goes on into the next scene. A press during it does not skip it: it makes it whole and the story then waits, so no line
     is ever passed unseen (thread 28, rule 8, carried over).
   · AUTO MODE plays everything at reading pace; the Next button shows how long is left; anything the reader opens holds it.
   · PAUSE stops the letters, the camera and every countdown where they are.
   · A passage too long for the box (larger letters, a phone) continues on a second page of the same box, by itself.
   The story's clock (KP) is the only thing pictures listen to; this file is the only thing that moves it. ---------- */
const box = $('box'), nextB = $('next'), backB = $('back'), pane = $('pane'), choices = $('choices');
LINE.mount({ line: $('line'), inner: $('linner'), wrap: $('lwrap'), sr: $('line-sr'), caret: $('car'), scan: $('scanbar') });
let PROWS = 6, PROWSOF = null;   /* SJ-11: the box's rows and its measure, for the plea's pages (49g-plea.js) */
/* SJ-12 (look D): the room the passage has (ROOM.h, in pixels: the old rows at the old spacing, so the box keeps its size on every passage),
   the new row height (ROOM.lead), the gap after a sentence (ROOM.sb) and the row count of a text (ROOM.rows) */
const ROOM = { h: 0, lead: 0, sb: 0, rows: null, tight: null };
let U = 0, PG = 0, started = false, PAUSED = false, outing = false, hurry = false, hurryNext = false, FITTED = null, shownKey = '', KR = 0;
let pageDone = false, viaBack = false, hold = null, casc = null, sil = null, camAt = null, CLK = 0, everOn = false, endSeen = false;
const seenU = new Set(), RECT = { pn: null, ev: null }, CASES = new Set();
const ever = k => KR >= KA(k);
const typedNow = () => COL.typed && !ST.rm && ST.tin !== 'none';
/* SJ-10 (Elias, 2 Dec: “the text … is going a little too rapidly … make the standard speed slower, if someone would be speaking at a normal
   pace. So 30 maybe?”): the default types 30 letters a second and auto waits as if the line were read aloud at a speaking pace, about
   15 letters (two and a half words) a second; SJ-6b's 40 is now “brisk” */
const RCPS = () => (ST.pace === 'slow' ? 11 : ST.pace === 'calm' ? 13 : ST.pace === 'brisk' ? 21 : 15);
/* SJ-6b: letters a second. The default is 40, a little faster than the old calm 30 (Elias, 1 Dec: “a bit faster than calm but not too much, like 40”) */
const CPS = () => (ST.pace === 'slow' ? 20 : ST.pace === 'calm' ? 24 : ST.pace === 'brisk' ? 40 : 30) * SPD();
/* SJ-6c · auto mode's speed (Elias, 1 Dec: “it should be adjustable though within the realms of normality”): four steps, remembered.
   It scales the letters and the waits of auto mode, never below what a brisk reader needs (21 letters a second, the bench's “brisk”): READMIN */
/* SJ-8 (T2): 2× added (Elias: “There should also be a 2x speed option”). At 2× the floor is a skimming 30 letters a second, not the brisk
   reader's 21: whoever picks 2× is skimming, and said so. Flights shorten too, never below 0.75 of their length (camScale) */
/* SJ-10: 0.5× added, and the speed now sets the pace with auto off too (the letters, a page's pause, the flights, the voice) */
/* … and auto never moves on before the line could have been read aloud: 15 letters a second times the speed (7.5 at 0.5×), never above a
   brisk reader's 21 below 2× (SJ-6c) and a skimmer's 30 at 2× (SJ-8) */
const SPEEDS = [.5, .75, 1, 1.25, 1.5, 2], SPD = () => ST.speed || 1, READCPS = () => SPD() >= 2 ? 30 : Math.min(21, 15 * SPD()), READMIN = n => n / READCPS() * 1000;
const holdAt = (ms, text, typedMs) => Math.max(ms / SPD(), READMIN(text.length) - (typedMs || 0));
const MOREW = { ukr: 'Ukraine', icc: 'the court', nexperia: 'Nexperia', huawei: 'Huawei', russia: 'Russia’s reserves', kenya: 'Tether in Kenya' }, DETOUR = { '01.T3': 'ukr', '01.7': 'icc', '03.18': 'nexperia', '04.6': 'huawei', '07.5': 'russia', '08.7': 'kenya' };   /* SJ-7 (R3): two more detours */
const snapEl = e => { if (!e) return; e.style.left = '0px'; e.style.top = '0px'; const r = e.getBoundingClientRect(), f = v => { const x = (v * DPR) % 1; return (x > .5 ? x - 1 : x) / DPR; }; e.style.left = (-f(r.left)) + 'px'; e.style.top = (-f(r.top)) + 'px'; };
const rowsMono = cols => t => { let r = 1, x = 0; for (const w of t.split(' ')) { const n = Array.from(w).length; if (x && x + 1 + n > cols) { r++; x = n; } else x += (x ? 1 : 0) + n; } return r; };
const rowsMeasured = (font, width) => { const c = document.createElement('canvas').getContext('2d'); c.font = font; const sp = c.measureText(' ').width; return t => { let r = 1, x = 0; for (const w of t.split(' ')) { const n = c.measureText(w).width; if (x && x + sp + n > width) { r++; x = n; } else x += (x ? sp : 0) + n; } return r; }; };
/* SJ-12 (look D). How tall a text stands in the box: one sentence to a line, rows ROOM.lead apart, a gap of ROOM.sb after each sentence;
   the last sentence carries the ▼ that says the passage is whole (it is laid out always, shown only then, so nothing moves) */
const pageH = (t, tight = false) => { const R = tight && ROOM.tight ? ROOM.tight : ROOM, b = LINE.breaks(t), seg = []; let s = 0;
  b.forEach(j => { seg.push(t.slice(s, j)); s = j + 1; }); seg.push(t.slice(s) + ' ▼');
  return seg.reduce((a, x) => a + R.rows(x) * R.lead, 0) + (seg.length - 1) * R.sb; };
/* a passage as pages of the same box. SJ-12: the box never grows; a passage taller than the room turns over, always at a sentence's end.
   Of the ways to cut it, the page turns are as few as possible, then no page holds more than three sentences where that can be had,
   then the pages are as even as they can be, then a cut falls where a script line starts. Only a single sentence taller than the whole
   room is broken at a word (none at the sizes the checks use; scripts/pages12.js reports any). The words are the script's */
function mkPages(u, room = ROOM.h, lastRoom = room) {   /* lastRoom: the last page's room (on a phone a detour's choice stands under it) */
  if (u.silent) return []; const t = u.text; if (!ROOM.rows || pageH(t) <= lastRoom) return [{ s: 0, e: t.length, text: t }];
  /* SJ-14: if the passage only slightly overflows one page, tighten letter size (~1 px) and spacing slightly for this passage only */
  if (ROOM.tight && pageH(t, true) <= lastRoom - 2) return [{ s: 0, e: t.length, text: t, tight: true }];
  const br = LINE.breaks(t), st = [0, ...br.map(j => j + 1)], n = st.length, en = k => k < n - 1 ? br[k] : t.length, ls = new Set((u.lines || []).map(l => l.s));
  const page = (a, b) => ({ s: st[a], e: en(b - 1), text: t.slice(st[a], en(b - 1)) });
  /* the safe way: whole sentences while they fit, a word break only inside a sentence taller than the room */
  const safe = () => {
    const out = []; let a = 0;
    while (a < n) { let b = a + 1; while (b < n && pageH(page(a, b + 1).text) <= room) b++;
      if (pageH(page(a, b).text) <= room) { out.push(page(a, b)); a = b; continue; }
      const s0 = st[a], ws = t.slice(s0, en(a)).split(' '); let x = s0, cur = '';
      for (const w of ws) { if (cur && pageH(cur + ' ' + w) > room) { out.push({ s: x, e: x + cur.length, text: cur }); x += cur.length + 1; cur = w; } else cur = cur ? cur + ' ' + w : w; }
      out.push({ s: x, e: x + cur.length, text: cur }); a++; }
    /* the last page must leave a phone's choice its room: its last sentence goes onto a page of its own. A single last sentence taller
       than that room is NOT broken (never mid-sentence): it keeps the whole room and the choice adds its row under it, the one place the
       box grows (two pages on a 390 px phone, 6b and 27; REVIEW-12) */
    { const z = out[out.length - 1], zb = LINE.breaks(z.text); if (lastRoom < room && pageH(z.text) > lastRoom && zb.length) { const j = zb[zb.length - 1]; out.pop(); out.push({ s: z.s, e: z.s + j, text: z.text.slice(0, j) }, { s: z.s + j + 1, e: z.e, text: z.text.slice(j + 1) }); } }
    const z = out[out.length - 1]; if (pageH(z.text) > room) { out.pop(); mkPages({ text: z.text, lines: [{ s: 0, e: z.text.length }] }, lastRoom).forEach(q => out.push({ s: z.s + q.s, e: z.s + q.e, text: q.text })); }
    return out; };
  if (n > 16 || st.some((x, k) => pageH(t.slice(x, en(k))) > room)) return safe();
  let best = null;
  for (let m = 0; m < 1 << (n - 1); m++) { const cuts = [0]; for (let k = 1; k < n; k++) if (m & 1 << (k - 1)) cuts.push(k); cuts.push(n);
    const hs = []; let ok = true, over = 0, off = 0; for (let i = 0; i < cuts.length - 1 && ok; i++) { const h = pageH(page(cuts[i], cuts[i + 1]).text); if (h > (i === cuts.length - 2 ? lastRoom : room)) ok = false; hs.push(h); if (cuts[i + 1] - cuts[i] > 3) over++; if (i && !ls.has(st[cuts[i]])) off++; }
    if (!ok) continue; const sc = [cuts.length - 1, over, Math.max(...hs) - Math.min(...hs), off];
    const d = best ? sc.findIndex((v, i) => v !== best.sc[i]) : -1; if (!best || (d >= 0 && sc[d] < best.sc[d])) best = { sc, cuts }; }
  if (!best) return safe();   /* no cut at sentences fits (a phone's last page under a choice): the safe way */
  return best.cuts.slice(0, -1).map((c, i) => page(c, best.cuts[i + 1]));
}
/* SJ-12: a short passage stands in the middle of the room, the free height split above and below, so the box does not look half empty;
   one within a row of the full height stays at the top. room: the height it may use (the plea's last page leaves its window room).
   Only a passage on one page is centred: the pages of a longer one all start at the top, so the first line does not jump as they turn
   (the fresh design review, SJ-12) */
function centreLine(room = ROOM.h, one = true) { const w = $('lwrap'), l = $('lines'), ln = $('line'); if (!w || !l || !ln) return; w.style.paddingTop = '';
  if (!ROOM.rows || !room || !one) return;
  const avail = l.clientHeight ? Math.min(room, l.clientHeight) : room, usedH = Math.max(ln.offsetHeight, ln.getBoundingClientRect().height), free = avail - usedH;
  if (free > 2) w.style.paddingTop = Math.floor((free / 2) * PERF.dpr) / PERF.dpr + 'px'; }
/* SJ-12 (look D): dots in place of “page 1/3”; they fill as the pages go, so the box does not announce how much is left. The name for a
   screen reader keeps the count. Under reduced motion they change without a transition (the stylesheet) */
function setPager(n, i) { const p = $('pager'); if (!p) return; p.dataset.p = n > 1 ? `${i + 1}/${n}` : '';
  if (n < 2) { p.textContent = ''; p.removeAttribute('role'); p.removeAttribute('aria-label'); return; }
  if (p.children.length !== n) p.innerHTML = '<i></i>'.repeat(n); [...p.children].forEach((d, k) => d.classList.toggle('on', k <= i)); p.setAttribute('role', 'img'); p.setAttribute('aria-label', `page ${i + 1} of ${n}`); }
/* the box's place and the letters' size: whenever the window, the scaling, the skin or the text size changes */
/* SJ-6b · one bar: where the movable parts of the device sit. Desktop: the controls in the tabs row, the status line and a choice
   in the bottom row. A phone: the status line and the controls in a row of their own, a choice under the passage */
function placeDevice() { const bar = $('bar'), tabs = $('dtabs'), foot = $('foot'), ctl = $('ctl'), ch = choices, q = $('question');
  if (q.parentNode !== $('rail')) $('rail').insertBefore(q, $('tray'));
  { const lv = $('lv'), lad = $('ladder'); if (lv.parentNode !== lad) lad.insertBefore(lv, lad.firstChild); }   /* SJ-6b: nothing sits on the portrait */
  const st = $('steps'); if (PH) { if (st.parentNode !== box) box.insertBefore(st, box.firstChild); } else if (st.parentNode !== tabs) tabs.insertBefore(st, tabs.firstChild);   /* SJ-6b: on a phone the steps are a strip along the top of the device */
  if (PH) { if (foot.parentNode !== tabs) tabs.insertBefore(foot, tabs.firstChild); if (ctl.parentNode !== tabs || ctl.previousSibling !== foot) tabs.insertBefore(ctl, foot.nextSibling); if (ch.parentNode !== $('says')) $('says').appendChild(ch); }
  else { if (foot.parentNode !== bar) bar.insertBefore(foot, $('howto')); if (ch.parentNode !== bar) bar.insertBefore(ch, $('howto')); if (ctl.parentNode !== tabs) tabs.appendChild(ctl); } }
function layoutBox() {
  /* SJ-6c: a short window (a laptop at 125% or 150%) keeps fewer rows and smaller letters, so the stage above keeps its room (the keynote) */
  if (!UL.length) return; placeDevice(); const B = document.body.style, big = ST.text === 'big', rows = PH ? 7 : 5, want = PH ? 14.7 : H < 700 ? 16 : H < 940 ? 17.5 : 20;
  if (COL.pixel) { const bg = PERF.gridSize(PH ? 18 : 21, 11, 15.5, 26.5) || { px: 22 }, sm = PERF.gridSize(12, 11, 10.8, 14.7);
    B.setProperty('--num-s', bg.px + 'px'); B.setProperty('--num-xs', (sm ? sm.px : 11.5) + 'px'); B.setProperty('--numx', sm ? 'var(--num)' : 'var(--lab)'); B.setProperty('--numx-ls', sm ? '0' : '.05em'); }
  else ['--num-s', '--num-xs', '--numx', '--numx-ls'].forEach(k => B.removeProperty(k));
  /* SJ-9 (P2): the character sheet stands beside the device's left edge; the two are centred as one */
  { const wg = SHEET.place(); B.setProperty('--bx', PH ? '0px' : PERF.snap((W - box.offsetWidth - wg) / 2 + wg) + 'px'); } B.setProperty('--rows', rows);
  const wS = $('lines').clientWidth - 2; let rowsOf;
  if (COL.pixel) { let reg = LINE.fit([], wS, want, rows); if (!PH && reg.px > want * 1.2) { const px = Math.round(want); reg = { px, n: 1, lead: Math.round(px * 1.6), lead0: Math.round(px * 1.42), sb: Math.round(px * .64), rows, cols: Math.floor(wS / (px * 7 / 11) + .01) }; }   /* MX-1: a small window at 100% has no grid size near the one asked for; the letters then leave the grid instead of growing a quarter */ let f = reg;
    /* larger letters: the next size up on the screen's pixel grid; where the grid has none within reach (a plain 100% screen), a third larger, off the grid */
    if (big) { const dp = PERF.dpr; let n = 0; for (let k = reg.n + 1; k <= reg.n + 3 && !n; k++) { const px = 11 * k / dp; if (px > reg.px * 1.14 && px <= reg.px * 1.5) n = k; }
      const px = n ? 11 * n / dp : Math.round(reg.px * 1.3); f = n ? LINE.leads({ px, n, rows, cols: Math.floor(wS / (px * 7 / 11) + .01) }) : { px, n, lead: Math.round(px * 1.6), lead0: Math.round(px * 1.42), sb: Math.round(px * .64), rows, cols: Math.floor(wS / (px * 7 / 11) + .01) }; }
    FITTED = f; box.style.setProperty('--say-s', f.px + 'px'); box.style.setProperty('--say-lh', f.lead + 'px'); rowsOf = rowsMono(f.cols);
    const tf = LINE.tightOf(f, wS); box.style.setProperty('--say-s-t', tf.px + 'px'); box.style.setProperty('--say-lh-t', tf.lead + 'px'); box.style.setProperty('--sb-t', tf.sb + 'px');
    Object.assign(ROOM, { h: rows * f.lead0, lead: f.lead, sb: f.sb, tight: { lead: tf.lead, sb: tf.sb, rows: rowsMono(tf.cols) } }); }
  else { FITTED = null; const sz = PH ? (big ? 19 : 16) : (big ? 23 : 19), r = v => Math.round(v * PERF.dpr) / PERF.dpr; box.style.setProperty('--say-s', sz + 'px'); box.style.setProperty('--say-lh', r(sz * 1.6) + 'px'); const cs = getComputedStyle($('line')); rowsOf = rowsMeasured(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, wS - 8);
    const h0 = rows * r(sz * (parseFloat(getComputedStyle(document.body).getPropertyValue('--say-l')) || 1.42)), tsz = sz - 1, tld = r(tsz * 1.48), tsb = r(tld * .28);
    box.style.setProperty('--say-s-t', tsz + 'px'); box.style.setProperty('--say-lh-t', tld + 'px'); box.style.setProperty('--sb-t', tsb + 'px');
    Object.assign(ROOM, { h: h0, lead: r(sz * 1.6), sb: r(sz * .64), tight: { lead: tld, sb: tsb, rows: rowsMeasured(`${cs.fontWeight} ${tsz}px ${cs.fontFamily}`, wS - 8) } }); }
  ROOM.rows = rowsOf; box.style.setProperty('--room', ROOM.h + 'px'); box.style.setProperty('--sb', ROOM.sb + 'px');
  /* SJ-12: the room takes the height the box already has beside the portrait column. On a desktop the column on the left (portrait,
     place, case) is the taller one, so the passage had empty room under it (Elias: “often now a lot of unused space in the box”): the
     slack is measured (how much taller the room can be before the box grows) and given to the passage. The box does not change */
  /* SJ-14: keep #box at the live baseline height (ROOM.h = rows * lead0); do not inflate ROOM.h from #dleft slack */
  stampFit(); $('lines').style.minHeight = '';
  /* SJ-12: on a phone a detour's choice stands under the passage, inside the box; its height (each choice's own) is taken from the last
     page's room, so the box keeps its size there too */
  ROOM.ch = 0; UL.forEach(u => { u.chH = 0; }); if (PH) { const says = $('says'), keep = [choices.innerHTML, choices.hidden]; $('lines').style.minHeight = ''; choices.hidden = true; const h0 = says.offsetHeight;
    UL.forEach(u => { if (!u.choice) return; const c = u.choice; choices.innerHTML = `<button type="button" id="ch-ask">${esc(tx(c.ask))} <em>Detour · ${esc(c.mins)}</em></button><button type="button" id="ch-go">${esc(tx(c.go))}</button>`;   /* as showPage builds it (the phone hides “go”) */ choices.hidden = false; u.chH = Math.ceil(says.offsetHeight - h0); ROOM.ch = Math.max(ROOM.ch, u.chH); choices.hidden = true; });
    choices.innerHTML = keep[0]; choices.hidden = keep[1]; }
  PROWS = rows; PROWSOF = rowsOf;
  const old = UL.map(u => u.pages), was = UL.map(u => (u.pages || []).map(p => p.s).join()).join('|'); UL.forEach(u => { u.pages = mkPages(u, ROOM.h, ROOM.h - (u.chH || 0)); });
  /* SJ-8 (T16): when the breaks are the same, keep the old pages. New page objects have no .parts until shown, so a resize, a zoom or the text-size
     button pressed while a page was still arriving left the director reading pg.parts of a page never shown ("reading 'forEach'") on every picture */
  if (UL.map(u => u.pages.map(p => p.s).join()).join('|') === was) UL.forEach((u, i) => { if (old[i]) u.pages = old[i]; });
  else if (started && !UL[U].silent) { PG = Math.min(PG, UL[U].pages.length - 1); showPage(true); }
  stampFit(); LINE.snap(); document.querySelectorAll('#box .px, #tags .p b, #tags .ftag strong, #tags .ftag b i').forEach(COL.pixel ? snapEl : e => { e.style.left = e.style.top = ''; });
  measure();
}
/* SJ-9 (reader 1): what the name plate gives up when the rail is full: first “Political Influencer”, then “CEO · Chairman”. Measured on
   layout and when a tray figure changes width, never while drawing */
function railFit() { const r = $('rail'), m = $('more'), sp = m && m.querySelector('span'); if (!r || !sp || PH) return;
  const over = () => sp.scrollWidth > sp.clientWidth + 1 || m.scrollWidth > m.clientWidth + 1;
  r.classList.remove('np1', 'np2'); if (over()) { r.classList.add('np1'); if (over()) r.classList.add('np2'); } }
/* SJ-12: the place stamp holds the height of its tallest place at every window (it used to below 900 px tall, where the stamp's lines,
   one to three, made the whole box 306 to 347 px tall at 1366 × 768 from passage to passage). A fixed height, so no place can push it */
function stampFit() { const s = $('stamp'), b = $('st-b'), c = $('st-c'), a = $('st-a'); if (!s) return; s.style.minHeight = ''; s.style.height = ''; if (PH || !s.offsetWidth) return; const o = [a.textContent, b.textContent, c.textContent]; let h = 0;
  const seen = new Set(); Object.values(STAMP).forEach(t => { const k = t[1] + '|' + t[2] + '|' + t[3]; if (seen.has(k)) return; seen.add(k); a.textContent = t[1]; b.textContent = t[2] === 0 ? '50.6°N 15.5°W' : t[2] === 1 ? '89.9°N · looking down' : String(t[2]).replace(/ \(/g, '\u00a0('); c.textContent = String(t[3]).replace(/ \(/g, '\u00a0('); h = Math.max(h, s.offsetHeight); });
  a.textContent = o[0]; b.textContent = o[1]; c.textContent = o[2]; s.style.height = h + 'px';
  /* SJ-12: the licence card under it too: “Under review” wraps where “Licensed” does not (a narrow window), so it holds its taller state */
  const cs = $('case'); if (cs) cs.style.height = ''; }
function measureBox() { if (box.classList.contains('away')) { RECT.pn = null; return; } const bb = box.getBoundingClientRect();   /* SJ-6b: one device; nothing of it stands above its frame */
  RECT.pn = { left: bb.left - 10 - SHEET.wing(), right: bb.right + 10, top: bb.top - 10, boxTop: bb.top }; RECT.tray = $('tray').getBoundingClientRect(); dirty = true;
  const dh = Math.round(H - bb.top); if (dh !== measureBox.dh) { measureBox.dh = dh; document.body.style.setProperty('--devh', dh + 'px'); } SHEET.align(); railFit();
  /* SJ-6c: the keynote's slide is scaled to the room above the device, so it is whole on a laptop (it was cut by the device at 1366 × 768) */
  { const k = $('keynote'), sl = k && k.querySelector('.kslide'); if (sl) { const h = sl.offsetHeight, top = parseFloat(getComputedStyle(k).paddingTop) || 74, room = bb.top - top - (PH ? 8 : H < 900 ? 46 : 64), ks = h ? clamp(room / h, H < 700 ? .5 : H < 820 ? .66 : .72, 1)   /* SJ-12: .5 below 700 px (was .55): the box now keeps one height there, the place stamp no longer shrinking it on the keynote */   /* SJ-9: 1536 × 864 at 150% had the slide 8 px under the device at the old floor */ : 1; k.style.setProperty('--ks', ks.toFixed(3)); k.style.setProperty('--kh', h + 'px'); } } }
function measure() { TAGS.forEach(t => { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; }); netTags.concat(colTags).forEach(e => { e.__w = e.offsetWidth; }); RECT.netW = Math.max(240, ...netTags.map(e => e.__w)); measureBox(); RECT.ev = evOn ? evOn.el.getBoundingClientRect() : null; RECT.stampTop = $('stamp').getBoundingClientRect().top; RECT.noteH = NOTE_NET.offsetHeight; RECT.noteW = NOTE_NET.offsetWidth; dirty = true; }
function chrome(u) { const stp = STEPS[u.step]; box.style.setProperty('--sc', stp.c); box.style.setProperty('--sct', stp.ct); }
/* ---------- one page of one unit ---------- */
function showPage(whole) {
  const u = UL[U], pg = u.pages[PG]; shownKey = U + ':' + PG; pageDone = false; hold = null; casc = null; hurry = false; nextB.classList.remove('holding'); box.classList.remove('away', 'quiet'); chrome(u);
  const parts = [], dfn = []; u.lines.forEach(l => { const a = Math.max(l.s, pg.s), b = Math.min(l.e, pg.e); if (b <= a) return; parts.push([a - pg.s, b - pg.s]); l.dfn.forEach(d => { const x = l.s + d[0], y = l.s + d[1]; if (x >= pg.s && y <= pg.e) dfn.push([x - pg.s, y - pg.s, d[2]]); }); });
  pg.parts = parts; const typed = typedNow(); whole = whole || hurryNext; hurryNext = false;
  choices.hidden = true; choices.innerHTML = '';
  if (u.choice && PG === u.pages.length - 1) { const c = u.choice; choices.innerHTML = `<button type="button" id="ch-ask">${esc(tx(c.ask))} <em>Detour · ${esc(c.mins)}</em></button><button type="button" id="ch-go">${esc(tx(c.go))}</button>`;
    $('ch-ask').addEventListener('click', e => { e.stopPropagation(); openDetour(); }); $('ch-go').addEventListener('click', e => { e.stopPropagation(); onward(); }); }
  $('lines').classList.toggle('tight', !!pg.tight);
  LINE.show(pg.text, { id: shownKey, whole: whole || !typed, flare: ST.tin === 'glow', fade: !typed && !ST.rm && !whole, cps: CPS(), breath: ST.pace === 'brisk' ? 0 : 1, parts, dfn, sb: true, fig: LINE.figs(pg.text) });
  { const rm = u.chH && PG === u.pages.length - 1 && pageH(pg.text, !!pg.tight) <= ROOM.h - u.chH ? ROOM.h - u.chH : ROOM.h; $('lines').style.minHeight = rm < ROOM.h ? rm + 'px' : ''; centreLine(rm, u.pages.length === 1); }
  if (PAUSED) LINE.pause();   /* SJ-9: a pause pressed during the change-over holds the next line too (it started typing behind the pause) */
  setPager(u.pages.length, PG);
  /* SJ-6b: under reduced motion a passage stands whole at once, but an interlude still goes on by itself after its reading time; before,
     reduced motion counted as a press, so every interlude stopped and waited and the camera only ever cut */
  if (whole) onPageDone(true, true); else if (ST.rm) onPageDone(false, false); else if (!typed) casc = { t0: CLK, dur: clamp(700 + 650 * u.cues.filter(c => KA(u.u + '.' + c[0]) >= u.i + pg.s / (u.len + 1) && KA(u.u + '.' + c[0]) <= u.i + pg.e / (u.len + 1)).length, 900, 3800) };
  requestAnimationFrame(measureBox); barKey = '';
}
LINE.onDone = id => { if (id === shownKey && !pageDone) onPageDone(hurry, false); };
function setHold(ms, fn, kind) { hold = { left: ms, dur: ms, fn, kind }; nextB.classList.add('holding'); nextB.style.setProperty('--hp', '0'); }
/* a page stands whole. pressed: the reader made it so (or came back to it); then the story waits for them */
function onPageDone(pressed, revisit) {
  pageDone = true; hurry = false; const u = UL[U], pg = u.pages[PG], last = PG >= u.pages.length - 1; LINE.cool(-1);
  if (last) { seenU.add(u.u); if (u.choice && !detour) { choices.hidden = false; requestAnimationFrame(measureBox); } }
  const read = Math.max(0, pg.text.length / RCPS() * 1000 - (typedNow() && !pressed ? LINE.duration() : 0)); barKey = '';
  if (viaBack || revisit) return;
  const tms = typedNow() && !pressed ? LINE.duration() : 0;
  if (!last) { if (!pressed || ST.auto) setHold(holdAt(clamp(read, 800, typedNow() ? 5200 : 24000) + 500, pg.text, tms), nextPage, 'page'); }
  else if (U >= UL.length - 1) return;
  else if (u.kind === 'interlude' && !u.wait) { if (!pressed || ST.auto) setHold(holdAt(clamp(read, 500, typedNow() ? 4200 : 16000) + 350 + u.extra * .5, pg.text, tms), goNext, 'unit'); }
  /* SJ-6b, auto mode: the reader has read along while the passage was typed, so the wait after it is short (a beat, and part of what is left
     at reading pace); it is long only where the grammar asks for it: a choice, what stands beside the passage, a picture to read */
  else if (ST.auto) setHold(holdAt(typedNow() ? 800 + .45 * read + (u.choice ? 2600 : 0) + u.extra : clamp(read, 1300, 30000) + 800 + (u.choice ? 2600 : 0) + u.extra, pg.text, tms), goNext, 'auto');
}
const goNext = () => { if (U < UL.length - 1) enterUnit(U + 1); };
const nextPage = () => { PG++; swap(1, () => showPage(false)); };
function swap(dir, fn) { const live = shownKey && !ST.rm && COL.typed && !box.classList.contains('away') && !box.classList.contains('quiet') && $('line').firstChild; shownKey = ''; hold = null; nextB.classList.remove('holding');
  if (live) { LINE.finish(); outing = true; LINE.out(dir).then(() => { outing = false; fn(); }); } else fn(); }
/* 31 Dec (Elias: “makkelijk maken om via de story naar explore on my own te gaan … dat de progressie in de story opgeslagen zal worden”): the reader's
   place. Every scene entered is written to this browser (sj-place), so nobody loses it: “Explore on my own” in the top bar and in the Menu goes to
   the map, where v2/back.js shows the way back; the story's address with #resume, and “Continue” on the start screen, go on from it. Reaching the
   end clears it. */
const PLACE = (() => { const KEY = 'sj-place'; let hush = false;
  const get = () => { try { const p = JSON.parse(localStorage.getItem(KEY) || 'null'); return p && UL.some(u => u.u === p.u && !u.silent) ? p : null; } catch (e) { return null; } };
  const at = i => { const u = UL[i]; if (hush || !started || !u || u.silent || i < 1) return; if (i >= UL.length - 1) { clear(); return; }
    try { localStorage.setItem(KEY, JSON.stringify({ u: u.u, t: u.title || '', s: String(STEPS[u.step].n || ''), at: Date.now() })); } catch (e) { /* no storage: nothing is kept, and the map shows no way back */ } };
  const clear = () => { try { localStorage.removeItem(KEY); } catch (e) { /* no storage */ } };
  const resume = () => { const p = get(); if (!p) { begin(); return; } wayNow = 'story'; SFX.begin(); ANA('resume-story'); hush = true; try { begin(ST.skin, true); } finally { hush = false; } jumpTo(uIx(p.u), { whole: false }); };
  const leave = () => { if (!started) return; ANA('explore-own'); if (popOpen) closePops(); at(U); try { if (!localStorage.getItem('isx-intro')) localStorage.setItem('isx-intro', 'toured'); sessionStorage.setItem('isx-back', '1'); } catch (e) { /* no storage */ }   /* the map itself, not its opening: that is what was asked for */
    const go = () => { location.href = FX.links.map; }; if (ST.rm || !ONSITE) go(); else fadeGo('dash', null, go); };
  return { get, at, clear, resume, leave }; })();
function enterUnit(i, o = {}) {
  PLEA.drop(); i = clamp(i, 0, UL.length - 1); const dir = i >= U ? 1 : -1, u = UL[i]; if (i > 0) everOn = true; viaBack = !!o.back; casc = null; sil = null; camAt = null; if (detour) { detour = false; dirty = true; } hideTip();
  U = i; PG = o.back ? Math.max(0, u.pages.length - 1) : 0; barKey = ''; PLACE.at(i);
  /* SJ-6b (bug 1): coming back to a scene, by Back, a moment or the start of a step, its drawings draw themselves in again. Before, the page
     kept the time a drawing had first come in, so a second visit showed it already whole, or (from a jump) nowhere near the camera */
  Object.keys(TON).forEach(k => { if (k.startsWith(u.u + '.')) delete TON[k]; });
  if (u.silent) { shownKey = ''; hold = null; nextB.classList.remove('holding'); LINE.finish(); LINE.cool(99); box.classList.add('quiet'); choices.hidden = true; setPager(0, 0); $('lines').style.minHeight = '';   /* a flight without a line: the passage just said stays, dimmed, until the next one */
    const to = u.cams.length ? u.cams[u.cams.length - 1].y : yd, d = Math.abs(to - yd), dur = ST.rm || o.now ? 0 : clamp(900 + 26 * d, 1500, 3800); flyTo(to, dur, ease); sil = { t0: CLK, dur: tw ? tw.dur : dur }; return; }
  const whole = !!o.whole || !!o.back || (seenU.has(u.u) && !!o.jump); if (o.now) { shownKey = ''; showPage(whole); } else swap(dir, () => showPage(whole));
}
function flyTo(y, dur, e, want = 0) {
  /* SJ-8 (T1): a move is planned once, from where the camera is now (mid-flight too) to where it lands (26-camera.js, planFlight).
     Reduced motion keeps the old tween, which cuts at the middle. want: an interlude asks the flight to last as long as its line,
     within the preset's range for that kind of move */
  if (dur && !ST.rm) { const air = tw && tw.fl && (tw.k || 0) < .98, A = tw && tw.fl ? tw.fl.at(tw.k || 0) : pose(yd), fl = planFlight(A, pose(y), yd, y, air ? flightSpeed(tw.fl, tw.k || 0) : 0);
    if (fl) { const R = FEEL()[fl.kind]; if (!fl.cont) fl.dur = Math.round(Math.max(fl.dur, Math.min(want * camScale(), R[1] * camScale()))); tw = { from: yd, to: y, t0: CLK, dur: fl.dur, k: 0, e: k => k, fl, glide: fl.seg }; return; } }
  tw = { from: yd, to: y, t0: CLK, dur, e: e || ease, glide: null }; if (!dur) { yd = y; tw = null; dirty = true; } }
/* once a picture: the clock, the camera's next place, the countdowns */
function direct(dt) {
  if (!started) { KP = 0; return; } const u = UL[U];
  if (u.silent) { const k = sil && sil.dur ? clamp((CLK - sil.t0) / sil.dur) : 1; KP = u.i + .998 * k; KR = Math.max(KR, KP); if (k >= 1 && sil) { sil = null; if (U < UL.length - 1) enterUnit(U + 1); } return; }
  if (!shownKey) return;                                                           /* between two passages: the old one is being scanned away */
  const pg = u.pages[PG]; let n = pg.text.length;
  if (casc) { const k = casc.dur ? clamp((CLK - casc.t0) / casc.dur) : 1; n = pg.text.length * k; if (k >= 1) { casc = null; onPageDone(false, false); } }
  else if (!pageDone) { const st = LINE.state(); n = st.on ? st.n : LINE.done() ? pg.text.length : 0; let li = 0; pg.parts.forEach((p, j) => { if (n >= p[0]) li = j; }); LINE.cool(li); }
  KP = pageDone && PG >= u.pages.length - 1 ? u.i + .9998 : u.i + Math.min(.9985, (pg.s + n) / (u.len + 1)); KR = Math.max(KR, KP);
  /* the camera goes where the last cue reached says. In an interlude it takes its time: the flight lasts as long as its line */
  let c = null, nx = null; for (const q of u.cams) { if (q.K <= KP) c = q; else if (!nx) nx = q; }
  if (c && c !== camAt) { camAt = c; const d = Math.abs(c.y - yd); let dur = ST.rm ? 0 : clamp(520 + 15 * d, 620, 2400);
    let want = 0; if (u.kind === 'interlude' && !ST.rm && d > 40) want = 2600;   /* SJ-6b: a long flight in an interlude lasts at least 2.6 s; SJ-8: within the preset's range */
    if (u.kind === 'interlude' && !pageDone && typedNow()) { const to = nx ? Math.round((nx.K - u.i) * (u.len + 1)) - pg.s : pg.text.length - 1; want = Math.max(want, LINE.until(to) + 300); }
    flyTo(c.y, dur, d > 40 ? ease : easeOutC, want); }
  if (hold) { const blocked = PAUSED || detour || popOpen || tipOpen() || document.hidden || paperHover || !!(tw && tw.glide) || VO.playing();   /* SJ-7: the voice, if any, sets the hold */   /* SJ-7: auto never leaves mid-glide */ if (!blocked) hold.left -= dt; nextB.style.setProperty('--hp', clamp(1 - hold.left / hold.dur).toFixed(3)); nextB.classList.toggle('waiting', !!blocked);
    if (hold.left <= 0) { const f = hold.fn; hold = null; nextB.classList.remove('holding'); f(); } }
}
/* ---------- moving on. A press answers at once: while something is arriving it makes it whole; when all is whole it moves on ---------- */
const easeOutC = t => 1 - Math.pow(1 - t, 3);
/* SJ-15: a press is answered at once, before anything heavy: the key goes down for a moment and ticks (the tick only with sound on) */
const pressFx = (b) => { if (ST.rm || !b) return; b.classList.add('dn15'); clearTimeout(b.__dn); b.__dn = setTimeout(() => b.classList.remove('dn15'), 120); };
const onward = () => { if (!started) { begin(ST.skin); return; } pressFx(nextB); if (PAUSED) { setPaused(false); return; } if (PLEA.on()) { PLEA.next(); return; }   /* SJ-11: the spoken plea takes the press */ if (outing) { hurryNext = true; return; }
  const u = UL[U]; if (u.silent) { if (sil) { sil = null; if (tw) { yd = tw.to; tw = null; dirty = true; } } if (U < UL.length - 1) enterUnit(U + 1); return; }
  if (casc) { casc = null; onPageDone(true, false); return; }
  if (!pageDone) { hurry = true; if (!LINE.finish()) onPageDone(true, false); return; }
  if (PG < u.pages.length - 1) { nextPage(); return; }
  if (U < UL.length - 1) enterUnit(U + 1); else if (ONSITE) { if (!ST.rm && typeof fadeGo === 'function') fadeGo('dash', null, () => { location.href = FX.links.map; }); else location.href = FX.links.map; }   /* EN-1, 13 Dec: the end fades to the map too */ else window.open(FX.links.map, '_blank', 'noopener'); };   /* SJ-8 (T11): the end hands over to the map */
const backward = () => { if (!started) return; pressFx(backB); if (PAUSED) setPaused(false); if (PLEA.on()) { PLEA.back(); return; } hurryNext = false; if (PG > 0 && !UL[U].silent) { PG--; viaBack = true; swap(-1, () => showPage(true)); return; } let i = U - 1; while (i > 0 && UL[i].silent) i--; if (i >= 0 && i !== U) enterUnit(i, { back: true }); };
/* go straight to a unit (moments, the dossier, the route, the tests): whole, the camera there at once */
let jumpTold = false;
function jumpTo(i, o = {}) { if (started && o.fly && !jumpTold && i > U + 1 && KR < i) { jumpTold = true; setTimeout(() => DEV.note('A tip', 'It reads best in order; skip anywhere you like.'), 400); }   /* SJ-8 (T3): once, at the first jump forward */
  if (!started) begin(ST.skin, true); INSTANT = true; instN = 4; i = clamp(i, 0, UL.length - 1); while (i < UL.length - 1 && UL[i].silent) i++; const u = UL[i]; enterUnit(i, { whole: o.whole !== false, now: true, jump: true }); KP = u.i + (o.whole === false ? 0 : .9998); KR = Math.max(KR, KP); let c = u.cams.filter(q => o.whole !== false || q.K <= KP).pop() || u.cams[0]; if (!c) { for (let j = i - 1; j >= 0 && !c; j--) c = UL[j].cams[UL[j].cams.length - 1]; }   /* SJ-6c (a reader): a scene with no camera of its own (Seigniora's 3b) is seen from where the story left the camera */
  if (c) { camAt = c; flyTo(c.y, o.fly ? 900 : 0, ease); } dirty = true; }
function setPaused(p) { if (p === PAUSED) return; PAUSED = p; document.body.classList.toggle('paused', p); if (p) LINE.pause(); else LINE.resume(); $('pause').setAttribute('aria-pressed', String(p)); $('pause').title = p ? 'Go on (P)' : 'Pause (P)'; barKey = ''; }
function setAuto(a) { ST.auto = a; document.body.classList.toggle('auto', a); $('auto').setAttribute('aria-pressed', String(a)); try { localStorage.setItem('sj-auto', a ? '1' : '0'); } catch (e) { /* no storage */ }
  if (a && started && pageDone && !hold && !viaBack && U < UL.length - 1 && !UL[U].silent && PG >= UL[U].pages.length - 1) setHold(1600, goNext, 'auto'); if (!a && hold && hold.kind === 'auto') { hold = null; nextB.classList.remove('holding'); } barKey = ''; }
function setSpeed(v) { ST.speed = SPEEDS.includes(v) ? v : 1; const b = $('speed'); if (b) { b.querySelector('b').textContent = String(ST.speed).replace(/^0/, '0') + '×'; b.setAttribute('aria-label', `Speed: ${ST.speed}×. Press to choose`); } try { localStorage.setItem('sj-speed', String(ST.speed)); } catch (e) { /* no storage */ } barKey = ''; }
function setText(t) { ST.text = t; document.body.dataset.text = t; $('tsize').setAttribute('aria-pressed', String(t === 'big')); try { localStorage.setItem('sj-text', t); } catch (e) { /* no storage */ } layoutBox(); }
/* the detour: a case file from the site's own imperial arm */
function openDetour() { const u = UL[U], c = u && u.choice; if (!c || u.silent) return; if (!pageDone) { hurry = true; LINE.finish(); } const id = DETOUR[c.id]; detour = true; EVC = EVS[id]; CASES.add(id); SFX.play('file'); choices.hidden = true; dirty = true; requestAnimationFrame(measure); }
const moreWhat = () => !started || !UL[U] || detour ? '' : UL[U].choice && !UL[U].silent ? MOREW[DETOUR[UL[U].choice.id]] : (NOTE_NET.classList.contains('on') && !NOTE_NET.classList.contains('open')) ? 'the net' : '';
function more() { if (detour || !started || PLEA.on()) return; if (UL[U].choice && !UL[U].silent) openDetour(); else if (NOTE_NET.classList.contains('on')) { NOTE_NET.classList.add('open'); NOTE_NET.setAttribute('aria-expanded', 'true'); } barKey = ''; }
function less() { if (popOpen) closePops(); else if (PLEA.on()) PLEA.end(false); else if (detour) { detour = false; dirty = true; if (UL[U].choice && pageDone) choices.hidden = false; } else { NOTE_NET.classList.remove('open'); NOTE_NET.setAttribute('aria-expanded', 'false'); } barKey = ''; }
/* the guide's picture: Max (two portraits from Elias's Gemini redraw). It is not redrawn while the reader reads: the frame's light rises
   while the line types, the little globe in his hand turns, and both settle when the line is whole. (SJ-12: Seigniora's four faces removed) */
const GUIDE = (() => { let spk = false;
  return { tick() { const s = started && !PAUSED && (LINE.typing() || !!casc || VO.playing()); if (s !== spk) { spk = s; pane.classList.toggle('spk', s); $('sig').classList.toggle('on', s); } } }; })();
/* ===== 44-readouts.js ===== */
/* ---------- the readouts (SJ-6). WHERE (the arrival stamp), WHO (level and title, or the insight), HAS: the money tray
   (In: rents collected; Out: orders paid), and, quieter, jets, route and dossier. A readout changes only when the story does,
   counts nothing twice, and never un-counts: it follows the furthest point reached. All wording here is draft. ---------- */
{ const r = $('rail'), p = document.createElement('span'); p.id = 'pager';   /* SJ-12: dots, named for a screen reader (setPager) */ $('foot').insertBefore(p, $('chips'));
  const c = document.createElement('aside'); c.id = 'ctx'; c.setAttribute('aria-live', 'polite'); box.appendChild(c); }
const STOPS = [
  { n: 'Palo Alto', code: '', ll: [37.44, -122.14], at: '0b' }, { n: 'Europe', code: '', ll: [48.6, 7.5], at: '2.eu' }, { n: 'Dublin', code: 'DUB', ll: [53.42, -6.27], at: '7.msft', jet: 1 }, { n: 'London', code: 'LCY', ll: [51.5, .05], at: '9.city', jet: 1 },
  { n: 'Silicon Valley', code: 'SJC', ll: [37.36, -121.93], at: '11', jet: 1 }, { n: 'Taipei', code: 'TPE', ll: [25.08, 121.23], at: '18', jet: 1 }, { n: 'Veldhoven', code: 'EIN', ll: [51.45, 5.37], at: '21.veld', jet: 1 },
  { n: 'The Hague', code: 'RTM', ll: [51.96, 4.44], at: '26.sign', jet: 1 }, { n: 'Hsinchu', code: 'TPE', ll: [25.08, 121.23], at: '28.fabs', jet: 1 }, { n: 'Shenzhen', code: 'SZX', ll: [22.64, 113.81], at: '29.chn', jet: 1 },
  { n: 'Above the pole', code: '', at: 'I11.s1' },
  /* SJ-7 (R3): eight more landings, so the jets come to sixteen, as Max says at I15 (10.7) */
  { n: 'Seoul', code: 'ICN', ll: [37.46, 126.44], at: '34.boom', jet: 1 }, { n: 'New York', code: 'JFK', ll: [40.64, -73.78], at: 'I12.ny', jet: 1 },
  { n: 'Grand Cayman', code: 'GCM', ll: [19.29, -81.36], at: '39.who', jet: 1 }, { n: 'Luxembourg', code: 'LUX', ll: [49.63, 6.2], at: '40.lux', jet: 1 },
  { n: 'Washington', code: 'DCA', ll: [38.85, -77.04], at: 'I13.dc', jet: 1 }, { n: 'Silicon Valley', code: 'SJC', ll: [37.36, -121.93], at: 'I14.sv', jet: 1 },
  { n: 'Milwaukee', code: 'MKE', ll: [42.95, -87.9], at: '50.wi', jet: 1 }, { n: 'Taipei', code: 'TPE', ll: [25.08, 121.23], at: 'I15.tw', jet: 1 },
];
/* the money tray. In: the rents, region by region, as each figure is said. Out: the orders (US imports of computers and parts, a year) */
const TRAY_IN = [['4b.fig', RENT.EUR[2], 'Europe'], ['I5.apac', RENT.APAC[2], 'Asia-Pacific'], ['I5.amer', RENT.AMER[2], 'the Americas'], ['I5.mea', RENT.MEA[2], 'the Middle East and Africa'], ['10.thin', RENT.CHN[2], 'Greater China']];
const TRAY_OUT = [['17b.imp', 601, 'US imports of computers and parts, a year at the rate of mid-2026']];
const trayNow = L => L.reduce((a, t) => a + (ever(t[0]) ? t[1] : 0), 0);
const DOS = [
  { k: 'case', t: 'Ukraine: the kill chain', at: '3c$', got: () => CASES.has('ukr'), lock: 'Ask about Ukraine to open it' },
  { k: 'fig', t: 'Europe’s rents', at: '4b.fig' }, { k: 'case', t: 'The court in The Hague', at: '6b$', got: () => CASES.has('icc'), lock: 'Ask about the court to open it' },
  { k: 'fig', t: 'Profit booked in Dublin', at: '7.msft' }, { k: 'fig', t: 'Rents earned abroad', at: '11.stack' }, { k: 'fig', t: 'Why this story is about the money', at: '16.loop' },
  { k: 'fig', t: 'The orders', at: '17b.imp' }, { k: 'fig', t: 'Who sells the machines', at: '20.four' }, { k: 'fig', t: 'Pax Silica', at: 'I9.w3' },
  { k: 'case', t: 'Nexperia', at: '27$', got: () => CASES.has('nexperia'), lock: 'Ask about Nexperia to open it' }, { k: 'fig', t: 'Where the chips go', at: '29.chn' },
  { k: 'case', t: 'Huawei', at: '30$', got: () => CASES.has('huawei'), lock: 'Ask about Huawei to open it' }, { k: 'fig', t: 'The three sides', at: 'I11.s3' }, { k: 'fig', t: 'The score', at: '31.score' },
];
const TITLES = ['Count of Palo Alto', 'Baron of Dublin', 'Duke of Silicon Valley', 'Prince-Elector of Pax Silica', 'Margrave of Hsinchu', 'Grand Treasurer of the Surplus', 'Lord of the Custody Accounts', 'Master of the Revolving Door', 'Prince of Wall Street', 'Protector of the Dollar', 'Margrave of the Cayman Islands', 'Duke of Delaware', 'Earl of K Street', 'Viscount of the Basis Trade', 'Marquess of the Data Centre', 'Archduke of the Cloud', 'Keeper of the Buyback', 'Lord Warden of the Terms of Service', 'Grand Chamberlain of Capitol Hill', 'Defender of the Moat', 'Of Washington, Frequently'];
const LEVELS = [['Count of Palo Alto', '0a.title'], ['Baron of Dublin', '7.msft'], ['Duke of Silicon Valley', '11.stack'], ['Prince-Elector of Pax Silica', 'I9.w3'], ['Margrave of Hsinchu', '28.fabs'], ['Viscount of the Cayman Islands', '39.cay'], ['Lord Warden of the Treasury', 'I13.dc'], ['Grand Duke of the Next Round', '53.doors']];   /* SJ-7: three more titles, drafts */
const LV = () => LEVELS;   /* SJ-12: one guide; her female titles and the desk’s insights are in archive/analyst/ */
/* SJ-8 (T3): a title (or insight) is earned only where it was seen: when the story stands in the scene that holds it and has reached
   its word. A jump forward skips the scenes between, and their titles stay to be earned. Kept in the browser, so a refresh keeps them */
const EARN = (() => { try { return new Set(JSON.parse(localStorage.getItem('sj-earned') || '[]')); } catch (e) { return new Set(); } })();
const earnSave = () => { try { localStorage.setItem('sj-earned', JSON.stringify([...EARN])); } catch (e) { /* no storage */ } };
const keyUnit = k => String(k).split(/[.$]/)[0], EPRE = () => 't:', got = k => EARN.has(EPRE() + k);   /* titles are kept as t: (her titles were f:, the desk's insights i:; old keys in a reader's browser are left alone) */
function earnTick() { if (!started || FORCE != null) return []; const u = UL[U]; if (!u) return []; const nw = [];
  for (const l of LV()) if (!got(l[1]) && keyUnit(l[1]) === u.u && KP >= KA(l[1])) { EARN.add(EPRE() + l[1]); nw.push(l); }
  if (nw.length) earnSave(); return nw; }
const lvOf = L => { let lv = 0; L.forEach((l, i) => { if (got(l[1])) lv = i; }); return lv; };
const DIC = { title: '<path d="M4 17h16l1.500-9-5 3.500L12 5 7.500 11.500 2.500 8z"/>', case: '<path d="M3 7h6l2 2h10v10H3z"/>', fig: '<circle cx="12" cy="12" r="8"/><path d="M14.500 9.500Q12 8 10 9.500Q8.500 11.500 12 12Q15.500 12.500 14 14.500Q12 16 9.500 14.500M12 7v10"/>' };
const hud = { inV: 0, inFrom: 0, inTo: 0, inT: -1e9, outV: 0, outFrom: 0, outTo: 0, outT: -1e9, lv: -1, key: '', stops: -1, dos: -1, jets: -1, b: '' };
const T_E = 'https://www.transportenvironment.org/discover/private-jets-can-the-super-rich-supercharge-zero-emission-aviation/';
const jetLegs = () => { const got = STOPS.filter(s => s.jet && ever(s.at)); let km = 0, p = STOPS[0].ll; got.forEach(s => { km += gcDist(p, s.ll) * 6371; p = s.ll; }); return { n: got.length, names: got.map(s => s.n), km, hrs: km / 850, t: km / 850 * 2 }; };
$('titlelist').innerHTML = `<button class="x" type="button" aria-label="Close">×</button><h4>Max Moat’s other titles · a joke, in draft</h4><ul>${TITLES.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p>… and 26 more, available on request. A title is earned by reaching its place on the route; the ones earned on this trip are lit.</p>`;
$('route-dots').innerHTML = STOPS.map(() => '<i></i>').join('');
let popOpen = '';
const POPB = ['ro-in', 'ro-out', 'ro-jets', 'ro-route', 'ro-dos', 'more', 'moments'];
function closePops() { document.body.classList.remove('popped'); $('pop').hidden = true; $('titlelist').hidden = true; $('mom').hidden = true; POPB.forEach(id => $(id).setAttribute('aria-expanded', 'false')); popOpen = ''; }
const unitIx = k => { const key = String(k).split('.')[0].replace('$', ''), i = UL.findIndex(u => u.u === key); if (i >= 0) return i; const K = KA(k); return clamp(Math.floor(K + .002), 0, UL.length - 1); };
function fillPop() {
  const x = '<button class="x" type="button" aria-label="Close">×</button>', re = (k, t) => `<button class="re" type="button" data-u="${unitIx(k)}">${t}</button>`; let h = '';
  if (popOpen === 'in') { const got = TRAY_IN.filter(t => ever(t[0]));
    h = `<h4>In · the ${df('rents', 'rents')} collected so far</h4><p style="margin-top:0;color:var(--ink2)">What fifteen US platform, cloud, AI and payment firms earn outside the United States in a year, counted region by region as the story names them.</p>${got.length ? `<ol>${got.map(t => `<li class="got"><i>✓</i><span>${esc(t[2])}</span><em>${bn(t[1])}</em></li>`).join('')}</ol>` : '<p>Nothing yet.</p>'}<p>Company filings, latest fiscal year; the split by region is partly estimated. Nothing is counted twice. Draft.</p>`; }
  else if (popOpen === 'out') { const got = TRAY_OUT.filter(t => ever(t[0]));
    h = `<h4>Out · the orders paid</h4><p style="margin-top:0;color:var(--ink2)">What the rents pay for abroad: hardware for the data centres.</p>${got.length ? `<ol>${got.map(t => `<li class="got"><i>✓</i><span>${esc(t[2])}</span><em>${bn(t[1])}</em></li>`).join('')}</ol>` : '<p>Nothing yet: the orders come at step 02.</p>'}<p>In and Out are two different counts (a year of revenue, a year of imports), set side by side; they are not one account. Draft.</p>`; }
  else if (popOpen === 'jets') { const j = jetLegs(); h = `<h4>Private jets taken · ${j.n}</h4><p style="margin-top:0;color:var(--ink2)">${j.n ? `One for every landing so far: ${j.names.map(esc).join(', ')}. About ${(Math.round(j.km / 100) * 100).toLocaleString('en-GB')} km in the air.` : 'None yet. Max takes one to every stop.'}</p>${j.n ? `<p style="color:var(--ink2)">About <b style="color:var(--money)">${Math.round(j.t)} tonnes of CO₂</b><i class="ast">*</i></p><p>* A joke with a rough number: a private jet can emit two tonnes of CO₂ in an hour (<a href="${T_E}" target="_blank" rel="noopener">Transport &amp; Environment, 2021</a>), times about ${Math.round(j.hrs)} hours in the air at 850 km an hour. No jets were counted. Draft.</p>` : ''}`; }
  else if (popOpen === 'route') h = `<h4>The route · ${hud.stops} of ${STOPS.length} stops</h4><ol>${STOPS.map((s, i) => { const got = ever(s.at); return `<li class="${got ? 'got' : ''}${i === hud.cur ? ' cur' : ''}"><i>${got ? '✓' : ''}</i><span>${esc(s.n)}</span>${got ? re(s.at, 'Go back') : `<em>${esc(s.code)}</em>`}</li>`; }).join('')}</ol><p>Real stops, ticked on arrival; nothing starts ticked. Steps 05 to 10 add their own in the next round. Airports are drafts.</p>`;
  else if (popOpen === 'dos') { const tl = LV().filter(l => got(l[1]));
    h = `<h4>Dossier · what this trip has unlocked</h4><ol>${tl.map(l => `<li class="got"><i>✓</i><span>${esc(l[0])}</span>${re(l[1], 'Go back')}</li>`).join('')}${DOS.map(d => { const there = ever(d.at), got = there && (!d.got || d.got()); return `<li class="${got ? 'got' : ''}"><i>${got ? '✓' : ''}</i><span>${esc(d.t)}</span>${got ? re(d.at, d.k === 'case' ? 'Reopen' : 'Go back') : `<em>${there && d.lock ? esc(d.lock) : 'further on'}</em>`}</li>`; }).join('')}</ol><p>Titles earned, figures collected and case files opened. Each one takes you back to its moment.</p>`; }
  /* SJ-11 (F7; Elias, 3 Dec: “The ‘sources for this moment’ thing is also still largely filler and I think should simply be removed. Sources
     reside within the dashboard itself.”): the Sources button and its panel are gone. SRC below stays as data, for the audit of where the
     Circuit carries each figure (REVIEW-11.md) and for __copy() */
  else if (popOpen === 'sheet') h = `<div class="sheetpop">${SHEET.html(true)}</div>`;   /* SJ-9 (P2): the sheet, where it is folded */
  $('pop').innerHTML = x + h; if (popOpen === 'sheet') SHEET.paintPop($('pop')); $('pop').setAttribute('aria-label', { in: 'In', out: 'Out', jets: 'Private jets', route: 'The route', sheet: 'Gathered on the way' }[popOpen] || 'Dossier');
}
/* SJ-11b: a list that opens above the device is never taller than the room above it (at 1366 × 680 the Menu list ran 107 px past the top edge, its title and first rows out of sight) */
function fitPop(el) { if (!el || getComputedStyle(el).position === 'fixed') { if (el) el.style.maxHeight = ''; return; } el.style.maxHeight = ''; const room = $('box').getBoundingClientRect().top - 14 - 8; if (el.getBoundingClientRect().top < 8) el.style.maxHeight = Math.max(160, Math.floor(room)) + 'px'; }
function openPop(kind) { const btn = $(kind === 'titles' ? 'more' : kind === 'mom' ? 'moments' : 'ro-' + kind); if (popOpen === kind) { closePops(); return; } closePops(); popOpen = kind; document.body.classList.add('popped'); btn.setAttribute('aria-expanded', 'true'); if (kind === 'titles' || kind === 'dos') RWD.opened(); if (kind === 'titles') { $('titlelist').hidden = false; fitPop($('titlelist')); } else if (kind === 'mom') { fillMom(); $('mom').hidden = false; fitPop($('mom')); const c = $('mom').querySelector('.cur'); if (c) c.scrollIntoView({ block: 'center' }); } else { fillPop(); $('pop').hidden = false; fitPop($('pop')); } }
/* where each moment's figures come from, in one line (the sources of the script's fact log and of SJ-4's facts) */
const SRC = {
  'I1': `${FX.nato.src}. The front line: ${FX.front.src}. ${FX.front.note}`, '3': 'Time, 8 Feb 2024 (the software free of charge in the early years); Reuters, 2 Feb 2023 (“responsible for most of the targeting in Ukraine”). The terms of the January 2026 platform are not disclosed.', '3c': 'Follow the Money, 25 Apr 2026 (Elias Rutten and Sebastiaan Brommersma): the Royal Military Police worked with Palantir; the minister did not inform parliament of the contract.',
  '4': 'Company filings of 15 US platform, cloud, AI and payment firms, latest fiscal year; the split by region is partly estimated (this site, Circuit step 01).', '5': 'The same filings: each firm’s revenue in Europe.',
  '6': 'Executive Order 14203, 6 Feb 2025 (Federal Register, 90 FR 9369); AP, 12 Dec 2025 (the bank, card and email cuts).', '7': `${FX.haven.msft_src.replace(/,? ?round D\d+\w*/i, '')}. ${FX.haven.shifted_src}.`, '8': FX.haven.rates_src + '.', 'I4': FX.haven.rates_src + '.',
  '9': FX.london.src.replace(/ ?SJ-\w+\.?/, '') + ' Schenk (1998) and Helleiner (1994) on the eurodollar market in London.', 'I5': 'Company filings, latest fiscal year; regional split partly estimated (this site, Circuit step 01).', '10': `The same filings. Pax Silica: US State Department, 12 Dec 2025. WAICO: ${FX.waico.src}.`,
  '11': `Company filings; ${FX.bop.src}.`, '12': 'Company filings, latest fiscal year: revenue earned outside the US.', '13': FX.chain.foot, '14': `${FX.chain.nvda.period}. ${FX.chain.capex.who}. ${FX.chain.capex.share_src}. ${FX.chain.growth.src}.`, '15': FX.chain.drawn.src + '.', '16': 'The financing is step 10 of the story.',
  '17': 'US Census Bureau, imports of computers and parts (this site, Circuit step 02).', '18': 'UN Comtrade, 2025 (this site, Circuit step 02).', '19': 'UN Comtrade, 2025: chip-making machines (this site, step 03). The MATCH Act: a bill, not law; Reuters, 24 Nov 2026.', '20': 'UN Comtrade, 2025: exports of chip-making machines.',
  '21': 'UN Comtrade, 2025.', '22': 'Peter Wennink, “De route naar toekomstige welvaart”, report to the Dutch cabinet, 12 Dec 2025, and its press release.', '23': 'The same report.', '24': `UN Comtrade, 2025. ${FX.asml_china.src}.`, '25': 'US State Department, 12 Dec 2025 and later releases.',
  'I9': 'US State Department releases, read 29 Nov 2026; the Pax Silica Declaration’s own text (“intend”, “seek”, “endeavor”). The San Francisco Declaration: US State Department, 15 Nov 2026, as reported by the Financial Times and Reuters.',
  '26': 'Rijksoverheid, news release, 23 Jun 2026; Aanhangsel van de Handelingen 2025–2026, nr. 1903 (12 May 2026); POLITICO via IO+, 18 Nov 2026; NL Times, 26 Nov 2026.', '27': 'This site’s case file on Nexperia.', 'I10': 'Great-circle distance Veldhoven to Hsinchu: 9,479 km.', '28': 'TSMC.', '29': 'UN Comtrade, 2025 (HS 8542), China’s own customs figure; Taiwan’s Ministry of Finance for the Hong Kong note.', '30': 'This site’s case file on Huawei.',
  'I11': 'The three sides are three flows from this map’s own data, each a total; trade and payments clear multilaterally.', '31': FX.score.src, /* SJ-7 (R3) */ '32': FX.r3.hw.src + '.', '32b': FX.r3.hw.src + '.', '33': FX.r3.hw.src + '.', '33b': FX.r3.hw.src + '.', '34': FX.r3.surp.src + '.', '34b': FX.r3.surp.src + '.', '35': FX.r3.surp.src + '.', '36': 'This map’s step 06 (growth models).', '36b': FX.r3.sec.src + '.',
  'I12': FX.r3.sec.src + '.', '37': FX.r3.sec.src + '.', '38': FX.r3.sec.src + '.', '38b': 'This site’s case file on Russia’s reserves.', '39': FX.r3.sec.src + '.', '40': FX.r3.sec.src + '.', 'I13': FX.r3.tools.src + '.', '41': FX.r3.tools.src + '.', '41b': FX.r3.tools.src + '.', '42': FX.r3.tools.src + '.', '42b': 'This site’s case file on Tether in Kenya.',
  '43': FX.r3.centres.src + '.', '44': FX.r3.centres.src + '.', '45': FX.r3.wealth.src + '.', '45b': FX.r3.wealth.src + '.', '46': 'The K is a drawing, not data.', '46b': FX.r3.wealth.src + '.', '47': FX.r3.pay.src + '.', '48': FX.r3.pay.src + '.', '49': FX.r3.pay.src + '.', '50': FX.r3.camp.src + '.', '50b': FX.r3.camp.src + '.', '53': 'Jacob Helberg, essay, 23 June 2026 (link not stored).',
};
/* ---------- moments: every scene reached is one press away, and so is the start of the step you are in ---------- */
const RST = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.500 6v12M18 6.500L10 12l8 5.500z"/></svg>';
const stepStart = () => { const st = UL[U].step; return UL.findIndex(u => u.step === st && !u.silent && u.kind === 'scene'); };
function toStepStart() { if (!started) return; const i = stepStart(); jumpTo(U === i ? 0 : i, { fly: true }); }
function fillMom() { const list = UL.filter(u => u.kind === 'scene'), open = list;   /* SJ-8 (T3): every moment is open; the story is a recommendation, never a lock */ let h = '<button class="x" type="button" aria-label="Close">×</button><h4>Menu</h4>', last = -1;
  h += `<div class="mq"><button type="button" class="mrow q" data-i="${started ? stepStart() : 0}">${RST}<span>Start of this step</span></button><button type="button" class="mrow q" data-i="0">${RST}<span>The very start</span></button><button type="button" class="mrow q" data-i="-1">${RST}<span>The start screen</span></button></div><ol class="mlist">`;
  open.forEach(u => { const sp = STEPS[u.step], here = started && (u.i === U || (UL[U].kind !== 'scene' && UL.slice(0, U).filter(q => q.kind === 'scene').pop() === u)); if (u.step !== last) { last = u.step; h += `<li class="mh" style="--c:${sp.c};--ct:${sp.ct}">${ic(sp.ic, 12)}<span>${sp.n ? sp.n + ' · ' : ''}${sp.t}</span></li>`; } h += `<li><button type="button" class="mrow${here ? ' cur' : ''}${started && u.i > KR + 1e-6 ? ' ahead' : ''}" data-i="${u.i}"><b>${esc(u.title)}</b><em>scene ${esc(u.u)}</em>${here ? '<u>you are here</u>' : ''}</button></li>`; });
  h += `</ol><p>It reads best in order; skip anywhere you like. Moments further on are marked with a dot.</p>`; $('mom').innerHTML = MSND15 + h.replace('</h4>', '</h4>' + `<button type="button" id="mown"><span><b>Explore on my own</b><small>Your place in the story is kept</small></span>${ARWD}</button>`); SFX.paint(); $('mown').addEventListener('click', e => { e.stopPropagation(); PLACE.leave(); }); }   /* SJ-15: on a phone the Sound switch lives here (the control row has no room at 360 px) */
$('moments').addEventListener('click', () => openPop('mom'));   /* SJ-11b (Elias, 3 Dec: the start-of-step key beside Back “can be frustrating”): it lives only in the Menu now (and on Home) */
$('more').addEventListener('click', () => openPop('titles')); ['in', 'out', 'jets', 'route', 'dos'].forEach(k => $('ro-' + k).addEventListener('click', e => { e.stopPropagation(); openPop(k); }));
document.addEventListener('click', e => { const t = e.target; if (t.closest('.pop .x')) { closePops(); return; } const mr = t.closest('.mrow'); if (mr) { const k = +mr.dataset.i; closePops(); if (k < 0) toStart(); else jumpTo(k, { fly: true }); return; } const r = t.closest('.re'); if (r) { const k = +r.dataset.u; closePops(); jumpTo(k, { fly: true }); if (r.textContent === 'Reopen') setTimeout(openDetour, 80); return; }
  if (popOpen && !t.closest('.pop') && !t.closest('.ro') && !t.closest('#more') && !t.closest('#moments')) closePops(); });
const deg = (v, p, n) => `${Math.abs(v).toFixed(1)}°${v >= 0 ? p : n}`, wrapLng = l => ((l + 540) % 360) - 180;
const flash = (el, cls) => { if (ST.rm || !el) return;   /* SJ-9 · P5: restart a flash without asking the browser for a layout mid-flight (that read was the readouts' worst picture in scenes 21 and 29) */
  if (!el.classList.contains(cls)) { el.classList.add(cls); return; } el.classList.remove(cls); requestAnimationFrame(() => el.classList.add(cls)); };
/* WHERE: one stamp for every part of the route. 0: the camera's own coordinates; 1: looking down */
const STAMP = (() => { const o = {}, put = (ids, v) => ids.split(' ').forEach(i => { o[i] = v; });
  put('s0', ['home', 'Before take-off', '', 'Next: Palo Alto']); put('tUa pUa', ['usw', 'Over the United States', 0, 'Next: the moat']); put('tS pS', ['cal', 'Over California', 0, 'Next: Palo Alto']); put('tS2 pS2', ['pa', 'Silicon Valley', 'Palo Alto', 'Next: the Atlantic']); put('tUS pUS', ['usa', 'Over the United States', 0, 'Next: the Atlantic']);
  put('tA pA tB', ['atl', 'Over the Atlantic', 0, 'Next: Europe']); put('pE', ['eu', 'Over Europe', 0, 'Next: the front']); put('tU pU', ['ukr', 'Over Ukraine', 0, 'Next: the market']); put('tU2 pU2', ['ukrw', 'Over Europe', 0, 'Next: the alliance']); put('tW pW', ['wide', 'Pulling back', 0, 'The alliance in view']);
  put('tE2 pE2 tC4 pC4 tE4 pE4 tH pH0', ['eu2', 'Over Europe', 0, 'Next: Dublin (DUB)']); put('t1', ['f1', 'Leaving Europe', 0, 'Next: Dublin (DUB)']); put('pD tD2 pD2', ['dub', 'Arrived', 'Dublin Airport (DUB)', 'Next: London (LCY)']);
  put('tT pT tL', ['f2', 'In flight · DUB → LCY', 0, 'Next: London (LCY)']); put('pL', ['lcy', 'Arrived', 'London City (LCY)', 'Next: Silicon Valley']); put('t3 pHi tP pP t3b', ['f3', 'In flight · LCY → SJC', 0, 'Next: Silicon Valley']);
  put('p1', ['sjc', 'Arrived', 'San José Mineta (SJC)', 'Next: the keynote']); put('k0', ['key', 'At the keynote', 'Silicon Valley', 'Next: Taipei (TPE)']); put('tO pO', ['out', 'Leaving Silicon Valley', 0, 'Next: Taipei (TPE)']); put('t4', ['f4', 'In flight · SJC → TPE', 0, 'Next: Taipei (TPE)']);
  put('p2', ['tpe', 'Arrived', 'Taiwan Taoyuan (TPE)', 'Next: the machines']); put('t5 pC t5b', ['f5', 'In flight · westward', 0, 'Next: the machines']); put('pE3 tV', ['eu4', 'Over Europe', 0, 'Next: Veldhoven']); put('p3', ['ein', 'Arrived', 'Eindhoven Airport (EIN)', 'Next: The Hague']);
  put('tEE pEE', ['eu5', 'Over Europe', 0, 'Next: The Hague']); put('tDl pDl', ['up1', 'Pulling back', 0, 'Washington in view']); put('t6 pPx', ['pax', 'High over Eurasia', 0, 'Next: The Hague']); put('t7', ['dn1', 'Coming down', 0, 'Next: The Hague']);
  put('pHg tN pN', ['rtm', 'Arrived', 'Rotterdam Airport (RTM)', 'Next: Hsinchu']); put('t8', ['f8', 'In flight · RTM → TPE', 0, 'Next: Hsinchu']); put('p4', ['hsin', 'Arrived', 'Hsinchu, by Taoyuan (TPE)', 'Next: Shenzhen (SZX)']); put('t10', ['f10', 'Across the strait', 0, 'Next: Shenzhen (SZX)']);
  put('p5 tC2 p5b', ['szx', 'Arrived', 'Shenzhen Bao’an (SZX)', 'Next: the view from above']); put('tF pF', ['far', 'Pulling back', 0, 'Machines and chips in view']); put('t9', ['up', 'Climbing', 0, 'Every stop in view']); put('p6', ['pole', 'Above the pole', 1, 'The route, from above']);
  /* SJ-7 (R3) */
  put('t11 pTU', ['pac2', 'Over the Pacific', 0, 'Next: Mexico']); put('tMX pMX', ['mex', 'Over Mexico', 0, 'Next: the bill for it']); put('tNA pNA', ['nam', 'Over North America', 0, 'Next: Seoul (ICN)']);
  put('tK', ['fK', 'In flight · → ICN', 0, 'Next: Seoul (ICN)']); put('pK', ['icn', 'Arrived', 'Seoul Incheon (ICN)', 'Next: the world’s surpluses']); put('tWo pWo', ['surp', 'Pulling back', 0, 'Next: New York (JFK)']);
  put('t12', ['f12', 'In flight · → JFK', 0, 'Next: New York (JFK)']); put('pNY', ['jfk', 'Arrived', 'New York JFK (JFK)', 'Next: Grand Cayman (GCM)']); put('tRU pRU', ['ru', 'Over Europe', 0, 'Next: Grand Cayman (GCM)']);
  put('tCY', ['fCY', 'In flight · → GCM', 0, 'Next: Grand Cayman (GCM)']); put('pCY', ['gcm', 'Arrived', 'Owen Roberts (GCM)', 'Next: Luxembourg (LUX)']); put('tLX', ['fLX', 'In flight · GCM → LUX', 0, 'Next: Luxembourg (LUX)']);
  put('pLX', ['lux', 'Arrived', 'Luxembourg Findel (LUX)', 'Next: Washington (DCA)']); put('t13', ['f13', 'In flight · → DCA', 0, 'Next: Washington (DCA)']); put('pDC tNB tFC tDC2 pDC2', ['dca', 'Arrived', 'Reagan National (DCA)', 'Next: the shopper']);
  put('pNB', ['nbo', 'Over the Atlantic', 0, 'A phone in Nairobi']); put('pFC', ['fc', 'Over the Atlantic', 0, 'Seven financial centres']); put('tUSA pUSA', ['usa9', 'Over the United States', 0, 'Next: Silicon Valley (SJC)']);
  put('t14', ['f14', 'In flight · → SJC', 0, 'Next: Silicon Valley (SJC)']); put('pSV2', ['sjc2', 'Arrived', 'San José Mineta (SJC)', 'Next: Milwaukee (MKE)']); put('tWI', ['fWI', 'In flight · SJC → MKE', 0, 'Next: Milwaukee (MKE)']);
  put('pWI', ['mke', 'Arrived', 'Milwaukee Mitchell (MKE)', 'Next: the campuses']); put('tU8 pU8', ['usa8', 'Over the United States', 0, 'Next: Taipei (TPE)']); put('t15', ['f15', 'In flight · → TPE', 0, 'Next: Taipei (TPE)']);
  put('pTW3', ['tpe2', 'Arrived', 'Taiwan Taoyuan (TPE)', 'Round we go']); put('tEnd pEnd', ['end', 'The whole route', 0, 'The globe is yours']); return o; })();
const LANDS = new Set(['dub', 'lcy', 'sjc', 'tpe', 'ein', 'rtm', 'hsin', 'szx', 'pole', 'icn', 'jfk', 'gcm', 'lux', 'dca', 'sjc2', 'mke', 'tpe2']);
function hudSync(ps, now) {
  const s = ps.s, cc = `${deg(ps.lat, 'N', 'S')} ${deg(wrapLng(ps.lng), 'E', 'W')}`, t = STAMP[s.id] || STAMP.s0, key = t[0], a = t[1], b = t[2] === 0 ? cc : t[2] === 1 ? `${deg(ps.lat, 'N', 'S')} · looking down` : t[2], c = t[3];
  if (key !== hud.key) { const land = hud.key && LANDS.has(key); hud.key = key; $('st-a').textContent = a; stampSet($('st-c'), String(c)); $('stamp').classList.toggle('landed', LANDS.has(key)); if (land) { flash($('stamp'), 'land'); if (!INSTANT) SFX.play('land'); } }   /* SJ-9 (P4): a lamp and an edge light when landed */
  if (hud.b !== b) { hud.b = b; stampSet($('st-b'), String(b)); }   /* SJ-9 (reader 1): “(DUB)” never alone on a line */
  /* the tray: a figure rolls up as its words are typed; coins fly to or from it (57-coins.js) */
  [['in', TRAY_IN, 'ro-in', 'usd-in'], ['out', TRAY_OUT, 'ro-out', 'usd-out']].forEach(([k, L, ro, el]) => { const tgt = Math.max(0, trayNow(L) - (COINPEND[k] || 0)), V = k + 'V', F = k + 'From', T = k + 'To', TT = k + 'T', SS = k + 'S';
    if (tgt !== hud[T]) { hud[F] = hud[V]; hud[T] = tgt; hud[TT] = now; if (tgt > 0) flash($(ro), 'bump'); }
    const kk = ST.rm ? 1 : easeOut((now - hud[TT]) / 900), v = lerp(hud[F], hud[T], kk); if (v !== hud[V] || hud[SS] == null) { hud[V] = v; const txt = v <= 0 ? '$0' : bn(v); if (txt !== hud[SS]) { if ((hud[SS] || '').length !== txt.length) requestAnimationFrame(() => railFit(true)); hud[SS] = txt; $(el).textContent = txt; $(ro).style.setProperty('--fill', clamp(v / J.rent.tot).toFixed(3)); } segSet($(ro).querySelector('.gz'), v / J.rent.tot); $(ro).classList.toggle('zero', v <= 0); } });
  /* WHO: a title is earned by reaching its place; the bar is the real way to the next one */
  const LL2 = LV(); const lv = lvOf(LL2);   /* SJ-8 (T3): the highest title earned where it was seen */
  if (lv !== hud.lv) { const up = hud.lv >= 0 && lv > hud.lv; hud.lv = lv; const nG = LL2.filter(l => got(l[1])).length;
    const setT = () => { $('lv').textContent = `LV ${Math.max(1, nG)}`;   /* SJ-11: one ladder in both views */   /* SJ-8 (reader 2, G4): one truth, the count earned */ $('lv').dataset.l = Math.min(3, lv + 1); $('lv').title = `Level ${lv + 1}: ${LL2[lv][0]}`; const tt = $('lad-t'); tt.textContent = LL2[lv][0]; };
    /* SJ-9 (P3): reading forward into a new title plays the level-up moment, which sets the plate at its stamp */
    if (!(up && !INSTANT && started && LEVELUP.play(setT))) setT();
    $('lad-next').textContent = lv + 1 < LL2.length ? `next: ${/Pax Silica/.test(LL2[lv + 1][0]) ? 'a new title' : LL2[lv + 1][0]}` : 'every title on this route'; document.querySelectorAll('#titlelist li').forEach((li, i) => li.classList.toggle('got', !!LL2[i] && got(LL2[i][1]))); }
  { let j = 0; LL2.forEach((l, i) => { if (KA(l[1]) <= KR) j = i; }); if (j > lv && !got(LL2[j][1]) && UL[U] && keyUnit(LL2[j][1]) === UL[U].u) j--;   /* a title being reached this moment: the bar stands full until the level-up */ const a0 = Math.min(KA(LL2[j][1]), KR), b2 = j + 1 < LL2.length ? KA(LL2[j + 1][1]) : UL.length, fr = clamp((KR - a0) / Math.max(.001, b2 - a0)), fs = fr.toFixed(2); if (fs !== hud.fr && !LEVELUP.on) {   /* SJ-9 (reader 2, G15b): from the last title place passed, earned or skipped */ hud.fr = fs; segs($('lad-bar'), 8); segSet($('lad-bar'), fr); } }
  /* HAS, quieter: the route (real stops, ticked on arrival), the jets (one for every landing), the dossier */
  let stops = 0, cur = -1; STOPS.forEach((st, i) => { if (ever(st.at)) { stops++; if (on(st.at)) cur = i; } });
  let dn = lv + 1; DOS.forEach(d => { if (ever(d.at) && (!d.got || d.got())) dn++; });
  if (stops !== hud.stops || cur !== hud.cur) { const up = hud.stops >= 0 && stops > hud.stops; hud.stops = stops; hud.cur = cur; $('route-n').textContent = `${stops}/${STOPS.length}`; const dots = $('route-dots').children; STOPS.forEach((st, i) => { dots[i].className = (ever(st.at) ? 'got' : '') + (i === cur ? ' cur' : ''); }); $('ro-route').setAttribute('aria-label', `Route: ${stops} of ${STOPS.length} stops. Open the list`); if (up) flash($('ro-route'), 'new'); if (popOpen === 'route') fillPop(); }
  { const jn = STOPS.filter(st => st.jet && ever(st.at)).length; if (jn !== hud.jets) { const up = hud.jets >= 0 && jn > hud.jets; hud.jets = jn; $('jets-n').textContent = String(jn); $('ro-jets').title = jn ? `Private jets taken: ${jn}` : 'Private jets: one for every stop'; $('ro-jets').setAttribute('aria-label', `Private jets taken: ${jn}. Open the note`); if (up) { flash($('ro-jets'), 'new'); flash($('ro-jets'), 'fly'); } if (popOpen === 'jets') fillPop(); } }
  if (dn !== hud.dos) { const up = hud.dos >= 0 && dn > hud.dos; hud.dos = dn; $('dos-n').textContent = String(dn); $('ro-dos').setAttribute('aria-label', `Dossier: ${dn} unlocked. Open it`); $('ro-dos').title = `Dossier: ${dn} unlocked`; if (up) flash($('ro-dos'), 'new'); if (popOpen === 'dos') fillPop(); }
}

/* SJ-11 (F2): a stamp line keeps “(DUB)” with its name where it fits; where the stamp is too narrow for both (a long name at 1536 × 794),
   it may break there rather than be cut. Measured when the line changes, never while drawing */
/* SJ-15 (speed): the stamp's text was measured the instant it was written, in the middle of a picture. That made the browser lay out
   everything changed so far in that picture at once (a new passage, a label, a panel), inside the readouts' time, and then again at the
   picture's end: the zoom to Europe's worst picture had exactly this in it. The text is still written at once; whether “(DUB)” fits on
   the line with its word is now looked at when the next picture starts (stampChk, first thing in frame()), when nothing is pending */
const STQ = [];
function stampSet(e, t) { const nb = t.replace(/ \(/g, '\u00a0('); e.textContent = nb; e.__t = nb !== t ? t : null; if (nb !== t && !STQ.includes(e)) STQ.push(e); }
function stampChk() { while (STQ.length) { const e = STQ.pop(); if (e.__t != null && e.scrollWidth > e.clientWidth + 1) e.textContent = e.__t; e.__t = null; } }
/* SJ-6c: the tray's two gauges, eight segments each (In against all the rents; Out on the same scale) */
document.querySelectorAll('#tray .gz').forEach(e => segs(e, 8));
/* ===== 45-topchips.js ===== */
/* SJ-13 (Elias, 4 Dec 2026): on a phone the jets count and the sheet's chip (the character's build, “gathered”) live in the TOP bar, right of the brand
   and the Start screen key; that frees the bottom bar (the level pill, the page dots, the auto controls), where the dots and the jets used to overlap.
   The chips keep their ids, their popups and their handlers: only their parent changes, and only in the narrow layout (max-width 640 px, the same
   line the style sheets use). On a wider window nothing moves. Also: --boxh, the box's own height, read when it changes, for the one thing that
   stands just above it (the coffee link at the end of the story, outside Max's box). */
(() => {
  const mq = matchMedia('(max-width:640px)'), chips = $('chips'), foot = $('foot'), top = $('top');
  const place = () => { if (mq.matches) { if (chips.parentNode !== top) top.appendChild(chips); document.body.classList.add('sheetfold'); } else if (chips.parentNode !== foot) foot.appendChild(chips); };
  place(); (mq.addEventListener ? mq.addEventListener('change', place) : mq.addListener(place));
})();
/* ===== 46-max.js ===== */
/* ---------- SJ-7 (A4) · MAX MOVES. Elias's Gemini redraw cut into layers (scripts/max-rig.py → img/max-rig.png, data/max-rig.json):
   the body, the raised arm, the head in ten versions (eight faces, a blink, two three-quarter turns), and the little globe, which
   is drawn here so it can turn. Why this and not the vector Max of the third pass: the redraw is the Max Elias chose; a cut-out of
   it moves without changing how he looks, costs one picture (about 1 MB, loaded after the start) and no new drawing.
   The rule (design principles, threads 5 and 25): he moves only while his line is spoken and rests when it is done; at rest
   nothing is drawn. While he speaks: a blink every few seconds, a slow breath in the chest, the globe turning above his hand, a
   small tilt of the head, a lift of the hand on emphasis. Each line wears a face chosen by what the line does (FACE_OF, as the
   INTENT table of the third and fourth passes); "point" lines are said with the head turned three-quarters, towards the map,
   and a new place begins with the same turn. Reduced motion: the face changes with the line, nothing moves. ---------- */
const MAX_FACES_R3 = {   /* SJ-7 (R3): faces for scenes 32 to 53, by what each line does (drafts) */
  '05.1': 'smirk', '05.2': 'point', '05.3': 'wink', '05.4': 'smug', '05.5': 'wink', '05.6': 'side', '06.1': 'grin', '06.2': 'surpr', '06.3': 'laugh', '06.4': 'point', '06.5': 'smirk', '06.7': 'unimp', '06.8': 'side',
  '07.1': 'point', '07.1b': 'grin', '07.2': 'smug', '07.3': 'side', '07.4': 'unimp', '07.6': 'surpr', '07.7': 'laugh', '07.8': 'point', '07.9': 'wink', '08.1': 'point', '08.2': 'smirk', '08.3': 'side', '08.4': 'smug',
  '08.5': 'grin', '08.6': 'wink', '08.8': 'surpr', '08.9': 'side', '08.10': 'unimp', '08.11': 'point', '09.1': 'smug', '09.2': 'grin', '09.3': 'side', '09.4': 'laugh', '09.5': 'smirk', '10.0': 'point',
  'K5': 'smug', 'KL1b': 'wink', 'KL2': 'smirk', '10.2': 'surpr', '10.3': 'laugh', '10.1': 'smug', '10.4': 'point', '10.5': 'grin', '10.6': 'smirk', '10.7': 'laugh', '10.8': 'side', 'E1': 'smug', 'E2': 'wink', 'E3': 'point', 'E10': 'grin', 'M0.P1': 'point', 'M0.P2': 'wink', '10.6b': 'smug' };   /* SJ-8 (T14): the preview and its callback */
/* SJ-8 (T15): the crucial bits, where his little globe spins up, lifts and glows once: the moat, the tap, the triangle's sides, each new flow, the preview */
const GLOBE_KEYS = ['0p.sys', '0b.ring', '1.band', '17.out', '18b.dots', '28.chips', '30.tap', 'I11.s1', 'I11.s2', 'I11.s3', '32.svr', '36b.arrows', '50b.orders', 'I15.all'];
let gWas = 0, gestPend = false;
const MAXR = (() => {
  const cv = document.createElement('canvas'); cv.id = 'mx'; cv.setAttribute('aria-hidden', 'true'); pane.insertBefore(cv, pane.querySelector('.ras'));
  const g = cv.getContext('2d'); let R = null, sheet = null, ok = false, w = 0, h = 0, dpr = 1, live = 0, t0 = 0, lastId = '', face = 'smug', turnUntil = 0, settle = 0, drawn = 0, lastDraw = 0, k = 0, last = 0, rot = 0, lift = 0;
  /* what each line does, and so the face he wears for it (draft; Elias's to change). Anything not listed: smug, the picture as drawn */
  const FACE_OF = { 'M0.1': 'grin', 'M0.2': 'smirk', 'S4b': 'smirk', 'S4c': 'side', 'S4d': 'point', '01.M': 'grin', '01.G1': 'point', '01.G2': 'smirk', '01.F': 'unimp', '01.T1': 'smirk', '01.T2': 'side', '01.T4': 'unimp',
    '01.P': 'point', '02ab': 'laugh', '02c': 'grin', '02d': 'wink', '03a': 'smirk', '03b': 'side', '04a': 'point', '04b': 'wink', '04b3': 'surpr', '04c': 'laugh', '04c2': 'grin', '04d': 'point', '04e': 'side', '05b': 'laugh',
    '05c': 'unimp', '05c2': 'smirk', '06b': 'grin', '06c': 'side', '06d': 'wink', 'K1': 'laugh', 'K24': 'grin', 'K3': 'grin', 'K6c': 'surpr', 'K7': 'smirk', '06g': 'wink', 'K8': 'smirk', 'K9': 'side', '02.2': 'wink',
    '02.3': 'surpr', 'I7.M': 'point', '02.5': 'side', '03.1': 'point', '03.2': 'surpr', '03.2b': 'unimp', '03.4': 'smirk', '03.5': 'point', '03.5b': 'surpr', '03.6': 'side', '03.7': 'grin', '03.8': 'unimp', '03.9': 'surpr',
    '03.10': 'wink', '03.11': 'grin', '03.13': 'smirk', '03.13b': 'side', '03.15': 'point', '03.16': 'side', '03.17': 'smirk', '03.19': 'point', '04.2': 'grin', '04.3': 'surpr', '04.4': 'side', '04.5': 'smirk', '04.7': 'point',
    'T1': 'grin', '31.1': 'laugh' };
  const faceFor = id => FACE_OF[id] || (MAX_FACES_R3[id]) || 'smug';
  /* SJ-8 (T15): two poses. Pose 2 (img/max-2.jpg) faces the reader: jokes, claims, questions. Pose 1 (img/max-1.jpg, cut the same way)
     looks down at the globe in his hand: when he points the reader at the map, explains, or arrives at a new place. A change of pose
     is a 320 ms cross-fade on the one easing, never a cut; reduced motion swaps it at once. The warped three-quarter turn is retired
     (a reader saw it as a lazy eye) */
  const POSE1 = { point: 'smug', side: 'smirk', unimp: 'unimp' }, RIGS = {}; let pose = '2', poseFrom = '2', poseT = -1e9, gpulse = -1e9, gN = 0, gest = -1e9, gestN = 0, poses = { 1: 0, 2: 0 };
  const load = (k, j, png) => fetch(j).then(r => r.json()).then(m => new Promise(res => { const im = new Image(); im.decoding = 'async'; im.onload = () => { RIGS[k] = { R: m, sheet: im }; res(); }; im.src = png; }));
  /* LS-1 (A5): the two sheets (about 1 MB) are fetched once the page is ready, not while it starts: the start screen shows none of them, and they
     took room on the line from the night picture, the data and the fonts that the first picture waits for. Until they are in, the pane shows the
     still portrait, as it always did while they loaded. */
  const whenReady = () => new Promise(res => { const t0 = performance.now(), w = () => (window.__ready || performance.now() - t0 > 15000) ? res() : setTimeout(w, 120); w(); });
  whenReady().then(() => Promise.all([load('2', 'data/max-rig.json', 'img/max-rig.webp'), load('1', 'data/max-rig-1.json', 'img/max-rig-1.webp').catch(() => {})])).then(() => { R = RIGS['2'].R; sheet = RIGS['2'].sheet; ok = true; pane.classList.add('rig'); size(); paint(performance.now(), true); }).catch(() => {});
  function size() { const r = pane.getBoundingClientRect(); dpr = Math.min(3, devicePixelRatio || 1); const W2 = Math.round(r.width * dpr), H2 = Math.round(r.height * dpr); if (W2 && H2 && (W2 !== cv.width || H2 !== cv.height)) { cv.width = W2; cv.height = H2; } w = cv.width; h = cv.height; }
  new ResizeObserver(() => { size(); if (ok) paint(performance.now(), true); }).observe(pane);
  /* which script line is being said: from the story's clock and the unit's line offsets */
  function lineNow() { if (!started || !UL[U]) return null; const u = UL[U]; if (u.silent) return null; const off = (KP - u.i) * (u.len + 1); let l = u.lines[0]; for (const q of u.lines) if (q.s <= off) l = q; return { id: l.id, kind: u.kind }; }
  const blinkAt = t => { const p = 3.1 + 1.3 * Math.sin(Math.floor(t / 3.4) * 2.17); return (t % p) < .14; };   /* every three to four and a half seconds, irregular but fixed */
  const poseOf = now => (turnUntil > now || POSE1[face]) && RIGS['1'] ? '1' : '2';
  const faceIn = (p, now) => p === '1' ? (turnUntil > now && !POSE1[face] ? 'smug' : POSE1[face] || 'smug') : (POSE1[face] ? 'smug' : face);
  /* the gesture: one per line, said while speaking: up in 0.35 s, held, down by 1.5 s (the hand lifts, the head nods with it) */
  const gestAt = now => { const x = (now - gest) / 1000; return x < 0 || x > 1.5 ? 0 : x < .35 ? EZ(x / .35) : x < .85 ? 1 : 1 - EZ((x - .85) / .65); };
  const pulseAt = now => { const x = (now - gpulse) / 1400; return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * Math.min(1, x * 1.6)) * (x < .62 ? 1 : 1 - (x - .62) / .38); };
  function paint(now, force) {
    if (!ok || !w) return; const t = (now - t0) / 1000, sp = live > 0; drawn++; lastDraw = now;
    const p = ST.rm ? pose : poseOf(now); if (p !== pose) { poseFrom = pose; pose = p; poseT = now; poses[p]++; }
    const x = ST.rm ? 1 : clamp((now - poseT) / 320), mix = EZ(x);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
    if (x < 1 && RIGS[poseFrom]) { g.globalAlpha = 1 - mix; rig(RIGS[poseFrom], poseFrom, now, t, sp); }
    g.globalAlpha = x < 1 ? mix : 1; rig(RIGS[pose] || RIGS['2'], pose, now, t, sp); g.globalAlpha = 1;
  }
  function rig(Q, pk, now, t, sp) { const R2 = Q.R, sh = Q.sheet;
    /* cover the pane as the picture did (object-fit: cover; object-position: 50% 4%) */
    const s = Math.max(w / R2.W, h / R2.H), ox = (w - R2.W * s) / 2, oy = (h - R2.H * s) * .04; g.setTransform(s, 0, 0, s, ox, oy);
    /* SJ-8: larger, readable motion (readers M1, M2: the old breath and lift were 1 to 3 px at the portrait's size) */
    const ge = gestAt(now), gp = pulseAt(now), breath = k * Math.sin(t * 1.7) * 3.2, tilt = (k * (Math.sin(t * .9 - .5) * 3 + Math.sin(t * 2.3) * .9) + ge * 2.6) * Math.PI / 180, look = k * Math.sin(t * .37) * 4 + ge * 3;
    const by = R2.body.at[1]; g.save(); g.translate(0, R2.H); g.scale(1, 1 + breath * .0024); g.translate(0, -R2.H); g.drawImage(sh, 0, by, R2.W, R2.H, 0, 0, R2.W, R2.H); g.restore();
    /* the arm, turned about the elbow: the gesture lifts it; the globe rides on the hand and, on the crucial words, lifts, tilts and glows once */
    const A = R2.arm, [ex, ey] = A.pivot, la = -(lift * 5 + ge * 11 + gp * 6 + breath * .4) * Math.PI / 180; g.save(); g.translate(ex, ey - breath * .6); g.rotate(la); g.translate(-ex, -ey);
    g.drawImage(sh, A.at[0], A.at[1], A.box[2] - A.box[0], A.box[3] - A.box[1], A.box[0], A.box[1], A.box[2] - A.box[0], A.box[3] - A.box[1]);
    globeDraw(R2.globe.x, R2.globe.y - lift * 3 - ge * 4 - gp * 16 - k * Math.sin(t * 2.1) * 2.4, R2.globe.r * (1 + gp * .08), s, gp); g.restore();
    /* the head, tilted about the neck and turned a little toward the map; it lags the body (a breath later); its face is the line's */
    const H0 = R2.head, hb = H0.box, hw = hb[2] - hb[0], hh = hb[3] - hb[1], fk = faceIn(pk, now), f = sp && !ST.rm && blinkAt(t) && !/wink|laugh|unimp|turn/.test(fk) ? 'blink' : fk, at = H0.at[f] || H0.at.smug, [nx, ny] = H0.pivot;
    g.save(); g.translate(nx + look, ny - breath * .9 + ge * 2); g.rotate(tilt); g.translate(-nx, -ny); g.drawImage(sh, at[0], at[1], hw, hh, hb[0], hb[1], hw, hh); g.restore();
  }
  /* the little globe, drawn in the sheet's colours (capex amber, the picture's copper): rim in the line weight, meridians in hair */
  function globeDraw(x, y, r, s, gp = 0) { const lw = d => d * dpr / s; g.save(); g.translate(x, y);
    if (gp > .01) { g.lineCap = 'round'; SS.glow.forEach(([dw, ga]) => { g.lineWidth = lw(SS.w.line + dw); g.strokeStyle = rgba(SS.C.capex, ga * gp); g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke(); }); }   /* SJ-8: the one glow, once, on the crucial words */ g.lineCap = 'round'; g.strokeStyle = rgba(SS.C.capex, .78); g.lineWidth = lw(SS.w.hair);
    g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke(); g.strokeStyle = rgba(SS.C.capex, .55);
    for (let i = 0; i < 3; i++) { const a = rot + i * Math.PI / 3, rx = Math.abs(Math.cos(a)) * r; g.beginPath(); g.ellipse(0, 0, Math.max(.6, rx), r, 0, 0, 6.283); g.stroke(); }
    [-.45, 0, .45].forEach(q => { const yy2 = q * r, rr = Math.sqrt(r * r - yy2 * yy2); g.beginPath(); g.ellipse(0, yy2, rr, rr * .22, 0, 0, 6.283); g.stroke(); }); g.restore(); }
  return {
    faces: () => R && R.faces, faceFor,
    /* every picture: the line decides the face; speech decides the motion; at rest nothing is drawn */
    tick(now) { if (!ok) return; const spk = pane.classList.contains('spk'), spk0 = () => spk, L = lineNow(), id = L ? L.id : '';
      if (id !== lastId) { lastId = id; face = id ? faceFor(id) : 'smug'; if (L && (L.kind === 'interlude') && !ST.rm) turnUntil = now + 1600; if (ST.rm) { paint(now, true); return; } settle = now + 450; gestPend = !!id; }
      if (gestPend && spk) { gestPend = false; gest = now + 380; gestN++; }   /* SJ-8: one gesture a line, as he starts to say it */
      { const gk = GLOBE_KEYS.filter(q => on(q)).length; if (gk > gWas && started && !ST.rm && !INSTANT) { gpulse = now; gN++; } gWas = gk; }   /* SJ-8: the globe on the crucial bits */
      if (ST.rm) return;
      const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (spk && !live) t0 = now - 400; live = spk ? 1 : 0;
      k += ((spk ? 1 : 0) - k) * (1 - Math.exp(-dt / .25)); const t = (now - t0) / 1000;
      lift += ((spk ? Math.pow(Math.max(0, Math.sin(t * 1.25 + .4)), 6) : 0) - lift) * (1 - Math.exp(-dt / .18));
      { const gp = pulseAt(now); if (spk || gp) rot += dt * (2.2 * k + 9 * gp); }   /* SJ-8: it spins up on the crucial bits */
      if (!spk && k < .02 && lift < .02 && now >= settle && !pulseAt(now) && !gestAt(now) && now - poseT > 340) { if (k || lift) { k = 0; lift = 0; paint(now); } return; }   /* at rest: one last picture, then nothing is drawn */
      paint(now); },
    /* for the check: pictures drawn so far, and when the last one was */
    stat: () => ({ drawn, lastDraw, ok, face, live, pose, poses: { ...poses }, rigs: Object.keys(RIGS), gestures: gestN, globePulses: gN }),
  };
})();
/* ===== 47-device.js ===== */
/* ---------- SJ-7 (A7, A8) · THE DEVICE, A LITTLE MORE GAME AND A LITTLE IRONY. Elias, 2 Dec: the Pip-Boy and Pokédex feel is
   almost right; a bit more video-game design and some irony. The irony that fits the thesis: the device itself is leased
   infrastructure. So: a LICENSED light with the maker's mark on the casing, which turns amber in the switch-off scenes (the court,
   the tap); the screen flickers SERVICE SUSPENDED for a second in the court scene, then comes back; the steps read as a quest log
   (a tick when a step is done, a short level-up flash); titles arrive as achievement toasts; a blinking ▼ ends each line; a small
   pixel face for status text only. No sound, no shake, no new colours (the sheet's capex amber, ice and gold).
   A8 · support: a quiet "Power · Profit · Politics" mark on the casing (to the Substack); one calm line between steps and after
   the triangle, only when the guide is silent, never a pop-up, never over a scene. Links read from the site's own pages. ---------- */
const SUB = 'https://eliasrutten.substack.com', SUBX = 'https://eliasrutten.substack.com/subscribe', BMC = 'https://www.buymeacoffee.com/ruttenelias';
/* the Substack mark the Circuit puts on its thesis buttons (its .ssl), the same path */
const SSL = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" class="ssl"><path fill="currentColor" d="M3 3h18v2.6H3zm0 4.9h18v2.6H3zm0 4.9h18V21l-9-5-9 5z"/></svg>';
const DEV = (() => {
  const dl = $('dleft'), cs = document.createElement('div'); cs.id = 'case';
  cs.innerHTML = `<span id="lic" class="px" title="This device is licensed to you, not sold. Terms may change."><i aria-hidden="true"></i><b>Licensed</b></span><i class="lticks" aria-hidden="true"></i><span id="mark" aria-hidden="true">Moat Systems<br>MX-1 · leased</span>` +
    `<a id="ppp" href="${SUB}" target="_blank" rel="noopener" title="Elias Rutten’s Substack">Power ·&nbsp;Profit ·&nbsp;Politics</a>`;
  dl.appendChild(cs);
  const toast = document.createElement('div'); toast.id = 'toast'; toast.className = 'px'; toast.setAttribute('role', 'status'); dl.appendChild(toast);
  const susp = document.createElement('div'); susp.id = 'susp'; susp.setAttribute('aria-hidden', 'true'); susp.innerHTML = '<b class="px">Service suspended</b><small class="px">licence under review</small>'; $('says').appendChild(susp);
  const sup = document.createElement('p'); sup.id = 'support'; $('bar').insertBefore(sup, $('keys'));
  let lv = -1, stp = 0, kr = 0, prevKP = 0, toastT = 0, suspT = 0, wasDark = false, wasAmber = false, supKey = '';
  const show = (html, cls) => { try { RWD.logged(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()); } catch (e) { /* not yet */ } toast.innerHTML = html; toast.className = 'px on ' + (cls || ''); toastT = CLK + 2600; if (!ST.rm) flash(toast, 'pop'); };
  /* the switch-off scenes: the court (from the moment the account goes dark) and the tap */
  const amber = () => started && (btw('6b.dark', 'I3') || btw('30.tap', 'I11'));
  return {
    amber,
    tick() { if (!started) return; if (KR < kr) kr = KR;   /* a new reading starts from nothing */
      const ahead = KR > kr + 1e-6, fwd = ahead && !INSTANT, kpFwd = KP > prevKP + 1e-6 && !viaBack;
      kr = Math.max(kr, KR); prevKP = KP;
      /* SJ-14: keep the lamp turning amber, keep the word “Licensed”, and only touch the DOM when the state changes */
      const am = amber(); if (am !== wasAmber) { wasAmber = am; $('lic').classList.toggle('amber', am); }
      /* SERVICE SUSPENDED: one second, as the court's account goes dark */
      const dark = on('6b.dark') && !on('I3');
      if (dark && !wasDark && ((kpFwd && !INSTANT) || GAG.armed || (ST.rm && kpFwd))) { if (!GAG.done || GAG.armed) GAG.play(); else { suspT = CLK + 1000; susp.classList.add('on'); if (!ST.rm) flash(susp, 'flick'); } } wasDark = dark;
      if (suspT && CLK > suspT) { suspT = 0; susp.classList.remove('on'); }
      /* achievements and the quest log, only when the story moves forward (not on Back or a jump) */
      /* SJ-8 (T3): titles are earned where they are seen (earnTick); a new one toasts when reading forward */
      const nw = earnTick(); lv = lvOf(LV());   /* SJ-11: in both views a title is announced by the level-up moment (49c), and logged */   /* SJ-9 (P3): in the Story a title is announced by the level-up moment (49c), and logged */
      const s = UL[U] ? UL[U].step : 0; if (s > stp && stp > 0 && fwd && !STEPS[stp].skip) { show(`<i>Quest complete</i><b>${STEPS[stp].n} · ${STEPS[stp].t}</b>`, 'quest'); RWD.stepDone(); SFX.play('close'); const tab = document.querySelector(`#steps .stp[data-i="${stp}"]`); if (tab) flash(tab, 'lvup'); } stp = s;
      if (toastT && CLK > toastT) { toastT = 0; toast.classList.remove('on'); }
      /* A8: one calm line, between steps (standing on a step's last scene) and after the triangle; only while the guide is silent */
      const u = UL[U], quiet = u && pageDone && !LINE.typing() && !u.silent, nx = UL[U + 1], last = u && nx && nx.step !== u.step, tri = u && (u.u === 'I11' || (u.u === '31' && !PLEA.on()));   /* SJ-11: at the score the spoken plea's window carries the links */
      const k = !quiet ? '' : tri ? 'tri' : (last && u.step === 5) ? 'half' : '';   /* SJ-15: the halfway line (draft), standing at the end of step 05 */   /* SJ-8 (T8): the end-of-step line is gone; the coffee pip on the quirks bar takes its place */ if (k !== supKey) { supKey = k; sup.className = k ? 'on' + (k === 'half' ? ' half15' : '') : ''; if (k === 'half') SJ15.half();
        sup.innerHTML = k === 'tri' ? `<a href="${SUBX}" target="_blank" rel="noopener">Subscribe</a><i></i><a href="${BMC}" target="_blank" rel="noopener">Buy me a coffee</a>` : k === 'half' ? HALF15 : k === 'step' ? `The long reads behind this route: <a href="${SUB}" target="_blank" rel="noopener">Power · Profit · Politics</a>, on Substack` : ''; } RWD.tick(); },
    sig: () => [amber() ? 'amber' : 'lic', supKey].join(','),
    note: (t, h) => show(`<i>${t}</i><b>${h}</b>`, 'tip'),   /* SJ-8 (T3): a line once, at the first jump forward */
  };
})();
/* ===== 48-voice.js ===== */
/* SJ-10: the voice follows the speed control with its pitch kept; below 0.75× recorded speech smears, so at 0.5× the voice plays at 0.75×
   and the slower pace comes from the letters and the pauses between lines (auto already waits for the voice and for the line) */
const VRATE = () => Math.max(.75, Math.min(2, ST.speed || 1));
/* ---------- SJ-7 (A9) · AN OPTIONAL VOICE. If voiceover/<id>.mp3 exists (listed in voiceover/manifest.json, which make-page.py writes,
   empty when there is no audio), the line is spoken as it is typed: the clips of a passage play one after another, auto mode waits
   for the voice to finish (its length sets the hold), the speed buttons (0.75× to 2×) set the playback rate, Pause pauses it,
   and Back or a jump stops it. With no audio the bench behaves exactly as before (tests.js 14 checks it). Never autoplays a
   sound the reader did not start: the first press of the story is the gesture that allows it. ---------- */
const VO = (() => { let ids = new Set(), au = null, q = [], key = '', played = 0, made = 0;
  fetch('voiceover/manifest.json').then(r => r.ok ? r.json() : { ids: [] }).then(j => { ids = new Set(j.ids || []); }).catch(() => {});
  const stop = () => { q = []; if (au) { au.pause(); au.src = ''; au = null; } };
  const next = () => { if (!q.length) { au = null; return; } const id = q.shift(); au = new Audio(`voiceover/${id}.mp3`); made++; au.preservesPitch = true; au.playbackRate = VRATE(); au.onended = next; au.onerror = next; au.play().then(() => { played++; }).catch(next); };
  return {
    has: () => ids.size > 0, playing: () => !!au && !au.paused,
    tick() { if (!ids.size || !started) return; const u = UL[U]; if (!u || u.silent || !u.pages) { if (key) { key = ''; stop(); } return; }
      const k = U + '|' + PG + '|' + ST.skin; if (k !== key) { key = k; stop(); if (INSTANT) return; const pg = u.pages[PG], a = pg.s, b = pg.s + pg.text.length; q = u.lines.filter(l => l.s >= a - 1 && l.s < b && ids.has(l.id)).map(l => l.id); next(); }
      if (au) { if (PAUSED && !au.paused) au.pause(); else if (!PAUSED && au.paused && au.currentTime > 0 && !au.ended) au.play().catch(() => {}); const r = VRATE(); if (au.playbackRate !== r) au.playbackRate = r; } },
    stat: () => ({ n: ids.size, made, played }),
  }; })();
/* ===== 49-rewards.js ===== */
/* ---------- SJ-8 · T5–T8, T11 · REWARDS: the “!” badge, the quirks bar, the titles collection, the end card, and support where a
   reward has just landed. Elias, 2 Dec: achievements “like a little game feature with an exclamation mark … flow into the titles
   counter”; “a little bar with small achievements or quirks” beside Max; Buy Me a Coffee “next to something attractive and
   dopamine-inducing … think about optimal placement”. Research (REVIEW-8.md): expected goals with visible progress (Blair), a badge
   as the quiet notification that clears when seen, the ask right after a reward (peak-end, reciprocity decays fast). Every new
   sentence is a draft. Never a pop-up, never over a scene, never before value, at most once a step. ---------- */
const COFFEE = 'https://www.buymeacoffee.com/ruttenelias', SUBS = 'https://eliasrutten.substack.com/subscribe';
/* T7: the one-line fact each title stands for, so the ladder recaps the argument (drafts) */
const TFACT = { 'Count of Palo Alto': 'Where the platforms are run and the rents come home.', 'Baron of Dublin': 'Where the profit is booked, at a low rate.',
  'Duke of Silicon Valley': 'Where the rents earned abroad are collected.', 'Prince-Elector of Pax Silica': 'Where allies sign up to Washington’s supply chains.',
  'Margrave of Hsinchu': 'Where the chips are made, on machines from Europe.', 'Viscount of the Cayman Islands': 'Where foreign savings wait before they buy US assets.',
  'Lord Warden of the Treasury': 'Where Washington keeps the market for its debt deep and liquid.', 'Grand Duke of the Next Round': 'Where the circuit pays for its next turn.' };
const RWD = (() => {
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no storage */ } };
  const PIPS = load('sj-pips', '[]'), LOG = load('sj-toastlog', '[]'); let fresh = !!load('sj-new', 'false'), lastN = -1, ended = false, endKey = '';
  /* T6: the bar. Max: his eight moods, lit the first time each face appears; then what the reader did; the coffee last.
     Seigniora: her four poses, then the same. Each pip says how it was earned */
  const MOODS = [['smug', 'Smug', 'his house expression'], ['grin', 'Grin', 'when the money comes in'], ['wink', 'Wink', 'when he lets you in on it'], ['side', 'Side-eye', 'when someone asks questions'],
    ['laugh', 'Laughing', 'at his own joke'], ['unimp', 'Unimpressed', 'at regulators'], ['surpr', 'Surprised', 'or pretending to be'], ['smirk', 'Smirk', 'when he has the last word']];
  const POSES = [['rest', 'Listening', 'her desk at rest'], ['speak', 'Speaking', 'a point made'], ['brow', 'One brow up', 'a claim she doubts'], ['read', 'Reading', 'the source itself']];
  const DOES = [['detour', 'Detour', 'you opened a case file'], ['term', 'Word looked up', 'you opened a hover-over'], ['auto', 'Autopilot', 'you let it play by itself'], ['step', 'Step done', 'you finished a step']];
  /* SJ-9 (P2): the column of pips is gone (Elias: “useless, distracting”); what they recorded stays as data: the moods feed the sheet's
     Charm gauge (49b-sheet.js), the coffee its end-cap. SJ-9 (P3): the “!” is gone too; something new lights a segment on the titles control */
  const paint = () => { try { TMETER.paint(fresh); } catch (e) { /* the meter is built after this file */ } };
  const lite = (q, label) => { if (PIPS.includes(q)) return; PIPS.push(q); save('sj-pips', PIPS); if (q[0] === 'm' || q[0] === 'p') return; note(label || 'Quirk'); };   /* a mood seen is counted, not announced */
  const note = t => { LOG.unshift({ t, at: Date.now() }); LOG.length = Math.min(LOG.length, 24); save('sj-toastlog', LOG); fresh = true; save('sj-new', true); paint(); };
  let built = '';
  return {
    LOG, PIPS,
    /* T5: a toast also goes into the log (a toast can vanish before it is read) and raises the “!” */
    logged: t => note(t),
    tick() { const v = 'm'; if (v !== built) { built = v; paint(); } if (!started) return;
      { const f = MAXR.stat().face; if (f && f !== 'blink') lite('m:' + (f === 'point' ? 'smug' : f)); }
      if (detour) lite('d:detour', 'Quirk: Detour'); if (tipOpen()) lite('d:term', 'Quirk: Word looked up'); if (ST.auto) lite('d:auto', 'Quirk: Autopilot');
      /* T5: the counter ticks: “4 of 8” on the titles button */
      const L = LV(), n = L.filter(l => got(l[1])).length; { const pu = UL[U - 1]; if (pu && UL[U] && pu.step < UL[U].step && seenU.has(pu.u) && !STEPS[pu.step].skip) RWD.stepDone(); }   /* a step read to its end */
      if (n !== lastN) { const up = lastN >= 0 && n > lastN; if (up) note('Title: ' + L.filter(l => got(l[1])).pop()[0]); lastN = n; paint(); }   /* SJ-9: the count is the meter's (49c), so it ticks with the lit segment */
      /* T8 and T11: at the end, the card, the support and the hand-over to the map */
      const end = U >= UL.length - 1 && pageDone; if (end !== ended) { ended = end; $('endcard').classList.toggle('on', end); if (end) fillEnd(); } },
    stepDone() { lite('d:step', 'Quirk: Step done'); lite('coffee', 'A coffee for Max is on the bar'); },
    opened() { fresh = false; save('sj-new', false); paint(); fillTitles(); },
    stat: () => ({ pips: PIPS.slice(), fresh, log: LOG.length, n: lastN }),
    repaint: () => paint(),
    reset() { PIPS.length = 0; LOG.length = 0; fresh = false; ['sj-pips', 'sj-toastlog', 'sj-new'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* no storage */ } }); paint(); },
  };
})();
/* T7 (a): the collection. Every title from the start, the unearned as a silhouette with a “?” and where it is earned; each earned one with
   the fact it stands for. The top title earned carries the coffee; the log of what was unlocked sits under it */
function fillTitles() { const L = LV(), n = L.filter(l => got(l[1])).length, top = L.reduce((a, l, i) => got(l[1]) ? i : a, -1);
  const where = k => { const u = UL.find(q => q.u === keyUnit(k)); return u ? `scene ${u.u}${u.title ? ' · ' + u.title : ''}` : ''; };
  $('titlelist').innerHTML = `<button class="x" type="button" aria-label="Close">×</button><h4>Titles collected · <span>${n} of ${L.length}</span></h4><ol class="coll">${L.map((l, i) => got(l[1])
      ? `<li class="got"><b>${esc(l[0])}</b><small>${esc(TFACT[LEVELS[i][0]] || '')}</small>${i === top ? `<span class="tsup"><button type="button" class="supnow" data-sup="titles">Donate to Elias</button></span>` : ''}</li>`
      : `<li class="sil"><b class="red15" style="--w:${Math.min(30, Array.from(l[0]).length)}" role="img" aria-label="A title not yet earned"></b><small>${esc(stepOf15(l[1]))}Earned at ${esc(where(l[1]))}</small></li>`).join('')}</ol>`
    + (RWD.LOG.length ? `<h5>Unlocked lately</h5><ul class="tlog">${RWD.LOG.slice(0, 6).map(x => `<li>${esc(x.t)}</li>`).join('')}</ul>` : '')
    + `<details class="joke"><summary>… and 47 other titles, a joke in draft</summary><p>${TITLES.map(esc).join(' · ')}</p></details>`; }
/* T7 (b) and T8: the end card. The reader's title, a card the browser can save, Substack beside it, the coffee beside the doors, and
   the one primary action: Open the map (T11). Contract for the Circuit (T7 c, built nothing on the site): localStorage
   'imperial-stack:story' = { title, view, finished: ISO date, earned: n, of: N } */
const endEl = document.createElement('div'); endEl.id = 'endcard'; $('says').appendChild(endEl);
function fillEnd() { const L = LV(), got1 = L.filter(l => got(l[1])), t = got1.length ? got1[got1.length - 1][0] : L[0][0];
  ANA('end-story');   /* SJ-10c: reached the end */ PLACE.clear();
  try { localStorage.setItem('imperial-stack:story', JSON.stringify({ title: t, view: 'story', finished: new Date().toISOString(), earned: got1.length, of: L.length })); } catch (e) { /* no storage */ }
  endEl.innerHTML = `<div class="ecard"><small>Your title</small><b>${esc(t)}</b><span>The Imperial Stack · eliasrutten.com</span></div>
    <div class="eacts"><a class="emap" href="${FX.links.map}" target="${MAPT}" rel="noopener">Open the map ${ARW}</a><button type="button" id="esave">Save the card</button><a href="${SUBS}" target="_blank" rel="noopener">Subscribe</a><a href="${COFFEE}" target="_blank" rel="noopener">Buy me a coffee</a></div>`;
  $('esave').addEventListener('click', () => saveCard(t)); }   /* SJ-15: the dossier was tried and taken out again (Elias, 5 Dec: “skip the dossier”) */
function saveCard(t) { const c = document.createElement('canvas'), w = 1200, h = 630; c.width = w; c.height = h; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0b1420'); bg.addColorStop(1, SS.C.glass); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = rgba(SS.C.site, .5); g.lineWidth = 2.5; g.beginPath(); g.roundRect(40, 40, w - 80, h - 80, 24); g.stroke();
  g.fillStyle = SS.C.dim; g.font = '600 28px Saira, sans-serif'; g.fillText('MY TITLE ON THE IMPERIAL STACK', 90, 150);
  g.fillStyle = SS.C.gold; g.font = '700 64px Saira, sans-serif'; g.fillText(t, 90, 260, w - 180);
  g.fillStyle = SS.C.ink; g.font = '400 30px Saira, sans-serif'; g.fillText(`Ten steps round the dollar’s circuit, with Max Moat.`, 90, 340, w - 180);
  g.fillStyle = SS.C.ice; g.font = '600 28px Saira, sans-serif'; g.fillText('eliasrutten.com · Power · Profit · Politics', 90, 520);
  c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'imperial-stack-title.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); }
window.__rwd = () => RWD.stat(); window.__closePops = () => closePops(); window.__rwdReset = () => RWD.reset();
/* ===== 49b-sheet.js ===== */
/* ---------- SJ-9 (P2) · THE CHARACTER SHEET: an extension of the bottom bar, to the left of Max.
   Elias, 2 Dec, on SJ-8's pips: “I said to the left of max. Not small icons … a small extension of the bottom bar to the left with things he
   has gathered along the way, you know how characters have certain points they gather … he is already leveling up at the bottom, might as
   well add some extra on the left of him.” So: the device's bottom bar continues past its left edge into a small panel of the same glass,
   a character sheet of named gauges, each with a number and a line saying how it is earned. What the tray counts (rents, orders,
   machines) is not counted again. Max: three kinds of power the route shows (Shelter, Backing, Credit), his faces seen (Charm) and what the
   reader looked into (Curiosity). Seigniora: her insights as three gauges, and Curiosity. The coffee is the bar's end-cap, lit after the
   first finished step. A point is earned only where it is seen (as the titles, SJ-8 T3), and kept in the browser. Names and lines: drafts.
   Where the window has no room beside the device (a phone, a small laptop window) the sheet folds into a gauge chip in the status line,
   which opens it. ---------- */
const SHEET = (() => {
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no storage */ } };
  const PTS = new Set(load('sj-sheet', '[]')), CUR = new Set(load('sj-curio', '[]'));
  const DEF = {
    m: [{ id: 'shelter', n: 'Shelter', how: 'Profit booked where the tax is light. A point at Dublin, the $1.04tn shifted, the 15% rate, London, the Caymans and Luxembourg.', ks: ['7.msft', '7b.shift', '8.cay', '9.city', '39.cay', '40.lux'] },
      { id: 'backing', n: 'Backing', how: 'The state at his back. A point at NATO’s gates, the American guarantee, Washington’s call, the deal, the signature in The Hague and the state institutions.', ks: ['I1.nato', 'I2.us', '6b.wash', '25.deal', '26.sign', '52.state'] },
      { id: 'credit', n: 'Credit', how: 'The world’s savings, lent to him. A point at the surpluses lent abroad, Wall Street, the $1.32tn bought, the central banks, the Treasury’s toolkit and the stablecoins.', ks: ['36b.arrows', 'I12.ny', '37.buy', '38.cb', '41.kit', '42.tok'] },
      { id: 'charm', n: 'Charm', how: 'His faces you have seen: a point for each of his eight moods.', moods: 8 },
      { id: 'curio', n: 'Curiosity', how: 'What you looked into: a point for each case file opened and each word looked up.', curio: 10 }] };
  const defs = () => DEF.m;
  const val = d => d.ks ? [d.ks.filter(k => PTS.has('m:' + k)).length, d.ks.length] : d.moods ? [RWD.PIPS.filter(q => q.startsWith('m:')).length, d.moods] : [CUR.size, d.curio];
  const el = document.createElement('section'); el.id = 'sheet'; el.setAttribute('aria-label', 'Gathered on the way'); box.after(el);   /* SJ-9, after both readers: after the device, so it covers the device's left bezel along the join: one rim round the two */
  const row = (d, i) => `<li data-g="${d.id}" tabindex="0" data-tip="${esc(d.how)}" aria-label="${esc(d.n)}"><b>${esc(d.n)}</b><em class="px"><span>0</span><small>/${d.ks ? d.ks.length : d.moods || d.curio}</small></em><i class="gs" aria-hidden="true"></i></li>`;
  /* SJ-11 (F6 a; Elias, 3 Dec: “coffee for the desk” is funny “but it doesn't make it clear that it is a donation … the button could simply
     say ‘support this map’ and have a more apparent colour”): the end-cap is now “Support this map”, in the instruments' amber from the start,
     and it has the guide say the plea (49g-plea.js) rather than leaving the page */
  const cap = pop => `<button type="button" class="cap supnow"${pop ? '' : ' id="sh-cof"'} data-sup="sheet"><b>Donate to Elias</b></button>`;
  const html = pop => `<h6><span>Gathered</span><em><b class="px" data-t>0</b> pts</em></h6><ul>${defs().map(row).join('')}</ul>${cap(pop)}`;
  let built = '', sig = '', fold = false, WG = 0, lastShH = -1;
  const was = {};
  const paint = root => { let tot = 0; const out = [];
    root.querySelectorAll('li[data-g]').forEach(li => { const d = defs().find(x => x.id === li.dataset.g); if (!d) return; const [n, m] = val(d); tot += n; out.push(n);
      const g = li.querySelector('.gs'); segs(g, m); segSet(g, n / m);
      /* SJ-9 (reader 2, G7): a point gained lights its segment once, in the one glow */ if (root === el) { const k = d.id; if (was[k] != null && n > was[k] && g.children[n - 1]) flash(g.children[n - 1], 'gain'); was[k] = n; } const sp = li.querySelector('em span'); if (sp.textContent !== String(n)) sp.textContent = String(n); li.classList.toggle('lit', n > 0); li.setAttribute('aria-label', `${d.n}: ${n} of ${m}. ${d.how}`); });
    const t = root.querySelector('[data-t]'); if (t) t.textContent = String(tot); const c = root.querySelector('#sh-cof, .cap'); if (c) { const lit = RWD.PIPS.includes('coffee'); c.classList.toggle('lit', lit); c.title = 'Support this map: a word from the guide on what it cost, with Substack, Buy me a coffee and Share'; }
    return { tot, out }; };
  /* the chip that stands for the sheet where it is folded: five small bars (each gauge's fill) and the total */
  /* SJ-9 (reader 2, G17): five short horizontal bars, a small copy of the sheet (vertical bars read as a signal meter) */
  const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ro q'; chip.id = 'ro-sheet'; chip.setAttribute('aria-expanded', 'false'); chip.setAttribute('aria-controls', 'pop'); chip.innerHTML = '<span class="mini" aria-hidden="true"></span><em class="px">0</em>';
  $('chips').appendChild(chip); POPB.push('ro-sheet'); chip.addEventListener('click', e => { e.stopPropagation(); openPop('sheet'); });
  const chipPaint = () => { const ds = defs(), mini = chip.querySelector('.mini'); if (mini.children.length !== ds.length) mini.innerHTML = '<i></i>'.repeat(ds.length); let tot = 0;
    ds.forEach((d, i) => { const [n, m] = val(d); tot += n; mini.children[i].style.setProperty('--f', clamp(n / m).toFixed(2)); }); chip.querySelector('em').textContent = String(tot); chip.title = `Gathered on the way: ${tot} points. Open the sheet`; chip.setAttribute('aria-label', chip.title); };
  /* earned only where seen: the story stands in the scene that holds the point and has reached its word */
  const earn = () => { if (!started || FORCE != null) return; const u = UL[U]; if (!u) return; let nw = 0;
    for (const d of DEF.m) if (d.ks) for (const k of d.ks) { if (PTS.has('m:' + k) || keyUnit(k) !== u.u) continue; let K; try { K = KA(k); } catch (e) { continue; } if (KP >= K) { PTS.add('m:' + k); nw++; } }
    if (nw) save('sj-sheet', [...PTS]); };
  const curio = () => { if (!started) return; let nw = 0; const add = k => { if (!CUR.has(k)) { CUR.add(k); nw++; } };
    CASES.forEach(id => add('case:' + id)); if (tipFor && tipFor.dataset && tipFor.dataset.d) add('term:' + tipFor.dataset.d); if (NOTE_NET.classList.contains('open')) add('net');
    if (nw) save('sj-curio', [...CUR]); };
  return {
    html,
    /* where the sheet stands: beside the device when the window has room (the device and the sheet centred as one, the device narrowed by
       at most 14%), folded into the chip otherwise. Called from layoutBox(), never while drawing */
    /* the sheet's top meets the Arrived stamp's top (both readers): measured with the device, never while drawing */
    align() { if (fold) return; const st = $('stamp').getBoundingClientRect(), bb = box.getBoundingClientRect(); const sh = st.height ? Math.round(bb.bottom - st.top + 1) : 0; if (sh && sh !== lastShH) { lastShH = sh; document.body.style.setProperty('--sheet-h', sh + 'px'); } },
    place() { const B = document.body.style; B.setProperty('--wing', '0px'); if (PH) { fold = true; WG = 0; document.body.classList.add('sheetfold'); return 0; }
      const nat = box.offsetWidth, wg = nat >= 1100 ? 156 : 142, avail = W - 44 - wg; fold = true;   /* QW-2: always folded, opened from its key in the status line (console.css) */ WG = fold ? 0 : wg; document.body.classList.toggle('sheetfold', fold);
      B.setProperty('--wing', WG + 'px'); return WG; },
    wing: () => WG,
    tick() { const v = 'm'; if (v !== built) { built = v; el.innerHTML = html(false); sig = ''; } earn(); curio();
      const s = [...defs().map(d => val(d).join('/')), RWD.PIPS.includes('coffee') ? 1 : 0].join(','); if (s === sig) return; sig = s; paint(el); chipPaint(); if (popOpen === 'sheet') fillPop(); },
    paintPop: root => paint(root),
    stat: () => ({ pts: [...PTS], curio: [...CUR], fold, wing: WG, gauges: defs().map(d => [d.id, ...val(d)]) }),
    reset() { PTS.clear(); CUR.clear(); ['sj-sheet', 'sj-curio'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* none */ } }); sig = ''; },
  };
})();
window.__sheet = () => SHEET.stat(); window.__sheetReset = () => SHEET.reset();
/* ===== 49c-levelup.js ===== */
/* ---------- SJ-9 (P3) · A TITLE, EARNED LIKE A LEVEL. Elias, 2 Dec: “I also don't like the ! the way you did it … I was thinking also to have
   the title unlock be more interesting.” The “!” is gone. Something new is now a lit segment on the titles control (one segment per title;
   the newest glows until the list is opened). A new title is one short level-up moment, as games do it, about 1.2 s, once, one easing, one
   glow (gold, the colour of what is earned), nothing else moves:
     0 ms    the ladder's bar fills to its end, segment by segment;
     300 ms  a short flash along the ladder, and a ring of light leaves Max's portrait;
     420 ms  the new title stamps into the bar's title plate, and the level number ticks up;
     600 ms  its segment lights on the titles control;
     1200 ms the ladder shows the way to the next title.
   Reduced motion: the title changes and the segment lights; nothing moves. The toast is not shown for a title (the moment is the
   announcement); the log keeps it. Seigniora's insights keep their quiet toast (the Analyst view is not a game). ---------- */
const TMETER = (() => {
  const m = document.createElement('i'); m.id = 'tmeter'; m.className = 'tm'; m.setAttribute('aria-hidden', 'true'); $('more').insertBefore(m, $('more-n'));
  let newest = (() => { try { return +(localStorage.getItem('sj-newest') || -1); } catch (e) { return -1; } })(), prev = null, pend = -1, pendT = 0, holdT = 0;
  return {
    paint(fresh) { const L = LV(), g = L.map(l => got(l[1])); segs(m, L.length);
      if (prev && prev.length === g.length) g.forEach((v, i) => { if (v && !prev[i]) { newest = i; if (!ST.rm && !INSTANT && started) { pend = i; clearTimeout(pendT); pendT = setTimeout(() => TMETER.reveal(), 1600 + Math.max(0, holdT - performance.now())); } } }); prev = g; try { localStorage.setItem('sj-newest', String(newest)); } catch (e) { /* none */ }
      /* SJ-9, after reader 2 (G16): a segment just earned stays dark, and the count unchanged, until the level-up's fourth beat lights it */
      [...m.children].forEach((c, i) => { const cls = g[i] ? (i === pend ? 'pending' : fresh && i === newest ? 'on new' : 'on') : ''; if (c.className !== cls) c.className = cls; });
      const shown = g.filter((v, i) => v && i !== pend).length; $('more-n').textContent = `${shown}/${L.length} titles`; if (typeof railFit === 'function') requestAnimationFrame(railFit);
      $('more').classList.toggle('fresh', !!fresh);
      $('more').setAttribute('aria-label', `Max Moat’s titles: ${g.filter(Boolean).length} of ${L.length} earned${fresh ? ', a new one' : ''}. Open the list`); },
    /* SJ-15: a level-up that waits for a landing keeps the segment dark as long, so the count still ticks with the stamp */
    hold(ms) { holdT = performance.now() + ms; if (pend >= 0) { clearTimeout(pendT); pendT = setTimeout(() => TMETER.reveal(), 1600 + ms); } },
    /* the level-up's fourth beat: the newest segment lights */
    reveal() { clearTimeout(pendT); const i = pend; pend = -1; RWD.repaint(); const c = m.children[i]; if (c) flash(c, 'lit'); if (i >= 0) flash($('more-n'), 'tick'); },
  };
})();
const LEVELUP = (() => {
  const ring = document.createElement('i'); ring.id = 'lvring'; ring.setAttribute('aria-hidden', 'true'); $('dleft').appendChild(ring);
  let T = null, n = 0; const K = Math.max(1, qn('lvk', 1));   /* ?lvk=8 plays the moment eight times slower (for stills only) */
  if (K !== 1) document.body.style.setProperty('--lvk', K);
  return {
    get on() { return !!T; },
    /* the title plate and the level are set here, at the stamp, while the moment plays; hudSync sets them otherwise */
    play(set) { const B = box, lad = $('ladder'), tt = $('lad-t'), lv = $('lv');
      if (ST.rm) { n++; set(); return false; }
      if (T) { T.forEach(clearTimeout); B.classList.remove('lvl', 'lvl2'); }
      /* SJ-15: never in the same moment as a camera flight: a title earned in the air waits for the landing, then plays */
      if (tw && tw.dur > 500 && (tw.k || 0) < .98) { const w = tw.dur * (1 - (tw.k || 0)) + 140; TMETER.hold(w); T = [setTimeout(() => { T = null; LEVELUP.play(set); }, w)]; return true; }
      n++;
      { const pn = $('pane'); ring.style.left = pn.offsetLeft + 'px'; ring.style.top = pn.offsetTop + 'px'; ring.style.width = pn.offsetWidth + 'px'; ring.style.height = pn.offsetHeight + 'px'; }   /* read once, at the moment */
      segSet($('lad-bar'), 1); B.classList.add('lvl');
      /* SJ-9, after the readers: the bar holds full for a beat (anticipation) before the payoff; the payoff is in one place, the plate:
         the flash, the new title pressed into it and the level number ticking; the ring off the portrait stays, stronger, as its echo */
      /* SJ-15: one tight sequence. 380 ms: the flash, the ring, the stamp and the level number together, with the seal's thud; 600 ms (it was
         680): the segment lights and the count ticks, 220 ms after the stamp, inside the stagger of 180 to 250 ms */
      T = [setTimeout(() => { B.classList.add('lvl2'); flash(lad, 'lvflash'); flash(ring, 'go'); set(); flash(tt, 'stamp'); flash(lv, 'stamp'); SFX.play('seal'); }, 380 * K),
        setTimeout(() => { TMETER.reveal(); }, 600 * K),
        setTimeout(() => { B.classList.remove('lvl', 'lvl2'); T = null; hud.fr = ''; }, 1200 * K)];
      return true; },
    stat: () => ({ n, on: !!T }),
  };
})();
window.__levelup = () => LEVELUP.stat();
/* ===== 49d-gag.js ===== */
/* SJ-9 · the suspension joke, second version (Elias, 2 Dec: the first “didn't look that good and it was too short”).
   At “…his email went dark” (6b) the story pauses and the whole screen switches off like an old tube: the picture closes to a
   bright line, the line to a dot. Then a full-screen notice, “Error 451 · Unavailable for legal reasons”, holds for about four
   seconds while it tries to reconnect; then the screen switches back on and Max says “Just kidding.” beside his face, and the
   story goes on by itself. Story view only (Analyst keeps the small device flicker), once a page load (Bench settings can play it
   again or start everything over). Any key or click during the notice skips to the switch-on. Reduced motion: no tube, no glitch;
   the notice simply appears and goes. Nothing flashes bright: the line is the brightest thing, for a quarter of a second.
   Every word here is a draft. The eagle's head is Elias's own mark (2 Dec: it replaces the ban sign); the small note at the bottom left says it is satire. */
const GAG = (() => {
  const ov = document.createElement('div'); ov.id = 'blackout'; ov.setAttribute('aria-live', 'assertive'); ov.hidden = true;
  ov.innerHTML = `<i class="lid t"></i><i class="lid b"></i><i class="beam"></i>
    <section class="gn" aria-label="Notice">
      <p class="code"><b>Error 451</b> · Unavailable for legal reasons</p>
      <span class="seal" aria-hidden="true"><img src="img/eagle-head.jpg" alt=""></span>
      <h2>This website’s service has been suspended</h2>
      <p class="why">Your provider has switched this site off under a US sanctions order. Payments, email and your account are frozen until further notice.</p>
      <p class="ref">Ref. US executive order of 6 February 2025</p>
      <p class="tty"><span class="st">Reconnecting</span><span class="dots"></span><i class="cur"></i></p>
      <p class="sat">* Political satire: fiction, not to be mistaken for fact.</p>
    </section>`;
  document.body.appendChild(ov);
  const kid = document.createElement('div'); kid.id = 'kidding'; kid.hidden = true; kid.setAttribute('role', 'status');
  kid.innerHTML = `<img src="img/max-2-face.jpg" alt=""><div><b>Just kidding.</b><span>I’m only playing with you.</span><small>For now.</small></div>`;
  document.body.appendChild(kid);
  const st = ov.querySelector('.st'), dots = ov.querySelector('.dots');
  let T = [], done = false, armed = false, on = false, wasPaused = false, phase = '';
  const at = (ms, f) => T.push(setTimeout(f, ms));
  const clear = () => { T.forEach(clearTimeout); T = []; };
  const stage = s => { phase = s; ov.className = s ? s.split(' ').map(x => 'g-' + x).join(' ') : ''; };   /* prefixed: a bare “note” class is styled elsewhere on the page */
  const block = e => { if (!on) return; e.preventDefault(); e.stopPropagation(); if (phase.startsWith('note')) wake(); };
  function wake() { clear(); const rm = ST.rm;
    st.textContent = 'Connection restored'; dots.textContent = '';
    if (rm) { ov.hidden = true; after(0); return; }
    stage('wake'); at(700, () => { ov.hidden = true; stage(''); }); after(620); }
  function after(d) {
    at(d, () => { on = false; document.removeEventListener('keydown', block, true); SFX.hush(false); SFX.play('up'); kid.hidden = false; requestAnimationFrame(() => kid.classList.add('on')); });
    at(d + 1400, () => { if (!wasPaused) setPaused(false); });   /* the story moves again while he is still smiling */
    at(d + 4200, () => { kid.classList.remove('on'); at(400, () => { kid.hidden = true; }); }); }
  function play() { if (on) return; done = true; armed = false; on = true; clear(); const rm = ST.rm;
    wasPaused = PAUSED; document.addEventListener('keydown', block, true);
    /* the screen starts to close while “dark” is still being typed; the story holds a moment later, when the word is whole (Elias, 2 Dec) */
    if (rm) setPaused(true); else at(320, () => setPaused(true));
    st.textContent = 'Reconnecting'; dots.textContent = ''; kid.hidden = true; kid.classList.remove('on'); ov.hidden = false;
    let n = 0; const tick = () => { dots.textContent = '.'.repeat(n++ % 4); };
    if (rm) { stage('note still'); for (let i = 0; i < 8; i++) at(i * 500, tick); at(4200, wake); return; }
    stage('off');                                    /* 0 to 0.8 s: the picture closes to a line, the line to a dot */
    SFX.play('down'); SFX.hush(true);                 /* SJ-15: the power-down, then real silence while the screen is dark */
    at(1200, () => stage('note'));                    /* SJ-15: the dark is held 0.3 s longer (it was 900 ms) before the notice arrives */
    for (let i = 0; i < 9; i++) at(1600 + i * 450, tick);
    at(5600, wake); }
  ov.addEventListener('pointerdown', block);
  return { play, get done() { return done; }, get on() { return on; }, get armed() { return armed; }, again() { armed = true; }, stat: () => ({ on, done, armed, phase, kid: !kid.hidden }) };
})();
window.__gag = () => GAG.stat();
/* ===== 49e-screen.js ===== */
/* SJ-9 (Elias, 2 Dec): a full-screen key in the top bar (and F), and Begin on the start screen asks for full screen by itself.
   The browser allows it only from a press, so it is asked in the press; a refusal (a frame that forbids it, a phone that has no
   full screen for pages) is caught and nothing else changes. */
const FS = (() => {
  const d = document, el = d.documentElement, b = $('fs');
  const can = () => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
  const is = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const enter = () => { if (is() || !can()) return; try { const r = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen && el.webkitRequestFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* refused */ } };
  const exit = () => { if (!is()) return; try { const r = d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen && d.webkitExitFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* refused */ } };
  const sync = () => { const on = is(); d.body.classList.toggle('fullscreen', on); if (b) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); b.title = on ? 'Leave full screen (F or Esc)' : can() ? 'Full screen (F)' : 'Full screen is not allowed in this window'; } };
  if (b) { b.addEventListener('click', e => { e.stopPropagation(); is() ? exit() : enter(); b.blur(); }); b.classList.toggle('na', !can()); }
  d.addEventListener('fullscreenchange', sync); d.addEventListener('webkitfullscreenchange', sync); sync();
  addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); is() ? exit() : enter(); } });
  return { enter, exit, is, can };
})();
window.__fs = () => ({ can: FS.can(), on: FS.is() });
/* ===== 49f-speed.js ===== */
/* ---------- SJ-10 · the speed control (Elias, 2 Dec: “not just … speed up but also slow down (0,75 x or 0,5x)”, and the voice-over
   adjustable in speed). One control for the story's whole pace, whether auto is on or not: the letters, the pauses auto waits, the flights
   (never below 0.75 of their length, never above 1.15), and the voice's playback rate when recorded voices exist (pitch kept). Six fixed
   steps, as players and podcast apps offer them (0.5× to 2×): a press opens a small menu above the key with the six steps and the current
   one lit; Shift+< and Shift+> step down and up from anywhere (as on YouTube). The choice is kept in the browser (sj-speed). ---------- */
const SPM = (() => { const m = document.createElement('div'); m.id = 'spm'; m.hidden = true; m.setAttribute('role', 'radiogroup'); m.setAttribute('aria-label', 'Speed');
  m.innerHTML = `<b class="spm-h">Speed</b><span class="spm-r">${SPEEDS.map(v => `<button type="button" role="radio" data-v="${v}" aria-checked="false">${v}×</button>`).join('')}</span><small class="spm-n">Letters, pauses, flights and voice</small>`;
  document.body.appendChild(m);
  const place = () => { const r = $('speed').getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight; m.style.left = Math.round(clamp(r.right - w, 8, innerWidth - w - 8)) + 'px'; m.style.top = Math.round(r.top - h - 8 >= 8 ? r.top - h - 8 : r.bottom + 8) + 'px'; };
  const sync = () => m.querySelectorAll('button').forEach(b => { const on = +b.dataset.v === ST.speed; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  const open = o => { m.hidden = !o; $('speed').setAttribute('aria-expanded', String(o)); if (o) { sync(); place(); const c = m.querySelector('[aria-checked="true"]'); if (c) c.focus({ preventScroll: true }); } };
  $('speed').setAttribute('aria-haspopup', 'true'); $('speed').setAttribute('aria-expanded', 'false');
  $('speed').addEventListener('click', e => { e.stopPropagation(); open(m.hidden); });
  m.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button[data-v]'); if (!b) return; setSpeed(+b.dataset.v); sync(); open(false); $('speed').focus({ preventScroll: true }); });
  m.addEventListener('keydown', e => { const bs = [...m.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); bs[Math.min(bs.length - 1, i + 1)].focus(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); bs[Math.max(0, i - 1)].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); open(false); $('speed').focus({ preventScroll: true }); } });
  document.addEventListener('click', e => { if (!m.hidden && !m.contains(e.target)) open(false); });
  addEventListener('resize', () => { if (!m.hidden) place(); });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const t = e.target; if (t && t.matches && t.matches('input, textarea, select')) return;
    if (e.key === '<' || e.key === '>') { const i = SPEEDS.indexOf(ST.speed), j = clamp(i + (e.key === '>' ? 1 : -1), 0, SPEEDS.length - 1); if (j !== i) setSpeed(SPEEDS[j]); sync(); e.preventDefault(); } });
  return { open, sync, on: () => !m.hidden };
})();
/* ===== 49g-plea.js ===== */
/* ---------- SJ-11 (F6) · THE PLEA, SPOKEN BY THE GUIDE. Elias, 3 Dec: “instead of the obvious plea for donations appearing, I think it could be
   made to be in text. It could be them saying: ‘Explaining these things takes effort, the author of this map spent over ... hours worth ...
   euros to make this map, notwithstanding the years of study. I could really use some currency to buy a coffee or a pizza. …’ – and then the
   buttons appear in a sleek window within the speaking box with a button to my substack, a button to buymeacoffee and a button to share
   which then directs to the android function to share if they are on phone, and gives options for social media platforms on desktoop.”
   SJ-10b's card at the score is gone. The guide says the plea in the speaking box, in pages if it is longer than the box, at the score once
   per browser (sj-plea, as before) and whenever the reader presses “Support this map”. On its last page a window opens inside the speaking
   box: Substack, Buy me a coffee (the Circuit's own buttons, F4) and Share. Never a pop-up, never in the way: Next, any key, a click on the
   line or Back carries on (from the score the story goes on; from the button the scene comes back whole). Reduced motion: it stands whole.
   The voice: the guide speaks and Elias is “the author” (his draft mixed “the author” and “I”). All copy is a draft. ---------- */
const PLEA_TEXT = () => { const c = COUNTS;
  return `A word about Elias Rutten, the man who built this map. Explaining all this takes effort: about ${c.hours} hours in the last ${c.days} days, ${c.work} of work at the Dutch minimum wage plus ${c.ai} in AI tools, and that’s before his years of study. Unlike me, he works for free. He could really use some currency for a coffee or a pizza. If you think this work matters, buy him one, or become a paid subscriber on Substack: the money keeps the map updated and pays for the articles he writes from it. Can’t spare it? Share it with someone who’d enjoy it. That one’s free.`; };
const SHARE_URL = 'https://eliasrutten.com/imperial-stack/', SHARE_TEXT = 'The Imperial Stack: how the dollar system works, told as a story. An interactive map by Elias Rutten.';
const SHARE_TO = [   /* plain share addresses, no script and no tracking parameters from any of them */
  ['X', u => `https://x.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(u)}`],
  ['LinkedIn', u => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}`],
  ['Substack Notes', () => 'https://substack.com/notes'],
  ['Bluesky', u => `https://bsky.app/intent/compose?text=${encodeURIComponent(SHARE_TEXT + ' ' + u)}`],
  ['Reddit', u => `https://www.reddit.com/submit?url=${encodeURIComponent(u)}&title=${encodeURIComponent(SHARE_TEXT)}`],
  ['WhatsApp', u => `https://wa.me/?text=${encodeURIComponent(SHARE_TEXT + ' ' + u)}`],
  ['Facebook', u => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`],
  ['Email', u => `mailto:?subject=${encodeURIComponent('The Imperial Stack')}&body=${encodeURIComponent(SHARE_TEXT + '\n\n' + u)}`]];
const SHAREIC = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v6.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V12"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>';
const PLEA = (() => {
  let seen = (() => { try { return localStorage.getItem('sj-plea') === '1'; } catch (e) { return false; } })(), on = false, from = '', pages = [], pg = 0, typed = false, t0 = 0, shown = 0;
  const win = document.createElement('div'); win.id = 'pwin'; win.setAttribute('role', 'group'); win.setAttribute('aria-label', 'Donate to Elias Rutten'); win.hidden = true;
  win.innerHTML = `<p class="pw-h">Donate to Elias Rutten</p><a class="cta6b cta6-th pw-sub" data-pl="sub" href="${SUBX}" target="_blank" rel="noopener">${SSL}<span class="lg">Subscribe on Substack</span><span class="sm">Subscribe</span></a>`
    + `<a class="cta6b cta-cup pw-bmc" data-pl="bmc" href="${BMC}" target="_blank" rel="noopener"><span class="cup" aria-hidden="true">♥&#xFE0E;</span><span class="lg">Donate to Elias</span><span class="sm">Donate</span></a>`
    + `<button type="button" class="cta6b pw-share" data-pl="share" aria-expanded="false" aria-controls="pshare">${SHAREIC}<span>Share</span></button>`
    + `<div id="pshare" role="menu" aria-label="Share the map" hidden>${SHARE_TO.map(([n, f]) => `<a role="menuitem" href="${esc(f(SHARE_URL))}" target="_blank" rel="noopener noreferrer" data-sh="${n}">${esc(n)}</a>`).join('')}<button type="button" role="menuitem" data-sh="copy">Copy link</button>${navigator.share ? '<button type="button" role="menuitem" data-sh="more">More…</button>' : ''}</div>`;
  $('says').appendChild(win);
  const isPhone = () => PH || (matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 700);
  /* the pages (SJ-12: by height, as the story's, at a sentence's end): the last page short enough to leave the window its room. lastRoom */
  let lastRoom = 0;
  const paginate = () => { const t = PLEA_TEXT(), u = { text: t, lines: [{ s: 0, e: t.length }], silent: false };
    win.hidden = false; const wh = win.offsetHeight; win.hidden = !(on && typed && pg === pages.length - 1); lastRoom = Math.max(ROOM.lead * 2, ROOM.h - wh - 10);
    if (!ROOM.rows) return [{ s: 0, e: t.length, text: t }];
    /* the last page is built from the end: as many whole sentences as fit the room the window leaves; the rest in pages before it */
    const br = LINE.breaks(t), cuts = [0, ...br.map(j => j + 1)];
    let c = -1; for (let k = cuts.length - 1; k >= 0; k--) { if (pageH(t.slice(cuts[k])) <= lastRoom) c = k; else break; }
    if (c > 0) { const head = t.slice(0, cuts[c] - 1), ps = mkPages({ text: head, lines: [{ s: 0, e: head.length }], silent: false }); ps.push({ s: cuts[c], e: t.length, text: t.slice(cuts[c]) }); return ps; }
    if (c === 0) return [{ s: 0, e: t.length, text: t }];
    const ps = mkPages(u), last = ps[ps.length - 1];   /* one sentence longer than the room: split it at words */
    if (pageH(last.text) > lastRoom) { const sub = mkPages({ text: last.text, lines: [{ s: 0, e: last.text.length }], silent: false }, lastRoom); ps.pop(); sub.forEach(q => ps.push({ s: last.s + q.s, e: last.s + q.e, text: q.text })); }
    return ps; };
  const show = whole => { const p = pages[pg]; typed = false; $('lines').style.minHeight = ''; win.hidden = true; shareMenu(false); hold = null; nextB.classList.remove('holding');
    shownKey = 'plea:' + pg + ':' + (++shown); LINE.show(p.text, { id: shownKey, whole: whole || !typedNow(), flare: ST.tin === 'glow', fade: !typedNow() && !ST.rm && !whole, cps: CPS(), breath: ST.pace === 'brisk' ? 0 : 1, parts: [[0, p.text.length]], dfn: [], sb: true, fig: LINE.figs(p.text) }); centreLine(pg === pages.length - 1 ? lastRoom : ROOM.h, pages.length === 1);
    if (PAUSED) LINE.pause(); setPager(pages.length, pg); barKey = '';
    if (whole || !typedNow()) done(true); };
  const done = pressed => { if (typed) return; typed = true; LINE.cool(-1); barKey = ''; const last = pg === pages.length - 1, p = pages[pg], read = p.text.length / RCPS() * 1000;
    if (last) { win.hidden = false; if (!ST.rm) flash(win, 'pwin'); requestAnimationFrame(measureBox); }
    if (!last && (!pressed || ST.auto)) setHold(holdAt(clamp(read, 800, 5200) + 500, p.text, pressed ? 0 : LINE.duration()), () => next(), 'plea');
    else if (last && ST.auto) setHold(holdAt(clamp(read, 1300, 9000) + 2600, p.text, pressed ? 0 : LINE.duration()), () => next(), 'plea'); };
  const prevDone = LINE.onDone; LINE.onDone = id => { if (on && String(id).startsWith('plea:')) { if (id === shownKey) done(false); return; } prevDone(id); };
  /* the guide speaks it: from the score (once per browser) or from “Support this map” */
  function speak(src) { if (!started || on) return; if (detour) less(); closePops(); hideTip(); if (!pageDone) { hurry = true; LINE.finish(); } on = true; from = src; pg = 0; document.body.classList.add('pleaon');
    if (src === 'score') { seen = true; try { localStorage.setItem('sj-plea', '1'); } catch (e) { /* no storage */ } }
    pages = paginate(); swap(1, () => show(false)); }
  /* any press carries on: makes a page whole, turns the page, or ends the plea */
  function next() { if (!on) return; if (outing) return; if (!typed) { hurry = true; if (!LINE.finish()) done(true); return; } if (pg < pages.length - 1) { pg++; swap(1, () => show(false)); return; } end(true); }
  function back() { if (!on) return; if (pg > 0) { pg--; swap(-1, () => show(true)); return; } end(false); }
  function end(fwd) { if (!on) return; on = false; win.hidden = true; shareMenu(false); hold = null; nextB.classList.remove('holding'); document.body.classList.remove('pleaon'); setPager(0, 0); barKey = '';
    if (fwd && from === 'score' && U < UL.length - 1) { shownKey = ''; enterUnit(U + 1); } else { swap(-1, () => showPage(true)); } }
  /* a jump elsewhere (a moment, a step tab, the start) drops it without a word */
  function drop() { if (!on) return; on = false; win.hidden = true; shareMenu(false); document.body.classList.remove('pleaon'); }
  /* Share: the phone's own share sheet; on a desktop a small menu of plain links (and the system's sheet under “More…” where there is one) */
  function shareMenu(o) { const m = $('pshare'), b = win.querySelector('.pw-share'); if (!m) return; m.hidden = !o; b.setAttribute('aria-expanded', String(!!o)); }
  async function share() { ANA('plea-share');
        shareMenu($('pshare').hidden); }
  win.addEventListener('click', async e => { const b = e.target.closest('[data-pl], [data-sh]'); if (!b) return; e.stopPropagation();
    if (b.dataset.pl === 'share') { share(); return; } if (b.dataset.pl) { ANA('plea-' + b.dataset.pl); return; }
    const k = b.dataset.sh; if (k === 'Substack Notes') { e.preventDefault(); if (window.RD) window.RD.notes(SHARE_TEXT + ' ' + SHARE_URL, ok => { if (ok) b.textContent = 'Text copied: paste it'; }); return; } if (k === 'copy') { e.preventDefault(); try { await navigator.clipboard.writeText(SHARE_URL); b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Copy link'; }, 1800); } catch (x) { b.textContent = SHARE_URL; } return; }
    if (k === 'more') { try { await navigator.share({ title: 'The Imperial Stack', text: SHARE_TEXT, url: SHARE_URL }); } catch (x) { /* closed */ } shareMenu(false); return; }
    setTimeout(() => shareMenu(false), 60); });
  win.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('pshare').hidden) { e.stopPropagation(); shareMenu(false); win.querySelector('.pw-share').focus(); } });
  /* “Support this map”, wherever it stands (the sheet's end-cap, its folded copy, the titles list) */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.supnow'); if (!b) return; e.preventDefault(); e.stopPropagation(); speak('button'); }, true);
  addEventListener('resize', () => { if (!on) return; const was = pages.length; pages = paginate(); if (pages.length !== was) { pg = Math.min(pg, pages.length - 1); show(true); } });
  return {
    tick() { const u = UL[U], here = started && u && u.u === '31' && !detour && !on;
      if (here && !seen && pageDone && PG >= u.pages.length - 1 && !LINE.typing() && !popOpen) { if (!t0) t0 = performance.now(); if (performance.now() - t0 > (PH ? 1200 : 700)) { t0 = 0; ANA('score'); speak('score'); } } else t0 = 0; },
    on: () => on, next, back, end, drop, speak, reset() { seen = false; try { localStorage.removeItem('sj-plea'); } catch (e) { /* none */ } },
    stat: () => ({ on, from, pages: pages.length, pg, typed, win: !win.hidden, seen, text: pages.map(p => p.text) }),
  };
})();
/* ===== 50-net.js ===== */
/* ---------- the overlay: the trail, the head, the net, the column, the corners ---------- */
/* the net over Europe (a drawing; its note says so). Polished: every spoke regular, every ring sagging a little between two spokes
   the way a thread hangs, ring weights by value, a dark casing under each line so it stands clear of the city lights, knots where
   the outer ring meets a spoke, and one leader with one bend to each firm. On the east side on a desk, on the west side on a phone. */
const NET = (() => { const c = [47.6, 9.5], N = 12, RL = 14.2, RG = 24.5, TAU = Math.PI * 2, rr = i => 1 - i * .158, SAG = .045;
  const pt = (r, a) => [c[0] + r * RL * Math.cos(a), c[1] + r * RG * Math.sin(a)];
  const rings = [], spokes = [], anchors = [], anchorsW = [], knots = [];
  for (let i = 0; i < 6; i++) { const pts = [], r = rr(i); for (let k = 0; k < N; k++) for (let m = 0; m < 8; m++) { const u = m / 8, a = (k + u) / N * TAU; pts.push(pt(r * (1 - SAG * 4 * u * (1 - u)), a)); } pts.push(pts[0]); rings.push(pts);
    anchors.push(pt(r, 2 / N * TAU)); anchorsW.push(pt(r, (N - 2) / N * TAU)); }   /* every leader starts on one spoke, outermost ring first: no two leaders cross (Purchase 1997) */
  for (let k = 0; k < N; k++) { const pts = [], a = k / N * TAU; for (let m = 0; m <= 10; m++) pts.push(pt(lerp(1.05, rr(5), m / 10), a)); spokes.push(pts); knots.push(pt(1, a)); }
  return { rings, spokes, anchors, anchorsW, knots, c }; })();
const FIRMROWS = (() => { const f = J.rent.firms, rest = f.slice(5).reduce((a, x) => a + x.eur, 0); return [...f.slice(0, 5).map(x => [x.n.replace(/ \(.*/, ''), x.eur]), [`${f.length - 5} more firms`, rest]].sort((a, b) => b[1] - a[1]); })();   /* by size, so a wider ring is always a larger sum */
const COLSEG = (() => { const top = FIRM5.slice(0, 5), rest = FIRM5.slice(5).reduce((a, x) => a + x.abroad, 0); let acc = 0; return [...top.map(x => [x.n.replace(/ \(.*/, ''), x.abroad]), [`${FIRM5.length - 5} more`, rest]].map(r => { const o = { n: r[0], v: r[1], a: acc / J.rent.tot, b: (acc + r[1]) / J.rent.tot }; acc += r[1]; return o; }); })();
const netTags = [], colTags = [];
const mixHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), ch = sh => Math.round(lerp((A >> sh) & 255, (B >> sh) & 255, t)); return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1); };
/* a ring's colour says which firm it is: the largest sum the lightest, the smallest the deepest, all inside the rents' own pink, so the step keeps its colour.
   Lightness carries the order (it survives colour-blind eyes); thickness and the leader say the same thing twice more */
const ringCol = i => { const t = i / Math.max(1, FIRMROWS.length - 1), light = mixHex(COL.rentT, '#ffffff', .5), deep = mixHex(COL.rent, '#b04fc0', .62); return t < .45 ? mixHex(light, COL.rent, t / .45) : mixHex(COL.rent, deep, (t - .45) / .55); };
const ringW = i => 1.1 + 2 * Math.sqrt(FIRMROWS[i][1] / FIRMROWS[0][1]);
let netHot = -1;
const NET_HEAD = (() => { const d = document.createElement('div'); d.className = 'tag nethead'; d.innerHTML = `<span class="p"><b>One ring, one firm</b><small>what Europe pays each of them in a year</small></span>`; tagsEl.appendChild(d); return d; })();
function buildSideTags() {
  [...netTags, ...colTags].forEach(t => t.remove()); netTags.length = 0; colTags.length = 0; const nw = ST.lab === 'new';
  const mk = (name, val, arr) => { const e = document.createElement('div'); e.className = 'tag us' + (nw ? ' firms' : '') + (arr === netTags ? ' num' : ''); e.style.setProperty('--c', COL.rent); e.style.setProperty('--ct', COL.rentT); const tk = TICK[name.split(' ')[0]];
    const rc = arr === netTags ? ringCol(arr.length) : COL.rentT, rct = arr === netTags ? mixHex(rc, '#ffffff', .3) : COL.rentT, sw = arr === netTags ? `<i class="rsw" style="--rc:${rc};--rw:${(ringW(arr.length) + .6).toFixed(1)}px" aria-hidden="true"></i>` : '';
    if (arr === netTags) { const i = arr.length; e.style.setProperty('--rc', rc); e.addEventListener('mouseenter', () => { netHot = i; dirty = true; }); e.addEventListener('mouseleave', () => { if (netHot === i) { netHot = -1; dirty = true; } }); }
    e.innerHTML = nw ? `<span class="p">${arr === netTags ? `<i class="k cbn" style="--ct:${COL.rentT}">${arr.length + 1}</i>` : ''}${sw}${tk ? ftag('US', name, tk, bn(val), '', rct) : `<span class="ftag" style="--ct:${rct}"><span class="fl mo" aria-hidden="true"><i></i><i></i><i></i></span><b>${esc(name)}</b><strong>${bn(val)}</strong></span>`}</span>` : `<span class="p">${esc(name)} <b>${bn(val)}</b></span>`; tagsEl.appendChild(e); arr.push(e); };
  FIRMROWS.forEach(r => mk(r[0], r[1], netTags)); COLSEG.forEach(s => mk(s.n, s.v, colTags));
}
function poly(pts, alt, p = 1) { const n = Math.max(2, Math.round(pts.length * p)); let pen = false; g2.beginPath();
  for (let i = 0; i < n; i++) { const q = P(pts[i], alt); if (q.hid || !q.ok) { pen = false; continue; } if (pen) g2.lineTo(q.x, q.y); else { g2.moveTo(q.x, q.y); pen = true; } } g2.stroke(); }
function curve(fn, t0, t1, n = 70) { let pen = false; g2.beginPath(); for (let i = 0; i <= n; i++) { const q = proj(fn(lerp(t0, t1, i / n))); if (q.hid || !q.ok) { pen = false; continue; } if (pen) g2.lineTo(q.x, q.y); else { g2.moveTo(q.x, q.y); pen = true; } } g2.stroke(); }
function place(el, x, y, on) { x = PERF.snap(x); y = PERF.snap(y); if (el.__x !== x || el.__y !== y) { el.__x = x; el.__y = y; el.style.transform = `translate(${x}px,${y}px)`; } if (el.__on !== !!on) { el.__on = !!on; el.classList.toggle('on', !!on); } }
function jet(q, ang, c) { g2.save(); g2.translate(q.x, q.y); g2.rotate(ang); g2.scale(1.5, 1.5);
  const sh = () => { g2.beginPath(); g2.moveTo(12, 0); g2.bezierCurveTo(10.5, -1.3, 7, -1.5, 3.5, -1.5); g2.lineTo(-3.5, -9.5); g2.lineTo(-6, -9.5); g2.lineTo(-2.8, -1.5); g2.lineTo(-8.6, -1.1); g2.lineTo(-10.6, -4.2); g2.lineTo(-12, -4.2); g2.lineTo(-11, 0);
    g2.lineTo(-12, 4.2); g2.lineTo(-10.6, 4.2); g2.lineTo(-8.6, 1.1); g2.lineTo(-2.8, 1.5); g2.lineTo(-6, 9.5); g2.lineTo(-3.5, 9.5); g2.lineTo(3.5, 1.5); g2.bezierCurveTo(7, 1.5, 10.5, 1.3, 12, 0); g2.closePath(); };
  g2.lineJoin = 'round'; g2.strokeStyle = 'rgba(4,7,12,.8)'; g2.lineWidth = 2.6; sh(); g2.stroke(); g2.fillStyle = c; sh(); g2.fill(); g2.restore(); }
/* ===== 52-overlay.js ===== */
/* ---------- the see-through layer (SJ-6): everything drawn in lines over the globe. Each drawing is switched by a cue of the stage
   table and draws itself in over about a second (ramp); none moves by itself afterwards, so the layer is only worked out when the
   story moves (and while a drawing is still coming in). ---------- */
let OVA = false, ripple = null, svTop = null, svTop2 = null, svTop3 = null, INSTANT = false;
const TON = {};
/* how far a drawing has come in since its cue fired (0..1); a second cue switches it off again */
function ramp(k, ms = 900, off) { if (!on(k) || (off && on(off))) { delete TON[k]; return 0; } if (TON[k] == null) TON[k] = FORCE != null ? -1e9 : CLK; const p = ST.rm ? 1 : clamp((CLK - TON[k]) / ms); if (p < 1) dirty = true; return p; }
const gcPts = (a, b, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(gc(a, b, i / n)); return o; };
const WEBN = ISLES.map(i => gcPts(POVLL.LON, i[1], 8)), WEBF = FAR.map(f => gcPts(POVLL.LON, f[1], 60));
const THREAD = [arcCurve(at('DUB'), at('NYCC')), arcCurve(at('CAYM'), at('NYCC'))];
/* SJ-8 (T4): China's wall is China's own border (the mainland's outline from the bench's country shapes), as Ukraine's is drawn.
   Before, a hand-made oval (35°N 104°E, ±15.5°/24°) was stroked over China: it was not China's border and cut across its neighbours */
const WALL = (() => { const f = C.features.find(q => q.properties.iso === 'CHN'); if (!f) return []; const g = f.geometry, rings = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]);
  return rings.reduce((a, b) => b.length > a.length ? b : a, rings[0]).map(([lng, lat]) => [lat, lng]); })();
/* Europe's states from west to east, for the walls that light one by one */
LS.order = (() => { const cx = f => { const g = f.geometry, rings = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]), r = rings.reduce((a, b) => b.length > a.length ? b : a, rings[0]); return r.reduce((s, p) => s + p[0], 0) / r.length; };
  const o = {}; C.features.filter(f => EUR.has(f.properties.iso)).map(f => [f.properties.iso, cx(f)]).sort((a, b) => a[1] - b[1]).forEach(([k], i) => { o[k] = i; }); return o; })();
const NEUR = Object.keys(LS.order).length;
function coin(x, y, rx, c, c2) { g2.fillStyle = 'rgba(4,7,12,.85)'; g2.beginPath(); g2.ellipse(x, y + 1.4, rx + 1.2, rx * .36 + 1.2, 0, 0, 6.283); g2.fill(); g2.fillStyle = c; g2.beginPath(); g2.ellipse(x, y, rx, rx * .36, 0, 0, 6.283); g2.fill(); g2.fillStyle = c2; g2.beginPath(); g2.ellipse(x, y - 1.1, rx * .82, rx * .25, 0, 0, 6.283); g2.fill(); }
function drawOverlay(y, ps, now) {
  g2.setTransform(ODPR, 0, 0, ODPR, 0, 0); g2.clearRect(0, 0, W, H); g2.lineCap = 'round'; g2.lineJoin = 'round';
  const s = ps.s, idea = btw('I11.above', '32'), cbw = ST.cb ? 1.3 : 1;
  /* SJ-6b: the moat, first as a ring of water round Silicon Valley (0b: Max's business), then the Atlantic (1: America's) */
  { const p = ramp('0b.ring', 1100, '1.band'); if (p > 0) { const c = [37.42, -122.08], r = 1.05, pts = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; pts.push([c[0] + r * Math.sin(a), c[1] + r * 1.26 * Math.cos(a)]); }
      g2.strokeStyle = 'rgba(96,178,255,.16)'; g2.lineWidth = 22; poly(pts, .004, p); g2.strokeStyle = 'rgba(120,200,255,.2)'; g2.lineWidth = 11; poly(pts, .004, p); g2.setLineDash([2, 6]); g2.strokeStyle = `rgba(206,234,255,${.9 * p})`; g2.lineWidth = 1.6; poly(pts, .004, p); g2.setLineDash([]); } }
  { const p = ramp('1.band', 1200, 'I1'); if (p > 0) { const a = P([44, -43], .004), b = P([44, -33], .004), bw = Math.max(18, Math.hypot(a.x - b.x, a.y - b.y) * 1.25), hot = 1.2, pts = gcPts(FX.moat[0], FX.moat[FX.moat.length - 1], 2); const line = []; for (let i = 0; i < FX.moat.length - 1; i++) gcPts(FX.moat[i], FX.moat[i + 1], 6).forEach((q, j) => { if (j || !i) line.push(q); });
      g2.strokeStyle = `rgba(96,178,255,${.1 * hot})`; g2.lineWidth = bw * (.4 + .6 * p); poly(line, .004, p); g2.strokeStyle = `rgba(120,200,255,${.13 * hot})`; g2.lineWidth = bw * .55 * p; poly(line, .004, p);
      g2.setLineDash([2, 7]); g2.strokeStyle = `rgba(206,234,255,${.8 * hot * p})`; g2.lineWidth = 1.6; poly(line, .004, p); g2.setLineDash([]); } }
  /* SJ-6c · Ukraine (Elias, 1 Dec: “the front line is badly drawn and crimea is barely visible … some small conflagration signs of
     explosions along the front line”). The country in a second blue (the globe's own fill, LS.ukr); Crimea with its own outline; the
     land east of the front and Crimea hatched as occupied; the front as one continuous line (an approximation through ISW's named
     places: ukraine-geo.py), drawn in with the one easing; small flashes and smoke along it at deterministic times (none under reduced motion) */
  OVA = false;
  { const pu = ramp('I1.front', 1300, 'I2b.back'); if (pu > 0) { const a = EZ(pu), far = on('3c.west') ? .55 : 1;
      { const r = ppath(UKR.occupied, .005, 1, true, true, true), r2 = ppath(UKR.crimea, .005, 1, true, false, true);
        if (r && r2) { g2.save(); g2.clip(); g2.fillStyle = rgba(SS.C.east, .13 * a * far); const x0 = Math.min(r.x0, r2.x0), x1 = Math.max(r.x1, r2.x1), y0 = Math.min(r.y0, r2.y0), y1 = Math.max(r.y1, r2.y1); g2.fillRect(x0, y0, x1 - x0, y1 - y0);
          g2.lineWidth = SS.w.hair; g2.strokeStyle = rgba(SS.C.east, .62 * a * far); g2.beginPath(); const sp = 7; for (let x = x0 - (y1 - y0); x < x1; x += sp) { g2.moveTo(x, y1); g2.lineTo(x + (y1 - y0), y0); } g2.stroke(); g2.restore(); } }
      sline(() => { ppath(UKR.crimea, .005, 1, true); g2.stroke(); }, SS.C.ukr, SS.w.line, { a: a * far, casing: false });
      sline(() => { ppath(UKR.line, .006, a); g2.stroke(); }, SS.C.east, SS.w.bold, { glow: true, a: far });
      if (!ST.rm && started && btw('I1.front', '3c.west') && pu >= 1 && !(tw && tw.glide)) { OVA = !PAUSED; frontFire(); }   /* SJ-7 (A5): the front opens fire when the camera has landed */
      if (!ST.rm && LANDED && LANDED.seg === 'tU' && CLK - LANDED.t < 700) { const k = (CLK - LANDED.t) / 700; OVA = true;   /* the arrival flash: the line flares once along its length */
        sline(() => { ppath(UKR.line, .006, 1); g2.stroke(); }, '#ffd08a', SS.w.bold, { glow: true, casing: false, a: .55 * Math.sin(Math.PI * EZ(k)) }); } } }
  /* SJ-7 (A5): at the Moat and over Europe, one soft pulse on the landing mark, nothing more */
  if (!ST.rm && LANDED && LAND_PULSE[LANDED.seg] && CLK - LANDED.t < 1100) { const k = (CLK - LANDED.t) / 1100, q = P(LAND_PULSE[LANDED.seg], .004); OVA = true;
    if (q.ok && !q.hid) { const e = EZ(k), a = 1 - k; g2.lineCap = 'round'; SS.glow.forEach(([dw, ga]) => { g2.lineWidth = SS.w.hair + dw; g2.strokeStyle = rgba(SS.C.site, ga * a); g2.beginPath(); g2.arc(q.x, q.y, 6 + 34 * e, 0, 6.283); g2.stroke(); });
      g2.lineWidth = SS.w.line; g2.strokeStyle = rgba(SS.C.ice, .85 * a); g2.beginPath(); g2.arc(q.x, q.y, 6 + 34 * e, 0, 6.283); g2.stroke(); } }
  /* SJ-6c · the market: a line from Kyiv west across Europe, in the sheet's bold weight with two chevrons that say which way it runs;
     at the pushback it stops well short of The Hague at a broad gold bar across it (after the readers: the stop must read as a stop) */
  { const p = ramp('3c.west', 1500, 'I2.out'); if (p > 0) { const e = EZ(p), stop = on('3c.push'), ps = EZ(ramp('3c.push', 700, 'I2.out')), end = stop ? lerp(.9, .78, ps) : .9;
      const A = proj(ARC_KH(0)), B = proj(ARC_KH(end)), gr = g2.createLinearGradient(A.x, A.y, B.x, B.y); gr.addColorStop(0, rgba(SS.C.ice, .55)); gr.addColorStop(1, rgba('#ffffff', 1));
      sline(() => cpath(ARC_KH, 0, end * e, 80), SS.C.site, SS.w.bold, { glow: true, grad: gr });
      [.3, .6].forEach(t => { if (t > end * e - .04) return; const q = proj(ARC_KH(t)), q2 = proj(ARC_KH(t + .01)); if (q.hid || !q.ok) return; const ang = Math.atan2(q2.y - q.y, q2.x - q.x), L = 6;
        sline(() => { g2.beginPath(); g2.moveTo(q.x - Math.cos(ang - .6) * L, q.y - Math.sin(ang - .6) * L); g2.lineTo(q.x, q.y); g2.lineTo(q.x - Math.cos(ang + .6) * L, q.y - Math.sin(ang + .6) * L); g2.stroke(); }, '#ffffff', SS.w.line, { a: .9 }); });
      const k = P(at('KYIV'), .004); if (!k.hid && k.ok) sdot(k.x, k.y, SS.C.ukr, 4);
      if (stop) { const q = proj(ARC_KH(end + .015)), q0 = proj(ARC_KH(end)); if (!q.hid && q.ok) { const ang = Math.atan2(q.y - q0.y, q.x - q0.x) + Math.PI / 2, L = 15 * ps;
          sline(() => { g2.beginPath(); g2.moveTo(q.x - Math.cos(ang) * L, q.y - Math.sin(ang) * L); g2.lineTo(q.x + Math.cos(ang) * L, q.y + Math.sin(ang) * L); g2.stroke(); }, SS.C.gold, 5, { glow: true }); } } } }
  /* a service: the line from Washington to The Hague; switched off, it turns red and breaks */
  { const p = ramp('6b.wash', 1000, 'I3'); if (p > 0) { const off = on('6b.off'), po = ramp('6b.off', 500, 'I3'), c = off ? '#ff6f7d' : '#bfe0ff';
      g2.lineWidth = 4.6; g2.strokeStyle = 'rgba(4,7,12,.6)'; curve(ARC_WH, 1 - p, 1); if (off) g2.setLineDash([3, 8]); g2.lineWidth = 2; g2.strokeStyle = c; curve(ARC_WH, 1 - p, off ? 1 - .09 * po : 1); g2.setLineDash([]);
      if (off) { const q = proj(ARC_WH(1 - .045 * po)); if (!q.hid && q.ok) { g2.fillStyle = 'rgba(8,13,20,.95)'; g2.beginPath(); g2.arc(q.x, q.y, 11, 0, 6.283); g2.fill(); g2.lineWidth = 2; g2.strokeStyle = c; g2.stroke(); g2.beginPath(); g2.moveTo(q.x - 5, q.y - 5); g2.lineTo(q.x + 5, q.y + 5); g2.moveTo(q.x + 5, q.y - 5); g2.lineTo(q.x - 5, q.y + 5); g2.stroke(); } } } }
  /* hold onto that thought: a gold thread from Dublin and the Cayman Islands to New York; it stays, faintly, until step 07 picks it up */
  if (on('I4.thread') && !idea) { const p = ramp('I4.thread', 1700), hot = !on('9'), a = hot ? .95 : .34; THREAD.forEach(f => { if (hot && COL.glow) { g2.lineWidth = 6; g2.strokeStyle = rgba(COL.gold, .14); curve(f, 0, p, 60); } g2.lineWidth = hot ? 1.8 : 1.2; g2.strokeStyle = rgba(COL.gold, a); curve(f, 0, p, 60); }); }
  /* the route flown so far, a thin gold line; in flight the private jet rides the flow it follows */
  if (!idea) { g2.lineWidth = 1.6; g2.strokeStyle = rgba(COL.gold, .3); for (const q of SEGS) { if (!q.ride || y <= q.y0) continue; const u = y >= q.y1 ? 1 : ease(clamp((y - q.y0) / q.L)); curve(RIDE[q.id], 0, u, q.L < 50 ? 14 : 60); } }
  if (s.k === 'T' && s.ride && s.jet && !ST.rm) { const h = clamp(ps.u + .055 * Math.sin(Math.PI * ps.u)), q = proj(RIDE[s.id](h));
    if (!q.hid) { const gr = g2.createRadialGradient(q.x, q.y, 0, q.x, q.y, 22); gr.addColorStop(0, rgba(STEPS[s.step].ct, .5)); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(q.x, q.y, 22, 0, 6.283); g2.fill();
      g2.strokeStyle = 'rgba(255,255,255,.8)'; g2.lineWidth = 2.2; curve(RIDE[s.id], Math.max(0, h - .04), Math.max(0, h - .006), 12);
      if (ST.jets) { const q0 = proj(RIDE[s.id](Math.max(0, h - .012))); jet(q, Math.atan2(q.y - q0.y, q.x - q0.x), COL.kitT); } } }
  /* showpiece, Europe: the net (one ring, one firm; its note says it is a drawing) */
  { const p = ramp('5.net', 1500, '6');
    if (p > 0) { g2.lineWidth = .9; g2.strokeStyle = rgba(COL.rentT, .26); NET.spokes.forEach(sp => poly(sp, .013, p));
      NET.rings.forEach((rg, i) => { const pi = clamp(p * 6 - i); if (pi <= 0) return; const hot = netHot === i, dim = netHot >= 0 && !hot ? .3 : 1, w = (ringW(i) + (hot ? 1.6 : 0)) * cbw, rc = ringCol(i);
        g2.lineWidth = w + 2.6; g2.strokeStyle = 'rgba(4,7,12,.5)'; poly(rg, .014, pi);
        if ((hot || (i === 0 && netHot < 0)) && COL.glow) { g2.lineWidth = w + 9; g2.strokeStyle = rgba(rc, .1); poly(rg, .014, pi); g2.lineWidth = w + 4.5; g2.strokeStyle = rgba(rc, .16); poly(rg, .014, pi); }
        g2.lineWidth = w; g2.strokeStyle = rgba(rc, .95 * dim); poly(rg, .014, pi); });
      if (p >= .16) { g2.fillStyle = rgba(COL.rentT, .8 * clamp(p * 6)); NET.knots.forEach(kn => { const q = P(kn, .014); if (q.hid || !q.ok) return; g2.beginPath(); g2.arc(q.x, q.y, 2, 0, 6.283); g2.fill(); }); }
      const hub = P(NET.c, 0), tx = PH ? 8 : Math.min(W - (RECT.netW || 270) - 16, hub.x + 318);
      place(NET_HEAD, tx, PH ? 58 : hub.y - 250 - 58, p > .02 && !detour);
      netTags.forEach((e, i) => { const pi = clamp(p * 6 - i), o = pi >= .98 && !detour, ty2 = PH ? 92 + i * 30 : hub.y - 250 + i * 40, an = P(NET.anchors[i], .014), rc = ringCol(i), dim = netHot >= 0 && netHot !== i ? .3 : 1; place(e, tx, ty2, o);
        const num = ST.cb || PH;
        if (o && !an.hid) { const ex = tx - 4, bx = ex - 16, ey = ty2 + 15;
          if (!PH) { g2.lineWidth = 3.4; g2.strokeStyle = 'rgba(4,7,12,.55)'; g2.beginPath(); g2.moveTo(an.x, an.y); g2.lineTo(bx, ey); g2.lineTo(ex, ey); g2.stroke(); g2.lineWidth = (netHot === i ? 2.2 : 1.5) * cbw; g2.strokeStyle = rgba(rc, .9 * dim); g2.beginPath(); g2.moveTo(an.x, an.y); g2.lineTo(bx, ey); g2.lineTo(ex, ey); g2.stroke(); }
          g2.fillStyle = 'rgba(4,7,12,.9)'; g2.beginPath(); g2.arc(an.x, an.y, num ? 8 : 5, 0, 6.283); g2.fill(); g2.fillStyle = num ? COL.rentT : rc; g2.beginPath(); g2.arc(an.x, an.y, num ? 7 : 3.4, 0, 6.283); g2.fill();
          if (num) { g2.fillStyle = '#0b1420'; g2.font = '600 10px "Chakra Petch",sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(String(i + 1), an.x, an.y + .5); } } });
      if (!PH) { NOTE_NET.style.left = Math.round(clamp(hub.x + 322, 16, W - (RECT.noteW || 304) - 24)) + 'px'; NOTE_NET.style.top = Math.round(clamp(hub.y + 96, 70, H - 420)) + 'px'; } else NOTE_NET.style.top = Math.round(Math.min(hub.y + 150, (RECT.stampTop || H) - (RECT.noteH || 40) - 10)) + 'px';
      if (!NOTE_NET.classList.contains('on')) { NOTE_NET.classList.add('on'); barKey = ''; } }
    else { netTags.forEach(e => { if (e.__on) { e.__on = false; e.classList.remove('on'); } }); if (NET_HEAD.__on) { NET_HEAD.__on = false; NET_HEAD.classList.remove('on'); } netHot = -1; if (NOTE_NET.classList.contains('on')) { NOTE_NET.classList.remove('on', 'open'); barKey = ''; } } }
  /* London: the old network. Three islands in view, three across the ocean */
  { const p = ramp('9b.web', 900, 'I5'); if (p > 0) { const hub = P(POVLL.LON, .004);
      WEBF.forEach(pts => { g2.setLineDash([2, 6]); g2.lineWidth = 1.5; g2.strokeStyle = rgba(COL.gold, .8); poly(pts, .004, p); g2.setLineDash([]); });
      WEBN.forEach(pts => { g2.lineWidth = 4; g2.strokeStyle = 'rgba(4,7,12,.5)'; poly(pts, .004, p); g2.lineWidth = 1.8; g2.strokeStyle = rgba(COL.gold, .95); poly(pts, .004, p); if (p >= 1) { const q = P(pts[pts.length - 1], .004); if (!q.hid) { g2.fillStyle = COL.gold; g2.beginPath(); g2.arc(q.x, q.y, 3.6, 0, 6.283); g2.fill(); } } });
      if (!hub.hid) { g2.fillStyle = 'rgba(4,7,12,.9)'; g2.beginPath(); g2.arc(hub.x, hub.y, 7, 0, 6.283); g2.fill(); g2.lineWidth = 2; g2.strokeStyle = COL.gold; g2.stroke(); } } }
  /* China's own moat: its platforms, drawn as a wall around it */
  { const p = ramp('10.wall', 1200, 'I6'); if (p > 0) sline(() => { ppath(WALL, .002, EZ(p)); g2.stroke(); }, SS.C.east, SS.w.bold, { glow: true }); }   /* SJ-6c: the sheet's line, not a dash */
  /* Silicon Valley: the rents as a stack of coins; then split in two (what the balance of payments shows, and the rest); then five names */
  { const k = ramp('11.stack', 1300, '13'), base = P(at('SV'), 0); svTop = svTop2 = svTop3 = null;
    if (k > 0 && !base.hid) { const N = PH ? 22 : 30, dy = PH ? 5.6 : 6.4, rx = PH ? 13 : 16, x0 = base.x, y0 = base.y - 8, sp = ramp('11.split', 800, '12'), five = on('12.five'), bopN = Math.max(2, Math.round(N * 195 / J.rent.tot)), n = Math.round(N * easeOut(k));
      const gap = (PH ? 26 : 38) * easeOut(sp);
      for (let i = 0; i < n; i++) { const isBop = sp > 0 && i >= N - bopN, x = sp > 0 ? (isBop ? x0 - gap : x0 + gap) : x0, yy = sp > 0 && isBop ? y0 - (i - (N - bopN)) * dy - (1 - easeOut(sp)) * (N - bopN) * dy : y0 - i * dy; let c = COL.rent, c2 = COL.rentT;
        if (isBop) { c = '#c9a04a'; c2 = COL.gold; } else if (five) { const f = (i + .5) / N, sg = COLSEG.findIndex(q => f >= q.a && f < q.b); if (sg % 2) { c = mixHex(COL.rent, '#ffffff', .32); c2 = '#ffe1ea'; } }
        coin(x, yy, rx, c, c2); }
      const top = y0 - (n - 1) * dy - 8; svTop = { x: x0, y: top, on: k >= .98 && sp === 0 }; if (sp > 0) { svTop2 = { x: x0 - gap - rx, y: y0 - bopN * dy - 6, on: sp >= .98 }; svTop3 = { x: x0 + gap + rx, y: y0 - (N - bopN) * dy * .6, on: sp >= .98 }; }
      if (five && k >= .98) { let ly = -1e9; const hh = (N - 1) * dy; for (let i = COLSEG.length - 1; i >= 0; i--) { const sg = COLSEG[i], my = y0 - hh * (sg.a + sg.b) / 2, ty2 = Math.max(my - 14, ly + 36); ly = ty2; const tw2 = colTags[i].__w || colTags[i].offsetWidth, rt = x0 - rx - 16 - tw2 < 6; place(colTags[i], clamp(rt ? x0 + rx + 16 : x0 - rx - 16 - tw2, 6, Math.max(6, W - tw2 - 6)), ty2, true); g2.lineWidth = 1.5; g2.strokeStyle = rgba(COL.rentT, .85); g2.beginPath(); g2.moveTo(rt ? x0 + rx + 2 : x0 - rx - 2, my); g2.lineTo(rt ? x0 + rx + 14 : x0 - rx - 14, ty2 + 14); g2.stroke(); } svTop = { x: x0, y: top, on: true }; }
      else colTags.forEach(e => { if (e.__on) { e.__on = false; e.classList.remove('on'); } }); }
    else colTags.forEach(e => { if (e.__on) { e.__on = false; e.classList.remove('on'); } }); }
  /* the machines are not made here: a dotted line west from Taiwan, all the way to the Netherlands */
  { const p = ramp('18b.dots', 1500, 'I8'); if (p > 0) { g2.setLineDash([2, 7]); g2.lineWidth = 2.6; g2.strokeStyle = rgba(COL.toolsT, .95); curve(ARC_TN, 0, p, 90); g2.setLineDash([]); } }
  /* the tap: Washington's line to Shenzhen, with a valve on it. SJ-6c (Elias: “the line between China and the blocking looks a bit
     amateurish”): one curved arc in the sheet's bold weight, a gradient from faint at Washington to full at the valve, the sheet's glow,
     round caps, a round terminal at Shenzhen; the valve a ring on the line with a gate across it, both in the same stroke */
  { const p = ramp('30.tap', 1100, 'I11'); if (p > 0) { const e = EZ(p), A = proj(ARC_WS(.55)), B = proj(ARC_WS(.97)), gr = g2.createLinearGradient(A.x, A.y, B.x, B.y);
      gr.addColorStop(0, rgba(SS.C.gold, .15)); gr.addColorStop(.7, rgba(SS.C.gold, .9)); gr.addColorStop(1, rgba(SS.C.gold, 1));
      const z = P(at('SHEN'), .004);
      sline(() => { cpath(ARC_WS, 1 - e, .97, 90, false); if (e >= .98 && !z.hid && z.ok) g2.lineTo(z.x, z.y); g2.stroke(); }, SS.C.gold, SS.w.bold, { glow: true, grad: gr });
      if (e >= .98 && !z.hid && z.ok) sdot(z.x, z.y, SS.C.gold, 4.5);
      const q = proj(ARC_WS(.9)), q0 = proj(ARC_WS(.89)); if (e >= .5 && !q.hid && q.ok) { const k = EZ(clamp((e - .5) / .5)), ang = Math.atan2(q.y - q0.y, q.x - q0.x), r = 10 * k;
        g2.fillStyle = 'rgba(8,13,20,.96)'; g2.beginPath(); g2.arc(q.x, q.y, r + 2, 0, 6.283); g2.fill();
        /* a valve wheel (a reader read the barred ring as “remove”): rim, six spokes, hub */
        sline(() => { g2.beginPath(); g2.arc(q.x, q.y, r, 0, 6.283); g2.stroke(); }, SS.C.gold, SS.w.line, { glow: true, casing: false });
        sline(() => { g2.beginPath(); for (let j = 0; j < 6; j++) { const t = ang + j * Math.PI / 3; g2.moveTo(q.x + Math.cos(t) * r * .28, q.y + Math.sin(t) * r * .28); g2.lineTo(q.x + Math.cos(t) * r * .92, q.y + Math.sin(t) * r * .92); } g2.stroke(); }, SS.C.gold, SS.w.hair, { casing: false });
        g2.fillStyle = SS.C.gold; g2.beginPath(); g2.arc(q.x, q.y, r * .24, 0, 6.283); g2.fill(); } } }
  if (r3Draw()) OVA = true;   /* SJ-7 (R3) */
  if (coinTrail()) OVA = true;
  if (ripple && !ST.rm) { const k = (now - ripple.t) / 520; if (k >= 1) ripple = null; else { const q = P(ripple.ll, 0); if (!q.hid) { g2.lineWidth = 2; g2.strokeStyle = rgba(ripple.c, .8 * (1 - k)); g2.beginPath(); g2.arc(q.x, q.y, 8 + 46 * easeOut(k), 0, 6.283); g2.stroke(); } } }
  /* direction marks: when motion is off (or on request) a chevron on each flow says which way the money goes (Jenny et al. 2018) */
  if (ST.rm || ST.arrows) { const seenF = new Set();
    ARCS.forEach(d => { if (seenF.has(d.f.id) || d.dl !== 1 || !(d.p > .5)) return; seenF.add(d.f.id); const fn = arcCurve(d.s, d.e); (d.f.set === 'sides' ? [.56] : [.13, .87 - .03 * (d.f.k || 0)]).forEach(t => { const a = proj(fn(t - .012)), b = proj(fn(t + .012)); if (a.hid || b.hid || !a.ok || !b.ok || b.x < 0 || b.x > W || b.y < 60 || b.y > H) return;
      const ang = Math.atan2(b.y - a.y, b.x - a.x), sz = 6 + 7 * Math.sqrt(d.f.k || .2); g2.save(); g2.translate(b.x, b.y); g2.rotate(ang);
      g2.lineWidth = 5; g2.strokeStyle = 'rgba(4,7,12,.7)'; g2.beginPath(); g2.moveTo(-sz, -sz * .62); g2.lineTo(0, 0); g2.lineTo(-sz, sz * .62); g2.stroke();
      g2.lineWidth = 2.2; g2.strokeStyle = d.f.ct || d.f.c; g2.beginPath(); g2.moveTo(-sz, -sz * .62); g2.lineTo(0, 0); g2.lineTo(-sz, sz * .62); g2.stroke(); g2.restore(); }); }); }
  /* the view from above: a numbered ring at each corner, each as its side is drawn */
  if (btw('I11.s1', '32')) { [['SV', COL.gold, '1', 'I11.s1'], ['HSIN', COL.goods, '3', 'I11.s2'], ['VELD', COL.goods, '2', 'I11.s3'], ['PYEONG', COL.goods, '', 'I11.s2']].forEach(([k, c, n, cue]) => { if (!on(cue)) return; const q = P(at(k), .004); if (q.hid) return;
      if (!n) { g2.fillStyle = c; g2.beginPath(); g2.arc(q.x, q.y, 3.5, 0, 6.283); g2.fill(); g2.lineWidth = 2; g2.strokeStyle = 'rgba(8,16,27,.9)'; g2.stroke(); return; }
      g2.fillStyle = 'rgba(8,13,20,.92)'; g2.beginPath(); g2.arc(q.x, q.y, 11, 0, 6.283); g2.fill(); g2.lineWidth = 2; g2.strokeStyle = c; g2.stroke(); g2.fillStyle = c; g2.font = '600 13px "Chakra Petch",sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(n, q.x, q.y + .5); }); }
  /* a quote's tail: from the bubble to the place it was said */
  if (qOn && RECT.q && !PH) { const q = P(at(RECT.q.ll), .004), r = RECT.q.r; if (!q.hid && q.ok) { const x0 = clamp(q.x, r.left + 40, qOn === 'hague' ? r.left + r.width * .4 : r.right - 40), y0 = q.y > r.bottom ? r.bottom : r.top; g2.setLineDash([3, 5]); g2.lineWidth = 1.4; g2.strokeStyle = 'rgba(228,236,243,.75)'; g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(q.x, q.y); g2.stroke(); g2.setLineDash([]); g2.fillStyle = '#e4ecf3'; g2.beginPath(); g2.arc(q.x, q.y, 4, 0, 6.283); g2.fill(); } }
  /* the detour's leader: from the case file to the place it happened */
  if (detour && RECT.ev && EVC) { const q = P(at(EVC.ll), .004), r = RECT.ev; if (!q.hid) { g2.setLineDash([3, 6]); g2.lineWidth = 1.4; g2.strokeStyle = rgba(COL.gold, .8); g2.beginPath(); g2.moveTo(q.x < r.left ? r.left : r.right, r.top + 30); g2.lineTo(q.x, q.y); g2.stroke(); g2.setLineDash([]); g2.fillStyle = COL.gold; g2.beginPath(); g2.arc(q.x, q.y, 4.5, 0, 6.283); g2.fill(); } }
}

/* SJ-6c · the front's flashes: eight places along the line, each with its own period and phase (fixed numbers, so every run and every
   still is the same); a flash is a short bright core, a ring that opens with the one easing, and a puff of smoke that rises and fades.
   At most two or three are alight at once; they run only while the front is the subject, and never under reduced motion */
const ARC_KH = arcCurve(at('KYIV'), at('HAGUE'));
const LAND_PULSE = { tA: [47, -27], tB: [50, 10], tE2: [50, 10] };   /* SJ-7: where the soft pulse lands: the moat's water, Europe */
const FIRE = Array.from({ length: 11 }, (_, i) =>   /* SJ-7: eleven bursts, not nine, and each lives 15% longer (about 15% stronger) */ { const h = x => { const v = Math.sin(x * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  return { t: .06 + .88 * h(i + 3), per: 1500 + 2100 * h(i + 7), ph: 4000 * h(i + 13), side: (h(i + 19) - .5) * 18, rot: h(i + 29) * 6.283 }; });
const FIRE_PTS = () => { const L = UKR.line, n = L.length - 1; return FIRE.map(f => { const x = f.t * n, i = Math.min(n - 1, Math.floor(x)), k = x - i; return [lerp(L[i][0], L[i + 1][0], k), lerp(L[i][1], L[i + 1][1], k), i]; }); };
let FIREP = null;
/* SJ-6c, after the readers (“halos … read as waypoints, not explosions”): a burst is a small hot core, five short sparks that fly out and
   fade, one crisp shock ring, and a grey puff of smoke that rises and thins; nine places at irregular spots either side of the line */
function frontFire() { FIREP = FIREP || FIRE_PTS(); const L = UKR.line;
  FIRE.forEach((f, j) => { const life = 1500, t = (CLK + f.ph) % f.per; if (t > life) return; const k = t / life, [la, lo, i] = FIREP[j], q = P([la, lo], .006); if (q.hid || !q.ok) return;
    const a2 = P(L[i], .006), b2 = P(L[i + 1], .006), nx = -(b2.y - a2.y), ny = b2.x - a2.x, nl = Math.hypot(nx, ny) || 1, x = q.x + nx / nl * f.side, y = q.y + ny / nl * f.side, fl = clamp(k / .32), fk = 1 - fl;
    if (fl < 1) { const core = 2.2 + 2.2 * EZ(fl), gl = g2.createRadialGradient(x, y, 0, x, y, core * 2.6); gl.addColorStop(0, `rgba(255,250,232,${fk})`); gl.addColorStop(.4, rgba('#ffd08a', .9 * fk)); gl.addColorStop(1, rgba(SS.C.east, 0)); g2.fillStyle = gl; g2.beginPath(); g2.arc(x, y, core * 2.6, 0, 6.283); g2.fill();
      g2.lineCap = 'round'; g2.lineWidth = SS.w.hair; g2.strokeStyle = `rgba(255,226,170,${.95 * fk})`; g2.beginPath(); for (let s2 = 0; s2 < 5; s2++) { const an = f.rot + s2 * 1.2566, r0 = 3 + 4 * EZ(fl), r1 = r0 + 4 * fk + 1.5; g2.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); g2.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); } g2.stroke();
      g2.strokeStyle = rgba(SS.C.east, .8 * fk); g2.beginPath(); g2.arc(x, y, 4 + 11 * EZ(fl), 0, 6.283); g2.stroke(); }
    const sk = clamp((k - .12) / .88); if (sk > 0) { const sy = y - 3 - 13 * EZ(sk), sr = 3 + 7 * EZ(sk), sg = g2.createRadialGradient(x, sy, 0, x, sy, sr); sg.addColorStop(0, `rgba(188,196,206,${.42 * (1 - sk)})`); sg.addColorStop(1, 'rgba(188,196,206,0)'); g2.fillStyle = sg; g2.beginPath(); g2.arc(x, sy, sr, 0, 6.283); g2.fill(); } }); }
/* ===== 54-panels.js ===== */
/* ---------- the panels (SJ-6): what stands beside the globe. Each is switched by a cue; none moves alone.
   Kept from SJ-4: the haven stop, London's index, who sells the machines, the Pax Silica list, the two Dutch voices.
   New: the keynote as one chain that draws itself, the record, the Wennink report's notes, the order's two cards, the score. ---------- */
const bars = (rows, mx, f) => `<ul class="hb">${rows.map(r => `<li><span>${esc(r[0])}</span><i><u style="width:${Math.max(1.2, r[1] / mx * 100).toFixed(1)}%"></u></i><b>${esc(f(r))}</b></li>`).join('')}</ul>`;
const mkPanel = (id, label) => { let el = $(id); if (!el) { el = document.createElement('aside'); el.id = id; el.setAttribute('aria-label', label); $('stage').insertBefore(el, $('box')); } return el; };
/* the haven stop: one block for each of the three things said in Dublin. New data, so it carries the WIP marker (thread 11) */
const HAV = (() => { const el = $('haven'), h = FX.haven;
  el.innerHTML = `<p class="wipr"><span class="wip">WIP</span>New data, not yet on the map</p>
    <section data-n="1"><h4><span>Microsoft in Ireland</span></h4>${bars([['of the group’s profit', parseFloat(h.msft_share), h.msft_share], ['of its staff', parseFloat(h.msft_staff), h.msft_staff]], 100, r => r[2])}<p>${esc(h.msft_src.replace(/,? ?round D\d+\w*/i, ''))}</p></section>
    <section data-n="2"><h4><span>Profit shifted into ${df('haven', 'tax havens')}, 2023</span> <b>${h.shifted}</b></h4>${bars(h.places, h.places[0][1], r => bn(r[1]))}<p>${esc(h.shifted_src)}</p></section>
    <section data-n="3"><h4>Tax US groups paid on their profit there, 2023</h4>${bars(h.rates, 21, r => r[2])}<p>${esc(h.rates_src)}</p></section>`;
  let st = -1; return { set(n) { if (n === st) return; st = n; el.dataset.n = n; el.classList.toggle('on', n > 0); el.querySelectorAll('section').forEach(s => s.classList.toggle('on', +s.dataset.n <= n)); } }; })();
const LONP = (() => { const el = $('lonp'), L = FX.london;
  el.innerHTML = `<h4>Britain and six of its islands <b>${L.share}</b></h4>${bars(L.rows, L.rows[0][1], r => r[1].toFixed(1) + '%')}<p>${esc(L.src.replace(/ ?SJ-\w+\.?/, ''))}</p>`;
  let st = false; return { set(o) { if (o === st) return; st = o; el.classList.toggle('on', o); } }; })();
const SELLP = (() => { const el = mkPanel('sellp', 'Who sells the chip-making machines'), rows = J.tools.sold.slice(0, 4).map(([k, v]) => [k === 'USA' ? 'United States' : J.names[k], v]);
  el.innerHTML = `<h4>Who sells the machines, 2025 <b>about 70%</b></h4>${bars(rows, rows[0][1], r => bn(r[1]))}<p>Exports of chip-making machines; four economies of a world trade of ${bn(J.tools.world)} (this map’s step 03).</p>`;
  let st = false; return { set(o) { if (o === st) return; st = o; el.classList.toggle('on', o); } }; })();
const PAXL = FX.pax.filter(p => p.order).sort((a, b) => a.order - b.order);
const PAXP = (() => { const el = $('paxp'), nm = p => ({ 'Republic of Korea': 'Korea', 'European Union': 'the EU', 'United Arab Emirates': 'the UAE' })[p.n] || p.n;
  const G = [['12 Dec 2025 · Washington', 0, 7], ['January to May 2026', 7, 14], ['23 to 26 June 2026 · around the summit', 14, 24], ['31 July and 23 October 2026', 24, 26]];
  el.innerHTML = `<h4>${df('paxsilica', 'Pax Silica')} · who signed, and when</h4><p class="cnt"><b id="paxc">0</b> signatories</p><ol>${G.map(([d, a, b], i) => `<li data-g="${i + 1}"><em>${d}</em><span>${PAXL.slice(a, b).map(nm).map(esc).join(' · ')}</span></li>`).join('')}</ol><p class="tw">Taiwan takes part without signing (joint statement, 27 Jan 2026).</p><p class="verbs"><span>What the text commits them to:</span> <b>“intend”</b> <b>“seek”</b> <b>“endeavor”</b></p><p class="src">US State Department releases, read 29 Nov 2026. It dates six of the June signatures 26 June.</p>`;
  let st = -1, vb = false; return { set(n, verbs) { if (n !== st) { st = n; const g = n >= 26 ? 4 : n >= 24 ? 3 : n >= 14 ? 2 : n >= 7 ? 1 : 0; el.classList.toggle('on', g > 0); el.querySelectorAll('li').forEach(li => { li.classList.toggle('on', +li.dataset.g <= g); li.classList.toggle('last', +li.dataset.g === g); }); $('paxc').textContent = n; el.querySelector('.tw').classList.toggle('on', g === 4); } if (verbs !== vb) { vb = verbs; el.querySelector('.verbs').classList.toggle('on', verbs); } } }; })();
/* THE KEYNOTE: one slide, one chain, six links, drawn one by one while the guide talks (the addendum: everything on it serves the
   chain). Under each link sits only the figure that proves it. The chain runs along the top row and back along the bottom,
   so that at the end it closes into a loop. All captions are drafts; the six names of the links are the script's. */
const KEYN = (() => { const el = $('keynote'), K = FX.chain, pct = (v, cap) => `<li><span>${esc(cap)}</span><i><u style="width:${v}%"></u></i><b>${v}%</b></li>`;
  const ev = [
    `<p class="kbig"><b>${K.rev}</b> revenue<br><b>${K.oi}</b> ${df('opprofit', 'operating profit')}</p><small>six firms, their latest quarter</small><div class="kx" data-x="abroad"><ul class="hb mini">${pct(parseInt(K.out.GOOGL[0], 10), 'Alphabet')}${pct(parseInt(K.out.MSFT[0], 10), 'Microsoft')}${pct(parseInt(K.out.META[0], 10), 'Meta')}</ul><small>of revenue earned abroad</small></div>`,
    `<ul class="hb mini two"><li><span>a year earlier</span><i><u style="width:${(K.nvda.before / K.nvda.now * 100).toFixed(0)}%"></u></i><b>${bn(K.nvda.before)}</b></li><li><span>now</span><i><u style="width:100%"></u></i><b>${bn(K.nvda.now)}</b></li></ul><small>Nvidia’s revenue in three months</small>`,
    `<p class="kbig"><b>${K.capex.v}</b></p><small>${df('capex', 'capital spending')} planned for 2026: Amazon, Alphabet, Microsoft, Meta</small><div class="kx" data-x="gauge"><ul class="hb mini"><li><span>of the cash they bring in</span><i><u style="width:${K.capex.share}%"></u></i><b>${K.capex.share}%</b></li></ul><small>Goldman Sachs, Feb 2026 · Amazon alone: ${esc(K.capex.amzn)} in one quarter</small></div>`,
    `<div class="kthird" aria-hidden="true"><i class="on"></i><i></i><i></i></div><p class="kbig sm"><b>${esc(K.growth.share)}</b></p><small>of US economic growth in 2026 comes from AI (ING)</small>`,
    `<div class="kx" data-x="idx"><ul class="hb mini two"><li><span>US shares in the ${df('msci', 'MSCI World')} index</span><i><u style="width:${K.drawn.idx}%"></u></i><b>${K.drawn.idx}%</b></li><li><span>US share of rich-world output</span><i><u class="d" style="width:${K.drawn.gdp}%"></u></i><b>${K.drawn.gdp}%</b></li></ul><small>MSCI, 30 Apr 2026</small></div>`,
    `<ul class="kback">${K.back.map(b => `<li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><span>${esc(b[0])}</span><em>${esc(b[1])}</em></li>`).join('')}</ul>`];
  const order = [0, 1, 2, 5, 4, 3];   /* the grid's reading order: 1 2 3 on top, 6 5 4 below, so the chain turns back under itself */
  el.innerHTML = `<div class="kslide chain"><header><i></i><b>${esc(K.title)}</b><span class="kx kai" data-x="ai" aria-hidden="true"><i>AI</i><i>AI</i><i>AI</i><i>AI</i><i>AI</i><i>AI</i></span></header><ol class="knodes">${order.map(i => `<li class="knode" data-n="${i + 1}"><span class="kno">${i + 1}</span><h4>${esc(K.nodes[i])}</h4><div class="kev">${ev[i]}</div><i class="karr" aria-hidden="true"><u class="kcoin"></u></i></li>`).join('')}</ol>
    <aside class="ktease"><b>${esc(K.tease[0])}</b><span>${esc(K.tease[1])}</span></aside><footer>${esc(K.foot)}</footer></div><i class="kfloor" aria-hidden="true"></i>`;
  let sig = ''; return { set(o) { const s = o ? [o.n, +o.abroad, +o.gauge, +o.idx, +o.hold, +o.loop, +o.ai].join() : ''; if (s === sig) return; sig = s; el.classList.toggle('on', !!o); document.body.classList.toggle('keynote', !!o); if (!o) return;
      el.dataset.n = o.n; el.querySelectorAll('.knode').forEach(li => { const k = +li.dataset.n; li.classList.toggle('on', k <= o.n); li.classList.toggle('cur', k === o.n); });
      ['abroad', 'gauge', 'idx', 'ai'].forEach(x => el.querySelectorAll(`.kx[data-x="${x}"]`).forEach(e => e.classList.toggle('on', !!o[x]))); el.classList.toggle('hold', !!o.hold); el.classList.toggle('loop', !!o.loop); dirty = true; } }; })();
/* real voices from real places (design principles, "Quotes"): word for word, in Dutch, with a translation marked as one */
const BUBS = [
  { q: 'veld', ll: 'VELD', cls: 'one', parts: [{ hd: ['ASML’s former chief', '12 Dec 2025'], nl: '“Welvaart bouw je niet door te wachten, wel door te investeren en te doen.”', tr: '“You do not build prosperity by waiting, but by investing and doing.”', who: '<b>Peter Wennink</b>, former chief executive of ASML · press release with his report to the Dutch cabinet, “De route naar toekomstige welvaart”' }] },
  { q: 'hague', ll: 'HAGUE', cls: 'two', parts: [
    { k: 'sign', hd: ['Signed', 'Washington, 23 Jun 2026'], nl: '“Pax Silica biedt kansen voor de Nederlandse economie en verstevigt de handelspositie van Nederland.”', tr: '“Pax Silica offers opportunities for the Dutch economy and strengthens the Netherlands’ trading position.”', who: '<b>Sjoerd Sjoerdsma</b>, Dutch Minister of Foreign Trade and Development Cooperation · Rijksoverheid, news release' },
    { k: 'resist', hd: ['Resisted', 'to parliament, 12 May 2026'], nl: '“Het kabinet is tegen de extraterritoriale werking die uitgaat van het Amerikaanse voorstel.”', tr: '“The cabinet is against the extraterritorial reach of the American proposal.”', who: '<b>The same minister</b> · written answers on the MATCH Act (Aanhangsel van de Handelingen 2025–2026, nr. 1903)' }] },
];
BUBS.forEach(B => { const d = document.createElement('div'); d.className = 'bub ' + B.cls; d.innerHTML = B.parts.map(p => `<figure class="${p.k || ''}"><figcaption><b>${esc(p.hd[0])}</b><em>${esc(p.hd[1])}</em></figcaption><blockquote lang="nl">${esc(p.nl)}</blockquote><p class="tr"><i>Translation</i>${esc(p.tr)}</p><p class="who">${p.who}</p></figure>`).join(''); $('bubbles').appendChild(d); B.el = d; });
/* the Wennink report's notes (restored from SL-flow, word for word; "The reading" in Story only, Elias's default of 1 Dec) */
const NOTES = (() => { const el = mkPanel('notes', 'The report: notes'), all = STORY.units.flatMap(u => u.notes || []);
  el.innerHTML = all.map(n => `<section data-k="${n.id}"><h4>${esc(n.head)}</h4><p>${esc(tx(n.text))}</p></section>`).join('');
  let sig = ''; return { set(rep, read) { const s = +rep + '' + +read; if (s === sig) return; sig = s; el.classList.toggle('on', rep || read); const q = k => el.querySelector(`[data-k="${k}"]`); q('N.rep').classList.toggle('on', rep); q('N.read').classList.toggle('on', read); } }; })();
/* the order, 1995 and 2025: two cards from the site's own order view, with a door to it */
const ORDP = (() => { const el = document.createElement('div'), O = FX.order; el.id = 'orderp'; $('paxp').appendChild(el);   /* inside the Pax Silica panel, under the list: it can never lie over it */
  el.innerHTML = `${O.cards.map(c => `<section><b>${esc(c[0])}</b><p>${esc(c[1])}</p></section>`).join('')}<a class="door" href="${O.door}" target="_blank" rel="noopener">${esc(O.door_t)} <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9 8h7v7"/></svg></a>`;
  let st = false; return { set(o) { if (o === st) return; st = o; el.classList.toggle('on', o); } }; })();
/* the score after the triangle: who takes the profits, beside who makes the output */
const SCOP = (() => { const el = mkPanel('scorep', 'The score'), Sc = FX.score;
  el.innerHTML = `<h4>The score</h4><ul class="hb"><li data-k="p"><span>US firms’ share of the profits of the world’s 2,000 largest listed firms</span><i><u style="width:${Sc.profit}%"></u></i><b>${Sc.profit}%</b></li><li data-k="g"><span>the US share of world output</span><i><u class="d" style="width:${Sc.gdp}%"></u></i><b>about ${Sc.gdp}%</b></li></ul><p>${esc(Sc.src)}</p><a class="door" href="${Sc.door}" target="_blank" rel="noopener">Who captures the profits <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9 8h7v7"/></svg></a>`;
  let sig = ''; return { set(a, b) { const s = +a + '' + +b; if (s === sig) return; sig = s; el.classList.toggle('on', a); el.querySelector('[data-k="g"]').classList.toggle('on', b); el.querySelector('[data-k="p"]').classList.toggle('on', a); } }; })();
/* the triangle's card: the site's two lines (T3, T4), in the site's voice */
const IDEA = (() => { const el = $('idea'), u = STORY.units.find(q => q.u === 'I11'), T = (u.site || []).map(s => tx(s.text));
  el.innerHTML = `<div class="itab">The route so far</div><div class="kick">seen from above</div><ol>${T.map((t, i) => `<li><em style="--c:var(--gold)"></em><span>${esc(t)}</span></li>`).join('')}</ol><p class="foot">* The three sides are the route you travelled: three flows from this map’s own data, each a total. Trade and payments clear multilaterally; these are not three bilateral deals.</p>`;
  let st = -1; return { set(n) { if (n === st) return; st = n; el.classList.toggle('on', n >= 0); el.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i <= n)); el.querySelector('.foot').classList.toggle('on', n >= 1); } }; })();
/* the record: the site's own dated lines under a scene (never the guide's voice) */
const RECS = {}; STORY.units.forEach(u => { const L = (u.site || []).filter(s => !/^(O\.|T\d)/.test(s.id)); if (L.length) RECS[u.u] = L.map(s => tx(s.text)); });
RECS.I11 = STORY.units.find(q => q.u === 'I11').site.map(s => tx(s.text));   /* on a phone the triangle's two lines stand under the globe, not over it */
const PAX_NO_US = FX.pax.map(p => p.iso).filter(k => k && k !== 'USA');
let qOn = '', hagAll = null, recOn = '', lsSig = '', wallsTo = 0, ordWas = false, hiSig = '', sceneCue = -1;
function sceneSync(now) {
  const cueChanged = CUEI !== sceneCue; sceneCue = CUEI;
  HAV.set(!btw('7.msft', 'I4.thread') ? 0 : on('8.cay') ? 3 : on('7b.shift') ? 2 : 1);
  LONP.set(btw('9b.web', 'I5')); SELLP.set(btw('20.four', '20b.home'));
  /* the signatories light gold: fully at the pull-back (I9), and once before, when the club is first mentioned (scene 10) */
  paxN = btw('I9.w1', '26') ? (on('I9.w3') ? 26 : on('I9.w2') ? 24 : 7) : btw('10b.club', 'I6') ? 26 : 0;
  PAXP.set(btw('I9.w1', '26') ? paxN : 0, btw('I9.bind', '26')); ORDP.set(btw('I9$', '26'));
  KEYN.set(btw('13.slide', '17') ? { n: on('15b.n6') ? 6 : on('15.n5') ? 5 : on('14b.n4') ? 4 : on('14b.n3') ? 3 : on('14.n2') ? 2 : on('13b.n1') ? 1 : 0, abroad: on('13b.abroad'), gauge: on('14b.gauge'), idx: on('15.idx'), hold: on('16.hold'), loop: on('16.loop'), ai: btw('13.ai', '13b') } : null);
  const nRep = btw('22.rep', '24'), nRead = btw('23.more', '24'), nQ = btw('22.quote', '24');   /* a narrow screen has room for one of the three at a time: the report, then the quote, then the reading */
  NOTES.set(PH ? nRep && !nQ : nRep, nRead); SCOP.set(btw('31.score', '32'), btw('31.gdp', '32')); IDEA.set(btw('I11$', '31') ? 1 : -1);   /* SJ-7: the score closes at step 05; 51's idea card is the figure panel's 'idea' block (55-r3.js) */
  { const q = $('question'), o = btw('2.q', 'I1'); if (o !== q.classList.contains('on')) { q.textContent = '◆ ' + unitOf('2').title; q.classList.toggle('on', o); } }
  { let k = btw('6b$', 'I3') ? '6b' : btw('I9$', '26') ? 'I9' : PH && btw('I11$', '31') ? 'I11' : ''; const cx = $('ctx'); if (k && !(RECS[k] && RECS[k].length)) k = '';   /* SJ-8 (T16): the court's record lines moved from 6 to 6b in SJ-7, and RECS['6'] no longer existed: the scene layer threw on every picture from the end of 6b to I3 */ if (k !== recOn) { recOn = k; if (k) cx.innerHTML = `<b>${k === 'I11' ? 'The route so far' : 'On the record'}</b>${RECS[k].map(t => `<p>${esc(t)}</p>`).join('')}`; cx.classList.toggle('on', !!k); } }
  const qv = started && !detour ? (nQ && !(PH && nRead) ? 'veld' : btw('26.sign', '27') ? 'hague' : '') : '';
  if (qv === 'hague') { const all = on('26.resist'); if (all !== hagAll) { hagAll = all; BUBS[1].el.classList.toggle('all', all); RECT.q = null; requestAnimationFrame(() => { RECT.q = { r: BUBS[1].el.getBoundingClientRect(), ll: 'HAGUE' }; dirty = true; }); } }
  if (qv !== qOn) { qOn = qv; BUBS.forEach(B => B.el.classList.toggle('on', B.q === qv)); RECT.q = null; if (qv) requestAnimationFrame(() => { const B = BUBS.find(z => z.q === qv); B.el.style.maxHeight = PH ? Math.max(150, (RECT.stampTop || 420) - 64) + 'px' : ''; RECT.q = { r: B.el.getBoundingClientRect(), ll: B.ll }; dirty = true; }); }
  { const e = false && on('31$') && U >= UL.length - 1;   /* SJ-7: the build now runs to the end; the “end of this build” note is retired */ if (e !== BNOTE.classList.contains('on')) BNOTE.classList.toggle('on', e); }
  /* SJ-6c · the key for the Ukraine stretch (Elias: Ukraine “in another shade of blue” and “add it to the key”): one row for each colour on
     the map, each arriving at the cue that brings its colour; desk only (on a phone the labels name everything) */
  MKEY.set(PH || !started ? 0 : btw('I1.nato', 'I2b.back') ? 5 : 0, btw('I1.front', 'I2.out'));
  /* the land's lights */
  wallsTo = btw('2.eu', 'I1.nato') ? (on('2b.walls') ? NEUR : on('2.q') ? Math.ceil(NEUR * .5) : 0) : 0;   /* SJ-6b: Seigniora has no question chip (2.q), so her walls light at “The feudal lord” alone */
  if (LS.walls !== wallsTo) { LS.walls = ST.rm || INSTANT || wallsTo === 0 ? wallsTo : Math.min(wallsTo, LS.walls + 1); dirty = true; }
  /* SJ-6b: NATO lights as the camera dives to the front (I1) and flashes when the pull-back names its 32 (I2); Russia lights at the front, China at the pull-back */
  LS.nato = btw('I1.nato', 'I2b.back') ? ((btw('I2.nato2', 'I2b.back') ? ramp('I2.nato2', 1400) : ramp('I1.nato', 1600)) < 1 ? 2 : 1) : 0; LS.east = btw('I1.east', 'I2b.back') ? (on('I2.china') ? 2 : 1) : 0;
  LS.us = +(btw('0d.us', '2') || btw('I2.us', 'I2b.back') || btw('10b.wash', 'I6') || btw('25.deal', 'I9.w1')); LS.allies = +btw('1.allies', '2b.walls'); LS.ukr = +btw('I1.front', 'I2b.back'); LS.waico = +btw('10b.waico', 'I6'); LS.four = +btw('20.four', '21');
  /* SJ-7 (R3): the countries steps 05 to 10 light */
  if (cueChanged) { const h = {}, put = (ks, c) => ks.forEach(k => { h[k] = c; }), G = SS.C;
    if (btw('32.svr', '34')) put(['TWN'], G.chips); if (btw('32b.mex', '34')) put(['MEX'], G.chips);
    if (btw('33.bloc', '34')) put(PAX_NO_US, G.gold); if (btw('33.twn', '34')) { put(['TWN'], G.ice); h.faint = 1; } if (btw('33b.mid', '34')) put(['MEX', 'THA'], G.ice);
    if (btw('34.boom', '35')) put(['TWN', 'KOR'], G.capex); if (btw('35.tall', '36b')) put(['CHN'], G.capex); if (btw('35.ger', '36b')) put(['DEU', 'JPN'], G.capex); if (btw('35.usd', '36b')) put(['USA'], G.rent);
    if (btw('36b.arrows', 'I12')) put(['CHN', 'TWN', 'KOR', 'DEU', 'JPN'], G.capex); if (btw('38b.ru', '39')) put(['RUS'], G.east); if (btw('40.dub', 'I13')) put(['IRL'], G.gold); if (btw('40.lux', 'I13')) put(['LUX'], G.gold);
    if (btw('45.us', 'I14')) put(['USA'], G.gold); if (btw('52.state', '53$')) { put(['USA'], G.gold); put(['NLD', 'JPN', 'KOR', 'TWN', 'DEU'], G.ice); }
    const k = Object.keys(h).length ? h : null, hs = k ? JSON.stringify(k) : ''; if (hs !== hiSig) { hiSig = hs; LS.hi = k; dirty = true; } }
  LS.waico = LS.waico || +btw('33b.waico', '34');
  r3Sync();   /* SJ-7 (R3): the figure panel */
  focus = !started ? 'rent' : on('32') ? '' : on('I11.above') ? 'sides' : on('28') ? 'chips' : on('I8') ? 'tools' : on('17') ? 'capex' : on('I2b.back') ? 'rent' : '';
  const sg = [LS.ukr, LS.walls, LS.nato, LS.east, LS.us, LS.waico, LS.four, LS.allies, paxN, focus, hiSig].join(); if (sg !== lsSig) { lsSig = sg; if (!roles) repaintLand(); }
  /* the distance counts up while the machine flies */
  { const e = $('kmn'); if (e) { const v = PS && PS.s.id === 't8' && PS.u < .995 ? `about ${(Math.round(KM * clamp(PS.u) / 100) * 100).toLocaleString('en-GB')} km` : `about ${KM.toLocaleString('en-GB')} km`; if (e.textContent !== v) e.textContent = v; } }
}

/* SJ-6c · the key: a small glass card at the lower left of the stage, in the site's card style; rows in the order their colours arrive */
const MKEY = (() => { const el = document.createElement('aside'); el.id = 'mkey'; el.setAttribute('aria-label', 'Key'); $('stage').insertBefore(el, $('box'));
  const R = [['nato', 'NATO members', 1], ['ukr', 'Ukraine', 2], ['occ', 'Held by Russia', 2], ['front', 'Front line, estimated', 2], ['east', 'Russia', 3], ['us', 'The United States', 4], ['chn', 'China', 5]];
  el.innerHTML = `<b>Key</b><ul>${R.map(([k, t, n]) => `<li data-n="${n}"><i class="sw ${k}"></i><span>${t}</span></li>`).join('')}</ul>`; let was = -1;
  return { set(n, near) { const k = n + (near ? 'u' : ''); if (k === was) return; was = k; el.classList.toggle('on', n > 0); el.querySelectorAll('li').forEach(li => li.classList.toggle('in', +li.dataset.n <= n && (+li.dataset.n !== 2 || near))); el.dataset.n = k; } }; })();   /* SJ-6c: Ukraine's rows only while Ukraine is in view */
/* ===== 55-r3.js ===== */
/* ---------- SJ-7 (R3) · SCENES 32 TO 53: steps 05 to 10 and the ending, on the same grammar (12-stage.js holds their cues).
   What stands beside the globe is ONE figure panel (#figp) whose block changes with the scene and whose rows light at the words
   that say them; labels on the globe come from r3Tags (called by buildTags); line drawings from r3Draw (called by the overlay);
   coins from 57-coins.js. Every figure is the script's, with its source (facts.json, r3); all captions are drafts. ---------- */
const R3 = FX.r3;   /* SJ-10: SITE is set in 00-head.js (relative on the site) */
const bnx = v => v < 0 ? '−' + bn(-v) : bn(v);
/* the blocks: [key, from cue, until cue, heading, rows, options]. A row: [label, value for its bar or null, the figure as printed, cue(s) that light it, colour] */
const FIGB = [
  ['hw', '33.bloc', '34', 'US imports of this hardware, 2025', [['Pax Silica members and Taiwan', R3.hw.bloc, R3.hw.bloc + '%', '33.bloc', 'gold'], ['the signatories alone', R3.hw.sig, R3.hw.sig + '%', '33.sig', 'gold'],
    ['neither camp: chiefly Mexico and Thailand', R3.hw.mid, R3.hw.mid + '%', '33b.mid', 'ice'], ['WAICO members, China’s bloc', R3.hw.waico, R3.hw.waico + '%', '33b.waico', 'east']], { mx: 100, src: R3.hw.src }],
  ['surp', '34.twca', '35', 'A surplus boom among the hardware makers', [['Taiwan · current account, 2025', null, R3.surp.tw_ca + ' of GDP', '34.twca', 'capex'], ['Korea · surplus, January to August 2026', null, R3.surp.kor, '34.kor', 'capex'],
    ['Korea · all of 2025', null, 'less than half of that', '34.kor', 'dim'], ['computers, chips and chip tools', R3.surp.kor_tech, R3.surp.kor_tech + '% of Korea’s 2025 surplus', '34b.tech', 'capex']], { mx: 100, src: R3.surp.src34 }],
  ['tall', '35.tall', '36', 'Current-account balances, 2025', [['China', R3.surp.cn, bn(R3.surp.cn), ['35.tall'], 'capex'], ['Germany', R3.surp.de, bn(R3.surp.de), ['35.ger', '35.usd'], 'capex'], ['Japan', R3.surp.jp, bn(R3.surp.jp), ['35.ger', '35.usd'], 'capex'],
    ['United States', R3.surp.us, bnx(R3.surp.us), '35.usd', 'rent']], { mx: 1180, src: R3.surp.src35 }],
  ['gm', '36.gm', '36b', 'Surpluses with a history', [['Korea’s conglomerates', null, '', '36.hist', 'capex'], ['Taiwan’s foundries', null, '', '36.hist', 'capex'], ['German wage restraint', null, '', '36.hist', 'capex']], { site: '06.6' }],
  ['sec', '37.buy', '38', 'Foreign purchases of US securities, 12 months to October 2026', [['all securities', R3.sec.all, bn(R3.sec.all), '37.buy', 'capex'], ['of which shares', R3.sec.shares, bn(R3.sec.shares), '37.shares', 'capex']], { mx: R3.sec.all, src: R3.sec.src }],
  ['res', '38.tsy', '39', 'Central banks, the same twelve months', [['their US Treasuries', R3.sec.tsy, bnx(R3.sec.tsy), '38.tsy', 'rent'], ['their US shares', R3.sec.eq, '+' + bn(R3.sec.eq), '38.eq', 'capex'], ['Russia’s reserves, frozen since 2022', null, 'frozen', '38b.frz', 'dim']], { mx: 200, src: R3.sec.src }],
  ['cay', '39.cay', '40', 'The largest “foreign” holder of US shares', [['the Cayman Islands', R3.sec.cay, bn(R3.sec.cay), '39.cay', 'gold'], ['its main owners, the Federal Reserve believes', null, 'Americans', '39.fed', 'gold']], { mx: R3.sec.cay, src: R3.sec.src }],
  ['ctr', '40.pct', 'I13', 'Foreign-held US shares, 30 June 2025', [['in fund domiciles: Cayman, Ireland, Luxembourg', R3.sec.dom, R3.sec.dom + '%', '40.pct', 'gold'], ['in custody centres: UK, Switzerland, Belgium', R3.sec.cust, R3.sec.cust + '%', '40.pct', 'gold'], ['together', R3.sec.centres, R3.sec.centres + '%', '40.pct', 'gold']], { mx: 100, src: R3.sec.src }],
  ['tools', '41.kit', '43', 'Washington’s toolkit', [['more short-term bills', 23.4, R3.tools.bills + ' of the debt, November 2026', '41.bills', 'gold', { band: [15, 20], mx: 30, note: 'the Treasury’s advisers’ guide: 15–20%' }],
    ['buybacks of long bonds', null, 'up to ' + R3.tools.bb + ' an operation, from September', '41b.bb', 'gold'], ['a looser leverage rule', null, 'for the biggest banks, from April', '41b.lev', 'gold'],
    ['the Fed buys bills', null, 'from December 2025', '42.fed', 'gold'], ['the GENIUS Act', null, 'dollar stablecoins become buyers of bills', '42.gen', 'gold']], { src: R3.tools.src }],
  ['ctrs', '43.seven', '44', 'Treasuries booked in seven financial centres', [['their rise, year to October 2026', R3.centres.rise, '+' + bn(R3.centres.rise), '43.seven', 'gold'], ['the rise in all foreign holdings', R3.centres.third, 'well under half of that', '43.x3', 'dim'],
    ['Cayman hedge funds’ Treasuries, end of 2024 (Fed estimate)', null, bn(R3.centres.hf), '43.hf', 'gold']], { mx: R3.centres.rise, src: R3.centres.src }],
  ['y10', '44.y10', '44b', 'The limit: the 10-year yield', [['intraday high, October 2026', 5.33, R3.centres.y10, '44.y10', 'rent', { mx: 6, ticks: [3, 4, 5, 6] }]], { src: R3.centres.src44 }],
  ['doors', '44b.doors', '45', 'Meet my friends', [], { doors: [['The elite network', 'who runs these institutions, and where they came from', SITE + '#elite-network', 1], ['The Scott Bessent Simulator', 'work the levers yourself', SITE + '#simulator']] }],
  ['wealth', '45.nw', '45b.tenth', 'American households’ net worth, mid-2026', [['net worth', null, '$' + R3.wealth.nw + 'tn', '45.nw', 'gold'], ['in a single quarter', null, '+$' + R3.wealth.q + 'tn', '45.q', 'gold']], { src: R3.wealth.src }],
  ['tenth', '45b.tenth', '46', 'The richest tenth of households', [['household stocks they own', R3.wealth.stocks, R3.wealth.stocks + '%', '45b.tenth', 'gold'], ['consumer spending they account for (Moody’s)', R3.wealth.spend, 'more than ' + R3.wealth.spend + '%', '45b.spend', 'gold']], { mx: 100, src: R3.wealth.src }],
  ['k', '46.k', '46b', 'A K-shaped economy', [], { k: 1, note: 'A drawing, not data*: when the top does well and the rest does not, the two lines part like the arms of a K.' }],
  ['sp', '46b.ai', 'I14', 'The S&P 500', [[R3.wealth.ai_n + ' AI stocks (JPMorgan)', R3.wealth.ai, R3.wealth.ai + '% of the index', '46b.ai', 'gold'], ['the AI trade and the American shopper', null, 'one bet', '46b.bet', 'gold']], { mx: 100, src: R3.wealth.src46 }],
  ['pay', '47.fig', '48.bor', 'How we used to pay', [['buybacks and dividends in a year: Apple, Microsoft, Alphabet, Nvidia, Meta', R3.pay.bbd, bn(R3.pay.bbd), '47.fig', 'capex'], ['more of the value in the financial economy than in the real one', null, '', '47.fin', 'capex']], { mx: R3.pay.bbd, src: R3.pay.src }],
  ['debt', '48.bor', '50', 'How we pay now', [['bonds sold in 2026 to early July: Amazon, Alphabet, Meta, Oracle', R3.pay.bonds, bn(R3.pay.bonds), ['48.bonds', '49.sgb'], 'capex'], ['the same, all of 2025 (2026 is 79% more)', R3.pay.bonds25, 'about ' + bn(R3.pay.bonds25), ['48.bonds', '49.sgb'], 'dim'],
    ['the supply of liquidity behind it', null, 'managed in Washington', '48.wash', 'gold'], ['Meta, new stock, October 2026', R3.pay.meta, bn(R3.pay.meta), '49.meta', 'capex'], ['buybacks, first nine months: Alphabet and Meta', 0, 'none', '49.nobb', 'rent']], { mx: R3.pay.bonds, src: R3.pay.src48 }],
  ['idea', '51.idea', '52', 'Weaponization of supply chains through the finance and production relationship', [], { text: 'This map treats geopolitics and capitalism not as two separate worlds but as one system, with two speeds and two logics. Production is determinant: it makes the goods the system runs on. Finance is dominant: it decides where the money goes. You have seen both on this route: the machines and the chips, made by allies far apart; the money, collected and recycled through the United States.',
    note: '* Every economy has both. But the split that matters here runs between countries, not inside them.', folds: [['Two logics of power', 'Some leading powers ruled through territory: colonies, garrisons, borders. Others ruled through networks: trade, credit, finance. The present American order runs on networks rather than territory: the dollar, its financial markets, its technology platforms and its alliances. That is how it collects from production it does not own.'],
      ['China: partner and rival', 'Partner, because its surpluses help finance America’s deficit. Rival, because its factories undercut America’s industrial allies. And its grip on supply chains can be used as a weapon. Between the two, other states are pressed to pick a side. China leads in making things. The United States leads in finance, through the dollar network it built over decades. This order has a name: multiplex imperialism. Alliances form on some terrains while the same states fight on others.']] }],
  ['essay', '53.essay', '53.doors', 'The case against digital sovereignty', [], { text: 'Jacob Helberg, the State Department official who launched Pax Silica: “The Digital Sovereignty Trap”, U.S. Department of State on Substack, 23 June 2026.', doors: [['Read the essay', 'statedept.substack.com', 'https://statedept.substack.com/p/the-digital-sovereignty-trap']] }],
  ['end', '53.doors', null, 'The globe is yours now.', [], { doors: [['Read my essay: “A Civilisation Worth Defending”', 'Elias Rutten, 27 June 2026 · Free', 'https://eliasrutten.substack.com/p/a-civilisation-worth-defending'], ['How world orders are built and come undone', 'The order', SITE + '#profit'], ['How the money is orchestrated', 'The imperial machinery', SITE + '#simulator'], ['Read: Jacob Helberg, “The Digital Sovereignty Trap”', 'U.S. Department of State on Substack, 23 June 2026', 'https://statedept.substack.com/p/the-digital-sovereignty-trap'], ['Who sits on whose board', 'The elite network', SITE + '#elite-network', 1]] }],
];
const FIGP = (() => { const el = mkPanel('figp', 'The figures'), ARW2 = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9 8h7v7"/></svg>';
  const siteText = id => { for (const u of STORY.units) for (const q of u.site || []) if (q.id === id) return tx(q.text); return ''; };
  const row = (r, o) => { const [lab, v, txt, , col, x] = r, mx = (x && x.mx) || o.mx || 100, cl = SS.C[col] || SS.C.gold;
    const bar = v == null ? '' : `<i class="fb"${x && x.band ? ` data-band="${x.band.join('–')}"` : ''}>${x && x.band ? `<s style="left:${x.band[0] / mx * 100}%;width:${(x.band[1] - x.band[0]) / mx * 100}%"></s>` : ''}<u class="${v < 0 ? 'neg' : ''}" style="width:${Math.max(v === 0 ? 0 : 1.5, Math.abs(v) / mx * 100).toFixed(1)}%;--fc:${cl}"></u></i>`;
    return `<li style="--fc:${cl}"${col === 'dim' ? ' class="dim"' : ''}><span>${esc(lab)}</span>${bar}<b class="px">${esc(txt)}</b>${x && x.note ? `<small>${esc(x.note)}</small>` : ''}</li>`; };
  const kSvg = '<svg class="kdraw" viewBox="0 0 290 110" aria-hidden="true"><path class="ax" d="M14 102H214"/><path class="up" d="M18 70C70 66 110 60 140 52C170 40 190 26 210 16"/><path class="dn" d="M140 52C170 62 190 76 210 90"/><text x="220" y="20">the top</text><text x="220" y="94">the rest</text></svg>';
  el.innerHTML = FIGB.map(([k, , , h, rows, o]) => `<section data-k="${k}"><h4>${esc(h)}</h4>${o.site ? `<p class="site">${esc(siteText(o.site))}</p>` : ''}${o.text ? `<p class="site">${esc(o.text)}</p>` : ''}${o.k ? kSvg : ''}${rows.length ? `<ul class="fr">${rows.map(r => row(r, o)).join('')}</ul>` : ''}` +
    `${o.doors ? `<div class="doors">${o.doors.map(d => `<a class="door" href="${d[2]}" target="_blank" rel="noopener"><b>${esc(d[0])}</b><small>${esc(d[1])}</small>${d[3] ? '<span class="wip">WIP</span>' : ''}${ARW2}</a>`).join('')}</div>` : ''}${o.note ? `<p class="fnote">${esc(o.note)}</p>` : ''}${o.folds ? o.folds.map(f => `<details class="fold"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('') : ''}${o.src ? `<p class="fsrc">${esc(o.src)}</p>` : ''}</section>`).join('');
  let sig = ''; return { set(k, lit) { const s = k + '|' + lit.join() + (lit.ktop ? '+top' : ''); if (s === sig) return; sig = s; el.classList.toggle('on', !!k); el.dataset.k = (k || '') + (lit.ktop ? '+top' : ''); if (!k) return;
      el.querySelectorAll('section').forEach(sec => sec.classList.toggle('cur', sec.dataset.k === k)); const sec = el.querySelector(`section[data-k="${k}"]`), lis = sec.querySelectorAll('li'); lis.forEach((li, i) => { li.classList.toggle('on', !!lit[i]); li.classList.toggle('na', lit[i] === null); });
      sec.classList.toggle('ktop', !!lit.ktop); dirty = true; } }; })();
function r3Sync() { const b = started ? FIGB.find(f => btw(f[1], f[2])) : null; if (!b) { FIGP.set('', []); return; }
  const lit = b[4].map(r => [].concat(r[3]).every(c => KA(c) === Infinity) ? null : [].concat(r[3]).some(c => on(c)));   /* a row whose words this view never says is not shown */ if (b[0] === 'k') lit.ktop = on('46.top'); FIGP.set(b[0], lit); }
/* the labels on the globe for scenes 32 to 53 (called at the end of buildTags) */
function r3Tags(H0, G0, E0, nw) { const C5 = { c: COL.goods, ct: COL.goodsT }, C6 = { c: COL.dollar, ct: COL.dollarT }, I0 = { c: SS.C.ice, ct: '#eef7ff' };
  { const f = arcCurve(at('TWN'), at('PLAT')); tag({ xyz: () => f(.5), dx: -40, dy: -60, pdx: -80, pdy: -60, cls: 'big two', ...C5, nodot: 1, html: `<span>from Taiwan <b>${bn(R3.hw.tw)}</b></span><small>computers, servers and parts, 2025</small>`, show: () => btw('32.tw', '33') }); }
  tag({ ll: at('MEX'), dx: -250, dy: 20, pdx: -150, pdy: 40, cls: 'big two', ...C5, html: `<span>from Mexico <b>${bn(R3.hw.mx)}</b></span><small>servers from Taiwanese and Chinese parts</small>`, show: () => btw('32b.fig', '33') });
  tag({ ll: at('MEX'), dx: -250, dy: -70, pdx: -150, pdy: -60, cls: 'two', ...C5, nodot: 1, html: `<span>Taiwanese and Chinese parts</span><small>in, from across the Pacific</small>`, show: () => btw('32b.parts', '32b.fig') });
  tag({ ll: [24, -99], dx: 20, dy: 30, pdx: -40, pdy: 40, cls: 'two', ...I0, nodot: 1, html: `<span>nearshoring</span><small>the parts from Asia, the paperwork from Mexico</small>`, show: () => btw('32b.near', '33') });
  tag({ ll: at('TWN'), dx: 20, dy: -50, pdx: -60, pdy: -50, cls: 'two', ...I0, nodot: 1, html: `<span>Taiwan</span><small>takes part without signing</small>`, show: () => btw('33.twn', '34') });
  tag({ ll: at('KORC'), dx: -230, dy: -40, pdx: -80, pdy: -50, cls: 'lm', ...C6, html: lm('city', 'Seoul', 'a surplus boom'), show: () => btw('34.boom', '35') });
  /* the savings: unnamed until the guide names New York */
  { const f = arcCurve(at('CHN'), at('NYCC')); tag({ xyz: () => f(.4), dx: -20, dy: -40, pdx: -40, pdy: -40, cls: 'two', ...C6, nodot: 1, html: `<span>the savings<i class="ast">*</i></span><small>what is not spent at home, lent abroad · arrows, not measures</small>`, show: () => btw('36b.arrows', 'I12.ws') }); }
  tag({ ll: at('NYCC'), dx: 26, dy: -64, pdx: -150, pdy: -70, cls: 'lm', ...G0, html: lm('city', 'Wall Street', 'New York'), show: () => btw('I12.ws', '38b') });
  tag({ ll: at('NYCC'), dx: -260, dy: 30, pdx: -150, pdy: 40, cls: 'two', ...G0, nodot: 1, html: `<span>the reinvestment</span><small>held since the keynote</small>`, show: () => btw('37.back', '37.buy') });
  tag({ ll: at('NYCC'), dx: -260, dy: 26, pdx: -150, pdy: 40, cls: 'two', ...G0, nodot: 1, html: `<span>central banks</span><small>the old buyers, stepping back</small>`, show: () => btw('38.cb', '38b') });
  tag({ ll: at('RUSC'), dx: -240, dy: 20, pdx: -60, pdy: -50, cls: 'two', ...E0, nodot: 1, html: `<span>Russia’s reserves</span><small>frozen since 2022</small>`, show: () => btw('38b.frz', '39') });
  tag({ ll: at('CAYM'), dx: 30, dy: -60, pdx: -150, pdy: -70, cls: 'big two', ...G0, html: `<span>the Cayman Islands <b>${bn(R3.sec.cay)}</b></span><small>of US shares, the largest “foreign” holder</small>`, show: () => btw('39.cay', '40') });
  tag({ ll: at('IRL'), dx: -230, dy: -40, pdx: -150, pdy: -40, cls: 'two', ...G0, html: `<span>Dublin again</span><small>funds sold to savers in Europe and Asia</small>`, show: () => btw('40.dub', 'I13') });
  tag({ ll: at('LUXC'), dx: 30, dy: 20, pdx: -60, pdy: 30, cls: 'lm', ...G0, html: lm('city', 'Luxembourg', 'a fund domicile'), show: () => btw('40.lux', 'I13') });
  tag({ ll: at('DCC'), dx: -300, dy: -96, pdx: -150, pdy: -90, cls: 'lm', ...G0, html: lm('gov', 'The Treasury', 'the government’s debt'), show: () => btw('I13.tf', '42b') });
  tag({ ll: at('DCC'), dx: -300, dy: -30, pdx: -150, pdy: -30, cls: 'lm', ...G0, html: lm('gov', 'The Federal Reserve', 'America’s central bank'), show: () => btw('I13.tf', '42b') });
  tag({ ll: at('DCC'), dx: -270, dy: 50, pdx: -150, pdy: 40, cls: 'two', ...G0, nodot: 1, html: `<span>buybacks of long bonds</span><small>up to ${R3.tools.bb} an operation</small>`, show: () => btw('41b.bb', '42') });
  tag({ ll: at('NYCC'), dx: -40, dy: -90, pdx: -60, pdy: 40, cls: 'two', ...G0, nodot: 1, html: `<span>the biggest banks</span><small>a looser leverage rule</small>`, show: () => btw('41b.lev', '42') });
  tag({ ll: at('SLVC'), dx: -40, dy: 30, pdx: -60, pdy: 30, cls: 'two', ...G0, nodot: 1, html: `<span>a stablecoin</span><small>a token that tracks the dollar · buys bills</small>`, show: () => btw('42.tok', '42b') });
  tag({ ll: at('NBOC'), dx: 26, dy: -50, pdx: -60, pdy: -50, cls: 'lm', ...G0, html: lm('city', 'Nairobi', 'a phone'), show: () => btw('42b.nbo', '43') });
  tag({ ll: at('NBOC'), dx: 26, dy: 20, pdx: -60, pdy: 30, cls: 'two', ...G0, nodot: 1, html: `<span>Tether</span><small>the biggest dollar stablecoin</small>`, show: () => btw('42b.tether', '43') });
  tag({ ll: [36, -40], dx: -60, dy: -40, pdx: -60, pdy: -40, cls: 'big two', ...G0, nodot: 1, html: `<span>seven financial centres <b>+${bn(R3.centres.rise)}</b></span><small>of Treasuries, in a year</small>`, show: () => btw('43.seven', '44') });
  tag({ ll: at('CAYM'), dx: 26, dy: 26, pdx: -60, pdy: 30, cls: 'two', ...G0, html: `<span>Cayman hedge funds <b>${bn(R3.centres.hf)}</b></span><small>of Treasuries, the Fed estimates</small>`, show: () => btw('43.hf', '44') });
  tag({ ll: at('PLAT'), dx: -250, dy: -60, pdx: -150, pdy: -60, cls: 'two', ...G0, nodot: 1, html: `<span>Step 10 · How it is paid for</span><small>the keynote’s last question</small>`, show: () => btw('I14.card', '48') });
  tag({ ll: at('PLAT'), dx: 30, dy: 26, pdx: -60, pdy: 30, cls: 'big two', ...C6, nodot: 1, html: `<span>Meta · new stock <b>${bn(R3.pay.meta)}</b></span><small>October 2026</small>`, show: () => btw('49.meta', '50') });
  tag({ ll: at('D_WI'), dx: 30, dy: -64, pdx: -150, pdy: -70, cls: 'lm', ...C6, html: lm('campus', 'Mount Pleasant, Wisconsin', 'Microsoft’s Fairwater campus'), show: () => btw('50.wi', '50b') });
  tag({ ll: at('D_WI'), dx: 30, dy: 26, pdx: -60, pdy: 30, cls: 'big two', ...C6, nodot: 1, html: `<span>planned <b>${R3.camp.gw}</b></span><small>as much power as a city</small>`, show: () => btw('50.gw', '50b') });
  tag({ ll: [37, -98], dx: -60, dy: -150, pdx: -60, pdy: -110, cls: 'big two', ...C6, nodot: 1, html: `<span>eight campuses</span><small>each an order for the next round of chips</small>`, show: () => btw('50b.eight', 'I15') });
  tag({ ll: [56, -28], dx: 40, dy: 40, pdx: -60, pdy: 40, cls: 'big two', ...G0, nodot: 1, html: `<span>ten steps · sixteen jets</span><small>round we go</small>`, show: () => btw('I15.jets', '51') });
  tag({ ll: at('DCC'), dx: 26, dy: -60, pdx: -150, pdy: -60, cls: 'lm', ...G0, html: lm('gov', 'Washington', 'the Treasury, the Fed'), show: () => btw('52.state', '53.doors') || btw('48.wash', '49') });
  [['HAGUE', 'The Hague'], ['TOKY', 'Tokyo'], ['KORC', 'Seoul'], ['TWN', 'Taipei']].forEach(([k, n]) => tag({ ll: at(k), dx: 16, dy: -30, pdx: -40, pdy: -30, cls: 'two', ...I0, html: `<span>${n}</span><small>the ministries</small>`, show: () => btw('52.state', '53.doors') }));
}
/* line drawings for scenes 32 to 53, on the see-through layer (called by the overlay; the sheet's strokes, caps and glow) */
const R3L = { cay: arcCurve(at('CAYM'), at('NYCC')), tok: arcCurve(at('SLVC'), at('DCC')), nbo: arcCurve(at('NBOC'), at('DCC')), lon: arcCurve(at('CAYM'), [51.5, -.1]), up: arcCurve(at('PLAT'), at('NYCC')), dn: arcCurve(at('NYCC'), at('PLAT')) };
function r3Draw() { let busy = false; const G = SS.C;
  const arc = (f, cue, until, col, o = {}) => { const p = ramp(cue, 1100, until); if (p <= 0) return; busy = busy || p < 1; const t1 = o.from != null ? o.from : 0; sline(() => { cpath(f, t1, t1 + (1 - t1) * EZ(p) * (o.to || 1), 70, false); g2.stroke(); }, col, o.w || SS.w.line, { glow: true, a: o.a == null ? 1 : o.a }); };
  if (btw('36b.guess', 'I12.ws')) { const p = ramp('36b.guess', 1100, 'I12.ws'), q = P(at('NYCC'), .004); busy = busy || p < 1; if (q.ok && !q.hid) sdot(q.x, q.y, G.capex, 5 + 3 * EZ(p), EZ(p)); }
  arc(R3L.cay, '39.fed', '40', G.gold); if (btw('39.home', '40')) { const q = P(at('NYCC'), .004); if (q.ok && !q.hid) sdot(q.x, q.y, G.gold, 5, EZ(ramp('39.home', 700, '40'))); } arc(R3L.tok, '42.tok', '42b', G.gold); arc(R3L.nbo, '42b.nbo', '43', G.gold); arc(R3L.lon, '43.lon', '44', G.gold, { a: .8 });
  /* the loop: Wall Street and back to the firms' own shares (47); at 48 the way back breaks */
  arc(R3L.up, '47.loop', '50', G.capex, { a: on('48.brk') ? .35 : 1 }); if (btw('47.loop', '48.brk')) arc(R3L.dn, '47.loop', '48.brk', G.capex);
  if (btw('48.brk', '50')) { arc(R3L.dn, '48.brk', '50', G.rent, { to: .42, a: .55 }); }
  /* the campuses: Mount Pleasant first, then all eight */
  const ring = (k, cue, until) => { const p = ramp(cue, 900, until); if (p <= 0) return; busy = busy || p < 1; const q = P(at(k), .004); if (!q.ok || q.hid) return; sdot(q.x, q.y, G.capex, 4 + 2 * EZ(p), EZ(p)); };
  ring('D_WI', '50.wi', 'I15'); ['D_ABI', 'D_ATL', 'D_HYP', 'D_MEM', 'D_NC', 'D_NM', 'D_TWF'].forEach(k => ring(k, '50b.eight', 'I15'));
  return busy; }
/* ===== 56-paper.js ===== */
/* ---------- headlines, as paper (SJ-6; Elias, 1 Dec: "like a physical paper, an A4, being unfolded, and when it goes away it gets
   crumpled up again"). Each headline is one A4 sheet, made from Elias's own screenshot (scripts/sheets.py: masthead, headline and
   date as printed; the article itself as grey bars; no photographs). It arrives folded in three, as a letter is, and opens: the
   top third, then the bottom third. When its moment is over it is crushed into a ball and dropped.
   A sheet is switched by two cues, like everything else. Hovering it holds the story; a click opens the article. ---------- */
const PAPERS = [   /* id · from · until · side · place in the pile */
  ['time', '3.test', '3.pltr', 'r', 0], ['reuters-ukr', '3.pltr', '3b', 'r', 0], ['ftm', '3c.ftm', 'I2', 'r', 0],   /* one headline for each sentence. SJ-6c: the author's own piece has its scene (3c), full size, where it sat small at the corner of 3 */
  ['ap-dec', '6b.off', 'I3', 'r', 0], ['guardian', '7.msft', '7b', 'l', 0], ['match', '19b.bill', '20', 'l', 0],
  ['ft-nov', 'I9.bind', '26', 'r', 0, 'sm'], ['ft-jun', '26.sign', '26.resist', 'r', 0], ['nltimes', '26.nov', '27', 'r', 0],   /* SJ-7 A2 */
];
let paperHover = false;
const paperBox = (() => { const d = document.createElement('div'); d.id = 'papers'; $('stage').insertBefore(d, $('box')); return d; })();
const ARW = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9 8h7v7"/></svg>';
PAPERS.forEach(p => { const d = FX.papers.find(q => q.id === p[0]), a = document.createElement(d.url ? 'a' : 'div'); a.className = 'paper ' + p[3] + (p[5] ? ' ' + p[5] : ''); a.dataset.id = d.id; a.style.setProperty('--i', p[4]); a.style.setProperty('--rot', (p[4] % 2 ? 2.2 : -1.6) + 'deg'); a.style.setProperty('--img', `url(${d.file})`);
  if (d.url) { a.href = d.url; a.target = '_blank'; a.rel = 'noopener'; } a.setAttribute('aria-label', `${d.outlet}, ${d.date}: ${d.head}`); a.tabIndex = -1;
  a.innerHTML = `<span class="sheet"><i class="pp t"><u></u></i><i class="pp m"></i><i class="pp b"><u></u></i></span>
    <span class="pcap"><b>${esc(d.outlet)}</b><em>${esc(d.date)}</em>${d.url ? `<i class="go">Read it ${ARW}</i>` : ''}<span class="ph">${esc(d.head)}</span>${d.tr ? `<span class="ptr"><i>Translation</i>${esc(d.tr)}</span>` : ''}${d.own ? `<span class="pown">${esc(d.own)}</span>` : ''}${d.cap ? `<span class="pown">${esc(d.cap)}</span>` : ''}</span>`;
  a.addEventListener('mouseenter', () => { paperHover = true; }); a.addEventListener('mouseleave', () => { paperHover = false; }); a.addEventListener('click', e => e.stopPropagation());
  paperBox.appendChild(a); p.el = a; p.on = false; });
const POLY = ['polygon(0 0,34% 0,67% 0,100% 0,100% 33%,100% 67%,100% 100%,67% 100%,34% 100%,0 100%,0 67%,0 33%)', 'polygon(8% 6%,30% 12%,62% 3%,90% 10%,96% 36%,86% 62%,94% 92%,66% 86%,38% 96%,10% 88%,14% 60%,3% 34%)', 'polygon(22% 20%,38% 14%,60% 22%,78% 16%,84% 40%,74% 58%,82% 80%,62% 74%,44% 84%,24% 76%,28% 56%,16% 40%)', 'polygon(34% 32%,44% 28%,56% 34%,66% 30%,70% 44%,64% 54%,68% 68%,56% 64%,46% 70%,36% 66%,38% 54%,30% 44%)'];
function paperIn(p) { FR.mark('sheet in'); const el = p.el, sh = el.firstElementChild, T = sh.querySelector('.t'), B = sh.querySelector('.b'); el.classList.add('on'); el.tabIndex = 0; el.getAnimations({ subtree: true }).forEach(a => a.cancel());
  if (!INSTANT && started) SFX.play('paper', { delay: ST.rm || !ST.paper ? 0 : .25 });   /* SJ-15: as the fold opens */
  if (ST.rm || INSTANT || !ST.paper) return; const D = 980, rot = `rotate(${p[4] % 2 ? 2.2 : -1.6}deg)`;
  el.animate([{ opacity: 0, transform: `translate(0,70px) scale(.5) rotate(${p[3] === 'l' ? -14 : 14}deg)` }, { opacity: 1, transform: `translate(0,0) scale(1) ${rot}`, offset: .3, easing: 'cubic-bezier(.2,.8,.2,1)' }, { opacity: 1, transform: `translate(0,0) scale(1) ${rot}` }], { duration: D, easing: 'cubic-bezier(.2,.8,.2,1)' });
  T.animate([{ transform: 'rotateX(-178deg)' }, { transform: 'rotateX(-178deg)', offset: .26 }, { transform: 'rotateX(8deg)', offset: .6 }, { transform: 'rotateX(0deg)', offset: .68 }, { transform: 'rotateX(0deg)' }], { duration: D, easing: 'ease-in-out', fill: 'backwards' });
  B.animate([{ transform: 'rotateX(178deg)' }, { transform: 'rotateX(178deg)', offset: .5 }, { transform: 'rotateX(-7deg)', offset: .88 }, { transform: 'rotateX(0deg)' }], { duration: D, easing: 'ease-in-out', fill: 'backwards' });
  el.querySelector('.pcap').animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: D + 200 }); }
function paperOut(p) { FR.mark('sheet out'); const el = p.el, sh = el.firstElementChild; el.tabIndex = -1; if (paperHover && el.matches(':hover')) paperHover = false;
  if (ST.rm || INSTANT || !ST.paper || document.hidden) { el.classList.remove('on'); return; } el.classList.add('going'); el.querySelector('.pcap').style.opacity = '0';
  const a = sh.animate([{ clipPath: POLY[0], transform: 'scale(1) rotate(0deg)', filter: 'brightness(1)' }, { clipPath: POLY[1], transform: 'scale(.86) rotate(-5deg)', filter: 'brightness(.94)', offset: .22 }, { clipPath: POLY[2], transform: 'scale(.6) rotate(9deg)', filter: 'brightness(.84)', offset: .46 }, { clipPath: POLY[3], transform: 'scale(.4) rotate(-12deg)', filter: 'brightness(.74)', offset: .66 }, { clipPath: POLY[3], transform: 'translate(0,340px) scale(.3) rotate(80deg)', filter: 'brightness(.6)', opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.5,0,.7,.4)' });
  a.finished.then(() => { el.classList.remove('on', 'going'); el.querySelector('.pcap').style.opacity = ''; }).catch(() => { el.classList.remove('going'); el.querySelector('.pcap').style.opacity = ''; }); }
let papSig = '';
function paperSync() { let s = ''; PAPERS.forEach(p => { const w = started && !detour && btw(p[1], p[2]); s += w ? 1 : 0; if (w === p.on) return; p.on = w; if (w) paperIn(p); else paperOut(p); });
  if (s !== papSig) { papSig = s; PAPERS.forEach(p => p.el.classList.toggle('under', p.on && PAPERS.some(q => q !== p && q.on && q[3] === p[3] && q[4] > p[4] && !(q[5] || '').includes('low')))); RECT.papers = null; if (s.includes('1')) setTimeout(() => { FR.mark('measure sheets'); RECT.papers = PAPERS.filter(p => p.on).map(p => p.el.getBoundingClientRect()); dirty = true; }, ST.rm || INSTANT ? 30 : 420); else dirty = true; } }
/* ===== 57-coins.js ===== */
/* ---------- coins (SJ-6; SJ-6c; SJ-7, A6). The money is something you see move: when a figure of rents is said, coins leave that
   part of the world and drop into the device's "In"; when the orders are said, coins leave "Out" for the places that are paid.
   SJ-7 (Elias, 2 Dec: “they look a bit weird the way they fly in; they should be smooth and satisfying”). Filmed frame by frame,
   the old flight had four faults: (1) each coin faded to nothing at the end of its path, so it vanished instead of landing;
   (2) one easing ran across keyframes that pinned the distance at 12% and 80%, so it burst out, crawled, and ended flat;
   (3) the discs were flat and never turned; (4) the tray's pulse came once per flight, not once per coin.
   Now each coin: POPS from its place (a tiny burst, the front's recipe at a tenth of the size) and hangs 200 ms; FLIES along one
   curve, spinning two and a half turns, gathering speed (the time-reverse of the site's easing, softened so it never moves more
   than its own width in one picture), growing slightly; and DROPS through a slot in the device's top edge (the flight is clipped
   at that edge, so it never crosses it), LANDS on the In or Out ring light with a ring flash, and ticks the figure by its share.
   At most four coins in the air, evenly spaced; the faint path stays, clipped at the device. Reduced motion or coins off: no
   coins, and the figure changes at the same words as before. ---------- */
const COINS = [   /* cue · from · to · weight (share of the four coins) · colour */
  ['4b.fig', 'R_EUR', 'in', 8, 'rent'], ['I5.apac', 'R_APAC', 'in', 5, 'rent'], ['I5.amer', 'R_AMER', 'in', 3, 'rent'], ['I5.mea', 'R_MEA', 'in', 2, 'rent'], ['10.thin', 'R_CHN', 'in', 1, 'rent'],
  ['17b.imp', 'out', 'TWN', 4, 'capex'], ['17b.imp', 'out', 'MEX', 3, 'capex'], ['17b.imp', 'out', 'VNM', 2, 'capex'],
  /* SJ-7 (R3): place to place, no tray: the world's savings into New York (37); the firms' cash to Wall Street (47), then into campuses (48) */
  ['37.buy', 'R_EUR', 'NYCC', 2, 'capex'], ['37.buy', 'R_APAC', 'NYCC', 2, 'capex'], ['37.buy', 'R_AMER', 'NYCC', 1, 'capex'],
  ['47.loop', 'PLAT', 'NYCC', 4, 'capex'], ['48.brk', 'PLAT', 'D_WI', 2, 'capex'], ['48.brk', 'PLAT', 'D_ABI', 2, 'capex'],
];
const coinBox = (() => { const d = document.createElement('div'); d.id = 'coins'; d.setAttribute('aria-hidden', 'true'); $('stage').appendChild(d); return d; })();
const coinOn = {}; let coinInit = false, coinGen = 0;
const COINPEND = { in: 0, out: 0 }, COINLOG = [], COINFX = [];   /* value still in the air (held back from the figures); the check's log; bursts and trails */
const COINMAX = 4, COINGAP = 260, COINHANG = 200, COINEASE_IN = 'cubic-bezier(.42,0,.72,.62)', COINEASE_OUT = 'cubic-bezier(.28,.38,.58,1)';   /* the site's easing family, reversed for “gathering speed”; softened at the end so no picture jumps more than a coin's width */
function coinPt(k) { if (k === 'in' || k === 'out') { const r = $('ro-' + k).getBoundingClientRect(); return r.width ? { x: r.left + 16, y: r.top + r.height / 2, r } : null; }
  const ll = at(k); if (!ll) return null; const q = P(ll, .01); if (q.ok && !q.hid && q.x > -40 && q.x < W + 40 && q.y > 0 && q.y < H) return { x: q.x, y: q.y };
  return { x: q.x < W / 2 ? -30 : W + 30, y: clamp(q.y, 120, H * .6) }; }   /* a place behind the globe: the coins leave by the side it lies on */
const trayVal = cue => { const t = TRAY_IN.find(q => q[0] === cue) || TRAY_OUT.find(q => q[0] === cue); return t ? t[1] : 0; };
function coinCue(cue) {
  const fl = COINS.filter(c => c[0] === cue), wsum = fl.reduce((a, c) => a + c[3], 0), total = Math.min(COINMAX, fl.reduce((a, c) => a + c[3], 0)), k = fl[0][1] === 'out' ? 'out' : fl[0][2] === 'in' ? 'in' : 'place', val = k === 'place' ? 0 : trayVal(cue);
  /* share the four coins out by weight (at least one each), then lay them out evenly in time */
  let ns = fl.map(c => Math.max(1, Math.round(c[3] / wsum * total))); while (ns.reduce((a, b) => a + b, 0) > total) ns[ns.indexOf(Math.max(...ns))]--;
  const list = []; fl.forEach((c, j) => { for (let i = 0; i < ns[j]; i++) list.push(c); }); const n = list.length, box = RECT.pn ? RECT.pn.boxTop : H - 200, gen = coinGen;
  coinBox.style.clipPath = k === 'place' ? '' : `inset(0 0 ${Math.max(0, H - box)}px 0)`;   /* the slot: nothing of a flying coin shows below the device's top edge */
  let left = val; if (k !== 'place') COINPEND[k] += val;
  list.forEach((c, i) => { const share = i === n - 1 ? left : Math.round(val / n * 100) / 100; left -= share; setTimeout(() => { if (gen === coinGen) coinOne(c, k, share, box, i); }, i * COINGAP); }); }
function coinOne(c, k, share, box, i) {
  const place = k === 'place', tray = place ? coinPt(c[2]) : coinPt(k), far = coinPt(place ? c[1] : k === 'in' ? c[1] : c[2]); if (!tray || !far) { if (!place) COINPEND[k] = Math.max(0, COINPEND[k] - share); return; }
  const slot = place ? tray : { x: tray.x, y: box + 14 }, a = k === 'out' ? slot : far, b = k === 'out' ? far : slot, lift = Math.min(170, 50 + Math.abs(a.x - b.x) * .2);
  const cx = slot.x + (far.x - slot.x) * .3, cy = Math.min(a.y, b.y) - lift, path = `path('M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}')`;
  const len = (() => { let s = 0, px = a.x, py = a.y; for (let j = 1; j <= 24; j++) { const t = j / 24, x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x, y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y; s += Math.hypot(x - px, y - py); px = x; py = y; } return s; })();
  const dur = clamp(len / .58, 760, 1500), col = c[4] === 'capex' ? COL.dollar : COL.rent, t0 = performance.now();
  COINFX.push({ x: a.x, y: a.y, t0, col, burst: true }, { a, b, cx, cy, t0, dur: COINHANG + dur, col, trail: true });
  if (k === 'out') { COINPEND.out = Math.max(0, COINPEND.out - share); coinLand(k, tray, col, true); }   /* Out: the coin leaves the tray, the figure ticks as it goes */
  const e = document.createElement('i'); e.className = 'coin fly ' + c[4]; e.innerHTML = '<b>$</b>'; e.style.offsetPath = path; e.style.offsetRotate = '0deg'; coinBox.appendChild(e);
  const spin = k === 'out' ? -900 : 900, grow = k === 'out' ? .9 : 1.15;
  e.animate([{ offsetDistance: '0%', transform: 'scale(0) rotateY(0deg)' }, { offsetDistance: '0%', transform: 'scale(1.12) rotateY(0deg)', offset: .5 }, { offsetDistance: '0%', transform: 'scale(1) rotateY(0deg)' }], { duration: COINHANG, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
  const an = e.animate([{ offsetDistance: '0%', transform: 'scale(1) rotateY(0deg)' }, { offsetDistance: '100%', transform: `scale(${grow}) rotateY(${spin}deg)` }], { duration: dur, delay: COINHANG, easing: k === 'out' ? COINEASE_OUT : COINEASE_IN, fill: 'forwards' });
  const done = () => { e.remove(); if (place) { COINFX.push({ x: b.x, y: b.y, t0: performance.now(), col, burst: true }); dirty = true; return; } if (k === 'in') { COINPEND.in = Math.max(0, COINPEND.in - share); coinLand(k, tray, col, false, share); } };
  an.finished.then(done).catch(() => e.remove()); }
/* the landing: a small coin on the ring light, a ring flash, and the figure ticks (by the readouts, from COINPEND) */
function coinLand(k, tray, col, leaving, share) { const ro = $('ro-' + k); if (!ro) return; flash(ro, 'land'); const m = document.createElement('i'); m.className = 'coin lander' + (leaving ? ' leave' : ''); m.innerHTML = '<b>$</b>'; ro.appendChild(m);
  const shown = m.offsetWidth > 0, r = (shown ? m : ro).getBoundingClientRect(), tr = $('tray').getBoundingClientRect(); COINLOG.push({ k, share: share || 0, shown, inside: r.left >= tr.left - 1 && r.right <= tr.right + 1 && r.top >= tr.top - 1 && r.bottom <= tr.bottom + 1, t: performance.now() });
  m.animate(leaving ? [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.4) translateY(-10px)', opacity: 0 }] : [{ transform: 'scale(1.35)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: .45 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished.then(() => m.remove()).catch(() => m.remove()); }
/* the bursts and the faint paths, on the see-through layer (52-overlay.js calls this every picture while any is alive) */
function coinTrail() { const now = performance.now(); for (let i = COINFX.length - 1; i >= 0; i--) { const f = COINFX[i]; if (now - f.t0 > (f.burst ? 420 : f.dur + 300)) COINFX.splice(i, 1); } if (!COINFX.length) return false;
  g2.save(); if (RECT.pn) { g2.beginPath(); g2.rect(0, 0, W, RECT.pn.boxTop - 4); g2.clip(); } g2.lineCap = 'round';
  COINFX.forEach(f => { const k = clamp((now - f.t0) / (f.burst ? 420 : f.dur + 300));
    if (f.burst) { const e = EZ(k), fk = 1 - k, gl = g2.createRadialGradient(f.x, f.y, 0, f.x, f.y, 9); gl.addColorStop(0, `rgba(255,248,226,${.9 * fk})`); gl.addColorStop(.45, rgba(SS.C.gold, .7 * fk)); gl.addColorStop(1, rgba(f.col, 0)); g2.fillStyle = gl; g2.beginPath(); g2.arc(f.x, f.y, 9, 0, 6.283); g2.fill();
      g2.lineWidth = SS.w.hair; g2.strokeStyle = rgba(SS.C.gold, .9 * fk); g2.beginPath(); for (let s = 0; s < 4; s++) { const an = .4 + s * 1.5708, r0 = 4 + 4 * e, r1 = r0 + 3 * fk + 1; g2.moveTo(f.x + Math.cos(an) * r0, f.y + Math.sin(an) * r0); g2.lineTo(f.x + Math.cos(an) * r1, f.y + Math.sin(an) * r1); } g2.stroke();
      g2.strokeStyle = rgba(f.col, .75 * fk); g2.beginPath(); g2.arc(f.x, f.y, 3 + 9 * e, 0, 6.283); g2.stroke(); }
    else { const a = Math.sin(Math.PI * k) * .45; g2.setLineDash([1, 6]); g2.lineWidth = SS.w.line; g2.strokeStyle = rgba(f.col, a); g2.beginPath(); g2.moveTo(f.a.x, f.a.y); g2.quadraticCurveTo(f.cx, f.cy, f.b.x, f.b.y); g2.stroke(); g2.setLineDash([]); } });
  g2.restore(); return true; }
function coinSync() { const live = ST.coins && !ST.rm && !INSTANT && started && coinInit && !document.hidden;
  if (!live && (COINPEND.in || COINPEND.out || coinBox.childElementCount)) { coinGen++; COINPEND.in = COINPEND.out = 0; coinBox.textContent = ''; COINFX.length = 0; }   /* a jump, Back, a hidden tab: nothing stays in the air, the figures show the truth */
  const cues = new Set(); COINS.forEach((c, i) => { const o = started && on(c[0]); if (o && !coinOn[i] && live) cues.add(c[0]); if (!o && coinOn[i]) { coinGen++; COINPEND.in = COINPEND.out = 0; } coinOn[i] = o; });
  cues.forEach(coinCue); coinInit = started; }
/* ===== 58-tips.js ===== */
/* ---------- hover-overs for hard words (SJ-6), in both views. The site's own pattern (its tabs' TIP6): a term with a dotted gold
   underline; on a desk, hovering or tabbing to it shows a small card above it; on a phone, a tap opens it and a tap anywhere
   closes it; Escape closes it. The words and their definitions are the script's glossary (63 terms; 15 are the site's own,
   word for word). A term is marked where it first appears in a view, and in every label and panel that uses it.
   A click on a term never moves the story on, and an open card holds auto mode. ---------- */
const TIP = (() => { const d = document.createElement('div'); d.id = 'tip'; d.className = 'tip6'; d.setAttribute('role', 'tooltip'); d.hidden = true; $('stage').appendChild(d); return d; })();
let tipFor = null, tipPinned = false;
const tipOpen = () => !!tipFor;
function showTip(el, pin) { const g = STORY.glossary[el.dataset.d]; if (!g) return; tipFor = el; tipPinned = !!pin;
  TIP.innerHTML = `<b>${esc(tx(g.t))}</b><span>${esc(tx(g.d))}</span>${g.site ? '<em>as on the map</em>' : ''}`; TIP.hidden = false; el.setAttribute('aria-describedby', 'tip');
  const r = el.getBoundingClientRect(), tw2 = TIP.offsetWidth, th = TIP.offsetHeight, above = r.top - th - 10 > 8, x = clamp(r.left + r.width / 2 - tw2 / 2, 8, W - tw2 - 8), y = above ? r.top - th - 10 : r.bottom + 10;
  TIP.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; TIP.classList.toggle('below', !above); TIP.style.setProperty('--ax', Math.round(clamp(r.left + r.width / 2 - x, 14, tw2 - 14)) + 'px'); }
function hideTip() { if (!tipFor) return; tipFor.removeAttribute('aria-describedby'); tipFor = null; tipPinned = false; TIP.hidden = true; }
/* a card opens on hover only when the pointer itself moved onto the word: a word that is typed under a resting pointer opens nothing (and so cannot hold the story) */
document.addEventListener('mousemove', e => { const t = e.target.closest && e.target.closest('dfn.df'); if (t && t !== tipFor && !tipPinned && matchMedia('(hover: hover)').matches) showTip(t, false); }, { passive: true });
document.addEventListener('mouseout', e => { const t = e.target.closest && e.target.closest('dfn.df'); if (t && t === tipFor && !tipPinned && !(e.relatedTarget && t.contains(e.relatedTarget))) hideTip(); });
document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('dfn.df'); if (t && !tipPinned) showTip(t, false); });
document.addEventListener('focusout', e => { const t = e.target.closest && e.target.closest('dfn.df'); if (t && t === tipFor && !tipPinned) hideTip(); });
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('dfn.df'); if (t) { e.stopPropagation(); e.preventDefault(); if (tipFor === t && tipPinned) hideTip(); else showTip(t, true); return; } if (tipFor && !e.target.closest('#tip')) hideTip(); }, true);
/* ===== 59-sj15.js ===== */
/* ---------- SJ-15 · THE LAST POLISH. Small things along the reader's path, each tied to a moment the story already has; nothing here adds
   a screen. Every new sentence is a draft (REVIEW-15.md lists them).
     · the halfway line: standing at the end of step 05, the bar's one calm line reads HALF15 and the first five steps light in a run;
     · a detour dims the globe a little while its case file is open (#dim15), and the file opens with a paper sound;
     · the end card carries the reader's dossier (title, titles, case files, stops, the In and Out trays) and a copy button, before the
       support links (on a phone, where the box must not grow over the source card: two counts in the card's small label, and “Copy”);
       no new visit-counter event (the counting sentence on the start screen stays true as it is);
     · a locked title in the collection is a redacted bar with its step, not a “?”;
     · the insight card and the end each have one sound, started here when their picture comes on;
     · the Sound switch (in the bar, on the start screen): one handler for both. ---------- */
const MSND15 = '<button type="button" class="msnd" data-snd role="switch" aria-checked="false"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="s-on" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="s-off" d="M16 9.500l5 5M21 9.500l-5 5"/></svg><b>Sound off</b></button>';
const HALF15 = '<b>Max:</b> “Halfway. Five steps down, five to go.”';
const stepOf15 = k => { const u = UL.find(q => q.u === keyUnit(k)); return u && STEPS[u.step] && STEPS[u.step].n ? `Step ${STEPS[u.step].n} · ` : ''; };
function dossier15(title) { const L = LV(), n = L.filter(l => got(l[1])).length, cases = CASES.size, allC = Object.keys(EVS).length, stops = STOPS.filter(s => ever(s.at)).length, vin = trayNow(TRAY_IN), vout = trayNow(TRAY_OUT);
  const rows = [[`${n} of ${L.length}`, 'titles'], [`${cases} of ${allC}`, 'case files opened'], [`${stops} of ${STOPS.length}`, 'stops']]; if (vin > 0) rows.push([bn(vin), 'rents followed, a year']); if (vout > 0) rows.push([bn(vout), 'orders followed, a year']);
  const line = rows.map(r => `${r[0]} ${r[1]}`).join(' · ');
  return { rows, line, html: rows.map(r => `<i><u>${esc(r[0])}</u> ${esc(r[1])}</i>`).join(''), text: `My dossier on The Imperial Stack: “${title}” · ${line} · https://eliasrutten.com/imperial-stack/story/` }; }
const SJ15 = (() => {
  const dim = document.createElement('i'); dim.id = 'dim15'; dim.setAttribute('aria-hidden', 'true'); { const f = $('fade'); f.parentNode.insertBefore(dim, f.nextSibling); }
  const hp = document.createElement('p'); hp.id = 'half15'; hp.innerHTML = HALF15; hp.setAttribute('aria-hidden', 'true'); $('says').appendChild(hp);   /* a phone has no calm line in its bar: the halfway line stands at the foot of the box there */
  let idea = false, ended = false, halfSeen = false, halfOn = false;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-snd]'); if (b) { e.stopPropagation(); SFX.toggle(); } });
  SFX.paint();
  return {
    half() { if (halfSeen) return; halfSeen = true; flash($('steps'), 'half15'); SFX.play('close'); },
    tick() { if (!started) return;
      { const hf = $('support').classList.contains('half15'); if (hf !== halfOn) { halfOn = hf; hp.classList.toggle('on', hf); } }
      const io = $('idea').classList.contains('on'); if (io !== idea) { idea = io; if (io && !INSTANT) { SFX.play('insight'); SFX.play('note-9', { delay: .12, gain: .8 }); } }
      const en = $('endcard').classList.contains('on'); if (en !== ended) { ended = en; if (en && !INSTANT) SFX.play('end'); } },
    stat: () => ({ idea, ended, halfSeen }),
  };
})();
window.__sj15 = () => SJ15.stat();
/* ===== 60-start.js ===== */
/* ---------- the start screen (SJ-6, handoff §4.5): the blue globe turning, one window with Elias's own text and its collapsible,
   and one oval bar with the ways in. Story comes first and is the one selected (SJ-6b). SJ-12 (Elias, 3 Dec: “I’d vote for simply
   gutting it and removing the “recommended” thing for max, since it looks ugly anyway”; “I agree with removing the analyst completely”):
   two ways in, the story and the Dashboard (the Circuit), and no Recommended tag.
   SJ-17 (7 Dec): the bar, its line and Begin became two preview boxes, each a way in by itself (below). ---------- */
const START = $('start');
/* 29 Dec 2026 (Elias: the opening screen's main button leads through “The argument in one minute”): on a first visit Max's box opens the map's
   one-minute opening (v2/welcome.js), whose first door is Max. Who has seen or skipped it, or finished the story, goes straight to Max. The same keys as the
   map's own test (index.html, WL), read at the press. isx-via tells the opening that its Skip goes to the four doors, not to the map. */
const argFirst = () => { if (!ONSITE) return false; try { const g = k => localStorage.getItem(k); return !(g('isx-tips-sim') === 'off' || /^(off|toured)$/.test(g('isx-intro') || '') || g('isx-tour') === 'off' || g('imperial-stack:story')); } catch (e) { return true; } };
const goStory = () => { if (!argFirst()) { dive('story'); return; } if (diving || started || PEND) return; try { sessionStorage.setItem('isx-via', String(Date.now())); } catch (e) { /* Skip then goes to the map */ } DOORTO = SITE + '#circuit'; dive('dash'); };
const WAYS = [['story', 'Story'], ['dash', 'Dashboard']];
/* SJ-10b (Elias, 3 Dec: the start screen “should also explain that there's more beyond just the story … what is to be found where”):
   the five tabs, in the site's own words (its entry screens), drafts */
const ELSE = [['#circuit', 'The Circuit (the Dashboard)', 'The whole loop on one live globe, in ten steps: click any country for its figures, or switch on the layers.'],
  ['#simulator', 'The imperial machinery', 'How Washington manages the loop at home: work the levers yourself in the Scott Bessent Simulator, at one of three levels.'],
  ['#profit', 'The order', 'The world order that pays its profit to the centre: how it grew from 1995, and why it is splitting in two.'],
  ['#imperial-arm', 'The imperial arm', 'Fourteen cases where Washington reached into another country’s economy, from Starlink over Ukraine to Huawei, Nexperia and the court in The Hague.'],
  ['#elite-network', 'The elite network', 'Who stands behind it: the officials, firms and owners through whom Washington’s reach is organised, and how much of their revenue comes from abroad.']];   /* SJ-6b: Story first and chosen (Elias, 1 Dec) */
let wayNow = 'story';
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const withDfn = (t, list) => { let o = '', p = 0; list.slice().sort((a, b) => a[0] - b[0]).forEach(d => { o += esc(t.slice(p, d[0])) + df(d[2], t.slice(d[0], d[1])); p = d[1]; }); return o + esc(t.slice(p)); };
function fillStart() { const s = STORY.start, more = tx(s.more), cut = more.indexOf(' If you find this work useful'), body = cut > 0 ? more.slice(0, cut) : more, ask = cut > 0 ? more.slice(cut + 1) : '';
  const mins = w => Math.max(1, Math.round(w / 150 + .5));   /* about what a reader who presses takes: 10 minutes (auto mode: 10) */
  /* SJ-11 (F1; Elias, 3 Dec: the collapsibles “sit outside of the text box when not on fullscreen”). The cause: #start is a column with a
     height limit; when it ran out of room the column squeezed the window (min-height 0), the open collapsibles kept their own height, and
     the window, not clipping, let them spill over the bar below. Now the window holds a scroll room of its own (.sscroll) for the intro and
     both collapsibles; the kicker and the heading stay put, and nothing below the window ever moves out of view. See sj11.css */
  START.innerHTML = `<div class="swin">
      <p class="skick">The Imperial Stack · The Circuit</p>
      <h1>${esc(tx(s.head))}</h1>
      <div class="sscroll" tabindex="-1">
      <p class="sintro">${esc(tx(s.intro))}</p>
      <details class="smore"><summary><span>${esc(tx(s.more_head))}</span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div><p>${withDfn(body, s.more_dfn || [])}</p>${ask ? `<p class="sask">${esc(ask)} <a href="${FX.links.support}" target="_blank" rel="noopener">Support this work ${ARW}</a></p>` : ''}</div></details>
      <details class="smore selse"><summary><span>What else is here</span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div><p>The story is one way in. Behind it the map has five tabs, each one press away, to explore at your own pace:</p><ul class="stabs">${ELSE.map(([h, t, l]) => `<li><a href="${SITE}${h}" target="${MAPT}" rel="noopener"><b>${esc(t)}</b>${ARW}</a><span>${esc(l)}</span></li>`).join('')}</ul></div></details>
      </div>
    </div>
    <p class="stitle">${esc(tx(s.title))}</p>
    ${doors(s, mins)}
    <div class="srow">${(() => { try { return localStorage.getItem('sj-skiptip') === '0'; } catch (e) { return false; } })() ? '' : '<p class="sskip" id="sskip"><span>It reads best in order; skip anywhere you like with <b>Moments</b> or the step tabs.</span><button type="button" aria-label="Dismiss this tip">×</button></p>'}</div>
    <p class="sfoot">${esc(tx(s.foot))}</p>
    <p class="sbuilt">Built by one person: about ${COUNTS.hours} hours in the ${COUNTS.days} days to ${COUNTS.to}.${ONSITE ? ' Visits are counted without cookies, to see how many readers begin the story, how far they get, and which article, subscribe, coffee and share buttons are pressed.' : ''}</p>
    <p class="sback"><a class="sbk1 cta6b cta6-th" data-an="start-thesis" href="${COUNTS.thesis}" title="A preliminary version of the thesis. The full thesis is coming soon." target="_blank" rel="noopener">${SSL}<span>Read the preliminary thesis</span></a><a class="sbk2 cta6b cta-cup" data-an="start-bmc" href="${BMC}" target="_blank" rel="noopener"><span class="cup" aria-hidden="true">☕</span><span>Buy me a coffee</span></a></p>
    <p class="slinks"><a href="${FX.links.mistake}" target="_blank" rel="noopener">Spotted a mistake? Tell me</a></p>
    <p class="srights">© 2026 Elias Rutten. To reuse any part of this, ask Elias first: <a href="https://eliasrutten.com/#contact" target="_blank" rel="noopener">eliasrutten.com/#contact</a>.</p>`;
  /* the scroll room's foot fades while there is more below */
  { const sc = START.querySelector('.sscroll'), mk = () => sc.classList.toggle('more', sc.scrollHeight - sc.scrollTop - sc.clientHeight > 2); sc.addEventListener('scroll', mk, { passive: true }); START.querySelectorAll('.smore').forEach(d => d.addEventListener('toggle', () => requestAnimationFrame(mk))); addEventListener('resize', mk); requestAnimationFrame(mk); }
  /* an opened collapsible is brought into view inside the window's scroll room */
  START.querySelectorAll('.smore').forEach(d => d.addEventListener('toggle', () => { if (!d.open) return; const sc = START.querySelector('.sscroll'); if (!sc || sc.scrollHeight <= sc.clientHeight) return; const top = d.offsetTop - sc.offsetTop; if (top < sc.scrollTop || top > sc.scrollTop + sc.clientHeight - 60) sc.scrollTo({ top: Math.max(0, top - 4), behavior: ST.rm ? 'auto' : 'smooth' }); }));
  /* SJ-17: a box is pressed: the story dives in and begins; the Dashboard dives in and the map opens on this page. A new tab or window
     asked for by the reader (a middle click, Ctrl or Cmd) is left to the browser; off the site the map opens by its plain link (a page in
     a frame may not open windows by script). */
  $('sbegin').addEventListener('click', e => { e.stopPropagation(); goStory(); });
  $('sopen').addEventListener('click', e => { e.stopPropagation(); if (!ONSITE || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); dive('dash'); });
  /* EN-4: the order and the Machinery, and the tabs, go to the map on this page, through the same fade as the Dashboard */
  START.querySelectorAll('a.sgo').forEach(a => a.addEventListener('click', e => { e.stopPropagation(); if (!ONSITE || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); DOORTO = a.href; dive('dash'); }));
  START.__go = goStory;   /* Enter or Space on the start screen, with nothing focused: the story */
  arrive(); }
/* SJ-17 (Elias, 7 Dec: “there should be a small preview, where you can feel like you "enter" the world … when you click the box the
   transition 'dives' you into this world. The same for the dashboard. Beneath the boxes should be a small amount of text explaining what
   they should expect”): one box a way in, its still taken from the live page (scripts/portal-stills.js), the chip naming it, “Enter ›”
   on hover or focus; under it the text (B2, B3: drafts) and what it costs. The ids stay: #sbegin is the story, #sopen the map. */
/* the sound switch belongs to the story: it sits on the story's own line of what it costs (a row of its own pushed the collapsibles out of the window at 1366 × 768) */
const SND = '<button type="button" id="ssnd" class="ssnd" data-snd role="switch" aria-checked="false" aria-label="Sound"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="s-on" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="s-off" d="M16 9.500l5 5M21 9.500l-5 5"/></svg><b>Sound off</b></button>';
const storyMeta = n => argFirst() ? `The argument first · then ${n} minutes` : `All ten steps · about ${n} minutes`;
/* back by the browser's Back, on a page kept in memory: the line under Max's box says what a press does now */
addEventListener('pageshow', e => { const m = $('sd-story-m'); if (!e.persisted || !m) return; m.textContent = storyMeta((m.textContent.match(/(\d+) minutes/) || [0, 20])[1]); const p = START.querySelector('.ps-txt em'); if (p) p.textContent = m.textContent.replace(/^.*·\s*/, '').trim(); });
function portal(k, l, s, mins, extra) { const st = k === 'story', id = 'sd-' + k, img = st ? 'portal-story' : 'portal-dash';
  const txt = tx(s[k]).replace(/^\*\*[^*]+\*\*\s*·\s*/, ''), meta = st ? storyMeta(mins(STORY.words.max)) : ONSITE ? 'The full map, on this page' : 'Opens the live map in a new tab';
  const inner = `<span class="spic"><picture><source media="(max-width: 640px)" srcset="img/${img}-ph.jpg"><img src="img/${img}.jpg" alt="" width="880" height="495" decoding="async"></picture></span>`
    + `<span class="schip"><span class="sp">${st ? `<img src="img/max-${ST.pic}-face.jpg" alt="">` : ic('all', 16)}</span><b>${l}</b><span class="sx"> · ${st ? 'with Max Moat' : 'the Circuit, live'}</span></span>`
    + `<span class="senter" aria-hidden="true"><span>Enter</span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.500 5.500L16 12l-6.500 6.500"/></svg></span>`;
  return `<div class="sway">${st ? `<button type="button" id="sbegin" class="sport" data-w="story" aria-describedby="${id} ${id}-m">${inner}</button>`
    : `<a id="sopen" class="sport" data-w="dash" href="${FX.links.map}" target="${MAPT}" rel="noopener" aria-describedby="${id} ${id}-m">${inner}</a>`}<div class="sdx"><p id="${id}">${esc(txt)}</p><div class="smrow"><span class="smeta" id="${id}-m">${esc(meta)}</span>${extra}</div></div></div>`; }

/* EN-4 phase 3 (Elias, 14 Dec: “I like door option 2 the best, but I also am missing the circuit view from it … perhaps it is possible to have the
   circuit spinning in the background in such a close up that it looks impressive and you see the flows”). The start screen's two boxes become a
   route: 1 · the story with Max (the box stays: its picture, its dive, #sbegin), then 2 · the order with Elias or 3 · the Machinery with T. Bill,
   then the tabs to explore alone; and one button, always in view, straight to the Circuit (#sopen, the Dashboard's fade). The globe behind turns
   close in, with every flow drawn (26-camera.js, 22-flows.js). Copy: drafts (EN-4 report). */
let DOORTO = '';
const ARWD = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
function doors(s, mins) {
  const g = (k, n, who, img, line, meta, href) => `<a class="sgo sdoor" href="${href}" target="${MAPT}" rel="noopener" data-door="${k}"><span class="snum">${n}</span><span class="sface"><img src="img/${img}" alt="" decoding="async"></span><span class="sdt"><b>${esc(who[0])}</b><small>with ${esc(who[1])}</small><span class="sdl">${esc(line)}</span><span class="smeta">${esc(meta)}</span></span></a>`;
  const T = ELSE.map(([h, n]) => `<a class="sgo stab" href="${SITE + h}" target="${MAPT}" rel="noopener">${esc(n.replace(/ \(the Dashboard\)$/, ''))}</a>`).join('');
  return `<div class="sroute" role="group" aria-label="The ways in, in the order I recommend">
    <div class="sr1"><p class="sstep"><span class="shere">Start here</span></p>${portal('story', 'Story', s, mins, SND)}</div>
    <svg class="sfork" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 C 40 100, 50 34, 100 34 M0 100 C 40 100, 50 166, 100 166"/><circle cx="2" cy="100" r="3"/></svg>
    <div class="sr2"><p class="sstep">Then 2 or 3</p>
      ${g('order', 2, ['The order', 'Elias Rutten'], 'door-elias.webp', 'History and world politics: from Britain’s empire to today’s interregnum.', 'About 18 minutes', SITE + '#profit')}
      ${g('mach', 3, ['The Machinery', 'T. Bill'], 'door-tbill.webp', 'How Washington steers the flows.', 'Four decisions', SITE + '#simulator')}</div>
    <div class="sr3"><p class="sstep">Then explore alone</p><nav class="stabs" aria-label="The tabs">${T}</nav></div>
  </div>
  <div class="sown"><p class="scirc"><b>The Circuit</b> · where the dollar goes today: who sells to America, who lends back to it, and where the profits end up.</p>
    <a id="sopen" class="sport sownb" data-w="dash" href="${FX.links.map}" target="${MAPT}" rel="noopener"><span class="spic" aria-hidden="true"><img src="img/portal-dash.jpg" alt="" width="880" height="495" decoding="async"></span><span>Explore on my own</span>${ARWD}</a></div>`;
}
/* SJ-17, the dive: a copy of the pressed box's still is laid over the whole screen, clipped to the box's own window, and the window
   opens to the full screen while the still inside grows from the box's picture to the screen's (900 ms, cubic-bezier(.7,0,.2,1)); the
   rest of the start screen fades and recedes. The story begins inside the press (full screen is only granted there), so its first scene
   and the camera's flight build under the still, which then fades (from about 960 ms, over 420 ms). The Dashboard's dive ends on the
   map's address. Only the window's clip, transform and opacity move. Reduced motion: no dive. */
let diving = false, DIVEA = [], diveHold = 0;
/* BF-1 (Elias, 12 Dec: “a pixelated version of the story first”): the boxes' stills are 880 px wide and the dive stretches one over the whole screen and
   zooms it. The dive uses a full-size copy of the same picture (img/portal-*-hd.jpg), fetched quietly once the start screen has settled;
   if it has not arrived by the press, the small one is used as before. */
const HDIMG = {};
const hdOf = src => src.replace(/\.jpg(\?.*)?$/, '-hd.jpg');
function warmHd() { START.querySelectorAll('.sport .spic img').forEach(im => { const u = hdOf(im.currentSrc || im.src); if (HDIMG[u]) return; const x = new Image(); x.decoding = 'async'; x.src = u; HDIMG[u] = x; if (x.decode) x.decode().catch(() => 0); }); }
setTimeout(warmHd, 2400);
/* LS-1 (A1), the bug Elias saw (“the beginning of the story, Count of Palo Alto, with the overlay of the introduction screen”, at random, on the
   Story box only): the two boxes are on the page before the page has finished starting (the fonts are still on their way on a first visit or a slow
   line). A press in that gap started the story, and the page's last start-up lines then switched the start screen back on over it. Now a press
   that comes early is kept (the box shows it was pressed) and the dive runs the moment the page is ready; 90-boot.js no longer switches the
   start screen on a second time. PEND is the box waiting. */
let PEND = '';
const diveReady = () => { if (!PEND) return; const k = PEND; PEND = ''; START.querySelectorAll('.sport.swait').forEach(b => { b.classList.remove('swait'); b.removeAttribute('aria-busy'); }); dive(k, true); };
/* LS-1 (A2): full screen is asked inside the press and changes the window's size a moment later. The dive measured the box before that change and
   flew to a screen that no longer existed, while the page laid itself out again under it. The dive now waits for the new size (at most 700 ms; at
   once where full screen is refused, already on, or not offered) and measures then. */
const afterFs = fn => { if (!FS.can() || FS.is()) { fn(); return; } let did = false; const go = () => { if (did) return; did = true; document.removeEventListener('fullscreenchange', go); document.removeEventListener('webkitfullscreenchange', go); document.removeEventListener('fullscreenerror', go); requestAnimationFrame(() => requestAnimationFrame(fn)); };
  document.addEventListener('fullscreenchange', go); document.addEventListener('webkitfullscreenchange', go); document.addEventListener('fullscreenerror', go); setTimeout(go, 700); FS.enter(); };
/* LS-1 (A2), one continuous scene (Elias, 12 Dec). Before: the box's still grew over the screen, a SECOND still of the same picture settled sharp for a
   second, and that one was cross-faded onto a story that had been running out of sight for 1.9 s (a camera mid-flight, a line half typed): three layers
   and two swaps. Now the story's dive has one layer and no swap that can be seen: the box's own picture opens to the screen and falls forward out of
   focus (0–900 ms, as before), and what it dissolves into (from 560 ms) is the live globe itself, already on its flight to the first scene; the device
   and the first line arrive as the story's own. The story starts at 480 ms, when the window is nearly open, so its start no longer shares the first
   pictures of the dive. ?dv=old keeps the two-still dive (for the before-and-after measurement).
   NO BLUR, anywhere in the dive (measured on Elias's laptop, 12 Dec, built-in graphics, the live dive at 1440 × 900): with its blurs the dive drew 13 pictures
   a second, with frames of 130 to 430 ms; the same dive with the blurs taken out drew 42, and the main thread was idle in both. An animated blur over the
   whole screen is redrawn by the graphics chip for every picture; nothing else in the dive costs anything. The zoom and the fade stay; the
   out-of-focus look and the dimming go. diveHold: the story's own sharpness control does not count the dive's pictures (it had answered the dive's late frames by
   drawing the whole story at 85 % from then on).
   The Dashboard's dive ends on another page (the map), so it keeps its landing still until the address changes. */
const DV = Q.get('dv') || '';
function dive(k, late) {
  if (diving || started || PEND) return; const box = START.querySelector(`.sport[data-w="${k}"]`), story = k === 'story';
  if (story && !late) SFX.begin();   /* the press is what lets sound start: asked here, inside it */
  if (story && !window.__ready) { PEND = k; if (!ST.rm) FS.enter(); if (box) { box.classList.add('swait'); box.setAttribute('aria-busy', 'true'); } return; }
  const go = () => { if (story) begin(); else location.href = DOORTO || FX.links.map; };
  if (ST.rm || !box || !box.animate) { if (story) FS.enter(); go(); return; }
  diving = true; finishArrival();
  const run = DV === 'dive' || DV === 'old' ? plunge : fadeGo;   /* EN-1, 13 Dec: the fade is the way in; ?dv=dive keeps the dive */
  if (story) afterFs(() => run(k, box, go)); else run(k, box, go); }
/* EN-1, 13 Dec (Elias, on his phone: the dive into the Dashboard “doesn't really work”; “the simpler option is to just do a fade out fade in for both
   the story and the dashboard”). Both boxes now fade: the start screen goes dark (380 ms); the story starts under the dark, which then lifts (520 ms);
   the Dashboard changes address while dark and the map page lifts its own dark once it is ready (imperial-stack/index.html, isx-door). The dive
   (plunge, below) is kept whole behind ?dv=dive. Reduced motion: no fade, as before. */
function fadeGo(k, box, go) {
  const story = k === 'story', v = document.createElement('div'); v.id = 'sfade'; v.setAttribute('aria-hidden', 'true'); document.body.appendChild(v);
  let went = false, dk = false, ended = false, wd = 0;
  const done = () => { if (ended) return; ended = true; clearTimeout(wd); diveHold = performance.now() + 700; v.remove(); DIVEA = []; diving = false; };
  const goOnce = () => { if (went) return; went = true; try { go(); } catch (e) { try { console.error('fade: start failed', e); } catch (x) { /* none */ } done(); } };
  const dark = () => { if (dk) return; dk = true; v.style.opacity = '1';
    if (!story) { try { sessionStorage.setItem('isx-door', String(Date.now())); } catch (e) { /* the map then simply opens */ } goOnce(); wd = setTimeout(done, 5000); return; }
    goOnce(); requestAnimationFrame(() => requestAnimationFrame(() => { const b = v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }); DIVEA = [b]; b.finished.then(done, done); }));
    wd = setTimeout(done, 2000); };
  const a = v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); DIVEA = [a];
  a.finished.then(dark, dark); setTimeout(dark, 700); }
function plunge(k, box, go) {
  const story = k === 'story', live = story && DV !== 'old';
  const win = box.querySelector('.spic').getBoundingClientRect(), im0 = box.querySelector('.spic img'), r0 = im0.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const cover = (w, h, nw, nh, px, py) => { const z = Math.max(w / nw, h / nh), cw = nw * z, ch = nh * z; return { x: (w - cw) * px, y: (h - ch) * py, w: cw }; };
  const nw = im0.naturalWidth || 880, nh = im0.naturalHeight || 495, pos = getComputedStyle(im0).objectPosition.split(' ').map(v => parseFloat(v) / 100);
  const a = cover(r0.width, r0.height, nw, nh, pos[0], pos[1]), b = cover(W, H, nw, nh, .5, .5), z = a.w / b.w;
  const tx0 = r0.left + a.x - b.x * z, ty0 = r0.top + a.y - b.y * z;
  const d = document.createElement('div'); d.id = 'sdive'; d.setAttribute('aria-hidden', 'true');
  const im = document.createElement('img'); im.alt = ''; { const u0 = im0.currentSrc || im0.src, hx = HDIMG[hdOf(u0)]; im.src = hx && hx.complete && hx.naturalWidth ? hx.src : u0; } d.appendChild(im); document.body.appendChild(d);
  const pc = (v, of) => (100 * v / of).toFixed(3) + '%', ins = `inset(${pc(win.top, H)} ${pc(W - win.right, W)} ${pc(H - win.bottom, H)} ${pc(win.left, W)} round 16px)`;
  /* Elias, 10 Dec: a zoom-through (Material's container transform, Apple's App Store card). Going in (0–900 ms): the box's window opens to
     the screen while the still inside keeps falling forward past full size, blurring and dimming; the start screen shrinks back and blurs. */
  const IN = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.16,1,.3,1)', A = [], an = (el, kf, o) => { const x = el.animate(kf, { fill: 'both', ...o }); A.push(x); return x; };
  an(d, [{ clipPath: ins }, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }], { duration: 620, easing: IN });
  an(im, [{ transform: `translate(${tx0}px,${ty0}px) scale(${z})` }, { transform: `translate(${-W * .2}px,${-H * .2}px) scale(1.4)` }], { duration: 900, easing: 'cubic-bezier(.5,0,.75,0)' });
  const out = an(d, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 560, easing: 'ease-in' });
  [...START.children].forEach(e => an(e, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 520, easing: IN }));
  DIVEA = A;
  /* the clean-up is set up BEFORE the story starts, never after it, and a timer runs it whatever the animations do (they can be held or lost when the
     page is busy or in the background); an error in the story's start cannot leave a layer of the dive over a running story (Sonnet, BF-1) */
  let ended = false, went = false, wd = 0, land = null;
  const done = () => { if (ended) return; ended = true; diveHold = performance.now() + 700; clearTimeout(wd); d.remove(); if (land) land.remove(); A.forEach(x => { try { x.cancel(); } catch (e) { /* gone */ } }); DIVEA = []; diving = false; document.body.classList.remove('diving'); };
  const goOnce = () => { if (went) return; went = true; try { go(); } catch (e) { try { console.error('dive: start failed', e); } catch (x) { /* none */ } if (story) done(); } };
  if (live) {
    out.finished.then(done, done); wd = setTimeout(done, 1500); setTimeout(goOnce, 480);
    return; }
  /* landing on a still (520–1500 ms): the scene's still comes up from too close and out of focus and settles sharp. The Dashboard then changes address
     under it; ?dv=old fades it onto the story as before */
  land = document.createElement('div'); land.id = 'sland'; land.setAttribute('aria-hidden', 'true'); const li = document.createElement('img'); li.alt = ''; li.src = im.src; land.appendChild(li);
  document.body.insertBefore(land, d);
  an(land, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 520, easing: 'ease-out' });
  const settle = an(li, [{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 980, delay: 520, easing: OUT });
  document.body.classList.add('diving');
  if (story) {
    settle.finished.then(() => { document.body.classList.remove('diving'); d.remove(); const f = land.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: 'ease-out', fill: 'forwards' }); A.push(f); f.finished.then(done, done); }, done);
    wd = setTimeout(done, 3200); setTimeout(goOnce, 640); }
  else { settle.finished.then(goOnce, goOnce); wd = setTimeout(goOnce, 2600); } }
/* back from the map by the browser's Back: a page kept whole in its memory comes back with the dive still over it */
addEventListener('pageshow', e => { if (!e.persisted) return; PEND = ''; DIVEA.forEach(a => a.cancel()); DIVEA = []; ['sdive', 'sland', 'sfade'].forEach(x => { const d = $(x); if (d) d.remove(); }); diving = false; document.body.classList.remove('diving'); });

/* SJ-17 (Elias, 7 Dec: “The text on the initial screen should also come in with an aesthetically pleasing and elegant manner”): on the first
   fill only, about two seconds. The kicker fades and rises; the heading's words rise out of a mask, 55 ms apart; the intro comes in line by
   line (its words grouped by their line, 80 ms a line, then unwrapped back to plain text); then the collapsibles, the title line, the two
   boxes, their texts and the foot. Any press, key or scroll finishes it at once; reduced motion shows it whole. Opacity and transform
   only; the words stay in the page for a screen reader throughout. */
let arrived = false, ARR = [];
const finishArrival = () => { const a = ARR; ARR = []; a.forEach(x => { try { x.finish(); } catch (e) { /* gone */ } }); };
function arrive() {
  if (arrived) return; arrived = true; if (ST.rm || !START.animate) return;
  const EO = 'cubic-bezier(.2,.8,.2,1)', q = s => START.querySelector(s), qa = s => [...START.querySelectorAll(s)];
  const add = (el, kf, delay, dur) => { if (!el) return null; const an = el.animate(kf, { duration: dur, delay, easing: EO, fill: 'backwards' }); ARR.push(an); return an; };
  const up = (px, sc) => [{ opacity: 0, transform: `translateY(${px}px)${sc ? ` scale(${sc})` : ''}` }, { opacity: 1, transform: 'none' }];
  const wrap = (el, cls) => { const t = el.textContent; el.innerHTML = t.split(/(\s+)/).map(w => /^\s*$/.test(w) ? w : cls === 'am' ? `<span class="am"><span>${esc(w)}</span></span>` : `<span class="aw">${esc(w)}</span>`).join(''); return t; };
  const back = (el, t, ans) => Promise.all(ans.map(x => x.finished)).then(() => { el.textContent = t; }, () => { el.textContent = t; });
  add(q('.skick'), up(6), 0, 420);
  const h = q('#start h1'); if (h) { const t = wrap(h, 'am'); back(h, t, [...h.querySelectorAll('.am > span')].map((w, i) => add(w, [{ transform: 'translateY(105%)' }, { transform: 'none' }], 120 + i * 55, 640))); }
  const it = q('.sintro'); if (it) { const t = wrap(it, 'aw'); let top = null, line = -1;
    back(it, t, [...it.querySelectorAll('.aw')].map(w => { if (w.offsetTop !== top) { top = w.offsetTop; line++; } return add(w, up(8), 420 + line * 80, 520); })); }
  qa('.swin .smore').forEach((e, i) => add(e, up(6), 820 + i * 90, 460));
  add(q('.stitle'), up(6), 1000, 460);
  qa('.sway .sport').forEach((e, i) => add(e, up(16, .985), 1120 + i * 100, 680));
  qa('.sroute .sdoor, .sroute .sr3, .sown').forEach((e, i) => add(e, up(10), 1220 + i * 90, 560));
  qa('.sway .sdx').forEach((e, i) => add(e, up(6), 1380 + i * 100, 460));
  qa('#start > .srow, #start > .sfoot, #start > .sbuilt, #start > .sback, #start > .slinks, #start > .srights').forEach((e, i) => add(e, up(4), 1620 + i * 40, 440));
  let done = false; const stop = () => { if (done) return; done = true; ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(k => removeEventListener(k, stop, true)); START.removeEventListener('scroll', stop, true);
    finishArrival(); const sc = q('.sscroll'); if (sc) sc.dispatchEvent(new Event('scroll')); };   /* the scroll room's fade, measured on the settled text */
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(k => addEventListener(k, stop, { capture: true, passive: true })); START.addEventListener('scroll', stop, { capture: true, passive: true });
  Promise.all(ARR.map(x => x.finished)).then(stop, stop); }
/* SJ-10c: what the story counts, once per visit each, only on the site and only if the counter's script loaded (the page works without
   it): which way in was taken, reaching the score, reaching the end, and the plea's two buttons. One event name, story, one property, step.
   SJ-11: start-sub became start-thesis (the button now opens the preliminary thesis); plea-share added (the plea window's Share, no platform recorded) */
const ANA = (() => { const s = new Set(); return k => { if (!ONSITE || s.has(k)) return; s.add(k); try { if (window.umami && typeof umami.track === 'function') umami.track('story', { step: k }); } catch (e) { /* counter blocked or failing */ } }; })();
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#start [data-an]'); if (a) ANA(a.dataset.an); }, true);
function begin(v, quiet) { wayNow = 'story'; started = true; SFX.begin(); if (!quiet) ANA('begin-story');   /* SJ-12: one guide; v (the old view) is ignored */ document.body.classList.remove('prestart'); START.inert = true; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();   /* the start screen is gone: nothing on it can still be pressed by a key */ everOn = false; seenU.clear(); KP = 0; KR = 0; INSTANT = true; instN = 4; hideTip(); closePops();
  box.classList.remove('away'); if (quiet) return; enterUnit(0, { now: true }); const c = UL[0].cams[0]; if (c) flyTo(c.y - 6, ST.rm ? 0 : 1500, ease); }
/* the start screen's “Continue”: there only while a place is kept */
function paintCont() { const old = $('scont'); if (old) old.remove(); const p = PLACE.get(), h = START.querySelector('.sr1'); if (!p || !h) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'scont'; b.innerHTML = `<span><b>Continue</b>${p.s ? ' · step ' + esc(p.s) : ''}${p.t ? ' · ' + esc(p.t) : ''}</span>${ARWD}`;
  b.addEventListener('click', e => { e.stopPropagation(); if (diving || started || PEND || !window.__ready) return; if (ST.rm) { FS.enter(); PLACE.resume(); return; } diving = true; finishArrival(); FS.enter(); fadeGo('story', null, () => PLACE.resume()); }); if (PH) START.querySelector('.sown').before(b); else h.appendChild(b); }
function toStart() { PLEA.drop(); started = false; START.inert = false; PAUSED = false; document.body.classList.remove('paused'); document.body.classList.add('prestart'); closePops(); hideTip(); detour = false; LINE.clear(); shownKey = ''; hold = null; casc = null; sil = null; U = 0; PG = 0; KP = 0; INSTANT = true; instN = 4;
  flyTo(0, ST.rm ? 0 : 1400, ease); box.classList.add('away'); dirty = true; barKey = ''; }
/* SJ-11b (Elias, 3 Dec): the top bar's “Start screen” key. It asked twice, because it wiped the reader's place; since 31 Dec the place is kept
   (PLACE) and the start screen offers “Continue”, so one press goes */
{ const b = $('tostart'); b.addEventListener('click', e => { e.stopPropagation(); b.blur(); toStart(); paintCont(); });
  const x = document.createElement('button'); x.type = 'button'; x.id = 'toown'; x.title = 'Go to the map. Your place in the story is kept'; x.setAttribute('aria-label', 'Explore on my own: go to the map. Your place in the story is kept');
  x.innerHTML = '<span>Explore on my own</span>' + ARWD; b.after(x); x.addEventListener('click', e => { e.stopPropagation(); PLACE.leave(); });
  window.__tostart = () => b.click(); }

/* SJ-8 (T3): the start screen's tip can be dismissed, and stays dismissed */
document.addEventListener('click', e => { const b = e.target.closest('#sskip button'); if (!b) return; const p = $('sskip'); if (p) p.remove(); try { localStorage.setItem('sj-skiptip', '0'); } catch (x) { /* no storage */ } });

/* SJ-11 (F2): a phone held sideways (844 × 390) has no room for the device and the story under it: everything ran off the top. The story asks
   for the phone upright, and offers the map, which has its own sideways layout. Draft copy */
{ const t = document.createElement('div'); t.id = 'turn'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Turn your phone upright');
  t.innerHTML = `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="15" y="5" width="18" height="34" rx="4"/><path d="M21 34h6"/><path d="M38 20a14 14 0 0 1-4 14M36 36l-2-2 2.5-1.5"/></svg><b>Turn your phone upright</b><p>The story is laid out for a phone held upright.</p><a href="${FX.links.map}" target="${MAPT}" rel="noopener">Open the map instead ${ARW}</a>`;
  document.body.appendChild(t); }
/* ===== 70-frame.js ===== */
/* ---------- one picture (SJ-6).
   Three kinds of work, kept apart, and each done only when it is needed:
   · what depends on WHERE the camera is (labels, the see-through layer): only when the camera moved or a cue fired;
   · what depends on WHICH CUE the story has reached (panels, land lights, flows, papers, coins): only when that changes;
   · what depends on TIME (a figure rolling up, a drawing coming in): small, and only while it runs.
   The letters are in none of them: the browser's animation engine runs them (line.js).
   Every layer can be timed and switched off from the bench settings (80-check.js): that is how a slow layer is found. ---------- */
let LANDED = null; /* SJ-7: the last long hop that landed, and when (arrival theatre) */
let offNow = [0, OFFY], yd = 0, tw = null, last = performance.now(), free = false, lastSeg = '', fovNow = FOV0, lastY = -1e9, PS = null, lastFade = -1, barKey = '', instN = 0, rest = 0, projKey = 0, typingWas = false, CUEK = [], CUEI = -1;
const OFF = { ov: false, tags: false, flows: false, panels: false }, PROF = { on: false, n: 0, t: {}, worst: 0, worstAt: '' };
/* SJ-6b: a layer that throws must not stop the picture. Before, one error anywhere in a picture's work ended the loop for good:
   the letters (run by the browser) went on, but the camera, the cues, the drawings and the countdowns all stood still. Now each
   layer is guarded, the loop is asked for its next picture first, and the error is kept for the motion check to report */
const ERRS = [], LOOP = { n: 0 };
/* SJ-8 (T16): each error keeps the scene it happened in and the first lines of its stack, so a pasted line points at the code */
const ERRL = [];
const guard = (k, e) => { const at = (typeof UL !== 'undefined' && UL[U]) ? UL[U].u : '-', m = k + ' @' + at + ': ' + String((e && e.message) || e).slice(0, 140);
  if (!ERRS.includes(m) && ERRS.length < 12) { ERRS.push(m); ERRL.push({ m, stack: String((e && e.stack) || '').split('\n').slice(0, 6).join(' ⏎ '), K: typeof KP !== 'undefined' ? KP : null, KR: typeof KR !== 'undefined' ? KR : null }); }
  if (ERRS.length < 4) console.warn('layer ' + k, e); };
const prof = (k, f) => { const rf = typeof FR !== 'undefined' && FR.on, a = PROF.on || rf ? performance.now() : 0; try { f(); } catch (e) { guard(k, e); } if (!PROF.on && !rf) return; const d = performance.now() - a; if (rf) FR.lay(k, d); if (!PROF.on) return; PROF.t[k] = (PROF.t[k] || 0) + d; if (d > PROF.worst) { PROF.worst = d; PROF.worstAt = k; } };
const cueIx = K => { let a = 0, b = CUEK.length; while (a < b) { const m = (a + b) >> 1; if (CUEK[m] <= K) a = m + 1; else b = m; } return a; };
/* ---------- the bar along the bottom: Back, the steps, Auto, Pause, letter size, Next (drawn as the live site draws its own bar) ---------- */
function buildBar() { $('steps').innerHTML = STEPS.map((s, i) => s.hide ? '' : `<span class="stp${s.skip ? ' skip' : ''}" data-i="${i}" style="--c:${s.c};--ct:${s.ct}"${s.skip ? ' title="Not in this build"' : ` role="button" tabindex="0" title="Go to step ${s.n}: ${s.t}" aria-label="Go to step ${s.n}: ${s.t}"`}><small>${ic(s.ic, 12)}<span>${s.n || ''}</span></small><b>${s.t}</b><i class="pr"><u></u></i></span>`).join(''); barKey = ''; }
const HOWTO = $('howto'), howFill = () => { HOWTO.innerHTML = PH ? 'Tap <b>Continue</b>, or swipe up, to go on. Swipe down to go back.' : '<kbd>→</kbd> or <kbd>Space</kbd> goes on<i></i><kbd>←</kbd> goes back<i></i><kbd>P</kbd> pauses<i></i><kbd>A</kbd> plays it by itself'; };
function barSync() {
  const u = UL[U], stp = started && u ? u.step : 0, end = started && U >= UL.length - 1 && pageDone, mw = moreWhat(), typing = LINE.typing();
  const key = [stp, U, PG, end, mw, u && u.silent ? 1 : 0, typing ? 1 : 0, pageDone ? 1 : 0, hold ? hold.kind : '', PLEA.on() ? 'pl' + PLEA.stat().pg + (PLEA.stat().typed ? 't' : '') : '', PAUSED ? 1 : 0, ST.auto ? 1 : 0, started ? 1 : 0, choices.hidden ? 0 : 1].join('|'); if (key === barKey) return; barKey = key;
  document.querySelectorAll('#steps .stp').forEach(e => { const i = +e.dataset.i, sc = UL.filter(q => q.step === i && q.kind === 'scene'), done = sc.filter(q => q.i < U || (q.i === U && pageDone)).length;
    e.classList.toggle('cur', i === stp); e.classList.toggle('done', i < stp && !STEPS[i].skip); e.querySelector('u').style.transform = `scaleX(${i < stp ? 1 : i === stp ? (done / Math.max(1, sc.length)).toFixed(3) : 0})`;
    /* SJ-6c: the step's scenes as segments under its tab */ let sg = e.querySelector('.sg'); if (!sg) { sg = document.createElement('i'); sg.className = 'sg'; e.appendChild(sg); } segs(sg, clamp(sc.length, 1, 12)); segSet(sg, i < stp ? 1 : i === stp ? done / Math.max(1, sc.length) : 0); });
  if (PH) { const st = $('steps'), cur = st.querySelector('.stp.cur'); if (cur) { const x = cur.offsetLeft - (st.clientWidth - cur.offsetWidth) / 2; st.scrollLeft = Math.max(0, x); } }   /* SJ-7: on a phone the current step is always in view */
  $('next-l').textContent = PLEA.on() ? 'Carry on' : end ? 'Open the map' : PAUSED ? 'Paused: go on' : u && u.silent && started ? 'In flight' : u && u.choice && !choices.hidden ? tx(u.choice.go) : 'Continue';   /* SJ-6b, after the bar's second reader: at a choice the big button is the choice to carry on */ $('next-s').textContent = ST.auto && !PAUSED ? 'Auto' : 'Next';
  nextB.classList.toggle('ready', !typing && pageDone && !hold && !(u && u.silent)); backB.classList.toggle('off', !started || (U <= 0 && PG <= 0)); backB.setAttribute('aria-disabled', String(U <= 0));
  HOWTO.classList.toggle('on', started && U === 0 && !everOn && !ST.rec); if (popOpen === 'mom') fillMom();
  $('keys').classList.toggle('more', !!mw); $('more-l').textContent = mw || 'more'; NOTE_NET.classList.toggle('hot', mw === 'the net'); choices.classList.toggle('hot', !!mw && mw !== 'the net');
}
/* the little globe in Max's hand: his portrait is a still, so this is the one thing in it that moves, and only while he speaks */
const HG = (() => { const c = $('hg'), g = c.getContext('2d'); let ph = 0, was = -1; return now => { if (!started) return; const spk = pane.classList.contains('spk'); if (spk) ph += .03; const k = Math.round(ph * 100) + (spk ? .5 : 0); if (k === was) return; was = k;
    const w = c.width, r = w / 2 - 3; g.clearRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2); g.lineWidth = 1.6; g.strokeStyle = rgba(COL.holoT, spk ? .95 : .5); g.shadowColor = COL.holo; g.shadowBlur = spk ? 7 : 0;
    for (let i = 0; i < 3; i++) { const a = ph + i * Math.PI / 3, rx = Math.abs(Math.cos(a)) * r; g.beginPath(); g.ellipse(0, 0, Math.max(.6, rx), r, 0, 0, 6.283); g.stroke(); } g.beginPath(); g.ellipse(0, 0, r, r * .34, 0, 0, 6.283); g.stroke(); g.restore(); }; })();
function setPose(y, now) {
  const ps = pose(y), s = ps.s; if (tw && tw.fl) { const f = tw.fl.at(tw.k || 0); ps.lat = f.lat; ps.lng = f.lng; ps.alt = f.alt; ps.fov = f.fov; }   /* SJ-8 (T1): in flight, the planned move */
  ps.alt = altFor(ps.alt); PS = ps;
  const fr = started && UL.length > 0 && U >= UL.length - 1 && pageDone && !tw; if (fr !== free) { free = fr; ctr.enabled = fr; host.style.pointerEvents = fr ? 'auto' : 'none'; }
  if (!free) { globe.pointOfView({ lat: ps.lat, lng: ps.lng, altitude: ps.alt }, 0); if (Math.abs(ps.fov - fovNow) > .01) { fovNow = ps.fov; cam.fov = fovNow; cam.updateProjectionMatrix(); }
    const ui = s.id === 't9' ? ps.u : s.id === 'p6' ? 1 : 0, px = s.id === 't6' ? ps.u : s.id === 'pPx' ? 1 : s.id === 't7' ? 1 - ps.u : 0, ox = Math.round(lerp(OFFX, PH ? 0 : -Math.min(290, W * .2), ui) + (PH ? 0 : Math.min(150, W * .12)) * px), oy = Math.round(lerp(OFFY, PH ? -Math.round(H * .24) : -Math.min(84, H * .08), ui));
    if (ox !== offNow[0] || oy !== offNow[1]) { offNow = [ox, oy]; if (globe.globeOffset) globe.globeOffset(offNow); } }
  const fd = ps.cut ? ps.cut * .9 : 0; if (fd !== lastFade) { lastFade = fd; $('fade').style.opacity = fd; }
  if (s.id !== lastSeg) { if (s.k === 'P' && lastSeg && S[lastSeg] && S[lastSeg].y1 === s.y0 && POVLL[s.pov] && !s.still && !INSTANT) ripple = { t: now, ll: POVLL[s.pov], c: STEPS[s.step].ct }; lastSeg = s.id; }
  { const lo = .92, k = Math.round(lerp(lo, 1, smooth(.3, .85, ps.alt)) * 50) / 50; if (k !== texK) { texK = k; texBright(k); FR.mark('globe light'); } }
  camSync();
  const evR = RECT.ev, pnR = RECT.pn, paps = RECT.papers, covs = RECT.cov, lim = started && btw('I11.above', '32') ? H - (PH ? 250 : 110) : (pnR ? pnR.boxTop - 6 : H - 284);
  const crowd = PH ? [] : null;
  for (const t of TAGS) { const want = started && !OFF.tags && t.show(); if (want && t.t0 == null) t.t0 = CLK; else if (!want) t.t0 = null; if (!want && !t.on) continue;
    let q; if (t.top) { const v = t.top === 1 ? svTop : t.top === 2 ? svTop2 : svTop3; q = v ? { x: v.x, y: v.y, hid: !v.on, ok: true } : { x: 0, y: 0, hid: true, ok: false }; } else q = t.xyz ? proj(t.xyz()) : P(t.ll, t.alt || 0);
    const vis = want && !q.hid && q.ok && q.x > 4 && q.x < W - 4 && q.y > 56 && q.y < lim, tw2 = t.w || 0, th = t.h || 0;
    let x = q.x + (PH && t.pdx != null ? t.pdx : (t.dx || 0) * DK), yy = q.y + (PH && t.pdy != null ? t.pdy : (t.dy || 0) * DK); if (t.right) x -= tw2; if (t.mid) x -= tw2 / 2; const x0 = x; x = PERF.snap(clamp(x, 8, Math.max(8, W - tw2 - 8))); yy = PERF.snap(yy); if (t.right && x !== PERF.snap(x0) && !PH) yy = PERF.snap(q.y - th - 16);
    const cov = !!((!!pnR && x < pnR.right && x + tw2 > pnR.left && yy + th > pnR.top) || (!!evR && x < evR.right + 10 && x + tw2 > evR.left - 10 && yy < evR.bottom + 10 && yy + 34 > evR.top - 10) || (!!paps && paps.some(r => x < r.right + 8 && x + tw2 > r.left - 8 && yy < r.bottom + 8 && yy + th > r.top - 8)) || (!!covs && covs.some(r => x < r.right + 6 && x + tw2 > r.left - 6 && yy < r.bottom + 6 && yy + th > r.top - 6)) || yy < 62 || (yy < 96 && x < 300 && !PH) || Math.abs(x - x0) > (PH ? 260 : 56));
    if (crowd && vis && !cov) crowd.push([t, x, yy, tw2, th]); else if (cov !== !!t.cov) { t.cov = cov; t.el.classList.toggle('cov', cov); } if (x !== t.px || yy !== t.py) { t.px = x; t.py = yy; t.el.style.transform = `translate(${x}px,${yy}px)`; }
    if (t.dot) { const dl = Math.round(q.x - x - 3.5), dtp = Math.round(q.y - yy - 3.5); if (dl !== t.dl || dtp !== t.dt) { t.dl = dl; t.dt = dtp; t.dot.style.left = dl + 'px'; t.dot.style.top = dtp + 'px'; } }
    if (vis !== t.on) { t.on = vis; t.el.classList.toggle('on', vis); FR.mark('label'); } if (t.flagAt) { const f = on(t.flagAt); if (f !== t.flagOn) { t.flagOn = f; t.el.classList.toggle('flag', f); } } }
  /* a narrow screen: two labels never lie on each other; the one that came last stays */
  if (crowd) { crowd.sort((a, b) => b[0].t0 - a[0].t0); const kept = []; for (const c of crowd) { const hit = kept.some(k => c[1] < k[1] + k[3] + 4 && c[1] + c[3] > k[1] - 4 && c[2] < k[2] + k[4] + 4 && c[2] + c[4] > k[2] - 4); if (!hit) kept.push(c); if (hit !== !!c[0].cov) { c[0].cov = hit; c[0].el.classList.toggle('cov', hit); } } }
  { const want = detour ? EVC : null; if (want !== evOn) { if (evOn) evOn.el.classList.remove('on'); document.body.classList.toggle('det', !!want); if (want) { evFit(want.el); want.el.classList.add('on'); } evOn = want; RECT.ev = want ? want.el.getBoundingClientRect() : null; } }
}
function frame(now) {
  requestAnimationFrame(frame); LOOP.n++; const t0w = performance.now(); FR.begin(now);   /* SJ-9 (P5): the frame recorder */
  if (STQ.length) stampChk();   /* SJ-15: last picture's stamp text, measured now that nothing is pending */
  const dt = Math.min(250, now - last); last = now; PERF.frame(diving || now < diveHold ? PERF.T : dt, now);   /* LS-1 (A2): the dive's own pictures say nothing about the machine */ if (!PAUSED) CLK += dt;
  /* SJ-15 (the landing): one late picture no longer makes the camera jump as it lands. In the last third of a flight the flight's own
     clock takes at most 1.6 times the usual picture's time from a late picture (the usual time is a running average, so a machine that
     is slow all the time flies at its normal length); the late picture costs its extra time instead of a visible step */
  DTA += (Math.min(dt, 120) - DTA) * .08; if (tw && !PAUSED && tw.dur > 500 && (tw.k || 0) > .66 && dt > DTA * 1.6) tw.t0 += dt - DTA * 1.6;
  if (INSTANT && --instN <= 0) INSTANT = false;
  if (tw && !PAUSED) { const k = tw.dur ? clamp((CLK - tw.t0) / tw.dur) : 1; tw.k = k; yd = lerp(tw.from, tw.to, tw.fl ? tw.fl.at(k).p : tw.e(k)); if (k >= 1) { yd = tw.to; if (tw.glide) LANDED = { seg: tw.glide, t: CLK }; tw = null; } }
  if (!started && !ST.rm && yd < S.s0.y1) { turn += Math.min(50, dt) * .0011; dirty = true; }   /* the start screen: the globe turns slowly, as the live site's does */
  prof('director', () => { if (FORCE == null) direct(PAUSED ? 0 : dt); else { KP = FORCE; KR = Math.max(KR, KP); } });
  { const ci = cueIx(KP) * 4096 + cueIx(KR); if (ci !== CUEI) { CUEI = ci; dirty = true; flowKey = ''; } }
  prof('scene', () => { if (!OFF.panels) sceneSync(now); paperSync(); coinSync(); coverSync(); });
  { const e = cam.projectionMatrix.elements, k = e[0] + e[5] * 3 + e[8] * 7 + e[9] * 13; if (k !== projKey) { projKey = k; dirty = true; } }   /* the library moves the globe aside a moment after it is asked to: when its view changes, the labels follow */
  const y = yd, moved = dirty || free || !!(tw && tw.fl) || Math.abs(y - lastY) > 1e-4; if (moved) rest = 0; else rest++;
  if (rest < 2) { dirty = false; prof('labels', () => setPose(y, now)); lastY = y; }
  if (rest < 2 || ripple || OVA) prof('overlay', () => { OVD = false; if (OFF.ov) g2.clearRect(0, 0, ov.width, ov.height); else drawOverlay(y, PS, now); ovShow(OVD); });
  prof('flows', () => { if (!OFF.flows) flowSync(now, PS.alt); });
  prof('readouts', () => { GUIDE.tick(); hudSync(PS, now); HG(now); MAXR.tick(now); DEV.tick(); SHEET.tick(); VO.tick(); PLEA.tick(); SJ15.tick(); });
  if (LINE.typing() !== typingWas) { typingWas = !typingWas; barKey = ''; }
  prof('bar', barSync); if (PROF.on) PROF.n++;
  FR.end(t0w);   /* also draws the globe now if it asked to draw before our work in this picture (81-frames.js) */
  window.__state = { y, seg: PS.s.id, u: started && UL[U] ? UL[U].u : '', U, pg: PG, KP: +KP.toFixed(4), typing: typingWas, done: pageDone, hold: hold ? hold.kind : '', paused: PAUSED, auto: ST.auto, flying: !!tw, started, scale: PERF.scale, hz: PERF.hz };
}
let FORCE = null, DTA = 16.7;
/* what stands beside the globe covers the labels under it: measured when the set of panels changes, never while drawing */
const COVER = ['haven', 'lonp', 'paxp', 'sellp', 'notes', 'orderp', 'scorep', 'idea', 'ctx', 'mkey'].map($); let covSig = '';
function coverSync() { let s = ''; COVER.forEach(e => { s += e && e.classList.contains('on') ? '1' + (e.dataset.n || '') : 0; });   /* SJ-6b: a panel that grows (the haven's blocks, one a scene) is measured again */ BUBS.forEach(B => { s += B.el.classList.contains('on') ? (B.el.classList.contains('all') ? 2 : 1) : 0; }); if (s === covSig) return; covSig = s;
  const m = () => { FR.mark('measure panels'); RECT.cov = [...COVER.filter(e => e && e.classList.contains('on')).map(e => e.getBoundingClientRect()), ...BUBS.filter(B => B.el.classList.contains('on')).flatMap(B => [...B.el.querySelectorAll('figure')].filter(f => +getComputedStyle(f).opacity > .5).map(f => f.getBoundingClientRect()))]; dirty = true; }; m(); setTimeout(m, 500); }
/* ===== 72-input.js ===== */
/* ---------- the reader's hands (SJ-6). Keys and buttons, and one notch of the wheel or one swipe as one press.
   → Space Enter: go on · ← : back · ↓ ↑ : open and close what is offered · P: pause · A: auto · Home: start of this step · M: moments.
   A press never skips a line unseen (40-director.js). A click on a hard word, a paper, a panel's link or a pop-up is not a press. ---------- */
nextB.addEventListener('click', onward); backB.addEventListener('click', backward);
/* SJ-6b (bug 3): after a pointer press, the device's buttons give back their focus. Before, a clicked button kept the keyboard focus, so the
   next Space or Enter pressed that button again (after a click on Back, Space went back once more instead of on) */
$('box').addEventListener('pointerup', e => { const b = e.target.closest && e.target.closest('#bar button, #ctl button, #dtabs button'); if (b && e.pointerType) setTimeout(() => { if (document.activeElement === b) b.blur(); }, 0); });
$('pause').addEventListener('click', () => { if (started) setPaused(!PAUSED); }); $('auto').addEventListener('click', () => setAuto(!ST.auto)); $('tsize').addEventListener('click', () => setText(ST.text === 'big' ? 'reg' : 'big'));
$('says').addEventListener('click', e => { if (e.target.closest('button') || e.target.closest('dfn') || e.target.closest('a')) return; onward(); });   /* as in a game: a click on the text moves on too */
const inSide = t => t && t.closest && (t.closest('.pop') || t.closest('#lab') || t.closest('#idea') || t.closest('.ev') || t.closest('.bub') || t.closest('#start') || t.closest('.paper') || t.closest('#tip') || t.closest('#notes') || t.closest('#paxp'));
addEventListener('keydown', e => { if (e.key === 'Escape') { if (tipOpen()) hideTip(); else if (popOpen) closePops(); else if (!$('lab').hidden) { $('lab').hidden = true; $('lab-btn').setAttribute('aria-expanded', 'false'); } else less(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return; const t = e.target; if (t.closest && (t.closest('#lab') || t.closest('.pop'))) return; const tag = t.tagName, onBtn = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY' || tag === 'DFN'; if (onBtn && (e.key === ' ' || e.key === 'Enter')) { if (tag === 'DFN') { e.preventDefault(); if (tipOpen()) hideTip(); else showTip(t, true); } return; }
  if (!started) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); START.__go(); } return; }
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); onward(); } else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); backward(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); more(); } else if (e.key === 'ArrowUp') { e.preventDefault(); less(); } else if (e.key === 'Home') { e.preventDefault(); toStepStart(); }
  else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); openPop('mom'); } else if (e.key === 'p' || e.key === 'P') { e.preventDefault(); setPaused(!PAUSED); } else if (e.key === 'a' || e.key === 'A') { e.preventDefault(); setAuto(!ST.auto); } else if (e.key === 's' || e.key === 'S') { e.preventDefault(); SFX.toggle(); } });
{ let acc = 0, busy = false, quiet = 0;                                          /* the wheel: one gesture, one press. A trackpad's long tail of small events is one gesture too */
  addEventListener('wheel', e => { if (!started || free || inSide(e.target)) return; e.preventDefault();
    clearTimeout(quiet); quiet = setTimeout(() => { busy = false; acc = 0; }, 170); if (busy) return; acc += e.deltaY || e.deltaX; if (Math.abs(acc) >= 40) { busy = true; (acc > 0 ? onward : backward)(); acc = 0; } }, { passive: false });
  let sx = 0, sy = 0, s0 = 0; addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; s0 = performance.now(); }, { passive: true });
  addEventListener('touchend', e => { if (free || !started) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (performance.now() - s0 > 700 || inSide(e.target)) return; if (Math.max(Math.abs(dx), Math.abs(dy)) < 44) return; if (Math.abs(dy) > Math.abs(dx)) (dy < 0 ? onward : backward)(); else (dx < 0 ? onward : backward)(); }, { passive: true }); }
document.addEventListener('visibilitychange', () => { last = performance.now(); });

/* SJ-8 (T3): a step tab jumps to that step's first scene (Elias: “the option to jump forward … a recommendation, never a force”) */
const toStep = n => { if (STEPS[n] && STEPS[n].skip) return; const i = UL.findIndex(u => u.step === n && u.kind === 'scene' && !u.silent); if (i >= 0) jumpTo(i, { fly: true }); };
$('steps').addEventListener('click', e => { const t = e.target.closest('.stp'); if (t) { e.stopPropagation(); toStep(+t.dataset.i); } });
$('steps').addEventListener('keydown', e => { const t = e.target.closest('.stp'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); toStep(+t.dataset.i); } });
window.__toStep = n => toStep(n);
/* ===== 80-check.js ===== */
/* ---------- CHECKS (SJ-6). Three of them, all on the page so they run on the reader's own machine:
   1. the 12-second check (as before): a scene being typed, then a flight; how many pictures the screen was given, and how much
      of each picture's time the page's own work took, layer by layer;
   2. "find what is slow": the same flight five times, each time with one layer switched off. Whatever makes it smooth is the cause;
   3. the picture's signature (window.__sig): what is on screen, as text. scripts/beats.js walks every cue of every scene with it
      and flags two beats in a row with the same picture: the rule "every beat changes something the reader can see", automated. ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms)), uIx = k => UL.findIndex(u => u.u === k);
const profStart = () => { PROF.t = {}; PROF.n = 0; PROF.worst = 0; PROF.worstAt = ''; PROF.on = true; }, profStop = () => { PROF.on = false; const n = Math.max(1, PROF.n); return { per: Object.fromEntries(Object.entries(PROF.t).map(([k, v]) => [k, +(v / n).toFixed(2)])), worst: +PROF.worst.toFixed(1), at: PROF.worstAt }; };
const LNAME = { director: 'the story’s clock', scene: 'panels', labels: 'labels', overlay: 'line drawings', flows: 'flows', readouts: 'readouts' };
async function flightRun(ms = 5200) { jumpTo(uIx('6b')); await sleep(600); PERF.meter.start(); enterUnit(uIx('I3')); await sleep(ms); return PERF.meter.stop(); }
/* SJ-9 (P5): the check, in more detail. Four stretches: a scene typed (4b), the zoom back to Europe in 01.T4 (scene 3c, the flight Elias saw
   stutter), the flight to Dublin (6b to I3, as before) and the preview's flight to the pole (0a to 0p). For each: pictures a second, the late
   share, the longest wait, and the late pictures by cause (page · globe · browser · wait, see 81-frames.js), the worst picture with what
   took its time and what happened in it, and how evenly the landing place moved on screen. After the scene stands whole: the letter
   animations still alive, and every animation the page still runs. The page's own work per layer, as before, closes the line */
let ORD = { oursFirst: 0, globeFirst: 0 };
async function stretch(label, go, until, ms) { profStart(); FR.start(); PERF.meter.start(); const t0 = performance.now(); await go(); let flew = false;
  while (performance.now() - t0 < ms) { await sleep(60); if (tw) flew = true; if (until && until(flew)) break; }
  const o = FR.order(); ORD.oursFirst += o.oursFirst; ORD.globeFirst += o.globeFirst; const m = PERF.meter.stop(), fr = FR.stop(), pr = profStop(); return { label, m, s: FR.sum(fr), pr }; }
async function check() {
  const out = $('chk-out'); out.textContent = 'Measuring four stretches: a scene typed, two flights, the preview. About 25 seconds. Leave this tab open.'; $('lab').hidden = true; const wasAuto = ST.auto; if (wasAuto) setAuto(false); if (PAUSED) setPaused(false); if (!started) begin(ST.skin); await sleep(300);
  const R = []; ORD = { oursFirst: 0, globeFirst: 0 };
  jumpTo(uIx('4b') - 1); await sleep(700);
  R.push(await stretch('typing (4b)', () => enterUnit(uIx('4b')), () => UL[U].u === '4b' && !!shownKey && pageDone && !LINE.typing(), 12000)); await sleep(700);
  const anims = LINE.count(), running = document.getAnimations().filter(a => a.playState === 'running').length;
  jumpTo(uIx('3c') - 1); await sleep(900);
  R.push(await stretch('the zoom back to Europe (3c, 01.T4)', () => enterUnit(uIx('3c')), f => f && !tw && on('3c.west'), 14000));
  jumpTo(uIx('6b')); await sleep(700);
  R.push(await stretch('to Dublin (6b → I3)', () => enterUnit(uIx('I3')), f => f && !tw, 7000));
  jumpTo(uIx('0a')); await sleep(900);
  R.push(await stretch('the preview to the pole (0p)', () => enterUnit(uIx('0p')), f => f && !tw && on('0p.sys'), 9000));
  $('lab').hidden = false;
  const lay = p => Object.entries(p.per).map(([k, v]) => `${LNAME[k] || k} ${v}`).join(', '), od = ORD;
  const one = r => { const s = r.s; if (!s) return `${r.label}: too few pictures`; const w = s.worst[0];
    return `${r.label}: ${s.fps} pictures a second (late ${s.late}%, longest wait ${s.longest} ms) · late pictures by cause: page ${s.by.page}, globe ${s.by.globe}, browser (style, layout, paint, hand-over) ${s.by.browser}, waiting for the graphics chip ${s.by.wait} · per picture: page ${s.page}, globe ${s.globe}, browser ${s.browser} ms · worst: ${w.dt} ms (${w.why}${w.top ? '; ' + w.top : ''}${w.marks ? '; in it: ' + w.marks : ''}${w.at != null ? '; at ' + w.at + '% of the flight' : ''}) · landing place's step uneven by up to ${s.jit} px`; };
  const res = `SJ-9 check · ${PERF.hz} Hz · window ${W}×${H} at ${Math.round(DPR * 100)}% · globe sharpness ${PERF.scale}${PERF.auto ? ' (auto)' : ''} · camera ${ST.cam} · ` + R.map(one).join(' ¶ ')
    + ` ¶ letter animations alive when the scene stood whole: ${anims} (animations still running on the page: ${running}) · globe drawn after our camera in ${od.oursFirst} of ${od.oursFirst + od.globeFirst} pictures · the page’s own work per picture, ms: typing: ${lay(R[0].pr)}; to Dublin: ${lay(R[2].pr)} · letters ${FITTED ? FITTED.px.toFixed(2) + ' px' : 'not pixel'} · layer errors: ${ERRS.length ? ERRS.join(' | ') : 'none'}`;
  window.__checkR = R;
  out.textContent = res; window.__check = res; try { await navigator.clipboard.writeText(res); out.textContent = res + ' · copied, paste it into the chat'; } catch (e) { /* the text is on the page */ }
  if (wasAuto) setAuto(true);
}
/* the same flight, with one layer off at a time. On a machine where the story stutters, the run that is smooth names the cause */
async function layers() {
  const out = $('chk-out'); $('lab').hidden = true; const wasAuto = ST.auto; if (wasAuto) setAuto(false); if (PAUSED) setPaused(false); if (!started) begin(ST.skin); await sleep(300);
  const wasSharp = ST.sharp, hide = h => ARCS.forEach(d => { const o = d.__threeObjArc; if (o) o.visible = h ? false : d.p > .001; });
  const runs = [['everything on', () => {}, () => {}], ['without the line drawings', () => { OFF.ov = true; }, () => { OFF.ov = false; }], ['without the labels', () => { OFF.tags = true; }, () => { OFF.tags = false; }], ['without the panels and papers', () => { OFF.panels = true; }, () => { OFF.panels = false; }],
    ['without the flows', () => { OFF.flows = true; hide(true); }, () => { OFF.flows = false; hide(false); flowKey = ''; }], ['the globe at low sharpness', () => { ST.sharp = '1'; sharpInit(); }, () => { ST.sharp = wasSharp; sharpInit(); }], ['with the letters not typed', () => { ST.tin = 'none'; document.body.dataset.tin = 'none'; }, () => { ST.tin = 'glow'; document.body.dataset.tin = 'glow'; }],
    ['everything on, measured again last (the first run can be a cold one)', () => {}, () => {}]];
  const got = []; for (const [name, a, b] of runs) { out.textContent = `Measuring: ${name} (${got.length + 1} of ${runs.length}) …`; a(); dirty = true; await sleep(250); const m = await flightRun(4200); b(); dirty = true; got.push([name, m ? m.fps : 0, m ? m.late : 0, m ? m.worst : 0]); }
  $('lab').hidden = false; const base = Math.max(got[0][1], got[got.length - 1][1]), best = got.slice(1, -1).sort((x, y) => y[1] - x[1])[0];
  const res = `SJ-6b layer test · ${PERF.hz} Hz · window ${W}×${H} at ${Math.round(DPR * 100)}% · ` + got.map(g => `${g[0]}: ${g[1]} pictures a second (late ${g[2]}%, longest wait ${g[3]} ms)`).join(' · ') + ` · ${best[1] > base * 1.12 ? `largest gain: ${best[0]}` : 'no single layer stands out: the globe itself is the load'}`;
  out.textContent = res; window.__layers = res; try { await navigator.clipboard.writeText(res); out.textContent = res + ' · copied, paste it into the chat'; } catch (e) { /* the text is on the page */ }
  if (wasAuto) setAuto(true);
}
/* SJ-6b · THE MOTION CHECK (bug 2: “the globe stopped moving for me”). A still cannot prove motion, so this reads the globe library's own
   camera every tenth of a second while the story plays the opening's two big moves by itself: the dive to the front (I1) and the
   pull-back (I2). It fails if the camera does not follow the story, if either move does not happen, or if the picture loop stops.
   It also says what could make the globe stand still on purpose (reduced motion, a hidden tab, pause) so a pasted line says why. */
async function motion() {
  const out = $('chk-out'); out.textContent = 'Checking the globe’s motion: the dive to the front and the pull-back, about 45 seconds. Leave this tab open.'; $('lab').hidden = true;
  const wasAuto = ST.auto; if (wasAuto) setAuto(false); if (PAUSED) setPaused(false); if (!started) begin(ST.skin); await sleep(300);
  const env = { mq: matchMedia('(prefers-reduced-motion: reduce)').matches, hid: 0, paused: 0 }, S = [], cam0 = () => globe.pointOfView();
  jumpTo(uIx('2')); await sleep(900); const L0 = LOOP.n, G0 = globe.renderer().info.render.frame, t0 = performance.now(); { const v = cam0(); S.push({ t: 0, u: '2', lat: v.lat, lng: v.lng, alt: v.altitude, wl: PS.lat, wn: PS.lng, wa: PS.alt }); } enterUnit(uIx('I1'));
  let pressed = '';
  while (performance.now() - t0 < 60000) {   /* SJ-10: 60 s (was 32): at 30 letters a second the pull-back comes later; the check still stops at scene 4 */ await sleep(100); if (document.hidden) env.hid++; if (PAUSED) env.paused++;
    const v = cam0(), u = UL[U] ? UL[U].u : ''; S.push({ t: performance.now() - t0, u, lat: v.lat, lng: v.lng, alt: v.altitude, wl: PS ? PS.lat : 0, wn: PS ? PS.lng : 0, wa: PS ? PS.alt : 0 });
    if (['I1', '3', '3b', '3c', 'I2'].includes(u) && pageDone && shownKey && !outing && !hold && !tw && pressed !== u) { pressed = u; await sleep(500); if (UL[U].u === u) onward(); }   /* a unit stands whole and waits: go on, as a reader would */
    if (u === '4' || u === '4b') break; }
  const loops = LOOP.n - L0, gls = globe.renderer().info.render.frame - G0, dk = (a, b) => Math.hypot(a.lat - b.lat, ((a.lng - b.lng + 540) % 360) - 180);
  const lag = S.map(q => Math.abs(q.alt - q.wa) / Math.max(.2, q.wa) + dk({ lat: q.lat, lng: q.lng }, { lat: q.wl, lng: q.wn }) / 30), bad = lag.filter(x => x > .06).length;
  const seg = k => S.filter(q => q.u === k), dive = seg('2').concat(seg('I1'), seg('3')), pull = (seg('3c').length ? seg('3c') : seg('3b').length ? seg('3b') : seg('3')).slice(-1).concat(seg('I2'));   /* Analyst has 3b before the pull-back; SJ-6c: both views have 3c */
  const a0 = S.length ? S[0].alt : 0, aMin = dive.length ? Math.min(...dive.map(q => q.alt)) : a0, aMax = pull.length ? Math.max(...pull.map(q => q.alt)) : aMin;
  const steps = arr => new Set(arr.map(q => q.alt.toFixed(3) + ',' + q.lng.toFixed(2))).size, tMove = arr => { const m = arr.filter((q, i) => i && (Math.abs(q.alt - arr[i - 1].alt) > 1e-3 || dk(q, arr[i - 1]) > .05)); return m.length ? ((m[m.length - 1].t - m[0].t) / 1000).toFixed(1) : '0'; };
  const moved = S.length > 1 && Math.max(...S.map(q => dk(q, S[0]))) > 8, dived = aMin < a0 * .7, pulled = aMax > aMin * 2.5, follows = bad <= Math.max(2, S.length * .03), looping = loops > S.length * .5;
  const why = []; if (!looping) why.push('the picture loop stopped'); if (!follows) why.push(`the camera did not follow the story in ${bad} of ${S.length} samples`); if (!moved) why.push('the camera never left Europe'); if (!dived) why.push('no dive to the front'); if (!pulled) why.push('no pull-back'); if (ERRS.length) why.push('layer errors');   /* SJ-8 (T16): an error in any layer fails the check, it is no longer only printed */
  /* flown or cut: a flight is seen on its way, at two or more places between where it set off and where it landed; a cut has none.
     (Counting places on the way, not the size of the biggest step, so a slow computer that samples the flight only a few times still reads it right) */
  const glide = arr => { if (arr.length < 3) return false; const gap = (q, a) => Math.abs(Math.log((q.alt + .2) / (a.alt + .2))) + dk(q, a) / 20, a = arr[0], z = arr.reduce((m, q) => gap(q, a) > gap(m, a) ? q : m, a), D = gap(z, a);
    return D > 0 && arr.filter(q => { const f = gap(q, a) / D, g = gap(q, z) / D; return f > .015 && g > .015; }).length >= 2; };
  const ok = !why.length, flew = glide(dive) && glide(pull);
  window.__motionS = { S, dive: glide(dive), pull: glide(pull) };
  const res = `SJ-6b motion check · ${ok ? 'PASS' : 'FAIL: ' + why.join('; ')} · the dive to the front: altitude ${a0.toFixed(2)} → ${aMin.toFixed(2)}, ${steps(dive)} positions on the way, ${tMove(dive)} s · the pull-back: ${aMin.toFixed(2)} → ${aMax.toFixed(2)}, ${steps(pull)} positions, ${tMove(pull)} s · ${flew ? 'it flew' : 'it cut (no flight between the places)'} · the camera followed the story in ${S.length - bad} of ${S.length} samples · ${loops} pictures from the page, ${gls} from the globe in ${((S.length ? S[S.length - 1].t : 0) / 1000).toFixed(0)} s · reduced motion: ${ST.rm ? 'ON' : 'off'} (this computer asks for it: ${env.mq ? 'YES' : 'no'}) · tab hidden: ${env.hid ? env.hid * .1 + ' s' : 'never'} · paused: ${env.paused ? 'yes' : 'no'} · ${PERF.hz} Hz · window ${W}×${H} at ${Math.round(DPR * 100)}% · globe sharpness ${PERF.scale} · layer errors: ${ERRS.length ? ERRS.join(' | ') : 'none'}`;
  $('lab').hidden = false; out.textContent = res; window.__motion = res; try { await navigator.clipboard.writeText(res); out.textContent = res + ' · copied, paste it into the chat'; } catch (e) { /* the text is on the page */ }
  if (wasAuto) setAuto(true); return res;
}
/* what is on screen, as text. Each part is one kind of change; the camera is rounded so that a drift is not a change */
function sig() { const q = (s, f) => [...document.querySelectorAll(s)].map(f).filter(Boolean).join('~'), ps = PS || { lat: 0, lng: 0, alt: 0, s: { id: '' } };
  return { cam: [Math.round(ps.lat / 3), Math.round(ps.lng / 3), Math.round(Math.log(ps.alt + .2) * 5)].join(','),
    tags: TAGS.filter(t => t.on && !t.cov).map(t => t.el.textContent.slice(0, 26) + (t.flagOn ? '+flag' : '')).join('~'),
    land: [LS.walls, LS.nato ? 1 : 0, LS.east, LS.us, LS.waico, LS.four, paxN, focus, LS.hi ? Object.keys(LS.hi).sort().join('+') : ''].join(','),
    flows: [...new Set(ARCS.filter(d => flowWant(d.f) > 0).map(d => d.f.id))].join('~'),
    draw: Object.keys(TON).sort().join('~') + (svTop ? '|stack' + (svTop2 ? 2 : 1) : ''),
    panels: (document.getElementById('figp') && document.getElementById('figp').classList.contains('on') ? 'figp:' + document.getElementById('figp').dataset.k + '~' : '') + q('#haven.on,#lonp.on,#sellp.on,#paxp.on,#notes.on,#orderp.on,#scorep.on,#idea.on,#ctx.on,#question.on,.bub.on,.ev.on,#netnote.on,#bnote.on', e => e.id || e.className.replace(/ on| all/g, '')),
    rows: q('#figp li.on,#haven section.on,#paxp li.on,#paxp .verbs.on,#paxp .tw.on,#notes section.on,#scorep li.on,.bub.all,#idea li.on,.tag.nethead.on,.tag.us.on', e => (e.closest('[id]') || e).id + ':' + (e.dataset.n || e.dataset.g || e.dataset.k || e.className.slice(0, 12))),
    slide: $('keynote').classList.contains('on') ? q('#keynote .knode.on,#keynote .kx.on', e => e.dataset.n || e.dataset.x) + ($('keynote').classList.contains('hold') ? '+hold' : '') + ($('keynote').classList.contains('loop') ? '+loop' : '') : '',
    papers: PAPERS.filter(p => p.on).map(p => p[0]).join('~'), tray: [trayNow(TRAY_IN), trayNow(TRAY_OUT)].join(','), km: on('I10.km') && !on('28') ? 'km' : '', dev: DEV.sig() }; }
/* still mode, for the beat check and for stills: the story's clock is set by hand and every drawing stands whole at once */
function still(K) { if (K == null) { FORCE = null; return; } if (!started) begin(ST.skin, true); const i = clamp(Math.floor(K + 1e-6), 0, UL.length - 1), u = UL[i]; INSTANT = true; instN = 1e9; Object.keys(TON).forEach(k => delete TON[k]);
  U = i; PG = Math.max(0, (u.pages || []).length - 1); FORCE = K; KP = K; KR = Math.max(KR, K); PAUSED = false; hold = null; casc = null; sil = null; tw = null; detour = false; box.classList.remove('away'); box.classList.toggle('quiet', !!u.silent);
  if (!u.silent) { shownKey = ''; showPage(true); FORCE = K; } else { LINE.clear(); choices.hidden = true; setPager(0, 0); }
  let c = null; for (let j = 0; j <= i && j < UL.length; j++) for (const q of UL[j].cams) if (q.K <= K + 1e-9) c = q; yd = c ? c.y : 0; LS.walls = -1; dirty = true; flowKey = ''; ARCS.forEach(d => { d.p = -1; }); barKey = ''; }
/* ===== 81-frames.js ===== */
/* ---------- SJ-9 (P5) · THE FRAME RECORDER. His 12-second check showed one picture in five late on a 75 Hz screen while the page's own work
   was about a millisecond a picture: the loss was outside our scripts, and the check could not say where. This records every picture of a
   stretch and splits its time four ways:
     page    our own work in the picture (the story's clock, panels, labels, line drawings, flows, readouts, the bar);
     globe   the globe library drawing the picture (three.js render: the draw calls, and any shader or buffer it has to make first);
     browser the browser's own work after our scripts and before the next task (style, layout, paint of the page around the globe);
     wait    the rest: the main thread was free, so a late picture was waiting for the graphics chip or the compositor.
   A late picture is put down to the largest part that took more than half a picture's time, else to “wait”. It also records which of the
   two drew first in the picture (the globe, or our camera and labels: they must be the same picture), the camera's step on screen against
   the planned curve (the second difference, in pixels), and marks for one-off jobs (a texture, a shader, a sheet's image) in the picture
   they happened in. Used by the 12-second check (80-check.js) and by tests.js. ---------- */
const FR = (() => {
  let rec = null, cur = null, glT = 0, glN = 0, glTick = -1, ourTick = -1, order = { globeFirst: 0, oursFirst: 0, held: 0 }, lastCam = null, marks = [], heldR = null, heldN = 0;
  const R = globe.renderer(), orig = R.render.bind(R);
  /* SJ-9 (P5): THE GLOBE IS DRAWN AFTER OUR CAMERA, ALWAYS. The globe library draws in its own picture callback; which of the two runs first in a
     picture is set by the order they were first asked for, and it can turn (the tests found the globe first in every picture on a phone, our
     camera first on a desktop). Globe first means the globe shows the camera of the picture before, while the labels and line drawings show this
     one: in a flight the labels swim against the land by one picture's step. Now a draw asked for before our picture's work is held and done at
     the end of our work, in the same picture */
  const draw = (s, c) => { const a = performance.now(); orig(s, c); const d = performance.now() - a; glT += d; glN++; glTick = document.timeline.currentTime;
    if (rec) { if (ourTick === glTick) order.oursFirst++; else order.globeFirst++; } };
  R.render = (s, c) => { if (ourTick !== document.timeline.currentTime && LOOP.n > 2) { heldR = [s, c]; heldN++; if (rec) order.held++; return; } draw(s, c); };
  const ch = new MessageChannel(); let rendStart = 0, rendOut = 0; ch.port1.onmessage = () => { if (rendStart) { rendOut = performance.now() - rendStart; rendStart = 0; } };
  return {
    mark(k) { if (rec) marks.push(k); },
    lay(k, d) { if (rec && cur) cur.L[k] = (cur.L[k] || 0) + d; },
    /* called by frame(): t0 when our picture starts, t1 when our work is done */
    begin(now) { ourTick = document.timeline.currentTime; if (!rec) return; const prev = cur; cur = { t: now, page: 0, globe: 0, gl: 0, browser: 0, marks: null, L: {}, u: started && UL[U] ? UL[U].u : '', tw: tw && tw.fl ? +(tw.k || 0).toFixed(4) : null, cam: null };
      if (prev) { prev.globe = glT; prev.gl = glN; prev.browser = rendOut; prev.dt = now - prev.t; rec.push(prev); } glT = 0; glN = 0; rendOut = 0; },
    end(t0) { if (heldR) { const [s, c] = heldR; heldR = null; draw(s, c); }
      if (!rec || !cur) return; cur.page = performance.now() - t0; if (marks.length) { cur.marks = marks.join(','); marks = []; }
      if (tw && tw.fl) { const e = tw.fl.at(1), q = P([e.lat, e.lng], 0); cur.cam = q.ok && !q.hid ? [q.x, q.y] : null; }   /* where the place the camera lands on is drawn: its step from picture to picture */
      rendStart = performance.now(); ch.port2.postMessage(0); },
    start() { rec = []; cur = null; marks = []; order = { globeFirst: 0, oursFirst: 0, held: 0 }; },
    held: () => heldN,
    stop() { const a = rec || []; rec = null; cur = null; return a; },
    order: () => ({ ...order }),
    get on() { return !!rec; },
    /* the summary one stretch gives: pictures a second, late share, longest wait, and the late pictures by cause */
    sum(a, T = PERF.T) { const f = a.filter(r => r.dt > 0 && r.dt < 1000); if (f.length < 4) return null; const tot = f.reduce((s, r) => s + r.dt, 0), late = f.filter(r => r.dt > T * 1.5);
      const cause = r => { const parts = [['page', r.page], ['globe', r.globe], ['browser', r.browser]].sort((x, y) => y[1] - x[1]); return parts[0][1] > T * .5 ? parts[0][0] : 'wait'; };
      const by = { page: 0, globe: 0, browser: 0, wait: 0 }; late.forEach(r => { by[cause(r)]++; });
      const avg = k => +(f.reduce((s, r) => s + r[k], 0) / f.length).toFixed(2);
      /* the camera against its curve: the second difference of the aim point's screen position, in screen pixels */
      /* the step's evenness: the landing place's speed on screen, in pixels a picture, from one picture to the next; the curve itself is smooth,
         so a change of more than a pixel's worth is a picture that came late (or a jump in the plan) */
      const cams = f.filter(r => r.cam); let jit = 0; for (let i = 2; i < cams.length; i++) { const v = (a, b) => Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1]) / Math.max(1, a.t - b.t) * T, d = Math.abs(v(cams[i], cams[i - 1]) - v(cams[i - 1], cams[i - 2])) * (window.devicePixelRatio || 1); if (d > jit) jit = d; }
      const top = L => { const e = Object.entries(L || {}).sort((a, b) => b[1] - a[1])[0]; return e && e[1] > .3 ? `${LNAME[e[0]] || e[0]} ${e[1].toFixed(1)}` : ''; };
      const worst = f.slice().sort((x, y) => y.dt - x.dt).slice(0, 3).map(r => ({ dt: Math.round(r.dt), page: +r.page.toFixed(1), globe: +r.globe.toFixed(1), browser: +r.browser.toFixed(1), why: cause(r), top: top(r.L), marks: r.marks || '', at: r.tw != null ? Math.round(r.tw * 100) : null }));
      return { n: f.length, fps: Math.round(f.length / tot * 10000) / 10, late: Math.round(late.length / f.length * 1000) / 10, longest: Math.round(Math.max(...f.map(r => r.dt))), by, page: avg('page'), globe: avg('globe'), browser: avg('browser'), jit: +jit.toFixed(1), worst }; },
  };
})();
window.__fr = { start: () => FR.start(), stop: () => FR.stop(), sum: a => FR.sum(a), order: () => FR.order() };
/* ===== 82-lab.js ===== */
/* ---------- bench settings (the artifact cannot take an address with options, so they live on the page). Not part of the design. ---------- */
const LAB = [
  ['pace', 'The pace at 1× (SJ-10: 30 letters a second, Elias’s choice)', [['std', '30 letters a second, a breath between words; auto waits at a speaking pace, 15 a second (default)'], ['calm', 'Calm: 24 a second; waits at 13'], ['brisk', 'Brisk: 40, no breath; waits at 21 (SJ-6b to SJ-9’s default)'], ['slow', 'Slow: 20 a second; waits at 11']]],
  ['tin', 'How Max’s letters come in', [['glow', 'Typed: a letter flares, then cools'], ['typed', 'Typed, plain'], ['none', 'Not typed: the passage fades in']]],
  ['cam', 'Camera feel (SJ-8; SJ-9: Livelier is the default, Elias’s choice): how the globe flies between places', [['calm', 'Calmer: longer, gentler flights'], ['default', 'Standard: quick take-off, long landing'], ['lively', 'Livelier: shorter, brisker flights (default)']]],
  ['text', 'Letter size', [['reg', 'Regular'], ['big', 'Larger (the A+ button)']]],
  ['auto', 'Auto mode', [[false, 'Off: scenes wait for a press'], [true, 'On: everything plays (the Auto button)']]],
  ['pic', 'Max’s portrait (Elias’s Gemini redraw)', [['2', 'Number 2: the smirk'], ['1', 'Number 1']]],
  ['holo', 'Max’s light', [['b', 'Blue-white, gold accents (this round)'], ['ga', 'Green, amber instruments (SJ-4)']]],
  ['coins', 'Coins', [[true, 'On: coins fly to and from the tray'], [false, 'Off: the figure only']]],
  ['paper', 'Headlines', [[true, 'Unfold as paper, crumple when done'], [false, 'Appear and disappear']]],
  ['globe', 'The globe', [['mix', 'Calmer blue, with the site’s glow (this round)'], ['live', 'The site’s blue globe (SJ-6)'], ['calm', 'Calmer blue, its own glow'], ['holo', 'Hologram green (SJ-4)']]],
  ['sharp', 'The globe’s sharpness', [['auto', 'The page decides'], ['1', 'Low'], ['max', 'Full']]],
  ['lang', 'Language (one column each in the data)', [['en', 'English'], ['nl', 'Nederlands: not yet translated']]],
  ['cb', 'Colour-blind switch', [[false, 'Off'], [true, 'On']]],
  ['arrows', 'Direction marks on the flows', [[false, 'Only when motion is off'], [true, 'Always']]],
  ['rm', 'Reduced motion', [[false, 'Off'], [true, 'On']]],
];
const ELS = [['stamp', 'Arrival stamp'], ['lad', 'Title ladder'], ['usd', 'Money tray (In, Out)'], ['jets', 'Private jets'], ['route', 'Route'], ['dos', 'Dossier'], ['sig', 'Signal strip']];
const BOOL = ['cb', 'vivid', 'arrows', 'rm', 'auto', 'coins', 'paper'], NUM = ['mo', 'size'];
function buildLab() { const fs = ([k, t, os]) => `<fieldset><legend>${t}</legend><div class="${os.length > 2 || os.some(o => o[1].length > 22) ? '' : 'two'}">${os.map(([v, l]) => `<label><input type="radio" name="${k}" value="${v}"${String(ST[k]) === String(v) ? ' checked' : ''}> ${l}</label>`).join('')}</div></fieldset>`, grp = (h, a, b) => `<h5>${h}</h5>` + LAB.slice(a, b).map(fs).join('');
  $('lab').innerHTML = `<h5 style="margin-top:0;padding-top:0;border:0">Is it smooth here?</h5><p style="margin:0 0 8px">Runs a scene and three flights, counts the pictures your screen was given, and says what made a late one late: the page, the globe, the browser, or the graphics chip.</p><button type="button" id="chk">Run the 12-second check (now about 25 seconds)</button><button type="button" id="chk3" class="chk2">Check the globe’s motion (about 30 seconds)</button><button type="button" id="chk2" class="chk2">Find what is slow (about 40 seconds)</button><button type="button" id="chk4" class="chk2">Check every control (about 10 seconds)</button><p id="chk-out" role="status">${window.__motion || window.__layers || window.__check || ''}</p><h5>Start again</h5><button type="button" id="gag-again" class="chk2">Play the suspension joke again (scene 6b)</button><button type="button" id="reset-all" class="chk2">Start over: forget all progress and reload the page</button>`
  + grp('How the story arrives', 0, 5) + grp('Look', 5, 11) + grp('Other', 11, 16)
  + `<fieldset><legend>Around the line</legend><div class="two">${ELS.map(([k, l]) => `<label><input type="checkbox" name="${k}"${ST[k] ? ' checked' : ''}> ${l}</label>`).join('')}</div></fieldset>`
  + '<p>Bench controls only; they are not part of the design. Every line is the script’s (SCRIPT-v3), word for word, and a draft.</p>';
  $('chk').addEventListener('click', check); $('gag-again').addEventListener('click', () => { GAG.again(); $('lab').hidden = true; $('lab-btn').setAttribute('aria-expanded', 'false'); if (!started) begin(); if (PAUSED) setPaused(false); const i = uIx('6b'); jumpTo(i - 1, { whole: true }); setTimeout(() => enterUnit(i), 120); });   /* from the scene before, as a press of Next would */ $('reset-all').addEventListener('click', resetAll); $('chk2').addEventListener('click', layers); $('chk4').addEventListener('click', async () => { $('chk-out').textContent = 'Checking every control …'; const l = await HIT.walk(); $('chk-out').textContent = l; });   /* SJ-11 (F2): paste this line */ $('chk3').addEventListener('click', motion); }
$('lab-btn').addEventListener('click', () => { if (!BENCH) return; const l = $('lab'), open = l.hidden; l.hidden = !open; $('lab-btn').setAttribute('aria-expanded', String(open)); });
$('lab').addEventListener('change', e => { const k = e.target.name; if (!k) return; if (e.target.type === 'checkbox') ST[k] = e.target.checked; else { const v = e.target.value; ST[k] = BOOL.includes(k) ? v === 'true' : NUM.includes(k) ? +v : v; } apply(k); });
/* the globe's sharpness. The page still chooses it (PERF), but a change is only made while the story stands still: changing it
   re-makes the globe's whole drawing surface, which in the middle of a flight is a stutter of its own */
let sharpWant = null;
PERF.onScale = s => { sharpWant = s; if (!started || (!tw && !LINE.typing())) { setSharp(s); sharpWant = null; dirty = true; } };
setInterval(() => { if (sharpWant != null && !tw && !LINE.typing()) { setSharp(sharpWant); sharpWant = null; dirty = true; } }, 300);
function sharpInit() { PERF.auto = !ST.rec && ST.sharp === 'auto'; if (ST.rec) { PERF.levels = [Math.min(2, DPR)]; PERF.level = 0; PERF.scale = PERF.levels[0]; setSharp(PERF.scale); } else PERF.init(ST.sharp === 'auto' ? null : ST.sharp === 'max' ? 2 : +ST.sharp); }
function apply(k) {
  if (k === 'cam') { try { localStorage.setItem('sj-cam', ST.cam); } catch (e) { /* no storage */ } }   /* SJ-8 (T1): the camera preset is remembered */
  const B = document.body, init = k === 'init', D = B.dataset;
  B.classList.toggle('rm', ST.rm); D.skin = ST.skin; D.holo = ST.holo; D.steps = ST.steps; D.vivid = ST.vivid ? '1' : '0'; D.cb = ST.cb ? '1' : '0'; D.globe = ST.globe; D.text = ST.text; D.tin = ST.tin; B.classList.toggle('auto', ST.auto); B.style.setProperty('--k', ST.size / 100);
  ELS.forEach(([e]) => B.classList.toggle('no-' + e, !ST[e])); B.classList.toggle('no-jets', !ST.jets);
  const colour = init || ['skin', 'holo', 'steps', 'vivid', 'cb', 'globe'].includes(k); if (colour) readTokens();
  if (init || k === 'sharp') sharpInit();
  if (init) fit();
  if (colour) applyGlobe();
  if (colour || k === 'rm') { buildScenes(); globe.arcDashAnimateTime(d => d.time); }
  if (init || k === 'skin' || k === 'lang') { const was = started && UL[U] ? UL[U].u : null; buildUnits(); CUEK = Object.values(KMAP).filter(Number.isFinite).sort((a, b) => a - b); CUEI = -1; if (was) { const i = UL.findIndex(u => u.u === was); U = i < 0 ? 0 : i; PG = 0; } }
  if (colour || k === 'lang') { buildTags(); buildSideTags(); buildBar(); }
  { $('more').hidden = false; $('role').hidden = true; $('titlelist').setAttribute('aria-label', 'Max Moat’s titles'); box.setAttribute('aria-label', 'The guide'); $('pimg').src = `img/max-${ST.pic}.jpg`; }   /* SJ-12: one guide; his name and plate are in the page's markup */
  if (init || k === 'skin') { hud.lv = -1; hud.jets = -1; hud.dos = -1; howFill(); } if (k === 'lang' || k === 'pic' || k === 'skin') fillStart();
  if (k === 'auto') setAuto(ST.auto); if (k === 'text') { setText(ST.text); return; }
  layoutBox(); dirty = true; barKey = ''; $('auto').setAttribute('aria-pressed', String(ST.auto)); $('tsize').setAttribute('aria-pressed', String(ST.text === 'big'));
  if (!init && started && ['pace', 'tin', 'rm', 'skin', 'lang'].includes(k)) { seenU.clear(); jumpTo(U, { whole: false }); }
}

/* SJ-9 (Elias, 2 Dec: “there's no option in the test build to completely refresh the page”): forget everything this page kept in the
   browser (titles, the sheet, the camera and speed choices, the tips) and load it again from the start */
function resetAll() { try { Object.keys(localStorage).filter(k => /^sj-|^imperial-stack:story$/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) { /* no storage */ }
  try { sessionStorage.clear(); } catch (e) { /* none */ }
  try { location.reload(); } catch (e) { toStart(); } }
/* ===== 83-hit.js ===== */
/* ---------- SJ-11 (F2) · EVERY CONTROL, AT EVERY SIZE. Elias, 3 Dec: on his 24-inch iiyama G-Master GE2488HS (1920 × 1080) “the top button to
   go back to a previous episode is not available to be clicked. More generally speaking some things still look weird and different
   dependent on which screen size is chosen.” One test, used by scripts/hit.js over a matrix of window sizes and by the bench's
   “Check every control” in his own window. For every visible control on the screen: its centre is hit by the control itself (nothing
   lies over it), it lies inside the window, no two controls overlap by more than 2 px, and no text in it (or in the device's labels) is
   cut off. A control inside a scroll room counts where it can be scrolled to. ---------- */
const HIT = (() => {
  const POPS = '#pshare:not([hidden]), .pop:not([hidden]), #spm:not([hidden]), #turn';   /* an open menu or panel lies over the controls under it, by design */
  const ROOTS = '#turn, #top, #start, #box, #sheet, #orderp.on, #sellp.on, #pop:not([hidden]), #titlelist:not([hidden]), #mom:not([hidden]), #endcard, #pwin, #scorep, #events .ev.on, #keynote.on, #idea.on, #lab-btn, #spm:not([hidden]), #notes.on, #paxp.on, #lonp.on, #haven.on';
  const CTRL = 'button, a[href], summary, [role="button"], [role="radio"], [role="menuitem"], input, select, dfn[tabindex]';
  const LABELS = '#lic b, #lad-t, #st-a, #st-b, #st-c, #name, #more > span, #more > u, #sheet h6 span, #sheet li b, #role, .sbar b, #next-l, #tray .ro b, #auto .ap';
  const vis = e => { if (!e || !e.isConnected || e.closest('[hidden], [inert]')) return false; let o = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; o *= +s.opacity; } const r = e.getBoundingClientRect(); return o > .2 && r.width > 1 && r.height > 1; };
  const name = e => { const t = String(e.getAttribute('aria-label') || e.textContent || e.id || e.tagName).replace(/\s+/g, ' ').trim(); return `${e.id ? '#' + e.id : e.tagName.toLowerCase()} “${t.slice(0, 26)}”`; };
  /* the scroll room a control sits in, if any, and whether it is scrolled out of it */
  const room = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1)) return x; } return null; };
  const clipped = e => { if (!(e instanceof HTMLElement) || !e.clientWidth || !e.textContent.trim()) return false;   /* SJ-17: a box with no text (a preview's picture, clipped on purpose as it zooms) has no text to cut */
    const s = getComputedStyle(e); if (s.display === 'inline') return false; return e.scrollWidth > e.clientWidth + 1 && (s.overflowX !== 'visible' || s.textOverflow === 'ellipsis' || e.scrollWidth > e.clientWidth + 3); };
  function run(where) { const W = innerWidth, H = innerHeight, out = [], ctl = [];
    const turn = vis(document.getElementById('turn'));   /* a phone on its side: only the request to turn it stands */
    document.querySelectorAll(turn ? '#turn' : ROOTS).forEach(r => { if (!vis(r)) return; r.querySelectorAll(CTRL).forEach(c => { if (!vis(c) || ctl.includes(c) || c.closest('#tags') || c.getAttribute('aria-hidden') === 'true' || getComputedStyle(c).pointerEvents === 'none' || c.closest('details:not([open]) > :not(summary)')) return;   /* a switched-off control (Back on the first scene) and the inside of a closed collapsible are not controls on screen */ if (c.tagName === 'DFN' && !c.closest('#line, .smore, .ev, #pop')) return; ctl.push(c); }); if (r.matches(CTRL) && vis(r) && !ctl.includes(r)) ctl.push(r); });
    for (const c of ctl) { const rm = room(c); let r = c.getBoundingClientRect();
      if (rm) { const R = rm.getBoundingClientRect(); if (r.top < R.top - 1 || r.bottom > R.bottom + 1 || r.left < R.left - 1 || r.right > R.right + 1) {   /* not wholly in its room's view: scrolled to, as a reader would */ const y0 = rm.scrollTop, x0 = rm.scrollLeft; c.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); r = c.getBoundingClientRect(); check(c, r, W, H, out, where); rm.scrollTo({ top: y0, left: x0, behavior: 'instant' }); c.__rr = null; continue;   /* instant: a smooth scroll would be measured mid-way */ } }
      c.__rr = r; check(c, r, W, H, out, where); }
    /* two controls on top of each other */
    for (let i = 0; i < ctl.length; i++) for (let j = i + 1; j < ctl.length; j++) { const a = ctl[i], b = ctl[j], A = a.__rr, B = b.__rr; if (!A || !B || a.contains(b) || b.contains(a) || !!a.closest(POPS) !== !!b.closest(POPS)) continue;
      const ow = Math.min(A.right, B.right) - Math.max(A.left, B.left), oh = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (ow > 2 && oh > 2) out.push(`${where}: ${name(a)} and ${name(b)} overlap by ${Math.round(ow)} × ${Math.round(oh)} px`); }
    /* the device's labels: nothing cut */
    document.querySelectorAll(turn ? '#turn b' : LABELS).forEach(e => { if (!vis(e)) return; if (clipped(e)) { out.push(`${where}: the text of ${name(e)} is cut off (${e.scrollWidth} > ${e.clientWidth} px)`); return; }
      /* … or cut by a box it sits in (a fresh reader saw “LICENSEI” at 1366 × 680) */ const r = e.getBoundingClientRect(); for (let x = e.parentElement; x && x !== document.body && x.id !== 'stage'; x = x.parentElement) { const st = getComputedStyle(x); if ((st.overflowX === 'visible' && st.overflowY === 'visible' && st.clipPath === 'none') || /(auto|scroll)/.test(st.overflowX + st.overflowY)) continue;   /* a scroll room does not cut: it scrolls */ const R = x.getBoundingClientRect(); if (r.right > R.right + 1 || r.left < R.left - 1 || r.bottom > R.bottom + 1) { out.push(`${where}: the text of ${name(e)} is cut by ${name(x)}`); break; } } });
    return { n: ctl.length, problems: [...new Set(out)] }; }
  function check(c, r, W, H, out, where) { const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) out.push(`${where}: ${name(c)} runs outside the window (${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)} of ${W}×${H})`);
    else { const t = document.elementFromPoint(clamp(cx, 0, W - 1), clamp(cy, 0, H - 1)); if (t && t.closest(POPS) && !c.closest(POPS)) return; if (!t || !(c === t || c.contains(t))) out.push(`${where}: ${name(c)} is covered at its centre by ${t ? name(t) : 'nothing'}`); }
    const tx = [c, ...c.querySelectorAll('*')].find(clipped); if (tx) out.push(`${where}: the text of ${name(c)} is cut off (${tx.scrollWidth} > ${tx.clientWidth} px)`); }
  /* the bench's walk, in the reader's own window: the screen now, then the first scene, a middle one, the score with the plea's window, the end; then back */
  async function walk() { const wait = ms => new Promise(r => setTimeout(r, ms)), res = [], lab = $('lab'), was = started ? U : -1, labOpen = !lab.hidden; lab.hidden = true;
    const one = async (k, f) => { if (f) await f(); await wait(900); res.push(run(k)); };
    if (!started) await one('start'); else {
      await one('now');
      await one('first scene', () => jumpTo(uIx('0a'))); await one('a middle scene', () => jumpTo(uIx('17b')));
      await one('the score', async () => { jumpTo(uIx('31')); await wait(600); PLEA.speak('button'); await wait(300); for (let i = 0; i < 12 && PLEA.on() && !PLEA.stat().win; i++) { PLEA.next(); await wait(500); } });
      PLEA.drop(); await one('the end', () => jumpTo(UL.length - 1)); jumpTo(Math.max(0, was)); }
    lab.hidden = !labOpen; const P = res.flatMap(r => r.problems), n = res.reduce((a, r) => a + r.n, 0);
    const line = `Every control · ${innerWidth}×${innerHeight} at ${Math.round((window.devicePixelRatio || 1) * 100)}% · ${started ? 'Story' : 'start screen'} · ${res.length} screens, ${n} controls: ${P.length ? P.length + ' problem' + (P.length > 1 ? 's' : '') + ': ' + P.slice(0, 4).join(' | ') : 'no problems'}`;
    window.__hitLine = line; return line; }
  return { run, walk };
})();
window.__hit = where => HIT.run(where || 'here');
/* ===== 90-boot.js ===== */
/* ---------- start-up, and the hooks the walks and tests use ---------- */
window.__ready = false;
try { if (!Q.has('auto') && localStorage.getItem('sj-auto') === '1') ST.auto = true; if (!Q.has('text') && localStorage.getItem('sj-text') === 'big') ST.text = 'big'; if (!Q.has('cam')) { const c = localStorage.getItem('sj-cam'); if (c && CAMFEEL[c]) ST.cam = c; } if (!Q.has('speed')) { const v = +localStorage.getItem('sj-speed'); if (SPEEDS.includes(v)) ST.speed = v; } } catch (e) { /* no storage: the defaults stand */ }
if (!BENCH) { $('lab-btn').hidden = true; $('lab').hidden = true; }   /* SJ-10: Bench settings only with ?bench=1 on the site */
await hzReady; buildLab(); apply('init'); fillStart(); setSpeed(ST.speed);
await (document.fonts ? Promise.all([document.fonts.ready, document.fonts.load('22px "Departure Mono"').catch(() => 0), document.fonts.load('500 11px "Chakra Petch"').catch(() => 0)]) : 0);
layoutBox();
addEventListener('resize', () => { const was = PH; fit(); if (was !== PH) { buildTags(); buildSideTags(); howFill(); } if (Math.abs((window.devicePixelRatio || 1) - PERF.levels[0]) > .01 && !ST.rec) sharpInit(); layoutBox(); RECT.papers = PAPERS.some(p => p.on) ? PAPERS.filter(p => p.on).map(p => p.el.getBoundingClientRect()) : null; });
/* SJ-9 (P5): warm-up, once, before the story can start. (1) The first time a flow is shown the graphics chip is handed its shape; the preview
   shows 73 flows at once (about two hundred shapes), in the first picture of its flight. So every flow's shape is handed over now, with
   nothing drawn (each is made visible for two pictures with an empty draw range). (2) The headline sheets' pictures are decoded now, not
   in the picture where a sheet unfolds mid-flight */
function prewarm() { WARMING = true; const kept = []; for (const d of ARCS) { const o = d.__threeObjArc, m = o && o.children[0]; if (!m || !m.geometry) continue; kept.push([o, o.visible, m.geometry.drawRange.count]); o.visible = true; m.geometry.setDrawRange(0, 0); }
  try { FX.papers.forEach(d => { const im = new Image(); im.src = d.file; if (im.decode) im.decode().catch(() => 0); }); } catch (e) { /* the sheets decode when shown */ }
  return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => { kept.forEach(([o, v, c]) => { o.visible = v; o.children[0].geometry.setDrawRange(0, c); }); WARMING = false; flowKey = ''; r(kept.length); }))); }
let WARM = 0;
globeReady.then(() => { let n = 0; const tryMerge = async () => { if (mergeLand() || !ST.merge || ++n > 40) { texMode(false); texK = -1; dirty = true; WARM = await prewarm(); window.__ready = true; document.body.classList.add('up'); diveReady(); paintCont(); if (/^#(begin|resume)$/.test(location.hash) && !started) { try { finishArrival(); if (location.hash === '#resume') PLACE.resume(); else begin(); } finally { const d = document.documentElement; requestAnimationFrame(() => requestAnimationFrame(() => { d.classList.add('st-up'); setTimeout(() => d.classList.remove('st-go', 'st-up'), 560); })); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* the address stays */ } } }   /* LS-1 (A1): a press on Story that came before this moment starts its dive now */ if (Q.has('noglobe')) setTimeout(() => globe.pauseAnimation(), 1200); } else setTimeout(tryMerge, 80); }; tryMerge(); });
/* LS-1 (A1): only while the story has not begun. These lines run after the fonts have arrived; begun before that, the story got its start screen back over it */
if (!started) { document.body.classList.add('prestart'); box.classList.add('away'); yd = 0; }
window.__meta = () => ({ cam: ST.cam, warm: WARM, TOTAL, units: UL.length, land: !!LAND, landWhy, calls: globe.renderer().info.render.calls, fit: FITTED, anims: LINE.count(), scale: PERF.scale, levels: PERF.levels, log: PERF.log, arcs: ARCS.length, tags: TAGS.length });
/* the real camera, as the globe library holds it (not the story's wish): for the motion check and the tests */
window.__cam = () => { const v = globe.pointOfView(), q = cam.position, r = globe.renderer().info.render; return { lat: +v.lat.toFixed(3), lng: +v.lng.toFixed(3), alt: +v.altitude.toFixed(4), x: +q.x.toFixed(2), y: +q.y.toFixed(2), z: +q.z.toFixed(2), want: PS ? { lat: +PS.lat.toFixed(3), lng: +PS.lng.toFixed(3), alt: +PS.alt.toFixed(4), seg: PS.s.id } : null, yd: +yd.toFixed(2), loop: LOOP.n, gl: r.frame, free, rm: ST.rm, errs: ERRS.slice() }; };
window.__tags = () => TAGS.filter(t => t.on || t.show()).map(t => [t.el.textContent.slice(0, 22), !!t.on, !!t.cov, t.px, t.py, t.w, t.h]);
window.__set = (k, v) => { ST[k] = v; apply(k); buildLab(); };
window.__pop = k => openPop(k);
window.__key = k => ({ next: onward, back: backward, more, less, pause: () => setPaused(!PAUSED), auto: () => setAuto(!ST.auto) })[k]();
window.__begin = v => begin(v); window.__maxStat = () => MAXR.stat(); window.__vo = () => VO.stat(); window.__coins = () => ({ log: COINLOG.slice(), pend: { ...COINPEND }, inVal: trayNow(TRAY_IN), outVal: trayNow(TRAY_OUT) }); window.__glideCheck = h => glideCheck(h); window.__camScale = () => camScale(); window.__earned = () => [...EARN]; window.__earnReset = () => { EARN.clear(); earnSave(); }; window.__hops = () => SEGS.filter(s => s.hop).map(s => [s.id, +s.hop.deg.toFixed(1), +s.hop.dalt.toFixed(2), s.glide ? 'GLIDE' : '']); window.__start = () => toStart();
window.__jump = (k, whole) => jumpTo(typeof k === 'number' ? k : uIx(String(k)), { whole: whole !== false });
window.__enter = k => enterUnit(typeof k === 'number' ? k : uIx(String(k)));
window.__finish = () => LINE.finish(); window.__plea = k => { if (k === 'end') return PLEA.end(true); if (k) return PLEA.speak(k); return { ...PLEA.stat(), seen: (() => { try { return localStorage.getItem('sj-plea'); } catch (e) { return null; } })() }; };   /* SJ-11: __plea('button') speaks it, __plea('end') carries on */ window.__pleaReset = () => PLEA.reset();
window.__wholeOrPress = () => { const u = UL[U]; if (!started || !u || u.silent || outing) return false; if (pageDone && PG >= u.pages.length - 1) return true; onward(); return false; };   /* for the tests: one look and one press, as one act */
window.__units = () => UL.map(u => ({ u: u.u, kind: u.kind, step: u.step, title: u.title, silent: u.silent, wait: u.wait, pages: (u.pages || []).length, len: u.len, cues: u.cues.map(c => u.u + '.' + c[0]), cams: u.cams.map(c => c.seg) }));
window.__texts = () => UL.map(u => ({ u: u.u, kind: u.kind, lines: u.lines.map(l => [l.id, l.text]), pages: (u.pages || []).map(p => p.text), site: u.site.map(s => [s.id, tx(s.text)]), notes: u.notes.map(n => [n.id, n.head, tx(n.text)]), choice: u.choice && [u.choice.id, tx(u.choice.ask), u.choice.mins, tx(u.choice.go)] }));
window.__cues = () => Object.entries(KMAP).filter(([k, K]) => k.includes('.') && !k.endsWith('$') && Number.isFinite(K)).map(([k, K]) => [k, K, WORDLESS.has(k)]).sort((a, b) => a[1] - b[1]);
/* SJ-9 (P1): what the globe DRAWS, not what the story wants: an arc counts when its object and every parent are visible, it has
   geometry, and its draw range is not empty; one per flow (the thin and thick copies and the moving streams are counted once) */
window.__arcsDrawn = () => { const ids = new Set(), sets = {}, whole = new Set(); let objs = 0, wantN = 0; const wanted = new Set();
  for (const d of ARCS) { const f = d.f; if (flowWant(f) > 0) wanted.add(f.id || f.set + f.side); const o = d.__threeObjArc, m = o && o.children[0]; if (!m || !m.geometry) continue;
    let vis = true; for (let x = o; x; x = x.parent) if (!x.visible) { vis = false; break; } if (!vis) continue;
    const dr = m.geometry.drawRange, n = dr ? dr.count : 0; if (!(n > 0)) continue; const mt = m.material; if (mt && mt.opacity === 0) continue;
    objs++; const id = f.id || f.set + f.side; if (n === Infinity || d.p >= 1) whole.add(id); if (!ids.has(id)) { ids.add(id); sets[f.set] = (sets[f.set] || 0) + 1; } }
  wantN = wanted.size; return { flows: ids.size, whole: whole.size, objs, sets, want: wantN, all: new Set(ARCS.filter(d => d.f.set !== 'sides').map(d => d.f.id)).size, thin: thinNow }; };
window.__K = k => KA(k); window.__errs = () => ERRS.slice(); window.__errl = () => ERRL.slice();
window.__still = K => still(K); window.__motionCheck = () => motion(); window.__ton = () => ({ ...TON, CLK }); window.__sig = () => sig();
window.__shown = () => ({ text: $('line').textContent, sr: $('line-sr').textContent, choices: choices.hidden ? null : [...choices.querySelectorAll('button')].map(b => b.textContent), pager: $('pager').dataset.p || '', next: $('next-l').textContent });
window.__dfn = () => [...document.querySelectorAll('#line dfn.df')].map(d => [d.dataset.d, d.textContent]);
window.__prof = on => { if (on) profStart(); else return profStop(); };
if (ST.view) begin();
requestAnimationFrame(frame);
/* how long each unit takes, from the same numbers the director and the letters use (for the notes and the reviews; no clock is run) */
/* SJ-6c: __timing(speed) gives the same sums as auto mode would at that speed (0.75, 1, 1.25, 1.5; SJ-8: 2) */
window.__timing = (sp = 1) => { const keepA = ST.auto, keepS = ST.speed; ST.auto = true; ST.speed = sp; try { return timing0(); } finally { ST.auto = keepA; ST.speed = keepS; } };
const timing0 = () => { const T = PERF.T, cps = CPS(), br = ST.pace === 'brisk' ? 0 : 1, step = Math.max(T, 1000 / cps), r1 = Math.round(170 / T) * T, r2 = Math.round(380 / T) * T;
  const type = s => { const A = Array.from(s); let t = T * 2.5; A.forEach((ch, i) => { t += step; if (ch === ' ' && br) t += step * br; const nx = A[i + 1]; if (nx === ' ' || nx === undefined) { if (ch === ',' || ch === ';') t += r1; else if ('.!?:'.includes(ch) && nx === ' ') t += r2; } }); return t + 420; };
  let py = null; const glideMs = u => { let m = 0; u.cams.forEach(c => { if (py != null && Math.abs(c.y - py) > 1e-6) { const fl = planFlight(pose(py), pose(c.y), py, c.y); if (fl && fl.seg) m = Math.max(m, fl.dur); } py = c.y; }); return m; };   /* SJ-7: auto waits for a long hop; SJ-8: its planned length */
  return UL.map(u => { const gm = glideMs(u); if (u.silent) return { u: u.u, kind: u.kind, silent: true, chars: 0, type: 0, read: 0, auto: Math.max(2600, gm) };
    let ty = 0, au = 0; u.pages.forEach((pg, i) => { const typed = typedNow() ? type(pg.text) : 1800, read = Math.max(0, pg.text.length / RCPS() * 1000 - (typedNow() ? typed : 0)), lastP = i === u.pages.length - 1; ty += typed; const tm = typedNow() ? typed : 0; au += typed + holdAt(!lastP ? clamp(read, 800, typedNow() ? 5200 : 24000) + 500 : u.kind === 'interlude' && !u.wait ? clamp(read, 500, typedNow() ? 4200 : 16000) + 350 + u.extra * .5 : typedNow() ? 800 + .45 * read + (u.choice ? 2600 : 0) + u.extra : clamp(read, 1300, 30000) + 800 + (u.choice ? 2600 : 0) + u.extra, pg.text, tm); });
    au = Math.max(au, gm + 900); return { u: u.u, kind: u.kind, wait: u.wait, chars: u.len, words: u.text.split(/\s+/).length, pages: u.pages.length, type: Math.round(ty), auto: Math.round(au), read: Math.round(u.len / RCPS() * 1000) }; }); };
/* every word the page itself puts on screen that is not a script line (for the list of drafts in the notes) */
window.__copy = () => { const tx2 = e => (e ? e.innerHTML : '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '|').replace(/&amp;/g, '&').replace(/\s*\|[\s|]*/g, ' | ').replace(/^ \| | \| $/g, '').trim();
  return { labels: TAGS.map(t => tx2(t.el)), stamps: [...new Set(Object.values(STAMP).map(s => [s[1], typeof s[2] === 'string' ? s[2] : '', s[3]].filter(Boolean).join(' | ')))], levels: LEVELS.map(l => l[0]), insights: INSIGHTS.map(l => l[0]), dossier: DOS.map(d => d.t + (d.lock ? ' (until opened: ' + d.lock + ')' : '')), route: STOPS.map(s => s.n + (s.code ? ' (' + s.code + ')' : '')),
    sources: Object.entries(SRC).map(([k, v]) => k + ': ' + v), panels: ['haven', 'lonp', 'sellp', 'paxp', 'notes', 'orderp', 'scorep', 'idea', 'keynote'].map(id => id + ': ' + tx2($(id))), quotes: BUBS.map(B => tx2(B.el)), papers: PAPERS.map(p => tx2(p.el.querySelector('.pcap'))), start: tx2(START), bar: tx2($('bar')), rail: tx2($('rail')), howto: tx2(HOWTO), endnote: BNOTE.textContent, netnote: tx2(NOTE_NET), question: 'the scene’s own title, after ◆', titles: TITLES }; };
/* SJ-12 (look D): what the box's pages are, for scripts/box12.js: the room, the row height, the sentence gap, and for every passage its
   pages (letters, height, sentences, whether the page ends at a sentence) and its gold figures. __pageShow(unit, page) shows one page whole */
window.__pages12 = () => ({ room: ROOM.h, lead: ROOM.lead, sb: ROOM.sb, units: UL.filter(u => !u.silent).map(u => { const bk = LINE.breaks(u.text);
  return { u: u.u, len: u.text.length, pages: u.pages.map(p => ({ n: p.text.length, h: Math.round(pageH(p.text) * 10) / 10, sentences: LINE.breaks(p.text).length + 1, atSentence: p.e === u.text.length || bk.includes(p.e) })), figs: LINE.figs(u.text).map(([a, b]) => Array.from(u.text).slice(a, b).join('')) }; }) });
window.__pageShow = (k, pg) => { jumpTo(uIx(String(k)), { whole: true }); const u = UL[U]; if (u.silent) return { pages: 0 }; PG = clamp(pg || 0, 0, u.pages.length - 1); shownKey = ''; showPage(true); return { pages: u.pages.length, pg: PG }; };

HAS.sync();   /* SJ-15: the mirror classes, once more when everything is made */
})();
