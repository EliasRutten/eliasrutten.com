/* The Imperial Stack v2 · welcome.js (18 Nov 2026; spec claude/specs/first-visit-welcome-18-nov.md)
   The first visit to the Circuit. The page opens on the bare map (class wl-stage, set at boot): the globe, the dark frame, the title and
   the link home; everything else is laid out but hidden and inert. The fly-in (v2/opening.js) plays, then the Circuit's introduction.
   EN-1 (12 Dec 2026; handoff claude/handoffs/en-1-entrance-build-12-dec.md §2.3; Elias, 12 Dec): THE ENTRANCE REPLACES THE TOUR. The
   six-stop tour with its tip cards is gone; Max Moat tells four beats in the shared narrator's box (v2/narrator.js; the lines are data in
   v2/lines.js, 'map'), on the Circuit's own stage: the globe alone, the rents, the whole loop with the figures that keep score, then the
   card and the route, which the last beat hands over to (“Start the loop” goes to step 01 and lights the route's own button). The tour's
   tip texts became his lines; the parts of the interface still come in one group at a time (a fade and a 6 px rise) and what has come in
   stays. Skip (or Escape) is there from the first beat to the last and brings in all the rest at once.
   Afterwards Max is a chip in the corner (“Max · ask me”): pressed, he says the one line that belongs to the step the reader is on. On a
   reader's first visit to each step he says that step's line once, unprompted, then stays quiet until the chip is pressed (the Circuit
   stays the quiet working tab on purpose: story mode is its fully narrated twin).
   When it shows: on a visit to the Circuit without a link into the map, once per browser (isx-intro 'toured' when it has been seen or
   skipped; 'off', the old “Don’t show this again”, still keeps every introduction and every unprompted line away, as do the check
   scripts' switches). A link into the map gets only a one-line offer while the key is unset. “Play the introduction” in the help menu
   runs it again on any visit. “#replay” clears the key.
   Seam: ISX.welcome { state, at, start(), skip(), welcome(), parts, copy(), line(step) }; ISX.tour (the old tour's seam) runs the
   introduction. Bus event: welcome { act, at } (act: open, stop, done, skip, line). */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var U = X.util, root = X.root, $ = X.$, frame = $('frame'), KEY = 'isx-intro', SEEN = 'isx-nl-map';
  var mode = window.__isxWelcome || null;                 /* 'stage' | 'banner' | null, decided at boot */
  var sheet = function () { return window.innerWidth < 641; };
  var state = mode === 'stage' ? 'bare' : 'off', at = -1, ban = null, back = null, glm = null, glOn = false, lineT = 0;
  var D = X.LINES && X.LINES.map, N = X.narrator;
  var off = function () { return U.stGet('isx-tips-sim') === 'off' || U.stGet(KEY) === 'off'; };

  /* ---------- the parts of the interface, in the groups the introduction brings in ---------- */
  var G = {
    legend: ['#isx-legbox', '#isx-zoom', '#isx-mapmodes', '#isx-hint', '#isx-mapnote', '#isx-rkick', '#isx-ph-wheel'],
    figures: ['#isx-resbar', '#isx-vchip', '#isx-trays'],
    card: ['#isx-cmd', '#isx-mstep'],
    route: ['#isx-tabs', '#isx-dock', '#isx-b4row'],
    tabs: ['#isx-strip', '.hud-top .seg', '#isx-ph-pickb', '#isx-tgl', '#isx-strip .st-div', '#isx-trays', '.hud-top .er-ps', '.hud-top .kl', '#isx-help', '#isx-about', '#isx-tourb', '#isx-storyb', '#isx-mis']
  };
  var ORDER = ['legend', 'figures', 'card', 'route', 'tabs'], PARTS = ORDER.map(function (k) { return G[k]; });
  var ALL = PARTS.reduce(function (a, b) { return a.concat(b); }, []);
  var els = function (sels) { var out = []; sels.forEach(function (q) { root.querySelectorAll(q).forEach(function (e) { out.push(e); }); }); return out; };
  var shown = function (e) { return !!e && e.getClientRects().length > 0; };

  /* ---------- bringing parts in, holding them back ---------- */
  function hide(e) { e.classList.remove('wl-in', 'wl-pop', 'wl-fade', 'wl-on'); if (!e.inert) { e.inert = true; e.dataset.wli = '1'; } }
  function show(e, how) {
    if (e.classList.contains('wl-in')) return;
    if (e.dataset.wli) { e.inert = false; delete e.dataset.wli; }
    e.classList.add('wl-in');
    if (how && !X.reduce) { e.classList.add(how); var c = function () { e.classList.remove(how); e.removeEventListener('animationend', c); }; e.addEventListener('animationend', c); setTimeout(c, 700); }
  }
  function stage() {   /* the bare map: everything but the globe and the title held back */
    if (document.activeElement && els(ALL).some(function (e) { return e.contains(document.activeElement); })) document.activeElement.blur();
    root.classList.add('wl-stage'); els(ALL).forEach(hide);
  }
  stage.on = function () { return root.classList.contains('wl-stage'); };
  function bring(k, how) {
    els(G[k]).forEach(function (e) { show(e, how); });
    if (k === 'figures' && X.phone && X.phone.on) els(['#isx-strip', '#isx-tgl']).forEach(function (e) { show(e, how); });   /* phone 1: the icon column sits inside the strip and the toggle bar, so they come in with it */
  }
  function unstage(how) {   /* everything at once, then the class goes */
    if (!stage.on()) return;
    PARTS.forEach(function (p) { els(p).forEach(function (e) { show(e, how); }); });
    root.classList.remove('wl-stage');
    els(ALL).forEach(function (e) { if (e.dataset.wli) { e.inert = false; delete e.dataset.wli; } });
    setTimeout(function () { if (!stage.on()) els(ALL).forEach(function (e) { if (e) e.classList.remove('wl-in'); }); }, 800);
  }

  /* ---------- the globe during the introduction: alone, then the rents, then the whole loop ----------
     A layer over the page's own drawing (ISX.globeLayer), so the step stays 00 and nothing is counted as a step taken. */
  function layer(Gd) {
    if (!glOn || !glm || glm === 'all') return;
    Gd.arcs.length = 0; Gd.rings.length = 0; Gd.points.length = 0; Gd.html.length = 0;
    if (glm !== 'rent') return;
    var LL = X.data.LL, C = X.data.C, F = X.flows('rent'), seen2 = {};
    F.forEach(function (f) { var a = LL[f.from], b = LL[f.to]; if (!a || !b) return; var w = .12 + .95 * f.k;
      Gd.arcs.push({ s: a, e: b, color: [U.rgba(C.rent, .13 + .25 * Math.min(1, f.k)), U.rgba(C.rent, .13 + .25 * Math.min(1, f.k))], stroke: Math.max(.45, w * .8), dl: 1, dg: 0, ig: 0, time: 0, from: f.from, to: f.to, track: 1, on: true });
      for (var i = 0; i < 2; i++) Gd.arcs.push({ s: a, e: b, color: [U.rgba(C.rent, .5 + .45 * Math.min(1, f.k * 1.5)), U.rgba('#ffffff', f.k >= .45 ? .98 : .78)], stroke: w * 1.15 + .12, dl: .035 + .03 * f.k, dg: .16 + (i ? .07 : 0), ig: i * .5, time: X.reduce ? 0 : 2600, from: f.from, to: f.to, on: true });
      if (!seen2[f.from]) { seen2[f.from] = 1; Gd.points.push({ ll: a, alt: .02, rad: .45, color: '#ffffff' }); Gd.html.push({ ll: a, alt: .03, el: U.makeLabel(U.NAME(f.from), '', null, 2e5) }); } });
    if (LL.PLAT) { Gd.points.push({ ll: LL.PLAT, alt: .02, rad: .45, color: '#ffffff' }); Gd.html.push({ ll: LL.PLAT, alt: .03, el: U.makeLabel('Platforms', 'hub', null, 1e9) }); }
  }
  if (X.globeLayer) X.globeLayer(layer);
  function gl(m) {
    if (m === glm && glOn) return; var was = glm; glm = m; glOn = !!m;
    if (!X.globe) return; X.renderGlobe(false);
    var pov = m === 'rent' ? (X.steps.filter(function (s) { return s.key === 'rent'; })[0] || {}).pov : (m === 'all' && was === 'rent') || (m !== 'rent' && was === 'rent') ? X.stepPov() : null;
    if (pov) { try { X.globe.pointOfView(pov, X.reduce ? 0 : 1600); } catch (e) { /* the globe may be gone */ } }
  }

  /* ---------- storage ---------- */
  var key = function () { return U.stGet(KEY); };
  function toured() { if (key() !== 'off') U.stSet(KEY, 'toured'); if (ban) dropBan(); }
  var seenL = function () { try { return JSON.parse(U.stGet(SEEN) || '[]'); } catch (e) { return []; } };
  function markL(k) { var a = seenL(); if (a.indexOf(k) < 0) { a.push(k); U.stSet(SEEN, JSON.stringify(a)); } }

  /* ---------- the lines ---------- */
  var figOf = function (k) { var s = X.steps.filter(function (x) { return x.key === k; })[0]; if (!s) return ''; return typeof s.fig === 'function' ? s.fig() : (s.fig || ''); };
  var fill = function (t, k) { return t.replace(/\{fig1\}/g, figOf('rent')).replace(/\{fig\}/g, figOf(k)); };
  function beats() { return D.intro.map(function (b) { return { id: b.id, t: b.t, next: b.next, pages: b.pages.map(function (p) { return { s: fill(p.s, 'all'), on: p.on, cue: p.cue }; }) }; }); }
  var meta = function (b) { return '<b>' + D.n + ' of 05</b> · ' + U.esc(D.tab) + (b && b.t ? ' · ' + U.esc(b.t) : ''); };
  /* where the box stands: at the foot of the frame while the stage is bare; above the route and beside the card once they are there */
  function place(ph) {
    var fr = frame.getBoundingClientRect(), vh = window.innerHeight, rt = $('tabs'), cm = $('cmd');
    var routeIn = shown(rt) && (!stage.on() || rt.classList.contains('wl-in')), cardIn = shown(cm) && (!stage.on() || cm.classList.contains('wl-in'));
    var late = state !== 'tour' || at >= 3 || routeIn;
    if (ph) { var b0 = late && shown(rt) ? Math.max(8, Math.round(vh - rt.getBoundingClientRect().top) + 6) : 8; return { b: b0 }; }
    if (!late) return { b: Math.max(14, Math.round(vh - fr.bottom) + 16), x: Math.round(fr.left + fr.width / 2 - Math.min(1000, fr.width - 56) / 2), w: Math.round(Math.min(1000, fr.width - 56)) };
    var top = shown(rt) ? rt.getBoundingClientRect().top : fr.bottom - 70, cr = shown(cm) && (cardIn || state === 'tour') ? cm.getBoundingClientRect() : null;
    var x = cr && cr.right < fr.left + fr.width * .5 ? Math.round(cr.right + 14) : Math.round(fr.left + 24), w = Math.round(Math.min(1000, fr.right - 24 - x));
    if (w < 560) { x = Math.round(fr.left + 24); w = Math.round(Math.min(1000, fr.width - 48)); }
    return { b: Math.max(14, Math.round(vh - top) + 10), x: x, w: w };
  }

  /* ---------- the introduction ---------- */
  function welcome() { if (X.view !== 'map' || state === 'tour') return false; if (X.tray && X.tray.close) X.tray.close(); X.emit('welcome', { act: 'open', at: 0 }); return start(stage.on()); }
  function glOf(i, f) { return i <= 0 ? (f.indexOf('same') >= 0 ? 'all' : 'none') : i === 1 ? (f.indexOf('rent') >= 0 ? 'rent' : 'all') : i === 2 ? (f.indexOf('loop') >= 0 ? 'all' : 'rent') : 'all'; }   /* alone; the loop he names; the rents alone; the whole loop */
  function start(fromBare) {
    if (X.view !== 'map') { X.setView('map'); setTimeout(function () { start(fromBare); }, 260); return true; }
    if (!N || !D) { leaveAll(); return false; }
    if (X.opening && X.opening.on) X.opening.end();
    if (X.enter && X.enter.on) X.enter.close();
    if (X.tray && X.tray.close) X.tray.close();
    if (X.sel.iso) X.select(null);
    X.stopPlay(); if (X.step !== 0) X.setStep(0);
    clearTimeout(lineT); N.chipOff('map');
    if (!fromBare) { back = document.activeElement && document.activeElement !== document.body ? document.activeElement : null; stage(); }
    if (ban) dropBan();
    state = 'tour'; at = 0; gl('none');
    N.open({ id: 'map', who: D.who, beats: beats(), meta: meta, place: place, endLabel: D.end, skip: 'Skip the introduction',
      onBeat: function (i, dir) { at = i; if (i >= 2) bring('legend', null); if (i >= 3) bring('figures', null); gl(glOf(i, [])); X.emit('welcome', { act: 'stop', at: i + 1 }); lift(); },
      onCue: function (i, names, pi, all) { names.forEach(function (n) { if (G[n]) bring(n, 'wl-pop'); if (n === 'tabs') ORDER.forEach(function (k) { bring(k, 'wl-pop'); }); }); gl(glOf(i, all)); lift(); },
      onEnd: function (how) { if (how === 'done') done(); else if (how === 'skip') skipTour(); else leaveAll(); } });
    return true;
  }
  function lift() { if (!sheet()) return; requestAnimationFrame(function () { var b = document.getElementById('isx-nrb'); if (b && !b.hidden) { root.classList.add('wl-lift'); root.style.setProperty('--wl-sheet', Math.round(b.getBoundingClientRect().height + 8) + 'px'); } }); }
  function unlift() { root.classList.remove('wl-lift'); root.style.removeProperty('--wl-sheet'); }
  function finish(how) { toured(); state = 'done'; at = -1; glOn = false; glm = null; if (X.globe) X.renderGlobe(false); unlift(); unstage(how); showChip(); }
  /* “Start the loop”: the introduction is taken; step 01, and the route's own button lit */
  function done() {
    finish(null); X.emit('welcome', { act: 'done', at: D.intro.length + 1 });
    markL('rent');   /* he has just said where it starts: step 01's line is not said again by itself */
    X.stopPlay(); if (X.sel.iso) X.select(null); X.setStep(1);
    var z = (X.route && X.route.next && X.route.next('circuit')) || $('t-next'); if (z && shown(z)) { z.classList.add('nrb-lit'); setTimeout(function () { z.classList.remove('nrb-lit'); }, 5000); }
    focusMap();
  }
  function skipTour() {
    var was = at + 1; finish('wl-fade'); X.emit('welcome', { act: 'skip', at: was });
    var f = back && back.isConnected && shown(back) ? back : null; back = null;
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } } else focusMap();
  }
  function leaveAll() { state = 'done'; at = -1; glOn = false; glm = null; unlift(); unstage('wl-fade'); X.emit('welcome', { act: 'skip', at: 0 }); focusMap(); }
  function focusMap() { setTimeout(function () { var z = (X.route && X.route.next && X.route.next('circuit')) || $('t-next'); if (z && shown(z)) { try { z.focus({ preventScroll: true }); } catch (e) { /* ignore */ } } }, X.reduce ? 0 : 60); }

  /* ---------- the chip, and a step's line ---------- */
  function showChip() {
    if (!N || !D || off()) return;
    N.chip({ id: 'map', who: D.who, host: frame, label: D.chip, title: 'What Max has to say about this step', onPress: function () { line(X.step, true); } });
  }
  /* the line that belongs to a step: asked for (the chip), or said once by itself on the first visit to the step */
  function line(i, asked) {
    if (!N || !D || X.view !== 'map' || state === 'tour') return false;
    var s = X.steps[i], k = s && s.key, L = k && D.steps[k];
    if (!asked && (!L || !L.unprompted || off() || seenL().indexOf(k) >= 0)) return false;
    var t = L ? fill(L.s, k) : D.none.s; if (L) markL(k);
    N.say({ id: 'map', who: D.who, s: t, place: place, next: 'Carry on', keepFocus: !asked,
      meta: function () { return '<b>' + (s && s.n ? s.n : '') + '</b>' + (s && s.t ? ' · ' + U.esc(s.t) : ''); } });
    X.emit('welcome', { act: 'line', at: i });
    return true;
  }
  X.on('step', function (i) {
    clearTimeout(lineT); if (state === 'tour') return;
    if (N && N.on === 'map' && N.mode === 'line') N.close('close');
    lineT = setTimeout(function () { if (X.step === i && X.view === 'map' && !(X.enter && X.enter.on) && !X.intro && !root.classList.contains('op-on')) line(i, false); }, X.reduce ? 200 : 900);
  });

  /* ---------- the deep link's offer ---------- */
  function offer() {
    if (ban || key() || U.stGet('isx-tips-sim') === 'off' || X.view !== 'map') return;   /* EN-1: on the Circuit only; the other tabs have introductions of their own */
    ban = document.createElement('div'); ban.className = 'wl-ban'; ban.id = 'isx-wlban'; ban.setAttribute('role', 'region'); ban.setAttribute('aria-label', 'New here?');
    ban.innerHTML = '<span>New here?</span><button type="button" class="wl-bgo" data-wb="go">Play the introduction</button><button type="button" class="wl-bx" data-wb="x" aria-label="Hide this offer">×</button>';
    frame.appendChild(ban); placeBan();
    ban.addEventListener('click', function (e) { var b = e.target.closest('[data-wb]'); if (!b) return; var go1 = b.dataset.wb === 'go'; dropBan(); if (go1) start(false); });
  }
  /* under the header, at the right end of the tab bar (the left holds each tab's own kicker line); centred on phones */
  function placeBan() {
    if (!ban) return;
    var h = frame.querySelector('.hud-top'), st = $('strip') || h, fr = frame.getBoundingClientRect(), hb = h ? h.getBoundingClientRect() : null, sb = st && shown(st) ? st.getBoundingClientRect() : null;
    ban.style.top = Math.round((hb ? hb.bottom - fr.top : 70) + 10) + 'px';
    if (sheet() || !sb) { ban.style.left = ''; ban.style.transform = ''; return; }
    ban.style.transform = 'none'; ban.style.left = Math.round(Math.max(12, sb.right - fr.left - ban.offsetWidth)) + 'px';
  }
  function dropBan() { if (ban) { ban.remove(); ban = null; } }

  root.addEventListener('click', function (e) { var b = e.target.closest('[data-wl-tour]'); if (!b) return; e.preventDefault(); start(false); });
  window.addEventListener('resize', function () { placeBan(); });
  X.on('view', function (v) {
    if (v === 'map') { if (state !== 'tour' && state !== 'bare') showChip(); if (mode === 'banner') setTimeout(offer, 600); return; }
    if (ban) dropBan();
    clearTimeout(lineT);
    if (N && N.on === 'map') { if (state === 'tour') { N.close('skip'); } else N.close('close'); }
    if (state === 'tour') { state = 'done'; at = -1; glOn = false; glm = null; }
    unlift(); unstage(null);
  });

  /* ---------- when ---------- */
  function begin() {
    if (state !== 'bare') return;
    if (X.view !== 'map') { unstage(null); state = 'off'; return; }
    welcome();
  }
  if (mode === 'stage') {
    els(ALL).forEach(hide);   /* inert from the start: focus never lands on what is not there */
    var go1 = function () { if (!(X.opening && X.opening.wait('circuit', begin))) begin(); };
    /* the fly-in plays first; a press during it jumps to its end, and the introduction follows */
    if (root.classList.contains('op-c') && !(X.opening && X.opening.on)) setTimeout(go1, 60); else go1();
  } else {
    if (mode === 'banner') setTimeout(offer, 900);
    if (X.view === 'map') setTimeout(showChip, 600);
  }
  /* the help menu's item (it was “Take the 1-minute tour”) */
  setTimeout(function () { var tb = $('tourb'); if (tb) { var tl = tb.querySelector('span'); if (tl) tl.textContent = 'Play the introduction'; tb.setAttribute('aria-label', 'Play the introduction to the Circuit'); } }, 0);

  /* the seam; ISX.tour is the old Circuit tour's */
  X.welcome = {
    get state() { return state; }, get at() { return at + 1; }, get staged() { return stage.on(); },
    start: function () { return start(false); }, skip: function () { if (state === 'tour' && N) N.skip(); }, welcome: welcome, offer: offer, line: line,
    get stops() { return D ? beats().map(function (b) { return { h: b.t, p: b.pages.map(function (p) { return p.s; }).join(' '), at: [] }; }) : []; },
    parts: PARTS.map(function (p) { return p.slice(); }), groups: ORDER.slice(),
    copy: function () { return { intro: D ? beats() : [], steps: D ? Object.keys(D.steps).map(function (k) { return { key: k, s: fill(D.steps[k].s, k), unprompted: D.steps[k].unprompted }; }) : [] }; }
  };
  X.tour = { open: function () { return start(false); }, close: function () { if (state === 'tour' && N) N.skip(); }, get on() { return state === 'tour'; }, get at() { return at; } };
})();
