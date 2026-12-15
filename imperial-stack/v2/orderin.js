/* The Imperial Stack v2 · orderin.js (round EN-1, 12 Dec 2026; handoff claude/handoffs/en-1-entrance-build-12-dec.md §2.4 and §2.5)
   THE ORDER'S ENTRANCE. It replaces the tab's entry screen (v2/enter.js, 'profit') and the prologue (IN in v2/stage8.js): the order's own
   stage comes to life beat by beat while Elias tells it in the shared box (v2/narrator.js), in his own sentences (v2/lines.js, 'profit').
   Nothing stands in front of the stage; the telling cannot be skipped (his word, 13 Dec: the argument is the progression). EN-5a (15 Dec): a reader who has met it before
   gets the end card over the telling's end state (the old landing's content, 14 Dec: the order “opens first, whenever the tab is opened”), never the working view as a first drawing; the chip
   (“Elias Rutten · the introduction”) brings back the beat that belongs to the chapter they are in.
   The stage (v2/stage8.js) hands this file its tools once per instance (X.orrEntrance(ctx)) and asks it three things: opening() when the
   picture is first drawn, draw(g) on every drawing, and note() for the footnote under the picture.
   A beat's picture is a pure function of the beat and of the cues fired so far: its flags (the stage's own: us, al, r0–r4, cn, rim, fx,
   def, tic, a2016, curt … and this file's: the drawn scenes), the year the picture stands in, its flow layer and its camera. So Back
   gives the beat before whole, a redraw of the stage (a resize) changes nothing, and tools/entrance-check.js can ask every beat what it
   shows. The new drawings Elias approved on 12 Dec: the British order (sepia, an illustration), the two camps of the Cold War, the three
   pillars, the workers as figures; also steel in 1913 as bars, the royalty line, the iPhone's price and two dated tags. Each carries its name.
   The year at the upper left is a split-flap clock (X.flip, below), shared with the working view.
   Seam: stage.en { on(), k, start(k), end(how), sig(), beats, flagsOf(k, fired) }; X.orrEn (state that survives a redraw). */
