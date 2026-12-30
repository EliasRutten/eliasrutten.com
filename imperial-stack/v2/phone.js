/* The Imperial Stack v2 · phone.js (28 Nov 2026, round “phone 1”)
   The phone shell's behaviour; its layout is v2/phone.css (media queries, no script needed). Brief: claude/handoffs/phone-analyst-view-28-nov.md.
   What this file adds, on a phone only (under 761 px, or landscape up to 1000 × 500):
   - the tab picker: one button in the 48 px bar (“Circuit ▾”) and a sheet that lists the tabs. The tab buttons stay the page's own elements:
     the sheet only clicks them, and reads their state.
   - the Circuit's icon column: Firms and Layers are the page's own pills; Full screen (the globe alone) and Reset view are added to the same column.
   - “Figures” in the Layers tray: the figures strip is off the stage and opens from there.
   - the wheel: the ten steps as stations on a ring, in their colours, the closing ring in the middle. A tap goes to that step (the bar's own events
     are the route in, so Back, Next, swipe, keys and the wheel agree). Stations are real buttons with spoken names (“Step 04 · Chips”).
   - the card as a bottom sheet: a handle you can drag, tap or reach by “More”; peek (kicker, title, three lines, figure; the bar is its foot)
     and open (the whole card scrolls inside itself, then the Substack, coffee and Mistake row, share, and “Read the full picture”).
   - “Read the full picture”: the sections that used to sit below the map open as a page of their own (class ph-fp) with a button back.
   - the globe keeps at least 260 px across at the smallest phone (an altitude cap on phones; the steps' own views are untouched on wider screens).
   Seam: ISX.phone { on, mode, sheet(), open(on), full(on), imm(on), pick(on), wheel(), peek() }. Bus: phone { sheet, full, imm, pick }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var root = X.root, $ = X.$, U = X.util, frame = $('frame'), hud = root.querySelector('.hud-top'), wrap = root.querySelector('.wrap');
  if (!frame || !hud || !wrap) return;
  var QP = matchMedia('(max-width: 760px) and (min-height: 501px)');
  var QL = matchMedia('(max-height: 500px) and (orientation: landscape) and (max-width: 1000px)');
  var QR = matchMedia('(prefers-reduced-motion: reduce)');
  var mode = function () { return QP.matches ? 'p' : QL.matches ? 'l' : ''; };
  var S = { open: false, full: false, imm: false, pick: false, peek: 250, openH: 600 };
  var rows = null;   /* where the Substack row and the dock were, for putting them back */
  var SVGNS = 'http://www.w3.org/2000/svg';
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var emit = function (d) { try { X.emit('phone', d); } catch (e) { /* ignore */ } };

  /* ---------- the picker ---------- */
  var seg = hud.querySelector('.seg'), tabBtns = seg ? [].slice.call(seg.querySelectorAll('button')) : [];
  var pickb = el('button', 'ph-pickb', '<span></span><i aria-hidden="true"></i>');
  pickb.type = 'button'; pickb.id = 'isx-ph-pickb'; pickb.setAttribute('aria-haspopup', 'dialog'); pickb.setAttribute('aria-expanded', 'false'); pickb.setAttribute('aria-controls', 'isx-ph-pick');
  pickb.setAttribute('aria-label', 'Choose a tab');
  hud.appendChild(pickb);
  var pick = el('div', 'ph-pick'); pick.id = 'isx-ph-pick'; pick.setAttribute('role', 'dialog'); pick.setAttribute('aria-modal', 'true'); pick.setAttribute('aria-label', 'Tabs'); pick.inert = true;
  pick.innerHTML = '<div class="pp-sheet"><div class="pp-k">The map, in six views</div><div class="pp-l" role="group" aria-label="Tabs"></div>'
    /* SJ-10: on a phone the header has no room for the story's link, so its door is here, under the six views (draft) */
    + '<a class="pp-story" href="/imperial-stack/story/#begin"><span>Take the story</span><small>The loop told by Max Moat · about 20 min</small><i aria-hidden="true">→</i></a></div>';
  frame.appendChild(pick);
  function nameOf(b, c) { var s = b.querySelector('.' + c); return s ? s.textContent.trim() : b.textContent.trim(); }
  function pickSync() {
    var cur = tabBtns.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0];
    pickb.querySelector('span').textContent = cur ? nameOf(cur, 'sm') : 'Tabs';
    pickb.setAttribute('aria-label', 'Choose a tab. Now: ' + (cur ? nameOf(cur, 'lg') : ''));
    var L = pick.querySelector('.pp-l'); L.innerHTML = '';
    tabBtns.forEach(function (b) {
      var off = b.disabled || b.classList.contains('soon'), on = b === cur, it = el('button', 'pp-i', '<span>' + U.esc(nameOf(b, 'lg')) + '</span>' + (off ? '<em>coming soon</em>' : ''));
      it.type = 'button'; it.dataset.for = b.id;
      if (on) it.setAttribute('aria-current', 'true');
      if (off) it.setAttribute('aria-disabled', 'true');
      L.appendChild(it);
    });
  }
  function pickOpen(on) {
    on = !!on && !!mode(); if (on === S.pick) return;
    S.pick = on; pick.inert = !on; pick.classList.toggle('on', on); root.classList.toggle('ph-pickopen', on); pickb.setAttribute('aria-expanded', String(on));
    if (on) { pickSync(); var f = pick.querySelector('[aria-current="true"]') || pick.querySelector('.pp-i'); if (f) f.focus({ preventScroll: true }); }
    else if (pick.contains(document.activeElement)) pickb.focus({ preventScroll: true });
    emit({ pick: on });
  }
  pickb.addEventListener('click', function () { pickOpen(!S.pick); });
  pick.addEventListener('click', function (e) {
    if (e.target === pick) { pickOpen(false); return; }
    var it = e.target.closest('.pp-i'); if (!it) return;
    if (it.getAttribute('aria-disabled') === 'true') return;
    var b = document.getElementById(it.dataset.for); pickOpen(false);
    if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
  });
  pick.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pickOpen(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var its = [].slice.call(pick.querySelectorAll('.pp-i')), i = its.indexOf(document.activeElement); if (i < 0) return; e.preventDefault();
      its[(i + (e.key === 'ArrowDown' ? 1 : its.length - 1)) % its.length].focus({ preventScroll: true });
    }
    if (e.key === 'Tab') {   /* the sheet is modal: the focus stays in it */
      var t = [].slice.call(pick.querySelectorAll('.pp-i')); if (!t.length) return; var f = t[0], l = t[t.length - 1];
      if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); }
    }
  });

  /* ---------- the Circuit's column: Full screen and Reset view join Firms and Layers ---------- */
  var trays = $('trays');
  var IC_FS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var IC_RS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4.4h4.4"/></svg>';
  var fsb = el('button', 'ph-ib ph-fs', IC_FS), rsb = el('button', 'ph-ib ph-reset', IC_RS);
  fsb.type = rsb.type = 'button'; fsb.id = 'isx-ph-fs'; rsb.id = 'isx-ph-reset';
  fsb.setAttribute('aria-pressed', 'false'); fsb.setAttribute('aria-label', 'Full screen: the globe alone'); rsb.setAttribute('aria-label', 'Reset view');
  if (trays) { trays.appendChild(fsb); trays.appendChild(rsb); }
  rsb.addEventListener('click', function () { var z = $('zoom'), b = z && z.querySelector('[data-z="reset"]'); if (b) b.click(); });
  fsb.addEventListener('click', function () { immSet(!S.imm); });
  function immSet(on) {
    on = !!on && !!mode(); if (on === S.imm) return;
    S.imm = on; root.classList.toggle('ph-imm', on); fsb.setAttribute('aria-pressed', String(on));
    fsb.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen: the globe alone');
    if (on) setSheet(false);
    emit({ imm: on });
  }

  /* ---------- Figures, in the Layers tray ---------- */
  var resbar = $('resbar'), figsDone = false;
  function figsAdd() {
    var TL = $('tray-layers'); if (!TL || !resbar) return;
    var old = TL.querySelector('.ph-figs');
    if (!mode()) { if (old) old.remove(); return; }   /* desktop and tablets: the page is as it was, not a word added */
    if (old) return;
    var b = el('button', 'ph-figs', '<span>Figures</span><small>dated, with sources</small>'); b.type = 'button'; b.setAttribute('aria-haspopup', 'dialog');
    var t = TL.querySelector('.t2b') || TL; t.appendChild(b);
    b.addEventListener('click', function () { if (X.tray && X.tray.close) X.tray.close(); figsOpen(true); });
    figsDone = true;
  }
  function figsOpen(on) {
    if (!resbar) return; on = !!on && !!mode() && X.view === 'map';
    resbar.classList.toggle('ph-figs-on', on);
    if (on) {
      if (!resbar.querySelector('.ph-figs-x')) { var x = el('button', 'ph-figs-x', 'Close'); x.type = 'button'; x.addEventListener('click', function () { figsOpen(false); var f = $('tp-layers'); if (f) f.focus({ preventScroll: true }); }); resbar.appendChild(x); }
      resbar.setAttribute('role', 'dialog'); resbar.setAttribute('aria-label', 'Figures: six dated numbers'); resbar.tabIndex = -1; resbar.focus({ preventScroll: true });
    }
  }
  document.addEventListener('pointerdown', function (e) { if (resbar && resbar.classList.contains('ph-figs-on') && !e.target.closest('#isx-resbar, #isx-tray-layers, .tip6, [role="tooltip"]')) figsOpen(false); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && resbar && resbar.classList.contains('ph-figs-on')) { e.stopPropagation(); figsOpen(false); } }, true);

  /* ---------- the wheel ---------- */
  var wheel = el('div', 'ph-wheel'); wheel.id = 'isx-ph-wheel'; wheel.setAttribute('role', 'group'); wheel.setAttribute('aria-label', 'The steps of the loop');
  /* SJ-10b (Elias, 3 Dec: “on the phone the ring … is now redundant, since … the text [is] on the same page. Remove it.”): the wheel is
     no longer put on the page; the object stays so the code that syncs it runs on nothing. The card's Back and Next and the address
     #circuit/ring still reach every step and the closing ring */
  var WS = 104, WC = WS / 2, WR = 38, wsig = '', dots = [], core = null, coreN = null;
  var ring = function () { return root.classList.contains('ring-on'); };
  function wheelBuild() {
    var steps = X.steps || [], n = steps.length - 1; if (n < 1) return;
    var sig = n + '|' + steps.map(function (s) { return s.c; }).join(',') + '|' + root.classList.contains('minmode');
    if (sig === wsig) return; wsig = sig; wheel.innerHTML = ''; dots = [];
    var svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + WS + ' ' + WS); svg.setAttribute('aria-hidden', 'true');
    var c0 = document.createElementNS(SVGNS, 'circle'); c0.setAttribute('class', 'pw-ring'); c0.setAttribute('cx', WC); c0.setAttribute('cy', WC); c0.setAttribute('r', WR); svg.appendChild(c0);
    var loop = !root.classList.contains('minmode');
    if (loop) { core = document.createElementNS(SVGNS, 'circle'); core.setAttribute('class', 'pw-core'); core.setAttribute('cx', WC); core.setAttribute('cy', WC); core.setAttribute('r', 17); svg.appendChild(core); } else core = null;
    coreN = document.createElementNS(SVGNS, 'text'); coreN.setAttribute('class', 'pw-n'); coreN.setAttribute('x', WC); coreN.setAttribute('y', WC + .5); svg.appendChild(coreN);
    wheel.appendChild(svg);
    for (var i = 1; i <= n; i++) {
      var a = -Math.PI / 2 + (i - 1) * 2 * Math.PI / n, x = WC + WR * Math.cos(a), y = WC + WR * Math.sin(a), t = steps[i];
      var d = document.createElementNS(SVGNS, 'circle'); d.setAttribute('class', 'pw-dot'); d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); d.setAttribute('r', 4.6); d.style.setProperty('--pc', t.c || '#ffb547'); svg.appendChild(d); dots[i] = d;
      var b = el('button'); b.type = 'button'; b.dataset.i = String(i); b.style.left = x.toFixed(1) + 'px'; b.style.top = y.toFixed(1) + 'px';
      b.setAttribute('aria-label', 'Step ' + t.n + ' · ' + t.t);
      wheel.appendChild(b);
    }
    if (loop) { var rb = el('button'); rb.type = 'button'; rb.dataset.i = 'ring'; rb.style.left = WC + 'px'; rb.style.top = WC + 'px'; rb.setAttribute('aria-label', 'The ring: the loop in one picture'); wheel.appendChild(rb); }
    wheelSync();
  }
  function markState(i) { var m = root.querySelector('#isx-tabs [data-rt-t="' + i + '"]'); return m ? (m.classList.contains('d') ? 'done' : '') : ''; }
  function wheelSync() {
    wheelBuild(); var steps = X.steps || [], st = X.step, R = ring();
    dots.forEach(function (d, i) { if (!d) return; var cur = i === st && !R; d.setAttribute('class', 'pw-dot' + (cur ? ' cur' : '') + (!cur && (markState(i) === 'done') ? ' seen' : '')); d.setAttribute('r', cur ? 6 : 4.6); });
    if (core) core.setAttribute('class', 'pw-core' + (R ? ' on' : ''));
    if (coreN) coreN.textContent = R ? '↻' : (steps[st] ? steps[st].n : '');
    [].forEach.call(wheel.querySelectorAll('button'), function (b) {
      var cur = b.dataset.i === 'ring' ? R : (+b.dataset.i === st && !R);
      if (cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }
  function wheelGo(i) {
    if (i === 'ring') { var m = root.querySelector('#isx-tabs [data-rt-t="ring"]'); if (ring()) { X.stepBy(-1); } else if (m) m.click(); return; }
    X.stopPlay(); X.setStep(+i);
  }
  wheel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = b.dataset.i;
    if (e.detail > 0 && (e.clientX || e.clientY)) {   /* neighbours' touch areas overlap (ten stations in 104 px): the nearest station wins */
      var r = wheel.getBoundingClientRect(), best = null, bd = 1e9, bs = [].slice.call(wheel.querySelectorAll('button'));
      bs.forEach(function (c) { var q = c.getBoundingClientRect(), dx = q.left + q.width / 2 - e.clientX, dy = q.top + q.height / 2 - e.clientY, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = c; } });
      if (best) i = best.dataset.i;
    }
    wheelGo(i);
  });
  wheel.addEventListener('keydown', function (e) {
    var k = e.key; if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'ArrowDown' && k !== 'ArrowUp') return;
    var bs = [].slice.call(wheel.querySelectorAll('button')).filter(function (b) { return b.dataset.i !== 'ring'; }), i = bs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); e.stopPropagation(); bs[(i + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus({ preventScroll: true });
  });

  /* ---------- the sheet ---------- */
  var cmd = $('cmd'), card = $('tournarr'), grab = null, more = null, full = null;
  if (cmd && card) {
    grab = el('button', 'ph-grab'); grab.type = 'button'; grab.id = 'isx-ph-grab'; grab.setAttribute('aria-controls', 'isx-tournarr'); grab.setAttribute('aria-expanded', 'false'); grab.setAttribute('aria-label', 'Open the card');
    card.insertBefore(grab, card.firstChild);
    more = el('button', 'ph-more', 'More <span aria-hidden="true">⌃</span>'); more.type = 'button'; more.setAttribute('aria-controls', 'isx-tournarr'); more.setAttribute('aria-label', 'More: open the whole card');
    var fig = card.querySelector('.tfig'); if (fig) fig.appendChild(more);
    full = el('button', 'ph-full', '<span>Read the full picture</span><span aria-hidden="true">→</span>'); full.type = 'button'; full.id = 'isx-ph-full';
  }
  function metrics() {
    var H = window.innerHeight, w = window.innerWidth, m = mode();
    if (m === 'p') S.peek = Math.round(Math.max(236, Math.min(288, .2 * H + 116))); else S.peek = 0;   /* on its side the card is a column, not a sheet */
    S.openH = Math.round(Math.min(H * .86, H - 48 - 64));
    root.style.setProperty('--ph-peek', S.peek + 'px');
    root.style.setProperty('--ph-open', S.openH + 'px');
    root.style.setProperty('--ph-sh', S.open ? S.openH + 'px' : 'var(--ph-peek)');
    return m;
  }
  function setSheet(on) {
    on = !!on && mode() === 'p' && X.view === 'map'; if (on === S.open) return;
    S.open = on; root.classList.toggle('ph-open', on);
    root.style.setProperty('--ph-sh', on ? S.openH + 'px' : 'var(--ph-peek)');
    if (grab) { grab.setAttribute('aria-expanded', String(on)); grab.setAttribute('aria-label', on ? 'Close the card' : 'Open the card'); }
    if (!on && card) card.scrollTop = 0;
    emit({ sheet: on });
  }
  /* drag the handle: the sheet follows the finger, then settles open or at peek */
  var drag = null;
  if (grab) {
    grab.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      drag = { y: e.clientY, t: performance.now(), h: cmd.getBoundingClientRect().height, moved: false, id: e.pointerId };
      try { grab.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    });
    grab.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = e.clientY - drag.y; if (!drag.moved && Math.abs(dy) < 6) return;
      if (!drag.moved) { drag.moved = true; root.classList.add('ph-dragging'); }
      var h = Math.max(S.peek, Math.min(S.openH, drag.h - dy)); root.style.setProperty('--ph-sh', h + 'px');
    });
    var end = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null; root.classList.remove('ph-dragging');
      try { grab.releasePointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      if (!d.moved) { setSheet(!S.open); return; }
      var dy = e.clientY - d.y, v = dy / Math.max(1, performance.now() - d.t), h = Math.max(S.peek, Math.min(S.openH, d.h - dy));
      var want = Math.abs(v) > .4 ? v < 0 : h > (S.peek + S.openH) / 2;
      var was = S.open; S.open = !want; setSheet(want);   /* force the state to be written even if it did not change */
      if (was === want) root.style.setProperty('--ph-sh', want ? S.openH + 'px' : 'var(--ph-peek)');
    };
    grab.addEventListener('pointerup', end); grab.addEventListener('pointercancel', end);
    grab.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp') { e.preventDefault(); setSheet(true); } else if (e.key === 'ArrowDown') { e.preventDefault(); setSheet(false); } });
  }
  if (more) more.addEventListener('click', function () { setSheet(true); if (grab) grab.focus({ preventScroll: true }); });
  if (card) card.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.open && !e.defaultPrevented) { e.stopPropagation(); setSheet(false); if (grab) grab.focus({ preventScroll: true }); } });
  /* a tap on the stage, while the card is open, brings the card back down (and does not select a country behind it) */
  var scene = $('scene-map');
  if (scene) ['pointerdown', 'click'].forEach(function (t) {
    scene.addEventListener(t, function (e) {
      if (!S.open || e.target.closest('#isx-trays, .ph-wheel')) return;
      e.stopPropagation(); if (t === 'click') setSheet(false);
    }, true);
  });

  /* the Substack row, the share button and “Read the full picture” live at the foot of the open card; elsewhere they go back where they were */
  function adopt() {
    if (!card || !full) return;
    var row = $('b4row'), dock = $('dock'); if (!row || !dock) return;
    if (!rows) rows = { row: row, rowP: row.parentNode, rowN: row.nextSibling, dock: dock, dockP: dock.parentNode, dockN: dock.nextSibling };
    if (row.parentNode !== card) card.appendChild(row);
    dock.dataset.phKeep = '1'; if (dock.parentNode !== card) card.appendChild(dock);
    if (full.parentNode !== card) card.appendChild(full);
  }
  function restore() {
    if (!rows) return;
    var r = rows; if (full && full.parentNode) full.parentNode.removeChild(full);
    delete r.dock.dataset.phKeep;
    if (r.row.parentNode !== r.rowP) r.rowP.insertBefore(r.row, r.rowN && r.rowN.parentNode === r.rowP ? r.rowN : null);
    if (r.dock.parentNode !== r.dockP) r.dockP.insertBefore(r.dock, r.dockN && r.dockN.parentNode === r.dockP ? r.dockN : null);
  }

  /* ---------- the full picture ---------- */
  var fpbar = el('div', 'ph-fpbar', '<button type="button" id="isx-ph-fpback"><span aria-hidden="true" style="font:inherit;letter-spacing:0;color:#ffb547;text-transform:none">←</span>The map</button><span>The full picture</span>');
  wrap.insertBefore(fpbar, wrap.firstChild);
  function fullSet(on) {
    on = !!on && mode() === 'p' && X.view === 'map'; if (on === S.full) return;
    S.full = on; root.classList.toggle('ph-fp', on); setSheet(false);
    if (on) { window.scrollTo(0, 0); } else { window.scrollTo(0, 0); var g = grab; if (g) g.focus({ preventScroll: true }); }
    emit({ full: on });
  }
  fpbar.querySelector('button').addEventListener('click', function () { fullSet(false); });
  if (full) full.addEventListener('click', function () { fullSet(true); var s = root.querySelector('.sep'); if (s) U.crisp(s, 56); });
  /* things on the card and in the trays that point at the sections below the map: open them first, then the page scrolls there as it always did */
  root.addEventListener('click', function (e) {
    if (!mode() || X.view !== 'map' || S.full) return;
    if (e.target.closest('.howc, #isx-t-more, .t2all, [data-tray="allfirms"], a[href="#isx-support"], #isx-sup-link')) { fullSet(true); }
  }, true);

  /* ---------- the globe: at least 260 px across ---------- */
  var capDone = false;
  function capAlt() {
    var g = X.globe, host = $('globe'); if (!g || !host) return 9;
    var H = host.getBoundingClientRect().height; if (H < 100) return 9;
    var cam = g.camera && g.camera(), fov = cam && cam.fov ? cam.fov : 50, D = 262;
    var th = Math.atan(D * Math.tan(fov * Math.PI / 360) / H);
    return 1 / Math.sin(th) - 1;
  }
  function wrapGlobe() {
    var g = X.globe; if (!g || capDone || !g.pointOfView) return !!capDone;
    var orig = g.pointOfView; capDone = true;
    g.pointOfView = function (pov, ms) {
      if (pov && typeof pov.altitude === 'number' && mode() === 'p' && X.view === 'map' && !S.imm) { var a = capAlt(); if (pov.altitude > a) pov = { lat: pov.lat, lng: pov.lng, altitude: a }; }
      return arguments.length ? orig.call(this, pov, ms) : orig.call(this);
    };
    return true;
  }
  var gt = 0; (function waitGlobe() { if (wrapGlobe()) return; if (++gt < 80) setTimeout(waitGlobe, 250); })();

  /* ---------- keep everything in step ---------- */
  function apply() {
    var m = metrics();
    root.classList.toggle('ph-on', !!m); root.dataset.ph = m;
    if (!m) { pickOpen(false); immSet(false); fullSet(false); setSheet(false); figsOpen(false); restore(); figsAdd(); return; }
    pickSync(); figsAdd(); wheelSync();
    if (X.view === 'map') adopt(); else { restore(); setSheet(false); }
    if (m !== 'p') { setSheet(false); fullSet(false); }
  }
  [QP, QL].forEach(function (q) { if (q.addEventListener) q.addEventListener('change', apply); else q.addListener(apply); });
  window.addEventListener('resize', function () { metrics(); });
  window.addEventListener('orientationchange', function () { setTimeout(apply, 120); });
  X.on('view', function () { pickSync(); if (X.view !== 'map') { fullSet(false); immSet(false); figsOpen(false); setSheet(false); restore(); } else if (mode()) adopt(); });
  X.on('narr', function () { wheelSync(); if (S.open && card) card.scrollTop = 0; });
  X.on('ring', wheelSync); X.on('globe', wheelSync); X.on('tray', function () { figsAdd(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.imm && !e.defaultPrevented) immSet(false); });
  fonts();
  function fonts() { if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { metrics(); }); }
  /* the bare first-visit map holds these back until the welcome brings them in (v2/welcome.js) */
  [wheel, pickb].forEach(function (e) { if (e && root.classList.contains('wl-stage') && !e.classList.contains('wl-in')) { e.inert = true; e.dataset.wli = '1'; } });
  setTimeout(function () { wheelSync(); pickSync(); figsAdd(); }, 400);
  apply();

  X.phone = {
    get on() { return !!mode(); }, get mode() { return mode(); },
    get state() { return { open: S.open, full: S.full, imm: S.imm, pick: S.pick, peek: S.peek, openH: S.openH }; },
    open: setSheet, full: fullSet, imm: immSet, pick: pickOpen, figs: figsOpen,
    wheel: function () { return { n: dots.length ? dots.length - 1 : 0, buttons: wheel.querySelectorAll('button').length }; },
    peek: function () { return S.peek; }, capAlt: capAlt, sync: apply
  };
})();
