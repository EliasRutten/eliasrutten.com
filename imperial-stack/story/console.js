/* QW-2 and QW-3 (22 Dec 2026) · the handheld (console.css). Elias, 22 Dec: “support” must show that it is a donation to him; the fold-outs must
   really fold out, at the sides. This file adds the parts the box did not have and moves the ones it had; every panel, button and handler is
   the story's own (openPop, closePops, .supnow, #pwin):
     · two side grips with the keys that open something (left: titles, gathered; right: route, jets, files);
     · two hinged flaps that swing out from those grips and hold the story's own panels; the device steps aside to make room;
     · the donation key: Max speaks his plea, and the right flap opens with the buttons at once, so nobody has to read to the end to give.
   Under 1000 px wide everything goes back to where it was (chips in the row, panels above the box). */
(function () {
  'use strict';
  var D = document, $ = function (i) { return D.getElementById(i); }, B = D.body, F = 300, SP = 50, mq = matchMedia('(min-width: 1000px)');
  var el = function (t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  var SIDE = { more: 'L', moments: 'L', 'ro-sheet': 'L', 'ro-route': 'R', 'ro-jets': 'R', 'ro-dos': 'R', 'ro-in': 'R', 'ro-out': 'R' };
  function go() {
    var box = $('box'), pop = $('pop'), win = $('pwin'), next = $('next'), chips = $('chips'); if (!box || !pop || !win || !next || !$('ro-sheet')) { setTimeout(go, 200); return; }
    /* the donation key */
    var don = el('button', 'supnow', '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.200-8.500 11.200-8.500 11.200z"/></svg><span>Donate to Elias</span>');
    don.type = 'button'; don.id = 'hh-sup'; don.setAttribute('data-sup', 'sheet'); don.title = 'Donate to Elias Rutten, who built this map'; $('bar').insertBefore(don, next);
    /* the casing's own parts: decoration, never read out */
    var lug = el('i', 'hh-lug', '<b>Moat Systems</b><em>MX-1</em><u></u>'); lug.setAttribute('aria-hidden', 'true'); box.appendChild(lug);
    var gr = el('i', 'hh-grille'); gr.setAttribute('aria-hidden', 'true'); $('foot').appendChild(gr);
    [$('pane'), $('dmain')].forEach(function (p) { var g = el('i', 'hh-glass'); g.setAttribute('aria-hidden', 'true'); p.appendChild(g); });
    /* grips and flaps */
    var spine = {}, flap = {}, scr = {};
    ['L', 'R'].forEach(function (s) {
      var f = el('div', 'flap ' + s, '<div class="fl-lid"><div class="fl-scr"></div><i class="fl-foot" aria-hidden="true"></i></div>'), sp = el('div', 'spine ' + s);
      box.appendChild(f); box.appendChild(sp); flap[s] = f; spine[s] = sp; scr[s] = f.querySelector('.fl-scr');
      f.addEventListener('click', function (e) { if (!e.target.closest('.pop') && !e.target.closest('#pwin')) e.stopPropagation(); });
    });
    /* the way out of the donation flap: Escape's own path (it ends the plea) */
    var dx = el('button', '', '×'); dx.type = 'button'; dx.id = 'hh-dx'; dx.setAttribute('aria-label', 'Close'); scr.R.appendChild(dx);
    dx.addEventListener('click', function (e) { e.stopPropagation(); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    var tit = el('button', 'ro q', '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l4 4 4-6 4 6 4-4-1.500 10h-13z"/></svg>');
    tit.type = 'button'; tit.id = 'hh-tit'; tit.title = 'Max’s titles'; tit.setAttribute('aria-label', 'Max’s titles'); tit.setAttribute('aria-expanded', 'false');
    tit.addEventListener('click', function (e) { e.stopPropagation(); $('more').click(); });
    var home = ['titlelist', 'pop', 'mom'];
    function dock() {
      var on = mq.matches; B.classList.toggle('hh', on);
      if (on) { spine.L.appendChild(tit); spine.L.appendChild($('ro-sheet')); ['ro-route', 'ro-jets', 'ro-dos'].forEach(function (i) { spine.R.appendChild($(i)); }); scr.L.appendChild($('titlelist')); scr.L.appendChild($('mom')); }
      else { tit.remove(); ['ro-jets', 'ro-route', 'ro-dos', 'ro-sheet'].forEach(function (i) { chips.appendChild($(i)); }); home.forEach(function (i) { if ($(i).parentNode !== box) box.appendChild($(i)); }); giveBack(); }
      sync();
    }
    /* the plea's window: in the flap when the reader asked for it, in the speaking box when the story reaches it (the score) */
    var asked = false;
    function giveBack() { if (win.parentNode !== $('says')) $('says').appendChild(win); asked = false; }
    addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.supnow'); if (!b || !mq.matches || B.classList.contains('prestart') || B.classList.contains('pleaon')) return; asked = true; win.hidden = true; scr.R.appendChild(win); }, true);
    var cur = '', timer = 0;
    function place(s) {
      if (!s) { box.style.removeProperty('--fx'); box.style.removeProperty('--fs'); return; }
      var W = innerWidth, w = box.offsetWidth, k = Math.min(1, (W - 24) / (w + 2 * SP + F)), out = W / 2 - k * (w / 2 + SP + F), x = Math.max(0, 12 - out);
      box.style.setProperty('--fs', k.toFixed(4)); box.style.setProperty('--fx', (s === 'L' ? x : -x).toFixed(1) + 'px');
    }
    function sync() {
      var id = Object.keys(SIDE).find(function (i) { return $(i).getAttribute('aria-expanded') === 'true'; }) || '', plea = asked && B.classList.contains('pleaon');
      tit.setAttribute('aria-expanded', String(id === 'more')); B.classList.toggle('hh-don', plea);
      if (asked && !plea && !id) giveBack();
      if (!mq.matches) { cur = ''; place(''); ['L', 'R'].forEach(function (s) { flap[s].classList.remove('open', 'closing'); }); return; }
      var s = id ? SIDE[id] : plea ? 'R' : '';
      if (id && id !== 'more' && id !== 'moments' && pop.parentNode !== scr[s]) scr[s].appendChild(pop);
      if (s === cur) { if (s) scr[s].scrollTop = 0; } else {
        clearTimeout(timer); ['L', 'R'].forEach(function (x) { flap[x].classList.toggle('closing', x === cur); flap[x].classList.toggle('open', x === s); });
        timer = setTimeout(function () { ['L', 'R'].forEach(function (x) { flap[x].classList.remove('closing'); }); }, B.classList.contains('rm') ? 0 : 300);
        cur = s; place(s);
      }
      if (id === 'moments') { var c = $('mom').querySelector('.cur'); if (c) $('mom').scrollTop = Math.max(0, c.offsetTop - $('mom').clientHeight / 2); }
      box.scrollLeft = 0; B.scrollLeft = 0; D.documentElement.scrollLeft = 0;
    }
    var mo = new MutationObserver(sync); Object.keys(SIDE).forEach(function (i) { mo.observe($(i), { attributes: true, attributeFilter: ['aria-expanded'] }); }); mo.observe(B, { attributes: true, attributeFilter: ['class'] });
    /* MX-1: the room above the dashboard, for the figure card; one fold open at a time */
    var fig = $('figp'), room = function () { if (!fig) return; var t = fig.offsetTop, h = innerHeight - box.offsetHeight - (parseFloat(getComputedStyle(box).bottom) || 0) - 26 - t; B.style.setProperty('--fig-room', Math.max(140, Math.round(h)) + 'px'); };
    if (fig) { new ResizeObserver(room).observe(box); new ResizeObserver(room).observe(D.documentElement); room();
      fig.addEventListener('toggle', function (e) { var d = e.target; if (!d.open || d.tagName !== 'DETAILS') return; fig.querySelectorAll('details[open]').forEach(function (o) { if (o !== d) o.open = false; }); d.scrollIntoView({ block: 'nearest', behavior: B.classList.contains('rm') ? 'auto' : 'smooth' }); }, true); }
    mq.addEventListener('change', dock); addEventListener('resize', function () { if (cur) place(cur); }); dock(); dispatchEvent(new Event('resize'));
  }
  go();
})();