(function () {
  'use strict';
  var HERE = document.currentScript && document.currentScript.src;   /* EN-1d: the era pictures are fetched beside this file when the telling begins */
  var X = window.ISX; if (!X) return;
  var KEY = 'isx-enter-profit';   /* the tab's one browser key: the same one the entry screen used, so nobody who has met the tab is made to sit through it */
  var S0 = X.orrEn = X.orrEn || { on: false, k: 0, fired: [], seen: false };
  var SHORT = { full: ['us', 'al', 'alp', 'ru', 'cn', 'r0', 'r1', 'r2', 'r3', 'r4', 'rim', 'rimI', 'rimF'], names: ['rn0', 'rn1', 'rn2', 'rn3', 'nm0', 'nm1', 'nm2', 'nm3'], pilAll: ['pil', 'pil1', 'pil2', 'pil3', 'pilB', 'pilX1', 'pilX3'] };
  /* this file's own parts of the picture (the stage's flags are in stage8.js FLAGS) */
  var ENF = ['gbSun', 'gbRing', 'gbIn', 'gbOut', 'gbLoan', 'gbLoop', 'gbPulse', 'gbRiv', 'gbSteel', 'gbFin', 'gbFence', 'gbPref', 'gbSter', 'cw44', 'cwPole', 'cwBloc', 'cwGone', 'conv', 'ghost', 'count', 'roy', 'iph',
    'pil', 'pil1', 'pil2', 'pil3', 'pilB', 'pilX1', 'pilX3', 'pilBr3', 'pilH', 'cap', 'xi', 'life', 'hand', 'arr', 'arr1', 'arr2', 'arr3', 'ev5lend', 'ev5ott', 'ev5gold', 'ev5dev', 'ev5peg', 'ev5nato', 'ev5wp', 'ev5maas', 'shd', 'ev5trips'];
  var expand = function (a) { var o = []; (a || []).forEach(function (f) { if (SHORT[f]) SHORT[f].forEach(function (x) { o.push(x); }); else o.push(f); }); return o; };
  var off = function () { var U = X.util; return !!U && (U.stGet('isx-enter') === 'off' || U.stGet('isx-intro') === 'off'); };   /* a reader's own “no introductions” (the Circuit's tick): the end card, not the telling */
  var testOff = function () { return !!X.util && X.util.stGet('isx-tips-sim') === 'off'; };   /* the check scripts' switch only (no page writes it): the working view, for the checks of the working view */
  var seen = function () { return !!X.util && (X.util.stGet(KEY) === '1' || X.util.stGet(KEY + '-done') === '1'); };
  if (window.__isxReplay && X.util) { X.util.stSet(KEY, null); X.util.stSet(KEY + '-done', null); }
  /* EN-5a (Elias, 15 Dec: “the bug where it shows the old order is here again. Fix it once and for all”). The cause: the tab's first drawing
     armed the telling on ONE stage and waited (350 ms at least; while the page was hidden, another view or the entry screen was in front, up
     to 120 s). If the page drew the stage again in that wait (a resize, a scrollbar, a window that settles: the Claude app opens a file
     hidden and then sizes it), the wait watched a stage nobody saw and gave up, and the new stage was never asked: the working view. Stored
     flags (seen, 'off') also sent a reader straight to it. Now ONE gate: every drawing of the story stage asks opening(); what is due (the
     telling, or the end card for a reader who has met it) is kept here, outside any stage, and waits for whatever is missing without end;
     the working view is a first drawing only by the reader's choice (an address that names a year) or the checks' switch.
     X.orderWhy says which gate decided (p4/preview-report.js prints it; tools/entrance-check.js runs the matrix). */
  var why = function (w) { X.orderWhy = w; (window.__isxOrderWhy = window.__isxOrderWhy || []).push(w + ' @' + Math.round(performance.now())); };
  var arm = function (d) { if (arm.t) return; var t0 = performance.now(), tick = function () { arm.t = 0; if (!S0.due || S0.on) return; if (X.view !== 'profit') return;   /* the tab's next drawing arms it again */
      var lv = X.orrEnLive, sg = lv && lv.stage && lv.stage(), miss = !X.util ? 'the page’s helpers' : !X.narrator ? 'the narrator' : !X.en4 ? 'the film (en4.js)' : !lv || !sg || !sg.isConnected ? 'a stage on screen' : document.hidden ? 'the page to be shown' : (X.enter && X.enter.on) || X.root.classList.contains('op-on') ? 'the screen in front to close' : '';
      if (miss) { if (performance.now() - t0 > 1500) X.orderWhy = 'waiting for ' + miss; arm.t = setTimeout(tick, 300); return; }
      S0.due = false; lv.first(); };
    arm.t = setTimeout(tick, d); };

  /* THE YEAR AS A SPLIT-FLAP CLOCK (Elias, 12 Dec: “I would like the year numbers to fold like on one of those clocks when they turn to a new
     year”). It is the stage's own year (v2/orrery.js writes it through here), so the introduction and the working view share one clock.
     el keeps its text in a hidden span (the checks and the stage's roll read el.textContent); each character is a tile whose upper half
     folds down onto the lower. el._hold: a text that stands in place of the year (a drawn scene's date; a blank tile where it gives none).
     Reduced motion: the tiles change without the fold. */
  X.flip = function (el, text) {
    var t = String(el._hold != null ? el._hold : text), i, f; if (el._flp === t) return;
    var fresh = el._flp == null || el.children.length !== t.length + 1; el._flp = t;
    if (fresh) { el.classList.add('flp'); el.textContent = ''; var tx = document.createElement('span'); tx.className = 'flp-x'; el.appendChild(tx);
      for (i = 0; i < t.length; i++) { f = document.createElement('span'); f.className = 'fl'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<i class="t"></i><i class="b"></i><i class="f flt"></i><i class="f flb"></i>'; el.appendChild(f); } }
    el.firstChild.textContent = t.replace(/\s+$/, '');
    var still = fresh || X.reduce === true || (X.root && X.root.classList.contains('rm')) || !el.animate || !el.offsetWidth || document.hidden, n = 0;
    for (i = t.length - 1; i >= 0; i--) { f = el.children[i + 1]; var c = t.charAt(i), o = f.dataset.c;
      if (f._end) f._end();
      if (o === c) continue; f.dataset.c = c;
      var P = f.children;   /* t: the upper half, b: the lower, flt: the flap's front (the old upper half), flb: its back (the new lower half). Not “fb”: the page has a rule of that name (EN-1b, 13 Dec: it shrank the falling flap's letter) */
      if (still || o == null) { for (var j = 0; j < 4; j++) P[j].dataset.c = c; continue; }
      (function (f, P, c, o, d) {
        P[0].dataset.c = c; P[1].dataset.c = o; P[2].dataset.c = o; P[3].dataset.c = c; f.classList.add('go');
        var a1 = P[2].animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { duration: 150, delay: d, easing: 'cubic-bezier(.5, 0, 1, .6)', fill: 'both' }),
          a2 = P[3].animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }], { duration: 190, delay: d + 150, easing: 'cubic-bezier(.2, 1.3, .5, 1)', fill: 'both' });
        f._end = function () { f._end = null; try { a1.cancel(); a2.cancel(); } catch (e) { /* gone */ } f.classList.remove('go'); for (var j = 0; j < 4; j++) P[j].dataset.c = c; };
        a2.finished.then(function () { if (f._end) f._end(); }, function () { /* cancelled */ });
      })(f, P, c, o, n++ * 45);
    }
  };

  X.orrEntrance = function (T) {
    var C = T.C, st = T.st, L = T.L, Vw = T.Vw, Sx = T.Sx, Sy = T.Sy, el = T.el, wrap = T.wrap, stage = T.stage, gV = T.gV, gT = T.gT, isoB = T.isoB, clamp = T.clamp, lerp = T.lerp, reduce = T.reduce;
    var D = X.LINES && X.LINES.profit; if (!D || T.full) return null;
    var B = D.beatsOf ? D.beatsOf(S0.depth || 'pattern') : D.intro, N = B.length, tw = 0, chip = null, litT = 0;   /* EN-4: the telling has two depths (v2/en4-lines.js); B is the chosen one */

    /* ---------- what a beat shows ---------- */
    function stateOf(k, fired) {
      var b = B[k], F = [], y = b.y || 1995, lay = b.lay || 'earn', cam = b.cam || 'all';
      expand(b.on).concat(expand(fired)).forEach(function (f) { var m = /^([YLC]):(.+)$/.exec(f); if (!m) { if (F.indexOf(f) < 0) F.push(f); return; } if (m[1] === 'Y') y = +m[2]; else if (m[1] === 'L') lay = m[2]; else cam = m[2]; });
      return { F: F, y: y, lay: lay, cam: cam, scene: b.scene || '', data: !!b.y };
    }
    function year(y, jump) {
      cancelAnimationFrame(tw); tw = 0; if (Math.abs(st.yf - y) < .01) return;
      if (jump || reduce()) { C.stepTo(y); return; }
      var a = st.yf, d = Math.max(700, Math.min(2600, Math.abs(y - a) * 420)), t0 = performance.now();
      var f = function (now) { if (!wrap.isConnected || !S0.on) return; var q = clamp((now - t0) / d, 0, 1); C.stepTo(lerp(a, y, q * q * (3 - 2 * q))); tw = q < 1 ? requestAnimationFrame(f) : 0; };
      tw = requestAnimationFrame(f);
    }
    /* the footnote stands under the clock: measured after each beat and again when an era's letters change the clock's size */
    function fnAt() {
      var yr = C.counters && C.counters.querySelector('.orr-yr'), sr = stage.getBoundingClientRect(), r = yr ? yr.getBoundingClientRect() : null;
      if (T.compact) { HP = [10, Math.round(L.cy + L.ry[4] * (L.ph ? 2.5 : 1.3) + 44)]; }
      else if (r && r.width) { HP = [Math.round(r.left - sr.left), Math.round(r.bottom - sr.top) + 12]; stage.style.setProperty('--enfn', (HP[1] - 4) + 'px'); }
    }
    /* EN-1d, 13 Dec (Elias: “be more ambitious and do it to the whole orrery view”): the era a beat tells, and the change from one era to the
       next as a cross-fade of the whole page (a view transition, .9 s; at once with reduced motion). The beat's own picture is already in
       place when the old page is taken, so only the look changes in the fade. */
    var PACE = { type: [1.1, .3], telex: [1.5, 3], term: [1.5, 0], now: [1.1, .12] };   /* EN-5b (Elias, 15 Dec: “super slow”): the typist 0.8 → 1.1, today 1 → 1.1, the teleprinter's word-bursts 4 → 3 (measured: prototypes/en-5/PACE.md) */   /* letters a second (× 40) and the pause at a space (in letters): a typist, a teleprinter's bursts word by word, a terminal's stream, today */
    function eraOf(k) { if (B[k] && B[k].era) return B[k].era; return k < 4 ? 'type' : k < 6 ? 'telex' : k < 11 ? 'term' : 'now'; }   /* EN-4: every beat carries its era (v2/en4-lines.js) */
    function eraTo(ne) {
      var de = document.documentElement, was = X.root.dataset.era; if (was === ne) return;
      if (!was && HERE && !eraTo.got) { eraTo.got = 1; ['narr/elias-era-engr.webp', 'narr/elias-era-press.webp', 'narr/elias-era-pixel.webp', 'look/era-paper.webp', 'look/era-news.webp'].forEach(function (u) { try { var im = new Image(); im.decoding = 'async'; im.src = new URL(u, HERE).href; } catch (e) { /* the rule fetches it */ } }); }
      var go = function () { X.root.dataset.era = ne; if (S0.on) fnAt(); };
      /* EN-4 (Elias, 13 Dec: “the change of era needs a real transition”): going forward into a new era, the rupture of v2/en4.js runs and calls go at its turn */
      if (was && X.en4 && S0.on && X.en4.rupture(was, ne, go, B[S0.k])) return;
      if (was && document.startViewTransition && !reduce() && !document.hidden) {
        try { de.classList.add('isx-erax'); var vt = document.startViewTransition(go), done = function () { de.classList.remove('isx-erax'); }, no = function () { /* a quicker press skipped the fade */ }; vt.ready.catch(no); vt.updateCallbackDone.catch(no); vt.finished.then(done, done); return; }
        catch (e) { de.classList.remove('isx-erax'); }
      }
      go();
    }
    function apply(jump) {
      var s = stateOf(S0.k, S0.fired), hk = -1;
      s.F.forEach(function (f) { if (/^hl\d$/.test(f)) hk = +f.charAt(2); });
      wrap.classList.add('intro', 'en'); wrap.dataset.scene = s.scene; wrap.classList.toggle('en-yr', s.data); wrap.dataset.en = B[S0.k].id; X.root.classList.add('orr-en-on'); eraTo(eraOf(S0.k));   /* EN-1c/1d, 13 Dec (Elias): the box and the whole stage take the look of the era told */ if (window.scrollY) window.scrollTo(0, 0);   /* EN-1, 13 Dec: the telling stands alone (orderin.css: the page does not scroll under it) */
      ENF.forEach(function (f) { wrap.classList.toggle('b-' + f, s.F.indexOf(f) >= 0); });
      T.set(new Set(s.F), hk, s.lay); clock(S0.k);
      if (X.en4) X.en4.beat(B[S0.k], s.F, eraOf(S0.k), { stage: stage, wrap: wrap, hp: HP });   /* EN-4: the establishing card, the newsreel, the archive's inserts, the film's motion */
      fnAt();
      year(s.y, jump); var cw0 = apply.cam; apply.cam = s.cam; T.camTo(s.cam, jump || reduce() ? 0 : 1100, s.y, !jump && cw0 != null && cw0 !== s.cam && (/:/.test(s.cam) || /:/.test(cw0)));   /* EN-4 phase 5: to or from an event, the picture leans as the camera travels (v2/stage8.js lean) */
      C.render(st.yf);
      if (s.F.indexOf('hand') >= 0) lit(true);
    }
    /* the clock at the upper left: a data beat shows the picture's year; a drawn scene the date its lines give (clk in v2/lines.js) */
    var hold = null;
    function clock(k) { var yr = C.counters && C.counters.querySelector('.orr-yr'); hold = k == null ? null : (B[k].clk != null ? B[k].clk : null); if (!yr || !X.flip) return; yr._hold = hold; X.flip(yr, String(Math.round(st.yf))); }
    function lit(on) { clearTimeout(litT); if (C.play) C.play.classList.toggle('nrb-lit', !!on); if (on) { if (!(S0.lit > performance.now())) S0.lit = performance.now() + 6000; litT = setTimeout(function () { lit(false); }, Math.max(300, S0.lit - performance.now())); } else S0.lit = 0; }

    /* ---------- the telling ---------- */
    /* the caption stands on the picture's own axis, under it, clear of the left column: the eye goes down from the picture to the words */
    function place(ph, mode) { var r = stage.getBoundingClientRect(), b = Math.max(ph ? 8 : 14, Math.round(window.innerHeight - r.bottom) + (ph ? 8 : 18)); if (ph) return { b: b };
      if (mode === 'line') {   /* one line over the working view: clear of the chapter card on the left and of the years under the picture */
        var nar = wrap.querySelector('.orr-nar'), nr = nar && nar.getClientRects().length ? nar.getBoundingClientRect() : null, pr = C.play && C.play.getClientRects().length ? C.play.getBoundingClientRect() : null;
        var x0 = Math.round(nr ? Math.max(r.left + 16, nr.right + 14) : r.left + 16), w0 = Math.round(Math.max(520, Math.min(780, r.right - 20 - x0)));
        return { b: pr ? Math.max(b, Math.round(window.innerHeight - pr.top + 10)) : b, x: Math.min(x0, Math.round(r.right - 20 - w0)), w: w0 }; }
      var PB = C.pbox(), HW = 120, w = Math.round(Math.max(600, Math.min(880, PB.wp - 60, r.width - 60 - HW))) + HW, cx = r.left + PB.ox + PB.wp / 2;   /* the lens is centred on the picture's axis; the hologram stands at its left end (HW: its column in narrator.css) */
      return { b: b, x: Math.round(Math.max(r.left + 16, Math.min(r.right - 20 - w, cx - (w - HW) / 2 - HW))), w: w }; }
    function meta(b, i, ev) { return ev ? '<b>' + X.util.esc(ev.y) + '</b> · ' + X.util.esc(ev.t) : '<b>' + D.n + ' of 05</b> · ' + X.util.esc(D.tab) + ' · ' + X.util.esc(b.t); }
    function timeOf() { return (D.time || []).map(function (e) { var at = -1; B.forEach(function (b, k) { if (b.id === e[0]) at = k; }); return { at: at, y: e[1], t: e[2] }; }).filter(function (e) { return e.at >= 0; }); }
    var TIME = timeOf();
    function start(k, depth) {
      if (!X.narrator) return false;
      if (depth || !S0.depth) { S0.depth = depth || S0.depth || 'pattern'; if (D.beatsOf) { B = D.beatsOf(S0.depth); N = B.length; TIME = timeOf(); } }   /* EN-4: the depth the reader chose on the landing */
      if (X.en4) X.en4.landOff();
      T.filmStop(); S0.on = true; S0.k = clamp(k || 0, 0, N - 1); S0.fired = []; S0.seen = true; X.orrOpened = true; S0.due = false; S0.chose = null; S0.back = null; why('telling');
      if (X.util) X.util.stSet(KEY, '1');
      st.intro = true; st.reach = false; if (st.step) C.setStep(null); if (st.sel) C.unpick();
      if (chip) X.narrator.chipOff('profit');
      apply(true); T.calm();
      /* EN-1b (13 Dec): the box speaks to whichever stage is drawn NOW (X.orrEnLive), not to the one that opened it. The page draws the stage
         again when its room changes (a resize; the rows under the board stepping aside); the box then still held the old, detached stage:
         its place was measured on nothing (the lens left through the top of a laptop's window) and its cues changed a picture nobody saw. */
      X.narrator.open({ id: 'profit', who: D.who, beats: B, at: S0.k, meta: meta, autoplay: true, mark: function (n) { return !!(X.en4 && X.en4.mark && X.en4.mark(n)); }, extra: function () { return X.en4 && X.en4.extra ? X.en4.extra() : 0; }, busy: function () { return !!(X.en4 && X.en4.busy && X.en4.busy()); }, pace: function (k) { return PACE[eraOf(k)]; }, place: function (ph, mode) { return X.orrEnLive.place(ph, mode); }, time: TIME, free: !!(X.util && X.util.stGet && X.util.stGet(KEY + '-done')), noSkip: true, endLabel: D.end, hold: function () { return !!(X.en4 && X.en4.hold()); },
        onBeat: function (i, dir) { X.orrEnLive.beat(i, dir); },
        onCue: function (i, names, pi, all) { X.orrEnLive.cue(all); },
        onEnd: function (how) { X.orrEnLive.end(how, true); } });
      X.emit('enter', { tab: 'profit', act: 'open' });
      return true;
    }
    /* the hand-over: the order as it stands in the year the telling reached (Skip: 2026, the whole picture), the working controls back */
    function end(how, fromBox) {
      if (!S0.on) return; S0.on = false; cancelAnimationFrame(tw); tw = 0; S0.chose = how === 'done' ? 'card' : 'reader';   /* EN-5a: from here the view below is the reader's (leaving the tab mid-telling undoes this: see the view handler) */
      /* EN-1, 13 Dec (motion check): the introduction's picture and the working view are two layouts (on a phone the whole picture re-flows, the clock moves 83 px),
         so a bare swap is a jump. Where the browser can, the hand-over cross-fades (a view transition, .45 s); elsewhere, and with reduced motion, it is the plain swap. */
      if (X.en4) X.en4.end();
      var swap = function () { delete X.root.dataset.era;
      if (!fromBox && X.narrator && X.narrator.on === 'profit') X.narrator.close('skip');
      X.root.classList.remove('orr-en-on'); wrap.classList.remove('en', 'en-yr'); delete wrap.dataset.scene; delete wrap.dataset.en; ENF.forEach(function (f) { wrap.classList.remove('b-' + f); });
      clock(null);
      if (how === 'done' && Math.abs(st.yf - 2026) > .01) C.stepTo(2026);   /* a reader who pressed through faster than the years glide still lands in 2026 */
      T.endIntro(how);
      if (how === 'done') { lit(true); if (X.util) X.util.stSet(KEY + '-done', '1'); }   /* phase 4: told to its end once, the telling is a thing to read in: on “Tell it again” every date of its bar is open, and the stage takes each era's look as the reader goes */
      showChip();
      if (how === 'done' && X.en4 && X.view === 'profit') setTimeout(function () { if (!S0.on && X.view === 'profit') X.en4.land(landOpts()); }, reduce() ? 0 : 520);   /* EN-4 phase 4 (Elias, 14 Dec): what this is and where to go next, at the END of the telling */
      X.emit('enter', { tab: 'profit', act: how === 'done' ? 'go' : 'skip' });
      };
      if (document.startViewTransition && !reduce() && !document.hidden) { try { var hv = document.startViewTransition(swap); hv.ready.catch(function () { /* skipped: the swap still ran */ }); return; } catch (e) { /* plain swap below */ } }
      swap();
    }
    function showChip() {
      if (!X.narrator) return;
      chip = X.narrator.chip({ id: 'profit', who: D.who, host: stage, label: D.chip, title: 'What the introduction said about this chapter; or play it again',
        onPress: function () { var ch = T.chapter(), id = D.steps[ch] || B[0].id, b = B.filter(function (x) { return x.id === id; })[0] || B[0];
          X.narrator.say({ id: 'profit', who: D.who, pages: b.pages.map(function (p) { return { s: p.s }; }), meta: function () { return '<b>' + X.util.esc(b.t) + '</b> · from the introduction'; }, place: function (ph, mode) { return X.orrEnLive.place(ph, mode); }, next: 'Close', keepFocus: false,
            alt: { label: X.en4 ? 'Tell it again' : 'Play the introduction', fn: function () { if (X.en4 && X.en4.pick(landOpts())) return; start(0); } } }); } });
    }
    /* EN-5a · THE ONE GATE. Every drawing of the stage asks it (v2/orrery.js draw). asked: this drawing is the tab's first and its address
       names a year or a step (/order/2010): the reader chose the working view. In a visit, the reader's own choice stands afterwards. */
    function opening(asked) {
      if (S0.on) { resume(); return true; }
      if (S0.chose === 'intro' && X.en4 && X.en4.introUp()) { st.intro = true; wrap.classList.add('intro', 'en'); wrap.dataset.scene = 'gb'; T.set(new Set(), -1, 'earn'); T.calm(); clock(0); X.en4.intro(landOpts()); return true; }
      if (S0.chose === 'intro') S0.chose = null;   /* the entry screen went (the reader left the tab with it up): it comes again */
      if (S0.chose && !S0.due) { if (!/^working/.test(X.orderWhy || '')) why('working view because the reader chose it (' + S0.chose + ')'); showChip(); if (S0.lit > performance.now()) lit(true); return false; }
      if (asked && !X.orrOpened) { X.orrOpened = true; S0.chose = 'address'; why('working view because the address names a year or a step'); showChip(); return false; }
      X.orrOpened = true; S0.chose = null;
      st.intro = true; wrap.classList.add('intro', 'en'); wrap.dataset.scene = 'gb'; T.set(new Set(), -1, 'earn'); T.calm(); clock(0);
      /* EN-5b (Elias, 15 Dec): the order opens on an entry screen every time it is opened: the long version, the short one, or today's order on
         one's own. It is drawn here, in the same frame as the stage's first drawing, and opaque, so no frame of the stage shows before it.
         A reader who left mid-telling in this visit goes back into it (the wait below); the checks' switch still gives the working view. */
      if (S0.back == null && !testOff() && X.en4 && X.en4.intro) { S0.due = false; if (X.en4.introUp()) { X.en4.intro(landOpts()); return true; } if (X.en4.intro(landOpts())) { S0.chose = 'intro'; S0.intro = true; why('intro'); return true; } }
      S0.due = true;
      if (!X.orderWhy || !/^waiting/.test(X.orderWhy)) X.orderWhy = 'waiting';
      arm(reduce() ? 0 : 350);
      return true;
    }
    /* the turn has come (everything is there): the telling for a first visit; back into it where a reader left it in this visit; else the end card */
    function first() {
      if (window.__isxReplay && X.util) { X.util.stSet(KEY, null); X.util.stSet(KEY + '-done', null); }
      if (testOff()) { S0.chose = 'test'; handOver(); why('working view because of the check scripts’ switch (isx-tips-sim)'); showChip(); return; }
      if (S0.back != null) { var bk = S0.back; S0.back = null; start(bk.k, bk.d); return; }
      if (seen() || off()) { toCard(seen() ? 'met it before' : 'no introductions'); return; }
      start(0);
    }
    /* the telling's end state without the telling: the stage handed over in 2026, the chip, and the end card over it */
    function handOver() { st.intro = false; wrap.classList.remove('intro', 'en', 'en-yr'); delete wrap.dataset.scene; delete wrap.dataset.en; ENF.forEach(function (f) { wrap.classList.remove('b-' + f); }); X.root.classList.remove('orr-en-on'); delete X.root.dataset.era; clock(null); }
    function toCard(w) { handOver(); if (Math.abs(st.yf - 2026) > .01) C.stepTo(2026); T.endIntro('done'); showChip(); S0.chose = 'card';
      if (X.en4 && X.en4.land(Object.assign(landOpts(), { ret: true }))) why('end card (' + w + ')'); else why('working view because the end card could not open'); }
    function today() { S0.chose = 'own'; S0.intro = false; handOver(); if (Math.abs(st.yf - 2026) > .01) C.stepTo(2026); T.endIntro('done'); showChip(); why('working view because the reader chose to explore today’s order'); }
    function landOpts() { return { go: function (depth) { S0.intro = false; start(0, depth); }, today: today, own: function () { var m = document.getElementById('isx-v-map'); if (m) m.click(); }, told: S0.depth || 'pattern', D: D, stage: X.orrEnLive && X.orrEnLive.stage ? X.orrEnLive.stage() : stage }; }
    function resume() { if (!S0.on) return; st.intro = true; apply(true); T.calm(); if (X.narrator && X.narrator.on === 'profit') X.narrator.relay(); }
    if (X.on && !X.orrEnBound) { X.orrEnBound = true;
      X.on('view', function (v) { if (v === 'profit') return; var lu = document.getElementById('en4-land'), up = !!lu && !lu.hidden, was = S0.on ? { k: S0.k, d: S0.depth } : null;
        if (X.en4) X.en4.landOff(); if (S0.on && X.orrEnLive) X.orrEnLive.end('skip'); if (X.narrator && X.narrator.on === 'profit') X.narrator.close('close');
        /* EN-5a: a reader who leaves mid-telling comes back into it where they were; one who leaves with the end card up gets it again */
        if (was) { S0.back = was; S0.chose = null; S0.due = true; } else if (up && S0.chose === 'card') { S0.chose = null; S0.due = true; } else if (S0.chose === 'intro') S0.chose = null; }); }
    X.orrEnLive = { end: end, start: start, first: first, place: place, intro: function () { return !!(X.en4 && X.en4.intro && X.en4.intro(landOpts())); }, land: function () { return X.en4 && X.en4.land(landOpts()); }, pick: function () { return X.en4 && X.en4.pick(landOpts()); }, stage: function () { return stage; }, depth: function () { return S0.depth; }, clockTo: function (t) { var yr = C.counters && C.counters.querySelector('.orr-yr'); if (!yr || !X.flip) return; yr._hold = t; X.flip(yr, String(Math.round(st.yf))); }, beat: function (i, dir) { S0.k = i; S0.fired = []; apply(dir <= 0); }, cue: function (all) { S0.fired = all; apply(false); } };

    /* ---------- the drawings ---------- */
    var NS = 'en-', gE = el('g', { class: 'orr-en', 'aria-hidden': 'true' }), gH = el('g', { class: 'orr-enh', 'aria-hidden': 'true' }), made = false, P = {}, TX = {}, H = {}, HP = [16, 200];
    var PW = T.compact ? 236 : 262, PX = [PW * .2, PW * .5, PW * .8];
    /* the panels have a layer of their own over the stage: the picture's svg is masked at its box's edges while the camera has moved in */
    var hs = el('svg', { class: 'orr-enhs', 'aria-hidden': 'true', focusable: 'false' }); hs.appendChild(gH); stage.appendChild(hs);
    /* EN-5b (Elias, 15 Dec: “I think the hard edges of it look bad”): the panels lose their ruled edges. In the 1800s a panel is a slip of
       paper with a torn edge and a soft shadow under it; in the later eras its edge is feathered into the picture. One filter each, on the plate only. */
    hs.insertAdjacentHTML('afterbegin', '<defs><filter id="en5-torn" x="-8%" y="-12%" width="116%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>'
      + '<feGaussianBlur in="SourceAlpha" stdDeviation="7" result="s"/><feOffset in="s" dy="6" result="o"/><feComponentTransfer in="o" result="sh"><feFuncA type="linear" slope=".26"/></feComponentTransfer><feMerge><feMergeNode in="sh"/><feMergeNode in="d"/></feMerge></filter>'
      + '<filter id="en5-feather" x="-10%" y="-14%" width="120%" height="128%"><feGaussianBlur stdDeviation="6"/></filter></defs>');
    gV.appendChild(gE);
    var pre = function (cls, p) { return cls.split(' ').map(function (c) { return p + c; }).join(' '); };
    var mk = function (id, tag, cls, a) { var n = el(tag, Object.assign({ class: pre(cls, NS) }, a || {})); gE.appendChild(n); P[id] = n; return n; };
    var tx = function (id, cls, t, anchor) { var n = el('text', { class: 'orr-ent ' + pre(cls, 'ent-'), 'text-anchor': anchor || 'middle' }, t); gT.appendChild(n); TX[id] = n; return n; };
    var at = function (id, x, y) { var n = TX[id]; n.setAttribute('x', Sx(x).toFixed(1)); n.setAttribute('y', Sy(y).toFixed(1)); };
    var atS = function (id, sx, sy) { var n = TX[id]; n.setAttribute('x', sx.toFixed(1)); n.setAttribute('y', sy.toFixed(1)); };
    /* EN-4 phase 5 · the events' tags: [picture, name and date, source, scene ('gb' the British order, 'cw' the camps, '' the stage)]. Drafts; sources in D.src (v2/en4-lines.js) */
    var EV = {
      lend: ['loco', 'BRITISH CAPITAL ABROAD BY 1914: ABOUT £3.8BN', 'some £1.5bn of it in railways · Feis, 1930, as given by Fieldhouse', 'gb'],
      ott: ['wall', 'OTTAWA · 21 JULY TO 20 AUGUST 1932', 'the British Empire Economic Conference: preference inside the empire', 'gb'],
      gold: ['coin', 'OFF GOLD · 21 SEPTEMBER 1931', 'the sterling area forms round the pound', 'gb'],
      dev: ['down', '£1 = $4.03 → $2.80', 'sterling devalued, 18 September 1949', 'gb'],
      peg: ['ingot', '$35 = ONE OUNCE OF GOLD', 'par values in gold or dollars: IMF Articles of Agreement, 22 July 1944', 'cw'],
      nato: ['star4', 'NATO · 4 APRIL 1949', 'the North Atlantic Treaty, signed in Washington', 'cw'],
      wp: ['star5', 'WARSAW PACT · 14 MAY 1955', 'the Treaty of Friendship, Co-operation and Mutual Assistance', 'cw'],
      maas: ['ring', 'MAASTRICHT · 7 FEBRUARY 1992', 'the Treaty on European Union, signed', ''],
      trips: ['seal', 'TRIPS · 15 APRIL 1994', 'part of the WTO’s founding agreement, signed at Marrakesh', '']
    }, E5 = {};
    var IC5 = { loco: 'M4 27h26M7 27v-9h12v9M19 18h8v9M9 18v-5h5v5M23 18l2-6h4M27 27a3 3 0 1 0 .1 0M11 27a3 3 0 1 0 .1 0M17 27a3 3 0 1 0 .1 0',
      wall: 'M5 30h28M5 30V12h28v18M5 18h28M5 24h28M12 12v6M22 12v6M17 18v6M27 18v6M12 24v6M24 24v6', coin: 'M19 7a12 12 0 1 0 .1 0M23 13c-1-2-6-2-6 2v9M14 19h7M14 25h9',
      down: 'M19 7a12 12 0 1 0 .1 0M19 12v14M13 20l6 6 6-6', ingot: 'M5 28h28l-5-10H10zM10 18l3-6h12l3 6', star4: 'M19 4l3 12 12 3-12 3-3 12-3-12-12-3 12-3z',
      star5: 'M19 5l4.1 9.3 10.1.9-7.7 6.6 2.3 9.9-8.8-5.2-8.8 5.2 2.3-9.9-7.7-6.6 10.1-.9z', seal: 'M10 5h14l5 5v23H10zM24 5v5h5M13 13h10M13 17h12M20 22a4 4 0 1 0 .1 0M18 29l-1 4M22 29l1 4',
      ring: (function () { var d = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, x = 19 + 12 * Math.cos(a), y = 19 + 12 * Math.sin(a); d += 'M' + (x - 1.8).toFixed(1) + ' ' + y.toFixed(1) + 'a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0'; } return d; })() };
    /* a tag at a point of the picture: the mark on it, a leader out to the side (sx: 1 right, -1 left; sy: 1 below, -1 above), the picture and two lines */
    function ev5(k, p, sx, sy, m) { var g = E5[k]; if (!g || g.style.opacity === '0' || !p) return; var x = Sx(p[0]), y = Sy(p[1]), PB = C.pbox(), ph5 = !!(L.ph || T.compact), dx = ph5 ? 16 : 30, dy = (ph5 ? 26 : 34) * (m || 1);
      var c = g.children, tx0 = x + sx * dx, ty = y + sy * dy; if (g._we !== X.root.dataset.era) { g._we = X.root.dataset.era; try { g._w = Math.max(c[3].getComputedTextLength(), c[4].getComputedTextLength()) + 30; } catch (e) { g._w = 330; } } var wide = g._w || 330;
      var inF = x > PB.ox + 4 && x < PB.ox + PB.wp - 4 && y > PB.oy + 4 && y < PB.oy + PB.hl - 4, vz = inF ? '' : 'hidden'; if (g.style.visibility !== vz) g.style.visibility = vz; if (!inF) return;   /* EN-4 zoom: the camera in close can leave a tag's place out of the frame; the tag waits till it is back */
      if (sx > 0 && tx0 + wide > PB.ox + PB.wp - 8) { sx = -1; tx0 = x - dx; } if (sx < 0 && tx0 - wide < PB.ox + 8) { sx = 1; tx0 = x + dx; } g._sx = sx;
      c[0].setAttribute('d', 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + tx0.toFixed(1) + ' ' + (ty - 6).toFixed(1)); c[1].setAttribute('cx', x.toFixed(1)); c[1].setAttribute('cy', y.toFixed(1));
      if (ph5) {   /* a phone: the tag reads as a caption in the free band under the picture, its leader running down from the place */
        var mx = PB.ox + PB.wp / 2, my = HP[1] + 58; c[0].setAttribute('d', 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + mx.toFixed(1) + ' ' + (my - 17).toFixed(1)); c[2].style.display = 'none';
        [c[3], c[4]].forEach(function (t, i) { t.setAttribute('x', mx.toFixed(1)); t.setAttribute('y', (my + i * 16).toFixed(1)); t.setAttribute('text-anchor', 'middle');
          if (t._fit !== X.root.dataset.era) { t._fit = X.root.dataset.era; t.style.fontSize = ''; var w = t.getComputedTextLength(), mw = PB.wp - 24; if (w > mw) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * mw / w).toFixed(1) + 'px'; } }); return; }
      var ix = sx > 0 ? tx0 + 4 : tx0 - 22; c[2].setAttribute('transform', 'translate(' + ix.toFixed(1) + ' ' + (ty - 15).toFixed(1) + ') scale(.47)');
      var t0 = sx > 0 ? tx0 + 26 : tx0 - 26, an = sx > 0 ? 'start' : 'end'; [c[3], c[4]].forEach(function (t, i) { t.setAttribute('x', t0.toFixed(1)); t.setAttribute('y', (ty + i * 15).toFixed(1)); t.setAttribute('text-anchor', an); }); }
    /* the camera's points for the drawn scenes (v2/stage8.js camTarget asks for 'gb:…' and 'cw:…'): picture coordinates, with a margin round each */
    function camPts(kind, arg) { var cx = L.cx, cy = L.cy, ph = !!L.ph, rxA = L.rx[4] * .9, ryA = L.ry[4] * .9, rxB = Math.min(L.rx[4] * 1.42, C.pbox().wp / 2 - 46), ryB = L.ry[4] * 1.42, P = [];
      var near = function (q, r) { P.push([q[0] - r, q[1] - r * .7], [q[0] + r, q[1] + r * .7]); };
      arg.split('+').forEach(function (key) {
        if (kind === 'gb') { if (key === 'lon') { near([cx, cy], 70); return; } GB.forEach(function (b) { if (b[0] === key) { var t = b[2] * Math.PI / 180; near([cx + (b[3] ? rxB : rxA) * Math.cos(t), cy + (b[3] ? ryB : ryA) * Math.sin(t)], 46); } }); }
        if (kind === 'cw' && key === 'su') near([cx + (ph ? 0 : L.rx[4] * .86), cy + (ph ? L.ry[4] * 1.5 : 0)], 90); });
      return P.length ? { P: P, k: kind === 'gb' ? 2.8 : 3 } : null; }
    var GB = [['arg', 'Argentina', 158, 0], ['ind', 'India', 22, 0], ['aus', 'Australia', 62, 0], ['can', 'Canada', 232, 0], ['ger', 'Germany', 318, 1], ['usa', 'United States', 196, 1], ['jpn', 'Japan', 272, 1]];
    function make() {
      made = true;
      var defs = C.defs, gid = C.gid || '';
      var g1 = el('radialGradient', { id: 'en-gb' + gid }); g1.append(el('stop', { offset: '0', 'stop-color': '#fff1d6' }), el('stop', { offset: '.4', 'stop-color': '#d9a765', 'stop-opacity': .6 }), el('stop', { offset: '1', 'stop-color': '#b9833f', 'stop-opacity': 0 })); defs.append(g1);
      var g2 = el('radialGradient', { id: 'en-su' + gid }); g2.append(el('stop', { offset: '0', 'stop-color': '#ffe9de' }), el('stop', { offset: '.4', 'stop-color': '#f08a5d', 'stop-opacity': .62 }), el('stop', { offset: '1', 'stop-color': '#b23a1c', 'stop-opacity': 0 })); defs.append(g2);
      ['s', 'l'].forEach(function (k) { var m = el('marker', { id: 'en-m' + k + gid, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 8, markerHeight: 8, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse' }); m.append(el('path', { d: 'M1 1.5L9 5L1 8.5z', class: 'en-mk' + k })); defs.append(m); });
      /* the British order */
      mk('gbRingA', 'ellipse', 'gb ring a'); mk('gbRingB', 'ellipse', 'gb ring b');
      mk('gbFence', 'ellipse', 'gb fence');
      GB.forEach(function (b) { mk('in' + b[0], 'path', 'gb fl in' + (b[3] ? ' riv' : ''), { fill: 'none', 'marker-end': 'url(#en-ms' + gid + ')' }); mk('ln' + b[0], 'path', 'gb fl loan' + (b[3] ? ' riv' : ''), { fill: 'none', 'marker-end': 'url(#en-ml' + gid + ')' }); });
      mk('gbOutP', 'path', 'gb fl out', { fill: 'none', 'marker-end': 'url(#en-ms' + gid + ')' });
      mk('gbLoopP', 'path', 'gb loop', { fill: 'none', pathLength: 1 });
      mk('gbGl', 'circle', 'gb glow', { fill: 'url(#en-gb' + gid + ')' }); mk('gbHalo', 'g', 'gb halo');   /* EN-4 phase 5: the 1800s' halo, engraved: rings whose lines thin outward, as an engraver lays a tone (the glow is a smudge in ink) */ mk('gbCity', 'circle', 'gb city', { fill: 'none' }); mk('gbCo', 'circle', 'gb core');
      GB.forEach(function (b) { mk('b' + b[0], 'circle', 'gb bd' + (b[3] ? ' riv' : '')); tx('b' + b[0], 'gb nm' + (b[3] ? ' riv' : ''), b[1].toUpperCase()); });
      tx('gbName', 'gb hd', 'BRITAIN'); tx('gbSub', 'gb sm', 'London'); tx('gbInT', 'gb fl in', 'food and raw materials'); tx('gbOutT', 'gb fl out', 'manufactures'); tx('gbLoanT', 'gb fl loan', 'loans from the City');
      tx('gbLoopT', 'gb loopt', 'one machine: the market guarantees the loans');
      tx('gbFinT', 'gb fin', 'THE CITY · FINANCE'); tx('gbPrefT', 'gb fence', 'IMPERIAL PREFERENCE · 1932'); tx('gbSterT', 'gb fence', 'THE STERLING AREA · 1931');
      /* the two camps */
      tx('cw44T', 'cw tag', '1944 · BRETTON WOODS'); tx('cwUsT', 'cw sm', 'Washington');
      mk('cwGl', 'circle', 'cw glow', { fill: 'url(#en-su' + gid + ')' }); mk('cwCo', 'circle', 'cw core'); mk('cwRu', 'circle', 'cw frag'); mk('cwKz', 'circle', 'cw frag');
      mk('cwCn', 'circle', 'cw bloc'); mk('cwVn', 'circle', 'cw bloc');
      tx('cwName', 'cw hd', 'SOVIET UNION'); tx('cwSub', 'cw sm', 'Moscow'); tx('cwCnT', 'cw bloct', 'CHINA'); tx('cwVnT', 'cw bloct', 'VIETNAM'); tx('cwRuT', 'cw fragt', 'RUSSIA'); tx('cwKzT', 'cw fragt', 'KAZAKHSTAN'); tx('cwDate', 'cw date', '26 Dec 1991');
      /* on the stage itself */
      mk('convR', 'path', 'conv', { fill: 'none' }); mk('convC', 'path', 'conv', { fill: 'none' }); tx('convT', 'conv', 'expected to converge');
      mk('royP', 'path', 'roy', { fill: 'none', 'marker-end': 'url(#en-ml' + gid + ')' }); tx('royT', 'roy', 'fees for patents, brands and software*');
      /* EN-4 zoom (Elias, 15 Dec: “you could think of it as a solar shield for profits”): on TRIPS a shield of plates closes round the US sun; the fees pass in through it */
      mk('shdO', 'circle', 'shd o', { fill: 'none', 'vector-effect': 'non-scaling-stroke' }); mk('shdP', 'circle', 'shd', { fill: 'none', pathLength: 100, 'vector-effect': 'non-scaling-stroke' }); tx('shdT', 'shd', 'a solar shield for profits');
      mk('lifeP', 'path', 'life', { fill: 'none' }); tx('lifeT', 'life', 'the lifeline');
      tx('capT', 'tag', '6 Jan 2021 · the Capitol'); tx('xiT', 'tag', 'Xi to Putin · Moscow, 21 March 2023');
      /* EN-4 phase 5 (Elias, 15 Dec: “where the text names a thing the map could show … add a picture of it. Each visual needs a source and a date”):
         an event's tag, at the place the sentence names: a mark on the place, a small picture, a dated name, and its source in one line. Drafts. */
      Object.keys(EV).forEach(function (k) { var e = EV[k], g = el('g', { class: 'orr-ev5 ev5-' + k }); g.style.opacity = '0';
        g.append(el('path', { class: 'ev5-l' }), el('circle', { class: 'ev5-m', r: 3.6 }));
        var ic = el('g', { class: 'ev5-ic' }); ic.append(el('path', { d: IC5[e[0]] })); g.append(ic);
        g.append(el('text', { class: 'orr-ent ent-ev5' }, e[1]), el('text', { class: 'orr-ent ent-ev5s' }, e[2])); gT.appendChild(g); E5[k] = g; });
      /* the panels in the stage's own left column, under the clock (they are not on the picture, so the camera never moves them). Each
         is a guest: it comes with the words that name it and leaves with its beat (Elias, 12 Dec: temporary uses of the empty space).
         Steel in 1913 (bars), Britain's machine in small, the workers as figures, the iPhone's price, the three pillars (gone before the last beat) */
      var hx = function (par, tag, cls, a, t) { var n = el(tag, Object.assign({ class: pre(cls, 'enh-') }, a || {}), t); par.appendChild(n); return n; };
      /* the workers as figures (Elias, 12 Dec: “actual little figures that look like people with a (figure) = (x amount of people)”, growing to
         the bottom): one figure is about 100 million workers. 15 stand (1.46bn); 14 more come in below them, row by row (2.93bn). Freeman, 2006 */
      var FG = T.compact ? { c: 15, s: .8, px: 14.6, x0: 18, y0: 47, py: 30, hd: 17, num: 39, key: 16, src: 14, pad: 10 } : { c: 8, s: 1, px: 28, x0: 19, y0: 66, py: 38, hd: 22, num: 51, key: 24, src: 28, pad: 12 };
      var FIG = 'M0 .4a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0-7.2zM-5 12.4Q-5 9.6-2.4 9.6H2.4Q5 9.6 5 12.4V20.4Q5 21.4 4 21.4Q3 21.4 3 20.4V13.8H2.7V29Q2.7 30.2 1.5 30.2Q.3 30.2 .3 29V20.6H-.3V29Q-.3 30.2-1.5 30.2Q-2.7 30.2-2.7 29V13.8H-3V20.4Q-3 21.4-4 21.4Q-5 21.4-5 20.4Z';
      var r0 = Math.ceil(15 / FG.c), r1 = r0 + Math.ceil(14 / FG.c), hOf = function (rows) { return Math.round(FG.y0 + (rows - 1) * FG.py + 30.2 * FG.s + FG.key + FG.src + FG.pad); };
      H.cnt = hx(gH, 'g', 'cnt'); H.cnt.style.setProperty('--h0', hOf(r0) + 'px'); H.cnt.style.setProperty('--h1', hOf(r1) + 'px'); H.cnt.style.setProperty('--dy', ((r1 - r0) * FG.py) + 'px');
      hx(H.cnt, 'rect', 'plate', { x: 0, y: 0, width: PW, height: hOf(r1), rx: 14 }); hx(H.cnt, 'text', 'hd', { x: 14, y: FG.hd }, 'WORKERS IN THE WORLD ECONOMY');
      var nm = hx(H.cnt, 'text', 'num', { x: 14, y: FG.num }); nm.append(el('tspan', {}, '1.46bn'), el('tspan', { class: 'enh-to' }, ' → 2.93bn'));
      for (var fi = 0; fi < 29; fi++) { var nw = fi >= 15, q = nw ? fi - 15 : fi, row = (nw ? r0 : 0) + Math.floor(q / FG.c), col = q % FG.c;
        var fg = hx(H.cnt, 'g', 'fgw', { transform: 'translate(' + (FG.x0 + col * FG.px).toFixed(1) + ' ' + (FG.y0 + row * FG.py) + ') scale(' + FG.s + ')' }), fp = hx(fg, 'path', 'fg' + (nw ? ' new' : ''), { d: FIG }); if (nw) fp.style.setProperty('--i', q); }
      var ky = hx(H.cnt, 'g', 'key'), kb = FG.y0 + (r0 - 1) * FG.py + 30.2 * FG.s + FG.key;
      hx(hx(ky, 'g', 'fgw', { transform: 'translate(19 ' + (kb - 13).toFixed(1) + ') scale(.46)' }), 'path', 'fg', { d: FIG });
      (T.compact ? ['= 100M WORKERS · FREEMAN, 2006', 'GOLD: CHINA, INDIA, SOVIET BLOC'] : ['= ABOUT 100 MILLION WORKERS', 'GOLD: CHINA, INDIA, THE SOVIET BLOC', 'FREEMAN, “THE GREAT DOUBLING”, 2006']).forEach(function (t, i) { hx(ky, 'text', 'sm' + (i === 1 ? ' gold' : i ? ' dim' : ''), { x: i ? 14 : 29, y: kb + i * 14 }, t); });
      /* steel in 1913: three bars in the British scene's own colours (the rivals pale steel, Britain sepia) */
      /* EN-5b (Elias, 15 Dec: “the steel production figure is a bit small and could be larger and more prominent”): a larger slip, thicker bars
         that grow as the line reaches “more steel than Britain”, the tonnages large in the 1800s figures, the source on the slip */
      var SW = T.compact ? PW : 412, SH = T.compact ? { h: 134, y: [52, 77, 102], bx: 86, bh: 12 } : { h: 206, y: [84, 124, 164], bx: 158, bh: 18 }, bw = SW - SH.bx - (T.compact ? 82 : 122);   /* a phone has the room between the clock and the box: one line less */
      H.stl = hx(gH, 'g', 'stl'); hx(H.stl, 'rect', 'plate', { x: 0, y: 0, width: SW, height: SH.h, rx: 4 });
      hx(H.stl, 'text', 'hd big', { x: T.compact ? 14 : 18, y: T.compact ? 27 : 38 }, T.compact ? 'STEEL, 1913 · MILLION TONS' : 'STEEL MADE IN 1913'); if (!T.compact) hx(H.stl, 'text', 'sub', { x: 18, y: 55 }, 'million tons a year');
      hx(H.stl, 'text', 'src', { x: T.compact ? 14 : 18, y: SH.h - (T.compact ? 13 : 19) }, T.compact ? 'Board of Trade, Hansard, 1924; US: about 31' : 'Board of Trade figures, Hansard, 5 March 1924; the US: about 31');
      [['UNITED STATES', 31, 'about 31', 'riv'], ['GERMANY', 17.3, '17.3', 'riv'], ['BRITAIN', 7.7, '7.7', 'gb']].forEach(function (r, i) { var w = bw * r[1] / 31;
        hx(H.stl, 'text', 'sm lb ' + r[3], { x: T.compact ? 14 : 18, y: SH.y[i] + 4 }, T.compact && i === 0 ? 'THE US' : r[0]); hx(H.stl, 'rect', 'bar ' + r[3], { x: SH.bx, y: SH.y[i] - SH.bh / 2, width: w.toFixed(1), height: SH.bh, rx: SH.bh / 2 }).style.setProperty('--i', i);
        hx(H.stl, 'text', 'val ' + r[3], { x: (SH.bx + w + 9).toFixed(1), y: SH.y[i] + (T.compact ? 7 : 9) }, r[2]).style.setProperty('--i', i); });
      /* the longue durée's first pages (EN-4 phase 5): where the centre stood, after Arrighi. The page's own centre is marked, the rest stay pale */
      H.arr = hx(gH, 'g', 'arr'); hx(H.arr, 'rect', 'plate', { x: 0, y: 0, width: PW + 64, height: 160, rx: 14 }); hx(H.arr, 'text', 'hd', { x: 14, y: 22 }, 'WHERE THE CENTRE STOOD');
      hx(H.arr, 'path', 'spine', { d: 'M22 40V' + (40 + 3 * 26) }); H.arrR = [];
      [['GENOA', '15th to early 17th century'], ['AMSTERDAM', 'late 16th to late 18th century'], ['LONDON', 'mid-18th to early 20th century'], ['THE UNITED STATES', 'late 19th century to today']].forEach(function (r, i) {
        var g = hx(H.arr, 'g', 'row'); hx(g, 'circle', 'dot', { cx: 22, cy: 40 + i * 26, r: 4.5 }); hx(g, 'text', 'sm lb', { x: 36, y: 40 + i * 26 - 1 }, r[0]); hx(g, 'text', 'sm dt', { x: 36, y: 40 + i * 26 + 11 }, r[1]); H.arrR.push(g); });
      hx(H.arr, 'text', 'sm dim', { x: 14, y: 150 }, T.compact ? 'ARRIGHI, 1994' : 'ARRIGHI, THE LONG TWENTIETH CENTURY, 1994');
      H.yr = hx(gH, 'text', 'yr', { x: 2, y: -8 }, ''); H.nt = hx(gH, 'text', 'nt', { x: 2, y: 10 }, '');
      if (T.compact && X.flip) { H.ck = document.createElement('div'); H.ck.className = 'orr-enck'; H.ck.setAttribute('aria-hidden', 'true'); stage.appendChild(H.ck); }   /* a phone's clock: the same tiles, small, at the picture's foot */
      H.gh = hx(gH, 'g', 'gh'); hx(H.gh, 'rect', 'plate', { x: 0, y: 0, width: PW, height: 92, rx: 14 }); hx(H.gh, 'text', 'hd', { x: 14, y: 22 }, T.compact ? 'BRITAIN’S MACHINE, EARLIER' : 'BRITAIN’S MACHINE, A CENTURY EARLIER');
      hx(H.gh, 'path', 'lens', { d: 'M52 58Q' + (PW / 2) + ' 34 ' + (PW - 62) + ' 58Q' + (PW / 2) + ' 82 52 58Z' }); hx(H.gh, 'circle', 'sup', { cx: 46, cy: 58, r: 5 }); hx(H.gh, 'circle', 'lon', { cx: PW - 54, cy: 58, r: 9 });
      hx(H.gh, 'text', 'sm', { x: PW / 2, y: 43, 'text-anchor': 'middle' }, 'goods in →'); hx(H.gh, 'text', 'sm go', { x: PW / 2, y: 82, 'text-anchor': 'middle' }, '← loans out'); hx(H.gh, 'text', 'sm', { x: 14, y: 82 }, 'suppliers'); hx(H.gh, 'text', 'sm', { x: PW - 14, y: 82, 'text-anchor': 'end' }, 'London');
      H.iph = hx(gH, 'g', 'iph'); hx(H.iph, 'rect', 'plate', { x: 0, y: 0, width: PW, height: 78, rx: 14 }); hx(H.iph, 'text', 'hd', { x: 14, y: 22 }, T.compact ? 'iPHONE 4 · WHO KEEPS WHAT' : 'THE iPHONE 4 · WHO KEEPS THE PRICE');
      hx(H.iph, 'text', 'num', { x: 14, y: 48 }, 'Apple ≈58%'); hx(H.iph, 'text', 'sm', { x: 14, y: 66 }, T.compact ? 'LABOUR, CHINA 1.8% · KRAEMER 2011' : 'LABOUR IN CHINA 1.8% · KRAEMER ET AL., 2011');
      H.pil = hx(gH, 'g', 'pil'); hx(H.pil, 'rect', 'plate', { x: 0, y: 0, width: PW, height: T.compact ? 145 : 150, rx: 14 });
      hx(H.pil, 'text', 'hd', { x: 14, y: 22 }, T.compact ? 'PAX AMERICANA · THREE PILLARS' : 'THE PAX AMERICANA · THREE PILLARS'); hx(H.pil, 'text', 'ill', { x: 14, y: T.compact ? 138 : 141 }, 'an illustration');
      hx(H.pil, 'path', 'roof', { d: 'M18 38H' + (PW - 18) }); hx(H.pil, 'path', 'floor', { d: 'M18 104H' + (PW - 18) });
      [1, 2, 3].forEach(function (i) { var x = PX[i - 1]; H['p' + i] = hx(H.pil, 'rect', 'p p' + i, { rx: 3 }); H['c' + i] = hx(H.pil, 'path', 'crack c' + i, { fill: 'none' });
        H['t' + i] = hx(H.pil, 'text', 'lb t' + i, { x: x, y: 118, 'text-anchor': 'middle' }); [['POWER', ''], ['DOLLAR AND', 'MARKET'], ['SOCIAL', 'CONTRACT']][i - 1].forEach(function (w, j) { if (w) H['t' + i].appendChild(el('tspan', { x: x, dy: j ? 12 : 0 }, w)); }); });
      gE.querySelectorAll('*').forEach(function (n) { n.classList.add('en-x'); n.style.opacity = '0'; }); for (var hi = 0; hi < 11; hi++) P.gbHalo.appendChild(el('circle', { class: 'en-hr' })); Object.keys(TX).forEach(function (k) { TX[k].style.opacity = '0'; }); [H.cnt, H.stl, H.pil, H.gh, H.iph, H.arr, H.yr, H.nt].forEach(function (n) { n.style.opacity = '0'; });
    }
    var has = function (f) { return st.fl.has(f); };
    /* what is on the picture: each drawing by the scene it belongs to and the flag that brings it (a number is its strength) */
    function vis(sc) {
      var gb = function (f) { return sc === 'gb' && has(f); }, cw = function (f) { return sc === 'cw' && has(f); }, gone = has('cwGone'), loop = has('gbLoop'), V = {};
      ['gbRingA', 'gbRingB'].forEach(function (k) { V[k] = gb('gbRing'); }); V.gbFence = gb('gbFence') ? .95 : 0; V.gbOutP = gb('gbOut') ? (loop ? .2 : 1) : 0; V.gbLoopP = gb('gbLoop'); V.gbGl = V.gbCo = V.gbHalo = gb('gbSun'); V.gbCity = gb('gbFin');
      GB.forEach(function (b) { V['b' + b[0]] = gb('gbRing'); V['in' + b[0]] = !b[3] && gb('gbIn') ? (loop ? .2 : 1) : 0; V['ln' + b[0]] = !b[3] && gb('gbLoan') ? (loop ? .2 : 1) : 0; });
      var T2 = {}; GB.forEach(function (b) { T2['b' + b[0]] = gb('gbRing'); });
      T2.gbName = T2.gbSub = gb('gbSun'); T2.gbInT = gb('gbIn') && !loop; T2.gbOutT = gb('gbOut') && !loop; T2.gbLoanT = gb('gbLoan') && !loop; T2.gbLoopT = gb('gbLoop') && !has('gbRiv');
      T2.gbFinT = gb('gbFin'); T2.gbPrefT = gb('gbPref'); T2.gbSterT = gb('gbSter');
      T2.cw44T = T2.cwUsT = cw('cw44'); V.cwGl = V.cwCo = cw('cwPole') && !gone; T2.cwName = T2.cwSub = cw('cwPole') && !gone; V.cwCn = V.cwVn = T2.cwCnT = T2.cwVnT = cw('cwBloc'); V.cwRu = V.cwKz = T2.cwRuT = T2.cwKzT = T2.cwDate = cw('cwGone');
      V.convR = V.convC = T2.convT = has('conv'); V.royP = T2.royT = has('roy'); if (has('ev5trips') && !has('iph') && E5.trips && E5.trips._sx > 0) T2.royT = false;   /* EN-4 zoom: where TRIPS's tag has no room on the left it stands where the fees' label would (the note under the year says what the line is) */ V.shdP = V.shdO = T2.shdT = has('shd'); V.lifeP = T2.lifeT = has('life'); T2.capT = has('cap'); T2.xiT = has('xi');
      var so = function (n, on) { var o = on ? '1' : '0'; if (n.style.opacity !== o) n.style.opacity = o; };
      var dataB = wrap.classList.contains('en-yr'), nn = T.compact ? note().replace(/^\* /, '').replace(/\. The picture.*$/, '.').replace(/: the British order is drawn, not measured\./, ': drawn, not measured.').replace(/: the two camps are drawn in\./, ': drawn in.').replace(/: the direction in which fees for patents and brands are paid\. It carries no figure\./, ': the direction the fees are paid in. No figure.') : '';
      if (H.ck) { so(H.yr, false); H.ck._hold = hold; X.flip(H.ck, String(Math.round(st.yf))); }
      else { so(H.yr, T.compact && dataB); if (T.compact && dataB) { var yt = String(Math.round(st.yf)); if (H.yr.textContent !== yt) H.yr.textContent = yt; } }
      so(H.nt, !!nn && !has('pil') && !has('count')); if (H.nt.textContent !== nn) H.nt.textContent = nn;
      so(H.cnt, has('count')); so(H.stl, gb('gbSteel')); so(H.pil, has('pil')); so(H.gh, has('ghost')); so(H.iph, has('iph')); [1, 2, 3].forEach(function (i) { so(H['p' + i], has('pil' + i)); so(H['t' + i], has('pil' + i)); });
      so(H.c1, has('pilX1') && !has('pilH')); so(H.c2, false); so(H.c3, has('pilX3'));
      var an = has('arr3') ? 3 : has('arr2') ? 2 : has('arr1') ? 1 : 0; so(H.arr, gb('arr')); H.arrR.forEach(function (g, i) { var o = !an ? (i < 3 ? '1' : '.5') : (i === an - 1 ? '1' : '.32'); if (g.style.opacity !== o) g.style.opacity = o; g.classList.toggle('enh-now', !!an && i === an - 1); });
      var last5 = ''; if (T.compact) st.fl.forEach(function (f) { if (f.indexOf('ev5') === 0 && E5[f.slice(3)] && EV[f.slice(3)][3] === sc) last5 = f.slice(3); });   /* a phone has room for one caption: the latest */
      Object.keys(E5).forEach(function (k) { var sc5 = EV[k][3], on = has('ev5' + k) && (sc5 === '*' || sc5 === sc) && !(k === 'gold' && has('ev5dev')) && !(k === 'trips' && has('iph')) && (!T.compact || k === last5); so(E5[k], on); });
      Object.keys(P).forEach(function (k) { var o = String(+V[k] || 0); if (P[k].style.opacity !== o) P[k].style.opacity = o; });
      Object.keys(TX).forEach(function (k) { var o = String(+T2[k] || 0); if (TX[k].style.opacity !== o) TX[k].style.opacity = o; });
    }
    var bow = function (A, Bp, k) { var dx = Bp[0] - A[0], dy = Bp[1] - A[1], d = Math.hypot(dx, dy) || 1, mx = (A[0] + Bp[0]) / 2 - dy / d * k, my = (A[1] + Bp[1]) / 2 + dx / d * k; return 'M' + A[0].toFixed(1) + ' ' + A[1].toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + Bp[0].toFixed(1) + ' ' + Bp[1].toFixed(1); };
    var cut = function (A, Bp, ra, rb) { var dx = Bp[0] - A[0], dy = Bp[1] - A[1], d = Math.hypot(dx, dy) || 1; return [[A[0] + dx / d * ra, A[1] + dy / d * ra], [Bp[0] - dx / d * rb, Bp[1] - dy / d * rb]]; };
    function draw(g) {
      if (!S0.on) { if (made && H.ck) H.ck.style.display = 'none'; if (made && gE.style.display !== 'none') { gE.style.display = 'none'; gH.style.display = 'none'; Object.keys(TX).forEach(function (k) { TX[k].style.opacity = '0'; }); } return; }
      if (!made) make(); gE.style.display = ''; gH.style.display = ''; if (H.ck) { H.ck.style.display = ''; H.ck.style.left = (HP[0] + 2) + 'px'; H.ck.style.top = (HP[1] - 36) + 'px'; }
      vis(wrap.dataset.scene || '');
      var sc = wrap.dataset.scene || '', cx = L.cx, cy = L.cy, PB = C.pbox(), set = function (id, a) { var n = P[id]; Object.keys(a).forEach(function (k) { n.setAttribute(k, typeof a[k] === 'number' ? a[k].toFixed(1) : a[k]); }); };
      var ph = !!L.ph, rxA = L.rx[4] * .9, ryA = L.ry[4] * .9, rxB = Math.min(L.rx[4] * 1.42, C.pbox().wp / 2 - 46), ryB = L.ry[4] * 1.42;   /* the drawn order has the stage to itself: as wide as the rim will be */
      if (sc === 'gb') {
        if (ph) { var ht = parseFloat(stage.style.getPropertyValue('--hudtop') || wrap.style.getPropertyValue('--hudtop')) || 62, ka = Sy(1) - Sy(0), yLim = ka ? (ht + 26 - Sy(0)) / ka : 0; ryB = Math.max(ryA * 1.12, Math.min(ryB, cy - yLim - 25 / Vw.k)); }   /* a small phone: the outer ring's top name stays under the page's caption */
        var pos = {}, pt = function (deg, ring) { var t = deg * Math.PI / 180; return [cx + (ring ? rxB : rxA) * Math.cos(t), cy + (ring ? ryB : ryA) * Math.sin(t)]; };
        set('gbRingA', { cx: cx, cy: cy, rx: rxA, ry: ryA }); set('gbRingB', { cx: cx, cy: cy, rx: rxB, ry: ryB });
        set('gbFence', { cx: cx, cy: cy, rx: (rxA + rxB) / 2, ry: (ryA + ryB) / 2 });
        set('gbGl', { cx: cx, cy: cy, r: has('gbFin') ? 104 : 76 }); var hR = has('gbFin') ? 84 : 62, hC = P.gbHalo.children; for (var hj = 0; hj < hC.length; hj++) { var hq = hj / hC.length; hC[hj].setAttribute('cx', cx.toFixed(1)); hC[hj].setAttribute('cy', cy.toFixed(1)); hC[hj].setAttribute('r', (19 + (hR - 19) * (hj + 1) / hC.length).toFixed(1)); hC[hj].setAttribute('stroke-width', (.2 + .7 * Math.pow(1 - hq, 1.5)).toFixed(2)); hC[hj].setAttribute('stroke-opacity', (.08 + .5 * (1 - hq)).toFixed(2)); } set('gbCo', { cx: cx, cy: cy, r: 16 }); set('gbCity', { cx: cx, cy: cy, r: 30 });
        GB.forEach(function (b) { var p = pos[b[0]] = pt(b[2], b[3]), big = b[3] && has('gbRiv'); set('b' + b[0], { cx: p[0], cy: p[1], r: big ? (b[0] === 'usa' ? 15 : b[0] === 'ger' ? 12 : 9) : 6 });
          var up = p[1] < cy; at('b' + b[0], p[0], p[1] + (up ? -1 : 1) * ((big ? 15 : 6) + 9) / Vw.k + (up ? 0 : 7 / Vw.k));
          var c1 = cut(p, [cx, cy], 9, 26), c2 = cut([cx, cy], p, 26, 10); set('in' + b[0], { d: bow(c1[0], c1[1], 14) }); set('ln' + b[0], { d: bow(c2[0], c2[1], 14) }); });
        var o1 = cut([cx, cy], pos.ind, 26, 10); set('gbOutP', { d: bow(o1[0], o1[1], -16) });
        /* one loop: Argentina's goods in and the City's loan out, closed */
        var a1 = cut(pos.arg, [cx, cy], 9, 26), a2 = cut([cx, cy], pos.arg, 26, 9); set('gbLoopP', { d: bow(a1[0], a1[1], 14) + ' ' + bow(a2[0], a2[1], 14).replace(/^M[^Q]+/, 'L' + a2[0][0].toFixed(1) + ' ' + a2[0][1].toFixed(1)) + 'Z' });
        at('gbName', cx, cy + 46 / Vw.k); at('gbSub', cx, cy + 60 / Vw.k); at('gbFinT', cx, cy - 42 / Vw.k);
        var mid = function (A, Bp, k, f) { var dx = Bp[0] - A[0], dy = Bp[1] - A[1], d = Math.hypot(dx, dy) || 1; return [A[0] + dx * f - dy / d * k, A[1] + dy * f + dx / d * k]; };
        var m1 = mid(pos.arg, [cx, cy], 24, .42), m2 = mid([cx, cy], pos.ind, -30, .6), m3 = mid([cx, cy], pos.can, 26, .62);
        at('gbInT', m1[0], m1[1]); at('gbOutT', m2[0], m2[1]); at('gbLoanT', m3[0], m3[1]);
        at('gbLoopT', cx, cy + ryA + 26 / Vw.k);
        at('gbPrefT', cx, cy - (ryA + ryB) / 2 - 9 / Vw.k); at('gbSterT', cx, cy + (ryA + ryB) / 2 + 18 / Vw.k);
        ev5('lend', [cx, cy], 1, -1); ev5('ott', pos.can, -1, -1); ev5('gold', [cx, cy], -1, 1, 2.6); ev5('dev', [cx, cy], 1, 1);
      }
      if (sc === 'cw') {
        var U = g.Uc || [cx, cy], S = [cx + (ph ? 0 : L.rx[4] * .86), cy + (ph ? L.ry[4] * 1.5 : 0)], gone = has('cwGone');
        at('cw44T', U[0], U[1] - 46 / Vw.k); at('cwUsT', U[0], U[1] + 44 / Vw.k);
        set('cwGl', { cx: S[0], cy: S[1], r: 52 }); set('cwCo', { cx: S[0], cy: S[1], r: gone ? 7 : 12 });
        set('cwRu', { cx: S[0] + 4, cy: S[1], r: 8 }); set('cwKz', { cx: S[0] + 30, cy: S[1] + 22, r: 4.5 });
        set('cwCn', { cx: S[0] - 58, cy: S[1] + 54, r: 8 }); set('cwVn', { cx: S[0] - 16, cy: S[1] + 82, r: 4 });
        at('cwName', S[0], S[1] + 38 / Vw.k); at('cwSub', S[0], S[1] + 52 / Vw.k); at('cwCnT', S[0] - 58, S[1] + 54 + 22 / Vw.k); at('cwVnT', S[0] - 16, S[1] + 82 + 18 / Vw.k);
        at('cwRuT', S[0] + 4, S[1] - 16 / Vw.k); at('cwKzT', S[0] + 30, S[1] + 22 + 18 / Vw.k); at('cwDate', S[0], S[1] - 36 / Vw.k);
        ev5('peg', U, -1, 1); ev5('nato', U, 1, -1); ev5('wp', S, -1, 1);
      }
      var us = isoB('USA'), cn = isoB('CHN'), ru = isoB('RUS'), Uc = g.Uc || [cx, cy], Cp = cn && cn.p ? cn.p : (g.Cc || [cx + L.rx[4], cy]);
      if (has('conv')) { [['convR', ru], ['convC', cn]].forEach(function (x) { var q = x[1]; if (!q || !q.p) { P[x[0]].setAttribute('d', ''); return; } var c = cut(q.p, Uc, 10, L.rx[1] * .9); set(x[0], { d: 'M' + c[0][0].toFixed(1) + ' ' + c[0][1].toFixed(1) + 'L' + c[1][0].toFixed(1) + ' ' + c[1][1].toFixed(1) }); });
        at('convT', Uc[0], cy - L.ry[4] - 12 / Vw.k); }
      var coU = gV.querySelector('.orr-sun.u .co'), rCo = (coU && +coU.getAttribute('r')) || 20 / Math.sqrt(Vw.k), rSh = rCo * 2.3;   /* the shield stands round the sun's glow, at any zoom */
      if (has('shd')) { set('shdP', { cx: Uc[0], cy: Uc[1], r: rSh }); set('shdO', { cx: Uc[0], cy: Uc[1], r: rSh * 1.14 }); TX.shdT.setAttribute('text-anchor', 'start'); atS('shdT', Sx(Uc[0] + rSh * 1.14) + 10, Sy(Uc[1]) - 12); }
      if (has('ev5trips')) ev5('trips', [Uc[0] - rSh * .81, Uc[1] + rSh * .81], -1, 1, 1.3);   /* the tag's mark where the shield's lower left will stand (the tag comes one cue before it) */
      if (has('roy') && cn && cn.p) { var r1 = cut(cn.p, Uc, (cn.r || 8) + 5, has('shd') ? rCo * 1.6 : 26); set('royP', { d: bow(r1[0], r1[1], -34) }); var rm = [(r1[0][0] + r1[1][0]) / 2, (r1[0][1] + r1[1][1]) / 2]; atS('royT', Sx(rm[0]), Sy(rm[1]) + 17 * Vw.k + 22); }
      if (has('life') && ru && ru.p && cn && cn.p) { var l1 = cut(ru.p, cn.p, (ru.r || 6) + 4, (cn.r || 8) + 6); set('lifeP', { d: bow(l1[0], l1[1], 10) }); var far = Math.hypot(l1[1][0] - l1[0][0], l1[1][1] - l1[0][1]) * Vw.k > 110; TX.lifeT.style.opacity = far ? '1' : '0'; at('lifeT', l1[0][0] + (l1[1][0] - l1[0][0]) * .4, l1[0][1] + (l1[1][1] - l1[0][1]) * .4 + 16 / Vw.k); }
      if (has('cap')) { TX.capT.setAttribute('text-anchor', 'end'); atS('capT', Sx(Uc[0]) - 8, Sy(Uc[1]) - 50); }
      if (!sc) { var de = isoB('DEU'), fr = isoB('FRA'); if (de && de.p) ev5('maas', de.p, 1, -1, 2.2); }
      if (has('xi') && ru && ru.p) atS('xiT', clamp(Sx(ru.p[0]), PB.ox + 130, PB.ox + PB.wp - 130), Sy(ru.p[1]) - 22);
      /* EN-4 zoom: with the camera in close, a name of the drawn picture that the box's faded edge would cut waits outside until it fits (the whole view: as before) */
      var era5 = X.root.dataset.era, zin = Vw.k > 1.01; Object.keys(TX).forEach(function (id) { var t = TX[id], vz = ''; if (zin && t.style.opacity === '1') { if (t._we !== era5) { t._we = era5; try { t._w = t.getComputedTextLength(); } catch (e) { t._w = 0; } }
        var w = t._w || 0, x = +t.getAttribute('x') || 0, an = t.getAttribute('text-anchor') || 'middle', x0 = an === 'start' ? x : an === 'end' ? x - w : x - w / 2, y = +t.getAttribute('y') || 0;
        if (x0 < PB.ox + 6 || x0 + w > PB.ox + PB.wp - 6 || y - 11 < PB.oy || y + 4 > PB.oy + PB.hl) vz = 'hidden'; } if (t.style.visibility !== vz) t.style.visibility = vz; });
      /* the panels: under the year, in the left column */
      gH.setAttribute('transform', 'translate(' + HP[0] + ' ' + HP[1] + ')'); var nt = T.compact ? 20 : note() && !has('pil') && !has('count') ? 46 : 0; H.pil.setAttribute('transform', 'translate(0 ' + (T.compact ? 6 : 0) + ')'); H.cnt.setAttribute('transform', 'translate(0 ' + (T.compact ? 6 : 0) + ')'); H.stl.setAttribute('transform', 'translate(0 ' + nt + ')'); H.gh.setAttribute('transform', 'translate(0 ' + nt + ')'); H.iph.setAttribute('transform', 'translate(0 ' + nt + ')');
      if (has('arr')) { var aS = T.compact ? 1 : 1.45, PBa = C.pbox(), aw = (PW + 64) * aS, ah = 160 * aS, free = !has('gbSun');   /* on the empty plate of the first pages it is the picture: large, in the middle */
        H.arr.setAttribute('transform', free ? 'translate(' + (PBa.ox + PBa.wp / 2 - aw / 2 - HP[0]).toFixed(1) + ' ' + (Sy(L.cy) - ah / 2 - HP[1]).toFixed(1) + ') scale(' + aS + ')' : 'translate(0 ' + nt + ')'); }
      if (has('pil')) { var hB = has('pilB');
        [1, 2, 3].forEach(function (i) { var mid2 = i === 2, wd = hB ? (mid2 ? 40 : 13) : 26, hh = hB ? (mid2 ? 62 : 46) : 56, br = i === 3 && has('pilBr3'), x = PX[i - 1], n = H['p' + i];
          n.setAttribute('x', (x - wd / 2).toFixed(1)); n.setAttribute('width', wd); n.setAttribute('y', (104 - hh + (br ? hh * .5 : 0)).toFixed(1)); n.setAttribute('height', (br ? hh * .5 : hh).toFixed(1));
          H['c' + i].setAttribute('d', 'M' + (x - wd / 2 - 1).toFixed(1) + ' ' + (104 - hh * .55).toFixed(1) + 'l' + (wd * .4).toFixed(1) + ' 5l' + (wd * .25).toFixed(1) + ' -6l' + (wd * .37).toFixed(1) + ' 5'); }); }
    }
    function note() {
      if (!S0.on) return ''; var sc = wrap.dataset.scene || '';
      if (sc === 'gb') return '* An illustration: the British order is drawn, not measured. The picture’s figures begin in 1995.';
      if (sc === 'cw') return '* An illustration: the two camps are drawn in. The picture’s figures begin in 1995.';
      if (has('roy')) return '* Illustrative: the direction in which fees for patents and brands are paid. It carries no figure.';
      return '';
    }
    function srcNode(h) { var d = h('div', 'orr-ensrc'); d.append(h('p', 'k', 'Sources of the introduction')); D.src.forEach(function (t) { d.append(h('p', 'd', t)); }); return d; }
    /* EN-1b's re-arm of a stage drawn again (resume; the chip and Play's light) is opening()'s now: v2/orrery.js asks it on every drawing (EN-5a) */
    X.orrEnLive.sig = function () { var s = stateOf(S0.k, S0.fired); return S0.on ? s.scene + '|' + s.y + '|' + s.lay + '|' + s.cam + '|' + s.F.slice().sort().join(',') + '|' + (B[S0.k].est || B[S0.k].reel || '') : ''; }; X.orrEnLive.on = function () { return S0.on; };
    return { opening: opening, draw: draw, note: note, srcNode: srcNode, start: start, end: end, camPts: camPts, on: function () { return S0.on; }, get k() { return S0.k; }, beats: B,
      flagsOf: function (k, fired) { return stateOf(k, fired || []); }, sig: function () { var s = stateOf(S0.k, S0.fired); return s.scene + '|' + s.y + '|' + s.lay + '|' + s.cam + '|' + s.F.slice().sort().join(',') + '|' + (B[S0.k].est || B[S0.k].reel || ''); }   /* EN-4: a title card or the newsreel is the beat's picture */, chip: function () { return chip; } };
  };
})();
/* EN-1c, 13 Dec: the eras' fonts are fetched as soon as this file runs, so the first page is measured in the typewriter's own letters (narrator.css, EN-1c) */
(function () { try { if (document.fonts && document.fonts.load) ['16px "IM Fell English"', 'italic 16px "IM Fell English"', '16px "IM Fell English SC"', '16px "Special Elite"', '500 16px "IBM Plex Mono"', '16px "VT323"', '16px "Old Standard TT"', 'italic 16px "Old Standard TT"', '500 16px "Oswald"'].forEach(function (f) { document.fonts.load(f).catch(function () {}); }); } catch (e) { /* the box falls back to its usual letters */ } })();
