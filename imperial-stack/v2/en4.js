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
    ap45: ['arch/1945-bretton-woods-ap.webp', 438, 649, 'paper', 'Bretton Woods Foes Concede Acceptance', 'The Associated Press, 16 July 1945, in a Biddeford, Maine, newspaper.'],
    /* EN-5c-pick2 (16 Dec): pieces of the 1944 reel, spliced in as frames (kind 'frame', and 'pano' for a wide one, its words beside it; drafts). Public domain, checked on the file page. */
    mwh: ['arch/1914-mount-washington-hotel.webp', 1600, 536, 'pano', 'The Mount Washington Hotel, Bretton Woods', 'Photographic postcard, “Mt. Washington hotel in Bretton Wood, New Hampshire #2”, 1914; copyright Hollis Walton Blair. Library of Congress, Prints and Photographs Division, LCCN 2013646542, via Wikimedia Commons. Public domain (published 1914).'],
    fact: ['arch/1944-final-act-signatures.webp', 1061, 1600, 'frame', 'The Final Act, signed 22 July 1944', 'United Nations Monetary and Financial Conference, “Final Act and Related Documents”, US Government Printing Office, 1944, page 25 (the opening of the signatures). Digitized by FRASER, Federal Reserve Bank of St. Louis. Public domain (a US government work).']
  };
  /* EN-5c-pick3 (Elias, 16 Dec: “unfolded as on the story mode; slower; each one telling something in order, not decorating”): the newsreel's
     four front pages become four pages of the telling, each paper on the words that name it. A paper is an A4 sheet of newsprint made from
     the scan (prototypes/en-5/pick3/sheets-order.py: the masthead, the headline and its decks as printed, the article as grey bars, no
     photographs); it arrives folded in three and opens; the scan itself opens larger on a click. */
  A.p1914a = ['arch/1914-sarajevo.webp', 486, 300, 'paper', 'Austrian heir assassinated', 'A newspaper report of the Sarajevo assassination, 28 June 1914 (paper not identified).'];
  A.p1914b = ['arch/1914-birmingham-gazette.webp', 640, 173, 'paper', 'England and Germany at war', 'Birmingham Gazette, 5 August 1914.'];
  A.p1917 = ['arch/1917-nyt-russia.webp', 1100, 561, 'paper', 'Revolution in Russia; Czar abdicates', 'The New York Times, 16 March 1917.'];
  A.p1918 = ['arch/1918-scioto-armistice.webp', 678, 452, 'paper', 'War is now over', 'The Scioto Gazette, Chillicothe, Ohio, 11 November 1918.'];
  var SHEET = { p1914a: 'arch/sheet-p1914a.webp', p1914b: 'arch/sheet-p1914b.webp', p1917: 'arch/sheet-p1917.webp', p1918: 'arch/sheet-p1918.webp', nixon: 'arch/sheet-nixon.webp', ap45: 'arch/sheet-ap45.webp' };
  var YEAR = { p1914a: '1914', p1914b: '1914', p1917: '1917', p1918: '1918' };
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
    /* EN-5c-pick3b (Elias, 16 Dec: “wrong to say 2001 was already economic interdependence as a weapon … call it ‘calm before the storm’”): drafts. The old
       triad (cloud, AI, the chokepoints · interdependence as a weapon · Pax Silica, export controls, sanctions) is kept as now14, for an era from 2014 if he wants one (pick4) */
    now: ['The calm before the storm', [['cloud', 'the smartphone, the cloud, global supply chains'], ['shield', 'change through trade: Wandel durch Handel'], ['curtain', 'the WTO with China inside it; dollar reserves as insurance']]],
    now14: ['Today', [['cloud', 'cloud, AI, the chokepoints'], ['shield', 'economic security: interdependence as a weapon'], ['curtain', 'Pax Silica, export controls, sanctions']]]
  };
  TRI.y2014 = ['Interdependence as a weapon', TRI.now14[1]];   /* EN-5c-pick4 (Elias, 17 Dec: split at 2014): now14's lines, under the era's name (draft) */
  var ESTERA = { britain: 'type', rivals: 'type', y1944: 'telex', y1991: 'term', now: 'now', y2014: 'now' };
  function card(k) {
    if (k === 'britain') return '<div class="k">Part one</div><div class="orn">· ❦ ·</div><div class="t">Britain’s Order</div><div class="s">the workshop of the world, and its banker</div>';
    if (k === 'rivals') return '<div class="k">Part two</div><div class="orn">· ❦ ·</div><div class="t">The Challengers</div><div class="s">and the crash, 1870 to 1945</div>';
    if (k === 'y1944') { var a = A.ap45; return '<div class="k">Part three · America’s Order</div><div class="clip pap">' + sheetH('ap45') + '</div><div class="src">' + esc(a[5]) + '</div>'; }   /* EN-5c-pick3: the AP's page as a sheet that unfolds */
    if (k === 'y1991') return '<div class="boot"><p>WORLD ORDER BIOS · 26 DEC 1991</p><p>&nbsp;</p><p>&gt; USSR ................ <b>DISSOLVED</b></p><p>&gt; CAMPS ............... <b>1</b></p><p>&gt; LOADING ONE WORLD MARKET</p><p>&gt; WTO.SYS (1 JAN 1995) .. <b>READY</b></p><p>&nbsp;</p><p>&gt; <span class="cur"></span></p></div>';
    if (k === 'y2014') return '<div class="k">From 2014</div><div class="t">Interdependence as a weapon</div><div class="s">sanctions, chokepoints, export controls</div><div class="ln"></div>';   /* EN-5c-pick4: draft */
    return '<div class="k">From 2001</div><div class="t">The calm before the storm</div><div class="s">one market, two poles</div><div class="ln"></div>';   /* pick3b: draft (was “2001 · today · One market, two poles · the order as it stands”) */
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
    nixon: ['Front page', '16 August 1971', 'The day the dollar’s link to gold was cut. The dollar stayed at the centre, now without the constraint.', 'us'],
    mwh: ['From the archive', 'a postcard printed in 1914', 'The hotel thirty years before the conference. In July 1944 this White Mountains resort housed the 44 delegations.', 'us'],   /* EN-6: the bare “1914” under a 1944 scene read as a typing error */
    fact: ['Printed record', '22 July 1944', 'The page where the signatures begin: 44 delegations signed the Final Act, which carried the articles of the IMF and the World Bank.', 'us'],
    p1914a: ['Newspaper', '28 June 1914', '', ''], p1914b: ['Front page', '5 August 1914', '', 'gb'], p1917: ['Front page', '16 March 1917', '', ''], p1918: ['Front page', '11 November 1918', '', '']
  };
  function layer(stage) {
    if (L && L.parentNode === stage) return L;
    if (L && L.parentNode) L.parentNode.removeChild(L);
    L = document.createElement('div'); L.className = 'en4-layer';   /* EN-5b: the archive's pieces can be opened, so only the decorative parts are hidden from assistive technology */
    L.innerHTML = '<div class="en4-fx" aria-hidden="true"><i class="g"></i><i class="f"></i><i class="s"></i><i class="d"></i></div><div class="en4-tri" aria-hidden="true"></div><svg class="en4-ld" aria-hidden="true" focusable="false"></svg><div class="en4-plate"></div><div class="en4-reel" aria-hidden="true"></div><div class="en4-card" aria-hidden="true"></div><button type="button" class="en5-fs" aria-pressed="false"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Full screen</span></button><button type="button" class="en5-fs en5-cb"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 5h16v14H4zM9.3 5v14M14.7 5v14"/></svg><span>Compare the orders</span></button><p class="en5-fst" role="status" hidden></p>';
    stage.appendChild(L); topBar(); fsWire(); stageEl = stage; plateK = ''; if (typeof MP !== 'undefined' && MP.el) { MP.run = false; MP.el = null; } return L;
  }
  var q = function (s) { return L && L.querySelector(s); };
  /* EN-5c-pick (Elias, 16 Dec: “on my laptop the screen seems a bit small for the level of detail, but that could also be because I cannot go
     fullscreen in the artifact. Check that please”): the telling gets its own Full screen. Where the page sits in a frame that does not allow
     it (an artifact's panel may not), the button says so and how to open the page on its own, where the browser's full screen works. */
  var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement || null; };
  /* ---------- EN-6 (19 Dec 2026) · the bar at the top. The telling covered the site's own header, so on a laptop nothing led back to the rest of the Imperial Stack.
     One bar of glass in the look of the era that is told (FB-1, 20 Dec 2026; the tabs in the site's own order): the way back, the site's tabs (their own buttons, pressed for the reader), Explore freely while the order is told,
     Compare the orders once it is the reader's, and Full screen. It stands over the entry screen and the end card too. A phone keeps the site's own header. ---------- */
  var TOP = null, TABS = [['isx-v-map', 'Circuit'], ['isx-v-fin', 'Machinery'], ['isx-v-profit', 'The order'], ['isx-v-story', 'Arm'], ['isx-v-arm', 'Network']];
  var press = function (id) { var t = document.getElementById(id); if (!t) return; if (fsEl() && id !== 'isx-v-profit') { /* full screen stays: it is the page's */ } t.click(); };
  function topBar() {
    if (!TOP) {
      TOP = document.createElement('nav'); TOP.id = 'en6-top'; TOP.setAttribute('aria-label', 'The Imperial Stack: way out of the order');
      TOP.innerHTML = '<button type="button" class="hm" data-v="isx-v-map"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg><span>Back to The Imperial Stack</span></button>'
        + '<span class="tbs">' + TABS.map(function (t) { var now = t[0] === 'isx-v-profit'; return '<button type="button" class="tb' + (now ? ' now' : '') + '" data-v="' + t[0] + '"' + (now ? ' aria-current="page"' : '') + '>' + t[1] + '</button>'; }).join('') + '</span>'
        + '<span class="sp"></span><button type="button" class="fr">Explore freely <span aria-hidden="true">›</span></button><button type="button" class="fr bt" hidden><span aria-hidden="true">‹</span> Return where you left off</button><span class="r"></span>';
      TOP.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b && b.dataset.v !== 'isx-v-profit') { if (X.cmp) X.cmp.close(true); press(b.dataset.v); } });
      TOP.querySelector('.bt').addEventListener('click', function () { if (X.orrEnLive && X.orrEnLive.back) X.orrEnLive.back(); });
      TOP.querySelector('.fr').addEventListener('click', function () { if (land && !land.hidden) landOff(); if (X.orrEnLive && X.orrEnLive.today) X.orrEnLive.today(); });
      X.root.appendChild(TOP); var dk = document.createElement('div'); dk.id = 'en6-dock'; dk.setAttribute('aria-hidden', 'true'); X.root.appendChild(dk);   /* the glass under the controls, in the era's own paper or night (en4.css --g6-*) */
    }
    TOP.querySelector('.bt').hidden = !(X.orrEnLive && X.orrEnLive.place && X.orrEnLive.place());   /* shown only while the reader explores (en4.css) */
    if (L && !PH()) { var r = TOP.querySelector('.r'); r.textContent = ''; L.querySelectorAll('.en5-cb, .en5-fs:not(.en5-cb)').forEach(function (b) { r.appendChild(b); }); var cb = r.querySelector('.en5-cb'); if (cb) { r.insertBefore(cb, r.firstChild); } }
  }
  var fsB = function () { return document.querySelector('#en6-top .en5-fs:not(.en5-cb)') || (L && L.querySelector('.en5-fs:not(.en5-cb)')); }, cbB = function () { return document.querySelector('#en6-top .en5-cb') || (L && L.querySelector('.en5-cb')); };
  function fsSync() { var b = fsB(); if (!b) return; var on = !!fsEl(); b.setAttribute('aria-pressed', String(on)); b.querySelector('span').textContent = on ? 'Leave full screen' : 'Full screen'; }
  function fsTip(on) { var t = L && L.querySelector('.en5-fst'); if (!t) return; if (!on) { t.hidden = true; t.innerHTML = ''; return; }
    t.innerHTML = 'Full screen is blocked inside this frame. Open the page on its own (in the Claude app: the artifact’s own link, in a browser tab), then use your browser’s full screen: F11, or Control-Command-F on a Mac. <button type="button" class="x" aria-label="Close this note">×</button>';
    t.hidden = false; t.querySelector('.x').addEventListener('click', function () { fsTip(false); }); }
  /* EN-5d: on a phone the compare button stands under the picture, not on it */
  function cbAt() { var b = cbB(), c = X.orrEnLive && X.orrEnLive.centre; if (b && c && window.innerWidth < 641) { try { b.style.setProperty('--cbt', Math.round(c().bottom + 12) + 'px'); } catch (e) { /* the picture is not laid out yet */ } } }
  window.addEventListener('resize', function () { setTimeout(cbAt, 250); });
  function fsWire() { var b = fsB(), cb0 = cbB(); fsSync(); cb0.setAttribute('aria-pressed', String(!!(X.cmp && X.cmp.on))); cb0.addEventListener('click', function () { if (!X.cmp) return; if (X.cmp.on) X.cmp.close(); else X.cmp.open('2026'); }); cbAt();   /* EN-6: the button is a toggle */
    b.addEventListener('click', function () {
      if (fsEl()) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* gone */ } return; }
      var d = document.documentElement, rq = d.requestFullscreen || d.webkitRequestFullscreen, ok = document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false && rq;
      if (!ok) { fsTip(true); return; }
      try { var r = rq.call(d); if (r && r.catch) r.catch(function () { fsTip(true); }); } catch (e) { fsTip(true); } }); }
  document.addEventListener('fullscreenchange', function () { fsSync(); fsTip(false); setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 120); });
  document.addEventListener('webkitfullscreenchange', fsSync);

  /* the triad stands in the stage's left column, its left edge on the clock's, under the clock's footnote (Elias, 14 Dec: on Britain's it sat badly in the margin) */
  function placeTri(ctx) {
    var t = q('.en4-tri'); if (!t) return; var sr = ctx.stage.getBoundingClientRect();
    if (PH()) { t.style.left = t.style.top = ''; return; }
    var host = ctx.wrap || ctx.stage, yr = host.querySelector('.orr-yr'), fn = host.querySelector('.orr-fn'), yb = yr && yr.getClientRects().length ? yr.getBoundingClientRect() : null, fb = fn && fn.getClientRects().length && fn.offsetHeight ? fn.getBoundingClientRect() : null;
    var x = yb ? yb.left - sr.left : (ctx.hp ? ctx.hp[0] : 24), lo = window.innerHeight <= 780, y = fb ? fb.bottom - sr.top + (lo ? 8 : 16) : yb ? yb.bottom - sr.top + (lo ? 8 : 26) : 140;   /* FB-1: on a low window closer to the clock, so it ends above the portrait */
    t.style.left = Math.max(28, Math.round(x)) + 'px'; t.style.top = Math.round(y) + 'px';
  }
  var plateAt = 0, ldT = 0;
  /* EN-5c-pick3b (Elias, 16 Dec: “the new presentation is liked, but now too small, and the whole image should not have been removed. It should look
     like paper uncrumpling from a ball into the headline”): the scan itself again, larger, arriving as a crumpled ball that opens flat over 1.5 s;
     the creases stay faintly. The made-up A4 sheets (arch/sheet-*.webp) are no longer drawn. */
  function sheetH(k) { var a = A[k]; return '<span class="crum" data-k="' + k + '"><img alt="' + esc(a[4]) + '" decoding="async" width="' + a[1] + '" height="' + a[2] + '" src="' + url(a[0]) + '"><i class="crz"></i></span>'; }
  var CRZ = '';   /* the creases: one texture of facets, drawn once (seeded, so every visit sees the same paper) */
  function creases() { if (CRZ) return CRZ; try { var c = document.createElement('canvas'), n = 9, W = 600, x = c.getContext('2d'), sd = 1971; c.width = c.height = W;
      var R = function () { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }, P = [];
      x.fillStyle = '#808080'; x.fillRect(0, 0, W, W);
      for (var i = 0; i <= n; i++) { P[i] = []; for (var j = 0; j <= n; j++) P[i][j] = [j * W / n + (j % n ? (R() - .5) * W / n * .8 : 0), i * W / n + (i % n ? (R() - .5) * W / n * .8 : 0)]; }
      var tri = function (a, b, d) { var v = Math.round(128 + (R() - .5) * 70); x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(d[0], d[1]); x.closePath(); x.fill(); };
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var a = P[i][j], b = P[i][j + 1], d = P[i + 1][j], e = P[i + 1][j + 1]; if (R() < .5) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); } }
      x.lineWidth = 1.1; for (i = 0; i < 46; i++) { var r = P[1 + Math.floor(R() * (n - 1))][1 + Math.floor(R() * (n - 1))], t = P[Math.floor(R() * (n + 1))][Math.floor(R() * (n + 1))]; x.strokeStyle = R() < .5 ? 'rgba(40,40,40,.55)' : 'rgba(235,235,235,.6)'; x.beginPath(); x.moveTo(r[0], r[1]); x.lineTo(t[0], t[1]); x.stroke(); }
      CRZ = c.toDataURL('image/jpeg', .82); } catch (e) { CRZ = 'none'; } return CRZ; }
  /* the ball's outline and the sheet's, as polygons of the same 20 points (so the one can become the other) */
  function shapes(k) { var N = 20, sd = 0, ball = [], flat = [], i; for (i = 0; i < k.length; i++) sd = (sd * 31 + k.charCodeAt(i)) % 2147483647; sd = sd || 7;
    var R = function () { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (i = 0; i < N; i++) { var t = i / N, pr = t * 4, sx, sy; if (pr < 1) { sx = pr; sy = 0; } else if (pr < 2) { sx = 1; sy = pr - 1; } else if (pr < 3) { sx = 3 - pr; sy = 1; } else { sx = 0; sy = 4 - pr; }
      flat.push((sx * 100).toFixed(1) + '% ' + (sy * 100).toFixed(1) + '%'); var an = Math.atan2(sy - .5, sx - .5), rr = .2 + R() * .09; ball.push((50 + Math.cos(an) * rr * 100).toFixed(1) + '% ' + (50 + Math.sin(an) * rr * 100 * 1.25).toFixed(1) + '%'); }
    return ['polygon(' + ball.join(',') + ')', 'polygon(' + flat.join(',') + ')']; }
  var FLT = null;   /* one displacement filter, its strength stepped while a paper opens or closes */
  function filt() { if (FLT && FLT.isConnected) return FLT; var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = '<svg width="0" height="0"><filter id="en4-crf" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
    document.body.appendChild(d); FLT = d.querySelector('feDisplacementMap'); return FLT; }
  function crumple(it, D, closing, done) {   /* closing: back into a ball (when the line names the next piece) */
    var cr = it.querySelector('.crum'), cap = it.querySelector('figcaption'); if (!cr) { if (done) done(); return null; }
    var z = cr.querySelector('.crz'), S = shapes(cr.dataset.k || 'p'), f = filt(), t0 = performance.now(), k0 = closing ? 0 : 1;
    z.style.backgroundImage = 'url(' + creases() + ')';
    var B0 = { clipPath: S[0], transform: 'translate(0, 30px) scale(.22) rotate(-38deg)', filter: 'brightness(.84)' }, B1 = { clipPath: S[0], transform: 'translate(0, 12px) scale(.3) rotate(-14deg)', filter: 'brightness(.86)' }, F1 = { clipPath: S[1], transform: 'none', filter: 'brightness(1)' };
    /* opening: the ball lands and turns (the first fifth), then the paper spreads out to its edges; closing: the reverse, quicker */
    var a = closing ? cr.animate([F1, Object.assign({ offset: .45 }, B1), B0], { duration: D, easing: 'cubic-bezier(.5,0,.75,.35)', fill: 'forwards' })
      : cr.animate([Object.assign({ easing: 'cubic-bezier(.2,.7,.3,1)' }, B0), Object.assign({ offset: .2, easing: 'cubic-bezier(.45,.05,.2,1)' }, B1), F1], { duration: D, fill: 'backwards' });
    z.animate(closing ? [{ opacity: .18 }, { opacity: .95 }] : [{ opacity: .95 }, { opacity: .9, offset: .3 }, { opacity: .18 }], { duration: D, easing: 'ease-out', fill: closing ? 'forwards' : 'backwards' });
    cr.style.filter = 'url(#en4-crf)';
    /* the creases' displacement follows the animation's own clock (so a slowed or paused animation stays in step) */
    var step = function () { var ct = a.currentTime == null ? D : +a.currentTime, u = Math.max(0, Math.min(1, ct / D)), v = closing ? u * u : (u < .2 ? 1 : 1 - Math.pow((u - .2) / .8, .7)); f.setAttribute('scale', (Math.max(0, v) * 42).toFixed(1));
      if (u < 1 && it.isConnected && a.playState !== 'finished') requestAnimationFrame(step); else { f.setAttribute('scale', '0'); if (!closing) cr.style.filter = ''; } };
    requestAnimationFrame(step);
    if (cap) cap.animate(closing ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: .78 }, { opacity: 1 }], { duration: closing ? D * .4 : D + 200, fill: closing ? 'forwards' : 'backwards' });
    if (done) a.finished.then(done, done); return a; }
  function itemH(k) { var a = A[k], c = CX[k] || ['', '', '', ''];
    if (SHEET[k]) return '<div class="it pap" data-k="' + k + '" data-kind="sheet" style="--ar:' + (a[1] / a[2]).toFixed(3) + '"><button type="button" class="pl"><span class="sr">Open larger: </span><figure>' + sheetH(k)
      + '<figcaption><span class="kd">' + esc(c[0] + ' · ' + c[1]) + '</span><b>' + esc(a[4]) + '</b>' + (c[2] ? '<span class="why">' + esc(c[2]) + '</span>' : '') + '</figcaption></figure></button></div>';
    return '<div class="it" data-k="' + k + '" data-kind="' + a[3] + '" style="--ar:' + (a[1] / a[2]).toFixed(3) + '"><button type="button" class="pl"><span class="sr">Open larger: </span><figure><span class="ph"><img alt="' + esc(a[4]) + '" decoding="async" width="' + a[1] + '" height="' + a[2] + '" src="' + url(a[0]) + '"></span>'
      + '<figcaption><span class="kd">' + esc(c[0] + ' · ' + c[1]) + '</span><b>' + esc(a[4]) + '</b><span class="why">' + esc(c[2]) + '</span></figcaption></figure></button></div>'; }
  /* EN-5c-pick3 (Elias, 16 Dec: “one at a time … each landing on the words that name it … then folded away before the next”): the stage holds
     one piece; when the line names the next, the one before folds away (a paper) or steps back (a poster, a tin, a book), then the next arrives */
  function unfold(it, D) { var cr = it && it.querySelector && it.querySelector('.crum'); if (cr) cr.querySelector('.crz').style.backgroundImage = 'url(' + creases() + ')'; if (rm() || !it || !it.animate || document.hidden) return; crumple(it, D, false); }
  function goAway(it, done) { if (!it) { done(); return; } if (rm() || !it.animate || document.hidden) { if (it.parentNode) it.parentNode.removeChild(it); done(); return; }
    var sh = it.querySelector('.sheet'), cap = it.querySelector('figcaption'), D = 520, a;
    if (it.querySelector('.crum')) { crumple(it, 560, true, function () { if (it.parentNode) it.parentNode.removeChild(it); done(); }); return; }   /* pick3b: a paper crumples back into its ball */
    if (cap) cap.style.opacity = '0';
    if (sh) { sh.querySelector('.b').animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(178deg)' }], { duration: D * .45, fill: 'forwards', easing: 'ease-in' });
      sh.querySelector('.t').animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(0deg)', offset: .4 }, { transform: 'rotateX(-178deg)' }], { duration: D * .8, fill: 'forwards', easing: 'ease-in' });
      a = sh.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'none', offset: .7 }, { opacity: 0, transform: 'translate(0, 40px) scale(.6) rotate(-8deg)' }], { duration: D, fill: 'forwards', easing: 'cubic-bezier(.5,0,.7,.4)' }); }
    else a = it.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(14px, 6px) rotate(2deg)' }], { duration: 320, fill: 'forwards', easing: 'ease-in' });
    var fin = function () { if (it.parentNode) it.parentNode.removeChild(it); done(); }; a.finished.then(fin, fin); }
  var plateGo = 0, UN = [];
  /* EN-6: a name half under an archive piece reads as a fault; while the piece lies there, the names it touches step aside */
  function under() { UN.forEach(function (t) { t.style.removeProperty('display'); }); UN = []; if (!stageEl || !stageEl.isConnected) return; var R = [].map.call(document.querySelectorAll('.en4-plate.on .it, .en5-mini.on'), function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width > 8; }); if (!R.length) return;
    stageEl.querySelectorAll('svg.orr-svg text, .orr-en5w text').forEach(function (t) { if (t.querySelector('textPath') || !t.getClientRects().length) return; var r = t.getBoundingClientRect(); if (r.width > 2 && R.some(function (p) { return Math.min(r.right, p.right) - Math.max(r.left, p.left) > 3 && Math.min(r.bottom, p.bottom) - Math.max(r.top, p.top) > 3; })) UN.push(t); }); UN.forEach(function (t) { t.style.setProperty('display', 'none', 'important'); }); }
  function showPlate(ks) {
    var p = q('.en4-plate'); if (!p) return; ks = (ks || []).slice(-1); var k = ks.join(','); if (k === plateK) { fitPlate(); return; } plateK = k; var me = ++plateGo;
    var old = p.querySelector('.it');
    if (!k) { goAway(old, function () { if (me !== plateGo) return; p.classList.remove('on'); clearInterval(ldT); ldT = 0; leader(); under(); }); return; }
    var put = function () { if (me !== plateGo || !L) return; p.querySelectorAll('.it').forEach(function (e) { e.parentNode.removeChild(e); }); p.insertAdjacentHTML('beforeend', itemH(k)); var it = p.lastElementChild;
      p.dataset.n = 1; p.classList.add('on'); plateAt = performance.now();
      if (SHEET[k]) unfold(it, 1500); else if (it.animate && !rm()) it.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
      if (YEAR[k] && X.orrEnLive && X.orrEnLive.clockTo) X.orrEnLive.clockTo(YEAR[k]);
      it.querySelector('.pl').addEventListener('click', function () { big(k, it.querySelector('.pl')); });
      fitPlate(); clearInterval(ldT); var n = 0; ldT = setInterval(function () { if (!plateK || ++n > 40) { clearInterval(ldT); ldT = 0; } fitPlate(); if (n === 5 || n === 16 || n === 40) under(); }, 120);   /* the camera may still travel: the leader follows it for a few seconds */
      if (k === 'mwh') fullFrame(k); };
    if (old) goAway(old, put); else put();
  }
  /* EN-5c-pick3 (Elias, 16 Dec: “be creative in thinking about potential historical imagery to add full-screen. I think that should barely ever
     happen”): once in the telling, the archive takes the whole frame. At “at Bretton Woods” the reel cuts to the Mount Washington Hotel, the
     photograph drifting slowly as a newsreel's camera would, for about three seconds; then it settles into its spliced frame. Forward only;
     none under reduced motion, Pause motion or Back; a press ends it. */
  var FF = null;
  function fullFrame(k, n) {
    if (FL.run) { var b0 = cur; if ((n || 0) < 40) setTimeout(function () { if (cur === b0 && plateK === k) fullFrame(k, (n || 0) + 1); }, 200); return; }   /* the newsreel's own opening first; the cut comes after its title card */
    ffOff(); var st = stageEl; if (!st || rm() || X.orrPaused || document.hidden || !(cur && cur.__fwd)) return; var a = A[k];
    var g = st.querySelector('.en5-strip .gate'), sr = st.getBoundingClientRect(), r = g && g.getClientRects().length ? g.getBoundingClientRect() : sr;
    var o = document.createElement('div'); o.className = 'en5-ff'; o.setAttribute('aria-hidden', 'true'); Object.assign(o.style, { left: (r.left - sr.left) + 'px', top: (r.top - sr.top) + 'px', width: r.width + 'px', height: r.height + 'px' });
    o.innerHTML = '<i style="background-image:url(' + url(a[0]) + ')"></i><p><b>' + esc(a[4]) + '</b> · ' + esc((CX[k] || [])[1] || '') + '</p>'; st.appendChild(o); FF = { el: o, A: [] };
    var im = o.querySelector('i'); if (!o.animate) return;
    FF.A.push(o.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .84 }, { opacity: 0 }], { duration: 3600, fill: 'forwards' }));
    FF.A.push(im.animate([{ transform: 'scale(1.12) translateX(2.5%)' }, { transform: 'scale(1.02) translateX(-2%)' }], { duration: 3600, easing: 'linear', fill: 'forwards' }));
    FF.A[0].finished.then(ffOff, function () { /* ended by a press */ });
  }
  function ffOff() { if (!FF) return false; var f = FF; FF = null; f.A.forEach(function (a) { try { a.cancel(); } catch (e) { /* gone */ } }); if (f.el.parentNode) f.el.parentNode.removeChild(f.el); return true; }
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
    if (X.root.classList.contains('en5-mapon')) { e = s.querySelector('.en5-mk.full .st.hub .dt'); if (!e) return null; }   /* EN-5c-pick3: on a map the leader runs to the place itself */
    if (!e || !e.getClientRects().length) return null; var r = e.getBoundingClientRect(), sr = s.getBoundingClientRect();
    if (r.width > 80) { var best = null; e.querySelectorAll('circle').forEach(function (c) { var q = c.getBoundingClientRect(); if (q.width > 4 && q.width < 80 && getComputedStyle(c).opacity !== '0' && (!best || q.width < best.width)) best = q; }); if (best) r = best; else r = { left: r.left + r.width / 2 - 14, top: r.top + r.height / 2 - 14, width: 28, height: 28 }; }   /* a sun's glow is wide: aim at its core */
    return { x: r.left + r.width / 2 - sr.left, y: r.top + r.height / 2 - sr.top, r: Math.max(6, Math.min(26, r.width / 2 + 4)) };
  }
  function leader() {
    var g = q('.en4-ld'); if (!g) return; if (!plateK || !stageEl) { g.innerHTML = ''; return; }
    var sr = stageEl.getBoundingClientRect(), h = '';
    q('.en4-plate').querySelectorAll('.it').forEach(function (it, i) { var c = CX[it.dataset.k], t = c && target(c[3]); if (!t) return; var ph = it.querySelector('.ph, .sheet'); if (!ph) return; var r = ph.getBoundingClientRect();
      var x0 = r.left - sr.left - 2, y0 = r.top - sr.top + r.height * .5; if (t.x > x0 - 30) return; var tb6 = q('.en4-tri.on'), tr6 = tb6 && tb6.getClientRects().length ? tb6.getBoundingClientRect() : null; if (tr6 && t.x + sr.left > tr6.left - 4 && t.x + sr.left < tr6.right + 4 && t.y + sr.top > tr6.top - 4 && t.y + sr.top < tr6.bottom + 4) return;   /* EN-6: nor a ring on the card */   /* the place sits under the piece: no line */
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

  /* ---------- EN-5c-pick · the opening of Britain's order (Elias, 16 Dec: “the beginning … is visually super boring and should have more
     going on. Perhaps you could show a map of the world with the flows as described by Arrighi going from Genoa to Amsterdam to London to
     the US”). An engraved chart of the Atlantic world under the title card: capital's home moves from Genoa to Amsterdam to London, a ship on
     each passage; the camera then draws back and a steamer crosses to New York. Arrighi's four systemic cycles of accumulation, his dates.
     Land: v2/en5-map.js (Natural Earth, Mercator). A press finishes it; reduced motion and Back show the end state. ---------- */
  var MP = { el: null, raf: 0, t0: 0, run: false, sv: null };
  var SEATS = [['genoa', 'Genoa', '15th to early 17th century'], ['amsterdam', 'Amsterdam', 'late 16th to most of the 18th c.'], ['london', 'London', 'mid-18th to early 20th century'], ['newyork', 'New York', 'the United States, late 19th century on']];
  var LEGS = [[0, 1, 1000, 2100, -0.22], [1, 2, 2200, 2900, 0.35], [2, 3, 4000, 5600, 0.16]];   /* [from, to, start ms, end ms, bow] */
  var MEND = 5900, SHIP = 'M-11 3h22l-4 4H-7zM-1 3V-12M5 3V-8M-1-11l-8 11h8M5-7l5 9H5M-1-10l7 6', STEAM = 'M-12 3h24l-4 5H-8zM-9 3V0h16v3M-4 0v-6h4v6M3 0v-5h3v5M-3-8q2-2 1-4M4-7q2-2 1-4';
  function mapBuild(stage) {
    var M = X.en5Map; if (!M) return null; if (MP.el && MP.el.isConnected) return MP.el;
    var el = document.createElement('div'); el.className = 'en5-map'; el.setAttribute('aria-hidden', 'true');
    var leg = LEGS.map(function (g, i) { return '<path class="rt' + (i === 2 ? ' far' : '') + '" data-i="' + i + '"/><path class="sh" data-i="' + i + '" d="' + (i === 2 ? STEAM : SHIP) + '"/>'; }).join('');
    var seat = SEATS.map(function (s, i) { var p = M.pts[s[0]]; return '<g class="st" data-i="' + i + '" data-x="' + p[0] + '" data-y="' + p[1] + '"><circle class="rg" r="9"/><circle class="dt" r="4.5"/><text class="n">' + esc(s[1].toUpperCase()) + '</text><text class="d">' + esc(s[2]) + '</text></g>'; }).join('');
    el.innerHTML = '<svg viewBox="0 0 ' + M.W + ' ' + M.H + '" preserveAspectRatio="xMidYMid slice"><path class="gr" d="' + M.grat + '"/><g class="wl"><path class="w1" d="' + M.land + '"/><path class="w2" d="' + M.land + '"/><path class="w3" d="' + M.land + '"/><path class="w4" d="' + M.land + '"/></g><path class="ld" d="' + M.land + '"/>' + leg + seat + '</svg>'
      + '<p class="cap"><b>Capital’s home has moved before: Genoa, Amsterdam, London, then across the Atlantic.</b><span>After Giovanni Arrighi, <i>The Long Twentieth Century</i> (1994): the four systemic cycles of accumulation. * Dates as he gives them (Introduction, 2010 edition, pp. 7–8).</span></p>';
    L.insertBefore(el, L.querySelector('.en4-tri')); MP.el = el; MP.sv = el.querySelector('svg'); return el;
  }
  /* the two views, in the map's units, fitted to the stage's shape: close on the North Sea and the Ligurian coast, then the Atlantic */
  function mapView(k) { var M = X.en5Map, r = (MP.sv || stageEl).getBoundingClientRect(), a = r.width / Math.max(1, r.height), ph = PH();
    var V = k ? (ph ? [330, 0, 1000] : [-80, 0, 1500]) : (ph ? [985, 0, 320] : [788, 206, 694]);   /* [x, y, width]: the height follows the map's box */
    var w = V[2], h = w / a; if (k) return [V[0], ph ? 264 : (M.H - h) / 2 + 40, w, h]; return [V[0], ph ? 425 - h / 2 : V[1], w, h]; }
  function qpt(a, b, bow, t) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cx = mx - dy * bow, cy = my + dx * bow, u = 1 - t; return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]; }
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  function mapDraw(t) {
    var sv = MP.sv, M = X.en5Map; if (!sv || !stageEl) return; var r = sv.getBoundingClientRect();
    var A0 = mapView(0), A1 = mapView(1), k = ease((t - 3000) / 1600), v = A0.map(function (x, i) { return x + (A1[i] - x) * k; });
    sv.setAttribute('viewBox', v.map(function (x) { return x.toFixed(1); }).join(' ')); var u = v[2] / Math.max(1, r.width); sv.style.setProperty('--u', u.toFixed(4));
    var P = SEATS.map(function (s) { return M.pts[s[0]]; });
    LEGS.forEach(function (g, i) { var p = (t - g[2]) / (g[3] - g[2]), f = Math.max(0, Math.min(1, p)), rt = sv.querySelector('.rt[data-i="' + i + '"]'), sh = sv.querySelector('.sh[data-i="' + i + '"]'), d = '';
      if (f > 0) { var n = Math.max(2, Math.round(48 * f)); for (var j = 0; j <= n; j++) { var q = qpt(P[g[0]], P[g[1]], g[4], f * j / n); d += (j ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } }
      rt.setAttribute('d', d || 'M0 0');
      var s = ease(f), q2 = qpt(P[g[0]], P[g[1]], g[4], s), west = P[g[1]][0] < P[g[0]][0];
      sh.setAttribute('transform', 'translate(' + q2[0].toFixed(1) + ' ' + q2[1].toFixed(1) + ') scale(' + (u * (i === 2 ? 1.25 : 1.1) * (west ? -1 : 1)).toFixed(3) + ' ' + (u * (i === 2 ? 1.25 : 1.1)).toFixed(3) + ')');
      sh.style.opacity = p > 0 && p < 1 ? Math.min(1, p * 6, (1 - p) * 6).toFixed(2) : 0; });
    var at = [600, 2100, 2900, 5600];
    sv.querySelectorAll('.st').forEach(function (g, i) { var on = t >= at[i], x = +g.dataset.x, y = +g.dataset.y, nx = i === 3 ? at.length : i + 1, past = i < 2 && t >= at[nx] + 200;
      g.classList.toggle('on', on); g.classList.toggle('past', past); g.classList.toggle('now', on && !past && i === 2); g.classList.toggle('next', i === 3);
      g.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + u.toFixed(4) + ')');
      var dx = i === 2 ? -14 : 13, an = i === 2 ? 'end' : 'start', dy = i === 1 ? -12 : i === 2 ? 22 : i === 3 ? 22 : 4;
      if (i === 2 && k > .5) dy = -12;   /* London's name rises clear of the Channel once the camera has drawn back */
      var tight = PH() && k > .5 && i < 2; if (tight) { an = 'end'; dx = -11; dy = i === 1 ? -36 : 22; }   /* a phone: the past seats' names turn inland, their dates rest */
      g.classList.toggle('tight', tight);
      g.querySelectorAll('text').forEach(function (tx, j) { tx.setAttribute('x', dx); tx.setAttribute('y', dy + j * 17); tx.setAttribute('text-anchor', an); }); });
    MP.el.classList.toggle('wide', k > .5); MP.el.style.setProperty('--fade', Math.min(1, Math.max(0, (t - 200) / 700)).toFixed(3));
  }
  function mapTick(now) { MP.raf = 0; if (!MP.run) return; var t = now - MP.t0; mapDraw(Math.min(MEND, t)); if (t >= MEND) { MP.run = false; return; } MP.raf = requestAnimationFrame(mapTick); }
  function mapOn(b, whole) {
    var el = mapBuild(stageEl); if (!el) return; el.classList.add('on'); var c = q('.en4-card');
    cancelAnimationFrame(MP.raf); MP.raf = 0;
    if (whole || rm() || document.hidden) { MP.run = false; c.classList.add('up'); mapDraw(MEND); return; }
    c.classList.remove('up'); MP.run = true; MP.t0 = performance.now(); mapDraw(0);
    setTimeout(function () { if (MP.run && cur === b) c.classList.add('up'); }, 500); MP.raf = requestAnimationFrame(mapTick);
  }
  function mapEnd() { if (!MP.run) return false; MP.run = false; cancelAnimationFrame(MP.raf); MP.raf = 0; var c = q('.en4-card'); if (c) c.classList.add('up'); mapDraw(MEND); return true; }
  function mapOff() { MP.run = false; cancelAnimationFrame(MP.raf); MP.raf = 0; if (MP.el) MP.el.classList.remove('on'); var c = q('.en4-card'); if (c) c.classList.remove('up'); }
  window.addEventListener('resize', function () { if (MP.el && MP.el.classList.contains('on') && !MP.run) mapDraw(MEND); });

  /* ---------- EN-5c-pick · 1944 as a reel being played (look C, v2/orderin.js filmLook). Coming forward into the Bretton Woods pages the film
     starts as a newsreel did: the leader counts down, then the title card, with one line from the conference's own record; between pages the
     film is pulled down a frame. Dust and a hair on the print and the running perforations are CSS (v2/en4.css). A press finishes the opening;
     none of it under reduced motion, Pause motion or Back. ---------- */
  var FL = { k: '', el: null, T: [], A: [], run: false };
  var MORG = ['“That sort of extreme nationalism belongs to an era that is dead.”', 'Henry Morgenthau Jr., US Secretary of the Treasury, closing the conference, 22 July 1944'];
  function gateBox() { var g = stageEl && stageEl.querySelector('.en5-strip .gate'); if (!g || !g.getClientRects().length) return null; var r = g.getBoundingClientRect(), sr = stageEl.getBoundingClientRect(); return { l: r.left - sr.left, t: r.top - sr.top, w: r.width, h: r.height }; }
  function filmOff() { FL.T.forEach(clearTimeout); FL.T = []; FL.A.forEach(function (a) { try { a.finish(); } catch (e) { /* gone */ } }); FL.A = []; FL.run = false; if (FL.el && FL.el.parentNode) FL.el.parentNode.removeChild(FL.el); FL.el = null; }
  function opening(b) {
    filmOff(); var G = gateBox(); if (!G || !stageEl) return; var o = document.createElement('div'); o.className = 'en5-lead'; o.setAttribute('aria-hidden', 'true');
    Object.assign(o.style, { left: G.l + 'px', top: G.t + 'px', width: G.w + 'px', height: G.h + 'px' });
    o.innerHTML = '<div class="ldr"><i class="sw"></i><i class="c1"></i><i class="c2"></i><i class="x"></i><b>3</b></div><div class="ttl"><div class="fr"><p class="k">A newsreel · July 1944</p><p class="t">Bretton Woods, N.H.</p><p class="s">44 nations meet at the Mount Washington Hotel</p><p class="q">' + esc(MORG[0]) + '</p><p class="by">' + esc(MORG[1]) + '</p></div></div><i class="fl"></i>';
    stageEl.appendChild(o); FL.el = o; FL.run = true; var at = function (ms, fn) { FL.T.push(setTimeout(function () { if (FL.el === o) fn(); }, ms)); };
    [90, 260, 520, 900, 1400].forEach(function (ms) { at(ms, function () { var g2 = gateBox(); if (g2) Object.assign(o.style, { left: g2.l + 'px', top: g2.t + 'px', width: g2.w + 'px', height: g2.h + 'px' }); }); });   /* EN-6: the frame finds its size as the card settles; the leader left a strip of map under it */
    var n = o.querySelector('.ldr b'), ldr = o.querySelector('.ldr'), ttl = o.querySelector('.ttl'), fl = o.querySelector('.fl');
    if (o.animate) FL.A.push(o.querySelector('.sw').animate([{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }], { duration: 620, iterations: 2, easing: 'linear' }));
    at(620, function () { n.textContent = '2'; });
    at(1240, function () { ldr.style.display = 'none'; if (fl.animate) FL.A.push(fl.animate([{ opacity: .95 }, { opacity: 0 }], { duration: 160, fill: 'forwards' })); ttl.classList.add('on'); });
    at(4900, function () { if (o.animate) FL.A.push(o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards', easing: 'ease-in' })); });
    at(5340, function () { filmOff(); });
  }
  function advance() {
    var st = stageEl && stageEl.querySelector('.en5-strip'), g = st && st.querySelector('.gate'); if (!g || !g.animate || rm() || document.hidden) return;
    var h = g.offsetHeight + 14, o = { duration: 260, easing: 'cubic-bezier(.55,0,.25,1)' };
    g.animate([{ transform: 'translateY(' + h + 'px)' }, { transform: 'none' }], o);
    ['::before', '::after'].forEach(function (pe) { try { st.animate([{ transform: 'translateY(' + h + 'px)' }, { transform: 'none' }], Object.assign({ pseudoElement: pe }, o)); } catch (e) { /* no pseudo animation */ } });
    stageEl.querySelectorAll(':scope > svg.orr-svg, :scope > .orr-en5w').forEach(function (e) { e.animate([{ opacity: 0, transform: 'translateY(' + Math.round(h * .5) + 'px)' }, { opacity: 0, offset: .55 }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,0,.2,1)' }); });
  }
  function film5(b, F, was) {
    if (!(X.root.dataset.film === 'c' && b.id === 'y1944')) { filmOff(); FL.k = ''; return; }
    var sig = ['cw44', 'cwPole', 'ev5peg'].filter(function (f) { return (F || []).indexOf(f) >= 0; }).join(',');
    if (was !== b) { FL.k = sig; if (was && idx(was) < idx(b) && !rm() && !document.hidden && !X.orrPaused) setTimeout(function () { if (cur === b) opening(b); }, 60); return; }
    if (sig !== FL.k) { FL.k = sig; if (!FL.run) advance(); }
  }

  /* ---------- a beat (called by v2/orderin.js after the stage has taken the beat's picture) ---------- */
  function beat(b, F, era, ctx) {
    if (!b || !ctx || !ctx.stage) return; layer(ctx.stage); var was = cur; cur = b; if (was !== b) { b.__fwd = !!(was && idx(was) < idx(b)); ffOff(); }
    if (R && R.b !== b) finishR();   /* Back, or a press, during a rupture: it ends at once */
    var est = b.est || '', isReel = !!b.reel, c = q('.en4-card');
    X.root.classList.toggle('en4-cardbeat', !!(est || isReel)); X.root.dataset.en4 = est ? 'est-' + est : isReel ? 'reel' : '';
    /* the card */
    if (est) { if (c.dataset.k !== est) { c.dataset.k = est; c.className = 'en4-card ' + ESTERA[est]; c.innerHTML = card(est); }
      c.classList.add('on'); c.classList.toggle('wait', !!(R && R.b === b && R.kind !== 'burn')); if (was !== b) entrance(c, est, R && R.b === b ? { burn: 650, tear: 1150, crt: 700 }[R.kind] : 0); }
    else { c.classList.remove('on'); c.dataset.k = ''; }
    if (est === 'britain' && X.en5Map) { if (was !== b || !MP.el || !MP.el.isConnected || !MP.el.classList.contains('on')) mapOn(b, !!(was && idx(was) > idx(b))); } else mapOff();   /* EN-5c-pick: Arrighi's map under Part one's card */
    /* the triad: on the establishing scene, and on through the drawn scenes of the film and the newspaper, where the left column is free */
    var busy = (F || []).some(function (f) { return /^(gbSteel|count|pil|ghost|iph|arr)$/.test(f); });   /* the left column's own panels (v2/orderin.js) have the room then */
    var tk = est || (b.y || busy ? '' : triOf(b)), t = q('.en4-tri');
    if (tk) { if (t.dataset.k !== tk) { t.dataset.k = tk; t.innerHTML = tri(tk); } var nt0 = ctx.note || '', np = t.querySelector('.nt'); if (!np) { np = document.createElement('p'); np.className = 'nt'; t.appendChild(np); } np.textContent = nt0; np.hidden = !nt0; ctx.wrap.classList.add('en6-tri'); /* EN-6: the asterisk's note stands at the foot of the card, never on the map */ t.className = 'en4-tri on ' + (est ? 'big ' : 'small ') + era; placeTri(ctx); var late = !!(R && R.b === b); t.style.visibility = late ? 'hidden' : '';   /* during a rupture the clock is still on its way: the triad waits for its place */
      [450, 1900].forEach(function (ms) { setTimeout(function () { if (cur === b && L) { placeTri(ctx); if (ms > 1000 || !R) t.style.visibility = ''; } }, ms); }); }   /* again once the footnote's font has set its lines, and once a rupture has turned the era and the clock stands in its new place */
    else { t.className = 'en4-tri'; t.dataset.k = ''; ctx.wrap.classList.remove('en6-tri'); }
    /* the newsreel */
    if (isReel) { if (!(was && was.id === b.id)) reel(b.reel, was && was.id && idx(was) > idx(b)); }
    else { var r = q('.en4-reel'); if (r && r.classList.contains('on')) { r.classList.remove('on'); reelT.forEach(clearTimeout); reelT = []; reelOn = false; } }
    /* the archive's insert: the last A: flag fired on this beat */
    var ks = []; (F || []).forEach(function (f) { var m = /^A:(\w+)$/.exec(f); if (m && A[m[1]] && ks.indexOf(m[1]) < 0) ks.push(m[1]); }); if (b.id === 'y1944' && ks[ks.length - 1] === 'mwh' && (F || []).indexOf('cwPole') >= 0) ks = [];   /* EN-5d: the hotel's postcard leaves with its two pages; it stood over the note on the socialist states */ showPlate(est || isReel ? [] : ks.slice(-1));
    /* the film's motion */
    motion(era); film5(b, F, was); [600, 2200].forEach(function (ms) { setTimeout(function () { if (cur === b && L) under(); }, ms); });
    lastEra = era;
  }
  function idx(b) { var B = X.LINES && X.LINES.profit && X.LINES.profit.intro; return B ? B.indexOf(b) : 0; }
  /* the triad of the order a drawn scene belongs to: the last establishing scene before it (none in the longue durée's prologue) */
  function triOf(b) { if (b.era !== 'type' && b.era !== 'telex') return ''; var B = X.LINES.profit.intro, i = B.indexOf(b), k = ''; for (var j = 0; j <= i; j++) if (B[j].est) k = B[j].est; return k; }
  function entrance(c, k, delay) {
    if (rm() || !c.animate) return;
    if (k === 'y1944') { var cl = c.querySelector('.clip'); if (delay) { cl.style.visibility = 'hidden'; setTimeout(function () { cl.style.visibility = ''; unfold(cl, 1500); }, delay); } else unfold(cl, 1500); return; }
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
  function hold() { if (R) { finishR(); return true; } if (ffOff()) return true; if (mapEnd()) return true; if (FL.run) { filmOff(); return true; } return reelEnd(); }
  function end() { ffOff(); mapOff(); MP.el = null; filmOff(); bigOff(true); clearInterval(ldT); ldT = 0; plateK = ''; finishR(); reelT.forEach(clearTimeout); reelT = []; reelOn = false; cur = null; X.root.classList.remove('en4-cardbeat', 'en4-run'); X.root.dataset.en4 = ''; if (L && L.parentNode) L.parentNode.removeChild(L); L = null; plateK = ''; }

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
  /* EN-5d (Elias, 18 Dec: the short version cut; the comparison picked): the telling, the comparison, today's order. New words: drafts. */
  function introH(o) {
    var D = o.D, M = { longue: D.minutes('longue') }, AU = !!(X.narrator && X.narrator.auto && X.narrator.auto());
    var strip = function (u) { return '<span class="strip" aria-hidden="true">' + u.map(function (x) { return '<i style="background-image:url(' + x + ')"></i>'; }).join('') + '</span>'; };
    var card = function (k, h, m, d, b, attr, u) { return '<article class="c c3 ' + k + '">' + strip(u) + '<h3>' + esc(h) + '</h3><p class="m">' + esc(m) + '</p><p class="d">' + esc(d) + '</p><button type="button" class="b" ' + attr + '>' + esc(b) + ' <span aria-hidden="true">›</span></button></article>'; };
    return '<div class="hero hero5"><div class="por" style="background-image:url(' + POR + ')" aria-hidden="true"></div><div class="tx"><p class="k">The order · told by Elias Rutten</p>'
      + '<h2 class="h" id="en4-land-h" tabindex="-1">How world orders are built, and how they come undone</h2>'
      + '<p class="lead">This is the story of the orders that run the world economy: how Britain’s was built and broken, how America’s took its place, and why we are now in an interregnum.</p>'
      + '<p class="lead">It is told on one picture that moves through time, in my own words, with the documents of each era. Choose how you want to go through it.</p></div></div>'
      + '<div class="three" role="group" aria-label="How to go through it">'
      + (o.place && o.back ? resumeH(o, strip(ERAS)) : card('longue', D.depths.longue.name, 'The whole telling · about ' + M.longue.min + ' minutes', D.depths.longue.line, 'Start the telling', 'data-depth="longue"', ERAS))
      + card('compare', 'Compare the orders', 'Explore · 1913, 1944–71, 1995, 2026', 'Turn one picture from order to order: what each could build, what made it seem right, the rules that held it.', 'Compare the orders', 'data-to="compare"', ERAS)
      + card('today', 'Today’s order, on my own', 'Explore · the order in 2026', 'The telling’s last picture, the order as it stands in 2026, with every date on its bar open: go back to any era yourself.', 'Explore on my own', 'data-to="today"', [ERAS[3]])
      + '</div>' + erasH(o) + '<p class="auto5"><button type="button" class="ap" role="switch" aria-checked="' + AU + '"><i aria-hidden="true"></i><b>Play for me</b><span>The pages turn by themselves at a reading pace. Space pauses.</span></button></p>';
  }
  /* MD-1: a telling left unfinished: the first card says where it stands and holds the two ways on (his words on the buttons; the rest drafts) */
  function resumeH(o, st) { var q = o.place, pc = Math.max(2, Math.min(98, (q.k + q.p) / q.n * 100)).toFixed(1);
    return '<article class="c c3 longue goon">' + st + '<h3>' + esc(o.D.depths.longue.name) + '</h3><p class="m">You stopped at ' + esc(q.y || 'the beginning') + ' · scene ' + (q.k + 1) + ' of ' + q.n + '</p><p class="d">' + (q.t ? '“' + esc(q.t) + '”' : 'Your place in the telling is kept in this browser.') + '</p><span class="pg" aria-hidden="true"><i style="width:' + pc + '%"></i></span>'
      + '<span class="two"><button type="button" class="b pri" data-back>Return where you left off <span aria-hidden="true">›</span></button><button type="button" class="so" data-depth="longue">Start over</button></span></article>'; }
  /* EN-5d (Elias, 18 Dec: “a reader can skip to a certain era like with the story”): the long version, begun at an era. orderin.js gives the eras (o.eras: e, k, y). */
  function erasH(o) { var E = o.eras || []; if (!E.length || !o.goAt) return '';
    return '<p class="eras5" role="group" aria-label="Start the telling at an era"><span class="lb">Or start the telling at an era</span>' + E.map(function (x) { return '<button type="button" class="er" data-k="' + x.k + '">' + esc(x.y || 'Today') + '</button>'; }).join('') + '<span class="nt">The argument rests on the whole cycle; starting later skips what it builds on.</span></p>'; }
  function landOn(o) {
    if (!o || !o.D || !o.D.depths) return false;
    pickOff(true); landO = o; var D = o.D, M = D.minutes('longue');
    if (!land) { land = document.createElement('section'); land.id = 'en4-land'; land.className = 'en4-land'; land.setAttribute('role', 'dialog'); land.setAttribute('aria-modal', 'true'); land.setAttribute('aria-labelledby', 'en4-land-h'); }
    land.classList.toggle('intro', !!o.intro); land.classList.toggle('in', !!o.intro);   /* the entry screen is opaque and whole from its first frame */
    if (o.intro) {
      land.innerHTML = introH(o); keep(); X.root.appendChild(land); X.root.classList.add('en4-landing'); fitLand(o.stage);
      land.querySelectorAll('[data-depth]').forEach(function (b) { b.addEventListener('click', function () { var g = landO && landO.go; landOff(); if (g) g(b.dataset.depth); }); });
      land.querySelectorAll('.eras5 .er').forEach(function (b) { b.addEventListener('click', function () { var g = landO && landO.goAt; landOff(); if (g) g('longue', +b.dataset.k); }); });
      var rb = land.querySelector('[data-back]'); if (rb) rb.addEventListener('click', function () { var f = landO && landO.back; landOff(); if (f) f(); });
      land.querySelector('[data-to="compare"]').addEventListener('click', function () { var f = landO && landO.compare; landOff(); if (f) f(); });
      land.querySelector('[data-to="today"]').addEventListener('click', function () { var f = landO && landO.today; landOff(); if (f) f(); });
      var ap = land.querySelector('.ap'); ap.addEventListener('click', function () { var on = ap.getAttribute('aria-checked') !== 'true'; ap.setAttribute('aria-checked', String(on)); if (X.narrator && X.narrator.auto) X.narrator.auto(on); });
      land.scrollTop = 0; land.hidden = false; var h0 = land.querySelector('.h'); try { h0.focus({ preventScroll: true }); } catch (e) { /* no focus */ }
      return true;
    }
    var strip = '<span class="strip" aria-hidden="true">' + ERAS.map(function (u) { return '<i style="background-image:url(' + u + ')"></i>'; }).join('') + '</span>';
    var dl = D.depths.longue, cardH = '<article class="c two">' + strip + '<h3>' + esc(dl.name) + (dl.wip ? ' <span class="wip" title="' + esc(dl.wip) + '">WIP</span>' : '') + '</h3><p class="m">About ' + M.min + ' minutes · ' + M.scenes + ' scenes' + (!o.ret ? ' · told just now' : '') + '</p><p class="d">' + esc(dl.line) + '</p>' + (dl.wip ? '<p class="w">' + esc(dl.wip) + '</p>' : '') + '<button type="button" class="b" data-depth="longue">Tell it again <span aria-hidden="true">›</span></button></article>';
    var cmpH = '<article class="c one">' + strip + '<h3>Compare the orders</h3><p class="m">Explore · 1913, 1944–71, 1995, 2026</p><p class="d">Turn one picture from order to order: what each could build, what made it seem right, the rules that held it.</p><button type="button" class="b" data-to="compare">Compare the orders <span aria-hidden="true">›</span></button></article>';
    land.innerHTML = '<div class="hero"><div class="por" style="background-image:url(' + POR + ')" aria-hidden="true"></div><div class="tx"><p class="k">The order · told by Elias Rutten</p>'
      + '<h2 class="h" id="en4-land-h" tabindex="-1">What this is, and where to go next</h2>'
      + '<p class="q">“Each settlement resolved the crisis before it and seeded the one after. Every peace carried the seeds of the next conflict; every order the logic of its own undoing.”</p>'
      + '<p class="q">“Like in Gramsci’s time, we are currently not in a ‘new world order’ as many like to wishfully think, we are in an interregnum.”</p>'
      + '<p class="src">From “A Civilisation Worth Defending”, 27 June 2026</p>'
      + '<p class="go6"><a class="b pri" href="https://eliasrutten.substack.com/p/a-civilisation-worth-defending" target="_blank" rel="noopener">Read the whole essay, free</a><button type="button" class="b" data-to="fin">Next tab: The imperial machinery <span aria-hidden="true">›</span></button><button type="button" class="b" data-to="work">Explore today’s order <span aria-hidden="true">›</span></button></p>'
      + '<p class="rd-cup"><a href="https://www.buymeacoffee.com/ruttenelias" target="_blank" rel="noopener"><svg class="hrt" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4S4.4 15.8 2.8 11.1C1.7 7.7 3.8 4.6 7 4.6c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 3.2 0 5.3 3.1 4.2 6.5C19.6 15.8 12 20.4 12 20.4z"/></svg> Donate</a></p><div class="rd-slot"></div></div>'   /* EN-6: the way forward stands first, under his words */
      + '<button type="button" class="cue">Where to go next<i aria-hidden="true"></i></button></div>'
      + '<div class="depths"><h3 class="dh">From here</h3><div class="cards">' + cmpH + cardH + '</div>'
      + '<p class="skip"><button type="button" class="sk" data-to="work"><b>Stay on today’s order</b> <span aria-hidden="true">→</span></button><button type="button" class="sk" data-to="own"><b>Explore on my own</b> <span aria-hidden="true">→</span></button></p></div>';
    keep(); X.root.appendChild(land); X.root.classList.add('en4-landing'); fitLand(o.stage);
    land.querySelectorAll('[data-depth]').forEach(function (b) { b.addEventListener('click', function () { var g = landO && landO.go; landOff(); if (g) g(b.dataset.depth); }); });
    land.querySelectorAll('[data-to]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.to === 'compare') { var fc = landO && landO.compare; landOff(); if (fc) fc(); return; } if (b.dataset.to === 'fin') { landOff(); press('isx-v-fin'); return; } var own = b.dataset.to === 'own', f = landO && landO.own; landOff(); if (own) { if (f) f(); } else give(); }); });
    var slot = land.querySelector('.rd-slot'); if (slot && window.RD) slot.appendChild(window.RD.form());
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
    var y0 = Math.max(PH() ? 0 : 44, st || Math.max(top, Math.round(hb))), gl = !PH() && y0 === 44; land.style.top = (gl ? 0 : y0) + 'px'; land.style.paddingTop = gl ? y0 + 'px' : ''; }   /* EN-6: under the bar at the top, which keeps its way back. FB-1: the ground and the map run up under the glass, the words start below it */
  window.addEventListener('resize', function () { if (land && !land.hidden && landO) fitLand(landO.stage && landO.stage.isConnected ? landO.stage : document.querySelector('.orr-stage')); });
  function landOff(quiet) { if (!land || !land.parentNode) return; land.classList.remove('in', 'intro'); land.hidden = true; X.root.classList.remove('en4-landing'); land.parentNode.removeChild(land); if (window.ISXP && ISXP.sync) ISXP.sync(); if (!quiet) landO = null; }
  /* the choice: two buttons on the stage, nothing else */
  function pickOn(o) {
    if (!o || !o.D || !o.D.depths || !o.stage || Object.keys(o.D.depths).length < 2) return false;   /* EN-5d: one telling, nothing to choose: “Tell it again” starts it */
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
    if (e.key === 'Tab') { var F = (TOP && !PH() ? [].slice.call(TOP.querySelectorAll('button')).filter(function (x) { return x.getClientRects().length; }) : []).concat([].slice.call(box.querySelectorAll('button'))), i = F.indexOf(document.activeElement), n = F[(i + (e.shiftKey ? -1 : 1) + F.length) % F.length]; e.preventDefault(); if (n) n.focus(); return; }
    if (/^(Arrow|Page|Home|End| )/.test(e.key) && !(e.key === ' ' && document.activeElement && document.activeElement.tagName === 'BUTTON')) e.stopPropagation();   /* the stage's own keys rest while a dialog is open */
  }, true);

  X.en4 = { cbAt: cbAt, triad: { of: TRI, ic: IC, lab: LAB }, intro: function (o) { if (X.view && X.view !== 'profit') return false; return (topBar(), landOn(Object.assign({}, o, { intro: true }))); }, introUp: function () { return !!(land && land.parentNode && !land.hidden && land.classList.contains('intro')); },
    busy: function () { return !!R || reelOn || MP.run || FL.run || !!FF; }, extra: function () { var c = L && L.querySelector('.en4-card.on'); if (plateK && performance.now() - plateAt < 9000) return 1800; return c ? 700 : 0; }, mark: function (names) { return (names || []).some(function (n) { return /^A:/.test(n) && A[n.slice(2)]; }); }, big: big,
    land: function (o) { if (X.view && X.view !== 'profit') return false; return landOn(o); }, landOff: function (q) { landOff(q); pickOff(true); }, pick: function (o) { if (X.view && X.view !== 'profit') return false; return pickOn(o); }, beat: beat, rupture: rupture, hold: hold, end: end, A: A, REEL: REEL };
})();
