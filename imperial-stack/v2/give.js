/* The Imperial Stack v2 · give.js (31 Dec 2026). The donation, asked in Elias's own words.
   Elias: “de buy me a coffee [is] niet duidelijk genoeg een donatie. Je kan misschien ergens een pop-up maken van ‘This map cost me a lot of time, effort, and
   money to make. …’”. Every Donate button on the map (data-give) opens it; the button in it goes to Buy Me a Coffee.
   It also comes by itself, once per browser: a moment after the loop is closed or T. Bill has finished, or after five minutes on the map, and then only when the
   reader has been still for some seconds and nothing else is open. Whoever has seen it, or heard Max ask (sj-plea), is not asked again.
   Storage: isx-give ('1' once shown), isx-give-t (seconds on the map). isx-intro or isx-tips-sim = 'off' (the check scripts) keeps it from coming by itself. */
(function () {
  'use strict';
  var X = window.ISX, root = document.getElementById('isx-root'); if (!root) return;
  var BMC = 'https://www.buymeacoffee.com/ruttenelias', KEY = 'isx-give', box = null, from = null, due = 0, last = Date.now();
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* no storage */ } };
  var HEART = '<svg class="hrt" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4S4.4 15.8 2.8 11.1C1.7 7.7 3.8 4.6 7 4.6c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 3.2 0 5.3 3.1 4.2 6.5C19.6 15.8 12 20.4 12 20.4z"/></svg>';
  function close() {
    if (!box) return; var b = box; box = null; b.classList.remove('is-in'); setTimeout(function () { b.remove(); }, X && X.reduce ? 0 : 260);
    if (from && from.isConnected && from.getClientRects().length) from.focus({ preventScroll: true }); from = null;
  }
  function open(el) {
    if (box) return; from = el || document.activeElement; put(KEY, '1');
    box = document.createElement('div'); box.className = 'gv'; box.id = 'isx-give'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'isx-gv-h'); box.setAttribute('aria-describedby', 'isx-gv-p'); box.tabIndex = -1;
    box.innerHTML = '<div class="gv-c"><button type="button" class="gv-x" data-gv0 aria-label="Close">×</button><img src="/imperial-stack/story/img/door-elias.webp" alt="" width="76" height="76"><h2 id="isx-gv-h">Donate to Elias Rutten</h2>'
      + '<p id="isx-gv-p">This map cost me a lot of time, effort, and money to make. Supporting my work means a lot to me, even if it’s just a small amount.</p>'
      + '<a class="gv-go" href="' + BMC + '" target="_blank" rel="noopener">' + HEART + '<span>Donate</span></a><small>Opens Buy Me a Coffee in a new tab</small><button type="button" class="gv-no" data-gv0>Not now</button></div>';
    root.appendChild(box); void box.offsetWidth; box.classList.add('is-in'); box.querySelector('.gv-go').focus({ preventScroll: true });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-gv0]')) close(); else if (e.target.closest('.gv-go')) setTimeout(close, 400); });
    box.addEventListener('keydown', function (e) {
      e.stopPropagation();   /* the map's own keys wait */
      if (e.key === 'Escape') { e.preventDefault(); close(); return; } if (e.key !== 'Tab') return;
      var f = [].slice.call(box.querySelectorAll('a, button')), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
  root.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-give]'); if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(b); });
  if (X) X.give = { open: open, close: close };

  /* ---------- by itself, once ---------- */
  var off = function () { return get('isx-intro') === 'off' || get('isx-tips-sim') === 'off' || get(KEY) === '1' || get('sj-plea') === '1'; };
  if (!X || off()) return;
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (n) { window.addEventListener(n, function () { last = Date.now(); }, { passive: true, capture: true }); });
  var busy = function () {
    return document.hidden || root.matches('.wl-stage, .tb-on, .tb-tk, .op-on, .booting, .orr-stg, .ep-on') || document.documentElement.classList.contains('isx-enlock') || !!X.intro || !!document.fullscreenElement || !!(X.chain && X.chain.on)
      || [].some.call(root.querySelectorAll('[role="dialog"], .toast6.on'), function (d) { return d.getClientRects().length && getComputedStyle(d).visibility !== 'hidden'; }) || !!root.querySelector('.b3:not([data-mode="gallery"])') && X.view === 'story';
  };
  if (X.on) X.on('tbill', function (e) { if (e && e.act === 'end' && e.t === 'done') due = Date.now() + 5000; });
  if (X.on) X.on('ring', function (on) { if (on) due = due || Date.now() + 20000; });   /* the loop is closed: some time with the ring first */
  var sec = +get('isx-give-t') || 0, t = setInterval(function () {
    if (off()) { clearInterval(t); return; } if (document.hidden) return;
    if (Date.now() - last < 60000) { sec += 5; put('isx-give-t', String(sec)); }
    if ((due && Date.now() > due || sec >= 300) && Date.now() - last > 6000 && !busy()) { clearInterval(t); open(); }
  }, 5000);
})();
