/* The Imperial Stack v2 · desk.js (Treasury Desk round, 19 Dec 2026)
   T. BILL'S DESK WHEN HE IS NOT BRIEFING. The console at the foot of the machinery's map (#isx-desk, drawn by the page in renderFin) keeps him there after
   the briefing: “Look round alone”, the dispatches and the levers. He says one thing at a time, at once and whole (nothing is typed here: the reader leads):
   · nothing open: the desk's own line, by tab;
   · a box or a gauge pressed on the map, or a row of the data ledger: one sentence on it, with the face that fits;
   · a page of a dispatch: his word, beside the page's dated text. The page itself lays that text into #isx-dfile and turns it with the bar.
   The lines are data (v2/lines.js, sim.idle, sim.node, sim.dispatch). A figure in braces is read from the page's own indicators as he speaks.
   This file keeps no state of its own and changes none of the page's. While he briefs (v2/tbill.js) his line takes this one's place.
   Seam: ISX.desk { say(line, face, kicker), now }. It listens to: fin, sim, simpick, simplay, simtray, tbill, view. */
(function () {
  'use strict';
  var X = window.ISX, T = X && X.tbill, D = X && X.LINES && X.LINES.sim; if (!X || !T || !D || !D.node) return;
  var root = X.root, $ = X.$, esc = X.util.esc, P = X.desk = { now: null };
  var el = function () { var d = $('desk'); if (d && !d.querySelector('.tb-vig')) d.insertAdjacentHTML('afterbegin', T.vig(0)); return d; };
  P.say = function (s, f, k) {
    var d = el(); if (!d) return; if (k.indexOf(D.again.k) !== 0) offer(null); var p = d.querySelector('.tdv-say'), q = d.querySelector('.tdv-k'), key = k + '|' + s;
    if (P.now === key && p.textContent) return; P.now = key;
    T.face(d, f); q.textContent = k; p.innerHTML = esc(s).replace(/^(Welcome back, Mr President\.)( .+)$/, '$1<span class="wd">$2</span>'); if (X.spot) X.spot.fit(d);
    if (!X.reduce && !root.classList.contains('rm') && p.animate) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  };
  /* the way back (MD-1, Elias, 22 Dec 2026: “if you visit again there should be a button which says ‘return where you left off’ or ‘start over’ and when you
     leave the briefing it should be clearer”). While a briefing stands unfinished, the desk at rest says so and holds the two buttons; a box or a dispatch
     takes their place while it is open. how: 'left' (just now) or 'back' (a new visit, or back from another tab). */
  /* MD-2 (23 Dec 2026; Elias: his box is “in the way” when one explores): on a laptop the panel is up only as a greeting, when a reader comes back to an
     unfinished briefing; “Explore on my own”, a box, a dispatch or a lever puts it away, and the bar keeps the two ways back. */
  var how = 'back', gone = false, offer = function (p) {
    var hi = !!p && how === 'back' && !gone; root.classList.toggle('spot-hi', hi); if (hi && X.simBar && X.spot && X.spot.on() && !root.querySelector('#isx-s2bar .rs')) X.simBar();   /* the bar was drawn before the briefing knew its place */
    var d = el(), b = d && d.querySelector('.tdv-re'); if (!d) return;
    if (!p) { if (b) b.remove(); d.classList.remove('is-re'); return; }
    if (!b) { b = document.createElement('div'); b.className = 'tdv-re'; b.innerHTML = '<button type="button" class="tb-b tb-go" data-tbs="on">' + esc(D.again.on) + '</button><button type="button" class="tb-b" data-tbs="over">' + esc(D.again.over) + '</button><button type="button" class="tb-b tdv-own" data-own>' + esc(D.again.own) + '</button>'; d.querySelector('.tdv-bd').insertAdjacentElement('afterend', b); }
    d.classList.add('is-re');
  };
  var idle = function (k) {
    var p = k !== 'done' && X.simTabNow !== 'levers' && T.place && T.place();
    if (p) { offer(p); P.say((X.spot && X.spot.on() && how === 'back' && p.c != null ? D.again.short : D.again[how][p.c == null ? 'open' : 'at']).replace('{n}', p.c == null ? '' : p.c + 1).replace('{t}', (p.t || '').replace(/^The /, 'the ').replace(/^(Funding|Long)/, function (w) { return w.toLowerCase(); })), how === 'left' ? 1 : 2, D.again.k + ' · ' + p.short); return; }
    var L = D.idle[k] || D.idle[X.simTabNow === 'levers' ? 'levers' : 'plays']; offer(null); P.say(L.s, L.f, D.meta);
  };
  var node = function (n) { var L = D.node[n]; if (L) P.say(T.fill(L[1]), L[0], 'On ' + X.simName(n)); else idle(); };
  var away = function () { gone = true; root.classList.remove('spot-hi'); };
  root.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-own], .pchip, .lv, .lvw, [data-s4tab]')) away(); });
  /* his word where the reader is looking: on the card of a box, beside the page of a dispatch (laptops; a phone keeps his sheet) */
  function quote(host, L) { if (!host || !L || !X.spot || !X.spot.on()) return; var h = host.querySelector('h4'), q = host.querySelector('.tbq'); if (q) q.remove(); if (h) { h.insertAdjacentHTML('afterend', '<div class="tbq">' + T.vig(L[0]) + '<p><span class="vh">T. Bill: </span>' + esc(T.fill(L[1])) + '</p></div>'); } if (host.id === 'isx-dfile' && h) { var d = host.querySelector('.dossier'), k = [].slice.call(d.children), A = document.createElement('div'), B = document.createElement('div'); A.className = 'tdh'; B.className = 'tdt'; k.forEach(function (x) { if (!x.classList.contains('pk')) (x === h || x.classList.contains('tbq') ? A : B).appendChild(x); }); d.appendChild(A); d.appendChild(B); } }
  function draw() {
    if (X.view !== 'fin' || X.finMode !== 'plumb' || !el()) return;
    if (root.classList.contains('ep-on')) return;   /* a dispatch is open: simplay spoke for it */
    if (X.simSel) node(X.simSel); else idle();
  }
  X.on('simpick', function (e) { if (e && e.n) { away(); node(e.n); if (!T.on) quote($('rside'), D.node[e.n]); setTimeout(near, 360); } else if (e && e.e == null) idle(); });
  X.on('simdesk', function () { if (!X.simSel) idle(); });
  /* phones (20 Dec 2026): the page's camera frames what is lit (no sideways slide any more). Looking round alone, a pressed box brings his
     word into view below the map: one vertical move, and none while the screen is the briefing's or a dispatch's split */
  function near() { var d = $('desk'); if (!d || window.innerWidth > 760 || root.classList.contains('ph-split') || !d.getClientRects().length) return; var r = d.getBoundingClientRect(); if (r.top >= 0 && r.bottom <= window.innerHeight) return; d.scrollIntoView({ block: 'nearest', behavior: X.reduce ? 'auto' : 'smooth' }); }
  /* the active chain: one line at the top of the phone's sheet, read from what is lit (names from the map, a figure only where a box is a gauge) */
  function chain(e) {
    var host = root.classList.contains('tb-on') ? $('tbl') : $('desk'), old = root.querySelectorAll('.ph-chain');
    [].forEach.call(old, function (x) { if (x.parentNode !== host) x.remove(); });
    if (!host || !e || !e.split) { [].forEach.call(old, function (x) { x.remove(); }); return; }
    var c = host.querySelector(':scope > .ph-chain'); if (!c) { c = document.createElement('div'); c.className = 'ph-chain'; c.setAttribute('aria-label', 'What the map shows now'); host.insertBefore(c, host.firstChild); }
    var segs = e.path || [];
    var html = segs.map(function (seg) { return seg.map(function (x) { return '<span class="pc-n"><b>' + esc(x.t) + '</b>' + (x.v ? ' <em>' + esc(x.v) + '</em>' : '') + '</span>'; }).join('<i aria-hidden="true">→</i><span class="vh"> to </span>'); }).join('<s aria-hidden="true">·</s>');
    c.hidden = !html; c.innerHTML = html; c.scrollLeft = 0;
  }
  X.on('phlit', chain);
  /* the sheet grows and shrinks with his line: the map takes what is left each time */
  var ro = window.ResizeObserver ? new ResizeObserver(function () { if (root.classList.contains('ph-split') && X.phCam) X.phCam(); }) : null, seen = [];
  X.on('phlit', function (e) { if (!ro || !e || !e.split) return; ['tbl', 'desk', 's2bar'].forEach(function (id) { var el = $(id); if (el && seen.indexOf(el) < 0) { seen.push(el); ro.observe(el); } }); seen = seen.filter(function (el) { if (el.isConnected) return true; ro.unobserve(el); return false; }); });
  X.on('simplay', function (e) {
    if (!e) return; if (e.done) { setTimeout(function () { idle('done'); }, 0); return; }
    var L = (D.dispatch[e.ep] || [])[e.s]; var R = (X.runs || []).filter(function (q) { return q.ep === e.ep; })[0]; if (L) P.say(L[1], L[0], (R ? R.s : 'Dispatch') + ' · page ' + (e.s + 1) + ' of ' + e.n); quote($('dfile'), L);
  });
  X.on('fin', function () { P.now = null; setTimeout(draw, 0); });
  X.on('sim', draw); X.on('simtray', function () { setTimeout(draw, 0); }); X.on('view', function () { setTimeout(draw, 0); });
  X.on('tbill', function (e) { if (e && e.act === 'end') { P.now = null; how = e.t === 'away' ? 'back' : 'left'; gone = false; draw(); } });
  draw();
})();
