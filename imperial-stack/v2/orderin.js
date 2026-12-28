/* The Imperial Stack v2 · orderin.js (round EN-1, 12 Dec 2026; handoff claude/handoffs/en-1-entrance-build-12-dec.md §2.4 and §2.5)
   THE ORDER'S ENTRANCE. It replaces the tab's entry screen (v2/enter.js, 'profit') and the prologue (IN in v2/stage8.js): the order's own
   stage comes to life beat by beat while Elias tells it in the shared box (v2/narrator.js), in his own sentences (v2/lines.js, 'profit').
   Nothing stands in front of the stage. EN-5c-pick6 (Elias, 17 Dec): an era can be skipped, after a warning that the argument rests on the whole cycle (13 Dec’s “cannot be skipped” is reversed); EN-5c-pick6 also makes every way in end on the telling’s own final build (rest(), below), never the pre-EN-4 working view. EN-5a (15 Dec): a reader who has met it before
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
  /* EN-5c-pick6 (Elias, 17 Dec: “the lack of change from the british era to the american one is problematic … reminiscent of movies from the 60's 70's in the
     quality of the colour movies”): the American era (1944 to the early 1980s, data-era="telex") in colour film; three looks, ?am=a|b|c (kept), A by default */
  (function () { try { var q = /[?&]am=([abc])\b/.exec(location.search), U = X.util; if (q && U && U.stSet) U.stSet('isx-am', q[1]); var v = q ? q[1] : U && U.stGet ? U.stGet('isx-am') : ''; X.root.dataset.am = v === 'b' || v === 'c' ? v : 'a'; } catch (e) { X.root.dataset.am = 'a'; } })();
  var SHORT = { full: ['us', 'al', 'alp', 'ru', 'cn', 'r0', 'r1', 'r2', 'r3', 'r4', 'rim', 'rimI', 'rimF'], names: ['rn0', 'rn1', 'rn2', 'rn3', 'nm0', 'nm1', 'nm2', 'nm3'], pilAll: ['pil', 'pil1', 'pil2', 'pil3', 'pilB', 'pilX1', 'pilX3'] };
  /* this file's own parts of the picture (the stage's flags are in stage8.js FLAGS) */
  var ENF = ['gbSun', 'gbRing', 'gbIn', 'gbOut', 'gbLoan', 'gbLoop', 'gbPulse', 'gbRiv', 'gbSteel', 'gbFin', 'gbFence', 'gbPref', 'gbSter', 'gbWar', 'gb49', 'cw44', 'cwPole', 'cwBloc', 'cwGone', 'conv', 'ghost', 'count', 'roy', 'iph',
    'pil', 'pil1', 'pil2', 'pil3', 'pilB', 'pilX1', 'pilX3', 'pilBr3', 'pilH', 'cap', 'xi', 'life', 'hand', 'arr', 'arr1', 'arr2', 'arr3', 'ev5lend', 'ev5ott', 'ev5gold', 'ev5dev', 'ev5peg', 'ev5nato', 'ev5wp', 'ev5maas', 'shd', 'ev5trips'];
  var expand = function (a) { var o = []; (a || []).forEach(function (f) { if (SHORT[f]) SHORT[f].forEach(function (x) { o.push(x); }); else o.push(f); }); return o; };
  var off = function () { var U = X.util; return !!U && (U.stGet('isx-enter') === 'off' || U.stGet('isx-intro') === 'off'); };   /* a reader's own “no introductions” (the Circuit's tick): the end card, not the telling */
  var testOff = function () { return !!X.util && navigator.webdriver === true && X.util.stGet('isx-tips-sim') === 'off'; };   /* the check scripts' switch only: an automated browser (navigator.webdriver) that sets isx-tips-sim = 'off'. A reader's own “tips off” tick writes the same key (index.html TKEY), so it must never count: Elias, 18 Dec, “when you enter the order view you should ALWAYS get the introduction”. */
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
  var unveilNow = function () { document.documentElement.classList.remove('isx-ordv'); };   /* before the entry screen takes focus (a hidden page cannot hold it); the screen is drawn in the same task, so nothing shows between */
  var unveil = function () { var d = document.documentElement; if (d.classList.contains('isx-ordv')) requestAnimationFrame(function () { d.classList.remove('isx-ordv'); }); };   /* EN-5c-pick6: index.html darkens an order address from its first paint; the gate lifts it once something of the order is drawn */
  var why = function (w) { if (/^(intro|telling|the final build|end card|working view because)/.test(w)) unveil(); X.orderWhy = w; (window.__isxOrderWhy = window.__isxOrderWhy || []).push(w + ' @' + Math.round(performance.now())); };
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

  /* EN-6 (19 Dec 2026) · a flat picture: a map, a drawn scene (1300s to 1982), a title card, or the comparison. Nothing of the orrery moves there, so its two loops
     (v2/orrery.js motion, v2/orrlight.js dust) stay off and the light is drawn only when the picture is. */
  X.orrTell = function () { return !testOff(); };   /* the order is always entered through the telling; only the check scripts' switch gives the bare working view (v2/stage8.js asks, for the picture's height) */
  X.orrFlat = function () { var c = X.root && X.root.classList; return !!S0.on && !!(S0.cmp || /^(type|telex)$/.test(X.root.dataset.era || '') || c.contains('en5-mapon') || c.contains('en4-cardbeat') || c.contains('en4-landing')); };
  /* EN-6 · the year in words for a date that is a span: the clock's blank tiles (“13  ”, “19  ”) read as a fault, so a span is named whole */
  var SPAN = { '12': '1200s', '13': '1300s', '14': '1400s', '15': '1500s', '155': '1550s', '18': '1800s', '19': '1947–91', '20': '2000s' };
  var spanOf = function (t) { var s = String(t).replace(/\s+$/, ''); return s.length < 4 && SPAN[s] ? SPAN[s] : s; };

  X.orrEntrance = function (T) {
    var C = T.C, st = T.st, L = T.L, Vw = T.Vw, Sx = T.Sx, Sy = T.Sy, el = T.el, wrap = T.wrap, stage = T.stage, gV = T.gV, gT = T.gT, isoB = T.isoB, clamp = T.clamp, lerp = T.lerp, reduce = T.reduce;
    var D = X.LINES && X.LINES.profit; if (!D || T.full) return null;
    var B = D.beatsOf ? D.beatsOf(S0.depth || 'longue') : D.intro, N = B.length, tw = 0, chip = null, litT = 0;   /* EN-4: the telling has two depths (v2/en4-lines.js); B is the chosen one */

    /* ---------- what a beat shows ---------- */
    /* EN-5d · COMPARE THE ORDERS (Elias, 15 Dec: “a toggle or tab selection where you can compare the various orders on your own”; 18 Dec: option A, the tabs). S0.cmp names the order
       shown in place of the telling's beat; the telling keeps its place underneath. Each order is a picture the stage already draws: Britain's ties by kind of control, the two camps,
       1995's pyramid, today's two poles. No new data and no new drawing. */
    var CB = null;
    function cmpB() { if (CB) return CB; var all = D.intro, of = function (id, n) { var b = all.filter(function (x) { return x.id === id; })[0], o = (b.on || []).slice(); b.pages.slice(0, n).forEach(function (p) { (p.on || []).concat([].concat.apply([], (p.cue || []).map(function (c) { return c.slice(1); }))).forEach(function (f) { if (!/^[AYLC]:|^hand$/.test(f)) o.push(f); }); }); return { b: b, on: o }; },
        p = of('pyramid', 9), i = of('interregnum', 2);
      CB = { gb: { id: 'cmp-gb', era: 'type', scene: 'gb', clk: '1913', on: ['gbSun', 'gbRing'] }, cw: { id: 'cmp-cw', era: 'telex', scene: 'cw', clk: '1944–71', on: ['cmpCw'] },
        o95: { id: 'cmp-95', era: 'term', y: 1995, lay: p.b.lay, on: p.on }, o26: { id: 'cmp-26', era: 'now', y: 2026, lay: i.b.lay, on: i.on } };
      Object.keys(CB).forEach(function (k) { CB[k].cam = 'all'; CB[k].pages = []; }); return CB; }
    var beatNow = function () { return S0.cmp ? cmpB()[S0.cmp] : B[S0.k]; };
    function stateOf(k, fired) {
      var b = S0.cmp && k === S0.k ? beatNow() : B[k], F = [], y = b.y || 1995, lay = b.lay || 'earn', cam = b.cam || 'all';
      expand(b.on).concat(expand(fired)).forEach(function (f) { var m = /^([YLC]):(.+)$/.exec(f); if (!m) { if (F.indexOf(f) < 0) F.push(f); return; } if (m[1] === 'Y') y = +m[2]; else if (m[1] === 'L') lay = m[2]; else cam = m[2]; });
      return { F: F, y: y, lay: lay, cam: cam, scene: b.scene || '', data: !!b.y };
    }
    function year(y, jump) {
      cancelAnimationFrame(tw); tw = 0; if (Math.abs(st.yf - y) < .01) return;
      if (jump || reduce() || S0.cmp) { C.stepTo(y); return; }   /* EN-6: comparing two orders sets two dates side by side; running every year between them cost a forced layout a frame */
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
    /* EN-5c: the 1944 pages' film, A (the stage graded to colour film) or B (a strip of colour film on the newspaper). EN-5c-pick (Elias, 16 Dec:
       “B is more fitting … A is more immersive … make the whole thing look like a film … like a filmroll being played”): C, B's strip played as a
       reel (v2/en4.js film5), is the default; A and B stay behind ?film=a and ?film=b, kept for the visit (existing features go only on his word) */
    function filmLook() { var q = /[?&]film=([abc])\b/.exec(location.search), U = X.util; if (q && U && U.stSet) U.stSet('isx-film', q[1]); var v = q ? q[1] : U && U.stGet ? U.stGet('isx-film') : ''; return v === 'a' || v === 'b' ? v : 'c'; }
    function apply(jump) {
      var bn = beatNow(), s = stateOf(S0.k, S0.cmp ? [] : S0.fired), hk = -1;
      s.F.forEach(function (f) { if (/^hl\d$/.test(f)) hk = +f.charAt(2); });
      wrap.classList.add('intro', 'en'); wrap.dataset.scene = s.scene; wrap.classList.toggle('en-yr', s.data); wrap.dataset.en = bn.id; X.root.classList.add('orr-en-on'); eraTo((S0.cmp ? bn.era : eraOf(S0.k)));   /* EN-1c/1d, 13 Dec (Elias): the box and the whole stage take the look of the era told */ if (window.scrollY) window.scrollTo(0, 0);   /* EN-1, 13 Dec: the telling stands alone (orderin.css: the page does not scroll under it) */
      ENF.forEach(function (f) { wrap.classList.toggle('b-' + f, s.F.indexOf(f) >= 0); });
      var was5 = apply.F || []; apply.F = s.F.slice(); anStart(s.F, was5, !!jump || reduce(), bn);   /* EN-5c: the chains, the fort, the vessels, 1944's drawings run once when their flag comes up */
      var fm = /^(e-y1944|y1944)$/.test(bn.id) ? filmLook() : ''; if (fm) X.root.dataset.film = fm; else delete X.root.dataset.film;   /* EN-5c: Bretton Woods in 1940s colour film */
      T.set(new Set(s.F), hk, s.lay); clock(S0.k); S0.yl = hold != null ? hold : String(Math.round(s.y)); yearSay();
      if (X.en4) X.en4.beat(bn, s.F, (S0.cmp ? bn.era : eraOf(S0.k)), { stage: stage, wrap: wrap, hp: HP, note: note() });   /* EN-4: the establishing card, the newsreel, the archive's inserts, the film's motion */
      fnAt();
      year(s.y, jump); var cw0 = apply.cam; apply.cam = s.cam; T.camTo(s.cam, jump || reduce() ? 0 : 1100, s.y, !jump && cw0 != null && cw0 !== s.cam && (/^(iso|gb|cw):/.test(s.cam) || /^(iso|gb|cw):/.test(cw0)));   /* EN-4 phase 5: to or from an event, the picture leans as the camera travels (v2/stage8.js lean) */
      C.render(st.yf);
      if (s.F.indexOf('hand') >= 0) lit(true);
      if (X.orrLoops) X.orrLoops(); if (X.orrLightPoke) X.orrLightPoke();   /* EN-6: the loops follow the picture: off over a flat one, on again where the orrery moves */
    }
    /* the clock at the upper left: a data beat shows the picture's year; a drawn scene the date its lines give (clk in v2/lines.js) */
    var hold = null;
    function clock(k) { var yr = C.counters && C.counters.querySelector('.orr-yr'), q9 = k == null ? null : oiC(); hold = k == null ? null : q9 && q9.c ? q9.c : S0.cmp ? (beatNow().clk != null ? beatNow().clk : null) : (X.en5Clk && B[k] && X.en5Clk.id === B[k].id ? X.en5Clk.t : B[k].clk != null ? B[k].clk : null);   /* pick6: a map page's own year (en5-maps.js) */ if (hold != null) hold = spanOf(hold); if (!yr || !X.flip) return; yr._hold = hold; X.flip(yr, String(Math.round(st.yf))); }
    /* OI-1 (22 Dec 2026, review package 2): “the clock runs backwards”. The clock says how far the telling has come and only turns forward; a page that looks back or ahead
       names its own year on a tab beside the clock and on the box's header (the table: v2/orderflow.js). oiC: this page's row there, or null (the picture's own year). */
    function oiC() { return !S0.cmp && X.orderFlow && B[S0.k] ? X.orderFlow.clockOf(B[S0.k]) : null; }
    function yearSay() { var q = oiC(); S0.yt = q && q.t ? (L.ph || T.compact ? (q.w === 'a' ? '→ ' : '← ') : '') + q.t : ''; if (X.orderFlow) X.orderFlow.aside(stage, S0.on && q && q.t ? q : null, H.ck || (C.counters && C.counters.querySelector('.orr-yr'))); if (!S0.cmp && X.narrator && X.narrator.year) X.narrator.year(S0.yl, S0.yt || S0.yl); }
    function lit(on) { clearTimeout(litT); if (C.play) C.play.classList.toggle('nrb-lit', !!on); if (on) { if (!(S0.lit > performance.now())) S0.lit = performance.now() + 6000; litT = setTimeout(function () { lit(false); }, Math.max(300, S0.lit - performance.now())); } else S0.lit = 0; }

    /* ---------- the telling ---------- */
    /* the caption stands on the picture's own axis, under it, clear of the left column: the eye goes down from the picture to the words */
    function place(ph, mode) { var r = stage.getBoundingClientRect(), b = Math.max(ph ? 8 : 14, Math.round(window.innerHeight - r.bottom) + (ph ? 8 : 18)); if (ph) return { b: b };
      if (mode === 'line') {   /* one line over the working view: clear of the chapter card on the left and of the years under the picture */
        var nar = wrap.querySelector('.orr-nar'), nr = nar && nar.getClientRects().length ? nar.getBoundingClientRect() : null, pr = C.play && C.play.getClientRects().length ? C.play.getBoundingClientRect() : null;
        var x0 = Math.round(nr ? Math.max(r.left + 16, nr.right + 14) : r.left + 16), w0 = Math.round(Math.max(520, Math.min(780, r.right - 20 - x0)));
        return { b: pr ? Math.max(b, Math.round(window.innerHeight - pr.top + 10)) : b, x: Math.min(x0, Math.round(r.right - 20 - w0)), w: w0 }; }
      var PB0 = C.pbox(), PB = L.told ? { ox: L.told.ox, wp: L.told.wp } : PB0, HW = 120, w = Math.round(Math.max(600, Math.min(880, PB.wp - 60, r.width - 60 - HW))) + HW, cx = r.left + PB.ox + PB.wp / 2;   /* the lens is centred on the picture's axis; the hologram stands at its left end (HW: its column in narrator.css) */
      return { b: b, x: Math.round(Math.max(r.left + 16, Math.min(r.right - 20 - w, cx - (w - HW) / 2 - HW))), w: w }; }
    /* EN-6: the header names the scene that is told and its own year (it named the last event of the bar: “1689 · Amsterdam” over London's page) */
    function titleOf(b, ev) { if (ev && ev.at === B.indexOf(b)) return ev.t; return /^\d{4}/.test(b.t) ? '' : b.t; }
    function meta(b, i, ev) { var tt = ev ? titleOf(b, ev) : ''; return ev ? '<b>' + X.util.esc(S0.yt || S0.yl || ev.y) + '</b>' + (tt ? ' · ' + X.util.esc(tt) : '') : '<b>' + D.n + ' of 05</b> · ' + X.util.esc(D.tab) + ' · ' + X.util.esc(b.t); }
    function timeOf() { return (D.time || []).map(function (e) { var at = -1; B.forEach(function (b, k) { if (b.id === e[0]) at = k; }); return { at: at, y: e[1], t: e[2] }; }).filter(function (e) { return e.at >= 0; }); }
    var TIME = timeOf();
    /* MD-1 (22 Dec 2026; Elias: “if you visit again there should be a button which says ‘return where you left off’ or ‘start over’”): the place in the telling is
       kept in this browser, the scene and the page. The entry screen offers it, and so does the bar at the top while the reader explores freely. It goes when
       the telling is told to its end or started over. Leaving the tab mid-telling no longer drops the reader back into the middle without a word. */
    var PK = 'isx-order-at';
    function placeOf() { var o = null, S = X.util; try { o = JSON.parse(S && S.stGet(PK) || 'null'); } catch (e) { return null; } if (!o || !(o.k > 0 || o.p > 0)) return null; var L9 = D.beatsOf ? D.beatsOf('longue') : B, k = -1; L9.forEach(function (x, i) { if (x.id === o.id) k = i; }); if (k < 0) return null; return { k: k, p: o.p || 0, y: o.y || '', t: /^\d/.test(L9[k].t || '') ? '' : L9[k].t, n: L9.length }; }
    function keepPlace(i, pi, n) { if (S0.rest || S0.cmp || !X.util || !B[i]) return; X.util.stSet(PK, i || pi ? JSON.stringify({ id: B[i].id, k: i, p: n ? pi / n : 0, y: String(S0.yt || S0.yl || '').replace(/^[←→] /, '') }) : null); }
    function backTo() { var q = placeOf(); if (!q) return false; S0.intro = false; if (X.cmp) X.cmp.close(true); if (S0.on && S0.rest) { X.root.classList.remove('orr-en-rest'); S0.rest = false; if (X.narrator && X.narrator.on === 'profit') X.narrator.close('close'); S0.on = false; } start(q.k, 'longue', q.p); return true; }
    function start(k, depth, page) {
      if (!X.narrator) return false;
      if (depth || !S0.depth) { S0.depth = 'longue'; if (D.beatsOf) { B = D.beatsOf(S0.depth); N = B.length; TIME = timeOf(); } }   /* EN-4: the depth the reader chose on the landing */
      if (X.en4) X.en4.landOff();
      T.filmStop(); if (!start.rest) { S0.rest = false; X.root.classList.remove('orr-en-rest'); } S0.on = true; S0.k = clamp(k || 0, 0, N - 1); S0.fired = []; S0.seen = true; X.orrOpened = true; S0.due = false; S0.chose = start.rest ? 'rest' : null; S0.back = null; why(start.rest ? 'the final build (' + start.rest + ')' : 'telling');
      if (X.util) X.util.stSet(KEY, '1');
      st.intro = true; st.reach = false; if (st.step) C.setStep(null); if (st.sel) C.unpick();
      if (chip) X.narrator.chipOff('profit');
      apply(true); T.calm();
      /* EN-1b (13 Dec): the box speaks to whichever stage is drawn NOW (X.orrEnLive), not to the one that opened it. The page draws the stage
         again when its room changes (a resize; the rows under the board stepping aside); the box then still held the old, detached stage:
         its place was measured on nothing (the lens left through the top of a laptop's window) and its cues changed a picture nobody saw. */
      X.narrator.open({ id: 'profit', who: D.who, beats: B, at: S0.k, atPage: page || 0, meta: meta, autoplay: true, mark: function (n) { return !!(X.en4 && X.en4.mark && X.en4.mark(n)); }, extra: function () { return X.en4 && X.en4.extra ? X.en4.extra() : 0; }, busy: function () { return !!(X.en4 && X.en4.busy && X.en4.busy()) || anRun(); }, pace: function (k) { return PACE[eraOf(k)]; }, place: function (ph, mode) { return X.orrEnLive.place(ph, mode); }, time: TIME, yearOf: function () { return S0.yl; }, anchors: ['1200s', '1800s', '1914', '1944', '1971', '1991', '2001', '2014', '2026'], free: !!S0.free || !!(X.util && X.util.stGet && X.util.stGet(KEY + '-done')), noSkip: true, eraOf: eraOf, link: function (k) { return B[k] && D.subs && D.subs[B[k].id] || null; }, freely: S0.rest ? null : function () { X.orrEnLive.today(); }, endLabel: D.end, hold: function () { return !!(X.en4 && X.en4.hold()); },
        onPage: function (i, pi, pn) { keepPlace(i, pi, pn); var nb = document.getElementById('isx-nrb'), w = B[i] && B[i].id === 'l16' && pi === 0; if (nb && (nb.dataset.wink === '1') !== w) { if (w) nb.dataset.wink = '1'; else delete nb.dataset.wink; } },   /* EN-6 (Elias, 19 Dec): the lit eyes are a wink, once, where the new age names itself Pax Silica (2023–26, the AI build-out); elsewhere his drawn eyes */
        onBeat: function (i, dir) { X.orrEnLive.beat(i, dir); },
        onCue: function (i, names, pi, all) { X.orrEnLive.cue(all); },
        onEnd: function (how) { X.orrEnLive.end(how, true); } });
      X.emit('enter', { tab: 'profit', act: 'open' });
      return true;
    }
    /* the hand-over: the order as it stands in the year the telling reached (Skip: 2026, the whole picture), the working controls back */
    function end(how, fromBox) {
      if (!S0.on) return; S0.cmp = null;
      /* EN-5c-pick6 (Elias, 17 Dec: “ends on the same build as the last order, not the old build”): told to its end, the telling stays on its last
         scene, every date of its bar open, and the end card comes over it; closing the card leaves that scene, never the working view. */
      if (how === 'done' && X.util && !S0.rest) X.util.stSet(PK, null);
      if (how === 'done' && !testOff()) { if (X.util) X.util.stSet(KEY + '-done', '1'); S0.on = false; rest('told to the end', N - 1, true); return; }
      X.root.classList.remove('orr-en-rest'); S0.rest = false; S0.on = false; cancelAnimationFrame(tw); tw = 0; S0.chose = how === 'done' ? 'card' : 'reader';   /* EN-5a: from here the view below is the reader's (leaving the tab mid-telling undoes this: see the view handler) */
      /* EN-1, 13 Dec (motion check): the introduction's picture and the working view are two layouts (on a phone the whole picture re-flows, the clock moves 83 px),
         so a bare swap is a jump. Where the browser can, the hand-over cross-fades (a view transition, .45 s); elsewhere, and with reduced motion, it is the plain swap. */
      if (X.en4) X.en4.end();
      var swap = function () { delete X.root.dataset.era; delete X.root.dataset.film;
      if (!fromBox && X.narrator && X.narrator.on === 'profit') X.narrator.close('skip');
      X.root.classList.remove('orr-en-on'); wrap.classList.remove('en', 'en-yr'); delete wrap.dataset.scene; delete wrap.dataset.en; ENF.forEach(function (f) { wrap.classList.remove('b-' + f); });
      clock(null); if (X.orderFlow) X.orderFlow.aside(stage, null);
      if (how === 'done' && Math.abs(st.yf - 2026) > .01) C.stepTo(2026);   /* a reader who pressed through faster than the years glide still lands in 2026 */
      T.endIntro(how);
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);   /* OI-1: the working view stands in the page's figure again, not in the window */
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
      if (S0.chose && S0.chose !== 'rest' && !S0.due) { if (!/^working/.test(X.orderWhy || '')) why('working view because the reader chose it (' + S0.chose + ')'); showChip(); if (S0.lit > performance.now()) lit(true); return false; }
      if (asked && !X.orrOpened && testOff()) { X.orrOpened = true; S0.chose = 'address'; why('working view because the address names a year (checks only)'); showChip(); return false; }
      if (asked && !X.orrOpened && X.cmpAsk && X.cmp) { var ck = X.cmpAsk; X.cmpAsk = null; X.orrOpened = true; S0.due = false; rest('the address compares the orders'); X.cmp.open(ck); return true; }   /* EN-5d: #profit/order/compare/1913 */
      if (asked && !X.orrOpened) { X.orrOpened = true; var ya = /(?:y=|\/)(1[6-9]\d\d|20\d\d)\b/.exec(location.hash + location.pathname); S0.due = false; S0.depth = S0.depth || 'longue'; if (D.beatsOf) { B = D.beatsOf(S0.depth); N = B.length; TIME = timeOf(); } rest('the address names ' + (ya ? ya[1] : 'a step'), ya ? beatOfYear(+ya[1]) : N - 1); return true; }
      X.orrOpened = true; S0.chose = null;
      st.intro = true; wrap.classList.add('intro', 'en'); wrap.dataset.scene = 'gb'; T.set(new Set(), -1, 'earn'); T.calm(); clock(0);
      /* EN-5b (Elias, 15 Dec): the order opens on an entry screen every time it is opened: the long version, the short one, or today's order on
         one's own. It is drawn here, in the same frame as the stage's first drawing, and opaque, so no frame of the stage shows before it.
         A reader who left mid-telling in this visit goes back into it (the wait below); the checks' switch still gives the working view. */
      if (S0.back == null && !testOff() && X.en4 && X.en4.intro) { S0.due = false; unveilNow(); if (X.en4.introUp()) { X.en4.intro(landOpts()); return true; } if (X.en4.intro(landOpts())) { S0.chose = 'intro'; S0.intro = true; why('intro'); return true; } }
      S0.due = true;
      if (!X.orderWhy || !/^waiting/.test(X.orderWhy)) X.orderWhy = 'waiting';
      arm(reduce() ? 0 : 350);
      return true;
    }
    /* the turn has come (everything is there): the telling for a first visit; back into it where a reader left it in this visit; else the end card */
    function first() {
      if (window.__isxReplay && X.util) { X.util.stSet(KEY, null); X.util.stSet(KEY + '-done', null); }
      if (testOff()) { S0.chose = 'test'; handOver(); why('working view because of the check scripts’ switch (isx-tips-sim)'); showChip(); return; }
      if (S0.back != null) { var bk = S0.back; S0.back = null; if (bk.r) { S0.depth = bk.d; rest('back from another tab', bk.k); return; } start(bk.k, bk.d); return; }
      /* EN-5d (Elias, 18 Dec, said many times): the order ALWAYS opens on the introduction. Having met the tab, or the “no introductions” tick, no longer sends a reader to the end card. */
      /* EN-5c-pick5 (Elias, 17 Dec: the file opened on the old telling at 1995): a first visit never plays the telling by itself. If the entry screen could not
         open at the stage's first drawing (the route still switching, the film not yet there), it is asked again here, and again every 300 ms, rather than
         falling through to start(0). Only a page that has no entry screen at all (or a view that is not the order) plays the telling, after about 6 s. */
      if (X.view === 'profit' && X.en4 && X.en4.intro) { unveilNow();
        if (X.en4.introUp() || X.en4.intro(landOpts())) { S0.due = false; S0.chose = 'intro'; S0.intro = true; st.intro = true; wrap.classList.add('intro', 'en'); wrap.dataset.scene = 'gb'; why('intro (asked again)'); return; }
        if ((first.n = (first.n || 0) + 1) < 20) { S0.due = true; arm(300); return; }
      }
      start(0);
    }
    /* the telling's end state without the telling: the stage handed over in 2026, the chip, and the end card over it */
    function handOver() { st.intro = false; wrap.classList.remove('intro', 'en', 'en-yr'); delete wrap.dataset.scene; delete wrap.dataset.en; ENF.forEach(function (f) { wrap.classList.remove('b-' + f); }); X.root.classList.remove('orr-en-on'); delete X.root.dataset.era; delete X.root.dataset.film; clock(null); }
    function toCard(w) { rest('end card, ' + w, N - 1, true); }
    /* EN-5c-pick6 · THE FINAL BUILD. Every way into the order that is not the telling itself ends here: the telling's last scene (2026, the new map
       and stage, the narrator's bar with every date open), the page below the stage scrollable again (the steps, the dock, support). k: a beat
       (an address that names a year lands on the scene of that year); card: the end card over it. */
    function rest(w, k, card) { var bt9 = document.querySelector('#en6-top .bt'); if (bt9) bt9.hidden = !placeOf(); S0.free = true; S0.rest = true; S0.intro = false; X.root.classList.add('orr-en-rest'); if (X.en4 && X.en4.cbAt) setTimeout(X.en4.cbAt, 400); start.rest = w;
      try { start(k == null ? N - 1 : k, 'longue'); } finally { start.rest = null; }
      if (X.narrator && X.narrator.auto && X.narrator.auto()) X.narrator.auto(false);
      if (card && X.en4 && X.view === 'profit') setTimeout(function () { if (S0.rest && X.view === 'profit') X.en4.land(Object.assign(landOpts(), { ret: w !== 'told to the end' })); }, reduce() ? 0 : 520); }
    /* the compare view's hands on the stage: show an order (quick: at once, for a held button), or give the telling its scene back */
    function cmpShow(key, quick) { if (!key || !cmpB()[key]) return false; if (!S0.on) rest('the reader compares the orders'); if (!S0.on) return false; var e = X.root.dataset.era; S0.cmp = key; if (quick) { X.root.dataset.era = cmpB()[key].era; } apply(!!quick); if (T.calm) T.calm(); return e !== cmpB()[key].era; }
    function cmpEnd() { if (!S0.cmp) return; S0.cmp = null; if (!S0.on) return; var w = X.narrator && X.narrator.where && X.narrator.where(); S0.fired = (w && w.beat === S0.k && w.fired) || []; apply(false); if (S0.rest && T.calm) setTimeout(T.calm, 80); }
    function beatOfYear(y) { var k = N - 1; TIME.forEach(function (e) { if (e.y != null && +String(e.y).slice(0, 4) <= y) k = e.at; }); return k; }
    function today() { S0.chose = 'own'; rest('the reader chose to explore today’s order'); }
    /* EN-5d: where each era of a depth begins (its first beat, an era of one beat only as the last), with the year of the bar's first date at or after it */
    function eraStarts(depth) { var Bd = D.beatsOf ? D.beatsOf(depth) : B, n = Bd.length, er = function (k) { return Bd[k] && Bd[k].era || 'now'; }, out = [], seen = {},
        tm = (D.time || []).map(function (e) { var at = -1; Bd.forEach(function (b, k) { if (b.id === e[0]) at = k; }); return { at: at, y: e[1] }; }).filter(function (e) { return e.at >= 0; });
      for (var j = 0; j < n; j++) { var e = er(j); if (seen[e]) continue; if (j === n - 1 || er(j + 1) === e) { seen[e] = 1; var y = ''; for (var i = 0; i < tm.length; i++) if (tm[i].at >= j) { y = String(tm[i].y); break; } out.push({ e: e, k: j, y: y }); } }
      return out; }
    function landOpts() { return { place: placeOf(), back: backTo, compare: function () { S0.chose = 'own'; rest('the reader chose to compare the orders'); if (X.cmp) X.cmp.open('o26'); }, eras: eraStarts('longue').slice(1), goAt: function (depth, k) { S0.intro = false; start(k, depth); }, go: function (depth) { S0.intro = false; start(0, depth); }, today: today, own: function () { var m = document.getElementById('isx-v-map'); if (m) m.click(); }, told: 'longue', D: D, stage: X.orrEnLive && X.orrEnLive.stage ? X.orrEnLive.stage() : stage }; }
    function resume() { if (!S0.on) return; st.intro = true; apply(true); T.calm(); if (X.narrator && X.narrator.on === 'profit') X.narrator.relay(); }
    if (X.on && !X.orrEnBound) { X.orrEnBound = true;
      X.on('view', function (v) { if (v === 'profit') return; var lu = document.getElementById('en4-land'), up = !!lu && !lu.hidden, was = S0.on ? { k: S0.k, d: S0.depth, r: S0.rest } : null;
        if (X.en4) X.en4.landOff(); if (X.cmp) X.cmp.close(true); if (S0.on && X.orrEnLive) X.orrEnLive.end('skip'); if (X.narrator && X.narrator.on === 'profit') X.narrator.close('close');
        /* EN-5a: a reader who leaves mid-telling comes back into it where they were; one who leaves with the end card up gets it again */
        if (was) { S0.back = null; S0.chose = null; S0.due = true; } else if (up && S0.chose === 'card') { S0.chose = null; S0.due = true; } else if (S0.chose === 'intro') S0.chose = null; }); }
    X.orrEnLive = { compare: cmpShow, compareEnd: cmpEnd, centre: function () { var PB = C.pbox(), rY = L.told && !wrap.dataset.scene && st.rimY; return { x: Sx(L.cx), y: Sy(L.cy), top: rY ? rY[0] + 14 : PB.oy, bottom: rY ? rY[1] : PB.oy + PB.hl, ry: L.ry[4], ph: !!(L.ph || T.compact) }; }, end: end, start: start, today: today, place: placeOf, back: backTo, first: first, place: place, intro: function () { return !!(X.en4 && X.en4.intro && X.en4.intro(landOpts())); }, land: function () { return X.en4 && X.en4.land(landOpts()); }, pick: function () { return X.en4 && X.en4.pick(landOpts()); }, stage: function () { return stage; }, clear: function () { return S0.on && wrap.dataset.scene === 'gb' && has('gbFence') && !L.ph ? F5.clear || 0 : 0; }, depth: function () { return S0.depth; }, page: function () { if (!S0.on || S0.cmp) return; if (oiC()) { clock(S0.k); if (hold != null) { S0.yl = hold; if (H.ck && X.flip) { H.ck._hold = hold; X.flip(H.ck, hold); } } } yearSay(); }, clockTo: function (t) { var q9 = oiC(); if (q9) { X.orrEnLive.page(); return; } var yr = C.counters && C.counters.querySelector('.orr-yr'); t = spanOf(t); hold = t; S0.yl = t; if (X.narrator && X.narrator.year) X.narrator.year(t); if (H.ck && X.flip) { H.ck._hold = t; X.flip(H.ck, t); }   /* EN-6: a phone's clock stood still while the map's pages moved on (1378 through the whole of Genoa) */ if (!yr || !X.flip) return; yr._hold = t; X.flip(yr, String(Math.round(st.yf))); }, beat: function (i, dir) { S0.k = i; S0.fired = []; apply(dir <= 0); }, cue: function (all) { S0.fired = all; apply(false); } };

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
    var put2 = function (n, x, y) { if (n.getAttribute('x') !== x) n.setAttribute('x', x); if (n.getAttribute('y') !== y) n.setAttribute('y', y); };   /* PERF-2: only what has moved is written */
    var at = function (id, x, y) { put2(TX[id], Sx(x).toFixed(1), Sy(y).toFixed(1)); };
    var atS = function (id, sx, sy) { put2(TX[id], sx.toFixed(1), sy.toFixed(1)); };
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
      if (!ph5 && (k === 'nato' || k === 'wp' || (k === 'dev' && has('gbWar')))) { var fr = free5(g, x, y, sx, sy, m || 1, dx, dy / (m || 1), wide, PB); sx = fr[0]; tx0 = x + sx * dx; ty = y + fr[1] * dy / (m || 1) * fr[2]; g._sx = sx; }   /* EN-5c: the camps' tags stand off the bodies and the names (Elias, 15 Dec: “a bit difficult to read”) */
      c[0].setAttribute('d', 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + tx0.toFixed(1) + ' ' + (ty - 6).toFixed(1)); c[1].setAttribute('cx', x.toFixed(1)); c[1].setAttribute('cy', y.toFixed(1));
      if (ph5) {   /* a phone: the tag reads as a caption in the free band under the picture, its leader running down from the place */
        gate5(); var SW = W44 && W44.R ? Math.min(W44.R[0], PB.wp) : PB.wp, mx = W44 && W44.R ? W44.R[0] / 2 : PB.ox + PB.wp / 2, my = HP[1] + 58;
        var ho = document.querySelector('#isx-nrb .nrb-holo'), hr = ho && ho.getClientRects().length ? ho.getBoundingClientRect() : null, sr6 = stage.getBoundingClientRect();   /* EN-5c: the caption stops short of the portrait that stands over the box's corner */
        if (hr && hr.top - sr6.top < my + 24 && hr.left - sr6.left > 120) { var hl = hr.left - sr6.left - 10; SW = Math.min(SW, hl - 8); mx = 8 + SW / 2; }
        var lx5 = lead5(g, x, y, mx, my - 17, PB); c[0].setAttribute('d', 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + lx5.toFixed(1) + ' ' + (my - 17).toFixed(1)); c[2].style.display = 'none';
        [c[3], c[4]].forEach(function (t, i) { t.setAttribute('x', mx.toFixed(1)); t.setAttribute('y', (my + i * 16).toFixed(1)); t.setAttribute('text-anchor', 'middle');
          var fk = X.root.dataset.era + '|' + Math.round(SW) + '|' + document.fonts.status; if (t._fit !== fk) { t._fit = fk; t.style.fontSize = '';   /* EN-5c: fitted again once the era's fonts have loaded (the Cold War tag's italic line ran off a 360 px phone) */ if (t._full == null) t._full = t.textContent; if (t.firstElementChild) t.textContent = t._full; var w = t.getComputedTextLength(), mw = SW - 24, fz = parseFloat(getComputedStyle(t).fontSize) * mw / w;
            if (w > mw && (fz >= 10.5 || i === 0)) t.style.fontSize = fz.toFixed(1) + 'px';
            else if (w > mw) { t.style.fontSize = '10.5px'; var ws = t._full.split(' '), h2 = Math.ceil(ws.length / 2); t.textContent = ''; [ws.slice(0, h2).join(' '), ws.slice(h2).join(' ')].forEach(function (ln, j) { t.appendChild(el('tspan', { x: mx.toFixed(1), dy: j ? '13' : '0' }, ln)); }); } }   /* EN-5c: never under the 10.5 px floor: the source line takes two lines instead */
          if (t.firstElementChild) [].forEach.call(t.children, function (sp) { sp.setAttribute('x', mx.toFixed(1)); }); }); return; }
      var ix = sx > 0 ? tx0 + 4 : tx0 - 22; c[2].setAttribute('transform', 'translate(' + ix.toFixed(1) + ' ' + (ty - 15).toFixed(1) + ') scale(.47)');
      var t0 = sx > 0 ? tx0 + 26 : tx0 - 26, an = sx > 0 ? 'start' : 'end'; [c[3], c[4]].forEach(function (t, i) { if (t.firstElementChild) { t.textContent = t._full; t._fit = ''; t.style.fontSize = ''; } t.setAttribute('x', t0.toFixed(1)); t.setAttribute('y', (ty + i * 15).toFixed(1)); t.setAttribute('text-anchor', an); }); }
    /* EN-5c · what a tag must not cover: the picture's bodies and its names, in the stage's coordinates (read only while a camps' tag is up) */
    function obst5(g) { var sr = stage.getBoundingClientRect(), o = [], oth = g === E5.nato ? E5.wp : g === E5.wp ? E5.nato : g === E5.ott ? E5.gold : g === E5.gold ? E5.ott : null;
      stage.querySelectorAll('svg.orr-svg circle').forEach(function (c) { if (g.contains(c)) return; var r = c.getBoundingClientRect(); if (r.width < 5 || r.width > 160 || !c.getClientRects().length) return; var e = c, v = 1; while (e && e.tagName !== 'svg') { var cs = getComputedStyle(e); if (cs.opacity === '0' || cs.visibility === 'hidden' || cs.display === 'none') { v = 0; break; } e = e.parentNode; } if (v) o.push([r.left - sr.left, r.top - sr.top, r.right - sr.left, r.bottom - sr.top]); });
      stage.querySelectorAll('svg.orr-svg text').forEach(function (t) { if (g.contains(t) || (oth && oth.contains(t)) || !t.textContent.trim()) return; var r = t.getBoundingClientRect(); if (!r.width) return; var e = t, v = 1; while (e && e.tagName !== 'svg') { var cs = getComputedStyle(e); if (+cs.opacity < .2 || cs.visibility === 'hidden' || cs.display === 'none') { v = 0; break; } e = e.parentNode; } if (v) o.push([r.left - sr.left - 2, r.top - sr.top - 2, r.right - sr.left + 2, r.bottom - sr.top + 2]); });
      return o; }
    function hits5(a, O) { var n = 0; O.forEach(function (b) { if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) n += b[4] == null ? 1 : b[4]; }); return n; }
    function free5(g, x, y, sx, sy, m, dx, dy, wide, PB) { var pr = g === E5.wp ? E5.nato : g === E5.gold ? E5.ott : null, ot = pr && pr.style.opacity !== '0' ? pr._rc : null, key = Math.round(x) + ',' + Math.round(y) + ',' + Math.round(wide) + (ot ? ',' + ot.map(Math.round).join(':') : ''); if (g._fk === key) return g._fr; var O = obst5(g), best = null; if (ot) O.push(ot);
      [[sx, sy, m], [sx, -sy, m], [-sx, sy, m], [-sx, -sy, m], [sx, sy, m * 1.9], [sx, -sy, m * 1.9], [-sx, sy, m * 1.9], [-sx, -sy, m * 1.9], [sx, sy, m * 2.8], [-sx, sy, m * 2.8], [sx, -sy, m * 2.8], [-sx, -sy, m * 2.8], [sx, sy, m * 3.8], [-sx, sy, m * 3.8], [sx, -sy, m * 3.8], [-sx, -sy, m * 3.8]].forEach(function (c, i) {
        var tx0 = x + c[0] * dx, ty = y + c[1] * dy * c[2], r = c[0] > 0 ? [tx0, ty - 17, tx0 + wide, ty + 21] : [tx0 - wide, ty - 17, tx0, ty + 21];
        gate5(); var GR = W44.gate, ov = Math.max(0, GR.l - 10 - r[0]) + Math.max(0, r[2] - GR.r - 10) + Math.max(0, GR.t - r[1]) + Math.max(0, r[3] - GR.b); if (ov > 60 || (c[0] > 0 && tx0 + wide > PB.ox + PB.wp - 8) || (c[0] < 0 && tx0 - wide < PB.ox + 8)) return; var n = hits5(r, O) * 10 + (ot && hits5(r, [ot]) ? 200 : 0) + ov + i * .1; if (!best || n < best[0]) best = [n, c, r]; });
      g._fk = key; g._fr = best ? best[1] : [sx, sy, m]; g._rc = best ? best[2] : null; return g._fr; }
    /* 1932: Ottawa's and off gold's tags stand at whichever of the fort's bastions leaves them clear of the walls' names and of each other */
    function pick5(k, tips) { var g = E5[k]; if (!g || g.style.opacity === '0') return null; var pr = k === 'gold' ? E5.ott : null, ot = pr && pr.style.opacity !== '0' ? pr._rc : null;
      var key = tips.map(function (t) { return Math.round(Sx(t[0])) + ',' + Math.round(Sy(t[1])); }).join(';') + (ot ? '|' + ot.map(Math.round).join(':') : '') + '|' + ['gbPrefT', 'gbSterT', 'gbFinT'].map(function (id) { return TX[id] && TX[id].style.opacity !== '0' ? 1 : 0; }).join(''); var nw5 = performance.now(), run5 = anRun(); if (g._pv && run5 && nw5 - (g._pt || 0) < 250) return g._pv; if (g._pk === key && !run5 && !g._pr) return g._pv; g._pt = nw5; g._pr = run5;   /* PERF-2: while the fort is drawn, every name and body was measured again on every picture; four times a second, and once more at the end, is enough */
      var O = obst5(g); if (ot) O.push(ot.slice(0, 4).concat([8])); if (F5.rq) F5.rq.forEach(function (q) { var x = Sx(q[0]), y = Sy(q[1]); O.push([x - 6, y - 6, x + 6, y + 6, 1.2]); });   /* the walls themselves (a tag may cross a wall before it crosses a name) */
      var sr5 = stage.getBoundingClientRect(); ['gbPrefT', 'gbSterT', 'gbFinT', 'gbName', 'bjpn', 'bger', 'busa'].forEach(function (id) { var t = TX[id]; if (!t || t.style.opacity === '0') return; var q = t.getBoundingClientRect(); if (q.width) O.push([q.left - sr5.left - 4, q.top - sr5.top - 4, q.right - sr5.left + 4, q.bottom - sr5.top + 4, 4]); });   /* the fence's own names, even while they fade in */
      document.querySelectorAll('.en4-plate.on .it').forEach(function (it) { var q = it.getBoundingClientRect(); if (q.width) O.push([q.left - sr5.left - 8, q.top - sr5.top - 8, q.right - sr5.left + 8, q.bottom - sr5.top + 8, 6]); });   /* and the archive's pieces */ var tb6 = document.getElementById('en6-top'), top6 = tb6 && tb6.getClientRects().length ? tb6.getBoundingClientRect().bottom + 6 : -1e4; gate5(); var GR = W44.gate, wide = g._w || 330, best = null;
      tips.forEach(function (t) { var x = Sx(t[0]), y = Sy(t[1]); [[1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1], [1, 1, 1.7], [-1, 1, 1.7], [1, -1, 1.7], [-1, -1, 1.7], [1, 1, 2.5], [-1, 1, 2.5], [1, -1, 2.5], [-1, -1, 2.5], [1, -1, 3.3], [-1, -1, 3.3], [1, 1, 1.35], [-1, 1, 1.35], [1, 1, 2.1], [-1, 1, 2.1], [1, 1, 2.9], [-1, 1, 2.9], [1, 1, 3.4], [-1, 1, 3.4]].forEach(function (c, i) {
        var tx0 = x + c[0] * 30, ty = y + c[1] * 34 * c[2], r = c[0] > 0 ? [tx0, ty - 17, tx0 + wide, ty + 21] : [tx0 - wide, ty - 17, tx0, ty + 21];
        var PB = C.pbox(); if ((c[0] > 0 && tx0 + wide > PB.ox + PB.wp - 8) || (c[0] < 0 && tx0 - wide < PB.ox + 8)) return;   /* where ev5 would turn the tag round */
        var ov = Math.max(0, GR.l - 10 - r[0]) + Math.max(0, r[2] - GR.r - 10) + Math.max(0, Math.max(GR.t - 70, top6 - sr5.top) - r[1]) + Math.max(0, r[3] - GR.b); if (ov > 8) return; ov += Math.max(0, GR.t - r[1]) * .05;   /* EN-5d: the bare paper above the picture is free ground too */
        var n = hits5(r, O) * 10 + ov + i * .05; if (!best || n < best[0]) best = [n, t, c, r]; }); });
      g._pk = key; g._pv = best; g._rc = best ? best[3] : null; return best; }
    function lead5(g, x, y, ex, ey, PB) { var key = Math.round(x) + ',' + Math.round(y); if (g._lk === key) return g._lx; var O = obst5(g), half = Math.min(150, PB.wp / 2 - 20), best = ex, bn = 1e9;
      for (var i = 0; i <= 12; i++) { var cx5 = ex + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * half / 6, n = 0;
        for (var j = 1; j < 20; j++) { var u = j / 20, px = x + (cx5 - x) * u, py = y + (ey - y) * u; n += hits5([px - 1, py - 1, px + 1, py + 1], O); }
        if (n < bn) { bn = n; best = cx5; } if (!n) break; }
      g._lk = key; g._lx = best; return best; }
    /* the camera's points for the drawn scenes (v2/stage8.js camTarget asks for 'gb:…' and 'cw:…'): picture coordinates, with a margin round each */
    function camPts(kind, arg) { var cx = L.cx, cy = L.cy, ph = !!L.ph, rxA = L.rx[4] * .9, ryA = L.ry[4] * .9, rxB = Math.min(L.rx[4] * 1.42, C.pbox().wp / 2 - 46), ryB = L.ry[4] * 1.42, P = [];
      var near = function (q, r) { P.push([q[0] - r, q[1] - r * .7], [q[0] + r, q[1] + r * .7]); };
      arg.split('+').forEach(function (key) {
        if (kind === 'gb') { if (key === 'lon') { near([cx, cy], 70); return; } var m9 = /^@(\d+)x([\d.]+)$/.exec(key); if (m9) { var t9 = m9[1] * Math.PI / 180; near([cx + rxA * m9[2] * Math.cos(t9), cy + ryA * m9[2] * Math.sin(t9)], 50); return; } var y5 = y13(key); if (y5) { var t5 = y5[2] * Math.PI / 180; near([cx + rxA * y5[3] * Math.cos(t5), cy + ryA * y5[3] * Math.sin(t5)], 46); return; } GB.forEach(function (b) { if (b[0] === key) { var t = b[2] * Math.PI / 180; near([cx + (b[3] ? rxB : rxA) * Math.cos(t), cy + (b[3] ? ryB : ryA) * Math.sin(t)], 46); } }); }
        if (kind === 'cw' && key === 'su') near([cx + (ph ? 0 : L.rx[4] * .86), cy + (ph ? L.ry[4] * 1.5 : 0)], 90); });
      return P.length ? { P: P, k: kind === 'gb' ? 2.8 : 3 } : null; }
    var GB = [['arg', 'Argentina', 158, 0], ['ind', 'India', 22, 0], ['aus', 'Australia', 62, 0], ['can', 'Canada', 232, 0], ['ger', 'Germany', 318, 1], ['usa', 'United States', 196, 1], ['jpn', 'Japan', 272, 1]];
    /* ================= EN-5c, 16 Dec 2026 · Britain's places by the kind of control, the chains and then the fort (1932), the war's claims, 1949.
       Elias, 15 Dec: “you were missing lots of relevant colonial territories. Also distinguish between formal control and informal control”;
       16 Dec, on the stills: “let the chain come first and then have the star fort appear after that”. Prototype: prototypes/en-5/c/draw.js (work repo).
       Y13: [key, name, angle on ring A, distance (1 = ring A), kind (f formal rule · i informal control), how informal control was held, places in a
       cluster, named on a phone]. Names only, no dates. EN-5d (18 Dec): data run T (16 Dec, work repo wip/en-6t) found the formal places in the Statesman's Year-Book
       of 1913 and the informal ones one by one; the key names the book, D.src the rest. ================= */
    var Y13 = [['can', 'Canada', 226, 1, 'f', '', 0, 1], ['car', 'The Caribbean', 194, 1, 'f', '', 4, 0], ['arg', 'Argentina', 162, 1.24, 'i', 'debt', 0, 1],
      ['waf', 'West Africa', 138, 1, 'f', '', 4, 0], ['saf', 'South Africa · Rhodesia', 114, 1, 'f', '', 0, 0], ['eaf', 'East Africa', 96, 1, 'f', '', 3, 0],
      ['aus', 'Australia', 76, 1, 'f', '', 0, 0], ['nz', 'New Zealand', 62, 1.08, 'f', '', 0, 0], ['mal', 'Malaya', 48, 1, 'f', '', 0, 0], ['cey', 'Ceylon', 38, 1.16, 'f', '', 0, 0],
      ['bur', 'Burma', 32, .8, 'f', '', 0, 0], ['ind', 'India', 22, 1, 'f', '', 0, 1], ['hk', 'Hong Kong', 6, 1, 'f', '', 0, 0],
      ['chn', 'China’s treaty ports', 352, 1.3, 'i', 'treaty', 0, 0], ['egy', 'Egypt · Suez', 336, 1.18, 'i', 'gunboat', 0, 1], ['per', 'Persia', 318, 1.32, 'i', 'treaty', 0, 0], ['ott', 'The Ottoman debt', 288, 1.12, 'i', 'debt', 0, 0]];
    var PUL = { arg: 1.06, egy: .72 }, GONE = { chn: 1, per: 1, ott: 1 }, SHOW32 = { can: 1, ind: 1, aus: 1, saf: 1, arg: 1, egy: 1, mal: 1 }, HOW = { debt: 'held by debt', treaty: 'held by treaty', gunboat: 'held by gunboat and debt' };
    var y13 = function (k) { for (var i = 0; i < Y13.length; i++) if (Y13[i][0] === k) return Y13[i]; return null; };
    var ez = function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3); }, win = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
    /* the films of this round: [name, the flag that starts it, length in ms]. A flag that was already up, a step back or reduced motion: the end state at once */
    var ANL = [['fin', 'gbFin', 2200], ['chain', 'gbFence', 2600], ['fort', 'gbSter', 2400], ['fill', 'gbWar', 2600], ['drop', 'gb49', 2200], ['hand', 'cw44', 3600], ['peg', 'ev5peg', 3200]], AN = {}, anRaf = 0, T13 = {}, F5 = {}, W44 = null;
    function anOf(n) { var a = AN[n]; return a ? clamp((performance.now() - a.t0) / a.d, 0, 1) : 1; }
    function anRun() { var now = performance.now(); for (var n in AN) if (now - AN[n].t0 < AN[n].d) return true; return false; }
    function anStart(F, was, jump, b) {
      var bon = b && b.play ? expand(b.on) : null;   /* a beat that names what it plays (the cross-cut's 1945 and 1949) opens on the rest already standing */
      ANL.forEach(function (a) { var on = F.indexOf(a[1]) >= 0; if (!on) { delete AN[a[0]]; return; }
        var up = was.indexOf(a[1]) >= 0 || (bon && bon.indexOf(a[1]) >= 0 && b.play.indexOf(a[1]) < 0);
        if (jump) AN[a[0]] = { t0: -1e9, d: a[2] }; else if (!AN[a[0]]) AN[a[0]] = { t0: up ? -1e9 : performance.now(), d: a[2] }; });
      /* the chains come first, then the fort (Elias, 16 Dec): a fort that comes up while the chains still run waits for them */
      if (AN.fort && AN.chain && AN.fort.t0 > 0 && AN.fort.t0 < AN.chain.t0 + AN.chain.d) AN.fort.t0 = AN.chain.t0 + AN.chain.d;
      if (AN.fort && !jump && AN.fort.t0 > 0 && performance.now() - AN.fort.t0 < AN.fort.d && AN.fort.sh !== AN.fort.t0) { AN.fort.sh = AN.fort.t0; clearTimeout(anStart.sh); anStart.sh = setTimeout(function () { stage.classList.add('en5-shk'); setTimeout(function () { stage.classList.remove('en5-shk'); }, 320); }, AN.fort.t0 - performance.now() + AN.fort.d * .4); }
      if (anRun() && !anRaf) { var tick = function () { anRaf = 0; if (!S0.on) return; if (draw.g) draw(draw.g); if (anRun()) anRaf = requestAnimationFrame(tick); else if (draw.g) draw(draw.g); }; anRaf = requestAnimationFrame(tick); }
    }
    /* a quadratic from a to b bent by k (a share of its length), cut at u (0 to 1) */
    function qd(a, b, k, u) { var dx = b[0] - a[0], dy = b[1] - a[1], c = [(a[0] + b[0]) / 2 - dy * k, (a[1] + b[1]) / 2 + dx * k]; u = u == null ? 1 : u;
      if (u < 1) { var c1 = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u], m = [c[0] + (b[0] - c[0]) * u, c[1] + (b[1] - c[1]) * u], e = [c1[0] + (m[0] - c1[0]) * u, c1[1] + (m[1] - c1[1]) * u]; c = c1; b = e; }
      return 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); }
    /* EN-5d · what travels along a line while its words are told (thread 5, amended 24 Nov: only flow lines move at rest, in the direction money and goods
       travel): coins for money, crates for goods. One clock, the browser's own (SMIL), so a redraw never makes them jump; they stand still under reduced
       motion, Pause motion and a hidden tab. L5: [from, to, bend, kind c|g, how many, seconds a trip] */
    var BD = { k: null, t: 0 };
    function qat(a, b, k, u) { var dx = b[0] - a[0], dy = b[1] - a[1], c = [(a[0] + b[0]) / 2 - dy * k, (a[1] + b[1]) / 2 + dx * k], v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; }
    function bdHold() { var sv = P.bd && P.bd.ownerSVGElement; if (!sv || !sv.pauseAnimations) return; var h = !!X.orrPaused || document.hidden; if (h && !sv.animationsPaused()) sv.pauseAnimations(); else if (!h && sv.animationsPaused()) sv.unpauseAnimations(); }
    function beads(L5) {
      var still = reduce(), z = Vw.k || 1, key = L5.length ? (still ? 's' : 'm') + z.toFixed(1) + L5.map(function (l) { return qd(l[0], l[1], l[2]) + l[3] + l[4]; }).join('|') : ''; if (BD.k === key) return; BD.k = key; P.bd.innerHTML = '';
      clearInterval(BD.t); BD.t = 0; if (!key) return; var r = (L.ph || T.compact ? 3 : 4.2) / z;
      L5.forEach(function (l) { for (var i = 0; i < l[4]; i++) { var g = el('g', { class: 'en-bead en-b' + l[3] }), u = (i + .5) / l[4];
        if (l[3] === 'c') g.append(el('circle', { r: r, 'stroke-width': .9 / z }), el('circle', { r: r * .5, class: 'en-in2', fill: 'none', 'stroke-width': .8 / z })); else g.append(el('rect', { x: -r, y: -r * .8, width: r * 2, height: r * 1.6, 'stroke-width': .9 / z }), el('path', { d: 'M0 ' + (-r * .8) + 'V' + r * .8, 'stroke-width': .8 / z }));
        if (still) { var q = qat(l[0], l[1], l[2], u); g.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ')'); }
        else { var am = el('animateMotion', { dur: l[5] + 's', begin: (-l[5] * i / l[4]).toFixed(2) + 's', repeatCount: 'indefinite', path: qd(l[0], l[1], l[2]), calcMode: 'linear' }); g.appendChild(am); }
        P.bd.appendChild(g); } });
      if (!still) { bdHold(); BD.t = setInterval(bdHold, 500); } }
    var sa = function (n, a) { for (var k in a) { var v = typeof a[k] === 'number' ? a[k].toFixed(2) : a[k]; if (n.getAttribute(k) !== v) n.setAttribute(k, v); } };
    var op = function (n, o) { o = String(Math.round(o * 100) / 100); if (n.style.opacity !== o) n.style.opacity = o; };
    function make5() {
      /* the places and their tethers (the picture's own layer: they move with the camera) */
      P.t13 = mk('t13', 'g', 'gb t13');
      Y13.forEach(function (d) { var g = el('g', { class: 'en-t13p ' + (d[4] === 'f' ? 'en-frm' : 'en-inf') }), o = { g: g, cl: [] };
        ['gl', 'tl', 'mn', 'c1', 'c2', 'c3'].forEach(function (n) { o[n] = el('path', { class: 'en-' + n, fill: 'none' }); g.appendChild(o[n]); });
        o.gc = el('circle', { class: 'en-gc' }); g.appendChild(o.gc);
        for (var j = 0; j < d[6]; j++) { var c = el('circle', { class: 'en-cl' }); g.appendChild(c); o.cl.push(c); }
        if (d[4] === 'f') { o.s1 = el('circle', { class: 'en-seal' }); o.s2 = el('circle', { class: 'en-seal2', fill: 'none' }); g.append(o.s1, o.s2); }
        else { o.dot = el('circle', { class: 'en-dot' }); o.hw = el('path', { class: 'en-how' }); g.append(o.dot, o.hw); }
        P.t13.appendChild(g); T13[d[0]] = o;
        tx('y13' + d[0], 'gb nm t13', d[1].toUpperCase()); if (d[5]) tx('y13h' + d[0], 'gb t13h', HOW[d[5]]); });
      P.bd = mk('bd', 'g', 'gb beads');
      /* the fort (1932, on “the sterling area”), the dust of its landing, the lock at London (on “fenced it in”), the rivals' lines broken on its walls */
      P.fort = mk('fort', 'g', 'gb fort'); ['fsh', 'fsd', 'fw', 'fp', 'fm', 'fcr'].forEach(function (n) { F5[n] = el('path', { class: 'en-' + n, fill: 'none' }); P.fort.appendChild(F5[n]); });
      F5.rv = el('g', { class: 'en-rivets' }); P.fort.appendChild(F5.rv); for (var r = 0; r < 64; r++) F5.rv.appendChild(el('circle', { r: 1.6 }));
      P.dust = mk('dust', 'g', 'gb dust'); for (var q = 0; q < 27; q++) P.dust.appendChild(el('circle', { r: 1 }));
      P.lock = mk('lock', 'g', 'gb lock'); P.lock.append(el('path', { class: 'en-shk', fill: 'none' }), el('rect', { class: 'en-lkb', rx: 2 }), el('circle', { class: 'en-lkh' }));
      P.rvb = mk('rvb', 'g', 'gb rvb'); ['usa', 'ger', 'jpn'].forEach(function (k) { var g = el('g', { 'data-k': k }); g.append(el('path', { class: 'en-rl', fill: 'none' }), el('path', { class: 'en-rx', fill: 'none' })); P.rvb.appendChild(g); });
      /* the war's claims on London (C1) and 1949 (C2): one vessel for each holder, drawn equal (their sizes were not collected) */
      P.ves = mk('ves', 'g', 'gb ves'); F5.ves = [];
      [['INDIA'], ['EGYPT'], ['COLONIES'], ['OTHERS']].forEach(function (v, i) { var g = el('g'), o = { g: g, b: el('rect', { class: 'en-vb' }), f: el('rect', { class: 'en-vf' }), l: el('path', { class: 'en-vl', fill: 'none' }) }; g.append(o.f, o.b, o.l); P.ves.appendChild(g); F5.ves.push(o); tx('ves' + i, 'gb vest', v[0]); });
      tx('vesT', 'gb vesh', 'OWED BY LONDON TO THE STERLING AREA'); tx('vesN', 'gb vesn', 'not drawn to scale: the balances were not collected'); tx('ves49', 'gb ves49', 'measured in dollars: about −30% overnight');
      tx('y32n', 'gb t13n', '* Egypt: the declaration of 28 February 1922. Argentina: the treaty of 1 May 1933.');
      /* the key, on the picture (screen layer) */
      F5.key = el('g', { class: 'orr-ent en5-key', 'aria-hidden': 'true' }); gT.appendChild(F5.key);
      ['ks', 'kl1', 'kd', 'kl2'].forEach(function (n) { F5[n] = el(n === 'ks' || n === 'kd' ? 'circle' : 'path', { class: 'en5-' + n, fill: n.charAt(1) === 'l' ? 'none' : null }); F5.key.appendChild(F5[n]); });
      ['kt1', 'kt2', 'kt3'].forEach(function (n) { F5[n] = el('text', { class: 'en5-' + n, 'text-anchor': 'start' }); F5.key.appendChild(F5[n]); });
      [P.t13, P.bd, P.fort, P.dust, P.lock, P.rvb, P.ves].forEach(function (n) { n.classList.add('en-x'); n.style.opacity = '0'; }); F5.key.style.opacity = '0';
      ['y32n', 'vesT', 'vesN', 'ves49', 'ves0', 'ves1', 'ves2', 'ves3'].concat(Y13.map(function (d) { return 'y13' + d[0]; })).forEach(function (k) { TX[k].style.opacity = '0'; });
      Y13.forEach(function (d) { if (TX['y13h' + d[0]]) TX['y13h' + d[0]].style.opacity = '0'; });
      make44();
    }
    /* how informal control was held, drawn beside the place: a ring (debt), a paper (treaty), a gunboat */
    function howD(q, how, s) { var x = q[0], y = q[1];
      if (how === 'debt') return 'M' + (x - s * 1.6) + ' ' + y + 'a' + s * 1.6 + ' ' + s * 1.6 + ' 0 1 0 ' + s * 3.2 + ' 0a' + s * 1.6 + ' ' + s * 1.6 + ' 0 1 0 ' + (-s * 3.2) + ' 0';
      if (how === 'treaty') return 'M' + (x + s * 1.2) + ' ' + (y - s * 1.1) + 'h' + s * 1.5 + 'v' + s * 1.9 + 'h' + (-s * 1.5) + 'zM' + (x + s * 1.45) + ' ' + (y - s * .5) + 'h' + s + 'M' + (x + s * 1.45) + ' ' + y + 'h' + s + 'M' + (x + s * 1.45) + ' ' + (y + s * .45) + 'h' + s * .7;
      if (how === 'gunboat') { var gx = x + s * 1.3, gy = y - s * .2; return 'M' + gx + ' ' + gy + 'h' + s * 2.6 + 'l' + (-s * .5) + ' ' + s * .8 + 'h' + (-s * 1.7) + 'zM' + (gx + s * 1.1) + ' ' + gy + 'v' + (-s * 1.4) + 'M' + (gx + s * .6) + ' ' + (gy - s * .5) + 'h' + s; }
      return ''; }
    /* the British order's places, chains, fort, vessels; returns the four places the older flows and the loop run to */
    function draw13(cx, cy, rxA, ryA, rxB, ryB, ph) {
      var k = Vw.k || 1, ring = has('gbRing'), fence = has('gbFence'), ster = has('gbSter'), war = has('gbWar'), y49 = has('gb49');
      var fin = has('gbFin') && !ster ? ez(anOf('fin')) * (fence ? 1 - ez(win(anOf('chain'), 0, .3)) : 1) : 0, mch = machOn(), MB = []; var cP = fence ? anOf('chain') : 0, fP = ster ? anOf('fort') : 0, dP = y49 ? anOf('drop') : 0;
      var u = fence ? ez(win(cP, .34, .62)) : 0, link = fence ? ez(win(cP, .08, .36)) : 0, slackE = y49 ? ez(dP) : 0;
      var pt = function (a, f) { var t = a * Math.PI / 180; return [cx + rxA * f * Math.cos(t), cy + ryA * f * Math.sin(t)]; };
      var s0 = (ph ? 3.4 : 4.6) / k, lw = function (w) { return (w / k).toFixed(2); }, Q = {}, ser = Sx(cx), sey = Sy(cy), cut0 = 17 / k;
      /* the whip as the tether goes taut: a damped swing of its bend */
      var swing = fence && u > 0 && u < 1 ? Math.cos(u * 9) * Math.exp(-u * 2.6) : 0;
      Y13.forEach(function (d) { var key = d[0], o = T13[key], kind = d[4], f1 = PUL[key] || (.58 + (d[3] - 1) * .25), f = d[3] + (f1 - d[3]) * u, q = pt(d[2], f), q0 = pt(d[2], d[3]);
        var how = fence && key === 'egy' ? 'treaty' : d[5], gone = GONE[key] ? u : 0, inf = kind === 'i';
        Q[key] = q; op(o.g, ring ? 1 - gone : 0); if (!ring) return;
        var dx = q[0] - cx, dy = q[1] - cy, dl = Math.hypot(dx, dy) || 1, a0 = [cx + dx / dl * cut0, cy + dy / dl * cut0];
        var bend = (inf ? -1 : 1) * (fence ? (u < 1 ? .2 * (1 - u) * (swing || 1) : 0) : (inf ? .1 : .07)) + (y49 ? (inf ? -1 : 1) * .16 * slackE : 0);
        sa(o.tl, { d: qd(a0, q, bend), 'stroke-width': lw(fence ? (ph ? 2 : 2.6) : (ph ? 1.3 : 1.8)) }); op(o.tl, fence ? 1 - link * .85 : 1 - .62 * fin);
        /* EN-5d (the zoom audit's “money tethers thicken, goods thin”): on “finance” the ties turn to money: the old line thins, a gold one runs out from London over it and thickens */
        op(o.mn, fin); if (fin) { sa(o.tl, { 'stroke-width': lw((ph ? 1.3 : 1.8) * (1 - .5 * fin)) }); sa(o.mn, { d: qd(a0, q, bend, Math.max(.001, Math.min(1, fin * 1.15))), 'stroke-width': lw((ph ? 2.4 : 3.6) * fin + .4) }); }
        if (fin > .5 && !fence && /^(can|arg|ind|aus|saf|egy|waf)$/.test(key)) MB.push([a0, q, bend, 'c', 2, 3.4]);
        if (mch) op(o.g, key === 'arg' ? 1 : .2); if (mch && key === 'arg') op(o.tl, 0);
        if (fence) { var dc = qd(a0, q, bend, Math.max(.001, link)); sa(o.c1, { d: dc, 'stroke-width': lw(ph ? 3 : 4.2) }); sa(o.c2, { d: dc, 'stroke-width': lw(ph ? 1 : 1.5) }); sa(o.c3, { d: dc, 'stroke-width': lw(ph ? 1.2 : 1.6) });
          [o.c1, o.c2].forEach(function (c) { sa(c, { 'stroke-dasharray': (6 / k).toFixed(2) + ' ' + (4 / k).toFixed(2) }); }); sa(o.c3, { 'stroke-dasharray': (4 / k).toFixed(2) + ' ' + (6 / k).toFixed(2), 'stroke-dashoffset': (-5 / k).toFixed(2) }); }
        [o.c1, o.c2, o.c3].forEach(function (c) { op(c, fence ? 1 : 0); });
        /* where the place stood before it was pulled in */
        sa(o.gc, { cx: q0[0], cy: q0[1], r: s0 * .9 }); sa(o.gl, { d: 'M' + q0[0].toFixed(1) + ' ' + q0[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1), 'stroke-width': lw(.8) }); op(o.gc, fence && !GONE[key] ? u * .5 : 0); op(o.gl, fence && !GONE[key] ? u * .6 : 0);
        var nx = -dy / dl, ny = dx / dl; o.cl.forEach(function (c, j) { var ja = (j - (o.cl.length - 1) / 2) * (ph ? 6 : 9) / k; sa(c, { cx: q[0] + nx * ja, cy: q[1] + ny * ja * .55, r: (ph ? 2.4 : 3.2) / k }); });
        if (o.s1) { sa(o.s1, { cx: q[0], cy: q[1], r: s0 * 1.15, 'stroke-width': lw(.8) }); sa(o.s2, { cx: q[0], cy: q[1], r: s0 * .55, 'stroke-width': lw(.8) }); }
        else { sa(o.dot, { cx: q[0], cy: q[1], r: s0 * .9 }); sa(o.hw, { d: howD(q, how, s0), 'stroke-width': lw(how === 'debt' ? 1.8 : 1.1) }); o.hw.classList.toggle('en-fillh', how === 'gunboat'); }
        /* the name: outward from London; on a phone four are named (India, Canada, Argentina, Egypt) */
        var nm = TX['y13' + key], hd = TX['y13h' + key], named = ph ? !!d[7] : (!fence || SHOW32[key]), sx = Sx(q[0]), sy = Sy(q[1]), ddx = sx - ser, ddy = sy - sey, dd = Math.hypot(ddx, ddy) || 1;
        var off = (ph ? 9 : 12) + (inf && how ? 10 : 0), an = key === 'ott' ? 'end' : key === 'aus' && !ph ? 'middle' : ddx > 14 ? 'start' : ddx < -14 ? 'end' : 'middle', lx = key === 'ott' ? sx - off : sx + ddx / dd * off, ly = key === 'ott' ? sy + 4 : sy + ddy / dd * off + 4; if (key === 'aus' && !ph) { lx = sx; ly = sy + 22; }   /* EN-6: under its dot, clear of New Zealand's */
        var txt = d[1].toUpperCase() + (d[6] && !ph ? ' (' + d[6] + ')' : ''); if (nm.textContent !== txt) nm.textContent = txt;
        /* EN-5d: a name the picture's edge would cut comes back inside it, and steps off its own dot (Argentina and Egypt on a phone, China's treaty ports at 1366) */
        var wk = X.root.dataset.era + (S0.cmp || ''); if (nm._wk !== wk + txt) { nm._wk = wk + txt; try { nm._w = nm.getComputedTextLength(); } catch (e) { nm._w = 0; } }
        var eR = stage.clientWidth - 14, cutR = false, nw = Math.max(nm._w || 0, txt.length * (ph ? 7.9 : 9.5));   /* the era's face may still be loading when it is measured */ if (nw && an === 'end' && lx - nw < 8) { lx = 8 + nw; ly += 19; } else if (nw && an === 'start' && lx + nw > eR) { lx = eR - nw; ly += ph ? -11 : 13; cutR = true; }
        if (nm.getAttribute('text-anchor') !== an) nm.setAttribute('text-anchor', an); if ((L.ph || T.compact) && Vw.k < 1.01) { var e6 = Math.max(10, C.pbox().ox + 8), w6 = nm._w || 0; if (an === 'end' && lx - w6 < e6) lx = e6 + w6; else if (an === 'middle' && lx - w6 / 2 < e6) lx = e6 + w6 / 2; }   /* EN-6: “RGENTINA” on a phone */ atS('y13' + key, lx, ly); op(nm, named ? (mch && key !== 'arg' ? 0 : 1 - gone) : 0);
        if (hd) { var ah = cutR ? 'end' : an; if (hd.getAttribute('text-anchor') !== ah) hd.setAttribute('text-anchor', ah); atS('y13h' + key, cutR ? eR : lx, ly + 12.5); op(hd, !ph && !fence && !mch ? 1 : 0); } });
      /* the lock at London: it drops on as the chains go taut */
      var lk = fence ? ez(win(cP, .6, .72)) : 0, ls = (ph ? 7 : 10) / k, lx0 = cx + (ph ? 15 : 22) / k, ly0 = cy - (ph ? 24 : 32) / k - (1 - lk) * 40 / k;
      sa(P.lock.children[0], { d: 'M' + (lx0 - ls * .55) + ' ' + ly0 + 'v' + (-ls * .55) + 'a' + ls * .55 + ' ' + ls * .55 + ' 0 0 1 ' + ls * 1.1 + ' 0v' + ls * .55, 'stroke-width': lw(ph ? 1.8 : 2.4) });
      sa(P.lock.children[1], { x: lx0 - ls * .8, y: ly0, width: ls * 1.6, height: ls * 1.25 }); sa(P.lock.children[2], { cx: lx0, cy: ly0 + ls * .55, r: ls * .17 }); P.lock.style.setProperty('--lk', lk.toFixed(2));
      /* the fort: a star of nine bastions round the circle; it drops on, raises dust, shakes the picture, its rivets come in */
      var fall = ster ? ez(win(fP, .12, .4)) : 0, fx = rxA * .8, fy = ryA * .8, N = 9, d = '', tips = [];
      var fp = function (a, r) { var t = a * Math.PI / 180; return [cx + fx * r * Math.cos(t), cy + fy * r * Math.sin(t)]; };
      for (var i = 0; i < N; i++) { var a = -90 + i * 40, s = 40, p1 = fp(a + s * .33, 1), h1 = fp(a + s * .38, 1.06), tip = fp(a + s * .5, 1.27), h2 = fp(a + s * .62, 1.06), p2 = fp(a + s * .67, 1);
        d += (i ? 'L' : 'M') + [p1, h1, tip, h2, p2].map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); tips.push(tip); }
      d += 'Z'; var sc = 1 + (1 - fall) * .45;
      sa(P.fort, { transform: 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') scale(' + sc.toFixed(3) + ') translate(' + (-cx).toFixed(1) + ' ' + (-cy).toFixed(1) + ')' });
      P.fort.style.setProperty('--fa', String(ster ? Math.min(1, win(fP, .12, .2) * 1.2) : 0));
      sa(F5.fsh, { d: fall < 1 ? d : '', transform: 'translate(' + ((1 - fall) * 18).toFixed(1) + ' ' + ((1 - fall) * 26).toFixed(1) + ')' });
      sa(F5.fsd, { d: d, transform: 'translate(' + (2 / k).toFixed(2) + ' ' + (4 / k).toFixed(2) + ')', 'stroke-width': (ph ? 10 : 16) }); sa(F5.fw, { d: d, 'stroke-width': ph ? 7 : 11 }); sa(F5.fp, { d: d, transform: 'translate(0 -1.5)', 'stroke-width': ph ? 2.2 : 3.2 });
      var dm = ''; for (var am = 0; am <= 360; am += 6) { var tm = am * Math.PI / 180; dm += (am ? 'L' : 'M') + (cx + fx * 1.42 * Math.cos(tm)).toFixed(1) + ' ' + (cy + fy * 1.38 * Math.sin(tm)).toFixed(1); }
      sa(F5.fm, { d: dm, 'stroke-width': lw(1) }); op(F5.fm, fall);
      /* the rivets along the walls, as the dust settles */
      var key5 = d.length + '|' + cx.toFixed(0) + cy.toFixed(0) + fx.toFixed(0), rp = ster ? win(fP, .44, .6) : 0, nR = ph ? 36 : 64;
      if (F5.rk !== key5) { F5.rk = key5; F5.fw.setAttribute('d', d); var TL = 0; try { TL = F5.fw.getTotalLength(); } catch (e) { TL = 0; } F5.rq = []; for (var ri = 0; ri < 64; ri++) { var pq = TL ? F5.fw.getPointAtLength((ri + .5) / nR * TL) : { x: cx, y: cy }; F5.rq.push([pq.x, pq.y]); } }
      [].forEach.call(F5.rv.children, function (c, ri) { var on = ri < nR && (ri + .5) / nR <= rp * 1.02; if (ri < nR) sa(c, { cx: F5.rq[ri][0], cy: F5.rq[ri][1], r: ph ? 1.1 : 1.6 }); op(c, on ? 1 : 0); });
      /* 1949: the walls crack */
      var cr = ''; if (y49) [0, 3, 6].forEach(function (j) { var t = tips[j], m = [t[0] + (cx - t[0]) * .25, t[1] + (cy - t[1]) * .25], nn = [-(cy - t[1]) * .06, (cx - t[0]) * .06]; cr += 'M' + t[0].toFixed(1) + ' ' + t[1].toFixed(1) + 'L' + (m[0] + nn[0]).toFixed(1) + ' ' + (m[1] + nn[1]).toFixed(1) + 'L' + (m[0] - nn[0] * .5 + (cx - t[0]) * .08).toFixed(1) + ' ' + (m[1] - nn[1] * .5 + (cy - t[1]) * .08).toFixed(1); });
      sa(F5.fcr, { d: cr, 'stroke-width': ph ? 2 : 3 }); op(F5.fcr, y49 ? ez(win(dP, 0, .3)) : 0);
      /* the dust of the landing */
      var du = ster ? win(fP, .4, .62) : 1; [].forEach.call(P.dust.children, function (c, j) { var t = tips[Math.floor(j / 3)], jj = j % 3, a2 = Math.floor(j / 3) * 40 + jj * 120;
        sa(c, { cx: t[0] + Math.cos(a2) * du * 14, cy: t[1] + Math.sin(a2) * du * 6 + 4, r: ((ph ? 6 : 10) + du * (ph ? 16 : 28) * (1 + jj * .3)) }); op(c, du > 0 && du < 1 ? .22 * (1 - du) : 0); });
      /* the rivals' lines, broken on the walls */
      var rv = ster ? ez(win(fP, .6, .86)) : 0;
      [].forEach.call(P.rvb.children, function (g) { var b = GB.filter(function (x) { return x[0] === g.getAttribute('data-k'); })[0], t = b[2] * Math.PI / 180, q = [cx + rxB * Math.cos(t), cy + ryB * Math.sin(t)];
        var ddx = q[0] - cx, ddy = q[1] - cy, aw = Math.atan2(ddy / (fy * 1.38), ddx / (fx * 1.42)), w = [cx + fx * 1.42 * Math.cos(aw), cy + fy * 1.38 * Math.sin(aw)], e = [q[0] + (w[0] - q[0]) * rv, q[1] + (w[1] - q[1]) * rv], rr = (b[0] === 'usa' ? 15 : b[0] === 'ger' ? 12 : 9) + 4;
        var dl2 = Math.hypot(w[0] - q[0], w[1] - q[1]) || 1, ux = (w[0] - q[0]) / dl2, uy = (w[1] - q[1]) / dl2, sz = (ph ? 5 : 8) / k, px = -uy, py = ux;
        sa(g.children[0], { d: 'M' + (q[0] + ux * rr).toFixed(1) + ' ' + (q[1] + uy * rr).toFixed(1) + 'L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1), 'stroke-width': lw(1.3), 'stroke-dasharray': (4 / k).toFixed(2) + ' ' + (3 / k).toFixed(2) });
        sa(g.children[1], { d: 'M' + (w[0] + px * sz).toFixed(1) + ' ' + (w[1] + py * sz).toFixed(1) + 'l' + (-ux * 3 / k).toFixed(2) + ' ' + (-uy * 3 / k).toFixed(2) + 'l' + (-px * sz).toFixed(1) + ' ' + (-py * sz).toFixed(1) + 'l' + (ux * 3 / k).toFixed(2) + ' ' + (uy * 3 / k).toFixed(2) + 'l' + (-px * sz).toFixed(1) + ' ' + (-py * sz).toFixed(1), 'stroke-width': lw(2) });
        op(g.children[0], rv > 0 ? 1 : 0); op(g.children[1], rv >= .98 ? 1 : 0); });
      /* the vessels: London's debts to the sterling area fill through the war (no figure: the balances were not collected); in 1949 they drop by
         the devaluation, measured in dollars ($4.03 to $2.80, 18 September 1949: run U, row 90), the old level dashed */
      /* drawn as a ledger of four tanks in the screen's own units: beside the fort on a wide screen, under the picture on a phone */
      gate5(); var G6 = W44.gate, fill = war ? ez(anOf('fill')) : 0, drop = y49 ? ez(win(dP, .2, .7)) : 0, fTv = T.compact || ph, cap6 = fTv && has('ev5dev'), tw = fTv ? 96 : 110, th = cap6 ? 7 : fTv ? 9 : 11, tg = cap6 ? 13 : fTv ? 17 : 21, lab = fTv ? 84 : 78;
      var vx = fTv ? C.pbox().ox + 12 + lab : G6.r - 300 + lab, vy0 = cap6 ? G6.b - 4 * tg + 4 : fTv ? G6.b - 4 * tg - 30 : G6.b - 4 * tg - 40, ix = function (x) { return (x - Sx(0)) / ((Sx(1) - Sx(0)) || 1); }, iy = function (y) { return (y - Sy(0)) / ((Sy(1) - Sy(0)) || 1); };
      F5.ves.forEach(function (o, i) { var y = vy0 + i * tg, lv = tw * .86 * fill, l2 = lv * (1 - .305 * drop), X0 = ix(vx), Y0 = iy(y), W = tw / k, H = th / k;
        sa(o.b, { x: X0, y: Y0, width: W, height: H, rx: 2 / k, 'stroke-width': lw(1.3) }); sa(o.f, { x: X0, y: Y0, width: l2 / k, height: H });
        sa(o.l, { d: 'M' + (X0 + lv / k).toFixed(1) + ' ' + (Y0 - 3 / k).toFixed(1) + 'v' + (H + 6 / k).toFixed(1), 'stroke-width': lw(1.4), 'stroke-dasharray': (2 / k).toFixed(2) + ' ' + (2 / k).toFixed(2) }); op(o.l, drop > .05 ? 1 : 0);
        TX['ves' + i].setAttribute('text-anchor', 'end'); atS('ves' + i, vx - 8, y + th - 1); });
      [['vesT', -14], ['vesN', 4 * tg + 8], ['ves49', 4 * tg + 24]].forEach(function (v) { TX[v[0]].setAttribute('text-anchor', 'start'); atS(v[0], vx - lab, vy0 + v[1]); if (cap6) op(TX[v[0]], 0); });
      /* the key, on the picture */
      gate5(); var PB = C.pbox(), fT = T.compact || ph, G5 = W44.gate, kx = fT ? PB.ox + 12 : S0.cmp ? 24 : G5.r - 330, ky = fT ? G5.b - 104 : G5.b - (S0.cmp ? 66 : 50);   /* while the orders are compared it stands at the lower left, clear of the names (on a phone the panel carries it) */
      F5.key.setAttribute('transform', 'translate(' + kx.toFixed(1) + ' ' + ky.toFixed(1) + ')');
      sa(F5.ks, { cx: 6, cy: -2, r: 5 }); sa(F5.kl1, { d: 'M14 -2H40' }); sa(F5.kd, { cx: 6, cy: 16, r: 4 }); sa(F5.kl2, { d: 'M14 16H40' });
      var kt = [[F5.kt1, 48, 2, fT ? 'RULED FROM LONDON' : 'FORMAL · ruled from London (the seal)'], [F5.kt2, 48, 20, fT ? 'HELD BY DEBT, TREATY, GUNBOAT' : 'INFORMAL · held by debt, treaty or gunboat'], [F5.kt3, 0, 38, fence ? '' : fT ? '* after the Statesman’s Year-Book, 1913' : '* formal rule after the Statesman’s Year-Book, 1913']];
      kt.forEach(function (t) { sa(t[0], { x: t[1], y: t[2] }); if (t[0].textContent !== t[3]) t[0].textContent = t[3]; });
      var cap5 = fT && ['ev5lend', 'ev5ott', 'ev5gold', 'ev5dev'].some(has), busyL = has('gbSteel') || has('count') || has('pil') || has('ghost') || has('arr') || cap5;   /* a phone's caption band (ev5) is where the key would stand */ op(F5.key, ring && !(fT && (busyL || S0.cmp)) && !war ? 1 : 0);
      atS('y32n', G5.r - 4, G5.b - 12); TX.y32n.setAttribute('text-anchor', 'end'); if (fT) op(TX.y32n, 0);
      Q._mb = MB; Q._tips = tips; F5.clear = Sx(cx + fx * 1.27) + 14; return Q; }
    /* ================= EN-5c · 1944 (Elias, 16 Dec: “it still looks messy like this … grainy coloured movies already existed around that period so
       perhaps you could make it look a bit more modern while retaining the characteristics of the period”). One claim a page: p0 the handover
       (Britain's tethers come loose from a faded London and re-tie at Washington; the IMF and the World Bank enter), p2 the peg (gold piles at
       Washington, every currency tied to the dollar, the debtors' tethers strain). The site's own tags (“1944 · Bretton Woods”, “$35 = one ounce of
       gold”) are merged into these labels. Drawn in the stage's own coordinates on a layer the era's filter does not touch, so its colours are the
       film's (v2/en4.css, #isx-root[data-film]). Prototype and stills: prototypes/en-5/c/draw44.js (work repo). ================= */
    function make44() { var sv = el('svg', { class: 'orr-en5w', 'aria-hidden': 'true', focusable: 'false' }); stage.appendChild(sv); W44 = { sv: sv, s: '' };
      var sd = document.createElement('div'); sd.className = 'en5-strip'; sd.setAttribute('aria-hidden', 'true'); sd.innerHTML = '<i class="gate"></i><b class="edge">NEWSREEL · 1944</b>'; stage.insertBefore(sd, stage.firstChild); W44.strip = sd; if (window.ResizeObserver) new ResizeObserver(function () { if (!W44.R || Math.abs(stage.clientWidth - W44.R[0]) + Math.abs(stage.clientHeight - W44.R[1]) > 2) { W44.rk0 = W44.rk = ''; gate5(); } }).observe(stage); }   /* EN-6: the stage can still be growing to its full size when the reel is measured (a laptop kept a 60 px band of bare paper beside the filmstrip) */
    var xe = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    /* the film's gate (B: the picture's part of the stage, clear of the left column and the box), measured once a beat and a size; the key of Britain's places stands above its foot */
    function gate5() { if (!W44) return; var k0 = innerWidth + 'x' + innerHeight + '|' + S0.k + (X.root.dataset.film === 'c' ? 'c' : ''), now = performance.now(); if (W44.rk0 === k0 && now - (W44.rt || 0) < 400) return; W44.rk0 = k0; W44.rt = now;   /* EN-5c-pick6 (part B): it was measured on every frame of every animation (a forced layout each time, 540 ms in 3 s at CPU 4×); now when the beat or the size changes, and at most every 0.4 s for the box's move */
      var nb = document.getElementById('isx-nrb'), nr = nb && nb.getBoundingClientRect(), nbT = nr && nr.height ? Math.round(nr.top / 4) : -1, rk = k0 + '|' + nbT + '|' + stage.clientWidth + 'x' + stage.clientHeight; if (W44.rk === rk) return; W44.rk = rk;   /* EN-5c-pick: and again when the box has moved (from a card scene) */
      var R = stage.getBoundingClientRect(), bT = nb && nb.getBoundingClientRect().height ? nb.getBoundingClientRect().top - R.top : R.height - 260, ph0 = !!(L.ph || T.compact);
      W44.R = [R.width, R.height]; W44.gate = ph0 ? { l: 24, t: 58, r: R.width - 24, b: bT - 12 } : { l: HP[0] + PW + 22, t: 62, r: R.width - 34, b: Math.min(bT - 16, R.height - 40) };
      /* EN-6: on a laptop the reel fills the stage from edge to edge, the clock and the card stand on its frame (the strip began right of them and left a band of bare paper, with the buttons across its sprockets) */
      var G = ph0 ? W44.gate : { l: 27, t: 56, r: R.width - 27, b: W44.gate.b }; stage.style.setProperty('--en5-gate', 'inset(' + G.t + 'px ' + (R.width - G.r) + 'px ' + (R.height - G.b) + 'px ' + G.l + 'px round 16px)');
      var pad = ph0 ? 17 : 26, reel = X.root.dataset.film === 'c', sT = reel ? -14 : G.t - 10, sH = reel ? R.height + 28 : G.b - G.t + 20;   /* C: the strip runs off the stage at both ends, the frames before and after showing past the frame lines */
      Object.assign(W44.strip.style, { left: G.l - pad + 'px', top: sT + 'px', width: G.r - G.l + pad * 2 + 'px', height: sH + 'px' }); W44.strip.style.setProperty('--pad', pad + 'px');
      W44.strip.style.setProperty('--gt', G.t - sT + 'px'); W44.strip.style.setProperty('--gb', sT + sH - G.b + 'px'); }
    /* ================= EN-6 (19 Dec 2026) · America's order in the comparison. It showed the telling's bodies without their ring, their ties or a key: seven dots adrift on blue, beside
       Britain's seventeen named ties. Now the same grammar as Britain's plate: a centre, a ring of places, a solid tie for a treaty and a dashed one for money, a key with its dates.
       Nothing new is claimed: NATO's twelve founders and the Pact's eight members are the lists of v2/en5-maps.js (NATO49, WP55); the pegs are those of 1944's picture (sterling, franc, guilder,
       Canadian dollar, rupee, peso) and of the line on 1949 (4.20 marks and 360 yen to the dollar); China and Vietnam stood in this picture before. Drawn, not measured.
       [name, angle on the ring, kind: n NATO's founders · p tied by its peg · w the Warsaw Pact · s a socialist state outside it, named on a phone] ================= */
    var CW1 = [['Canada', 196, 'n', 1], ['Iceland', 222, 'n'], ['Norway', 245, 'n'], ['Denmark', 267, 'n'], ['Britain', 290, 'n', 1], ['Netherlands', 313, 'n'], ['Belgium', 336, 'n'], ['Luxembourg', 358, 'n'], ['France', 20, 'n', 1], ['Italy', 44, 'n'], ['Portugal', 70, 'n'],
        ['West Germany', 96, 'p'], ['Japan', 122, 'p', 1], ['India', 148, 'p'], ['Mexico', 172, 'p']],
      CW2 = [['East Germany', 214, 'w'], ['Poland', 254, 'w', 1], ['Czechoslovakia', 296, 'w'], ['Hungary', 334, 'w'], ['Romania', 8, 'w'], ['Bulgaria', 40, 'w'], ['Albania', 74, 'w'], ['China', 112, 's', 1], ['Vietnam', 148, 's']];
    function drawCmp(E, T5, G2, ph, fs) {
      var PB = C.pbox(), x0 = ph ? 8 : HP[0], x1 = W44.R[0] - (ph ? 8 : 30), w = x1 - x0, cy = ph ? PB.oy + PB.hl * .47 : Math.max(Sy(L.cy), G2.t + 40), hh = ph ? PB.hl * .3 : Math.min(G2.b - cy - 40, cy - G2.t - 30), sh = !ph && window.innerHeight < 780; if (sh) hh -= 22;   /* a short laptop: the ring stands clear of the note and of the key */
      var one = function (nm, sub, cx, rx, ry, list, red) {
        E('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry }, 'cring' + (red ? ' red' : ''));
        list.forEach(function (p) { var t = p[1] * Math.PI / 180, q = [cx + rx * Math.cos(t), cy + ry * Math.sin(t)], k = p[2], d = Math.hypot(q[0] - cx, q[1] - cy), r0 = ph ? 11 : 19, a = [cx + (q[0] - cx) / d * r0, cy + (q[1] - cy) / d * r0];
          E('path', { d: qd(a, q, .05) }, 'ctie ' + k); E('circle', { cx: q[0], cy: q[1], r: ph ? 3 : 4.8 }, 'cpl ' + k);
          if (ph && !p[3]) return; var c = Math.cos(t), s = Math.sin(t), o = ph ? 7 : 11, mid = Math.abs(c) < .3;
          T5(q[0] + (mid ? 0 : c > 0 ? o : -o), q[1] + (mid ? (s > 0 ? (ph ? 15 : 21) : -(ph ? 8 : 11)) : s * 6 + 4), p[0].toUpperCase(), { a: mid ? 'middle' : c > 0 ? 'start' : 'end', c: 'l on', fs: fs * .98 }); });
        E('circle', { cx: cx, cy: cy, r: ph ? 9 : 15 }, 'chub' + (red ? ' red' : '')); T5(cx, cy + (ph ? 24 : 36), nm, { c: 'l on big', fs: fs * 1.2 }); if (!ph) T5(cx, cy + 52, sub, { c: 's on', fs: 13 }); };
      if (ph) { one('WASHINGTON', '', x0 + w * .34, w * .2, hh * .8, CW1); one('MOSCOW', '', x0 + w * .81, w * .12, hh * .55, CW2, 1); return; }
      one('UNITED STATES', 'Washington', x0 + w * (sh ? .45 : .415), w * (sh ? .185 : .21), hh, CW1); one('SOVIET UNION', 'Moscow', x0 + w * .83, w * .088, hh * .74, CW2, 1);
      var kx = x0 + 4, ky = G2.b - 62, K4 = [['ctie n', 'cpl n', 'ALLIED BY TREATY · NATO’s twelve founders, 4 April 1949'], ['ctie p', 'cpl p', 'TIED BY MONEY · a fixed rate to the dollar, the dollar to gold at $35'], ['ctie w', 'cpl w', 'THE WARSAW PACT · its eight members, 14 May 1955'], ['ctie s', 'cpl s', 'SOCIALIST STATES outside the Pact']];
      K4.forEach(function (q, i) { var y = ky + i * 18; E('path', { d: 'M' + kx + ' ' + (y - 4) + 'h30' }, q[0]); E('circle', { cx: kx, cy: y - 4, r: 4 }, q[1]); T5(kx + 40, y, q[2], { a: 'start', c: 'ckey', fs: 13 }); });
    }
    function draw44(g) {
      if (!W44) return; var sc = wrap.dataset.scene || '', hand = sc === 'cw' && has('cw44') && !has('cwPole') && !has('ev5peg'), peg = sc === 'cw' && has('ev5peg'), cmp = has('cmpCw'), out = [];
      gate5();
      if (hand || peg || cmp) {
        var ph = !!(L.ph || T.compact), Uc = g.Uc || [L.cx, L.cy], U = [Sx(Uc[0]), Sy(Uc[1])], coU = gV.querySelector('.orr-sun.u .co'), ur = Math.max(10, ((coU && +coU.getAttribute('r')) || 14) * (Vw.k || 1)), G2 = W44.gate, fs = ph ? 11 : 13;
        var E = function (tag, a, cls) { var s = '<' + tag + (cls ? ' class="' + cls + '"' : ''); for (var k in a) s += ' ' + k + '="' + (typeof a[k] === 'number' ? a[k].toFixed(1) : a[k]) + '"'; out.push(s + '/>'); };
        var T5 = function (x, y, s, o) { o = o || {}; out.push('<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (o.a || 'middle') + '" class="' + (o.c || 'l') + '" style="font-size:' + (o.fs || fs).toFixed(1) + 'px' + (o.op != null ? ';opacity:' + o.op.toFixed(2) : '') + '">' + xe(s) + '</text>'); };
        var Q = function (a, b, bend, u) { return qd(a, b, bend, u); };
        if (cmp) drawCmp(E, T5, G2, ph, fs);
        if (hand) { var hp = anOf('hand'), re = ez(win(hp, .15, .7)), kn = ez(win(hp, .62, .8)), ins = ez(win(hp, .72, 1));
          var lon = ph ? [U[0] + 14, U[1] + 190] : [U[0] - (U[0] - G2.l) * .62, U[1] + 14], rx = ph ? 84 : 150, ry = ph ? 44 : 140, lr = ph ? 16 : 30;
          E('circle', { cx: lon[0], cy: lon[1], r: lr }, 'lon'); T5(lon[0], lon[1] + (ph ? 4 : 5), 'LONDON', { c: 'l sep', fs: fs * (ph ? .85 : 1) }); if (!ph) T5(lon[0], lon[1] + lr + 18, 'in debt to Washington', { c: 's sep', fs: 12.5 });
          var PL = ph ? [['Canada', 205], ['Egypt', 245], ['India', 290], ['Malaya', 330], ['Australia', 20], ['West Africa', 70], ['Argentina', 135]] : [['Canada', 230], ['Egypt', 265], ['India', 300], ['Argentina', 135], ['West Africa', 100], ['Malaya', 62], ['Australia', 30]];
          PL.forEach(function (p) { var t = p[1] * Math.PI / 180, q = [lon[0] + rx * Math.cos(t), lon[1] + ry * Math.sin(t)], dx = lon[0] - q[0], dy = lon[1] - q[1], d = Math.hypot(dx, dy), sl = Math.min(d - lr - 4, ph ? 18 : 42);
            /* the old tether to London, cut: its loose end */
            var cutE = [q[0] + dx / d * (d - lr - 2 - (d - lr - 2 - sl) * re), q[1] + dy / d * (d - lr - 2 - (d - lr - 2 - sl) * re)];
            E('path', { d: 'M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + 'L' + cutE[0].toFixed(1) + ' ' + cutE[1].toFixed(1) }, 'old');
            if (re > .95) E('path', { d: 'M' + (cutE[0] - dy / d * 3).toFixed(1) + ' ' + (cutE[1] + dx / d * 3).toFixed(1) + 'l' + (dx / d * 4).toFixed(1) + ' ' + (dy / d * 4).toFixed(1) + 'M' + (cutE[0] + dy / d * 3).toFixed(1) + ' ' + (cutE[1] - dx / d * 3).toFixed(1) + 'l' + (dx / d * 4).toFixed(1) + ' ' + (dy / d * 4).toFixed(1) }, 'old');
            /* the new tether, to Washington */
            var ud = Math.hypot(U[0] - q[0], U[1] - q[1]) || 1, end = [U[0] - (U[0] - q[0]) / ud * (ur + 3), U[1] - (U[1] - q[1]) / ud * (ur + 3)];
            if (re > 0) E('path', { d: Q(q, end, q[1] < lon[1] ? -.16 : .16, Math.max(.001, re)) }, 'tie');
            E('circle', { cx: q[0], cy: q[1], r: ph ? 3 : 4.2 }, 'pl');
            var up = q[1] < lon[1] - 4, side = Math.abs(q[1] - lon[1]) < ry * .45;
            if (!ph || /^(India|Canada|Argentina)$/.test(p[0])) T5(side ? q[0] - 9 : q[0], side ? q[1] + 4 : q[1] + (up ? -10 : 19), p[0].toUpperCase(), { a: side ? 'end' : 'middle', fs: fs * .88 }); });
          E('circle', { cx: U[0], cy: U[1], r: ur + (ph ? 4 : 7), style: 'opacity:' + kn.toFixed(2) }, 'knot');
          if (!ph) T5(lon[0] - rx - 4, lon[1] - ry - 30, 'BRITAIN’S TETHERS, RE-TIED TO WASHINGTON', { a: 'start', c: 'l i2', fs: fs * .86 });
          var bw = ph ? 50 : 76, bh = ph ? 26 : 38, bx = ph ? [U[0] - 60, U[0] + 60] : [U[0] + 150, U[0] + 290], by = ph ? Math.max(U[1] - 74, G2.t + 14 + bh + 34) : U[1] + 6;   /* a small phone: the tag stays under the page's top bar */
          [['IMF', bx[0], -1], ['WORLD BANK', bx[1], 1]].forEach(function (b) { var x = b[1] + (1 - ins) * 40 * (ph ? b[2] : 1), y = by, a = Math.atan2(y - bh * .4 - U[1], x - U[0]), cs = 'bld" style="opacity:' + ins.toFixed(2);
            E('path', { d: 'M' + (x - bw / 2) + ' ' + (y - bh * .55) + 'L' + x + ' ' + (y - bh * .98) + 'L' + (x + bw / 2) + ' ' + (y - bh * .55) + 'Z' }, cs);
            for (var i = 0; i < 4; i++) E('rect', { x: x - bw / 2 + 4 + i * (bw - 8) / 3.6, y: y - bh * .5, width: ph ? 3 : 4.5, height: bh * .78 }, cs);
            E('rect', { x: x - bw / 2 - 2, y: y + bh * .3, width: bw + 4, height: ph ? 3 : 4 }, cs);
            E('path', { d: 'M' + (U[0] + Math.cos(a) * (ur + 9)).toFixed(1) + ' ' + (U[1] + Math.sin(a) * (ur + 9)).toFixed(1) + 'L' + (x - Math.cos(a) * bw * .62).toFixed(1) + ' ' + (y - bh * .4 - Math.sin(a) * bw * .3).toFixed(1) }, 'lnk" style="opacity:' + (ins * .6).toFixed(2));
            T5(x, y + bh * .3 + (ph ? 14 : 19), b[0], { fs: fs * .86, op: ins }); });
          var tx0 = (bx[0] + bx[1]) / 2, ty0 = ph ? Math.max(G2.t + 14, by - bh - 34) : by - bh - 28;
          T5(tx0, ty0, '1944 · BRETTON WOODS', { fs: fs * 1.08 }); T5(tx0, ty0 + (ph ? 14 : 17), ph ? 'Articles of Agreement, 22 July 1944' : 'the IMF and the World Bank: Articles of Agreement, 22 July 1944', { c: 's i2', fs: ph ? 10.5 : 12.5, op: ins }); }
        if (peg) { var pp = anOf('peg'), SU0 = [L.cx + (ph ? 0 : L.rx[4] * .86), L.cy + (ph ? L.ry[4] * 1.5 : 0)], SU = [Sx(SU0[0]), Sy(SU0[1])];
          var cur = ph ? [['£ STERLING', 236, 1], ['FRANC', 205, 1], ['RUPEE', 160, 0], ['PESO', 128, 0]] : [['£ STERLING', 232, 1], ['FRANC', 212, 1], ['GUILDER', 192, 0], ['CANADIAN $', 172, 0], ['RUPEE', 152, 0], ['PESO', 132, 0]];
          var rx2 = ph ? 132 : Math.min(270, (U[0] - G2.l) * .74), ry2 = ph ? Math.max(70, Math.min(128, (U[1] - G2.t - 52) / .83)) : Math.max(120, Math.min(186, U[1] - 102));   /* FB-1: on a low window the heading stood behind the bar */
          cur.forEach(function (c, j) { var t = c[1] * Math.PI / 180, q = [U[0] + rx2 * Math.cos(t), U[1] + ry2 * Math.sin(t)], d = Math.hypot(U[0] - q[0], U[1] - q[1]), e = [U[0] - (U[0] - q[0]) / d * (ur + 4), U[1] - (U[1] - q[1]) / d * (ur + 4)], tie = ez(win(pp, .3 + j * .05, .55 + j * .05)), e2 = [q[0] + (e[0] - q[0]) * tie, q[1] + (e[1] - q[1]) * tie];
            if (tie > 0) E('path', { d: 'M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + 'L' + e2[0].toFixed(1) + ' ' + e2[1].toFixed(1) }, c[2] ? 'tie taut' : 'tie');
            if (c[2] && pp > .75) { var m = [q[0] + (e[0] - q[0]) * .42, q[1] + (e[1] - q[1]) * .42], ux = (e[0] - q[0]) / d, uy = (e[1] - q[1]) / d, nx = -uy, ny = ux, s = ph ? 4 : 6;
              E('path', { d: 'M' + (m[0] - ux * s * 2 + nx * s).toFixed(1) + ' ' + (m[1] - uy * s * 2 + ny * s).toFixed(1) + 'l' + (ux * s - nx * s * 2).toFixed(1) + ' ' + (uy * s - ny * s * 2).toFixed(1) + 'l' + (ux * s + nx * s * 2).toFixed(1) + ' ' + (uy * s + ny * s * 2).toFixed(1) + 'l' + (ux * s - nx * s * 2).toFixed(1) + ' ' + (uy * s - ny * s * 2).toFixed(1) + 'l' + (ux * s + nx * s * 2).toFixed(1) + ' ' + (uy * s + ny * s * 2).toFixed(1) }, 'strain'); }
            E('circle', { cx: q[0], cy: q[1], r: ph ? 3.4 : 4.6 }, c[2] ? 'pl debt' : 'pl');
            var left = Math.cos(t) < -.5; T5(left ? q[0] - 10 : q[0], left ? q[1] + 4 : q[1] + (q[1] < U[1] ? -10 : 20), c[0], { a: left ? 'end' : 'middle', c: c[2] ? 'l red' : 'l', fs: fs * .9 }); });
          var t0 = cur[0][1] * Math.PI / 180, q0 = [U[0] + rx2 * Math.cos(t0), U[1] + ry2 * Math.sin(t0)];
          if (pp > .75) T5(ph ? 32 : q0[0] - 14, ph ? G2.t + 34 : q0[1] - 30, 'only the debtors adjust', { a: ph ? 'start' : 'end', c: 's red', fs: ph ? 12 : 14.5, op: ez(win(pp, .75, 1)) });
          T5(ph ? 32 : U[0] - rx2 - 20, ph ? G2.t + 18 : U[1] - ry2 - 22, ph ? 'EVERY CURRENCY TIED TO THE DOLLAR' : 'EVERY CURRENCY TIED TO THE DOLLAR, THE DOLLAR TO GOLD', { a: 'start', c: 'l i2', fs: fs * .86 });
          T5(ph ? U[0] + 44 : U[0] - 8, U[1] - ur - (ph ? 50 : 30), '1944 · BRETTON WOODS', { a: ph ? 'middle' : 'start', fs: fs * 1.02 });
          var bars = ph ? 10 : 15, nb2 = Math.round(bars * ez(win(pp, .05, .5))), bw2 = ph ? 12 : 17, bh2 = ph ? 5.5 : 7.5, gx = ph ? U[0] + 50 : U[0] + (SU[0] - U[0]) * .5 - bw2 * 2.5, gy = ph ? U[1] + 134 : U[1] + 92;
          for (var i = 0; i < nb2; i++) { var row = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : i < 14 ? 3 : 4, r0 = [0, 5, 9, 12, 14][row], x = gx + (i - r0) * bw2 + row * bw2 / 2, y = gy - row * bh2;
            E('path', { d: 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (bw2 * .12).toFixed(1) + ' ' + (-bh2).toFixed(1) + 'h' + (bw2 * .76).toFixed(1) + 'l' + (bw2 * .12).toFixed(1) + ' ' + bh2.toFixed(1) + 'z' }, 'bar'); }
          var gc = gx + bw2 * 2.5, top = gy - bh2 * 5, la = ez(win(pp, .45, .7));
          E('path', { d: 'M' + (U[0] + ur * .7).toFixed(1) + ' ' + (U[1] + ur * .7).toFixed(1) + 'Q' + (gc - 20).toFixed(1) + ' ' + (U[1] + 30).toFixed(1) + ' ' + gc.toFixed(1) + ' ' + (top - 6).toFixed(1), style: 'opacity:' + la.toFixed(2) }, 'gold');
          T5(gc, gy + (ph ? 18 : 24), '$35 = ONE OUNCE OF GOLD', { c: 'l au', fs: fs * 1.02, op: la });
          T5(gc, gy + (ph ? 32 : 41), ph ? 'IMF Articles of Agreement, 22 July 1944' : 'par values in gold or dollars: IMF Articles of Agreement, 22 July 1944', { c: 's i2', fs: ph ? 10.5 : 12.5, op: la });
          T5(gc, gy + (ph ? 50 : 64), ph ? 'US GOLD, END OF 1945: $20.1BN' : 'US MONETARY GOLD, END OF 1945: $20.1BN', { c: 'l au', fs: fs * .9, op: la });
          T5(gc, gy + (ph ? 63 : 80), ph ? 'Fed, BMS Supplement, sec. 14, table 3' : 'Fed, Banking and Monetary Statistics Supplement, sec. 14, table 3', { c: 's i2', fs: 10.5, op: la }); }
      }
      var s = out.join(''); if (W44.s !== s) { W44.s = s; W44.sv.innerHTML = s; }
    }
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
      [['GENOA', '15th to early 17th century'], ['AMSTERDAM', 'late 16th to most of the 18th c.'], ['LONDON', 'mid-18th to early 20th century'], ['THE UNITED STATES', 'late 19th century to today']].forEach(function (r, i) {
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
      make5();
    }
    var has = function (f) { return st.fl.has(f); };
    var machOn = function () { return wrap.dataset.en === 'machine' && has('gbLoop'); };   /* EN-5d: “two halves of one machine” is told on one pair, London and Argentina; the other places step back while it is */
    /* what is on the picture: each drawing by the scene it belongs to and the flag that brings it (a number is its strength) */
    function vis(sc) {
      var gb = function (f) { return sc === 'gb' && has(f); }, cw = function (f) { return sc === 'cw' && has(f); }, gone = has('cwGone'), loop = has('gbLoop'), V = {};
      ['gbRingA', 'gbRingB'].forEach(function (k) { V[k] = gb('gbRing'); }); V.gbFence = gb('gbFence') && !gb('gbSter') ? .95 : 0;   /* EN-5c: the stakes give way to the fort's walls */ V.gbOutP = gb('gbOut') ? (machOn() ? 0 : loop ? .2 : 1) : 0; V.gbLoopP = gb('gbLoop'); V.gbGl = V.gbCo = V.gbHalo = gb('gbSun'); V.gbCity = gb('gbFin') || (machOn() && gb('gbPulse'));
      GB.forEach(function (b) { V['b' + b[0]] = gb('gbRing') && !!b[3];   /* EN-5c: Britain's own places are drawn by kind of control (draw13) */ V['in' + b[0]] = !b[3] && gb('gbIn') ? (machOn() ? 0 : loop ? .2 : 1) : 0; V['ln' + b[0]] = !b[3] && gb('gbLoan') ? (machOn() ? 0 : loop ? .2 : 1) : 0; });
      var T2 = {}; GB.forEach(function (b) { T2['b' + b[0]] = gb('gbRing') && !!b[3]; });
      V.t13 = gb('gbRing'); V.bd = gb('gbRing') && !gb('gbFence') && (gb('gbFin') || machOn()) ? 1 : 0; V.fort = V.dust = V.rvb = gb('gbSter'); V.lock = gb('gbFence'); V.ves = gb('gbWar'); Y13.forEach(function (d) { T2['y13' + d[0]] = gb('gbRing'); if (d[5]) T2['y13h' + d[0]] = gb('gbRing') && !gb('gbFence'); });
      T2.vesT = T2.ves0 = T2.ves1 = T2.ves2 = T2.ves3 = gb('gbWar'); T2.vesN = gb('gbWar'); T2.ves49 = gb('gb49'); T2.y32n = gb('gbFence') && !gb('gbWar') && !L.ph; if (sc !== 'gb' && F5.key) op(F5.key, 0);
      T2.gbName = T2.gbSub = gb('gbSun'); T2.gbInT = gb('gbIn') && (!loop || machOn()); T2.gbOutT = gb('gbOut') && !loop; T2.gbLoanT = gb('gbLoan') && (!loop || machOn()); T2.gbLoopT = gb('gbLoop') && machOn();
      T2.gbFinT = gb('gbFin'); T2.gbPrefT = gb('gbPref'); T2.gbSterT = gb('gbSter');
      T2.cw44T = cw('cw44') && !(has('cw44') && !has('cwPole')) && !has('ev5peg'); T2.cwUsT = cw('cw44');   /* EN-5c: on 1944's first and last pages the tag is merged into the drawing's own labels (draw44) */ V.cwGl = V.cwCo = cw('cwPole') && !gone; T2.cwName = T2.cwSub = cw('cwPole') && !gone; V.cwCn = V.cwVn = T2.cwCnT = T2.cwVnT = cw('cwBloc'); V.cwRu = V.cwKz = T2.cwRuT = T2.cwKzT = T2.cwDate = cw('cwGone');
      V.convR = V.convC = T2.convT = has('conv'); V.royP = T2.royT = has('roy'); if (has('ev5trips') && !has('iph') && E5.trips && E5.trips._sx > 0) T2.royT = false;   /* EN-4 zoom: where TRIPS's tag has no room on the left it stands where the fees' label would (the note under the year says what the line is) */ V.shdP = V.shdO = T2.shdT = has('shd'); V.lifeP = T2.lifeT = has('life'); T2.capT = has('cap'); T2.xiT = has('xi');
      var so = function (n, on) { var o = on ? '1' : '0'; if (n.style.opacity !== o) n.style.opacity = o; };
      var dataB = wrap.classList.contains('en-yr'), nn = T.compact ? note().replace(/^\* /, '').replace(/\. The picture.*$/, '.').replace(/: .+ (?:is|are) drawn, not measured\./, ': drawn, not measured.').replace(/: the two camps are drawn in\./, ': drawn in.').replace(/: the direction in which fees for patents and brands are paid\. It carries no figure\./, ': the direction the fees are paid in. No figure.') : '';
      if (H.ck) { so(H.yr, false); H.ck._hold = hold; X.flip(H.ck, String(Math.round(st.yf))); }
      else { so(H.yr, T.compact && dataB); if (T.compact && dataB) { var yt = String(Math.round(st.yf)); if (H.yr.textContent !== yt) H.yr.textContent = yt; } }
      so(H.nt, !!nn && !has('pil') && !has('count')); if (H.nt.textContent !== nn) H.nt.textContent = nn;
      so(H.cnt, has('count')); so(H.stl, gb('gbSteel')); so(H.pil, has('pil')); so(H.gh, has('ghost')); so(H.iph, has('iph')); [1, 2, 3].forEach(function (i) { so(H['p' + i], has('pil' + i)); so(H['t' + i], has('pil' + i)); });
      so(H.c1, has('pilX1') && !has('pilH')); so(H.c2, false); so(H.c3, has('pilX3'));
      var an = has('arr3') ? 3 : has('arr2') ? 2 : has('arr1') ? 1 : 0; so(H.arr, gb('arr')); H.arrR.forEach(function (g, i) { var o = !an ? (i < 3 ? '1' : '.5') : (i === an - 1 ? '1' : '.32'); if (g.style.opacity !== o) g.style.opacity = o; g.classList.toggle('enh-now', !!an && i === an - 1); });
      var last5 = ''; if (T.compact) st.fl.forEach(function (f) { if (f.indexOf('ev5') === 0 && E5[f.slice(3)] && EV[f.slice(3)][3] === sc) last5 = f.slice(3); });   /* a phone has room for one caption: the latest */
      Object.keys(E5).forEach(function (k) { var sc5 = EV[k][3], on = has('ev5' + k) && (sc5 === '*' || sc5 === sc) && !(k === 'gold' && has('ev5dev')) && !(k === 'trips' && has('iph')) && !((k === 'nato' || k === 'wp') && wrap.dataset.en !== 'two') /* EN-6: the pact's tag stood under 1971's front page */ && k !== 'peg' && (!T.compact || k === last5); so(E5[k], on); });
      Object.keys(P).forEach(function (k) { var o = String(+V[k] || 0); if (P[k].style.opacity !== o) P[k].style.opacity = o; });
      Object.keys(TX).forEach(function (k) { var o = String(+T2[k] || 0); if (TX[k].style.opacity !== o) TX[k].style.opacity = o; });
    }
    var bow = function (A, Bp, k) { var dx = Bp[0] - A[0], dy = Bp[1] - A[1], d = Math.hypot(dx, dy) || 1, mx = (A[0] + Bp[0]) / 2 - dy / d * k, my = (A[1] + Bp[1]) / 2 + dx / d * k; return 'M' + A[0].toFixed(1) + ' ' + A[1].toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + Bp[0].toFixed(1) + ' ' + Bp[1].toFixed(1); };
    var cut = function (A, Bp, ra, rb) { var dx = Bp[0] - A[0], dy = Bp[1] - A[1], d = Math.hypot(dx, dy) || 1; return [[A[0] + dx / d * ra, A[1] + dy / d * ra], [Bp[0] - dx / d * rb, Bp[1] - dy / d * rb]]; };
    var V5 = function () { return P.bd.style.opacity === '1'; };
    function draw(g) {
      if (!S0.on) { if (X.orderFlow) X.orderFlow.draw(null); if (made && H.ck) H.ck.style.display = 'none'; if (W44 && W44.s) { W44.s = ''; W44.sv.innerHTML = ''; } if (made && gE.style.display !== 'none') { gE.style.display = 'none'; gH.style.display = 'none'; Object.keys(TX).forEach(function (k) { TX[k].style.opacity = '0'; }); } return; }
      draw.g = g; if (!made) make(); gE.style.display = ''; gH.style.display = ''; if (H.ck) { H.ck.style.display = ''; H.ck.style.left = (HP[0] + 2) + 'px'; H.ck.style.top = (HP[1] - 36) + 'px'; }
      vis(wrap.dataset.scene || '');
      var sc = wrap.dataset.scene || '', cx = L.cx, cy = L.cy, PB = C.pbox(), set = function (id, a) { var n = P[id]; Object.keys(a).forEach(function (k) { var v = typeof a[k] === 'number' ? a[k].toFixed(1) : String(a[k]); if (n.getAttribute(k) !== v) n.setAttribute(k, v); }); };
      var ph = !!L.ph, rxA = L.rx[4] * .9, ryA = L.ry[4] * .9, rxB = Math.min(L.rx[4] * 1.42, C.pbox().wp / 2 - 46), ryB = L.ry[4] * 1.42;   /* the drawn order has the stage to itself: as wide as the rim will be */
      if (sc === 'gb') {
        if (ph) { var ht = parseFloat(stage.style.getPropertyValue('--hudtop') || wrap.style.getPropertyValue('--hudtop')) || 62, ka = Sy(1) - Sy(0), yLim = ka ? (ht + 26 - Sy(0)) / ka : 0; ryB = Math.max(ryA * 1.12, Math.min(ryB, cy - yLim - 25 / Vw.k)); }   /* a small phone: the outer ring's top name stays under the page's caption */
        var pos = draw.pos = {}, pt = function (deg, ring) { var t = deg * Math.PI / 180; return [cx + (ring ? rxB : rxA) * Math.cos(t), cy + (ring ? ryB : ryA) * Math.sin(t)]; };
        set('gbRingA', { cx: cx, cy: cy, rx: rxA, ry: ryA }); set('gbRingB', { cx: cx, cy: cy, rx: rxB, ry: ryB });
        set('gbFence', { cx: cx, cy: cy, rx: (rxA + rxB) / 2, ry: (ryA + ryB) / 2 });
        set('gbGl', { cx: cx, cy: cy, r: has('gbFin') ? 104 : 76 }); var hR = has('gbFin') ? 84 : 62, hC = P.gbHalo.children; for (var hj = 0; hj < hC.length; hj++) { var hq = hj / hC.length; hC[hj].setAttribute('cx', cx.toFixed(1)); hC[hj].setAttribute('cy', cy.toFixed(1)); hC[hj].setAttribute('r', (19 + (hR - 19) * (hj + 1) / hC.length).toFixed(1)); hC[hj].setAttribute('stroke-width', (.2 + .7 * Math.pow(1 - hq, 1.5)).toFixed(2)); hC[hj].setAttribute('stroke-opacity', (.08 + .5 * (1 - hq)).toFixed(2)); } set('gbCo', { cx: cx, cy: cy, r: 16 }); set('gbCity', { cx: cx, cy: cy, r: 30 });
        var Q13 = draw13(cx, cy, rxA, ryA, rxB, ryB, ph || !!T.compact);
        GB.forEach(function (b) { var p = pos[b[0]] = (!b[3] && Q13[b[0]]) || pt(b[2], b[3]), big = b[3] && has('gbRiv'); set('b' + b[0], { cx: p[0], cy: p[1], r: big ? (b[0] === 'usa' ? 15 : b[0] === 'ger' ? 12 : 9) : 6 });
          if (b[0] === 'ger') TX.bger.setAttribute('text-anchor', has('gbFence') && !(L.ph || T.compact) ? 'end' : 'middle');   /* EN-5d: in 1932 the archive's tin hangs over its right half */
          var up = p[1] < cy && !(b[0] === 'usa' && (L.ph || T.compact)); /* a phone: under its dot, clear of Canada's name */ at('b' + b[0], p[0], p[1] + (up ? -1 : 1) * ((big ? 15 : 6) + 9) / Vw.k + (up ? 0 : 7 / Vw.k));
          if (b[0] === 'ger' && (L.ph || T.compact) && has('gbFence')) at('bger', p[0], p[1] + 17 / Vw.k);   /* EN-6: a phone, 1932: under its dot, clear of the wall's own name */
          if (b[0] === 'jpn') { var j6 = !(L.ph || T.compact) && (!!S0.cmp || Sy(p[1]) < 74); TX.bjpn.setAttribute('text-anchor', j6 ? 'start' : 'middle'); if (j6) atS('bjpn', Sx(p[0]) + 14, Sy(p[1]) + 4); }   /* EN-6: beside its dot in the comparison, where the top bar would cut it */
          if (b[0] === 'usa' && !(L.ph || T.compact)) { var ux6 = Sx(p[0]), lim6 = HP[0] + PW + 30, near6 = !S0.cmp && Vw.k < 1.02 && ux6 - 62 < lim6 && ux6 > lim6 - 60; TX.busa.setAttribute('text-anchor', near6 ? 'start' : 'middle'); if (near6) atS('busa', Math.max(lim6, ux6 + (big ? 22 : 13)), Sy(p[1]) + 4); }   /* EN-6: the card at the left cut its name (“NITED STATES”) */
          var c1 = cut(p, [cx, cy], 9, 26), c2 = cut([cx, cy], p, 26, 10); set('in' + b[0], { d: bow(c1[0], c1[1], 14) }); set('ln' + b[0], { d: bow(c2[0], c2[1], 14) }); });
        var o1 = cut([cx, cy], pos.ind, 26, 10); set('gbOutP', { d: bow(o1[0], o1[1], -16) });
        /* one loop: Argentina's goods in and the City's loan out, closed */
        var mO = machOn(), kO = mO ? Math.min(46, ryA * .36) : 14, a1 = cut(pos.arg, [cx, cy], 9, 26), a2 = cut([cx, cy], pos.arg, 26, 9); set('gbLoopP', { d: bow(a1[0], a1[1], kO) + ' ' + bow(a2[0], a2[1], kO).replace(/^M[^Q]+/, 'L' + a2[0][0].toFixed(1) + ' ' + a2[0][1].toFixed(1)) + 'Z' });
        at('gbName', cx, cy + 46 / Vw.k); at('gbSub', cx, cy + 60 / Vw.k); at('gbFinT', cx, cy - 42 / Vw.k);
        var mid = function (A, Bp, k, f) { var dx = Bp[0] - A[0], dy = Bp[1] - A[1], d = Math.hypot(dx, dy) || 1; return [A[0] + dx * f - dy / d * k, A[1] + dy * f + dx / d * k]; };
        var m1 = mid(pos.arg, [cx, cy], 24, .42), m2 = mid([cx, cy], pos.ind, -30, .6), m3 = mid([cx, cy], pos.can, 26, .62);
        if (mO) { var d1 = Math.hypot(a1[1][0] - a1[0][0], a1[1][1] - a1[0][1]) || 1; m1 = mid(a1[0], a1[1], kO / 2, .5); m3 = mid(a2[0], a2[1], kO / 2, .5); m1[1] += (m1[1] > m3[1] ? 22 : -12) / Vw.k; m3[1] += (m1[1] > m3[1] ? -12 : 22) / Vw.k;   /* each half's name on its outer side */
          Q13._mb = [[a2[0], a2[1], kO / d1, 'c', 3, 5.4], [a1[0], a1[1], kO / d1, 'g', has('gbPulse') ? 6 : 3, 5.4]]; }
        op(P.gbLoopP, has('gbLoop') ? 1 - .8 * (has('gbFin') ? ez(anOf('fin')) : 0) : 0);   /* “finance”: the goods' old loop thins with the rest */
        beads(V5() ? Q13._mb || [] : []);
        at('gbInT', m1[0], m1[1]); at('gbOutT', m2[0], m2[1]); at('gbLoanT', m3[0], m3[1]);
        at('gbLoopT', cx, cy + ryA + 26 / Vw.k);
        at('gbPrefT', cx, cy - (ryA + ryB) / 2 - 9 / Vw.k); at('gbSterT', cx, cy + (ryA + ryB) / 2 + 18 / Vw.k);
        ev5('lend', [cx, cy], 1, -1); var tp5 = has('gbFence') && Q13._tips;   /* EN-5c: inside the fence the dates stand outside the fort's walls, at its lower bastions */
        if (tp5) { var a5 = !(ph || T.compact) && pick5('ott', tp5), b5 = !(ph || T.compact) && pick5('gold', tp5); if (a5) ev5('ott', a5[1], a5[2][0], a5[2][1], a5[2][2]); else ev5('ott', tp5[3], 1, 1); if (b5) ev5('gold', b5[1], b5[2][0], b5[2][1], b5[2][2]); else ev5('gold', tp5[5], -1, 1); ev5('dev', tp5[3], 1, 1); } else { ev5('ott', pos.can, -1, -1); ev5('gold', [cx, cy], -1, 1, 2.6); ev5('dev', [cx, cy], 1, 1); }
      }
      else beads([]);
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
      var era5 = X.root.dataset.era, zin = Vw.k > 1.01, und = !!(L.told && sc && !S0.cmp && !(ph || T.compact) && stage.querySelector('.en4-tri.on')); Object.keys(TX).forEach(function (id) { var t = TX[id], vz = ''; if ((zin || und) && t.style.opacity === '1') { if (t._we !== era5) { t._we = era5; try { t._w = t.getComputedTextLength(); } catch (e) { t._w = 0; } }
        var w = t._w || 0, x = +t.getAttribute('x') || 0, an = t.getAttribute('text-anchor') || 'middle', x0 = an === 'start' ? x : an === 'end' ? x - w : x - w / 2, y = +t.getAttribute('y') || 0;
        if (zin && (x0 < PB.ox + 6 || x0 + w > PB.ox + PB.wp - 6 || y - 11 < PB.oy || y + 4 > PB.oy + PB.hl)) vz = 'hidden'; if (und && y > HP[1] - 14 && (x0 < HP[0] + PW + 24 || (id.length === 7 && id.indexOf('y13h') === 0 && TX['y13' + id.slice(4)] && TX['y13' + id.slice(4)].style.visibility === 'hidden'))) vz = 'hidden'; }   /* OI-1: a name half under the card at the left waits until the camera has moved on */ if (t.style.visibility !== vz) t.style.visibility = vz; });
      draw44(g);
      if (X.orderFlow) X.orderFlow.draw({ on: S0.on && !S0.cmp, id: wrap.dataset.en, has: has, sc: sc, stage: stage, before: hs, wrap: wrap, ph: ph || !!T.compact, k: Vw.k, U: [Sx(Uc[0]), Sy(Uc[1])], C: [Sx(Cp[0]), Sy(Cp[1])], hp: HP, pw: PW, era: X.root.dataset.era, c0: [Sx(cx), Sy(cy)], ra: [rxA * Vw.k, ryA * Vw.k], pos: sc === 'gb' ? function (key) { var q = draw.pos[key]; return q ? [Sx(q[0]), Sy(q[1])] : null; } : null });
      /* the panels: under the year, in the left column */
      var tH = 'translate(' + HP[0] + ' ' + HP[1] + ')'; if (gH.getAttribute('transform') !== tH) gH.setAttribute('transform', tH); var nt = T.compact ? 20 : note() && !has('pil') && !has('count') ? 46 : 0; H.pil.setAttribute('transform', 'translate(0 ' + (T.compact ? 6 : 0) + ')'); H.cnt.setAttribute('transform', 'translate(0 ' + (T.compact ? 6 : 0) + ')'); H.stl.setAttribute('transform', 'translate(0 ' + nt + ')'); H.gh.setAttribute('transform', 'translate(0 ' + nt + ')'); H.iph.setAttribute('transform', 'translate(0 ' + nt + ')');
      if (has('arr')) { var aS = T.compact ? 1 : 1.45, PBa = C.pbox(), aw = (PW + 64) * aS, ah = 160 * aS, free = !has('gbSun');   /* on the empty plate of the first pages it is the picture: large, in the middle */
        H.arr.setAttribute('transform', free ? 'translate(' + (PBa.ox + PBa.wp / 2 - aw / 2 - HP[0]).toFixed(1) + ' ' + (Sy(L.cy) - ah / 2 - HP[1]).toFixed(1) + ') scale(' + aS + ')' : 'translate(0 ' + nt + ')'); }
      if (has('pil')) { var hB = has('pilB');
        [1, 2, 3].forEach(function (i) { var mid2 = i === 2, wd = hB ? (mid2 ? 40 : 13) : 26, hh = hB ? (mid2 ? 62 : 46) : 56, br = i === 3 && has('pilBr3'), x = PX[i - 1], n = H['p' + i];
          n.setAttribute('x', (x - wd / 2).toFixed(1)); n.setAttribute('width', wd); n.setAttribute('y', (104 - hh + (br ? hh * .5 : 0)).toFixed(1)); n.setAttribute('height', (br ? hh * .5 : hh).toFixed(1));
          H['c' + i].setAttribute('d', 'M' + (x - wd / 2 - 1).toFixed(1) + ' ' + (104 - hh * .55).toFixed(1) + 'l' + (wd * .4).toFixed(1) + ' 5l' + (wd * .25).toFixed(1) + ' -6l' + (wd * .37).toFixed(1) + ' 5'); }); }
    }
    var NOTES = { 'e-y1944': '* An illustration: America’s order is drawn, not measured.', y1944: '* An illustration: the ties to Washington are drawn, not measured.', l7: '* An illustration: the ties to the dollar are drawn, not measured.', y1949: '* An illustration: the claims on London are drawn, not measured.',
      l9: '* An illustration: the flows of dollars are drawn, not measured.', l10: '* An illustration: the dollar’s order is drawn, not measured.', l10a: '* An illustration: the flows of capital are drawn, not measured.', l10b: '* An illustration: the oil money’s road is drawn, not measured.', l11: '* An illustration: the oil money’s road is drawn, not measured.', l11b: '* An illustration: the flows of capital are drawn, not measured.', 'cmp-cw': '* An illustration: the two camps are drawn, not measured.' };   /* drafts (EN-6) */
    function note() {
      if (!S0.on) return ''; var sc = wrap.dataset.scene || '';
      /* EN-6: the note belongs to the scene it stands under. The 1300s' map has its source on its panel; the camps' note stood under 1944 and the oil money */
      var id = wrap.dataset.en || ''; if (has('arr')) return ''; var b6 = B[S0.k]; if (b6 && b6.note && !S0.cmp) return b6.note;   /* EN-6b: a scene may carry its own note */ if (NOTES[id]) return NOTES[id];
      if (sc === 'gb') return '* An illustration: the British order is drawn, not measured.';
      if (sc === 'cw') return '* An illustration: the two camps are drawn in.';
      if (has('roy')) return '* Illustrative: the direction in which fees for patents and brands are paid. It carries no figure.';
      return '';
    }
    function srcNode(h) { var d = h('div', 'orr-ensrc'); d.append(h('p', 'k', 'Sources of the introduction')); D.src.forEach(function (t) { d.append(h('p', 'd', t)); }); return d; }
    /* EN-1b's re-arm of a stage drawn again (resume; the chip and Play's light) is opening()'s now: v2/orrery.js asks it on every drawing (EN-5a) */
    X.orrEnLive.sig = function () { var s = stateOf(S0.k, S0.fired); return S0.on ? s.scene + '|' + s.y + '|' + s.lay + '|' + s.cam + '|' + s.F.slice().sort().join(',') + '|' + (B[S0.k].est || B[S0.k].reel || '') : ''; }; X.orrEnLive.on = function () { return S0.on; };
    return { opening: opening, pre: function () { if (S0.on && W44) gate5(); }, draw: draw, note: note, srcNode: srcNode, start: start, end: end, camPts: camPts, free: function () { return X.orderFlow && S0.on ? X.orderFlow.free({ b: beatNow(), F: apply.F || [], stage: stage, cmp: S0.cmp, scene: (beatNow().scene || ''), hp: HP }) : null; }, on: function () { return S0.on; }, get k() { return S0.k; }, beats: B,
      flagsOf: function (k, fired) { return stateOf(k, fired || []); }, sig: function () { var s = stateOf(S0.k, S0.fired); return s.scene + '|' + s.y + '|' + s.lay + '|' + s.cam + '|' + s.F.slice().sort().join(',') + '|' + (B[S0.k].est || B[S0.k].reel || ''); }   /* EN-4: a title card or the newsreel is the beat's picture */, chip: function () { return chip; } };
  };
})();
/* EN-1c, 13 Dec: the eras' fonts are fetched as soon as this file runs, so the first page is measured in the typewriter's own letters (narrator.css, EN-1c) */
(function () { try { if (document.fonts && document.fonts.load) ['16px "IM Fell English"', 'italic 16px "IM Fell English"', '16px "IM Fell English SC"', '16px "Special Elite"', '500 16px "IBM Plex Mono"', '16px "VT323"', '16px "Old Standard TT"', 'italic 16px "Old Standard TT"', '500 16px "Oswald"'].forEach(function (f) { document.fonts.load(f).catch(function () {}); }); } catch (e) { /* the box falls back to its usual letters */ } })();
