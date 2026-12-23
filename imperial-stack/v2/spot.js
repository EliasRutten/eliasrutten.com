/* The Imperial Stack v2 · spot.js (round MD-1, 22 Dec 2026)
   T. BILL'S PLACE ON THE BOARD. The AI build-out and the households end two rows above their neighbours, so the board has one empty corner, at the lower
   right (MD-2, 23 Dec 2026; MD-1 had him over the middle, where he cut the board's longest lines). His panel lies in it: beside the boxes he names,
   right above the key that goes on, over no box and no line that carries money. The rows get the height back that his band across the foot took.
   · Briefing: his line (.tbl, v2/tbill.js) is mounted here. The foot holds the bar alone.
   · Afterwards the corner is free. His greeting (.tdv, v2/desk.js) shows here only to a reader who comes back to an unfinished briefing; the dispatches and a dispatch's dated text get a tray of their own on the bar (.dtray).
   · A window under 1100 px wide or 640 px high, a phone, the thesis view and the old guide keep the layout they had: everything goes back to the foot.
   The page asks on() before it lays out the board (the lines keep a strip free under the field) and calls lay() whenever the camera is set.
   fit() keeps his words inside the panel: the size steps down by half a pixel until they stand whole; nothing is cut and nothing scrolls.
   Seam: ISX.spot { on(), host(), sync(), lay([x0, y0, x1, y1] on the board), fit(panel) }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var root = X.root, $ = X.$, S = X.spot = {}, box = null, was = null;
  S.on = function () {
    if (window.innerWidth < 1100 || window.innerHeight < 640 || X.view !== 'fin' || X.finMode !== 'plumb') return false;
    var c = $('cock'); if (!c || c.classList.contains('tv-on') || (X.chain && X.chain.on)) return false;
    return !X.sim || X.sim.mode !== 'story';
  };
  S.host = function () {
    var c = $('cock'); if (!c) return null; var h = $('spot');
    if (!h || h.parentNode !== c) { h = document.createElement('div'); h.id = 'isx-spot'; h.className = 'spot'; c.appendChild(h); }
    return h;
  };
  /* every part to the place it has in this window */
  S.sync = function () {
    var c = $('cock'), low = $('s2low'), desk = $('desk'), bar = $('s2bar'); if (!c || !low || !desk || !bar) return;
    var on = S.on(); c.classList.toggle('spot-on', on); root.classList.toggle('spot-on', on);
    var play = $('s2tray-play'), file = $('dfile'), tray = low.querySelector('.dtray'), tbl = $('tbl');
    if (on) {
      var h = S.host();
      if (!tray) { tray = document.createElement('div'); tray.className = 'dtray'; low.insertBefore(tray, bar); }
      if (play && play.parentNode !== tray) tray.appendChild(play);
      if (file && file.parentNode !== tray) tray.appendChild(file);
      if (desk.parentNode !== h) h.appendChild(desk);
      if (tbl && tbl.parentNode !== h) h.appendChild(tbl);
    } else {
      if (play && tray) desk.querySelector('.tdv-hd').appendChild(play);
      if (file && tray) desk.querySelector('.tdv-bd').appendChild(file);
      if (desk.parentNode !== low) low.insertBefore(desk, $('s2tray-lev') || bar);
      if (tray) tray.remove(); var g = $('spot'); if (g && !g.querySelector('.tbl')) g.remove();
    }
    var key = on + '|' + low.offsetHeight;
    if (was !== key) { var first = was == null; was = key; if (X.simLay) X.simLay(first && on);   /* the page drew its lines before it knew of the panel: once more, round it */ var m = $('rmap'); if (!first && on && m && m.animate && !X.reduce) m.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' }); }
    hands(); fitAll();
  };
  S.lay = function (b) {
    box = b; var h = $('spot'), svg = $('rmap'), c = $('cock'); if (!h || !svg || !c || !S.on()) return;
    var v = (svg.getAttribute('viewBox') || '').split(' ').map(Number), r = svg.getBoundingClientRect(), q = c.getBoundingClientRect(); if (!r.width || v.length < 4) return;
    var k = Math.min(r.width / v[2], r.height / v[3]), ox = r.left - q.left + (r.width - v[2] * k) / 2, oy = r.top - q.top + (r.height - v[3] * k) / 2;
    h.style.left = (ox + (b[0] - v[0]) * k).toFixed(1) + 'px'; h.style.top = (oy + (b[1] - v[1]) * k).toFixed(1) + 'px';
    h.style.width = ((b[2] - b[0]) * k).toFixed(1) + 'px'; h.style.height = ((b[3] - b[1]) * k).toFixed(1) + 'px';
    h.classList.toggle('is-narrow', (b[2] - b[0]) * k < 360);
    fitAll();
  };
  S.fit = function (p) {
    if (!p || !p.isConnected || !p.closest('.spot') || !p.getClientRects().length) return;
    var t = p.querySelector('.tb-say, .tdv-say'); if (!t) return;
    var z = p.closest('.is-narrow') ? 16 : 17, rec = p.classList.contains('is-rec'); if (rec) z -= 1.5;
    for (; ; z -= .5) { t.style.fontSize = z + 'px'; if (z <= 13 || inside(p, t)) break; }
  };
  /* do the words stand inside the panel, clear of its foot and of the buttons under them? */
  function inside(p, t) { var r = p.getBoundingClientRect(), b = p.querySelector(':scope > .tb-pick:not(:empty), :scope > .tdv-re'), foot = b && b.getClientRects().length ? b.offsetHeight + 12 : 0; return t.getBoundingClientRect().bottom <= r.bottom - 9 - foot; }
  S.room = function (p) { var t = p.querySelector('.tb-say'); if (!t || !p.getClientRects().length || p.offsetHeight < 60) return true; t.style.fontSize = '14px'; return inside(p, t); };
  function fitAll() { S.fit($('tbl')); S.fit($('desk')); }
  /* the levers, by hand: five hands, and the levers of the one that is picked (all seventeen stay one press away). A lever pulled from elsewhere, or its
     holder pressed on the map, opens that hand; a hand with levers pulled carries their number */
  var hand = 'TSY';
  function hands(n) {
    var bar = $('levbar'); if (!bar || !X.lhold) return; var H = X.lhold, on = X.levers || [];
    if (n && H.some(function (h) { return h.n === n; })) hand = n;
    [].forEach.call(bar.querySelectorAll('.lvg'), function (g) { g.classList.toggle('is-hand', g.dataset.h === hand); });
    [].forEach.call(bar.querySelectorAll('.lvw'), function (b) {
      var h = H.filter(function (q) { return q.n === b.dataset.lvw; })[0], k = h ? h.l.filter(function (i) { return on.indexOf(i) >= 0; }).length : 0, c = b.querySelector('.lvn');
      b.setAttribute('aria-pressed', String(b.dataset.lvw === hand)); c.hidden = !k; c.textContent = k || '';
    });
  }
  var had = [];
  X.on('levers', function (l) { var add = l.filter(function (i) { return had.indexOf(i) < 0; })[0]; had = l; var h = add != null && (X.lhold || []).filter(function (q) { return q.l.indexOf(add) >= 0; })[0]; hands(h && h.n); });
  X.on('simpick', function (e) { if (e && e.n) hands(e.n); });
  root.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-lvw]'); if (b) hands(b.dataset.lvw); });

  var t = 0, soon = function () { clearTimeout(t); t = setTimeout(S.sync, 0); };
  ['fin', 'sim', 'simtray', 'simplay', 'view', 'tbill', 'chain'].forEach(function (e) { X.on(e, e === 'tbill' ? function (q) { if (q && q.act === 'end') { was = ''; S.sync(); } } : soon); });
  window.addEventListener('resize', function () { was = null; soon(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  soon();
})();
