/* The Imperial Stack v2 · en4.js (round EN-4, phase 3, 14 Dec 2026; handoff claude/handoffs/en-4-film-depths-doors-13-dec.md, parts A to D)
   THE ORDER AS A FILM, IN TWO DEPTHS. v2/orderin.js tells the order; this file gives the telling what Elias asked for on 13 and 14 Dec:
   · the end card (part D; phase 4, his word of 14 Dec: at the END of the telling, not the start): his portrait and two sentences of
     his, the two depths, “The pattern” and “The longue durée” (his names), the working view and the Circuit. The tab opens straight
     into the telling; “Tell it again” asks only which depth.
   · the establishing scenes (part B): a title card in each era's medium, and the triad in the stage's left column: what they could
     build, what made it seem right, the rules that held it (Cox's three forces, unnamed: Elias, 13 Dec).
   · the ruptures (part B): going forward into a new era, the film burns and a front page spins in (1945); the newspaper tears, static,
     a CRT switches on (1991); the CRT switches off to a point that blooms into today's gold (2001). A press finishes a rupture at once.
   · the archive (Elias, 14 Dec: “using actual historical footage … make the transitions from Britain to coercion legible”): the
     newsreel of 1914 to 1918 (four front pages, spinning in as in the newsreels of the time), and inserts at the words that name them:
     Britain's own campaign against free trade, the Empire Marketing Board's map, imperial preference sold as a brand, the end of
     history, the end of the gold link. Every insert carries its source; a date not checked says so.
   · the film's motion (part A): grain that runs, a light that breathes, a gate that weaves a little, now and then a scratch. None under
     reduced motion or Pause motion, and none while the tab is hidden.
   Seam: ISX.en4 { land(o), pick(o), landOff(), beat(b, flags, era, ctx), rupture(was, ne, go, b), hold(), end() }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var HERE = document.currentScript && document.currentScript.src, url = function (u) { try { return new URL(u, HERE).href; } catch (e) { return u; } };
  var U = X.util || {}, esc = U.esc || function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rmq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var rm = function () { return X.reduce === true || (X.root && X.root.classList.contains('rm')) || !!(rmq && rmq.matches); };
  var PH = function () { return window.innerWidth < 641; };

  /* ---------- the archive: [file, width, height, kind, title, source] (drafts; sources as printed on the page or the object) ---------- */
  var A = {
    door: ['arch/c1910-open-door.webp', 450, 566, 'poster', 'Britain turns against its own free trade', '“The Open Door”, a British protectionist poster, early 1900s (date not checked). Foreign goods come in free; the British workman goes cold.'],
    empire: ['arch/1927-highways-of-empire.webp', 500, 328, 'poster', 'Buy Empire goods', 'MacDonald Gill, “Highways of Empire”, Empire Marketing Board, 1927.'],
    abdulla: ['arch/abdulla-imperial-preference.webp', 768, 539, 'object', 'Imperial preference, sold as a brand', 'Abdulla & Co., London: a tin of “Imperial Preference” tobacco, between the wars (date not checked).'],
    fuku: ['arch/1992-end-of-history.webp', 520, 779, 'book', 'The end of history', 'Francis Fukuyama, “The End of History and the Last Man”, Free Press, 1992 (the essay: 1989).'],
    nixon: ['arch/1971-nyt-nixon.webp', 1048, 669, 'paper', 'Nixon severs the link between dollar and gold', 'The New York Times, 16 August 1971.'],
    ap45: ['arch/1945-bretton-woods-ap.webp', 438, 649, 'paper', 'Bretton Woods Foes Concede Acceptance', 'The Associated Press, 16 July 1945, in a Biddeford, Maine, newspaper.']
  };
  var REEL = { war: [
    ['arch/1914-sarajevo.webp', 486, 300, '1914', 'Austrian heir assassinated', 'A newspaper report of the Sarajevo assassination, 28 June 1914 (paper not identified).'],
    ['arch/1914-birmingham-gazette.webp', 640, 173, '1914', 'England and Germany at war', 'Birmingham Gazette, 5 August 1914.'],
    ['arch/1917-nyt-russia.webp', 1100, 561, '1917', 'Revolution in Russia; Czar abdicates', 'The New York Times, 16 March 1917.'],
    ['arch/1918-scioto-armistice.webp', 678, 452, '1918', 'War is now over', 'The Scioto Gazette, Chillicothe, Ohio, 11 November 1918.']] };

  /* ---------- the establishing scenes ---------- */
  var IC = {   /* small line drawings, 38 × 38 */
    loco: '<path d="M4 27h26M7 27v-9h12v9M19 18h8v9M9 18v-5h5v5M23 18l2-6h4M27 27a3 3 0 1 0 .1 0M11 27a3 3 0 1 0 .1 0M17 27a3 3 0 1 0 .1 0"/>',
    coin: '<circle cx="19" cy="19" r="12"/><circle cx="19" cy="19" r="9"/><path d="M23 13c-1-2-6-2-6 2v9M14 19h7M14 25h9"/>',
    anchor: '<circle cx="19" cy="8" r="3"/><path d="M19 11v20M12 16h14M7 23c2 6 7 8 12 8s10-2 12-8M7 23l-2 3M31 23l2 3"/>',
    bolt: '<path d="M21 4 10 21h8l-3 13 13-19h-8z"/>',
    wall: '<path d="M5 30h28M5 30V12h28v18M5 18h28M5 24h28M12 12v6M22 12v6M17 18v6M27 18v6M12 24v6M24 24v6"/>',
    lock: '<rect x="9" y="17" width="20" height="15" rx="2"/><path d="M13 17v-5a6 6 0 0 1 12 0v5M19 23v4"/>',
    derrick: '<path d="M19 4 11 32M19 4l8 28M14 20h10M12 27h14M16 13h6M6 32h26"/>',
    jet: '<path d="M4 21 34 17l-6 4H18l-6 8H9l3-8H8l-2 3H4z"/>',
    pillars: '<path d="M6 13 19 6l13 7M6 13h26M9 15v13M15 15v13M23 15v13M29 15v13M5 31h28M6 28h26"/>',
    chip: '<rect x="11" y="11" width="16" height="16" rx="2"/><rect x="15" y="15" width="8" height="8"/><path d="M15 7v4M19 7v4M23 7v4M15 27v4M19 27v4M23 27v4M7 15h4M7 19h4M7 23h4M27 15h4M27 19h4M27 23h4"/>',
    globe: '<circle cx="19" cy="19" r="13"/><path d="M6 19h26M19 6c-5 5-5 21 0 26M19 6c5 5 5 21 0 26M9 12h20M9 26h20"/>',
    seal: '<path d="M10 5h14l5 5v23H10z"/><path d="M24 5v5h5M13 13h10M13 17h12"/><circle cx="20" cy="26" r="4"/><path d="M18 29l-1 4M22 29l1 4"/>',
    cloud: '<path d="M11 27h17a6 6 0 0 0 0-12 8 8 0 0 0-15-2 6 6 0 0 0-2 14z"/><path d="M15 31v3M19 31v3M23 31v3"/>',
    shield: '<path d="M19 4 7 9v8c0 8 5 13 12 16 7-3 12-8 12-16V9z"/><path d="M14 19l4 4 7-8"/>',
    curtain: '<path d="M5 5h28M8 5v27M30 5v27M19 5v27M8 5c4 9 4 18 0 27M30 5c-4 9-4 18 0 27M19 8v24"/>'
  };
  var LAB = ['What they could build', 'What made it seem right', 'The rules that held it'];
  var TRI = {
    britain: ['Britain’s order', [['loco', 'steam, rail, the telegraph cable'], ['coin', 'free trade and the gold standard'], ['anchor', 'the City, the Royal Navy, the Bank of England']]],
    rivals: ['The challengers', [['bolt', 'electricity, chemicals, the assembly line'], ['wall', 'protection and empire'], ['lock', 'imperial preference, the sterling area']]],
    y1944: ['America’s order', [['derrick', 'oil, the jet, the container'], ['jet', 'embedded liberalism and anti-communism'], ['pillars', 'Bretton Woods, the IMF, GATT, NATO']]],
    y1991: ['One world market', [['chip', 'the chip, the internet, fibre'], ['globe', 'the end of history, the Washington Consensus'], ['seal', 'the WTO, TRIPS, open capital flows']]],
    now: ['Today', [['cloud', 'cloud, AI, the chokepoints'], ['shield', 'economic security: interdependence as a weapon'], ['curtain', 'Pax Silica, export controls, sanctions']]]
  };
  var ESTERA = { britain: 'type', rivals: 'type', y1944: 'telex', y1991: 'term', now: 'now' };
  function card(k) {
    if (k === 'britain') return '<div class="k">Part one</div><div class="orn">· ❦ ·</div><div class="t">Britain’s Order</div><div class="s">the workshop of the world, and its banker</div>';
    if (k === 'rivals') return '<div class="k">Part two</div><div class="orn">· ❦ ·</div><div class="t">The Challengers</div><div class="s">and the crash, 1870 to 1945</div>';
    if (k === 'y1944') { var a = A.ap45; return '<div class="k">Part three · America’s Order</div><div class="clip"><img alt="" decoding="async" src="' + url(a[0]) + '" width="' + a[1] + '" height="' + a[2] + '"></div><div class="src">' + esc(a[5]) + '</div>'; }
    if (k === 'y1991') return '<div class="boot"><p>WORLD ORDER BIOS · 26 DEC 1991</p><p>&nbsp;</p><p>&gt; USSR ................ <b>DISSOLVED</b></p><p>&gt; CAMPS ............... <b>1</b></p><p>&gt; LOADING ONE WORLD MARKET</p><p>&gt; WTO.SYS (1 JAN 1995) .. <b>READY</b></p><p>&nbsp;</p><p>&gt; <span class="cur"></span></p></div>';
    return '<div class="k">2001 · today</div><div class="t">One market, two poles</div><div class="s">the order as it stands</div><div class="ln"></div>';
  }
  function tri(k) { var T = TRI[k]; return '<div class="hd">' + esc(T[0]) + '</div>' + T[1].map(function (t, i) { return '<div class="it"><svg viewBox="0 0 38 38" aria-hidden="true">' + IC[t[0]] + '</svg><div><div class="l">' + LAB[i] + '</div><div class="v">' + esc(t[1]) + '</div></div></div>'; }).join(''); }

  /* ---------- the layer on the stage ---------- */
  var L = null, stageEl = null, cur = null, lastEra = '', R = null, plateK = '', reelT = [];
  /* EN-5b (Elias, 15 Dec: “the newspapers now look decorative and arrive without context, while they are also functional and deserve more than
     just being thrown at you”): each piece says what it is, its date and source, and why it is on screen now; a thin leader runs from it to
     what it is about on the picture; the words of the line that name it get a marker; a click opens it larger with its full credit; it holds
     long enough to be read (Play for me waits for it). [kind · date, the reason it is on screen (drafts), what it points at: gb Britain, us the United States] */
  var CX = {
    door: ['Poster', 'Britain, early 1900s', 'Britain’s protectionists drew the free trade that let its rivals catch up: foreign goods come in free, the British workman goes cold.', 'gb'],
    empire: ['Poster', '1927', 'The fence, advertised: the state asked Britons to buy from inside the empire.', 'gb'],
    abdulla: ['Tobacco tin', 'London, between the wars', 'Imperial preference was a policy popular enough to sell under its own name.', 'gb'],
    fuku: ['Book', '1992', 'The book that gave the 1990s its name for the American moment: history, it said, had reached its end point.', 'us'],
    nixon: ['Front page', '16 August 1971', 'The day the dollar’s link to gold was cut. The dollar stayed at the centre, now without the constraint.', 'us']
  };
  function layer(stage) {
    if (L && L.parentNode === stage) return L;
    if (L && L.parentNode) L.parentNode.removeChild(L);
    L = document.createElement('div'); L.className = 'en4-layer';   /* EN-5b: the archive's pieces can be opened, so only the decorative parts are hidden from assistive technology */
    L.innerHTML = '<div class="en4-fx" aria-hidden="true"><i class="g"></i><i class="f"></i><i class="s"></i></div><div class="en4-tri" aria-hidden="true"></div><svg class="en4-ld" aria-hidden="true" focusable="false"></svg><div class="en4-plate"></div><div class="en4-reel" aria-hidden="true"></div><div class="en4-card" aria-hidden="true"></div>';
    stage.appendChild(L); stageEl = stage; plateK = ''; return L;
  }
  var q = function (s) { return L && L.querySelector(s); };
  /* the triad stands in the stage's left column, its left edge on the clock's, under the clock's footnote (Elias, 14 Dec: on Britain's it sat badly in the margin) */
  function placeTri(ctx) {
    var t = q('.en4-tri'); if (!t) return; var sr = ctx.stage.getBoundingClientRect();
    if (PH()) { t.style.left = t.style.top = ''; return; }
    var host = ctx.wrap || ctx.stage, yr = host.querySelector('.orr-yr'), fn = host.querySelector('.orr-fn'), yb = yr && yr.getClientRects().length ? yr.getBoundingClientRect() : null, fb = fn && fn.getClientRects().length && fn.offsetHeight ? fn.getBoundingClientRect() : null;
    var x = yb ? yb.left - sr.left : (ctx.hp ? ctx.hp[0] : 24), y = fb ? fb.bottom - sr.top + 16 : yb ? yb.bottom - sr.top + 26 : 140;
    t.style.left = Math.max(28, Math.round(x)) + 'px'; t.style.top = Math.round(y) + 'px';
  }
  var plateAt = 0, ldT = 0;
  function itemH(k) { var a = A[k], c = CX[k] || ['', '', '', ''];
    return '<div class="it" data-k="' + k + '" data-kind="' + a[3] + '" style="--ar:' + (a[1] / a[2]).toFixed(3) + '"><button type="button" class="pl"><span class="sr">Open larger: </span><figure><span class="ph"><img alt="' + esc(a[4]) + '" decoding="async" width="' + a[1] + '" height="' + a[2] + '" src="' + url(a[0]) + '"></span>'
      + '<figcaption><span class="kd">' + esc(c[0] + ' · ' + c[1]) + '</span><b>' + esc(a[4]) + '</b><span class="why">' + esc(c[2]) + '</span></figcaption></figure></button></div>'; }
  function showPlate(ks) {
    var p = q('.en4-plate'); if (!p) return; var k = (ks || []).join(','); if (k === plateK) { fitPlate(); return; } var was = plateK ? plateK.split(',') : []; plateK = k;
    if (!k) { p.classList.remove('on'); clearInterval(ldT); ldT = 0; leader(); return; }
    var keep = was.length && ks.slice(0, was.length).join(',') === was.join(',');   /* a second piece joins the first: the first stays where it is */
    if (keep) { ks.slice(was.length).forEach(function (x) { p.insertAdjacentHTML('beforeend', itemH(x)); var it = p.lastElementChild; it.classList.add('new'); void it.offsetWidth; it.classList.remove('new'); }); }
    else { p.innerHTML = ks.map(itemH).join(''); p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); }
    p.dataset.n = ks.length; plateAt = performance.now();
    p.querySelectorAll('.pl').forEach(function (b) { if (b.__on) return; b.__on = 1; b.addEventListener('click', function () { big(b.parentNode.dataset.k, b); }); });
    fitPlate(); clearInterval(ldT); var n = 0; ldT = setInterval(function () { if (!plateK || ++n > 40) { clearInterval(ldT); ldT = 0; } fitPlate(); }, 120);   /* the camera may still travel: the leader follows it for a few seconds */
  }
  /* the pieces stand at the stage's right, clear of the box under them; the leader runs from each to its place on the picture */
  function fitPlate() {
    var p = q('.en4-plate'); if (!p || !stageEl || !plateK) { leader(); return; }
    var sr = stageEl.getBoundingClientRect(), nb = document.getElementById('isx-nrb'), nr = nb && !nb.hidden && nb.getClientRects().length ? nb.getBoundingClientRect() : null;
    var top = PH() ? 64 : Math.round(sr.height * .07), room = (nr && nr.top > sr.top + 120 ? nr.top - sr.top : sr.height) - top - 14;
    p.style.top = top + 'px'; p.style.maxHeight = Math.max(120, room) + 'px'; p.style.setProperty('--room', Math.max(120, room) + 'px');
    var cl = !PH() && X.orrEnLive && X.orrEnLive.clear ? X.orrEnLive.clear() : 0;   /* EN-5c: the pieces stay clear of Britain's fort (orderin.js) */
    if (cl) p.style.setProperty('--kwc', Math.max(140, Math.round(sr.width * .955 - cl - (p.dataset.n === '2' ? 62 : 8))) + 'px'); else p.style.removeProperty('--kwc');
    leader();
  }
  function target(where) {
    var s = stageEl; if (!s) return null; var e = where === 'gb' ? s.querySelector('.orr-en .en-gb.en-core') : s.querySelector('.orr-sun.u');
    if (!e || !e.getClientRects().length) return null; var r = e.getBoundingClientRect(), sr = s.getBoundingClientRect();
    if (r.width > 80) { var best = null; e.querySelectorAll('circle').forEach(function (c) { var q = c.getBoundingClientRect(); if (q.width > 4 && q.width < 80 && getComputedStyle(c).opacity !== '0' && (!best || q.width < best.width)) best = q; }); if (best) r = best; else r = { left: r.left + r.width / 2 - 14, top: r.top + r.height / 2 - 14, width: 28, height: 28 }; }   /* a sun's glow is wide: aim at its core */
    return { x: r.left + r.width / 2 - sr.left, y: r.top + r.height / 2 - sr.top, r: Math.max(6, Math.min(26, r.width / 2 + 4)) };
  }
  function leader() {
    var g = q('.en4-ld'); if (!g) return; if (!plateK || !stageEl) { g.innerHTML = ''; return; }
    var sr = stageEl.getBoundingClientRect(), h = '';
    q('.en4-plate').querySelectorAll('.it').forEach(function (it, i) { var c = CX[it.dataset.k], t = c && target(c[3]); if (!t) return; var r = it.querySelector('.ph').getBoundingClientRect();
      var x0 = r.left - sr.left - 2, y0 = r.top - sr.top + r.height * .5; if (t.x > x0 - 30) return;   /* the place sits under the piece: no line */
      var a = Math.atan2(y0 - t.y, x0 - t.x), x1 = t.x + Math.cos(a) * t.r, y1 = t.y + Math.sin(a) * t.r, mx = (x0 + x1) / 2;
      h += '<path class="l" d="M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'C' + (mx).toFixed(1) + ' ' + y0.toFixed(1) + ' ' + (mx).toFixed(1) + ' ' + y1.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + '"/><circle class="r" cx="' + t.x.toFixed(1) + '" cy="' + t.y.toFixed(1) + '" r="' + t.r.toFixed(1) + '"/><circle class="d" cx="' + x0.toFixed(1) + '" cy="' + y0.toFixed(1) + '" r="2.2"/>'; });
    g.setAttribute('viewBox', '0 0 ' + Math.round(sr.width) + ' ' + Math.round(sr.height)); if (g.__h !== h) { g.__h = h; g.innerHTML = h; }
  }
  window.addEventListener('resize', function () { if (plateK) setTimeout(fitPlate, 200); });
  /* opened larger: the piece, its full credit, and why it is on screen; Escape, the button or a press beside it closes it */
  var bigE = null, bigBack = null;
  function big(k, from) {
    var a = A[k], c = CX[k]; if (!a) return; bigOff(true); bigBack = from || null;
    bigE = document.createElement('div'); bigE.id = 'en5-ins'; bigE.setAttribute('role', 'dialog'); bigE.setAttribute('aria-modal', 'true'); bigE.setAttribute('aria-labelledby', 'en5-ins-h'); bigE.dataset.era = X.root.dataset.era || '';
    bigE.innerHTML = '<div class="bx"><figure><span class="ph"><img alt="' + esc(a[4]) + '" decoding="async" width="' + a[1] + '" height="' + a[2] + '" src="' + url(a[0]) + '"></span></figure><div class="tx"><p class="kd">' + esc(c[0] + ' · ' + c[1]) + '</p><h2 id="en5-ins-h">' + esc(a[4]) + '</h2><p class="why">' + esc(c[2]) + '</p><p class="src"><b>Source</b> ' + esc(a[5]) + '</p><button type="button" class="x">Close <span aria-hidden="true">· Esc</span></button></div></div>';
    X.root.appendChild(bigE); var x = bigE.querySelector('.x'); x.addEventListener('click', function () { bigOff(); }); bigE.addEventListener('click', function (e) { if (e.target === bigE) bigOff(); });
    requestAnimationFrame(function () { if (bigE) bigE.classList.add('in'); }); try { x.focus({ preventScroll: true }); } catch (e) { /* no focus */ }
  }
  function bigOff(quiet) { if (!bigE) return; if (bigE.parentNode) bigE.parentNode.removeChild(bigE); bigE = null; var b = bigBack; bigBack = null; if (!quiet && b && b.isConnected) { try { b.focus({ preventScroll: true }); } catch (e) { /* gone */ } } }
  window.addEventListener('keydown', function (e) { if (!bigE) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bigOff(); return; } if (e.key === 'Tab') { e.preventDefault(); var x = bigE.querySelector('.x'); if (x) x.focus(); return; } if (/^(Arrow|Page|Home|End| |Enter)/.test(e.key) && !(e.target && e.target.closest && e.target.closest('#en5-ins button'))) e.stopPropagation(); }, true);

  /* ---------- the newsreel: the front pages spin in one after the other, the clock turning with them ---------- */
  var reelOn = false;
  function reel(k, whole) {
    var r = q('.en4-reel'); if (!r) return; reelT.forEach(clearTimeout); reelT = [];
    var P = REEL[k]; r.innerHTML = P.map(function (p, i) { return '<figure class="pg" style="--ar:' + (p[1] / p[2]).toFixed(3) + ';--i:' + i + '"><span class="ph"><img alt="" decoding="async" src="' + url(p[0]) + '"></span><figcaption><b>' + esc(p[3]) + '</b> · ' + esc(p[5]) + '</figcaption></figure>'; }).join('');
    r.classList.add('on'); var F = r.querySelectorAll('.pg'), n = F.length;
    var show = function (i) { F.forEach(function (f, j) { f.classList.toggle('now', j === i); f.classList.toggle('was', j < i); }); if (X.orrEnLive && X.orrEnLive.clockTo) X.orrEnLive.clockTo(P[i][3]); };
    if (whole || rm()) { F.forEach(function (f) { f.classList.add('flat'); }); show(n - 1); reelOn = false; return; }
    reelOn = true; var step = 950;   /* EN-5b (“super slow”): 1.25 s a front page became 0.95 s */
    for (var i = 0; i < n; i++) (function (i) { reelT.push(setTimeout(function () { show(i); if (i === n - 1) reelT.push(setTimeout(function () { reelOn = false; }, 700)); }, 250 + i * step)); })(i);
  }
  function reelEnd() { if (!reelOn) return false; reelT.forEach(clearTimeout); reelT = []; reelOn = false; var r = q('.en4-reel'); if (r) { r.querySelectorAll('.pg').forEach(function (f) { f.classList.add('flat'); }); var P = REEL.war, F = r.querySelectorAll('.pg'); F.forEach(function (f, j) { f.classList.toggle('now', j === F.length - 1); f.classList.toggle('was', j < F.length - 1); }); if (X.orrEnLive && X.orrEnLive.clockTo) X.orrEnLive.clockTo(P[P.length - 1][3]); } return true; }

  /* ---------- a beat (called by v2/orderin.js after the stage has taken the beat's picture) ---------- */
  function beat(b, F, era, ctx) {
    if (!b || !ctx || !ctx.stage) return; layer(ctx.stage); var was = cur; cur = b;
    if (R && R.b !== b) finishR();   /* Back, or a press, during a rupture: it ends at once */
    var est = b.est || '', isReel = !!b.reel, c = q('.en4-card');
    X.root.classList.toggle('en4-cardbeat', !!(est || isReel)); X.root.dataset.en4 = est ? 'est-' + est : isReel ? 'reel' : '';
    /* the card */
    if (est) { if (c.dataset.k !== est) { c.dataset.k = est; c.className = 'en4-card ' + ESTERA[est]; c.innerHTML = card(est); }
      c.classList.add('on'); c.classList.toggle('wait', !!(R && R.b === b && R.kind !== 'burn')); if (was !== b) entrance(c, est, R && R.b === b ? { burn: 650, tear: 1150, crt: 700 }[R.kind] : 0); }
    else { c.classList.remove('on'); c.dataset.k = ''; }
    /* the triad: on the establishing scene, and on through the drawn scenes of the film and the newspaper, where the left column is free */
    var busy = (F || []).some(function (f) { return /^(gbSteel|count|pil|ghost|iph|arr)$/.test(f); });   /* the left column's own panels (v2/orderin.js) have the room then */
    var tk = est || (b.y || busy ? '' : triOf(b)), t = q('.en4-tri');
    if (tk) { if (t.dataset.k !== tk) { t.dataset.k = tk; t.innerHTML = tri(tk); } t.className = 'en4-tri on ' + (est ? 'big ' : 'small ') + era; placeTri(ctx); var late = !!(R && R.b === b); t.style.visibility = late ? 'hidden' : '';   /* during a rupture the clock is still on its way: the triad waits for its place */
      [450, 1900].forEach(function (ms) { setTimeout(function () { if (cur === b && L) { placeTri(ctx); if (ms > 1000 || !R) t.style.visibility = ''; } }, ms); }); }   /* again once the footnote's font has set its lines, and once a rupture has turned the era and the clock stands in its new place */
    else { t.className = 'en4-tri'; t.dataset.k = ''; }
    /* the newsreel */
    if (isReel) { if (!(was && was.id === b.id)) reel(b.reel, was && was.id && idx(was) > idx(b)); }
    else { var r = q('.en4-reel'); if (r && r.classList.contains('on')) { r.classList.remove('on'); reelT.forEach(clearTimeout); reelT = []; reelOn = false; } }
    /* the archive's insert: the last A: flag fired on this beat */
    var ks = []; (F || []).forEach(function (f) { var m = /^A:(\w+)$/.exec(f); if (m && A[m[1]] && ks.indexOf(m[1]) < 0) ks.push(m[1]); }); showPlate(est || isReel ? [] : ks.slice(-2));
    /* the film's motion */
    motion(era);
    lastEra = era;
  }
  function idx(b) { var B = X.LINES && X.LINES.profit && X.LINES.profit.intro; return B ? B.indexOf(b) : 0; }
  /* the triad of the order a drawn scene belongs to: the last establishing scene before it (none in the longue durée's prologue) */
  function triOf(b) { if (b.era !== 'type' && b.era !== 'telex') return ''; var B = X.LINES.profit.intro, i = B.indexOf(b), k = ''; for (var j = 0; j <= i; j++) if (B[j].est) k = B[j].est; return k; }
  function entrance(c, k, delay) {
    if (rm() || !c.animate) return;
    if (k === 'y1944') { var sa = spinIn(c.querySelector('.clip'), delay ? 1000 : 900, delay); if (sa && R) R.A.push(sa); return; }
    if (k === 'y1991') { c.querySelectorAll('.boot p').forEach(function (p, i) { p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: delay + 120 + i * 110, fill: 'backwards', easing: 'steps(2)' }); }); return; }
    c.animate([{ opacity: 0, transform: 'translate(-50%, -48%) scale(.985)' }, { opacity: 1, transform: 'translate(-50%, -50%)' }], { duration: 520, delay: delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }
  /* the newsreels' spinning newspaper: from a point, two turns and a half, landing with the slight tilt it keeps */
  function spinIn(el, d, delay) { if (!el || !el.animate || rm()) return null; return el.animate([{ transform: 'rotate(-900deg) scale(.04)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'rotate(-1.2deg) scale(1.02)', offset: .86 }, { transform: 'rotate(-1.2deg) scale(1)', opacity: 1 }], { duration: d, delay: delay || 0, easing: 'cubic-bezier(.22,.7,.3,1)', fill: 'both' }); }

  /* ---------- the film's motion (the 1800s only) ---------- */
  function motion(era) { var on = (era === 'type' || !!X.root.dataset.film) && !rm() && !X.orrPaused && !document.hidden; X.root.classList.toggle('en4-run', on); }
  document.addEventListener('visibilitychange', function () { if (cur) motion(lastEra); });
  setInterval(function () { if (cur && X.root.classList.contains('orr-en-on')) motion(lastEra); }, 1000);   /* Pause motion and reduced motion are read once a second: cheap, and nothing has to tell this file */

  /* ---------- the ruptures ---------- */
  function ov(cls) { var st = stageEl, r = st.getBoundingClientRect(), o = document.createElement('div'); o.className = 'en4-rup ' + cls; o.setAttribute('aria-hidden', 'true');
    o.style.left = r.left + 'px'; o.style.top = r.top + 'px'; o.style.width = r.width + 'px'; o.style.height = r.height + 'px'; o.style.borderRadius = getComputedStyle(st).borderRadius; X.root.appendChild(o); return o; }
  function finishR() { if (!R) return false; var r = R; R = null; var cw = L && L.querySelector('.en4-card'); if (cw) cw.classList.remove('wait'); r.T.forEach(clearTimeout); r.A.forEach(function (a) { try { a.finish(); } catch (e) { /* gone */ } }); if (!r.went) { r.went = true; r.go(); } r.O.forEach(function (o) { if (o.parentNode) o.parentNode.removeChild(o); }); if (stageEl) { stageEl.getAnimations && stageEl.getAnimations().forEach(function (a) { if (a.id === 'en4') a.cancel(); }); } return true; }
  function rupture(was, ne, go, b) {
    if (!b || !b.est || rm() || document.hidden || !stageEl || !stageEl.isConnected || !document.body.animate) return false;
    var kind = was === 'type' && ne === 'telex' ? 'burn' : was === 'telex' && ne === 'term' ? 'tear' : was === 'term' && ne === 'now' ? 'crt' : '';
    if (!kind) return false;
    finishR();
    var r = R = { b: b, kind: kind, go: go, went: false, T: [], A: [], O: [] }, at = function (ms, fn) { r.T.push(setTimeout(function () { if (R === r) fn(); }, ms)); }, an = function (el, kf, o) { var a = el.animate(kf, Object.assign({ fill: 'both' }, o)); r.A.push(a); return a; };
    var turn = function () { if (!r.went) { r.went = true; go(); } };
    var reveal = function () { var c = L && L.querySelector('.en4-card'); if (c) c.classList.remove('wait'); };
    at(kind === 'tear' ? 1100 : kind === 'crt' ? 650 : 0, reveal);
    var done = function (ms) { at(ms, function () { r.O.forEach(function (o) { if (o.parentNode) o.parentNode.removeChild(o); }); R = null; }); };
    if (kind === 'burn') {   /* the film catches in the gate and burns through; the newsreel's paper spins in out of the white */
      var o = ov('burn'); r.O.push(o); o.innerHTML = '<i class="hole"></i><i class="flash"></i>';
      an(o.querySelector('.hole'), [{ transform: 'scale(.03)' }, { transform: 'scale(.22)', offset: .35 }, { transform: 'scale(1.05)', offset: .78 }, { transform: 'scale(1.9)' }], { duration: 780, easing: 'linear' });
      an(o.querySelector('.flash'), [{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1, offset: .62 }, { opacity: 0 }], { duration: 1150 });
      at(620, turn);
      done(1150);
    } else if (kind === 'tear') {   /* the paper tears down the middle; static; a CRT switches on: a line, then the screen */
      var o2 = ov('tear'); r.O.push(o2); o2.innerHTML = '<i class="nz"></i><i class="l"></i><i class="r"></i><i class="crt"><i class="ln"></i></i>';
      an(o2.querySelector('.l'), [{ transform: 'none' }, { transform: 'translateX(-62%) rotate(-4deg)' }], { duration: 520, easing: 'cubic-bezier(.6,0,.4,1)' });
      an(o2.querySelector('.r'), [{ transform: 'none' }, { transform: 'translateX(62%) rotate(3deg)' }], { duration: 520, easing: 'cubic-bezier(.6,0,.4,1)' });
      an(o2.querySelector('.nz'), [{ backgroundPosition: '0 0' }, { backgroundPosition: '-256px 173px' }], { duration: 160, iterations: 8, easing: 'steps(4)' });
      at(560, turn);
      at(820, function () { var c = o2.querySelector('.crt'); c.style.opacity = 1; an(c.querySelector('.ln'), [{ transform: 'scale(0, .004)' }, { transform: 'scale(1, .004)', offset: .4 }, { transform: 'scale(1, 1)', opacity: 1, offset: .85 }, { transform: 'scale(1, 1)', opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.3,0,.2,1)' }); o2.querySelector('.nz').style.opacity = 0; });
      at(1080, function () { var cb = o2.querySelector('.crt'); an(cb, [{ opacity: 1 }, { opacity: 0 }], { duration: 380 }); });
      done(1500);
    } else {   /* the CRT switches off to a point; the point blooms into today's gold */
      var a = stageEl.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(1, .006)', filter: 'brightness(2.6)', offset: .6 }, { transform: 'scale(.004, .006)', filter: 'brightness(4)' }], { duration: 460, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'both' }); a.id = 'en4'; r.A.push(a);
      at(470, function () { var o3 = ov('crt-off'); r.O.push(o3); o3.innerHTML = '<i class="dot"></i>'; turn(); a.cancel();
        an(o3.querySelector('.dot'), [{ transform: 'scale(1)', opacity: 1, background: '#fff' }, { transform: 'scale(14)', opacity: 1, offset: .35 }, { transform: 'scale(90)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' });
        an(o3, [{ backgroundColor: 'rgba(3,6,12,1)' }, { backgroundColor: 'rgba(3,6,12,1)', offset: .25 }, { backgroundColor: 'rgba(3,6,12,0)' }], { duration: 1000 }); });
      done(1600);
    }
    return true;
  }
  function hold() { if (R) { finishR(); return true; } return reelEnd(); }
  function end() { bigOff(true); clearInterval(ldT); ldT = 0; plateK = ''; finishR(); reelT.forEach(clearTimeout); reelT = []; reelOn = false; cur = null; X.root.classList.remove('en4-cardbeat', 'en4-run'); X.root.dataset.en4 = ''; if (L && L.parentNode) L.parentNode.removeChild(L); L = null; plateK = ''; }

  /* ---------- the end card and the choice (Elias, 14 Dec, phase 4: the first screen “is odd”; what it said is wanted, “as an option at
     the END of the telling, not the start”). The order opens straight into the telling; when it has been told, the card says what this
     is and where to go next: the other depth, the working view (it stands under the card), or the Circuit. “Tell it again” on his chip
     asks one thing only, which depth. Escape, or a press beside the choice, closes either. ---------- */
  var ERAS = [url('look/en4-era-film.webp'), url('look/en4-era-news.webp'), url('look/en4-era-term.webp'), url('look/en4-era-now.webp')], POR = url('narr/elias-land.webp');
  var land = null, landO = null, pick = null, pickO = null, back = null;
  var keep = function () { back = document.activeElement && document.activeElement !== document.body ? document.activeElement : null; };
  var give = function () { var b = back; back = null; if (b && b.isConnected && b.focus) { try { b.focus({ preventScroll: true }); } catch (e) { /* gone */ } } };
  /* ---------- EN-5b · the entry screen (Elias, 15 Dec: “make sure the entry to the order is an introduction screen where you get to choose the
     long version, the shorter one, or to just explore the current day constellation on their own”; it reverses 14 Dec's “no first screen”).
     The end card's own parts (the portrait, the era strip, the cards), opened by the gate (v2/orderin.js opening) every time the order is
     opened, as its first drawing: opaque from its first frame, so nothing of the stage shows before it. Three equal choices and Play for me. ---------- */
  function introH(o) {
    var D = o.D, M = { pattern: D.minutes('pattern'), longue: D.minutes('longue') }, AU = !!(X.narrator && X.narrator.auto && X.narrator.auto());
    var strip = function (u) { return '<span class="strip" aria-hidden="true">' + u.map(function (x) { return '<i style="background-image:url(' + x + ')"></i>'; }).join('') + '</span>'; };
    var card = function (k, h, m, d, b, attr, u) { return '<article class="c c3 ' + k + '">' + strip(u) + '<h3>' + esc(h) + '</h3><p class="m">' + esc(m) + '</p><p class="d">' + esc(d) + '</p><button type="button" class="b" ' + attr + '>' + esc(b) + ' <span aria-hidden="true">›</span></button></article>'; };
    return '<div class="hero hero5"><div class="por" style="background-image:url(' + POR + ')" aria-hidden="true"></div><div class="tx"><p class="k">The order · told by Elias Rutten</p>'
      + '<h2 class="h" id="en4-land-h" tabindex="-1">How world orders are built, and how they come undone</h2>'
      + '<p class="lead">This is the story of the orders that run the world economy: how Britain’s was built and broken, how America’s took its place, and why we are now in an interregnum.</p>'
      + '<p class="lead">It is told on one picture that moves through time, in my own words, with the documents of each era. Choose how you want to go through it.</p></div></div>'
      + '<div class="three" role="group" aria-label="How to go through it">'
      + card('longue', 'The long version', D.depths.longue.name + ' · about ' + M.longue.min + ' minutes', D.depths.longue.line, 'Tell the long version', 'data-depth="longue"', ERAS)
      + card('pattern', 'The short version', D.depths.pattern.name + ' · about ' + M.pattern.min + ' minutes', D.depths.pattern.line, 'Tell the short version', 'data-depth="pattern"', [ERAS[0], ERAS[3]])
      + card('today', 'Today’s order, on my own', 'Explore · the working view, 2026', 'The order as it stands in 2026: drag the years, open the powers, read the figures. The telling stays one press away.', 'Explore on my own', 'data-to="today"', [ERAS[3]])
      + '</div><p class="auto5"><button type="button" class="ap" role="switch" aria-checked="' + AU + '"><i aria-hidden="true"></i><b>Play for me</b><span>The pages turn by themselves at a reading pace. Space pauses.</span></button></p>';
  }
  function landOn(o) {
    if (!o || !o.D || !o.D.depths) return false;
    pickOff(true); landO = o; var D = o.D, told = o.told === 'longue' ? 'longue' : 'pattern', M = { pattern: D.minutes('pattern'), longue: D.minutes('longue') };
    if (!land) { land = document.createElement('section'); land.id = 'en4-land'; land.className = 'en4-land'; land.setAttribute('role', 'dialog'); land.setAttribute('aria-modal', 'true'); land.setAttribute('aria-labelledby', 'en4-land-h'); }
    land.classList.toggle('intro', !!o.intro); land.classList.toggle('in', !!o.intro);   /* the entry screen is opaque and whole from its first frame */
    if (o.intro) {
      land.innerHTML = introH(o); keep(); X.root.appendChild(land); X.root.classList.add('en4-landing'); fitLand(o.stage);
      land.querySelectorAll('[data-depth]').forEach(function (b) { b.addEventListener('click', function () { var g = landO && landO.go; landOff(); if (g) g(b.dataset.depth); }); });
      land.querySelector('[data-to="today"]').addEventListener('click', function () { var f = landO && landO.today; landOff(); if (f) f(); });
      var ap = land.querySelector('.ap'); ap.addEventListener('click', function () { var on = ap.getAttribute('aria-checked') !== 'true'; ap.setAttribute('aria-checked', String(on)); if (X.narrator && X.narrator.auto) X.narrator.auto(on); });
      land.scrollTop = 0; land.hidden = false; var h0 = land.querySelector('.h'); try { h0.focus({ preventScroll: true }); } catch (e) { /* no focus */ }
      return true;
    }
    var strip = '<span class="strip" aria-hidden="true">' + ERAS.map(function (u) { return '<i style="background-image:url(' + u + ')"></i>'; }).join('') + '</span>';
    var cardH = function (k) { var d = D.depths[k], m = M[k], was = k === told, lab = was ? 'Tell it again' : k === 'longue' ? 'Tell the longer one' : 'Tell the shorter one';
      return '<article class="c ' + (was ? 'two' : 'one') + '">' + strip + '<h3>' + esc(d.name) + (d.wip ? ' <span class="wip" title="' + esc(d.wip) + '">WIP</span>' : '') + '</h3><p class="m">About ' + m.min + ' minutes · ' + m.scenes + ' scenes' + (was && !o.ret ? ' · told just now' : '') + '</p><p class="d">' + esc(d.line) + '</p>' + (d.wip ? '<p class="w">' + esc(d.wip) + '</p>' : '') + '<button type="button" class="b" data-depth="' + k + '">' + lab + ' <span aria-hidden="true">›</span></button></article>'; };
    land.innerHTML = '<div class="hero"><div class="por" style="background-image:url(' + POR + ')" aria-hidden="true"></div><div class="tx"><p class="k">The order · told by Elias Rutten</p>'
      + '<h2 class="h" id="en4-land-h" tabindex="-1">What this is, and where to go next</h2>'
      + '<p class="q">“Each settlement resolved the crisis before it and seeded the one after. Every peace carried the seeds of the next conflict; every order the logic of its own undoing.”</p>'
      + '<p class="q">“Like in Gramsci’s time, we are currently not in a ‘new world order’ as many like to wishfully think, we are in an interregnum.”</p>'
      + '<p class="src">From “A Civilisation Worth Defending”, 27 June 2026</p></div>'
      + '<button type="button" class="cue">Where to go next<i aria-hidden="true"></i></button></div>'
      + '<div class="depths"><h3 class="dh">Two depths of the same telling</h3><div class="cards">' + cardH(told === 'pattern' ? 'longue' : 'pattern') + cardH(told) + '</div>'
      + '<p class="skip"><button type="button" class="sk" data-to="work"><b>Go to the working view</b> <span aria-hidden="true">→</span></button><button type="button" class="sk" data-to="own"><b>Explore on my own</b> <span aria-hidden="true">→</span></button></p></div>';
    keep(); X.root.appendChild(land); X.root.classList.add('en4-landing'); fitLand(o.stage);
    land.querySelectorAll('[data-depth]').forEach(function (b) { b.addEventListener('click', function () { var g = landO && landO.go; landOff(); if (g) g(b.dataset.depth); }); });
    land.querySelectorAll('[data-to]').forEach(function (b) { b.addEventListener('click', function () { var own = b.dataset.to === 'own', f = landO && landO.own; landOff(); if (own) { if (f) f(); } else give(); }); });
    land.querySelector('.cue').addEventListener('click', function () { var d = land.querySelector('.depths'); land.scrollTo({ top: d.offsetTop - 12, behavior: rm() ? 'auto' : 'smooth' }); });
    land.scrollTop = 0; land.hidden = false; requestAnimationFrame(function () { if (land) land.classList.add('in'); });
    var h = land.querySelector('.h'); try { h.focus({ preventScroll: true }); } catch (e) { /* no focus */ }
    X.emit && X.emit('enter', { tab: 'profit', act: 'endcard' });
    return true;
  }
  /* it covers the tab below the site's header: from the stage's top edge (or the tab bar's foot on a phone) to the window's foot */
  function fitLand(stage) { if (!land || !stage) return; var r = stage.getBoundingClientRect(), top = Math.max(0, Math.round(r.top));
    /* the site's header stays in view: the card starts under the widest short bar at the window's top */
    var e = document.elementFromPoint(window.innerWidth / 2, 8), hb = 0; while (e && e !== document.body && e !== land) { var b = e.getBoundingClientRect(); if (b.width >= window.innerWidth * .9 && b.height < 120 && b.top <= 8) hb = Math.max(hb, b.bottom); e = e.parentElement; }
    var sc = document.getElementById('isx-scene-profit'), st = sc ? Math.max(0, Math.round(sc.getBoundingClientRect().top)) : 0;
    land.style.top = (st || Math.max(top, Math.round(hb))) + 'px'; }
  window.addEventListener('resize', function () { if (land && !land.hidden && landO) fitLand(landO.stage && landO.stage.isConnected ? landO.stage : document.querySelector('.orr-stage')); });
  function landOff(quiet) { if (!land || !land.parentNode) return; land.classList.remove('in', 'intro'); land.hidden = true; X.root.classList.remove('en4-landing'); land.parentNode.removeChild(land); if (!quiet) landO = null; }
  /* the choice: two buttons on the stage, nothing else */
  function pickOn(o) {
    if (!o || !o.D || !o.D.depths || !o.stage) return false;
    landOff(); pickOff(true); pickO = o; var D = o.D;
    pick = document.createElement('div'); pick.id = 'en4-pick'; pick.setAttribute('role', 'dialog'); pick.setAttribute('aria-modal', 'true'); pick.setAttribute('aria-label', 'Tell the order again: choose a depth');
    pick.innerHTML = '<div class="pk">' + ['pattern', 'longue'].map(function (k) { var d = D.depths[k], m = D.minutes(k); return '<button type="button" data-depth="' + k + '"><b>' + esc(d.name) + '</b><span>about ' + m.min + ' minutes' + (d.wip ? ' · draft' : '') + '</span></button>'; }).join('') + '</div>';
    var r = o.stage.getBoundingClientRect(); pick.style.left = Math.round(r.left) + 'px'; pick.style.top = Math.round(Math.max(0, r.top)) + 'px'; pick.style.width = Math.round(r.width) + 'px'; pick.style.height = Math.round(Math.min(r.bottom, window.innerHeight) - Math.max(0, r.top)) + 'px';
    keep(); X.root.appendChild(pick); X.root.classList.add('en4-picking');
    pick.querySelectorAll('[data-depth]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var g = pickO && pickO.go; pickOff(true); if (g) g(b.dataset.depth); }); });
    pick.addEventListener('click', function (e) { if (e.target === pick) pickOff(); });
    try { pick.querySelector('button').focus({ preventScroll: true }); } catch (e) { /* no focus */ }
    return true;
  }
  function pickOff(quiet) { if (!pick) return; if (pick.parentNode) pick.parentNode.removeChild(pick); pick = null; pickO = null; X.root.classList.remove('en4-picking'); if (!quiet) give(); }
  window.addEventListener('resize', function () { pickOff(true); });
  /* both are dialogs: Tab stays inside, Escape closes (the working view stands underneath) */
  window.addEventListener('keydown', function (e) {
    var box = pick || (land && !land.hidden && land.parentNode ? land : null); if (!box || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (pick) pickOff(); else if (land.classList.contains('intro')) { var f = landO && landO.today; landOff(); if (f) f(); } else { landOff(); give(); } return; }
    if (e.key === 'Tab') { var F = [].slice.call(box.querySelectorAll('button')), i = F.indexOf(document.activeElement), n = F[(i + (e.shiftKey ? -1 : 1) + F.length) % F.length]; e.preventDefault(); if (n) n.focus(); return; }
    if (/^(Arrow|Page|Home|End| )/.test(e.key) && !(e.key === ' ' && document.activeElement && document.activeElement.tagName === 'BUTTON')) e.stopPropagation();   /* the stage's own keys rest while a dialog is open */
  }, true);

  X.en4 = { intro: function (o) { if (X.view && X.view !== 'profit') return false; return landOn(Object.assign({}, o, { intro: true })); }, introUp: function () { return !!(land && land.parentNode && !land.hidden && land.classList.contains('intro')); },
    busy: function () { return !!R || reelOn; }, extra: function () { var c = L && L.querySelector('.en4-card.on'); if (plateK && performance.now() - plateAt < 9000) return 1800; return c ? 700 : 0; }, mark: function (names) { return (names || []).some(function (n) { return /^A:/.test(n) && A[n.slice(2)]; }); }, big: big,
    land: function (o) { if (X.view && X.view !== 'profit') return false; return landOn(o); }, landOff: function (q) { landOff(q); pickOff(true); }, pick: function (o) { if (X.view && X.view !== 'profit') return false; return pickOn(o); }, beat: beat, rupture: rupture, hold: hold, end: end, A: A, REEL: REEL };
})();
