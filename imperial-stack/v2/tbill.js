/* The Imperial Stack v2 · tbill.js (round EN-2, 13 Dec 2026; handoff claude/handoffs/en-2-machinery-12-dec.md)
   THE MACHINERY, TOLD BY T. BILL. It replaces the tab's entry screen (v2/enter.js, 'fin') and stands beside the guide, which is untouched
   and one press away (“Guide steps”, the bar's own Guide switch, and “The loop, step by step” on his fourth page).
   The tab's logic: the reader is the President; T. Bill, the Treasury's man, is on a secure line at the foot of the map; four times a
   decision ticket fills the screen; the reader signs, the stamp lands, the ticket slides away and the map answers, one link of the
   chain a press, each with one line from him. One track. His lines are data (v2/lines.js, 'sim'); nothing here holds copy.
   The map is the page's own: this file never draws it. It asks the page for the full map at rest (ISX.simFree) and lights the page's
   own lines by giving a line back the colour it was drawn with (its stroke attribute), so a lit line looks exactly as the page lights it.
   The bar is the page's one bar (v2/route.js), handed a model of its own (id 'tb'): Back · Next, which names where the press goes ·
   the four decisions as the route's own diamonds · “Look round alone” · the dock. On a phone the line is a sheet with its own two buttons.
   A press never skips: the first press makes the line whole, the second moves on. Space, Enter and → go on; ← goes back; Escape leaves.
   Under reduced motion every line stands whole at once and nothing slides.
   Storage: isx-enter-fin ('1' once met: the key the entry screen used, so nobody who has met the tab is made to sit through it);
   isx-tb (where the reader is and what they signed, so the chip brings them back to their place).
   The check scripts' switches isx-tips-sim, isx-enter and isx-intro ('off') keep it away, as they kept the entry screen away.
   Seam: ISX.tbill { on, k, seq, pick, start(k, force), end(how), go(), back(), pageOf(k), lit() }. Bus event: tbill { act, k, t, c }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X || !X.LINES || !X.LINES.sim || !X.util) return;
  var D = X.LINES.sim, U = X.util, root = X.root, $ = X.$, esc = U.esc;
  var KEY = 'isx-enter-fin', PKEY = 'isx-tb';
  var S = X.tbill = { on: false, k: 0, pick: {}, reach: 0, printer: false, thesis: false, typing: false, signing: false, seq: [] };
  var line = null, parts = {}, tick = null, typeT = 0, lastFocus = null, chipEl = null, barObs = null;
  var PH = function () { return window.innerWidth < 641; };
  var rm = function () { return !!X.reduce || root.classList.contains('rm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var off = function () { return U.stGet('isx-tips-sim') === 'off' || U.stGet('isx-enter') === 'off' || U.stGet('isx-intro') === 'off'; };
  var seen = function () { return U.stGet(KEY) === '1'; };
  if (window.__isxReplay) { U.stSet(KEY, null); U.stSet(PKEY, null); }
  var emit = function (act, pg) { if (X.emit) X.emit('tbill', { act: act, k: S.k, t: pg && pg.t, c: pg && pg.c }); };
  /* a definition one hover away: the page's own component ({{key|word}}, as the calls always wrote it) */
  var tips = function (t) { return esc(t).replace(/\{\{(\w+)\|([^}]+)\}\}/g, function (m, k, x) { return X.defs && X.defs[k] ? '<dfn class="df" data-d="' + k + '" tabindex="0">' + x + '</dfn>' : x; }); };
  var tip = function (h, p) { return ' data-tip="<b>' + esc(esc(h)) + '</b><p>' + esc(esc(p)) + '</p>"'; };

  /* ---------- the route: every press, in order ---------- */
  (function () {
    var q = S.seq, i;
    D.enter.forEach(function (p, j) { q.push({ t: 'say', part: 'enter', p: p, choose: j === D.enter.length - 1 }); });
    D.loop.forEach(function (p) { q.push({ t: 'say', part: 'loop', p: p }); });
    D.calls.forEach(function (C, c) {
      C.brief.forEach(function (p, j) { q.push({ t: 'say', part: 'brief', c: c, p: p, first: j === 0, open: j === C.brief.length - 1 }); });
      q.push({ t: 'ticket', c: c });
      for (i = 0; i < Math.max(C.ans.a.length, C.ans.b.length); i++) q.push({ t: 'ans', c: c, i: i });
      q.push({ t: 'rec', c: c });
    });
    q.push({ t: 'say', part: 'printer', p: D.printer });
    if (D.printer.why) q.push({ t: 'say', part: 'printer', p: D.printer.why });   /* its reason, on a second press under the same badge (EN-2b) */
    D.close.forEach(function (p, j) { q.push({ t: 'say', part: 'close', p: p, end: j === D.close.length - 1 }); });
  })();
  var chainOf = function (c) { var C = D.calls[c], o = S.pick[C.k]; return o ? C.ans[o] : null; };
  var valid = function (pg) { if (pg.t !== 'ans' && pg.t !== 'rec') return true; var ch = chainOf(pg.c); return !!ch && (pg.t === 'rec' || pg.i < ch.length); };
  var firstOf = function (c) { for (var i = 0; i < S.seq.length; i++) if (S.seq[i].part === 'brief' && S.seq[i].c === c) return i; return 0; };
  S.pageOf = function (k) { return S.seq[k]; };

  /* ---------- the vignette ---------- */
  var ROPE = (function () {
    var pts = function (k) { var d = ''; for (var i = 0; i <= 360; i++) { var t = i / 360 * 2 * Math.PI, m = 1 + .028 * Math.sin(46 * t + k); d += (i ? 'L' : 'M') + (50 + 47.2 * m * Math.cos(t)).toFixed(1) + ' ' + (62.5 + 59.6 * m * Math.sin(t)).toFixed(1); } return d + 'Z'; };
    return '<svg viewBox="0 0 100 125" aria-hidden="true"><path d="' + pts(0) + '" fill="none" stroke="#18211d" stroke-width=".55"/><path d="' + pts(Math.PI) + '" fill="none" stroke="#18211d" stroke-width=".55"/></svg>';
  })();
  var vig = function (f) { return '<span class="tb-vig" style="--f:' + (f || 0) + '" aria-hidden="true"><i></i>' + ROPE + '</span>'; };
  var face = function (el, f) { var v = el && el.querySelector('.tb-vig'); if (v) v.style.setProperty('--f', f || 0); };

  /* ---------- the map: the page's own lines, lit by handing each its own colour back ---------- */
  var edges = function () { return [].slice.call(root.querySelectorAll('#isx-rmap .fe')); };
  var REL = function () { return (X.sim && X.sim.relations) || []; };
  var cur = { e: {}, n: {}, fl: {} };
  function paint(p, on) {
    if (on) { p.style.stroke = p.getAttribute('stroke') || ''; var m = p.getAttribute('marker-end'); if (m) p.style.markerEnd = m; p.style.opacity = '1'; p.style.strokeWidth = p.classList.contains('thick') ? '3.6' : p.classList.contains('thin') ? '1.6' : '2.4'; p.dataset.tb = '1'; }
    else if (p.dataset.tb) { p.style.stroke = ''; p.style.markerEnd = ''; p.style.opacity = ''; p.style.strokeWidth = ''; p.style.transitionDelay = ''; delete p.dataset.tb; }
  }
  function draw(p) {   /* a new link arrives along its length, in the direction the money goes; a dotted line (a rule, a signal) fades in instead */
    if (rm() || !p.animate || !p.getTotalLength || /rule|sig|thin/.test(p.getAttribute('class'))) return;
    var L = 0; try { L = p.getTotalLength(); } catch (e) { return; } if (!L) return;
    p.animate([{ strokeDasharray: L + ' ' + L, strokeDashoffset: L }, { strokeDasharray: L + ' ' + L, strokeDashoffset: 0 }], { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  /* spec: { all, e: [edge indices], n: [node codes], fresh: [edges that arrive now], fl: { node: '▲' | '▼' }, sweep } */
  function light(spec) {
    spec = spec || {};
    var E = edges(), rel = REL(), want = {}, nodes = {}, k, fresh = {};
    (spec.e || []).forEach(function (i) { want[i] = 1; var r = rel[i]; if (r) { nodes[r[0]] = 1; nodes[r[1]] = 1; } });
    (spec.n || []).forEach(function (n) { nodes[n] = 1; });
    (spec.fresh || []).forEach(function (i) { fresh[i] = 1; });
    var order = null;
    if (spec.all && spec.sweep && !rm()) { order = E.map(function (p, i) { var m = /M\s*(-?[\d.]+)/.exec(p.getAttribute('d') || ''); return [m ? +m[1] : 0, i]; }).sort(function (a, b) { return a[0] - b[0]; }); var rank = {}; order.forEach(function (o, j) { rank[o[1]] = j; }); order = rank; }
    E.forEach(function (p, j) {
      var i = +p.dataset.e, on = spec.all || !!want[i];
      p.style.transitionDelay = on && order ? (order[j] * 16) + 'ms' : '';
      if (on && !p.dataset.tb && fresh[i]) draw(p);
      paint(p, on);
    });
    var focus = !spec.all && (Object.keys(want).length || Object.keys(nodes).length);
    root.classList.toggle('tb-focus', !!focus);
    [].forEach.call(root.querySelectorAll('#isx-rmap .fn'), function (g) {
      var on = !!nodes[g.dataset.n], was = g.classList.contains('tb-n');
      g.classList.toggle('tb-n', on); g.classList.toggle('tb-new', on && !was && !!focus);
      var old = g.querySelector('.tb-fl'), a = spec.fl && spec.fl[g.dataset.n];
      if (old && (!a || old.dataset.a !== a)) { old.remove(); old = null; }
      if (a && !old) { var r = g.querySelector('rect'); if (r) { var fl = document.createElementNS('http://www.w3.org/2000/svg', 'g'); fl.setAttribute('class', 'tb-fl' + (a === '▼' ? ' dn' : '')); fl.dataset.a = a;
        fl.setAttribute('transform', 'translate(' + (+r.getAttribute('x') + +r.getAttribute('width') - 3) + ',' + (+r.getAttribute('y') + 2) + ')'); fl.innerHTML = '<circle r="7.5"/><text y="3.2">' + a + '</text>'; g.appendChild(fl); } }
    });
    cur = spec; follow();
  }
  /* where the map is wider than the window (a phone), it slides to what he points at */
  function follow() {
    var svg = root.querySelector('#isx-rmap'), sc = svg && svg.closest('.mapscroll'); if (!sc || sc.scrollWidth <= sc.clientWidth + 4) return;
    var on = [].slice.call(svg.querySelectorAll('.fn.tb-n')); if (!on.length) return;
    var a = Infinity, b = -Infinity, s0 = sc.getBoundingClientRect();
    on.forEach(function (g) { var r = g.getBoundingClientRect(); a = Math.min(a, r.left); b = Math.max(b, r.right); });
    var mid = (a + b) / 2 - s0.left + sc.scrollLeft, to = Math.max(0, Math.min(sc.scrollWidth - sc.clientWidth, mid - sc.clientWidth / 2));
    if (Math.abs(to - sc.scrollLeft) < 24) return;
    if (sc.scrollTo) sc.scrollTo({ left: to, behavior: rm() ? 'auto' : 'smooth' }); else sc.scrollLeft = to;
  }
  S.lit = function () { return edges().filter(function (p) { return p.dataset.tb; }).map(function (p) { return +p.dataset.e; }); };
  function unlight() { light({}); root.classList.remove('tb-focus'); [].forEach.call(root.querySelectorAll('#isx-rmap .tb-fl'), function (f) { f.remove(); }); [].forEach.call(root.querySelectorAll('#isx-rmap .tb-n, #isx-rmap .tb-new'), function (g) { g.classList.remove('tb-n', 'tb-new'); }); }
  /* what the map shows at an answer: every link up to this one; the newest arrives */
  function ansSpec(c, upto) {
    var ch = chainOf(c) || [], e = [], n = [], fl = {}, fresh = [];
    ch.forEach(function (L, i) { if (i > upto) return; (L.e || []).forEach(function (x) { e.push(x); if (i === upto) fresh.push(x); }); (L.n || []).forEach(function (x) { n.push(x); }); if (L.fl) Object.keys(L.fl).forEach(function (x) { fl[x] = L.fl[x]; }); });
    return { e: e, n: n, fl: fl, fresh: fresh };
  }

  /* ---------- the secure line ---------- */
  function mount() {
    if (line && line.isConnected) { place(); return; }
    line = document.createElement('section'); line.className = 'tbl'; line.id = 'isx-tbl'; line.setAttribute('aria-label', 'T. Bill, on a secure line'); line.tabIndex = -1;
    line.innerHTML = vig(0)
      + '<div class="tb-main"><div class="tb-hd tb-m"><span><span class="tb-lamp"></span><b>' + esc(D.who.name) + '</b></span><span class="tb-x tb-mt"></span><span class="tb-pr" hidden></span><button type="button" class="tb-src" hidden>Source</button></div>'
      + '<p class="tb-say" aria-hidden="true"></p><p class="tb-sr" aria-live="polite"></p><p class="tb-note" hidden></p></div>'
      + '<div class="tb-pick"></div>'
      + '<div class="tb-nav"><button type="button" class="tb-b" data-tb="back" aria-label="Back">←</button><span class="tb-dots" aria-hidden="true"></span><button type="button" class="tb-b tb-go tb-nx" data-tb="go"></button><button type="button" class="tb-b" data-tb="alone">Skip</button></div>';
    parts = { say: line.querySelector('.tb-say'), sr: line.querySelector('.tb-sr'), mt: line.querySelector('.tb-mt'), pr: line.querySelector('.tb-pr'), src: line.querySelector('.tb-src'), note: line.querySelector('.tb-note'), pick: line.querySelector('.tb-pick'), nx: line.querySelector('.tb-nav .tb-nx'), bk: line.querySelector('.tb-nav [data-tb="back"]'), dots: line.querySelector('.tb-nav .tb-dots') };
    parts.say.addEventListener('click', function () { if (S.on && !tick) go(); });
    place(); requestAnimationFrame(function () { requestAnimationFrame(function () { if (line) line.classList.add('is-in'); }); });
  }
  function place() { var host = PH() ? root : ($('frame') || root); if (line.parentNode !== host) host.appendChild(line); }
  /* the line is laid out whole and each letter is given its moment; the browser's own animation shows them, so a busy page cannot
     hold a letter back. 40 letters a second, a breath at a comma, a longer one at a full stop. */
  function type(text, o) {
    o = o || {}; clearTimeout(typeT);
    var h = '', t = 0, still = rm() || o.whole, words = String(text).split(' ');
    words.forEach(function (w, wi) {
      h += '<span class="tb-w">';
      for (var i = 0; i < w.length; i++) { var ch = w.charAt(i); h += '<i style="--d:' + Math.round(t) + 'ms">' + esc(ch) + '</i>'; t += 25; if (ch === ',') t += 150; else if (/[.:;?!]/.test(ch) && i === w.length - 1) t += 320; }
      h += '</span>' + (wi < words.length - 1 ? ' ' : '');
    });
    line.classList.toggle('is-rec', !!o.rec);
    parts.say.innerHTML = (o.pre || '') + h + (o.post || '') + '<span class="tb-adv" aria-hidden="true"></span>';
    parts.sr.textContent = (o.srPre || '') + text;
    line.classList.toggle('is-whole', !!still); S.typing = !still;
    if (!still) typeT = setTimeout(whole, t + 120);
  }
  function whole() { clearTimeout(typeT); S.typing = false; if (line) line.classList.add('is-whole'); }

  /* the line's Source button: a record's source, or a page's or an answer's own (src in the lines; EN-2b) */
  function source(t) { parts.src.hidden = false; parts.src.setAttribute('data-tip', '<b>Source</b><p>' + esc(esc(t)) + '</p>'); parts.src.setAttribute('aria-label', 'Source: ' + t); }

  /* ---------- a page ---------- */
  function show(k, how) {
    var pg = S.seq[k]; if (!pg) return end('done');
    S.k = k; if (pg.c != null && pg.c > S.reach) S.reach = pg.c;
    save(); mount();
    var C = pg.c != null ? D.calls[pg.c] : null, p = pg.p, n;
    parts.pick.innerHTML = ''; parts.note.hidden = true; parts.pr.hidden = true; parts.src.hidden = true; line.classList.remove('is-more');
    parts.mt.textContent = C ? 'Decision ' + (pg.c + 1) + ' of ' + D.calls.length + ' · ' + C.tab + ' · ' + C.when : D.meta;
    if (pg.t === 'ticket') { ticket(pg.c); bar(); emit('page', pg); return; }
    if (tick) shut(true);
    if (pg.t === 'say') {
      face(line, p.f);
      light(p.all ? { all: true, sweep: pg.part === 'enter' && how !== 'back' } : { e: p.e || [], n: p.n || [], fresh: how === 'back' ? [] : p.e || [] });
      type(p.s, { whole: how === 'back' });
      if (p.note) parts.mt.textContent = p.note;
      if (pg.choose) parts.pick.innerHTML = '<button type="button" class="tb-b tb-go" data-tb="go">Brief me<kbd>↵</kbd></button><button type="button" class="tb-b" data-tb="alone">Look round alone</button>';
      else if (p.aside) parts.pick.innerHTML = '<button type="button" class="tb-aside" data-tb="loop">' + esc(p.aside) + '</button>';
      else if (pg.open) parts.pick.innerHTML = '<button type="button" class="tb-b tb-go" data-tb="go">Open the decision<kbd>↵</kbd></button>';
      else if (pg.part === 'printer') { S.printer = true; parts.pr.textContent = D.printer.k; parts.pr.hidden = false; parts.pick.innerHTML = '<button type="button" class="tb-b" data-mpo>' + esc(D.printer.go) + '</button>'; }
      else if (pg.end) { parts.pick.innerHTML = '<button type="button" class="tb-b tb-go" data-tb="thesis">Read the preliminary thesis</button><button type="button" class="tb-b" data-tb="go">Look round</button>'; }
      if (p.thesis) { S.thesis = true; }
      if (p.src) source(p.src);
      if (!pg.choose && !pg.open && !pg.end) line.classList.add('is-more');
    } else if (pg.t === 'ans') {
      var L = chainOf(pg.c)[pg.i]; n = chainOf(pg.c).length;
      face(line, L.f != null ? L.f : 2);
      var sp = ansSpec(pg.c, pg.i); if (how === 'back') sp.fresh = []; light(sp);
      parts.mt.textContent = 'Decision ' + (pg.c + 1) + ' · the map answers · ' + (pg.i + 1) + ' of ' + n;
      type(L.s, { whole: how === 'back' }); line.classList.add('is-more'); if (L.src) source(L.src);
    } else if (pg.t === 'rec') {
      face(line, 0); n = chainOf(pg.c).length; var s0 = ansSpec(pg.c, n - 1); s0.fresh = []; light(s0);
      parts.mt.textContent = 'Decision ' + (pg.c + 1) + ' · on the record';
      var same = S.pick[C.k] === C.real;
      type(C.rec, { rec: true, whole: true, pre: '<b>' + (same ? 'So did Washington. ' : 'Washington chose the other. ') + '</b>', srPre: same ? 'So did Washington. ' : 'Washington chose the other. ' });
      source(C.src);
      line.classList.add('is-more');
    }
    root.classList.toggle('tb-th', S.thesis);
    bar(); emit('page', pg);
  }
  function nextK(k, d) { var q = S.seq; k += d; while (q[k] && !valid(q[k])) k += d; return k; }
  function go() {
    if (!S.on || S.signing) return;
    var pg = S.seq[S.k];
    if (pg.t === 'ticket') return;                       /* a ticket moves on only by a signature */
    if (S.typing) { whole(); return; }
    var k = nextK(S.k, 1); if (!S.seq[k]) return end('done');
    show(k, 'next');
  }
  function back() {
    if (!S.on || S.signing || S.k <= 0) return;
    var k = nextK(S.k, -1); if (k < 0) return;
    if (S.seq[k].t === 'ticket') delete S.pick[D.calls[S.seq[k].c].k];   /* back to the ticket: unsigned again */
    show(k, 'back');
  }
  S.go = go; S.back = back;

  /* ---------- the decision ticket ---------- */
  function ticket(c) {
    var C = D.calls[c], T = C.ticket, PRE = 'isx-tbk';
    if (tick) tick.remove();
    lastFocus = document.activeElement;
    var opt = function (O, key, L) {
      return '<div class="tb-opt" data-o="' + key + '" data-figs="' + O.fig.join(',') + '"><span class="tb-l" aria-hidden="true">' + L + '</span><h3 id="' + PRE + '-o' + key + '">' + esc(O.t) + '</h3><p>' + tips(O.p) + '</p>'
        + '<div class="tb-who tb-m">' + esc(O.wl) + ' · <b>' + esc(O.w) + '</b></div><ul aria-label="What it sets in motion">' + O.m.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
        + '<div class="tb-sign"><span class="tb-m">Sign here</span><i></i><button type="button" class="tb-b" data-sign="' + key + '">Sign: ' + esc(O.t.toLowerCase()) + '</button></div></div>';
    };
    tick = document.createElement('div'); tick.className = 'tbk'; tick.id = PRE; tick.setAttribute('role', 'dialog'); tick.setAttribute('aria-modal', 'true'); tick.setAttribute('aria-labelledby', PRE + '-h'); tick.dataset.c = c; tick.tabIndex = -1; tick.dataset.t0 = Date.now();
    tick.innerHTML = '<div class="tb-tk"><div class="tb-bar"><span class="tb-m"><span class="tb-lamp"></span><b>Decision ' + (c + 1) + '/' + D.calls.length + '</b></span><span class="tb-m">' + esc(C.tab) + '</span><span class="tb-m tb-x">' + esc(C.desk) + ' · ' + esc(C.when) + '</span><span class="tb-m tb-r tb-x">' + esc(D.eyes) + '</span></div><div class="tb-body">'
      + '<div class="tb-head">' + vig(1) + '<div><span class="tb-m"><b>' + esc(D.who.name) + '</b> · on the line</span><q aria-live="polite">“' + esc(T.say) + '”</q><h2 id="' + PRE + '-h">' + esc(T.h) + '</h2></div></div>'
      + '<p class="tb-lede">' + tips(T.lede) + '</p>'
      + '<div class="tb-figs">' + T.figs.map(function (f, i) { return '<div class="tb-fig" data-f="' + i + '" tabindex="0"' + tip('Source', f[2]) + '><b>' + esc(f[0]) + '</b><span>' + tips(f[1]) + '</span></div>'; }).join('') + '</div>'
      + '<div class="tb-how">' + esc(D.how) + '</div><div class="tb-opts">' + opt(T.a, 'a', 'A') + opt(T.b, 'b', 'B') + '</div>'
      + '<div class="tb-foot"><span>' + esc(D.foot) + '</span><div class="tb-sp"><button type="button" class="tb-b" data-remind="tab">Set a reminder</button><a class="tb-b" href="https://www.buymeacoffee.com/ruttenelias" target="_blank" rel="noopener" aria-label="Support this free map on Buy Me a Coffee">☕</a><button type="button" class="tb-b" data-tb="back">Back to the map</button></div></div></div></div>';
    root.appendChild(tick);
    var figs = tick.querySelector('.tb-figs');
    var hot = function (o) { var on = o ? o.dataset.figs.split(',') : null; figs.classList.toggle('is-hot', !!on); [].forEach.call(figs.children, function (f) { f.classList.toggle('is-hl', !!on && on.indexOf(f.dataset.f) >= 0); }); };
    [].forEach.call(tick.querySelectorAll('.tb-opt'), function (o) {
      o.addEventListener('pointerenter', function () { if (!S.signing) hot(o); }); o.addEventListener('pointerleave', function () { if (!S.signing) hot(null); });
      o.addEventListener('focusin', function () { if (!S.signing) hot(o); }); o.addEventListener('focusout', function () { if (!S.signing) hot(null); });
    });
    tick.addEventListener('click', function (e) { var b = e.target.closest('[data-sign]'); if (b) sign(b.dataset.sign); });
    tick.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (X.remind && X.remind.on) return; e.preventDefault(); e.stopPropagation(); back(); return; }
      if (e.key === ' ' && !(e.target.closest && e.target.closest('button, a'))) { e.preventDefault(); return; }
      if (e.key !== 'Tab') return;
      var fs = [].slice.call(tick.querySelectorAll('button, a[href], [tabindex="0"]')).filter(function (x) { return x.getClientRects().length && !x.disabled; }); if (!fs.length) return;
      var a = fs[0], z = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    root.classList.add('tb-tk'); document.documentElement.classList.add('isx-enlock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (tick) { tick.classList.add('is-in'); tick.focus({ preventScroll: true }); } }); });
  }
  function shut(now) {
    var t = tick; tick = null; root.classList.remove('tb-tk'); document.documentElement.classList.remove('isx-enlock'); if (!t) return;
    if (now || rm()) { t.remove(); return; }
    t.classList.add('is-out'); setTimeout(function () { t.remove(); }, 620);
  }
  /* you sign; the stamp lands on the ticket; he says one thing; the ticket slides away; the map answers */
  function sign(key) {
    if (S.signing || !tick || Date.now() - tick.dataset.t0 < 600) return;   /* not within the first moments: a press meant for the line must not sign */
    var c = +tick.dataset.c, C = D.calls[c], O = C.ticket[key], el = tick.querySelector('.tb-opt[data-o="' + key + '"]'), other = tick.querySelector('.tb-opt:not([data-o="' + key + '"])');
    S.signing = true; S.pick[C.k] = key; save();
    /* a call made unlocks its step of the page's own secret money printer (its key, isx-printer), whichever way it is signed; no message: he says it himself at the end */
    try { var got = JSON.parse(U.stGet('isx-printer') || '[]'); if (!Array.isArray(got)) got = []; if (got.indexOf(C.k) < 0) { got.push(C.k); U.stSet('isx-printer', JSON.stringify(got)); } } catch (e) { /* ignore */ }
    el.classList.add('is-on'); other.classList.add('is-off');
    [].forEach.call(tick.querySelectorAll('[data-sign]'), function (b) { b.disabled = true; });
    el.querySelector('.tb-sign .tb-m').textContent = 'Signed';
    var st = document.createElement('span'); st.className = 'tb-stamp'; st.textContent = 'Executed · ' + C.when; el.appendChild(st);
    var q = tick.querySelector('.tb-head q'); q.textContent = '“' + O.sig + '”'; face(tick, key === C.real ? 3 : 0);
    tick.querySelector('.tb-figs').classList.remove('is-hot');
    emit('sign', S.seq[S.k]);
    var hold = rm() ? 1500 : 1900;
    setTimeout(function () { if (!tick || +tick.dataset.c !== c) { S.signing = false; return; } shut(false); S.signing = false; show(nextK(S.k, 1), 'next'); if (line) line.focus({ preventScroll: true }); }, hold);
  }

  /* ---------- the bar: the page's one bar, with this route's model ---------- */
  function nextLabel(pg) {
    var c = pg.c, n;
    if (pg.t === 'ticket') return { kind: 'hold', kicker: 'Decision ' + (c + 1), title: 'Sign one' };
    if (pg.choose) return { kicker: 'T. Bill', title: 'Brief me' };
    if (pg.open) return { kicker: 'Next', title: 'Open decision ' + (c + 1) };
    if (pg.t === 'ans') { n = chainOf(c).length; return pg.i < n - 1 ? { kicker: 'The map answers', title: (pg.i + 2) + ' of ' + n } : { kicker: 'Next', title: 'What Washington did' }; }
    if (pg.t === 'rec') return c < D.calls.length - 1 ? { kicker: 'Next', title: 'Decision ' + (c + 2) } : { kicker: 'Next', title: 'What it adds up to' };
    if (pg.end) return { kicker: 'The room is yours', title: 'Look round' };
    return { kicker: 'Next', title: 'Go on' };
  }
  function bar() {
    var pg = S.seq[S.k], nx = nextLabel(pg);
    if (parts.nx) { parts.nx.textContent = nx.title; parts.nx.disabled = nx.kind === 'hold'; parts.bk.disabled = S.k <= 0;
      parts.dots.innerHTML = D.calls.map(function (C, i) { return '<i class="' + (S.pick[C.k] && (pg.c == null || i < pg.c || pg.t === 'rec') ? 'is-done' : pg.c === i ? 'is-now' : '') + '"></i>'; }).join(''); }
    var host = $('s2bar'); if (!host || !X.route || PH()) return;
    var marks = D.calls.map(function (C, i) {
      var done = !!S.pick[C.k] && (pg.c == null || pg.c > i || pg.t === 'rec'), here = pg.c === i;
      return { kind: 'fork', state: (here ? 'cur ' : '') + (done ? 'done' : ''), colour: '#ffd27a', title: 'Decision ' + (i + 1) + ' · ' + C.tab, sub: C.when + (S.pick[C.k] ? ' · signed: ' + C.ticket[S.pick[C.k]].t.toLowerCase() : ''), target: 'c' + i };
    });
    X.route.render(host, { id: 'tb', label: 'T. Bill’s briefing: four decisions', stage: $('cock') || undefined,
      back: { enabled: S.k > 0, label: 'Back' }, next: nx,
      segs: [{ label: pg.c != null ? 'Decision ' + (pg.c + 1) + ' of ' + D.calls.length : D.calls.length + ' decisions', colour: '#ffd27a', current: true, marks: marks, grow: 9 }],
      controls: (S.printer ? '<button type="button" class="tb-prn" data-mpo' + tip('Secret money printer', 'Why the four steps together print money, though no one calls it that.') + '>Printer</button>' : '')
        + '<button type="button" class="tb-alone" data-tb="alone">Look round alone</button>' });
  }

  /* ---------- in and out ---------- */
  function save() { U.stSet(PKEY, JSON.stringify({ k: S.k, pick: S.pick, reach: S.reach, printer: S.printer, thesis: S.thesis })); }
  function load() { try { var o = JSON.parse(U.stGet(PKEY) || 'null'); if (o) { S.pick = o.pick || {}; S.reach = o.reach || 0; S.printer = !!o.printer; S.thesis = !!o.thesis; return o.k | 0; } } catch (e) { /* ignore */ } return 0; }
  S.start = function (k, force) {
    if (S.on) { if (k != null) show(k, 'jump'); return true; }
    if (X.view !== 'fin' || (!force && off())) return false;
    if (X.setFin && X.finMode !== 'plumb') X.setFin('plumb');
    if (X.chain && X.chain.on && X.simChainOff) X.simChainOff();
    if (X.simFree) X.simFree();
    var at = load(); if (k == null) k = at; if (k === 0) { S.pick = {}; S.reach = 0; S.printer = false; S.thesis = false; }
    /* a place that is no longer valid (an answer without its signature) falls back to that decision's first page */
    if (!S.seq[k] || !valid(S.seq[k]) || S.seq[k].t === 'ans' || S.seq[k].t === 'rec') k = S.seq[k] && S.seq[k].c != null ? firstOf(S.seq[k].c) : 0;
    U.stSet(KEY, '1'); S.on = true; root.classList.add('tb-on'); if (chipEl) chipEl.hidden = true;
    mount(); show(k, 'start'); watchBar();
    if (line) line.focus({ preventScroll: true });
    emit('start', S.seq[k]); return true;
  };
  S.end = function (how) {
    if (!S.on) return; S.on = false; S.signing = false; clearTimeout(typeT);
    if (how === 'done') { U.stSet(PKEY, null); } else save();
    shut(true); unlight(); root.classList.remove('tb-on', 'tb-focus', 'tb-tk'); root.classList.toggle('tb-th', false);
    if (line) { line.remove(); line = null; parts = {}; }
    if (barObs) { barObs.disconnect(); barObs = null; }
    if (X.view === 'fin' && X.simFree && how !== 'away') X.simFree();   /* the page draws its own bar and trays again */
    chip(); emit('end', { t: how });
    if (how !== 'away' && chipEl && !chipEl.hidden) chipEl.focus({ preventScroll: true });
  };
  function end(how) { S.end(how); }
  /* the page may draw its bar again (a resize, a redraw): the route's model comes back */
  function watchBar() {
    var host = $('s2bar'); if (!host || !window.MutationObserver) return;
    if (barObs) barObs.disconnect();
    barObs = new MutationObserver(function () { if (!S.on || PH()) return; var b = host.querySelector('.rt'); if (b && b.dataset.id !== 'tb') bar(); });
    barObs.observe(host, { attributes: true, subtree: true, attributeFilter: ['data-id'] });
  }

  /* the chip: T. Bill folded away, in the row of the tab's own chips */
  function chip() {
    if (X.view !== 'fin') { if (chipEl) chipEl.hidden = true; return; }
    if (!chipEl || !chipEl.isConnected) {
      var sib = $('tv-b0') || $('ways-b') || $('simtour-b'); if (!sib || !sib.parentNode) return;
      chipEl = document.createElement('button'); chipEl.type = 'button'; chipEl.id = 'isx-tb-chip'; chipEl.className = (sib.className || '').replace(/\b(tv-b0|cb-waysb)\b/g, '').trim() + ' tb-chip';
      chipEl.innerHTML = '<span aria-hidden="true" class="tb-ci"></span>T. Bill · the briefing';
      chipEl.addEventListener('click', function () { S.start(null, true); });
      sib.parentNode.insertBefore(chipEl, sib.parentNode.firstChild);
    }
    chipEl.hidden = S.on || off();
    var at = 0; try { at = (JSON.parse(U.stGet(PKEY) || 'null') || {}).k | 0; } catch (e) { /* ignore */ }
    chipEl.setAttribute('aria-label', at > 0 ? 'T. Bill · the briefing: back to where you left it' : 'T. Bill · the briefing: from the start');
  }

  /* ---------- presses ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tb]'); if (!b || !S.on) return;
    var a = b.dataset.tb;
    if (a === 'go') go(); else if (a === 'back') back(); else if (a === 'alone') end('skip');
    else if (a === 'loop') { end('skip'); if (X.simWay) X.simWay('guide'); }
    else if (a === 'thesis') { var d = $('dk-es'); end('done'); if (d) d.click(); }
  });
  if (X.route && X.route.on) X.route.on(function (ev) {
    if (!S.on || !ev || ev.id !== 'tb') return;
    if (ev.nav === 'next') go(); else if (ev.nav === 'back') back();
    else if (ev.target && /^c\d$/.test(ev.target)) { var c = +ev.target.slice(1); if (c <= S.reach) show(firstOf(c), 'jump'); }
  });
  document.addEventListener('keydown', function (e) {
    if (!S.on || tick || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (e.key === 'Escape') { if (t && t.closest && t.closest('[role="dialog"], [role="menu"], .hlp')) return; e.preventDefault(); end('skip'); return; }
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (t && t.closest && t.closest('button, a, input, textarea, select, dfn, [role="dialog"], [role="menu"], [contenteditable="true"]')) return;
    e.preventDefault(); go();
  });
  window.addEventListener('resize', function () { if (!S.on) return; place(); bar(); light(cur); });

  /* ---------- when: the first time the tab is entered at its door; never over an opening or the map's own introduction ---------- */
  var pend = 0;
  function consider() {
    clearTimeout(pend);
    pend = setTimeout(function () {
      if (X.view !== 'fin') { if (S.on) end('away'); if (chipEl) chipEl.hidden = true; return; }
      chip();
      if (S.on || off() || seen()) return;
      if (root.classList.contains('op-on') || X.intro) return;
      if (X.finMode !== 'plumb' || !X.simFresh || (X.chain && X.chain.on)) return;
      S.start(0);
    }, 160);
  }
  X.on('view', consider); X.on('opening', consider);
  if (X.booted) consider(); else window.addEventListener('load', consider);
})();
