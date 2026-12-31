/* LO-1 (29 Dec 2026) · the phone's revenue map. Its card ran on under the bottom bar: the title and two lines showed, the figure and the rest
   were cut off with no sign that there was more. The card now closes like the Circuit's: the title, two lines, the figure, and “More”, which
   opens the whole card as it was. Nothing is removed; wider windows are untouched. */
(function () {
  'use strict';
  var open = false, mq = matchMedia('(max-width: 760px)');
  function on() { return mq.matches && /^#revenue/.test(location.hash); }
  function lay() {
    var c = document.getElementById('isx-acard'); if (!c) return;
    var b = c.querySelector('.lo-more');
    if (!on() || !c.querySelector('.b4more')) { c.classList.remove('lo-fold', 'lo-open'); if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'lo-more';
      b.innerHTML = '<span></span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
      b.addEventListener('click', function (e) { e.stopPropagation(); open = !open; lay(); if (!open) { try { scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { scrollTo(0, 0); } } });
      c.appendChild(b);
    }
    if (c.classList.contains('lo-fold') === open) { c.classList.toggle('lo-fold', !open); c.classList.toggle('lo-open', open); }
    var t = open ? 'Less' : 'More'; if (b.firstChild.textContent !== t) b.firstChild.textContent = t;
    if (b.getAttribute('aria-expanded') !== String(open)) b.setAttribute('aria-expanded', String(open));
  }
  function start() {
    var root = document.getElementById('isx-root'); if (!root) { setTimeout(start, 200); return; }
    var q = 0; new MutationObserver(function () { if (q) return; q = requestAnimationFrame(function () { q = 0; lay(); }); }).observe(root, { childList: true, subtree: true });
    addEventListener('hashchange', function () { open = false; lay(); }); mq.addEventListener('change', lay); lay();
  }
  start();
})();
