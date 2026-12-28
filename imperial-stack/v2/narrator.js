/* The Imperial Stack v2 · narrator.js (round EN-1, 12 Dec 2026; handoff claude/handoffs/en-1-entrance-build-12-dec.md §2.1 and §2.2)
   THE SHARED BOX. One narrator's box for every tab of the dashboard, in the story's grammar: a name plate, the line typed at 40 letters
   a second by the story's own typing engine (v2/line.js: the same file as story/line.js, built from one source in imperial-stack-work,
   prototypes/sj-feel/src/line.js), pages that turn at full sentences, one bar (Back · the keys · Skip · Continue), Space and the arrow
   keys, and a sheet on a phone. A press never skips: the first press makes the page whole, the second moves on; Back gives the page
   before, whole. Under reduced motion every page stands whole at once.
   Two uses, one box:
   · open(o): an INTRODUCTION, a list of beats. Each beat is one picture and one to three pages; a page's cues fire as the typing reaches
     the words that name them (o.onCue), so the picture changes at the word. The last beat hands over: its button names the control to
     press, and o.onEnd('done') lights it. Skip (and Escape) is there from the first beat to the last.
   · say(o): ONE LINE outside an introduction (the chip pressed, a step met for the first time): the same box, lower, no Skip, no dots.
   chip(o) is the narrator folded away: a small plate in the tab's corner that brings the box back.
   A narrator can tell a whole tab through say() and open() without a second box: the lines are data (v2/lines.js), keyed by step or
   object. Colours come from the Look (narrator.css); the portrait is fetched only when the box first opens for that narrator.
   Seam: ISX.narrator { open, say, close, next, back, skip, chip, chipOff, where, on, ready }. Bus event: narrator { id, act, beat, page }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var root = X.root, U = X.util, esc = U.esc;
  var el = null, parts = {}, cur = null, pg = [], bi = 0, pi = 0, cueT = [], fired = null, lineReady = null, tok = 0, chips = {}, seq = 0;
  var PH = function () { return window.innerWidth < 641; };
  /* a narrator's skin: 'story' (the story's box, pixel letters), 'oval' (a caption in the dashboard's own materials) or 'card' (the same
     caption with the Circuit's corners). ISX.narrator.skins[id] overrides it (stills and trials only; nothing on the site sets it) */
  var SK = {}, skinOf = function (w) { return SK[w.id] || w.skin || 'story'; }, softOf = function (w) { return skinOf(w) !== 'story'; };
  var rm = function () { return !!X.reduce || root.classList.contains('rm'); };

  /* the screen's rhythm and its pixel grid, as the story's perf.js gives them to the typing engine (the dashboard has no PERF of its own) */
  function perf() {
    if (!window.PERF) window.PERF = { hz: 60, T: 1000 / 60, dpr: window.devicePixelRatio || 1, __nrb: true };
    var P = window.PERF; if (!P.__nrb) return P;
    P.dpr = window.devicePixelRatio || 1;
    if (!P.__m) { P.__m = true; var t = [], l = 0, t0 = 0, R = [48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];
      var f = function (x) { if (!t0) t0 = x; if (l && x - l > 1) t.push(x - l); l = x; if (x - t0 < 400) requestAnimationFrame(f); else if (t.length >= 8) { t.sort(function (a, b) { return a - b; }); var hz = 1000 / t[Math.floor(t.length * .2)], best = R.reduce(function (a, b) { return Math.abs(b - hz) < Math.abs(a - hz) ? b : a; }); P.hz = best; P.T = 1000 / best; } };
      requestAnimationFrame(f); }
    return P;
  }
  /* the typing engine and the pixel face arrive once, before the first line */
  function ready() {
    if (lineReady) return lineReady;
    var font = document.fonts && document.fonts.load ? document.fonts.load('22px "Departure Mono"').catch(function () {}) : Promise.resolve();
    var eng = window.LINE ? Promise.resolve() : new Promise(function (res) { var n = 0, t = setInterval(function () { if (window.LINE || ++n > 100) { clearInterval(t); res(); } }, 50); });
    lineReady = Promise.all([font, eng]).then(function () { perf(); });
    return lineReady;
  }

  /* ---------- the box ---------- */
  var CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>';
  var CHEVL = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
  function build() {
    el = document.createElement('section'); el.className = 'nrb'; el.id = 'isx-nrb'; el.hidden = true; el.setAttribute('role', 'region');
    el.innerHTML = '<svg class="nrb-lens" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="nrb-lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="a"/><stop offset="1" class="b"/></linearGradient>'
      + '<linearGradient id="nrb-le" x1="0" x2="1" y1="0" y2="0"><stop offset="0" class="e0"/><stop offset=".5" class="e1"/><stop offset="1" class="e0"/></linearGradient><linearGradient id="nrb-li" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="i0"/><stop offset=".4" class="i1"/><stop offset="1" class="i1"/></linearGradient></defs><path class="g" d="' + lensPath(2.3) + '"/><path class="i" transform="translate(500 100) scale(.982 .925) translate(-500 -100)" d="' + lensPath(2.3) + '"/><path class="t" d="M9 100H24M976 100H991"/></svg>'
      + '<div class="nrb-holo" aria-hidden="true"><i class="nrb-hc"></i><span class="nrb-hg"><i class="nrb-hf"></i><i class="nrb-hy"></i></span><i class="nrb-he"></i></div>'
      + '<div class="nrb-pane" aria-hidden="true"><b></b><img alt="" decoding="async"><i class="nrb-face"></i></div>'
      + '<div class="nrb-main"><div class="nrb-rail"><b class="nrb-name"></b><span class="nrb-meta"></span><span class="nrb-dots" aria-hidden="true"></span><a class="nrb-sub" target="_blank" rel="noopener" hidden><i aria-hidden="true"></i><span></span></a><button type="button" class="nrb-x" aria-label="Close" hidden>×</button></div>'
      + '<div class="nrb-says"><div class="nrb-lwrap"><div class="nrb-linner"><p class="nrb-line" aria-hidden="true"></p><i class="nrb-car" aria-hidden="true"></i></div></div><i class="nrb-scan" aria-hidden="true"></i><p class="nrb-sr" aria-live="polite"></p><p class="nrb-line nrb-meas whole" aria-hidden="true"></p></div></div>'
      + '<nav class="nrb-bar" aria-label="The narrator’s controls"><button type="button" class="nrb-b nrb-back" title="Back (←)" aria-label="Back">' + CHEVL + '<span>Back</span></button>'
      + '<span class="nrb-keys" aria-hidden="true"><kbd>Space</kbd>goes on</span><button type="button" class="nrb-b plain nrb-auto" aria-pressed="false" title="Play for me: the pages turn by themselves at a reading pace (Space)" hidden><i class="nrb-ai" aria-hidden="true"></i><span>Play for me</span></button><span class="nrb-pg" aria-hidden="true"></span><div class="nrb-time" role="group" aria-label="The introduction’s timeline" hidden></div><span class="nrb-sp"></span>'
      + '<button type="button" class="nrb-b plain nrb-era" hidden><span class="nrb-el">Skip to an era</span><span class="nrb-es">Skip era</span></button><button type="button" class="nrb-b plain nrb-skip"></button><button type="button" class="nrb-next"><small>Next</small><b>Continue</b>' + CHEV + '</button></nav>'
      + '<div class="nrb-cf" role="alertdialog" aria-modal="false" aria-labelledby="nrb-cf-q" hidden><p id="nrb-cf-q">The argument rests on the whole cycle; skip anyway?</p><div class="nrb-cfb"><button type="button" class="nrb-b nrb-cf-keep">Keep watching</button></div></div>';
    root.appendChild(el);
    var q = function (s) { return el.querySelector(s); };
    parts = { time: q('.nrb-time'), pane: q('.nrb-pane'), face: q('.nrb-face'), img: q('.nrb-pane img'), mono: q('.nrb-pane b'), name: q('.nrb-name'), meta: q('.nrb-meta'), dots: q('.nrb-dots'), x: q('.nrb-x'), says: q('.nrb-says'), wrap: q('.nrb-lwrap'), inner: q('.nrb-linner'),
      line: q('.nrb-line'), car: q('.nrb-car'), scan: q('.nrb-scan'), sr: q('.nrb-sr'), meas: q('.nrb-meas'), back: q('.nrb-back'), keys: q('.nrb-keys'), pgn: q('.nrb-pg'), skip: q('.nrb-skip'), era: q('.nrb-era'), sub: q('.nrb-sub'), cf: q('.nrb-cf'), cfKeep: q('.nrb-cf-keep'), cfb: q('.nrb-cfb'), cfQ: q('.nrb-cf p'), auto: q('.nrb-auto'), next: q('.nrb-next'), nextS: q('.nrb-next small'), nextL: q('.nrb-next b') };
    parts.next.addEventListener('click', function () { next(); });
    parts.auto.addEventListener('click', function () { auto(!AU.on); });
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; AU.hover = true; autoHold(); });
    el.addEventListener('pointerleave', function () { if (!AU.hover) return; AU.hover = false; autoResume(1200); });
    parts.back.addEventListener('click', function () { back(); });
    /* EN-5c-pick6 (Elias, 17 Dec: “it should be possible to skip to the next era rather than waiting for the whole thing to finish, but make sure it warns
       that the argument rests on the full historical cycle”): an introduction that gives eraOf gets “Skip to the next era” and a short confirm, Keep watching first. */
    parts.era.addEventListener('click', function () { eraAsk(true); });
    parts.cfKeep.addEventListener('click', function () { eraAsk(false); });
    /* EN-5d (Elias, 18 Dec: “a reader can skip to a certain era like with the story”): the confirm lists every other era, not only the next one */
    parts.cfb.addEventListener('click', function (e) { var b = e.target.closest('.nrb-cf-go'); if (!b) return; var j = +b.dataset.j; eraAsk(false, true); if (j === -2) { if (cur && cur.freely) cur.freely(); return; } if (j >= 0) { autoClear(); go(j); } });
    parts.skip.addEventListener('click', function () { if (cur && cur.mode === 'line' && cur.alt) { var a = cur.alt; close('alt'); try { a.fn(); } catch (e) { /* ignore */ } return; } skip(); });
    parts.x.addEventListener('click', function () { close('close'); });
    parts.says.addEventListener('click', function (e) { if (e.target.closest('dfn')) return; next(); });
    parts.img.addEventListener('load', function () { parts.img.classList.add('on'); });
    parts.time.addEventListener('click', function (e) { var b = e.target.closest('.nrb-ev'); if (!b || b.disabled || !cur || !cur.time) return; go(cur.time[+b.dataset.k].at); });
  }
  /* the lens: a superellipse, so the rim curves all the way round and its top and bottom are highest in the middle (never a straight run) */
  function lensPath(n) { var d = '', N = 180; for (var i = 0; i < N; i++) { var t = i / N * 2 * Math.PI, c = Math.cos(t), sn = Math.sin(t); d += (i ? 'L' : 'M') + (500 + 499 * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / n)).toFixed(1) + ' ' + (100 + 99 * (sn < 0 ? -1 : 1) * Math.pow(Math.abs(sn), 2 / n)).toFixed(1); } return d + 'Z'; }
  function who(w) {
    el.dataset.who = w.id; el.dataset.skin = softOf(w) ? 'oval' : 'story'; el.dataset.shape = skinOf(w); el.setAttribute('aria-label', 'The narrator: ' + w.name);
    /* a narrator may bring a sheet of faces (one row of w.faces.n drawings): a page picks one (face: 0…), the first is the resting one */
    if (w.faces && !w.faces.holo) { if (parts.face.dataset.src !== w.faces.src) { parts.face.dataset.src = w.faces.src; parts.face.style.backgroundImage = 'url("' + w.faces.src + '")'; parts.face.style.backgroundSize = (w.faces.n * 100) + '% 100%'; } parts.face.hidden = false; } else parts.face.hidden = true;
    /* a hologram's sheet is a mask: the drawing's lines, lit in the Look's own light (fetched here, when the box first opens for this narrator) */
    if (w.faces && w.faces.holo) { el.style.setProperty('--nrb-holo', 'url("' + w.faces.src + '")'); el.style.setProperty('--nrb-fn', w.faces.n); el.style.setProperty('--nrb-fp', '0% 0'); el.dataset.holo = '1'; if (w.faces.eyes) { el.style.setProperty('--nrb-eyes', 'url("' + w.faces.eyes + '")'); el.dataset.eyes = '1'; } else { el.style.removeProperty('--nrb-eyes'); delete el.dataset.eyes; } } else { el.style.removeProperty('--nrb-holo'); el.style.removeProperty('--nrb-eyes'); delete el.dataset.holo; delete el.dataset.eyes; }
    parts.name.textContent = w.name; parts.mono.textContent = w.mono || w.name.charAt(0);
    if (parts.img.dataset.src !== (w.img || '')) { parts.img.classList.remove('on'); parts.img.dataset.src = w.img || ''; if (w.img) parts.img.src = w.img; else parts.img.removeAttribute('src'); }   /* fetched here, when the box first opens for this narrator */
  }

  /* ---------- the letters on the screen's pixel grid, and the room they have ---------- */
  var F = { px: 22, lead: 32, sb: 11, rows: 4, room: 139 };
  function fit(rows) {
    var P = perf(), soft = !!(cur && cur.who && softOf(cur.who));
    if (soft) { var px0 = PH() ? 16.5 : 19, ld0 = Math.round(px0 * 1.5); F = { px: px0, lead: ld0, sb: 0, rows: rows, room: rows * ld0 + 2 };
      el.style.setProperty('--nrb-s', px0 + 'px'); el.style.setProperty('--nrb-lh', ld0 + 'px'); el.style.setProperty('--nrb-sb', '0px'); el.style.setProperty(cur.mode === 'line' ? '--nrb-room1' : '--nrb-room', F.room + 'px'); return; }
    var want = PH() ? 15.5 : 19, per = want * P.dpr / 11, n = Math.max(1, Math.round(per));
    if (11 * n / P.dpr < 13.5) n++;
    var px = 11 * n / P.dpr, lead = (14 * n + 2 * Math.round((1.45 * 11 * n - 14 * n) / 2)) / P.dpr, sb = Math.round(lead * .34 * P.dpr) / P.dpr;
    F = { px: px, lead: lead, sb: sb, rows: rows, room: Math.ceil(rows * lead + (rows > 2 ? 2 : 1) * sb) };   /* the rows, and the gaps between two or three sentences */
    el.style.setProperty('--nrb-s', px + 'px'); el.style.setProperty('--nrb-lh', lead + 'px'); el.style.setProperty('--nrb-sb', sb + 'px');
    el.style.setProperty(cur && cur.mode === 'line' ? '--nrb-room1' : '--nrb-room', F.room + 'px');
  }
  /* the height a text takes in the box, one sentence to a line as the typing engine sets it (LINE.show with sb) */
  function tall(t) {
    var m = parts.meas, br = window.LINE && F.sb ? window.LINE.breaks(t) : [], h = '', a = 0;
    br.forEach(function (j) { h += esc(t.slice(a, j)) + '<span class="sb"></span> '; a = j + 1; }); h += esc(t.slice(a));
    m.innerHTML = h; return m.offsetHeight;
  }
  /* pages: whole sentences while they fit the room; a sentence longer than the room turns at its own semicolon, colon, dash or comma */
  function sentences(t) { var br = window.LINE ? window.LINE.breaks(t) : [], out = [], a = 0; br.forEach(function (j) { out.push(t.slice(a, j)); a = j + 1; }); out.push(t.slice(a)); return out.filter(function (s) { return s.trim(); }); }
  /* EN-6b (28 Dec 2026): a page may say where a sentence too long for the box had better turn (turn: the words that open the next part); the parts are kept together as long as they fit */
  function splitTurn(s, room, turn) {
    var at = (turn || []).map(function (w) { return s.indexOf(w); }).filter(function (i) { return i > 0; }).sort(function (a, b) { return a - b; }); if (!at.length) return splitLong(s, room);
    var L = [], acc = ''; [0].concat(at).forEach(function (a, i) { var x = s.slice(a, i < at.length ? at[i] : s.length).trim(), j = acc ? acc + ' ' + x : x; if (tall(j) <= room) acc = j; else { if (acc) L.push(acc); if (tall(x) <= room) acc = x; else { var M = splitLong(x, room); acc = M.pop(); L = L.concat(M); } } }); if (acc) L.push(acc); return L; }
  function splitLong(s, room) {
    var out = [], rest = s, guard = 0;
    while (tall(rest) > room && guard++ < 12) {
      var cut = -1, strong = -1, re = /[;:,—–] /g, m, words;
      while ((m = re.exec(rest))) { var k = m.index + 1; if (tall(rest.slice(0, k)) <= room) { cut = k; if (m[0].charAt(0) !== ',') strong = k; } else break; }
      if (strong > 0 && strong >= cut * .45) cut = strong;   /* a semicolon, a colon or a dash is a better place to turn than a comma */
      if (cut < 0) { words = rest.split(' '); var acc = ''; for (var i = 0; i < words.length; i++) { var t2 = acc ? acc + ' ' + words[i] : words[i]; if (tall(t2) > room) break; acc = t2; } cut = Math.max(1, acc.length); }
      out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest); return out;
  }
  function paginate(beat, room) {
    var out = [];
    beat.pages.forEach(function (p) {
      var S = sentences(p.s), acc = '', subs = [];
      S.forEach(function (s) {
        var t = acc ? acc + ' ' + s : s;
        if (tall(t) <= room) { acc = t; return; }
        if (acc) { subs.push(acc); acc = ''; }
        if (tall(s) <= room) acc = s; else { var L = splitTurn(s, room, p.turn); acc = L.pop(); L.forEach(function (x) { subs.push(x); }); }
      });
      if (acc) subs.push(acc);
      var cues = (p.cue || []).slice(), start = (p.on || []).slice();
      subs.forEach(function (t, k) {
        var mine = []; cues = cues.filter(function (c) { var at = c[0] ? t.indexOf(c[0]) : 0; if (at < 0 && k < subs.length - 1) return true; mine.push([Math.max(0, at), c.slice(1), at >= 0 && c[0] ? c[0].length : 0]); return false; });
        out.push({ s: t, src: p, sub: k, on: k === 0 ? start : [], cue: mine.map(function (c) { return [Array.from(t.slice(0, c[0])).length, c[1], c[2] ? Array.from(t.substr(c[0], c[2])).length : 0]; }) });
      });
    });
    return out;
  }

  /* ---------- showing a page ---------- */
  /* the next era: the first beat after this one whose era differs and goes on for more than one beat (a one-beat look ahead, such as the longue durée's “Then and now”, is not an era) */
  function eraNext() { if (!cur || !cur.eraOf || cur.mode === 'line') return -1; var e0 = cur.eraOf(bi), n = cur.beats.length; for (var j = bi + 1; j < n; j++) { var e = cur.eraOf(j); if (e !== e0 && (j === n - 1 || cur.eraOf(j + 1) === e)) return j; } return -1; }
  function eraYear(j) { var t = cur && cur.time || []; for (var i = 0; i < t.length; i++) if (t[i].at >= j) return String(t[i].y); return ''; }
  /* EN-5d: the first beat of every era other than this one (an era of one beat counts only as the last beat), in the telling's order */
  function eraTargets() { if (!cur || !cur.eraOf || cur.mode === 'line') return []; var n = cur.beats.length, e0 = cur.eraOf(bi), seen = {}, out = [];
    for (var j = 0; j < n; j++) { var e = cur.eraOf(j); if (seen[e]) continue; if (j === n - 1 || cur.eraOf(j + 1) === e) { seen[e] = 1; if (e !== e0) out.push({ j: j, e: e, fwd: j > bi }); } }
    return out; }
  function eraAsk(on, quiet) { if (!el) return; var T = eraTargets(); if (on && !T.length) return; parts.cf.hidden = !on; el.classList.toggle('nrb-cfon', !!on);
    if (on) { var fwd = T.some(function (t) { return t.fwd; });
      parts.cfQ.textContent = fwd ? 'The argument rests on the whole cycle; skip anyway?' : 'Go back to an earlier era?';
      Array.prototype.forEach.call(parts.cfb.querySelectorAll('.nrb-cf-go'), function (b) { parts.cfb.removeChild(b); });
      T.forEach(function (t) { var y = eraYear(t.j), b = document.createElement('button'); b.type = 'button'; b.className = 'nrb-b plain nrb-cf-go'; b.dataset.j = String(t.j); b.textContent = (t.fwd ? 'Skip to ' : 'Back to ') + (y || 'this era'); parts.cfb.appendChild(b); });
      if (cur.freely) { var fb = document.createElement('button'); fb.type = 'button'; fb.className = 'nrb-b plain nrb-cf-go'; fb.dataset.j = '-2'; fb.textContent = 'Explore freely'; parts.cfb.appendChild(fb); }   /* EN-6: the way out stands beside the eras, on a phone too */
      if (AU.on) auto(false); try { parts.cfKeep.focus({ preventScroll: true }); } catch (e) { /* no focus */ } }
    else if (!quiet) { try { parts.era.focus({ preventScroll: true }); } catch (e) { /* no focus */ } } }
  function clearCues() { cueT.forEach(clearTimeout); cueT = []; }
  function fire(names) { if (!cur || !fired || !names || !names.length) return;   /* EN-1, 13 Dec: a cue can come before the first page has set up its list (seen once in entrance-check) */ names.forEach(function (n) { if (fired.indexOf(n) < 0) fired.push(n); }); if (cur.onCue) { try { cur.onCue(bi, names, pi, fired.slice()); } catch (e) { /* the box never breaks on a tab's cue */ } } }
  function fireAll() { clearCues(); var P = pg[pi]; if (!P) return; P.cue.forEach(function (c) { fire(c[1]); }); }
  function syncBar() {
    if (!cur) return; var intro = cur.mode !== 'line', B = cur.beats[bi], lastB = bi === cur.beats.length - 1, lastP = pi === pg.length - 1;
    parts.back.disabled = bi === 0 && pi === 0; parts.back.hidden = !intro && pg.length < 2;
    parts.skip.hidden = intro ? (cur.noSkip || (lastB && lastP)) : !cur.alt; parts.x.hidden = intro;
    var ets = intro ? eraTargets() : []; parts.era.hidden = !ets.length; if (ets.length) parts.era.title = 'Skip to an era: ' + ets.map(function (t) { return eraYear(t.j); }).filter(Boolean).join(', ') + '. The argument rests on the whole cycle.';
    if (!parts.cf.hidden && !ets.length) eraAsk(false, true);
    parts.pgn.textContent = softOf(cur.who) && intro ? (bi + 1) + ' of ' + cur.beats.length : pg.length > 1 ? (pi + 1) + '/' + pg.length : '';
    el.classList.toggle('nrb-end', lastB && lastP);
    var end = lastB && lastP, lab = end ? (B.next || cur.endLabel || (intro ? 'Start' : 'Carry on')) : 'Continue';
    parts.nextL.textContent = lab; parts.nextS.textContent = end ? (intro ? 'Go' : 'OK') : 'Next'; parts.next.setAttribute('aria-label', end ? lab : 'Continue: the next line');
    if (intro) { var d = ''; for (var i = 0; i < cur.beats.length; i++) d += '<i class="' + (i < bi ? 'on' : i === bi ? 'now' : '') + '"></i>'; parts.dots.innerHTML = d; parts.dots.style.setProperty('--nrb-dw', Math.max(4, Math.min(12, Math.floor(220 / cur.beats.length) - 3)) + 'px'); } else parts.dots.innerHTML = '';
    var ev = cur.time ? timeSync() : null;
    parts.meta.innerHTML = cur.meta ? cur.meta(B, bi, ev) : '';
    /* EN-5c-pick6: a Substack piece that covers this scene, as a small link in the era's own look */
    var lk = cur.mode !== 'line' && cur.link ? cur.link(bi) : null; parts.sub.hidden = !lk;
    if (lk && parts.sub.getAttribute('href') !== lk[1]) { parts.sub.setAttribute('href', lk[1]); parts.sub.querySelector('span').textContent = 'Related · ' + lk[0]; parts.sub.setAttribute('aria-label', 'Related · ' + lk[0] + ' · a piece on Substack, opens in a new tab'); parts.sub.title = lk[0] + ' · ' + lk[2] + ' · on Substack'; }
  }
  /* ---------- the timeline: one bar under the caption; an event unlocks when the telling first reaches its beat, and an unlocked one is a way back ---------- */
  function evOf(i) { var T = cur.time, e = 0; for (var k = 0; k < T.length; k++) if (T[k].at <= i) e = k; return e; }
  function timeBuild() {
    var T = cur.time, h = '<i class="nrb-tt"><i class="nrb-tf"></i></i>';
    var an = cur.anchors || null;   /* EN-6 (19 Dec 2026): the big years stand at fixed places along the bar, dim until they are reached; the year that is told rides on the playhead (they used to move and vanish under the pointer) */
    T.forEach(function (e, k) { h += '<button type="button" class="nrb-ev lock' + (an && (an.indexOf(String(e.y)) >= 0 && !T.slice(k + 1).some(function (e2) { return e2.y === e.y; })) ? ' anc' : '') + '" data-k="' + k + '" style="left:' + (k / (T.length - 1) * 100).toFixed(2) + '%" disabled><i></i><span>' + esc(e.y) + '</span></button>'; });
    if (an) h += '<b class="nrb-ph" aria-hidden="true"><span></span></b>';
    parts.time.classList.toggle('fixed', !!an); parts.time.innerHTML = h; parts.time.hidden = false;
  }
  function timeSync() {
    var T = cur.time, e = evOf(bi), fresh = e > cur.tmax; if (fresh) cur.tmax = e;
    var a = T[e].at, z = e < T.length - 1 ? T[e + 1].at : cur.beats.length, fr = Math.min(1, (bi - a + (pg.length ? pi / pg.length : 0)) / Math.max(1, z - a));
    parts.time.style.setProperty('--nrb-tp', Math.min(100, (e + fr) / (T.length - 1) * 100).toFixed(2) + '%');
    /* EN-5c-pick6: where the dates stand close (the longue durée's 22 on a laptop), a date shows only where it does not touch its neighbour; the date
       of now always shows, and the dates beside it step back for it (before: every date of four or five letters showed, and they ran together) */
    var nT = T.length, step = parts.time.clientWidth / Math.max(1, nT - 1), tight = step < 43, show = [];
    if (tight) { var lw = function (x) { return String(T[x].y).length * 6.4 + 8; }, last = -1e9, lastW = 0; show[e] = 1;
      for (var x = 0; x < nT; x++) { var px = x * step; if (x === e) { last = px; lastW = lw(x); continue; } if (px - last >= (lastW + lw(x)) / 2 + 3 && Math.abs(px - e * step) >= (lw(x) + lw(e)) / 2 + 3) { show[x] = 1; last = px; lastW = lw(x); } } }
    var an = cur.anchors, hd = parts.time.querySelector('.nrb-ph span'); if (hd) hd.textContent = cur.yearOf && cur.yearOf() || String(T[e].y);
    Array.prototype.forEach.call(parts.time.querySelectorAll('.nrb-ev'), function (b, k) {
      var open = k <= cur.tmax, anc = b.classList.contains('anc'), hid = an ? !anc : tight && !show[k];
      b.className = 'nrb-ev ' + (anc ? 'anc ' : '') + (k === e ? 'now' : open ? 'done' : 'lock') + (hid ? ' hid' : '') + (fresh && k === e && !rm() ? ' pop' : ''); b.disabled = !open;
      b.title = open ? T[k].y + ' · ' + T[k].t : ''; b.setAttribute('aria-label', open ? T[k].y + ': ' + T[k].t + (k === e ? ' (now)' : '. Go back here') : 'Not reached yet'); if (k === e) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    return T[e];
  }
  function go(i) { if (!cur) return; var L = window.LINE; if (L && L.typing && L.typing()) L.finish(); el.classList.remove('nrb-talk'); i = Math.max(0, Math.min(cur.beats.length - 1, i)); if (i === bi) return; enterBeat(i, i < bi ? 0 : 1, i < bi); }
  function showPage(whole, dir) {
    var P = pg[pi], L = window.LINE; if (!P || !cur) return; clearCues(); var my = ++tok; autoPage(my, P);
    var w = whole || rm() || !L || !!(cur.beats[bi] && cur.beats[bi].whole);   /* EN-4: a title card or a newsreel shows its page whole */
    syncBar();
    if (cur.onPage) { try { cur.onPage(bi, pi, pg.length, P); } catch (e) { /* ignore */ } }
    if (P.on && P.on.length) fire(P.on);
    X.emit('narrator', { id: cur.id, act: 'page', beat: bi, page: pi, mode: cur.mode });
    if (!L) { parts.line.className = 'nrb-line whole'; parts.line.textContent = P.s; parts.sr.textContent = P.s; fireAll(); autoReady(my); return; }
    L.mount({ line: parts.line, inner: parts.inner, wrap: parts.wrap, sr: parts.sr, caret: parts.car, scan: parts.scan });
    var soft = softOf(cur.who);
    if (cur.who.faces) { var fk = Math.max(0, Math.min(cur.who.faces.n - 1, P.src && P.src.face != null ? P.src.face : (cur.beats[bi].face || 0))); var fp = (cur.who.faces.n > 1 ? fk / (cur.who.faces.n - 1) * 100 : 0) + '% 0'; parts.face.style.backgroundPosition = fp; el.style.setProperty('--nrb-fp', fp); }
    var lens = skinOf(cur.who) === 'lens', plain = soft && !lens;   /* the lens keeps the story's way of typing (its pace, its breaths, the flare on each letter) in the dashboard's own face */
    var pc = lens && cur.pace ? cur.pace(bi) : null;   /* EN-1d: an introduction may set the pace of a beat (the order: a typist, a teleprinter, a terminal) */
    var S = L.show(P.s, { id: my, cps: (plain ? 48 : 40) * (cur.speed || 1) * (pc ? pc[0] : 1), breath: plain ? 0 : pc ? pc[1] : .12, whole: w, fade: w && !rm(), sb: !soft, flare: !plain, fig: L.figs(P.s) });
    el.classList.toggle('nrb-talk', !w);
    parts.line.classList.add('nrb-line'); L.snap();
    if (w) { fireAll(); markAll(my, 260); autoReady(my); return; }
    P.cue.forEach(function (c) { var ms = L.until(c[0]); cueT.push(setTimeout(function () { if (my === tok) fire(c[1]); }, ms)); if (c[2] && cur.mark && cur.mark(c[1])) { var me = L.until(c[0] + c[2] - 1); cueT.push(setTimeout(function () { if (my === tok) mark(c, my); }, me + 140)); } });
    L.onDone = function (id) { if (id === my && my === tok) { fireAll(); el.classList.remove('nrb-talk'); markAll(my, 0); autoReady(my); } };
  }
  /* ---------- EN-5b (Elias, 15 Dec: “it should have the option to be put on autoplay at a reasonable pace”): Play for me ----------
     A page turns by itself once its line has typed and a reading pause has passed: 230 words a minute from the page's start, then a beat
     (0.9 s), longer where the stage holds something to look at (cur.extra: an archive piece, a title card). It holds while the pointer is
     on the box, while a dialog is open (an archive piece opened large, the tab picker) or the film is busy (a rupture, the newsreel:
     cur.busy), and while the tab is hidden; any key or press of the reader's starts the pause again. Space turns it on and off; the
     reader's choice lasts the visit. Off by default (his word to come). Nothing is sent anywhere. */
  var AU = { on: false, t: 0, my: 0, ready: 0, t0: 0, words: 0, hover: false, due: 0 };
  function autoAble() { return !!(cur && cur.autoplay && AU.on); }
  function autoShow() { if (!el || !parts.auto) return; parts.auto.setAttribute('aria-pressed', AU.on ? 'true' : 'false'); parts.auto.querySelector('span').textContent = AU.on ? 'Playing for you' : 'Play for me'; el.classList.toggle('nrb-auto-on', AU.on); if (parts.keys) parts.keys.innerHTML = cur && cur.autoplay ? '<kbd>Space</kbd>' + (AU.on ? 'pauses' : 'plays') + ' · <kbd>→</kbd>goes on' : '<kbd>Space</kbd>goes on'; }
  function autoClear() { clearTimeout(AU.t); AU.t = 0; AU.due = 0; if (el) { el.classList.remove('nrb-auto-run'); el.style.removeProperty('--nrb-auto'); } }
  function autoPage(my, P) { autoClear(); AU.my = my; AU.ready = 0; AU.t0 = performance.now(); AU.words = String(P.s || '').split(/\s+/).filter(Boolean).length; }
  function autoBlocked() { if (document.hidden || AU.hover) return true;   /* a dialog counts only while it is open on screen (the phone's tab picker stays in the page, out of sight) */
    var open = [].some.call(document.querySelectorAll('[aria-modal="true"]:not([hidden])'), function (d) { if (d.closest('#isx-nrb')) return false; var r = d.getBoundingClientRect(), c = getComputedStyle(d); return r.width > 8 && r.height > 8 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05; });
    return open || !!(cur && cur.busy && cur.busy()); }
  function autoArm(min) {
    autoClear(); if (!autoAble() || AU.ready !== AU.my || AU.my !== tok) return;
    var read = AU.words * 60000 / 230, ex = 0; try { ex = cur.extra ? +cur.extra(bi, pi) || 0 : 0; } catch (e) { ex = 0; }
    var wait = Math.max(min || 0, read - (performance.now() - AU.t0)) + 900 + ex; wait = Math.round(Math.max(600, wait));
    AU.due = performance.now() + wait; el.style.setProperty('--nrb-auto', wait + 'ms'); el.classList.remove('nrb-auto-run'); void el.offsetWidth; el.classList.add('nrb-auto-run');
    AU.t = setTimeout(autoGo, wait); }
  function autoGo() { AU.t = 0; if (!autoAble() || AU.my !== tok) return; if (autoBlocked()) { el.classList.remove('nrb-auto-run'); AU.t = setTimeout(function () { autoResume(900); }, 500); return; } el.classList.remove('nrb-auto-run'); next(); }
  function autoReady(my) { if (my !== tok) return; AU.ready = my; autoArm(0); }
  function autoHold() { if (!AU.t) return; autoClear(); }
  function autoResume(min) { if (!autoAble() || AU.ready !== AU.my || AU.my !== tok) return; if (autoBlocked()) { clearTimeout(AU.t); AU.t = setTimeout(function () { autoResume(min); }, 500); return; } autoArm(min); }
  function auto(on) { AU.on = !!on; autoShow(); if (AU.on) { AU.t0 = Math.min(AU.t0, performance.now()); autoResume(400); } else autoClear(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) autoHold(); else autoResume(1200); });
  /* a key or a press of the reader's (other than the box's own Next and the switch) starts the pause again */
  ['keydown', 'pointerdown', 'wheel'].forEach(function (k) { window.addEventListener(k, function (e) { if (!AU.t || !cur) return; var t = e.target; if (t && t.closest && t.closest('.nrb-next, .nrb-auto')) return; if (k === 'keydown' && (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter')) return; autoArm(2500); }, { capture: true, passive: true }); });

  /* ---------- EN-5b: the marker. Where a line quotes the archive piece on the stage (cur.mark says which cues), a soft band sweeps under
     the quoted words once they are typed, left to right, line by line (the explainer's highlighter over a document). Reduced motion:
     the band stands at once. ---------- */
  var MKs = { my: 0, k: [] };
  function mark(c, my) {
    if (my !== tok || !parts.line) return; var key = c[0] + ':' + c[2]; if (MKs.my !== my) MKs = { my: my, k: [] }; if (MKs.k.indexOf(key) >= 0) return; MKs.k.push(key);
    var line = parts.line, i0 = c[0], i1 = c[0] + c[2];
    var cells = [].slice.call(line.querySelectorAll('.c')); if (!cells.length) return;
    /* cells are the letters only (spaces have none): count letters up to the phrase */
    var t = Array.from((pg[pi] && pg[pi].s) || ''), k = 0, a = -1, b = -1; for (var i = 0; i < t.length; i++) { if (t[i] === ' ') continue; if (i >= i0 && a < 0) a = k; if (i < i1) b = k; k++; }
    if (a < 0 || b < a) return; var rows = [], lr = line.getBoundingClientRect();
    for (var j = a; j <= b && j < cells.length; j++) { var r = cells[j].getBoundingClientRect(), y = Math.round(r.top - lr.top), row = rows.length && Math.abs(rows[rows.length - 1].y - y) < 4 ? rows[rows.length - 1] : null;
      if (!row) { row = { y: y, x0: r.left - lr.left, x1: r.right - lr.left, h: r.height }; rows.push(row); } else row.x1 = r.right - lr.left; }
    line.classList.add('nrb-mkd'); var d = 0;
    rows.forEach(function (row) { var m = document.createElement('i'); m.className = 'nrb-mk'; m.setAttribute('aria-hidden', 'true'); m.style.left = (row.x0 - 3).toFixed(1) + 'px'; m.style.top = (row.y + row.h * .18).toFixed(1) + 'px'; m.style.width = (row.x1 - row.x0 + 6).toFixed(1) + 'px'; m.style.height = (row.h * .74).toFixed(1) + 'px'; line.appendChild(m);
      var dur = Math.max(260, Math.min(700, (row.x1 - row.x0) * 1.6)); if (m.animate && !rm()) m.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: dur, delay: d, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' }); d += dur * .8; });
  }
  function markAll(my, delay) { var P = pg[pi]; if (!P || !cur || !cur.mark || my !== tok) return; P.cue.forEach(function (c) { if (!c[2] || !cur.mark(c[1])) return; if (delay) cueT.push(setTimeout(function () { mark(c, my); }, delay)); else mark(c, my); }); }

  function enterBeat(i, dir, whole) {
    bi = i; var B = cur.beats[bi]; fired = [];
    if (cur.onBeat) { try { cur.onBeat(bi, dir, B); } catch (e) { /* ignore */ } }
    place(); fit(cur.rows); pg = paginate(B, F.room); pi = dir < 0 ? pg.length - 1 : 0;
    if (cur.atPage && dir > 0) { pi = Math.max(0, Math.min(pg.length - 1, Math.round(cur.atPage * pg.length))); cur.atPage = 0; for (var j = 0; j < pi; j++) { fire(pg[j].on); pg[j].cue.forEach(function (c) { fire(c[1]); }); } }   /* MD-1: back where the reader left off, the page and not only the scene; what its earlier pages brought stands there */   /* the box takes its place for this beat before its pages are cut to it */
    if (dir < 0) { for (var k = 0; k < pg.length - 1; k++) { fire(pg[k].on); pg[k].cue.forEach(function (c) { fire(c[1]); }); } }   /* Back gives the beat before, whole */
    X.emit('narrator', { id: cur.id, act: 'beat', beat: bi, mode: cur.mode });
    showPage(whole || dir < 0, dir);
  }
  function next() {
    if (!cur) return; var L = window.LINE; autoClear();
    if (cur.hold && cur.hold()) return;   /* EN-4: a press during a rupture or the newsreel finishes it first */
    if (L && L.typing && L.typing()) { L.finish(); fireAll(); el.classList.remove('nrb-talk'); return; }   /* a press never skips: first the page whole */
    fireAll();
    if (pi < pg.length - 1) { for (var k = 0; k <= pi; k++) { /* cues of pages read stay fired */ } pi++; showPage(false, 1); return; }
    if (bi < cur.beats.length - 1) { enterBeat(bi + 1, 1); return; }
    close('done');
  }
  function back() {
    if (!cur) return; var L = window.LINE; autoClear(); if (L && L.typing && L.typing()) L.finish();
    if (pi > 0) { pi--; var keep = []; for (var k = 0; k <= pi; k++) { (pg[k].on || []).forEach(function (n) { keep.push(n); }); pg[k].cue.forEach(function (c) { c[1].forEach(function (n) { keep.push(n); }); }); }
      fired = []; if (cur.onBeat) { try { cur.onBeat(bi, 0, cur.beats[bi]); } catch (e) { /* ignore */ } } fire(keep); showPage(true, -1); return; }
    if (bi > 0) enterBeat(bi - 1, -1, true);
  }
  /* EN-1 (13 Dec, his word: the argument is the historical progression, so the order's telling cannot be skipped): an introduction opened with noSkip has no Skip button and Escape does nothing; leaving the tab still ends it. force is for the checks only (ISX.narrator.skip(true)). */
  function skip(force) { if (cur && cur.mode !== 'line' && (force === true || !cur.noSkip)) close('skip'); }

  /* ---------- where the box stands ---------- */
  function place() {
    if (!el || !cur) return; var p = cur.place ? cur.place(PH(), cur.mode) : null, s = el.style;
    ['--nrb-x', '--nrb-tx', '--nrb-b', '--nrb-w'].forEach(function (k) { s.removeProperty(k); });
    if (PH()) { if (p && p.b != null) s.setProperty('--nrb-b', p.b + 'px'); }
    else if (p) { if (p.x != null) { s.setProperty('--nrb-x', p.x + 'px'); s.setProperty('--nrb-tx', '0'); } if (p.b != null) s.setProperty('--nrb-b', p.b + 'px'); if (p.w != null) s.setProperty('--nrb-w', p.w + 'px'); }
  }
  function relay() { if (!cur) return; place(); var b0 = bi, p0 = pi; fit(cur.rows); pg = paginate(cur.beats[b0], F.room); pi = Math.min(p0, pg.length - 1); showPage(true, 0); }
  var rsT = 0; window.addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(function () { if (cur) relay(); }, 160); });
  /* EN-5c-pick6 (Elias, 17 Dec: the text “sometimes … cuts off”): the pages are measured in the box's font; an era's own font (the 1800s' Fell, the
     teleprinter's Courier, the terminal's mono) can arrive after the first measure, cold, in the artifact. When a font finishes loading, the page is
     measured again; the words already shown stay shown (relay keeps the page). */
  if (document.fonts && document.fonts.addEventListener) { var fnT = 0; document.fonts.addEventListener('loadingdone', function () { clearTimeout(fnT); fnT = setTimeout(function () { if (cur && cur.mode !== 'line' && !(window.LINE && window.LINE.typing && window.LINE.typing())) relay(); }, 120); }); }

  function start(o, mode) {
    if (!el) build();
    if (cur) drop('replace');
    var my = ++seq;
    cur = { id: o.id, mode: mode, who: o.who, pace: o.pace || null, time: mode === 'intro' && o.time && o.time.length > 1 && skinOf(o.who) === 'lens' ? o.time : null, tmax: -1, beats: o.beats, atPage: o.atPage || 0, meta: o.meta, onBeat: o.onBeat, onCue: o.onCue, onPage: o.onPage, onEnd: o.onEnd, hold: o.hold || null, eraOf: o.eraOf || null, link: o.link || null, place: o.place, endLabel: o.endLabel, speed: o.speed, alt: o.alt || null, noSkip: !!o.noSkip, yearOf: o.yearOf || null, anchors: o.anchors || null, freely: o.freely || null, autoplay: !!o.autoplay && mode === 'intro', mark: o.mark || null, extra: o.extra || null, busy: o.busy || null, rows: o.rows || (mode === 'line' ? 0 : (PH() ? (window.innerHeight >= 780 ? 6 : 5) : (softOf(o.who) ? (window.innerHeight >= 740 ? 4 : 3) : 4))),   /* EN-5c-pick6 (Elias, 17 Dec: “the text box should be a little bit bigger”): the lens holds four lines where the window is tall enough, so fewer sentences break across pages */ back: document.activeElement && document.activeElement !== document.body ? document.activeElement : null, keep: !!o.keepFocus };
    el.dataset.mode = mode; el.dataset.tab = o.id; who(o.who);
    parts.skip.textContent = mode === 'line' ? (o.alt ? o.alt.label : '') : PH() ? 'Skip' : (o.skip || 'Skip the introduction');
    if (mode !== 'line' && o.skipLabel) parts.skip.setAttribute('aria-label', o.skipLabel); else parts.skip.removeAttribute('aria-label'); parts.skip.title = mode !== 'line' && o.skipLabel ? o.skipLabel + ' (Esc)' : '';
    parts.line.textContent = ''; el.hidden = false; place(); parts.auto.hidden = !cur.autoplay; autoShow();
    if (cur.time) { el.dataset.time = '1'; timeBuild(); cur.tmax = o.free ? cur.time.length - 1 : evOf(Math.max(0, o.at || 0)) - 1; }   /* free (EN-4 phase 4): a reader who has heard it to the end finds every date open */ else { delete el.dataset.time; parts.time.hidden = true; parts.time.innerHTML = ''; }
    return ready().then(function () {
      if (my !== seq || !cur) return false;
      if (mode === 'line') {   /* a line takes the rows it needs, three at most; longer lines turn the page */
        cur.rows = 1; fit(1); var need = 1; for (var r = 1; r <= 3; r++) { fit(r); need = r; if (tall(o.beats[0].pages.map(function (p) { return p.s; }).join(' ')) <= F.room) break; } cur.rows = need; }
      requestAnimationFrame(function () { if (my === seq && el) el.classList.add('in'); });
      enterBeat(Math.max(0, Math.min(o.beats.length - 1, o.at || 0)), 1, false);
      if (!cur.keep) { try { parts.next.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      X.emit('narrator', { id: cur.id, act: 'open', mode: mode });
      return true;
    });
  }
  function drop(why) {
    if (!cur) return; var c = cur; cur = null; clearCues(); autoClear(); ++tok; if (window.LINE) { window.LINE.onDone = null; window.LINE.clear(); }
    el.classList.remove('in', 'nrb-talk', 'nrb-cfon'); el.hidden = true; if (parts.cf) parts.cf.hidden = true;
    X.emit('narrator', { id: c.id, act: why, mode: c.mode });
    return c;
  }
  function close(why) {
    var c = drop(why || 'close'); if (!c) return;
    if (c.onEnd) { try { c.onEnd(why || 'close'); } catch (e) { /* the tab stays as it is */ } }
    if (!c.keep && c.back && c.back.isConnected && c.back.getClientRects().length && document.activeElement && (document.activeElement === document.body || !document.activeElement.isConnected)) { try { c.back.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }

  /* ---------- keys: Space, Enter and → go on, ← goes back, Escape skips (an introduction) or closes (a line) ---------- */
  window.addEventListener('keydown', function (e) {
    if (!cur || e.metaKey || e.ctrlKey || e.altKey || (X.cmp && X.cmp.on)) return;   /* EN-5d: the compare view has the keys while it is up */
    var k = e.key, t = e.target, inBox = el.contains(t), ctl = t && t.closest && t.closest('button, a[href], input, select, textarea, [role="button"], [tabindex="0"]');
    if (cur.mode === 'line') {   /* a line never takes the tab's own keys: only Escape, and the keys pressed inside the box */
      if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close('close'); }
      else if (inBox && (k === 'ArrowRight' || k === 'ArrowLeft')) { e.preventDefault(); e.stopPropagation(); if (k === 'ArrowRight') next(); else back(); }
      return;
    }
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (parts.cf && !parts.cf.hidden) { eraAsk(false); return; } skip(); return; }
    if (ctl && ctl.matches('input, select, textarea')) return;
    if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); if (k === 'ArrowRight') next(); else back(); return; }
    if (ctl && t.closest('.en5-hot') && (k === ' ' || k === 'Enter')) return;   /* EN-5c-pick4: a map's card button, or its card, keeps its own press */
    if (parts.cf && !parts.cf.hidden && k !== 'Escape') { if (!(t && parts.cf.contains(t)) && (k === ' ' || k === 'Enter' || k === 'ArrowRight' || k === 'ArrowLeft')) e.preventDefault(); return; }   /* the era confirm takes the keys while it is up */
    if (k === ' ' && cur.autoplay) { if (inBox && ctl && ctl !== parts.next) return; e.preventDefault(); e.stopPropagation(); auto(!AU.on); return; }
    if (k === ' ' || k === 'Enter') { if (inBox && ctl) return;   /* a button of the box keeps its own press */ e.preventDefault(); e.stopPropagation(); next(); }
  }, true);

  /* ---------- the chip ---------- */
  function chip(o) {
    var c = chips[o.id]; if (!c) { c = chips[o.id] = document.createElement('button'); c.type = 'button'; c.className = 'nrb-chip'; c.id = 'isx-nrbchip-' + o.id; c.addEventListener('click', function () { if (c.__go) c.__go(); }); }
    c.dataset.who = o.who.id; c.__go = o.onPress; c.title = o.title || ''; c.setAttribute('aria-label', o.label.replace(/<[^>]+>/g, ''));
    c.innerHTML = '<i' + (o.who.faces ? (o.who.faces.holo ? ' class="f h" style="--nrb-holo:url(' + esc(o.who.faces.src) + ');--nrb-fn:' + o.who.faces.n + '"' : ' class="f" style="background-image:url(' + esc(o.who.faces.src) + ');background-size:' + (o.who.faces.n * 100) + '% 100%"') : '') + '>' + (o.who.faces ? '' : esc(o.who.mono || o.who.name.charAt(0))) + (o.who.img ? '<img alt="" decoding="async" src="' + esc(o.who.img) + '">' : '') + '</i><span>' + o.label + '</span>';
    if (o.host && c.parentNode !== o.host) o.host.appendChild(c);
    c.hidden = false; requestAnimationFrame(function () { c.classList.add('in'); });
    return c;
  }
  function chipOff(id) { var c = chips[id]; if (c) { c.classList.remove('in'); c.hidden = true; } }

  X.narrator = {
    open: function (o) { return start(o, 'intro'); },
    say: function (o) { return start({ id: o.id, who: o.who, beats: [{ pages: o.pages || [{ s: o.s }], next: o.next || 'Carry on' }], meta: o.meta, onEnd: o.onEnd, place: o.place, alt: o.alt, keepFocus: o.keepFocus !== false }, 'line'); },
    close: function (why) { close(why || 'close'); }, next: next, back: back, skip: skip, go: go, auto: function (on) { if (on == null) return AU.on; auto(on); return AU.on; }, chip: chip, chipOff: chipOff, ready: ready, relay: relay,
    skins: SK, get on() { return cur ? cur.id : null; }, get mode() { return cur ? cur.mode : null; },
    /* EN-6: the year on the header and on the playhead, when the picture's own clock turns within a scene */
    year: function (t, told) { if (!cur || cur.mode === 'line' || !cur.time) return; var b = parts.meta && parts.meta.querySelector('b'), p = parts.time.querySelector('.nrb-ph span'); var h9 = told || t; if (b && b.textContent !== h9) b.textContent = h9; if (p && p.textContent !== t) p.textContent = t; },
    where: function () { return cur ? { id: cur.id, mode: cur.mode, beat: bi, beats: cur.beats.length, page: pi, pages: pg.length, sent: pg[pi] ? cur.beats[bi].pages.indexOf(pg[pi].src) : 0, sub: pg[pi] ? pg[pi].sub : 0, subs: pg.filter(function (q) { return pg[pi] && q.src === pg[pi].src; }).length, typing: !!(window.LINE && window.LINE.typing && window.LINE.typing()), text: pg[pi] ? pg[pi].s : '', fired: (fired || []).slice(), room: F.room, px: F.px, get rect() { var r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; } } : null; },
    pagesOf: function (beat, rows) { if (!el) build(); var h = el.hidden; el.hidden = false; fit(rows || (PH() ? 5 : 4)); var r = paginate(beat, F.room).map(function (p) { return { s: p.s, cue: p.cue, h: tall(p.s) }; }); el.hidden = h; return { room: F.room, pages: r }; }
  };
})();
