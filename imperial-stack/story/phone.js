/* PH-2 (24 Dec 2026) · the phone. Elias: the new Max box “not yet pushed live … at least on phone”; “make the introduction screen higher quality and
   easier to see on one screen on phone”. The handheld (console.js) was made for wide windows only. This file gives the narrow layout (640 px and
   under; phone.css) the same device, and the start screen one page: the heading, Max's door, the two other doors, “Explore on my own”. Everything
   that stood below (the whole introduction, the argument, the tabs, the thesis, the coffee) is one press away under “About this map”.
   Every button and handler is the story's own; nothing changes above 640 px. */
(function () {
  'use strict';
  var D = document, B = D.body, $ = function (i) { return D.getElementById(i); }, mq = matchMedia('(max-width: 640px)');
  var el = function (t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };

  /* ---------- the start screen ---------- */
  function start() {
    var S = $('start'), win = S && S.querySelector('.swin'), way = S && S.querySelector('.sway'), go = $('sbegin'); if (!win || !way || !go) { setTimeout(start, 60); return; }
    /* one sentence of his introduction under the heading; the whole text stays in the page behind “About this map” */
    var full = (S.querySelector('.sintro') || {}).textContent || '', one = (full.match(/With this project[^.]*\./) || [full.split('. ')[0] + '.'])[0];
    var lead = el('p', 'ps-lead ps-only'); lead.textContent = one; win.querySelector('h1').after(lead);
    /* Max's door: a still of the night globe, Max, and what it is */
    var pic = el('span', 'ps-pic ps-only', '<img class="g" alt="" decoding="async"><img class="m" alt="" decoding="async">'); pic.setAttribute('aria-hidden', 'true');
    var txt = el('span', 'ps-txt ps-only', '<b>The story</b><small>with Max Moat</small><span class="l"></span><em></em>');
    var t = S.querySelector('.stitle'), m = $('sd-story-m'); txt.querySelector('.l').textContent = t ? t.textContent.trim() : ''; txt.querySelector('em').textContent = m ? m.textContent.replace(/^.*·\s*then /, '1 minute first, then ').replace(/^.*·\s*/, '').trim() : '';
    go.insertBefore(pic, go.firstChild); go.insertBefore(txt, go.querySelector('.senter'));
    /* About this map: the same elements, on a page of their own */
    var more = el('button', 'ps-more ps-only', '<span>About this map</span>'); more.type = 'button'; more.setAttribute('aria-expanded', 'false');
    var back = el('button', 'ps-back ps-only', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg><span>Back</span>'); back.type = 'button';
    (S.querySelector('.sown') || S).appendChild(more); S.insertBefore(back, S.firstChild);
    var opened = false;
    function show(on) {
      S.classList.toggle('ps-about', on); more.setAttribute('aria-expanded', String(on)); S.scrollTop = 0;
      if (on && !opened) { opened = true; S.querySelectorAll('details.smore').forEach(function (d) { d.open = true; }); S.scrollTop = 0; }
      (on ? back : more).focus({ preventScroll: true });
    }
    more.addEventListener('click', function (e) { e.stopPropagation(); show(true); });
    back.addEventListener('click', function (e) { e.stopPropagation(); show(false); });
    /* Escape: back from the About page */
    addEventListener('keydown', function (e) { if (!S.classList.contains('ps-about') || !B.classList.contains('prestart')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); show(false); } }, true);
    function pics() { if (!mq.matches) return; var g = pic.querySelector('.g'), x = pic.querySelector('.m'); if (!g.src) { g.src = 'img/phone-globe.webp'; x.src = 'img/max-cut.webp'; } }
    function fit() { if (!mq.matches) S.classList.remove('ps-about'); pics(); }
    fit(); mq.addEventListener('change', fit);
  }

  /* ---------- the device ---------- */
  function device() {
    var box = $('box'), lv = $('lv'), top = $('chips'), more = $('more'); if (!$('hh-sup') || !box || !top || !more) { setTimeout(device, 200); return; }
    /* the titles' key, with the level he has reached: it stands with the other counters in the top bar (on a wide window it is on the left grip) */
    var tit = el('button', 'ro q', '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l4 4 4-6 4 6 4-4-1.500 10h-13z"/></svg><em class="px"></em>');
    tit.type = 'button'; tit.id = 'ph-tit'; tit.title = 'Max’s titles';
    var n = tit.querySelector('em'), last = '';
    function level() { var v = (lv.textContent.match(/\d+/) || ['1'])[0]; if (v === last) return; if (last) { tit.classList.remove('new'); void tit.offsetWidth; tit.classList.add('new'); } last = v; n.textContent = v; tit.setAttribute('aria-label', 'Max’s titles: level ' + v); }
    function open() { tit.setAttribute('aria-expanded', more.getAttribute('aria-expanded') || 'false'); }
    tit.addEventListener('click', function (e) { e.stopPropagation(); more.click(); });
    new MutationObserver(level).observe(lv, { childList: true, characterData: true, subtree: true }); new MutationObserver(open).observe(more, { attributes: true, attributeFilter: ['aria-expanded'] });
    function dock() { if (mq.matches) top.insertBefore(tit, top.firstChild); else tit.remove(); }
    /* the donation: Max speaks his plea and the buttons stand on the lid at once, as on the desktop's flap (console.js); the lid closes with the plea */
    var win = $('pwin'), says = $('says'), asked = false, lid = el('div', 'ph-don'), x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); lid.appendChild(x); lid.hidden = true; box.appendChild(lid);
    x.addEventListener('click', function (e) { e.stopPropagation(); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    lid.addEventListener('click', function (e) { if (!e.target.closest('#pwin')) e.stopPropagation(); });
    addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.supnow'); if (!b || !mq.matches || B.classList.contains('prestart') || B.classList.contains('pleaon')) return; asked = true; }, true);
    function plea() {
      var on = asked && mq.matches && B.classList.contains('pleaon'); if (on === !lid.hidden) return;
      if (on) { lid.appendChild(win); lid.hidden = false; } else { lid.hidden = true; if (win.parentNode === lid) says.appendChild(win); asked = false; }
    }
    new MutationObserver(plea).observe(B, { attributes: true, attributeFilter: ['class'] }); mq.addEventListener('change', plea);
    level(); open(); dock(); mq.addEventListener('change', dock); dispatchEvent(new Event('resize'));
  }
  start(); device();
})();
