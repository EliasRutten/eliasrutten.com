/* The Imperial Stack v2 · back.js (31 Dec 2026). The way back into Max's story.
   Elias: “dat er dan wordt vermeld dat de progressie in de story opgeslagen zal worden als je de cookies niet verwijdert, en dan misschien
   ergens een klein dingetje maken in de circuit waar je kan kiezen om terug de story in te gaan”.
   The story writes the reader's place to this browser (localStorage sj-place: story/app.js, PLACE). While there is one, the Circuit shows a small
   key with Max's face, top left on the map; the page's other doors into the story go on from it too. Coming straight from the story
   (sessionStorage isx-back) the key opens once with the note that the place is kept, and folds by itself. × puts it away for this visit; the
   “Story” button in the top bar then still leads back. Loaded before welcome.js, which reads ISXBACK. */
(function () {
  'use strict';
  var HREF = '/imperial-stack/story/#resume', IMG = '/imperial-stack/story/img/max-2.jpg';
  function place() { try { var p = JSON.parse(localStorage.getItem('sj-place') || 'null'); return p && p.u ? p : null; } catch (e) { return null; } }
  function where(p) { return [p.s ? 'step ' + p.s : '', p.t || ''].filter(Boolean).join(' · ') || 'the start'; }
  window.ISXBACK = { place: place, where: where, href: HREF };
  var X = window.ISX, root = document.getElementById('isx-root'), P = place(); if (!X || !root || !P) return;
  var esc = X.util.esc, fresh = false, gone = false;
  try { fresh = sessionStorage.getItem('isx-back') === '1'; sessionStorage.removeItem('isx-back'); gone = !fresh && sessionStorage.getItem('isx-back-x') === '1'; if (fresh) sessionStorage.removeItem('isx-back-x'); } catch (e) { /* no storage */ }
  [].forEach.call(root.querySelectorAll('a[href$="/story/#begin"]'), function (a) { a.href = HREF; });
  var sb = document.getElementById('isx-storyb'); if (sb) { sb.title = 'Back to Max’s story: ' + where(P); sb.setAttribute('aria-label', 'Back to Max’s story, where you left it'); }
  if (gone) return;
  var host = document.getElementById('isx-scene-map'); if (!host) return;
  var el = document.createElement('div'); el.id = 'isx-back'; el.className = fresh ? 'open' : '';
  el.innerHTML = '<a class="bk-go" href="' + HREF + '"><img src="' + IMG + '" alt="" width="34" height="34" decoding="async"><span><b>Back to Max’s story</b><small>' + esc(where(P)) + '</small></span></a>'
    + '<button type="button" class="bk-x" aria-label="Put this away; the Story button in the top bar still leads back">×</button>'
    + (fresh ? '<p class="bk-n" role="status">Your place is saved in this browser. It stays as long as you don’t clear your cookies and site data.</p>' : '');
  host.appendChild(el);
  var t = 0, fold = function () { clearTimeout(t); el.classList.remove('open'); };
  if (fresh) { t = setTimeout(fold, 14000); el.addEventListener('pointerenter', function () { clearTimeout(t); }); el.addEventListener('pointerleave', function () { clearTimeout(t); t = setTimeout(fold, 4000); }); }
  el.querySelector('.bk-x').addEventListener('click', function (e) { e.stopPropagation(); if (el.classList.contains('open')) { fold(); return; } try { sessionStorage.setItem('isx-back-x', '1'); } catch (x) { /* no storage */ } el.remove(); });
  el.querySelector('.bk-go').addEventListener('click', function (e) {   /* the same dark between the two pages as on the way here */
    if (e.ctrlKey || e.metaKey || e.shiftKey || X.reduce || !document.body.animate) return; e.preventDefault();
    var v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#05080d;opacity:0'; document.body.appendChild(v);
    v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-in', fill: 'both' }); setTimeout(function () { location.href = HREF; }, 340); setTimeout(function () { v.remove(); }, 5000);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });   /* back by the browser's own Back: the place may have moved on */
})();
/* 31 Dec 2026: from the machinery straight to the Arm (or the network) the thesis, coffee and Share buttons were gone: they had stayed behind in the
   machinery's bar, out of sight. When a tab opens and they lie in a scene that is not on screen, they go back to their own place. */
(function () {
  'use strict';
  var X = window.ISX, R = window.ISXR; if (!X || !X.on || !R || !R.release) return;
  X.on('view', function () { setTimeout(function () { var d = document.getElementById('isx-dock'), s = d && d.closest('.scene'); if (s && !s.getClientRects().length) R.release(); }, 0); });
})();
