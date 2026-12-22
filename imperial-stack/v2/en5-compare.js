/* The Imperial Stack v2 · en5-compare.js (round EN-5d, 18 Dec 2026; handoff prototypes/en-5/HANDOFF-EN5d-final.md in imperial-stack-work)
   COMPARE THE ORDERS. Elias, 15 Dec: “the current version should have a toggle or tab selection where you can compare the various orders on your own”;
   18 Dec, on the stills: option A, the tabs, with the 1995 line on the 2026 tab. One stage, four tabs: Britain's order (c. 1913), America's (1944–71), one world
   market (1995), the interregnum (2026). The stage turns into the order chosen, in that order's own era's look (v2/orderin.js cmpShow: pictures the stage already
   draws). Under it stand the telling's three lines for that order (v2/en4.js TRI, his words) with the order the reader came from beneath each, so the eye does
   not have to remember it; a held button brings that order back while it is held.
   Why tabs that turn one picture: side by side the pictures are half size and lean on memory, laid over each other they clutter (Gleicher et al. 2011; L'Yi et
   al. 2020); sources in prototypes/en-5/EN5D-REPORT.md.
   Ways in: the entry screen, the end card, the button beside Full screen on the final build, the address #profit/order/compare/1913 (1944, 1995, 2026).
   EN-6 (19 Dec 2026): on a laptop the panel is a table: the four tabs are its columns and the three questions its rows, so all four orders are read side by side in the same size;
   the order on the stage has its column lit. Ways out: the pinned Close at the upper right, the same button in the bar (a toggle), Escape, a press on the picture.
   Keys: 1 to 4, ← →, Escape. Seam: ISX.cmp { on, key, open(key), show(key), close(quiet), addr() }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var K = ['gb', 'cw', 'o95', 'o26'];
  var O = { gb: { n: 'Britain’s order', d: 'c. 1913', y: '1913', a: '1913', t: 'britain', e: 'type' }, cw: { n: 'America’s order', d: '1944–71', y: '1944–71', a: '1944', t: 'y1944', e: 'telex' },
    o95: { n: 'One world market', d: '1995', y: '1995', a: '1995', t: 'y1991', e: 'term' }, o26: { n: 'The interregnum', d: '2026', y: '2026', a: '2026', t: 'y2014', e: 'now' } };
  var LINE95 = '1995: the one centre stood here';   /* draft */
  var el = null, scr = null, mk = null, P = {}, C = X.cmp = { on: false, key: 'o26', prev: 'gb' }, peek = false, back = null;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var live = function () { return X.orrEnLive; }, PH = function () { return window.innerWidth < 641; };

  function build() {
    el = document.createElement('section'); el.id = 'en5-cmp'; el.className = 'en5-cmp'; el.hidden = true; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Compare the orders');
    scr = document.createElement('div'); scr.className = 'en6-scr'; scr.hidden = true; scr.setAttribute('aria-hidden', 'true'); scr.addEventListener('click', function () { close(); }); X.root.appendChild(scr);
    el.innerHTML = '<button type="button" class="en6-x" aria-label="Close the comparison, back to the order"><span aria-hidden="true">×</span> Close <i aria-hidden="true">/</i> <b>Back to the order</b></button><div class="tabs" role="tablist" aria-label="The orders">' + K.map(function (k, i) { return '<button type="button" class="tab" role="tab" id="en5-cmp-' + k + '" data-k="' + k + '" aria-controls="en5-cmp-p" aria-keyshortcuts="' + (i + 1) + '"><span>' + esc(O[k].n) + '</span> <b>' + esc(O[k].d) + '</b><i aria-hidden="true">' + esc(O[k].y) + '</i></button>'; }).join('') + '</div>'
      + '<div class="pan" role="tabpanel" id="en5-cmp-p" tabindex="-1"></div>'
      + '<div class="ft"><button type="button" class="bk"><span aria-hidden="true">‹</span> Back to today’s order</button><button type="button" class="hd" aria-pressed="false"></button><span class="ky" aria-hidden="true">Keys 1 to 4</span></div>';
    X.root.appendChild(el);
    mk = document.createElement('div'); mk.className = 'en5-cmpmk'; mk.setAttribute('aria-hidden', 'true'); mk.innerHTML = '<i class="r"></i><i class="l"></i><span>' + esc(LINE95) + '</span>'; mk.hidden = true; X.root.appendChild(mk);
    P = { pan: el.querySelector('.pan'), hold: el.querySelector('.hd'), tabs: [].slice.call(el.querySelectorAll('.tab')) };
    P.tabs.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.k); }); });
    el.querySelector('.bk').addEventListener('click', function () { close(); }); el.querySelector('.en6-x').addEventListener('click', function () { close(); });
    P.pan.addEventListener('click', function (e) { var c = e.target.closest('[data-c]'); if (c) show(c.dataset.c); });
    /* hold: the order before, for as long as the button (or Space, or Enter) is held. A click with no pointer behind it (a screen reader's) turns it over and back */
    var down = function (on) { if (on === peek) return; peek = on; P.hold.setAttribute('aria-pressed', String(on)); el.classList.toggle('peek', on); text(); live().compare(on ? C.prev : C.key, true); place(); };
    C.unpeek = function () { if (peek) down(false); };
    P.hold.addEventListener('pointerdown', function (e) { if (e.button) return; try { P.hold.setPointerCapture(e.pointerId); } catch (x) { /* no capture */ } down(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { P.hold.addEventListener(t, function () { down(false); }); });
    P.hold.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(true); } });
    P.hold.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(false); } });
    P.hold.addEventListener('click', function (e) { if (e.detail === 0) down(!peek); });
    P.hold.addEventListener('blur', function () { down(false); }); P.hold.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function lines() { return X.en4 && X.en4.triad ? X.en4.triad : null; }
  function text() {
    var T = lines(); if (!T) return; var a = T.of[O[C.key].t][1], p = T.of[O[C.prev].t][1];
    P.tabs.forEach(function (b) { var on = b.dataset.k === C.key; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on); });
    P.pan.setAttribute('aria-labelledby', 'en5-cmp-' + C.key);
    el.classList.toggle('c4t', !PH());
    if (!PH()) P.pan.innerHTML = [0, 1, 2].map(function (i) { return '<div class="rw"><p class="l"><svg viewBox="0 0 38 38" aria-hidden="true">' + T.ic[a[i][0]] + '</svg><span>' + esc(T.lab[i]) + '</span></p>'
        + K.map(function (k) { var t = T.of[O[k].t][1][i][1], on = k === C.key; return '<div class="ce' + (on ? ' it on' : '') + (peek && k === C.prev ? ' pk' : '') + '" data-c="' + k + '"><p class="v"><span class="sr">' + esc(O[k].n) + ': </span>' + esc(t) + '</p></div>'; }).join('') + '</div>'; }).join('');
    else P.pan.innerHTML = '<p class="nm">' + esc(O[C.key].n) + ' <b>' + esc(O[C.key].d) + '</b></p>' + (C.key === 'gb' ? '<p class="key"><i></i>ruled from London <i class="nf"></i>by debt, treaty, gunboat</p>' : '') + '<div class="cols">' + a.map(function (t, i) { return '<div class="it"><svg viewBox="0 0 38 38" aria-hidden="true">' + T.ic[t[0]] + '</svg><div><p class="l">' + esc(T.lab[i]) + '</p><p class="v">' + esc(t[1]) + '</p><p class="p"><b>' + esc(O[C.prev].y) + '</b> ' + esc(p[i][1]) + '</p></div></div>'; }).join('') + '</div>';
    P.hold.textContent = peek ? 'This is ' + O[C.prev].y : PH() ? 'Hold to see ' + O[C.prev].y : 'Hold to see ' + O[C.prev].y + ' again';
    el.dataset.era = O[C.key].e;
  }
  /* the panel stands where the narrator's box stands; the 1995 line points at the middle of the picture, where the one sun stood */
  function place() {
    if (!C.on || !live() || !live().stage) return; var st = live().stage(); if (!st || !st.isConnected) return; var r = st.getBoundingClientRect(), c = live().centre(), ph = PH();
    if (ph) { el.style.left = '10px'; el.style.width = (window.innerWidth - 20) + 'px'; el.style.bottom = '10px'; }
    else { var w = Math.min(1130, Math.round(r.width - 48)); el.style.width = w + 'px'; el.style.left = Math.round(r.left + (r.width - w) / 2) + 'px'; el.style.bottom = Math.max(14, Math.round(window.innerHeight - r.bottom + 24)) + 'px'; }
    el.classList.remove('low'); var top = el.getBoundingClientRect().top; if (top < r.top + c.bottom - 4) el.classList.add('low');   /* a low window: the panel closes up before it covers the picture */
    var show95 = C.key === 'o26' && !peek; mk.hidden = !show95; if (!show95) return;
    var ly = ph ? r.top + c.y + c.ry * 1.2 : Math.max(r.top + 14, r.top + c.top - 40), y = r.top + c.y; mk.style.left = (r.left + c.x).toFixed(1) + 'px'; mk.style.top = y.toFixed(1) + 'px'; mk.style.setProperty('--ly', (ly - y).toFixed(1) + 'px'); mk.classList.toggle('dn', ph);
  }
  function press(on) { [].forEach.call(document.querySelectorAll('.en5-cb'), function (b) { b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Close the comparison (Escape)' : 'Put the four orders side by side'; }); }
  function addr() { return '/order/compare/' + O[C.key].a; }
  C.addr = function () { return C.on ? addr() : ''; };
  function keyOf(a) { a = String(a || '').toLowerCase(); for (var i = 0; i < K.length; i++) if (K[i] === a || O[K[i]].a === a) return K[i]; return 'o26'; }
  function sync() { if (X.routeSync && X.view === 'profit') X.routeSync(); }
  function show(k) { k = keyOf(k); if (!C.on || k === C.key) return; C.unpeek(); var f = el.contains(document.activeElement) && document.activeElement.classList.contains('tab'); C.prev = C.key; C.key = k; live().compare(k); text(); place(); setTimeout(place, 950); setTimeout(place, 2300); if (f) P.tabs[K.indexOf(k)].focus({ preventScroll: true }); sync(); }
  function open(a) {
    var k = keyOf(a); if (!live() || !live().compare || !lines()) return false; if (C.on) { show(k); return true; } if (!el) build();
    back = document.activeElement; C.on = true; C.key = k; C.prev = k === 'o26' ? 'gb' : 'o26'; peek = false;
    if (X.narrator && X.narrator.auto && X.narrator.auto()) X.narrator.auto(false);
    X.root.classList.add('orr-cmp'); scr.hidden = false; press(true); var nb = document.getElementById('isx-nrb'); if (nb) nb.inert = true;
    live().compare(k, true); el.hidden = false; text(); place(); setTimeout(place, 400); setTimeout(place, 1300); setTimeout(place, 2300);
    try { P.tabs[K.indexOf(k)].focus({ preventScroll: true }); } catch (e) { /* no focus */ } sync();
    return true;
  }
  function close(quiet) {
    if (!C.on) return; C.on = false; peek = false; el.hidden = true; scr.hidden = true; mk.hidden = true; X.root.classList.remove('orr-cmp'); press(false); var nb = document.getElementById('isx-nrb'); if (nb) nb.inert = false;
    if (live()) live().compareEnd(); if (quiet) return; var b = document.querySelector('.en5-cb'), t = b && b.getClientRects().length ? b : back; if (t && t.isConnected && t.focus) { try { t.focus({ preventScroll: true }); } catch (e) { /* gone */ } } sync();
  }
  C.open = open; C.show = show; C.close = close; C.place = place;
  window.addEventListener('keydown', function (e) {
    if (!C.on || e.metaKey || e.ctrlKey || e.altKey || document.getElementById('en4-land') && !document.getElementById('en4-land').hidden) return; var t = e.target, i = K.indexOf(C.key); if (t && t.matches && t.matches('input, select, textarea')) return;
    if (!el.contains(t) && [].some.call(document.querySelectorAll('[aria-modal="true"]'), function (d) { return d.getClientRects().length > 0 && getComputedStyle(d).visibility !== 'hidden' && getComputedStyle(d).opacity !== '0' && !d.closest('[inert], [aria-hidden="true"]'); })) return;   /* a dialog that is really open has the keys */
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (/^[1-4]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); show(K[+e.key - 1]); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); show(K[(i + (e.key === 'ArrowRight' ? 1 : 3)) % 4]); }
  }, true);
  var rz = 0; window.addEventListener('resize', function () { if (!C.on) return; clearTimeout(rz); place(); rz = setTimeout(function () { if (C.on) { text(); place(); } }, 320); });
})();
