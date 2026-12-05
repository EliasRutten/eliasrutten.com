/* Story mode · the feel (round SJ-6, 1 Dec 2026). The guide's passage: typed letter by letter, smoothly.
   This is the fourth pass's line.js (SMOOTH DELIVERY, part 2), with four additions for scenes:
   · a passage is several script lines in one box: each keeps its own span (.ln), so the page can cool the sentences already said;
   · hard words are hover-overs: the letters of a marked term are wrapped in <dfn class="df" data-d="key">, word by word;
   · the passage can be paused and resumed (the browser's animations are paused, not thrown away);
   · the page can ask when a given letter is due (for cues: a figure appears when its words are typed).
   Unchanged: the whole passage is planned once, when it starts; every letter gets its moment, a whole number of the screen's own
   pictures after the one before, rests included; the moments are handed to the browser's animation engine as changes of opacity
   and position only, so a late picture of the globe cannot delay a letter; letters sit on the screen's pixel grid. */
(() => {
'use strict';
const L = window.LINE = { onDone: null };
let el, inner, wrap, sr, car, bar, anims = [], S = null, token = 0, outing = false;
const clock = () => document.timeline.currentTime || performance.now();
const tNow = () => !S ? 0 : (S.pausedAt != null ? S.pausedAt : clock()) - S.t0 - S.paused;
L.mount = o => { el = o.line; inner = o.inner; wrap = o.wrap; sr = o.sr; car = o.caret; bar = o.scan; };

/* choose the letter size: the size on the screen's pixel grid nearest the one asked for. Returns the size, the row height,
   how many letters fit a row */
L.fit = (lines, width, want, rows) => {
  const P = window.PERF, per = want * P.dpr / 11, cand = [];
  for (let n = Math.max(1, Math.floor(per * .78)); n <= Math.ceil(per * 1.2); n++) { const px = 11 * n / P.dpr; if (px >= want * .78 && px <= want * 1.2) cand.push({ n, px }); }
  if (!cand.length) cand.push({ n: Math.max(1, Math.round(per)), px: 11 * Math.max(1, Math.round(per)) / P.dpr });
  const pick = cand.reduce((a, b) => Math.abs(b.px - want) < Math.abs(a.px - want) - .01 ? b : a, cand[0]);
  return L.leads({ px: pick.px, n: pick.n, rows, cols: Math.floor(width / (pick.px * 7 / 11) + .01) });
};
/* SJ-12 (Elias, 3 Dec: “1,5 spacing or something in between rather than the tight spacing we have now”; look D): the rows stand 1.6
   apart, in the pixel grid's steps (rows a whole number of screen pixels apart, the half-leading whole too, so the letters stay sharp:
   36 px at the standard 22 px letters). lead0 is the old 1.42 spacing: the room's height is still counted in it, so the box keeps its size.
   sb: the gap after a sentence, about 0.4 of a row (14 px at the standard size), in whole screen pixels */
L.leads = f => { const P = window.PERF, ld = k => (14 * f.n + 2 * Math.round((k * 11 * f.n - 14 * f.n) / 2)) / P.dpr; f.lead = ld(1.6); f.lead0 = ld(1.42); f.sb = Math.round(f.lead * .4 * P.dpr) / P.dpr; return f; };
/* SJ-14: slight tighten (~1 px smaller letters, ~5–10% tighter spacing) used only on the few passages that overflow one page */
L.tightOf = (f, width) => { const P = window.PERF, sn = v => Math.round(v * P.dpr) / P.dpr;
  const px = sn(Math.max(11, f.px - 1)), lead = sn(Math.max(px * 1.44, f.lead0)), sb = sn(Math.max(4, lead * .28));
  return { px, lead, sb, cols: Math.floor(width / (px * 7 / 11) - .2) }; };
/* SJ-12 (look D: one sentence to a line): where a sentence ends inside a passage, the index of the space after it. A full stop, question
   mark, exclamation mark or ellipsis (closing quotes allowed) followed by a space and a word that starts like a sentence (a capital, a
   figure, an opening quote). Not after an abbreviation (“U.S.”, “Mr.”, “e.g.”): there no break is the safe side. The words never change */
/* SJ-12 (look D: figures in gold, so the eye lands on the numbers first). One small, boring rule, so it never marks a wrong thing: money
   (a currency sign and a figure, with bn, tn, m, k or the word) and percentages. Years, counts and bare figures are not marked. Returns
   [start, end] in code points */
L.figs = text => { const out = [], re = /[$€£]\d+(?:[.,]\d+)*(?:bn|tn|m|k|\s(?:billion|million|trillion)\b)?|\b\d+(?:[.,]\d+)*(?:%|\sper\scent\b)/gu; let m;
  while ((m = re.exec(text))) { const s0 = Array.from(text.slice(0, m.index)).length; out.push([s0, s0 + Array.from(m[0]).length]); } return out; };
L.breaks = text => { const out = [], re = /[.!?…][”’")\]]* (?=[“‘"(\[]?[\p{Lu}\d$€£])/gu; let m;
  while ((m = re.exec(text))) { const w = text.slice(0, m.index + 1).split(' ').pop();
    if (/^(?:\p{Lu}\.){2,}$/u.test(w) || /^(?:Mr|Mrs|Ms|Dr|St|No|vs|e\.g|i\.e|etc|Inc|Ltd|Co|Jr|Sr)\.$/i.test(w)) continue; out.push(m.index + m[0].length - 1); }
  return out; };
L.snap = () => { if (!el) return; const P = window.PERF; inner.style.left = '0px'; inner.style.top = '0px'; const r = inner.getBoundingClientRect(), f = v => { const x = (v * P.dpr) % 1; return (x > .5 ? x - 1 : x) / P.dpr; }; inner.style.left = (-f(r.left)) + 'px'; inner.style.top = (-f(r.top)) + 'px'; };

const live = new Set();
function clear() { anims.forEach(a => { try { a.cancel(); } catch (e) { /* ignore */ } }); anims = []; live.forEach(a => { try { a.onfinish = null; a.cancel(); } catch (e) { /* ignore */ } }); live.clear(); if (S) clearTimeout(S.pumpT); }
/* THE LAG FIX (SJ-6): a letter's animation is made about a second and a half before its moment and taken away the moment it is
   out. In SJ-4 every letter of a line had its animation from the line's first instant to its last; with a scene's whole passage
   in one box that would be up to a thousand running animations (each a layer for the graphics chip to keep). Now there are
   about eighty at any time, however long the passage. The timing is the same: each animation is pinned to the passage's own
   start on the browser's clock, so a letter made late still appears at its planned picture. */
/* SJ-9 (P5): the look-ahead is half a second (it was one and a half): each letter's animation makes the browser keep the letter as a
   layer of its own from the moment the animation is made, so about forty letters were layers at any time while a line was typed; now
   about fifteen. Half a second is still far more than any stall of the page, and the pump runs every 150 ms to keep the window full */
/* SJ-15 (speed): the animations are also TAKEN AWAY in batches. Until now each letter's animation was cancelled the instant it finished and
   each flare's layer fell away when it ended: about sixty times a second the browser had to rebuild its list of layers for the whole
   page (the trace of 4 Dec: 1.7 ms each time, the largest part of the browser's own work while Max types). Now a finished letter keeps
   its (invisible, finished) animation until the next pump, 150 ms at most, and the pump takes away everything that is over in one go:
   one rebuild every 150 ms. What the reader sees is unchanged: a letter still appears at its planned picture, on the browser's clock. */
/* 5 Dec fix: a letter whose animation ended during a stall of the page could be drawn invisible until the next pump (up to 150 ms) while later letters were
   already there: gaps, then a burst. The end of a 'steps(1, end)' fill was the cause (reproduced with the page stalled 350 ms every 900 ms); the letter's own
   animation now ends at full opacity (linear, 0 until its last 2%), so a finished letter is always drawn, and batching stays. */
function pump(tk) { if (tk !== token || !S || S.done || S.pausedAt != null) return; const O = S.t0 + S.paused, now = tNow(), lim = now + 500, cells = S.cells, at = S.times, A = S.A, B = S.B, fl = S.hold + S.decay;
  while (S.fin < S.next && at[S.fin] + 34 <= now) { const i = S.fin++, a = A[i]; if (!a) continue; cells[i].style.opacity = '1'; live.delete(a); A[i] = null; try { a.cancel(); } catch (e) { /* ignore */ } }
  while (S.finB < S.next && at[S.finB] + fl + 34 <= now) { const i = S.finB++, b = B[i]; if (!b) continue; live.delete(b); B[i] = null; try { b.cancel(); } catch (e) { /* ignore */ } }
  while (S.next < cells.length && at[S.next] <= lim) { const i = S.next++, c = cells[i]; if (!c) continue;
    const a = c.animate([{ opacity: 0 }, { opacity: 0, offset: .98 }, { opacity: 1 }], { duration: 1, delay: Math.max(0, at[i]), easing: 'linear', fill: 'forwards' }); a.startTime = O; live.add(a); A[i] = a;
    const h = c.lastElementChild; if (h && h.className === 'h') { const b = h.animate([{ opacity: 1 }, { opacity: 1, offset: S.hold / fl, easing: 'cubic-bezier(.25,.6,.3,1)' }, { opacity: 0 }], { duration: fl, delay: Math.max(0, at[i]), fill: 'forwards' }); b.startTime = O; live.add(b); B[i] = b; } }
  if (S.fin < cells.length || S.finB < cells.length) S.pumpT = setTimeout(() => pump(tk), 150); }
function settle(tk) { if (tk !== token || !S || S.done) return; S.done = true; clear(); el.classList.add('whole'); car.style.opacity = '0'; if (L.onDone) L.onDone(S.id); }

/* show a passage. o: id, cps, breath, whole (no typing), flare, fade, parts: [[start, end], …] one for each script line in it,
   dfn: [[start, end, key], …] the marked terms (positions in this text) */
L.show = (text, o = {}) => {
  const P = window.PERF, tk = ++token, T = Array.from(text); clear(); outing = false;
  [wrap, inner, bar].forEach(e => e.getAnimations().forEach(a => a.cancel()));
  const parts = o.parts && o.parts.length ? o.parts : [[0, T.length]], dfn = o.dfn || [], fig = o.fig || [];
  const keyAt = i => { for (const d of dfn) if (i >= d[0] && i < d[1]) return d[2]; return ''; };
  /* SJ-12: o.sb puts each sentence on a line of its own (a block break after it); o.fig marks figures' letters (gold). Positions count
     code points, as T does */
  const brk = new Set(), figAt = i => fig.some(f => i >= f[0] && i < f[1]);
  if (o.sb) { const cp = []; let k = 0; for (const ch of text) { cp.push(k); k += ch.length; } const idx = new Map(cp.map((v, i) => [v, i])); L.breaks(text).forEach(j => { if (idx.has(j)) brk.add(idx.get(j)); }); }
  const fr = document.createDocumentFragment(), cells = []; let w = null, df = null, dk = '', ln = null, pi = -1, nonSp = 0;
  T.forEach((ch, i) => {
    while (pi < parts.length - 1 && i >= parts[pi + 1][0]) { pi++; ln = document.createElement('span'); ln.className = 'ln'; fr.appendChild(ln); w = null; df = null; }
    if (ch === ' ') { const box0 = i >= parts[pi][1] ? fr : ln; if (brk.has(i)) { const b = document.createElement('span'); b.className = 'sb'; b.setAttribute('aria-hidden', 'true'); box0.appendChild(b); } box0.appendChild(document.createTextNode(' ')); cells.push(null); w = null; df = null; return; }
    if (!w) { w = document.createElement('span'); w.className = 'w'; ln.appendChild(w); df = null; }
    const k = keyAt(i); if (k !== dk || (k && !df)) { dk = k; df = null; if (k) { df = document.createElement('dfn'); df.className = 'df'; df.dataset.d = k; df.tabIndex = 0; w.appendChild(df); } }
    const c = document.createElement('span'); c.className = figAt(i) ? 'c g' : 'c'; c.textContent = ch; if (k) c.style.setProperty('--ph', (nonSp * 7) % 2 ? '1' : '0'); nonSp++;
    if (o.flare !== false && !o.whole) { const h = document.createElement('i'); h.className = 'h'; h.textContent = ch; c.appendChild(h); } (df || w).appendChild(c); cells.push(c); });
  el.textContent = ''; el.className = o.whole ? 'whole' : ''; el.appendChild(fr); if (sr) sr.textContent = text; car.style.opacity = '0';
  S = { id: o.id, done: !!o.whole, t0: clock(), end: 0, len: T.length, rests: [], times: [], paused: 0, pausedAt: null, timer: 0, total: 0, cells: [], next: 0, pumpT: 0, fin: 0, finB: 0, A: [], B: [] };
  if (o.whole) { if (o.fade) { const a = inner.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }); anims.push(a); a.onfinish = () => { anims = anims.filter(x => x !== a); }; } return S; }   /* SJ-9: a finished fade is not counted as alive */
  /* the plan: one letter every F pictures; a rest after a comma, a longer one after a full stop; all in whole pictures */
  /* SJ-6b: any rate (40 a second is one letter every 1.5 pictures at 60 Hz): the plan is exact, and each letter is put on the whole picture nearest its time */
  const step = Math.max(P.T, 1000 / (o.cps || 30)), r1 = Math.round(170 / P.T) * P.T, r2 = Math.round(380 / P.T) * P.T, hold = Math.max(1, Math.round(40 / P.T)) * P.T, decay = 320;
  let t = P.T * 2.5; const at = [];
  T.forEach((ch, i) => { at.push(Math.round(t / P.T) * P.T); t += step; if (ch === ' ' && o.breath) t += step * o.breath; const nx = T[i + 1]; if (nx === ' ' || nx === undefined) { if (ch === ',' || ch === ';') { S.rests.push([t, t + r1]); t += r1; } else if ('.!?:'.includes(ch) && nx === ' ') { S.rests.push([t, t + r2]); t += r2; } } });
  const end = at[at.length - 1] + P.T, D = end + decay + hold + 200; S.end = end; S.times = at; S.step = step; S.total = end + hold + decay + 60;
  const pos = cells.map(c => c ? [c.offsetLeft + c.offsetWidth + (c.offsetParent === el ? 0 : c.offsetParent.offsetLeft), c.offsetTop + (c.offsetParent === el ? 0 : c.offsetParent.offsetTop)] : null), cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 22, lh = parseFloat(cs.lineHeight) || fs * 1.42, oy = Math.round(((lh - fs * 14 / 11) / 2 + fs * 3 / 11) * P.dpr) / P.dpr;
  S.cells = cells; S.next = 0; S.hold = hold; S.decay = decay;
  const kf = [{ transform: `translate(0px,${oy}px)`, opacity: 0, offset: 0, easing: 'steps(1, end)' }]; let lastOff = 0;
  pos.forEach((p, i) => { if (!p) return; const off = at[i] / D; if (off <= lastOff) return; lastOff = off; kf.push({ transform: `translate(${p[0] + 1}px,${p[1] + oy}px)`, opacity: 1, offset: off, easing: 'steps(1, end)' }); });
  const lp = kf[kf.length - 1]; kf.push({ transform: lp.transform, opacity: 0, offset: Math.min(.999, (end + hold) / D) }, { transform: lp.transform, opacity: 0, offset: 1 });
  { const ca = car.animate(kf, { duration: D, fill: 'both' }); ca.startTime = S.t0; anims.push(ca); }
  pump(tk);
  S.timer = setTimeout(() => settle(tk), S.total);
  return S;
};
/* a press while he types: the passage is whole at once */
L.finish = () => { if (!S || S.done) return false; clearTimeout(S.timer); S.pausedAt = null; settle(token); return true; };
L.typing = () => !!S && !S.done && tNow() < S.end;
L.done = () => !S || S.done || tNow() >= S.end;
/* is he speaking, is he in a rest, how many letters are out */
L.state = () => { if (!S || S.done) return { on: false, rest: false, n: S ? S.len : 0 }; const t = tNow(); if (t >= S.end) return { on: false, rest: false, n: S.len };
  let n = 0; const a = S.times; while (n < a.length && a[n] <= t) n++; return { on: true, rest: S.rests.some(r => t >= r[0] && t < r[1]), n }; };
/* how long from now until letter i is out (0 when it already is, or when the passage stands whole) */
L.until = i => { if (!S || S.done || !S.times.length) return 0; return Math.max(0, S.times[Math.min(S.times.length - 1, Math.max(0, i))] - tNow()); };
L.duration = () => S ? S.end : 0;
/* pause and resume: the letters wait where they are */
L.pause = () => { if (!S || S.done || S.pausedAt != null) return; S.pausedAt = clock(); clearTimeout(S.timer); clearTimeout(S.pumpT); [...anims, ...live].forEach(a => { try { a.pause(); } catch (e) { /* ignore */ } }); };
L.resume = () => { if (!S || S.pausedAt == null) return; S.paused += clock() - S.pausedAt; S.pausedAt = null; [...anims, ...live].forEach(a => { try { a.play(); } catch (e) { /* ignore */ } }); if (!S.done) { const tk = token; S.timer = setTimeout(() => settle(tk), Math.max(0, S.total - tNow())); pump(tk); } };
/* which script line of the passage is being typed (for cooling the ones before it): mark .ln spans */
L.cool = k => { if (!el) return; const ls = el.children; let i = 0; for (const e of ls) { if (e.className && e.className.indexOf('ln') === 0) { const past = k >= 0 && i < k; if (e.__past !== past) { e.__past = past; e.classList.toggle('past', past); } i++; } } };
/* the change from one passage to the next: a bar of light passes over it and takes it away (down on Next, up on Back) */
L.out = (dir = 1) => { if (!S || outing) return Promise.resolve(); outing = true; const h = wrap.offsetHeight || 60, D = 240; car.style.opacity = '0';
  const a = wrap.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${dir * h}px)` }], { duration: D, easing: 'linear', fill: 'forwards' });
  inner.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * h}px)` }], { duration: D, easing: 'linear', fill: 'forwards' });
  bar.animate(dir > 0 ? [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${h}px)`, opacity: 1, offset: .9 }, { transform: `translateY(${h}px)`, opacity: 0 }] : [{ transform: `translateY(${h}px) scaleY(-1)`, opacity: 1 }, { transform: 'translateY(0) scaleY(-1)', opacity: 1, offset: .9 }, { transform: 'translateY(0) scaleY(-1)', opacity: 0 }], { duration: D + 30, easing: 'linear' });
  return a.finished.catch(() => {}); };
L.clear = () => { ++token; clear(); if (S) clearTimeout(S.timer); S = null; if (el) { el.textContent = ''; } if (sr) sr.textContent = ''; };
L.count = () => anims.length + live.size;
})();
