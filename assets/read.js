/* eliasrutten.com · read.js: the Read list, Free/Paid marks, the sign-up form (on request), Substack Notes and click counts.
   One file for the homepage, the map and the story. No cookies and no storage. The list comes from assets/reading.json,
   which .github/workflows/reading.yml refreshes from Substack every day. */
(function () {
  'use strict';
  var SUB = 'https://eliasrutten.substack.com', BMC = 'https://www.buymeacoffee.com/ruttenelias', NOTES = 'https://substack.com/notes';
  var path = location.pathname, page = /\/story\/?/.test(path) ? 'story' : /imperial-stack/.test(path) ? 'map' : 'home';
  var doc = document, root = doc.getElementById('isx-root');
  var THESIS = 'its-war-but-no-one-sees-it';

  /* the pieces that belong to each tab (ISX.view names), in the order shown */
  var TAB = {
    map: ['ai-is-ending-the-nation-state', 'paul-krugman-is-right-about-ai-thats', 'their-golden-age-needs-your-obedience', 'the-dutch-vs-congress-the-ai-cold'],
    fin: ['ai-is-ending-the-nation-state', 'everyones-watching-anthropic-nobodys', 'the-house-always-prints'],
    profit: ['paul-krugman-is-right-about-ai-thats', 'a-civilisation-worth-defending'],
    story: ['the-dutch-vs-congress-the-ai-cold', 'palantir-pilots-its-way-into-dutch'],
    arm: ['the-new-pharaohs', 'their-golden-age-needs-your-obedience'],
    tale: ['a-civilisation-worth-defending', 'how-grandma-is-funding-the-imperial']
  };
  var SLUG = { map: 'circuit', fin: 'machinery', profit: 'order', story: 'arm', arm: 'network' };
  var posts = [], by = {};
  function view() { return (window.ISX && window.ISX.view) || 'map'; }
  function where() { return page === 'map' ? SLUG[view()] || 'circuit' : page; }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function slugOf(href) { var m = /eliasrutten\.substack\.com\/p\/([a-z0-9-]+)/.exec(href || ''); return m ? m[1] : null; }
  function label(s) { var p = by[s]; if (s === THESIS) return 'Partly paid'; return p ? (p.a === 'paid' ? 'Paid' : 'Free') : ''; }
  function when(d) { var M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '); return +d.slice(8) + ' ' + M[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4); }

  /* ---------- click counts (Umami, cookie-free): once per visit for each thing and place ---------- */
  var seen = {};
  function count(what, id) {
    var data = { what: what, id: String(id).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60) || 'link', at: where() }, k = what + data.id + data.at;
    if (seen[k]) return; seen[k] = 1;
    try {
      if (window.ISX && window.ISX.ana) window.ISX.ana.send('click', data);
      else if (window.umami && typeof window.umami.track === 'function') window.umami.track('click', data);
    } catch (e) { /* a counter must never reach the page */ }
  }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a[href], [data-sh], #isx-sh-copy, #isx-share');
    if (t && t.classList && t.classList.contains('rd-energy')) { count('article', 'everyones-watching-anthropic-nobodys'); return; }
    if (!t) return;
    var h = t.getAttribute('href') || '', s = slugOf(h);
    if (s) count('article', s);
    else if (/substack\.com\/subscribe/.test(h)) count('subscribe', 'link');
    else if (/buymeacoffee\.com/.test(h)) count('coffee', 'link');
    else if (t.id === 'isx-sh-x') count('share', 'x');
    else if (t.id === 'isx-sh-li') count('share', 'linkedin');
    else if (t.id === 'isx-sh-copy') count('share', 'copy');
    else if (t.dataset.sh) count('share', t.dataset.sh);
  }, true);
  /* a click inside Substack's form cannot be read from here; the focus moving into its frame can */
  window.addEventListener('blur', function () {
    setTimeout(function () { var a = doc.activeElement; if (a && a.tagName === 'IFRAME' && /substack\.com\/embed/.test(a.src)) count('subscribe', 'form'); }, 0);
  });

  /* ---------- Free / Paid on every article link, and “Partly paid” on the thesis buttons ---------- */
  function mark(n) {
    if (!posts.length || !n.matches) return;
    var s = slugOf(n.getAttribute('href')), txt = n.textContent || '';
    var thesis = s === THESIS || /preliminary (thesis|analysis)/i.test(txt) || n.matches('[data-an="start-thesis"], [data-tb="thesis"]');
    if (thesis) {
      if (page === 'home' && n.closest('article')) return;   /* the card says it once, above its title */
      if (!n.querySelector('.rd-pp') && !/partly paid/i.test(txt) && txt.trim() && !n.closest('.rd-list, #ix-list, h3, h4')) {
        /* 27 Dec 2026: a line of its own under the button's words, never over them (it was a pill on the button's edge) */
        var words = n.querySelector('.et') || [].filter.call(n.querySelectorAll('span'), function (x) { return /thesis|analysis/i.test(x.textContent) && !x.querySelector('span'); })[0] || n, pp = el('small', 'rd-pp', 'Partly paid');
        words.insertBefore(pp, words.querySelector('.rel')); n.classList.add('rd-host');
      }
      return;
    }
    if (!s || !label(s) || !txt.trim() || n.querySelector('.rd-tag') || /\b(free|paid)\b/i.test(txt) || n.closest('.rd-list, #ix-list, article, svg')) return;
    var host = n.querySelector('.sl, .et, b, strong') || n;
    host.appendChild(el('em', 'rd-tag', label(s)));
  }
  var SEL = 'a[href*="substack.com/p/"], button, a.cta6b, a.in-thesis, a.button, a.door';
  function sweep(n) { if (n.nodeType !== 1) return; var up = n.closest(SEL); if (up) mark(up); n.querySelectorAll(SEL).forEach(mark); }
  var queue = [], queued = false;
  function watch() {
    sweep(doc.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { queue.push(n.nodeType === 1 ? n : m.target); }); });
      if (!queued && queue.length) { queued = true; setTimeout(function () { queued = false; var q = queue; queue = []; q.forEach(function (n) { if (n.isConnected && n.nodeType === 1) sweep(n); }); }, 120); }
    }).observe(doc.body, { childList: true, subtree: true });
  }

  /* ---------- the Read list ---------- */
  var panel, btn;
  function row(p) { return '<li><a href="' + SUB + '/p/' + p.s + '" target="_blank" rel="noopener"><b>' + esc(p.t) + '</b><small>' + when(p.d) + '</small><em class="rd-tag">' + label(p.s) + '</em></a></li>'; }
  function fill() {
    var newest = posts.slice(0, 6), shown = newest.map(function (p) { return p.s; });
    var tab = (TAB[page === 'story' ? 'tale' : view()] || []).filter(function (s) { return by[s] && shown.indexOf(s) < 0; }).map(function (s) { return by[s]; });
    panel.querySelector('.rd-list').innerHTML = '<p>Newest</p><ul>' + newest.map(row).join('') + '</ul>'
      + (tab.length ? '<p>' + (page === 'story' ? 'For this story' : 'For this tab') + '</p><ul>' + tab.map(row).join('') + '</ul>' : '')
      + '<a class="rd-all" href="' + SUB + '/archive" target="_blank" rel="noopener">All pieces on Substack ↗</a>';
  }
  function shut(back) { if (!panel || panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); }
  function makeRead() {
    btn = el('button', 'rd-btn', 'Read'); btn.type = 'button'; btn.id = 'rd-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-haspopup', 'dialog');
    panel = el('div', 'rd-panel', '<div class="rd-h"><strong>Read</strong><button type="button" class="rd-x" aria-label="Close">×</button></div><div class="rd-list"></div>');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Read'); panel.hidden = true;
    doc.body.appendChild(panel);
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (!panel.hidden) { shut(); return; } fill(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); panel.querySelector('.rd-x').focus(); });
    panel.querySelector('.rd-x').addEventListener('click', function () { shut(true); });
    /* the story and the map listen for keys and presses anywhere: what happens in the list stays in it */
    ['click', 'keydown', 'pointerdown', 'pointerup', 'wheel', 'touchstart'].forEach(function (t) { panel.addEventListener(t, function (e) { if (t === 'keydown' && e.key === 'Escape') shut(true); e.stopPropagation(); }, { passive: true }); });
    doc.addEventListener('click', function (e) { if (e.target !== btn && !panel.contains(e.target)) shut(); }, true);
    place();
  }
  /* into the top bar that is showing: each view draws its own */
  function shown(n) { if (!n) return false; var r = n.getBoundingClientRect(), c = getComputedStyle(n); return r.width > 0 && c.visibility !== 'hidden' && c.display !== 'none'; }
  function place() {
    if (!btn) return;
    var hosts = page === 'story' ? ['#top'] : ['#en6-top', '#isx-root .kicker', '#isx-root .hud-top'], host = null;
    for (var i = 0; i < hosts.length && !host; i++) { var n = doc.querySelector(hosts[i]); if (shown(n)) host = n; }
    var fixed = !host; host = host || doc.body;
    btn.classList.toggle('rd-fixed', fixed);
    if (btn.parentNode !== host) host.appendChild(btn);
    if (root) root.classList.toggle('rd-in', page === 'map');
  }

  /* ---------- Substack's own sign-up form, so nobody leaves the page to subscribe ---------- */
  function form() {
    var f = el('iframe', 'rd-embed'); f.src = SUB + '/embed'; f.title = 'Subscribe to Power, Profit & Politics'; f.loading = 'lazy'; f.setAttribute('scrolling', 'no'); return f;
  }
  /* 27 Dec 2026 (Elias: “It mustnt get in the way”): nothing opens by itself. At the end of the loop, on T. Bill's last page and at the story's end
     there is one small “Subscribe” in the row that is already there; it covers nothing. A press opens the form beside it; ×, Escape, a press
     outside, or the same button closes it. One form at a time. */
  var card = null, from = null;
  function hideCard(back) {
    if (!card) return; card.remove(); card = null;
    var f = from; from = null; if (f) { f.setAttribute('aria-expanded', 'false'); if (back && f.isConnected) { try { f.focus({ preventScroll: true }); } catch (e) { /* no focus */ } } }
  }
  function extras(key) {   /* the Machinery keeps its asks in the same pop-up: coffee, the reminder, the newest piece */
    if (key !== 'machinery') return null;
    return el('div', 'rd-more', '<div class="rd-row"><button type="button" class="rd-b" data-remind="tab">Set a reminder</button><a class="rd-b" href="' + BMC + '" target="_blank" rel="noopener"><span aria-hidden="true">☕</span> Support this map</a></div>'
      + '<a class="rd-piece" href="' + SUB + '/p/ai-is-ending-the-nation-state" target="_blank" rel="noopener">Read: AI Is Ending the Nation-State</a>');
  }
  function openCard(key, by) {
    var again = card && from === by; hideCard(again); if (again) return;
    from = by || null; if (from) { from.setAttribute('aria-haspopup', 'dialog'); from.setAttribute('aria-expanded', 'true'); }
    card = el('aside', 'rd-card', '<div class="rd-h"><strong>Subscribe</strong><button type="button" class="rd-x" aria-label="Close">×</button></div><div class="rd-body"></div>');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Subscribe');
    var body = card.querySelector('.rd-body'), x = extras(key); body.appendChild(form());
    if (x) { body.appendChild(x); x.addEventListener('click', function (e) { if (e.target.closest('[data-remind]')) setTimeout(hideCard, 0); }); }
    card.querySelector('.rd-x').addEventListener('click', function () { hideCard(true); });
    ['click', 'keydown', 'pointerup', 'wheel', 'touchstart'].forEach(function (t) { card.addEventListener(t, function (e) { if (t === 'click' && e.target.closest('[data-remind]')) return; e.stopPropagation(); }, { passive: true }); });
    (root || doc.body).appendChild(card); seat(); card.querySelector('.rd-x').focus({ preventScroll: true });
  }
  /* beside the button that opened it, whole in the window at every size */
  function seat() {
    if (!card) return; var W = window.innerWidth, H = window.innerHeight, w = card.offsetWidth, h = card.offsetHeight, r = from && from.isConnected ? from.getBoundingClientRect() : null, m = 8;
    if (!r || !r.width) r = { left: W / 2, right: W / 2, top: H / 2, bottom: H / 2 };
    var y = r.top - h - m >= m ? r.top - h - m : r.bottom + m + h <= H - m ? r.bottom + m : (H - h) / 2;
    card.style.left = Math.round(Math.max(m, Math.min(W - w - m, r.left + (r.right - r.left) / 2 - w / 2))) + 'px'; card.style.top = Math.round(Math.max(m, y)) + 'px';
  }
  window.addEventListener('resize', seat);
  doc.addEventListener('pointerdown', function (e) { if (card && !card.contains(e.target) && !(from && from.contains(e.target))) hideCard(); }, true);
  window.addEventListener('keydown', function (e) { if (card && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); hideCard(true); } }, true);

  /* any “Subscribe” on the map or in the story opens the form in place: nobody leaves to subscribe */
  if (page !== 'home') doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-rd-sub], a[href*="eliasrutten.substack.com/subscribe"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation(); openCard(a.getAttribute('data-rd-sub') || 'asked', a);
  }, true);

  /* ---------- Substack Notes ---------- */
  function copy(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }
  /* Substack takes no prefilled note from a link, so the text goes to the clipboard and Notes opens */
  function notes(text, done) { var p = copy(text); window.open(NOTES, '_blank', 'noopener'); count('share', 'notes'); p.then(done || function () {}); }

  window.RD = { notes: notes, count: count, form: form, hideCard: hideCard };

  /* ---------- the homepage's “More writing” list: the same list ---------- */
  function home() {
    var list = doc.getElementById('ix-list'); if (!list) return;
    var have = {}, newest = '';
    [].slice.call(list.children).forEach(function (li) {
      var s = slugOf(li.querySelector('a').href), t = li.querySelector('time').getAttribute('datetime');
      if (s) have[s] = li; if (t > newest) newest = t;
    });
    posts.slice().reverse().forEach(function (p) {
      if (have[p.s] || p.d <= newest) return;
      var li = el('li', null, '<a href="' + SUB + '/p/' + p.s + '" target="_blank" rel="noopener"><time datetime="' + p.d + '">' + when(p.d) + '</time><span class="ix-t"><span class="ix-h">' + esc(p.t) + '</span></span><span class="ix-m"><span class="cat">Essay</span></span><span class="ix-a" aria-hidden="true">→</span></a>');
      li.setAttribute('data-type', 'essay'); list.insertBefore(li, list.firstChild); have[p.s] = li;
    });
    Object.keys(have).forEach(function (s) {
      var m = have[s].querySelector('.ix-m'), old = m && m.querySelector('.ix-paid, .rd-tag');
      if (!m || !label(s)) return;
      if (old) old.remove();
      m.appendChild(doc.createTextNode(' ')); m.appendChild(el('span', 'ix-paid rd-kind', label(s)));
    });
    doc.querySelectorAll('.ix-filters button').forEach(function (b) {
      var f = b.getAttribute('data-f'), n = b.querySelector('span');
      if (n) n.textContent = list.querySelectorAll(f === 'all' ? 'li' : 'li[data-type="' + f + '"]').length;
    });
    doc.dispatchEvent(new CustomEvent('rd:list'));
    /* the featured cards above the list */
    doc.querySelectorAll('#writing').length && doc.querySelectorAll('article').forEach(function (c) {
      var h = c.querySelector('h3, h4'), a = h && h.querySelector('a[href*="/p/"]'), s = a && slugOf(a.href);
      if (s && label(s) && h && !c.querySelector('.rd-tag') && !/\b(free|paid)\b/i.test(c.textContent)) h.parentNode.insertBefore(el('p', 'rd-line', '<em class="rd-tag">' + label(s) + '</em>'), h);
    });
  }

  /* ---------- wiring ---------- */
  function noGL() {
    if (page !== 'story') return;
    var ok = false; try { var c = doc.createElement('canvas'); ok = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { ok = false; }
    if (ok) return;
    var n = el('div', 'rd-nogl', '<div><h1>This story needs 3D graphics</h1><p>Your browser has them switched off (WebGL). The Circuit shows the same loop without them.</p><a href="/imperial-stack/?map#circuit">Open the Circuit</a></div>');
    n.setAttribute('role', 'alertdialog'); doc.body.appendChild(n);
  }
  /* the end of the loop: “Subscribe” stands at the right end of the ring card's own title line */
  function ringSub() {
    var on = view() === 'map' && root.classList.contains('ring-on'), t = doc.getElementById('isx-t-h'), b = doc.getElementById('rd-ring');
    if (!on || !t) { if (b) { if (from === b) hideCard(); b.remove(); } return; }
    if (!b) { b = el('button', 'rd-sub', 'Subscribe'); b.type = 'button'; b.id = 'rd-ring'; b.setAttribute('data-rd-sub', 'ring'); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); }
    if (b.nextSibling !== t) t.parentNode.insertBefore(b, t);
  }
  function mapHooks() {
    if (page !== 'map' || !root) return;
    var was = view(), raf = 0;
    function check() {
      raf = 0; place();
      if (view() !== was) { was = view(); hideCard(); shut(); }
      ringSub();
      /* the Machinery's energy column carries its piece, just under the column (a phone's map is too small to read it: there it is in the Read list) */
      var z = view() === 'fin' && doc.querySelector('#isx-root g.fzg[data-z="energy"]');
      if (z && !z.querySelector('.rd-energy')) {
        var r = z.querySelector('rect.fz'), NS = 'http://www.w3.org/2000/svg', a = doc.createElementNS(NS, 'a'), t = doc.createElementNS(NS, 'text');
        a.setAttribute('class', 'rd-energy'); a.setAttribute('href', SUB + '/p/everyones-watching-anthropic-nobodys'); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
        a.setAttribute('aria-label', 'Read: Everyone’s Watching Anthropic. Nobody’s Watching Hormuz. Free');
        t.setAttribute('x', +r.getAttribute('x') + 8); t.setAttribute('y', +r.getAttribute('y') + +r.getAttribute('height') + 15);
        t.textContent = 'Read: Anthropic and Hormuz ›'; a.appendChild(t); z.appendChild(a);
      }
    }
    function later() { if (!raf) raf = setTimeout(check, 250); }
    new MutationObserver(later).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    window.addEventListener('resize', later);
  }
  function start() {
    noGL();
    makeReadWhenReady();
    fetch('/assets/reading.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      posts = j.posts; posts.forEach(function (p) { by[p.s] = p; });
      if (page === 'home') home();
      watch();
    }).catch(function () { /* the offline copy: the links stand as they are */ });
  }
  function makeReadWhenReady() {
    if (page === 'home') return;
    makeRead(); mapHooks(); setTimeout(place, 1500); window.addEventListener('resize', place);
    if (page === 'story') setInterval(place, 2000);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
