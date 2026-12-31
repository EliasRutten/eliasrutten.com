/* The Imperial Stack v2 · welcome.js: the first visit to the Circuit.
   27 Dec 2026 (round first-visit; agreed 24 Dec: “the introduction screen should remain”, the dashboard first explains the thesis, then the choice):
   THE OPENING replaces the tour of the interface (18 Nov, six stops). One minute, five moments, on the live globe with nothing else on screen:
     1 what the world pays · 2 the rents pay for the AI build-out · 3 so the dollar rests on US profits · 4 Washington keeps the loop turning ·
     5 whoever runs the loop can shut others out (Pax Silica),
   and then two choices (30 Dec 2026, Elias): get guided through the whole thesis (Max's story), or explore on one's own. The latter first offers four
   questions, one for each other tab (state 'doors', ISX.welcome.asking), or the map.
   OPENING-2 (30 Dec 2026, Elias's yes to the proposal): first the stakes, then the loop, then the power. The guided thesis is a quiet line under every moment.
   The loop is built up: each moment adds its own flows to those before it (a globe layer that replaces the step's own while the opening is on), so it
   closes in front of the reader. The figures are the map's own, read from its live row, its steps and its country list, never typed twice.
   THE PRELUDE (30 Dec 2026, Elias: begin more calmly, first the globe with all its flows): at the site's front the globe fades in with every flow of the
   overview, in the middle of the screen; three large lines follow one another (K.pre); then the globe glides to its place and the first moment begins.
   About 20 seconds, state 'pre'; Next, a press on the globe, → or Enter goes on; Skip goes to the choice.
   It plays by itself, 12 seconds a moment, and can be paused; Next, Back and the five bars move it by hand; “Skip to the map” is always there.
   Under reduced motion it does not play by itself and nothing glides. Keys: → or Enter next, ← back, P pause, Esc skip.
   One size: the text keeps the height of its longest moment, so nothing jumps, and the globe gets exactly the room the text leaves (no scrolling
   at 360 × 740; checked down to 360 × 560).
   When it shows: at the plain address, every time (30 Dec 2026: the site starts with the thesis); on #circuit, once (isx-intro 'toured' after it ends, is skipped or a door is taken; 'off'
   is the reader's “Don't show this again” from a tab's entry screen). Not for a reader who has finished Max's story (imperial-stack:story): he has told it.
   A link into the map gets one line that offers it. The “?” menu and the line under the globe play it again. “#replay” clears the key.
   The bare map (class wl-stage, set at boot before the first paint) and the fly-in (v2/opening.js) are as they were.
   Seam: ISX.welcome { state, at, film, start(moment), skip(), doors(), moments, copy() }; ISX.tour (the old name) plays the opening.
   Bus event: welcome { act, at }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var U = X.util, root = X.root, $ = X.$, frame = $('frame'), esc = U.esc, KEY = 'isx-intro';
  var mode = window.__isxWelcome || null;                 /* 'stage' | 'banner' | null, decided at boot */
  var phone = function () { return window.innerWidth < 761 || window.innerHeight < 501; };
  var via = false, state = mode === 'stage' ? 'bare' : 'off', at = -1, film = null, ban = null, back = null, paused = false, clock = null, N = 5, SEC = 12;

  /* 29 Dec 2026: come from Max's box on the opening screen (story/app.js, goStory): Skip goes to the two choices, not to the map */
  try { var tv = +sessionStorage.getItem('isx-via'); sessionStorage.removeItem('isx-via'); via = !!tv && Date.now() - tv < 60000; } catch (e) { /* Skip goes to the map */ }
  if (window.__isxFront) via = true;   /* the site's front: Skip goes to the choice */
  function skip() { if (via && (state === 'film' || state === 'pre')) { doors(); return; } leave('skip'); }

  /* ---------- the interface, held back while the opening is on ---------- */
  var ALL = ['#isx-cmd', '#isx-tabs', '#isx-mstep', '#isx-legbox', '#isx-zoom', '#isx-mapmodes', '#isx-hint', '#isx-mapnote', '#isx-rkick', '#isx-ph-wheel',
    '#isx-resbar', '#isx-vchip', '#isx-trays', '#isx-strip', '.hud-top .seg', '#isx-ph-pickb', '#isx-tgl', '#isx-dock', '#isx-b4row', '.hud-top .er-ps', '.hud-top .kl',
    '#isx-help', '#isx-tourb', '#isx-storyb', '#isx-mis', '.rd3-lkb', '.rd3-lk', '#rd-btn'];
  var els = function (sels) { var out = []; sels.forEach(function (q) { root.querySelectorAll(q).forEach(function (e) { out.push(e); }); }); return out; };
  var shown = function (e) { return !!e && e.getClientRects().length > 0; };

  /* ---------- the copy (drafts for Elias; most of it is the map's own text, shortened) ---------- */
  var live = function (id) { return ((X.live && X.live.resbar) || []).filter(function (r) { return r.id === id; })[0] || {}; };
  var val = function (v) { return typeof v === 'function' ? v() : v; };
  var C = X.data.C, GOLD = C.dollar, PINK = C.rent, STATE = '#ffd27a';
  function europe() { var F = X.flows('rent'), t = F.reduce(function (a, f) { return a + (f.v || 0); }, 0), e = F.filter(function (f) { return f.from === 'R_EUR'; })[0]; return t && e ? Math.round(e.v / t * 100) : 46; }
  var K = {
    k: 'The argument in one minute',
    names: ['Rents', 'Build-out', 'US profits', 'Washington', 'Power'],
    pre: ['This is what our global monetary and trading system looks like', '… and it now runs on artificial intelligence',
      'America has tied its allies, their savings and the global economy to a single bet on AI'],   /* his words: 30 Dec 2026, and the subtitle of “It’s War, but No One Sees It” */
    skip: via ? 'Skip to the choice' : 'Skip to the map', next: 'Next', back: 'Back', pause: 'Pause', play: 'Play',
    h: 'This is how America finances its imperial stack – and how the imperial stack keeps the dollar afloat.',
    where: 'Where do you want to go from here?',
    fn: 'Every figure is dated and sourced on the map. Work in progress: small mistakes and bugs may still be there, but the general thesis holds.',
    guide: ['Prefer a guide?', 'Take the whole thesis with Max'],   /* in place of the sentence before the first moment (his choice, 30 Dec 2026) */
    ask: 'What do you want to know first?', askp: 'Each question opens its own part of the site.', map: 'Go straight to the map',
    again: 'Watch again', offer: 'See the argument in one minute'
  };
  var PAX = Object.keys(X.data.CTY).filter(function (k) { return X.data.CTY[k].pax; });
  var MOM = [
    { h: 'It starts with what the world pays.', p: 'Users, firms and governments abroad pay US platforms for search, ads, app stores, software, cloud, AI models and card payments.',
      f: function () { return val(X.steps[1].fig); }, u: function () { return 'of foreign revenue in their latest fiscal year, ' + europe() + '% of it from Europe'; }, c: PINK, eur: true, pov: [32, -48, 1.75], ph: [30, -48, 1.75] },
    { h: 'The rents pay for the AI build-out.', p: 'Big Tech turns the rents into data centres. Much of the money leaves the US as orders for factories in Taiwan, Mexico, Korea and Southeast Asia.',
      f: function () { return live('capex').v || val(X.steps[2].fig); }, u: 'planned for 2026 by Amazon, Alphabet, Microsoft and Meta', c: C.goods, on: ['TWN', 'MEX', 'KOR', 'VNM', 'THA', 'MYS', 'JPN', 'SGP', 'PHL'], pov: [36, 176, 1.95], ph: [34, 176, 1.95] },
    { h: 'So the dollar now rests on US profits.', p: 'The allies who build the hardware put their surpluses into US shares, which are claims on those profits.',
      f: function () { return val(X.steps[0].fig); }, u: 'of US shares held abroad, against $9.3tn of Treasuries (mid-2026)', c: GOLD, on: ['JPN', 'KOR', 'TWN', 'SGP', 'AUS', 'NOR', 'NLD', 'DEU', 'SWE', 'DNK', 'FRA'], pov: [55, -156, 2.25], ph: [55, -156, 2.1] },
    { h: 'Washington keeps the loop turning.', p: 'Foreign central banks are selling US debt. So Washington manufactures demand for it and keeps the bond market calm, and the build-out can borrow cheaply.',
      f: function () { return live('off').v || val(X.steps[8].fig); }, u: function () { return 'in Treasuries held by foreign central banks, ' + (live('off').d || 'Aug 2025 → Aug 2026').replace(' → ', ' to '); }, c: STATE, on: ['USA'], pov: [48, -78, 2.05], ph: [46, -80, 2.1] },
    { h: 'Whoever runs the loop can shut others out.', p: 'Washington decides who gets the chips, the cloud and the dollars. Pax Silica binds the allies and throws up a “silicon curtain” against China.',
      f: function () { return String(PAX.length + 1); }, u: 'signatories of Pax Silica, the US-led alliance for chips and AI, by 23 October 2026', c: STATE, on: PAX.concat(Object.keys(X.data.CTY).filter(function (k) { return X.data.CTY[k].eu; })), pov: [44, 62, 2.05], ph: [42, 62, 2.05] }
  ];
  var IMG = '/imperial-stack/story/img/', STORY = '/imperial-stack/story/#begin';
  var DOORS = [
    { k: 'max', img: 'max-2.jpg', t: 'Get guided through the whole thesis', l: 'In ten steps, told by Max Moat, a tech tycoon with a jet. Beginners and experts alike will learn from it.', m: 'Story mode · about 20 minutes', href: STORY },
    { k: 'own', t: 'Explore on my own', l: 'Start from one of four questions, or go straight to the live globe with every flow, figure and source.', m: 'The map and its tabs' }
  ];

  /* 31 Dec 2026: a reader who left Max half way goes on where they were (story/app.js, PLACE; v2/back.js) */
  var PL = window.ISXBACK && ISXBACK.place(); if (PL) { STORY = DOORS[0].href = ISXBACK.href; DOORS[0].t = 'Go on with Max'; DOORS[0].m = 'You were at ' + ISXBACK.where(PL); }

  /* the way into the other tabs: each answers one question */
  var ASKS = [
    { v: 'profit', t: 'How did this order come about?', m: 'The order' },
    { v: 'fin', t: 'How does Washington keep it running?', m: 'The imperial machinery' },
    { v: 'story', t: 'What happens when it is used as a weapon?', m: 'The imperial arm' },
    { v: 'arm', t: 'Who is behind it?', m: 'The elite network' }
  ];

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
  function unstage(how) {   /* everything at once, then the class goes */
    if (!stage.on()) return;
    els(ALL).forEach(function (e) { show(e, how); });
    root.classList.remove('wl-stage');
    els(ALL).forEach(function (e) { if (e.dataset.wli) { e.inert = false; delete e.dataset.wli; } });
    setTimeout(function () { if (!stage.on()) els(ALL).forEach(function (e) { if (e) e.classList.remove('wl-in'); }); }, 800);
  }

  /* ---------- storage ---------- */
  var key = function () { return U.stGet(KEY); };
  function toured() { if (key() !== 'off') U.stSet(KEY, 'toured'); dropBan(); }

  /* ---------- the globe: only what the moment speaks of ---------- */
  var on = function () { return state === 'pre' || state === 'film' || state === 'doors'; };
  function arc(G, a, b, k, c) {
    var LL = X.data.LL; if (!LL[a] || !LL[b]) return;
    G.arcs.push({ s: LL[a], e: LL[b], color: [U.rgba(c, .3), U.rgba(c, .3)], stroke: (.12 + .95 * k) * .8, dl: 1, dg: 0, ig: 0, time: 0, label: '', from: a, to: b, track: 1, on: true });
  }
  function flowsOf(key, n, lo, hi) { var F = X.flows(key).filter(function (f) { return f.v; }).sort(function (a, b) { return b.v - a.v; }).slice(0, n), m = F.length ? F[0].v : 1; return F.map(function (f) { return { from: f.from, to: f.to, v: f.v, k: lo + (hi - lo) * f.v / m }; }); }
  function holders(n) { var F = X.data.HOLD5.filter(function (r) { return r[2] === 'own' && r[0] !== 'CAN' && r[0] !== 'CHN' && X.data.LL[r[0]]; }).slice(0, n), m = F[0][1]; return F.map(function (r) { return { from: r[0], to: 'NYC', v: r[1], k: .3 + .6 * r[1] / m }; }); }
  X.globeLayer(function (G) {
    if (!on() || X.view !== 'map') return;
    if (state === 'pre') { G.html.length = 0; return; }   /* the overview's own flows, all of them, without names */
    var M = MOM[state === 'doors' ? N - 2 : at], LL = X.data.LL, small = phone(); if (!M) return;
    ['arcs', 'html', 'points', 'rings'].forEach(function (k) { G[k].length = 0; });
    G.step = { key: 'opening', c: M.c };
    var lab = function (ll, t, v, cls, alt, pri) { G.html.push({ ll: ll, alt: alt || .03, el: U.makeLabel(t, cls || '', v || null, pri || 1e6) }); };
    var hub = function (k, t, c, ll) { lab(ll || LL[k], t, null, 'hub', .03, 1e9); G.points.push({ ll: LL[k], alt: .02, rad: .5, color: '#ffffff' }); if (!X.reduce) G.rings.push({ ll: LL[k], color: c || '#ffffff', r: 4, speed: 1.2, period: 1900 }); };
    var i = state === 'doors' ? N - 2 : at, name = function (F, side, ks) { F.forEach(function (f) { if (ks.indexOf(f[side]) >= 0) lab(LL[f[side]], U.NAME(f[side]), null, '', .03, f[side] === 'TWN' ? 3e6 : f[side] === 'KOR' ? 2e6 : 1e6 + f.v); }); };
    var R = flowsOf('rent', i ? 6 : 9, .28, i ? .8 : 1), O = flowsOf('capex', 8, .22, i === 1 ? 1 : .75), H = holders(i === 2 ? 16 : 9);   /* what was drawn before steps back a little; it never goes */
    R.forEach(function (f) { arc(G, f.from, f.to, f.k, PINK); if (!i) lab(LL[f.from], U.NAME(f.from), U.fmtBn(f.v), '', .03, 1e6 + f.v); });
    if (i > 0) O.forEach(function (f) { arc(G, f.from, f.to, f.k, C.goods); });
    if (i > 1) H.forEach(function (f) { arc(G, f.from, f.to, f.k, GOLD); });
    if (i === 1) name(O, 'to', ['TWN', 'VNM', 'KOR', 'MEX', 'THA']);
    if (i === 2) name(H, 'from', ['TWN', 'KOR', 'JPN', 'NOR', 'AUS', 'DEU', 'NLD']);
    hub('PLAT', 'Silicon Valley', i ? null : PINK);
    if (i > 1) hub('NYC', 'Wall Street', i === 2 ? GOLD : null, i > 2 ? [45.5, -64] : null);
    if (i > 2) { arc(G, 'NYC', 'PLAT', .9, GOLD); arc(G, 'DC', 'NYC', 1, STATE); hub('DC', 'Washington', STATE, [34, -70]); }   /* the two names stand out at sea, each beside its own point */
  });
  /* which countries carry the moment's colour (v2/look/globe.js reads this) */
  var EUR = 'NOR FRA SWE POL AUT HUN ROU LTU LVA EST DEU BGR GRC HRV CHE LUX BEL NLD PRT ESP IRL ITA DNK GBR SVN FIN SVK CZE CYP ISL MLT'.split(' ');
  function look() { if (state === 'pre') { film = null; return; } var M = MOM[state === 'doors' ? N - 2 : at]; film = on() && M ? { c: M.c, on: M.eur ? EUR : M.on } : null; }
  function aim(ms) { if (state === 'pre') return; var M = MOM[state === 'doors' ? N - 2 : Math.max(0, at)]; aimAt(phone() ? M.ph : M.pov, M.min, ms); }
  function aimAt(P, min, ms) {
    var g = X.globe; if (!g) return;
    var h = $('globe').getBoundingClientRect(), asp = h.width / Math.max(1, h.height), k = asp < .95 ? .95 / asp : 1;
    var v = { lat: P[0], lng: P[1], altitude: Math.max(min || 0, (1 + P[2]) * k - 1) };
    window.__rdPov = v;   /* the look, should it start late, keeps this view */
    try { g.controls().autoRotate = false; g.pointOfView(v, X.reduce ? 0 : ms); } catch (e) { /* no globe: the words stand alone */ }
  }
  function paint(ms) {
    look();
    try { X.renderGlobe(false); X.repaint(); if (on() && X.globe && X.globe.pathsData().length) X.globe.pathsData([]); } catch (e) { /* no globe */ }
    if (ms != null) aim(ms);
  }

  /* ---------- the panel ---------- */
  var el = null, q = function (s) { return el.querySelector(s); };
  var ic = { pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M5 12h14M13 6l6 6-6 6"/>' };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[k] + '</svg>'; };
  function momHTML(i) { var M = MOM[i]; return '<h2>' + esc(M.h) + '</h2><p class="fv-p">' + esc(M.p) + '</p><p class="fv-f" style="--c:' + M.c + '"><b>' + esc(val(M.f)) + '</b><span>' + esc(val(M.u)) + '</span></p>'; }
  function doorHTML(D) {
    var pic = D.img ? '<span class="fv-pic"><img src="' + IMG + D.img + '" alt="" decoding="async"></span>' : '<span class="fv-pic fv-gl">' + '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>' + '</span>';
    var body = pic + '<span class="fv-dt"><b>' + esc(D.t) + '</b><span>' + esc(D.l) + '</span><small>' + esc(D.m) + '</small></span><i aria-hidden="true">' + svg('next') + '</i>';
    return D.href ? '<a class="fv-door fv-' + D.k + '" data-fd="' + D.k + '" href="' + D.href + '">' + body + '</a>' : '<button type="button" class="fv-door fv-' + D.k + '" data-fd="' + D.k + '">' + body + '</button>';
  }
  function build() {
    if (el) return;
    el = document.createElement('section'); el.className = 'fv'; el.id = 'isx-fv'; el.tabIndex = -1; el.setAttribute('aria-label', K.k); el.hidden = true;
    el.innerHTML = '<div class="fv-pre" hidden><p></p><div><button type="button" class="fv-skip" data-fa="skip">' + esc(K.skip) + '</button><button type="button" class="fv-next" data-fa="next">' + K.next + svg('next') + '</button></div></div><div class="fv-in"><div class="fv-film"><p class="fv-k">' + esc(K.k) + '</p>'
      + '<div class="fv-bars" role="group" aria-label="The five moments">' + K.names.map(function (n, i) { return '<button type="button" data-fm="' + i + '" aria-label="' + (i + 1) + ' of 5: ' + esc(n) + '"><i><i></i></i><span>' + esc(n) + '</span></button>'; }).join('') + '</div>'
      + '<div class="fv-say"><div class="fv-now"></div><div class="fv-size" aria-hidden="true"></div></div>'
      + '<div class="fv-ctl"><button type="button" class="fv-skip" data-fa="skip">' + esc(K.skip) + '</button><span></span><button type="button" class="fv-ib" data-fa="pause"></button><button type="button" class="fv-ib" data-fa="back" aria-label="' + K.back + '">' + svg('back') + '</button><button type="button" class="fv-next" data-fa="next">' + K.next + svg('next') + '</button></div><a class="fv-guide" href="' + STORY + '" data-fd="max">' + esc(K.guide[0]) + ' <u>' + esc(K.guide[1]) + '</u></a></div>'
      + '<div class="fv-ask" hidden><h2 tabindex="-1">' + esc(K.ask) + '</h2><p class="fv-q">' + esc(K.askp) + '</p><div class="fv-list">' + ASKS.map(function (A) { return '<button type="button" class="fv-door fv-qu" data-fq="' + A.v + '"><span class="fv-dt"><b>' + esc(A.t) + '</b><small>' + esc(A.m) + '</small></span><i aria-hidden="true">' + svg('next') + '</i></button>'; }).join('') + '</div>'
      + '<div class="fv-ctl"><button type="button" class="fv-skip" data-fa="unask">' + K.back + '</button><span></span><button type="button" class="fv-next" data-fa="map">' + esc(K.map) + svg('next') + '</button></div></div>'
      + '<div class="fv-doors" hidden><p class="fv-k">The loop closes</p><h2 tabindex="-1">' + esc(K.h) + '</h2><p class="fv-q">' + esc(K.where) + '</p><div class="fv-list">' + DOORS.map(doorHTML).join('') + '</div>'
      + '<p class="fv-fn">' + esc(K.fn) + '</p><button type="button" class="fv-skip fv-again" data-fa="again">' + svg('back') + esc(K.again) + '</button></div></div>'
      + '<div class="fv-live" aria-live="polite"></div>';
    frame.appendChild(el);
    var dk = document.createElement('i'); dk.className = 'fv-dark'; dk.id = 'isx-fvdark'; dk.setAttribute('aria-hidden', 'true'); frame.appendChild(dk);
    q('.fv-size').innerHTML = MOM.map(function (M, i) { return '<div>' + momHTML(i) + '</div>'; }).join('');   /* the longest of the five gives the text its height */
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button, a'); if (!b) return;
      if (b.dataset.fm != null) { go(+b.dataset.fm); return; }
      if (b.dataset.fd) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); door(b.dataset.fd); return; }
      if (b.dataset.fq) { question(b.dataset.fq); return; }
      var a = b.dataset.fa; if (a === 'map') leave('own'); else if (a === 'unask') ask(false); else if (a === 'skip') skip(); else if (a === 'next') next(); else if (a === 'back') prev(); else if (a === 'pause') hold(!paused); else if (a === 'again') { hold(false); go(0); }
    });
    /* one sideways swipe is one press */
    var x0 = null, y0 = 0;
    frame.addEventListener('touchstart', function (e) { if (!on()) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    frame.addEventListener('touchend', function (e) { if (!on() || x0 == null) return; var d = state === 'pre' ? 0 : e.changedTouches[0].clientX - x0, v = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(d) < 48 || Math.abs(v) > Math.abs(d)) return; if (d < 0) { if (state === 'film') next(); } else prev(); }, { passive: true });
  }
  /* the globe takes the room the words leave: above them on a phone, to their right elsewhere */
  function seat() {
    if (!el || el.hidden) return; var g = $('globe'), gb = g.parentElement.getBoundingClientRect(), hud = frame.querySelector('.hud-top').getBoundingClientRect(), fr = frame.getBoundingClientRect();
    if (state === 'doors' && phone()) return;   /* the doors come up over the globe: it keeps its size, so nothing on it jumps */
    var r = q('.fv-in').getBoundingClientRect(), T = hud.bottom, B, L, R = fr.right;
    if (phone() && window.innerHeight > 500) { B = r.top + 6; L = fr.left; } else { B = Math.min(fr.bottom, window.innerHeight) - 8; L = Math.min(r.left + Math.min(r.width, 470) - 40, fr.left + fr.width * .45); }
    [['inset', 'auto'], ['top', Math.round(T - gb.top) + 'px'], ['left', Math.round(L - gb.left) + 'px'], ['width', Math.round(R - L) + 'px'], ['height', Math.round(Math.max(160, B - T)) + 'px'], ['transform', 'none']].forEach(function (p) { g.style.setProperty(p[0], p[1], 'important'); });
  }
  function unseat() { var g = $('globe'); ['inset', 'top', 'left', 'width', 'height', 'transform', 'right', 'bottom'].forEach(function (k) { g.style.removeProperty(k); }); }

  /* ---------- the clock: the bar that fills is the time that is left ---------- */
  function tick() {
    if (clock) { clock.onfinish = null; clock.cancel(); clock = null; }
    var bars = el.querySelectorAll('.fv-bars button');
    [].forEach.call(bars, function (b, i) { b.classList.toggle('is-done', i < at); b.classList.toggle('is-now', i === at); if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    var pb = q('[data-fa="pause"]'); pb.hidden = !!X.reduce; pb.innerHTML = svg(paused ? 'play' : 'pause'); pb.setAttribute('aria-label', paused ? K.play : K.pause);
    if (X.reduce || state !== 'film') return;
    var fill = bars[at].querySelector('i i'); if (!fill.animate) return;
    clock = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: SEC * 1000, fill: 'both' });
    clock.onfinish = function () { if (state === 'film' && !paused) next(); };
    if (paused || document.hidden) clock.pause();
  }
  function hold(v) { paused = v; if (clock) { if (v) clock.pause(); else clock.play(); } var pb = el && q('[data-fa="pause"]'); if (pb) { pb.innerHTML = svg(v ? 'play' : 'pause'); pb.setAttribute('aria-label', v ? K.play : K.pause); } }
  document.addEventListener('visibilitychange', function () { if (clock && state === 'film' && !paused) { if (document.hidden) clock.pause(); else clock.play(); } });

  /* ---------- the prelude ---------- */
  var preT = 0, preI = -1, PRE = [[2600, 5200], [700, 4400], [700, 6000]];   /* for each line: the wait before it, and how long it stands */
  function preWait(ms, fn) { clearTimeout(preT); preT = setTimeout(function again() { if (state !== 'pre') return; if (document.hidden) { preT = setTimeout(again, 400); return; } fn(); }, ms); }
  function preSay(i) {
    if (i >= K.pre.length) { go(0); return; }
    preI = i; var t = q('.fv-pre p'); t.textContent = K.pre[i]; t.classList.add('on'); q('.fv-live').textContent = K.pre[i];
    preWait(PRE[i][1], preNext);
  }
  function preNext() {   /* the line falls away, then the next one, or the first moment */
    var i = preI + 1; q('.fv-pre p').classList.remove('on');
    if (i >= K.pre.length) { preWait(X.reduce ? 0 : 650, function () { go(0); }); return; }
    preI = i - 1; preWait(X.reduce ? 0 : i ? PRE[i][0] : 0, function () { preSay(i); });
  }
  function mid() { var g = $('globe'), b = g.getBoundingClientRect(), f = frame.getBoundingClientRect(); if (phone() && window.innerHeight > 500) return; g.style.setProperty('transform', 'translateX(' + Math.round(f.left + f.width / 2 - (b.left + b.width / 2)) + 'px)', 'important'); }
  function prelude() {
    state = 'pre'; at = -1; preI = -1; root.classList.add('fv-prel'); q('.fv-pre').hidden = false; mid();
    look(); try { X.renderGlobe(false); X.repaint(); } catch (e) { /* no globe */ }
    aimAt(phone() ? [26, -52, 1.75] : [28, -56, 1.8], 0, 0);
    var n = 0; (function up() {   /* dark until every flow is there (6 s at most) */
      if (state !== 'pre') return;
      var ok = false; try { ok = !X.globe || X.globe.arcsData().length > 8; } catch (e) { ok = true; }
      if (!ok && ++n < 40) { setTimeout(up, 150); return; }
      setTimeout(function () { root.classList.remove('fv-hush'); if (state !== 'pre') return; mid(); try { var c = X.globe.controls(); c.autoRotate = !X.reduce; } catch (e) { /* no globe */ } preWait(PRE[0][0], function () { preSay(0); }); }, 250);
    })();
    X.emit('welcome', { act: 'prelude', at: 0 });
  }
  function preEnd() { clearTimeout(preT); if (el) q('.fv-pre').hidden = true; root.classList.remove('fv-hush'); if (!root.classList.contains('fv-prel')) return; $('globe').style.setProperty('transform', 'none', 'important'); setTimeout(function () { root.classList.remove('fv-prel'); }, X.reduce ? 0 : 1500); }

  /* ---------- a moment ---------- */
  function go(i) {
    if (i < 0) return; if (i >= N) { doors(); return; }
    var was = state; state = 'film'; at = i; if (was === 'pre') preEnd();
    q('.fv-doors').hidden = true; q('.fv-ask').hidden = true; q('.fv-film').hidden = false; el.classList.remove('is-doors');
    var now = q('.fv-now'); now.innerHTML = momHTML(i); if (!X.reduce) { now.classList.remove('in'); void now.offsetWidth; now.classList.add('in'); }
    q('[data-fa="back"]').disabled = i === 0;
    if (was === 'doors') seat();
    paint(was === 'bare' || was === 'off' ? 1400 : 2200); tick();
    q('.fv-live').textContent = (i + 1) + ' of 5. ' + now.textContent.replace(/([.a-z])([A-Z$~−])/g, '$1 $2');
    X.emit('welcome', { act: 'stop', at: i + 1 });
  }
  function next() { if (state === 'pre') { if (preI < 0 || !q('.fv-pre p').classList.contains('on')) { clearTimeout(preT); preSay(preI + 1); } else preNext(); } else if (state === 'film') go(at + 1); }
  function prev() { if (state === 'doors') { if (asking()) ask(false); else go(N - 1); } else if (state === 'film' && at > 0) go(at - 1); }
  function doors() {
    if (state === 'doors') return; if (state === 'pre') preEnd(); state = 'doors'; at = N; toured();
    if (clock) { clock.onfinish = null; clock.cancel(); clock = null; }
    var kb = el.contains(document.activeElement);
    q('.fv-film').hidden = true; q('.fv-ask').hidden = true; q('.fv-doors').hidden = false; el.classList.add('is-doors');
    seat(); paint(1800);   /* behind the choice: the whole loop, seen from over Washington */
    try { X.globe.controls().autoRotate = !X.reduce; } catch (e) { /* no globe */ }   /* the whole loop turns slowly behind the choice */
    q('.fv-live').textContent = K.h + ' ' + K.where;
    if (kb) q('.fv-doors h2').focus({ preventScroll: true });
    X.emit('welcome', { act: 'doors', at: N });
  }

  /* ---------- in, and out ---------- */
  function start(i) {
    i = Math.max(0, Math.min(N - 1, (+i || 1) - 1));
    if (X.view !== 'map') { X.setView('map'); setTimeout(function () { start(i + 1); }, 260); return true; }
    if (X.opening && X.opening.on) X.opening.end();
    if (X.enter && X.enter.on) X.enter.close();
    if (X.tray && X.tray.close) X.tray.close();
    if (X.sel.iso) X.select(null);
    X.stopPlay(); if (X.step !== 0) X.setStep(0);
    if (!stage.on()) { back = document.activeElement && document.activeElement !== document.body ? document.activeElement : null; stage(); }
    dropBan(); ready(); window.scrollTo(0, 0);
    paused = false; el.classList.add('in'); if (window.__isxFront && state === 'bare' && i === 0) prelude(); else go(i);
    el.focus({ preventScroll: true });
    X.emit('welcome', { act: 'open', at: i + 1 });
    return true;
  }
  function ready() { build(); el.hidden = false; root.classList.add('fv-on'); document.documentElement.classList.add('fv-lock'); seat(); }
  function clear() {
    if (clock) { clock.onfinish = null; clock.cancel(); clock = null; }
    preEnd(); root.classList.remove('fv-prel'); state = 'done'; at = -1; film = null; try { delete window.__rdPov; } catch (e) { window.__rdPov = undefined; }
    if (el) { el.hidden = true; el.classList.remove('in', 'is-doors'); }
    root.classList.remove('fv-on'); document.documentElement.classList.remove('fv-lock'); unseat();
  }
  /* a short dark between the opening and what comes next: the globe takes its own place back out of sight */
  function dark(fn) {
    var d = $('fvdark'); if (!d || X.reduce || !d.animate) { fn(); return; }
    d.style.display = 'block'; var done = false, mid = function () { if (done) return; done = true; fn(); setTimeout(function () { var b = d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, easing: 'ease-out', fill: 'both' }); b.onfinish = function () { b.cancel(); d.style.display = ''; }; }, 120); };
    var a = d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-in', fill: 'both' }); a.onfinish = mid; setTimeout(mid, 420);
  }
  function home() {   /* the map as every other visit finds it, on step 00 */
    clear(); unstage('wl-fade');
    if (window.__isxFront && !location.hash) try { history.replaceState(null, '', '#circuit'); } catch (e) { /* the address stays */ }   /* a reload keeps the reader on the map */
    try { var g = X.globe; if (g && g.__rd3dash) g.pathsData(g.__rd3dash); } catch (e) { /* no globe */ }
    X.renderGlobe(true); X.repaint(); if (X.renarrate) X.renarrate();
  }
  function leave(act) {
    if (!on()) return; var was = at; toured();
    if (clock) clock.pause();
    dark(function () { home(); X.emit('welcome', { act: act === 'skip' ? 'skip' : 'done', at: was + 1 }); var f = back && back.isConnected && shown(back) ? back : null; back = null; if (f) { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } } else focusMap(); });
  }
  function door(k) {
    toured(); X.emit('welcome', { act: 'door', at: N, door: k });
    if (k === 'own') { ask(true); return; }
    if (k === 'max') { var d = $('fvdark'); d.style.display = 'block'; if (!X.reduce && d.animate) { d.classList.add('all'); d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-in', fill: 'both' }); } else d.style.opacity = 1; setTimeout(function () { location.href = STORY; }, X.reduce ? 0 : 340); return; }
  }
  /* “Explore on my own”: four questions, each the way into a tab, or the map itself */
  function asking() { return !!el && !q('.fv-ask').hidden; }
  function ask(v) {
    q('.fv-ask').hidden = !v; q('.fv-doors').hidden = v; seat();
    q(v ? '.fv-ask h2' : '.fv-own').focus({ preventScroll: true });
  }
  function question(v) {
    X.emit('welcome', { act: 'ask', at: N, ask: v });
    dark(function () { home(); X.setView(v); });
  }
  function focusMap() { setTimeout(function () { var z = (X.route && X.route.next && X.route.next('circuit')) || $('t-next'); if (z && shown(z)) { try { z.focus({ preventScroll: true }); } catch (e) { /* ignore */ } } }, X.reduce ? 0 : 60); }

  /* ---------- the deep link's offer ---------- */
  function offer() {
    if (ban || key() || U.stGet('isx-tips-sim') === 'off') return;
    if (X.view === 'fin') return;   /* EN-2d (14 Dec 2026): the machinery has T. Bill; the opening is not offered over its chips */
    ban = document.createElement('div'); ban.className = 'wl-ban'; ban.id = 'isx-wlban'; ban.setAttribute('role', 'region'); ban.setAttribute('aria-label', 'New here?');
    ban.innerHTML = '<span>New here?</span><button type="button" class="wl-bgo" data-wb="go">' + K.offer + '</button><button type="button" class="wl-bx" data-wb="x" aria-label="Hide this offer">×</button>';
    frame.appendChild(ban); placeBan();
    ban.addEventListener('click', function (e) { var b = e.target.closest('[data-wb]'); if (!b) return; var go1 = b.dataset.wb === 'go'; dropBan(); if (go1) start(1); });
  }
  /* under the header, at the right end of the tab bar (the left holds each tab's own kicker line); centred on phones */
  function placeBan() {
    if (!ban) return;
    var h = frame.querySelector('.hud-top'), st = $('strip') || h, fr = frame.getBoundingClientRect(), hb = h ? h.getBoundingClientRect() : null, sb = st && shown(st) ? st.getBoundingClientRect() : null;
    ban.style.top = Math.round((hb ? hb.bottom - fr.top : 70) + 10) + 'px';
    if (window.innerWidth < 600 || !sb) { ban.style.left = ''; ban.style.transform = ''; return; }
    ban.style.transform = 'none'; ban.style.left = Math.round(Math.max(12, sb.right - fr.left - ban.offsetWidth)) + 'px';
  }
  function dropBan() { if (ban) { ban.remove(); ban = null; } }

  /* ---------- keys ---------- */
  window.addEventListener('keydown', function (e) {
    if (!on() || e.metaKey || e.ctrlKey || e.altKey || (X.enter && X.enter.on)) return;
    var k = e.key, ctl = e.target && e.target.closest && e.target.closest('button, a[href], input'), eat = function () { e.preventDefault(); e.stopPropagation(); };
    if (k === 'Escape') { eat(); skip(); }
    else if (k === 'ArrowRight') { eat(); next(); }
    else if (k === 'ArrowLeft') { eat(); prev(); }
    else if (state === 'film' && (k === 'p' || k === 'P') && !X.reduce) { eat(); hold(!paused); }
    else if ((state === 'film' || state === 'pre') && k === 'Enter' && !ctl) { eat(); next(); }
    else if (k !== 'Tab' && k !== 'Enter' && k !== ' ') e.stopPropagation();   /* the map's own keys wait */
  }, true);
  root.addEventListener('click', function (e) { var b = e.target.closest('[data-wl-tour]'); if (!b) return; e.preventDefault(); start(1); });
  var rz = 0;
  window.addEventListener('resize', function () { placeBan(); if (!on()) return; seat(); if (state === 'pre') mid(); clearTimeout(rz); rz = setTimeout(function () { if (on()) aim(0); }, 160); });
  X.on('view', function (v) {
    if (v === 'fin') dropBan();
    if (v === 'map') return;
    if (on()) clear();
    unstage(null);
  });

  /* ---------- when ---------- */
  function begin() {
    if (state !== 'bare') return;
    if (X.view !== 'map') { clear(); unstage(null); state = 'off'; return; }
    start(1);
  }
  if (mode === 'stage') {
    els(ALL).forEach(hide);   /* inert from the start: focus never lands on what is not there */
    ready();                  /* the globe is in the opening's own place before the fly-in, so it does not move when the words arrive */
    var go1 = function () { if (!(X.opening && X.opening.wait('circuit', begin))) begin(); };
    if (root.classList.contains('op-c') && !(X.opening && X.opening.on)) setTimeout(go1, 60); else go1();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(seat);
  } else if (mode === 'banner') {
    setTimeout(offer, 900);
  }

  /* the seam; ISX.tour is the old tour's name, still used by “Watch the opening” under the globe and in Layers */
  X.welcome = {
    get state() { return state; }, get at() { return at + 1; }, get staged() { return stage.on(); }, get film() { return film; }, get paused() { return paused; }, get asking() { return asking(); },
    start: start, go: function (n) { if (on()) go(n - 1); }, next: next, pause: hold, skip: function () { leave('skip'); }, doors: function () { if (on()) doors(); }, offer: offer,
    get moments() { return MOM.map(function (M) { return { h: M.h, p: M.p, f: val(M.f), u: val(M.u) }; }); },
    copy: function () { return { K: Object.assign({}, K), moments: this.moments, doors: DOORS.map(function (D) { return Object.assign({}, D); }) }; }
  };
  X.tour = { open: function () { return start(1); }, close: function () { leave('skip'); }, get on() { return on(); }, get at() { return at; } };
})();
