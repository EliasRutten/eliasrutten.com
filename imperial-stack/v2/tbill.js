/* The Imperial Stack v2 · tbill.js (round EN-2, 13 Dec 2026; handoff claude/handoffs/en-2-machinery-12-dec.md)
   THE MACHINERY, TOLD BY T. BILL. It replaces the tab's entry screen (v2/enter.js, 'fin'). After him the tab has two modes, the
   dispatches and the levers, with “T. Bill · Briefing” beside them in the bar; nothing here or there leads into the old step-by-step guide (20 Dec 2026).
   The tab's logic: the reader is the President; T. Bill, the Treasury's man, sits at his desk at the foot of the map; four times a
   decision ticket fills the screen; the reader signs, the stamp lands, the ticket slides away and the map answers, one link of the
   chain a press, each with one line from him. One track. His lines are data (v2/lines.js, 'sim'); nothing here holds copy.
   The map is the page's own: this file never draws it. It asks the page for the full map at rest (ISX.simFree) and lights the page's
   own lines by giving a line back the colour it was drawn with (its stroke attribute), so a lit line looks exactly as the page lights it.
   The bar is the page's one bar (v2/route.js), handed a model of its own (id 'tb'): Back · Next, which names where the press goes ·
   the four decisions as the route's own diamonds · “Look round alone” · the dock. On a phone the line is a sheet with its own two buttons.
   A press never skips: the first press makes the line whole, the second moves on. Space, Enter and → go on; ← goes back.
   His first press on asks how he shall brief the reader (ways(), 28 Dec 2026): the thesis explained, the complete guide, or no T. Bill; the lines' `ways`.
   Leaving is asked first (S.ask, 20 Dec 2026): “Look round alone”, “Skip” and Escape put one question in his panel; staying is the default and changes
   nothing, only “Leave briefing” ends him. Escape on a remark about a box (S.aside) goes back to the beat; on a ticket, back to the map.
   Under reduced motion every line stands whole at once and nothing slides.
   Treasury Desk round (19 Dec 2026): his line lies in the console (#isx-s2low), on top of the bar, as one panel (v2/desk.css). There is one way on, the
   bar's. A phrase that names something on the map is underlined: pointed at or pressed, its lines and boxes light (the lines' “cue”). A press on a box
   makes him say what it is (the desk's “node” lines, v2/lines.js), and the next press goes on where he was.
   Storage: isx-enter-fin ('1' once met: the key the entry screen used, so nobody who has met the tab is made to sit through it);
   isx-tb (where the reader is and what they signed, so “T. Bill · Briefing” brings them back to their place).
   The check scripts' switches isx-tips-sim, isx-enter and isx-intro ('off') keep it away, as they kept the entry screen away.
   Seam: ISX.tbill { on, k, seq, pick, asking, choosing, way(id), start(k, force), ask(), stay(), end(how), go(), back(), pageOf(k), lit() }. Bus event: tbill { act, k, t, c }. */
(function () {
  'use strict';
  var X = window.ISX; if (!X || !X.LINES || !X.LINES.sim || !X.util) return;
  var D = X.LINES.sim, U = X.util, root = X.root, $ = X.$, esc = U.esc;
  var KEY = 'isx-enter-fin', PKEY = 'isx-tb';
  var S = X.tbill = { on: false, k: 0, pick: {}, reach: 0, printer: false, thesis: false, typing: false, signing: false, choosing: false, asking: false, seq: [] };
  var line = null, parts = {}, tick = null, typeT = 0, lastFocus = null, askFrom = null, barObs = null;
  var PH = function () { return window.innerWidth < 761; };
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
    D.enter.forEach(function (p, j) { q.push({ t: 'say', part: 'enter', p: p, choose: j === 0 }); });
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
    if (on) { p.style.stroke = p.getAttribute('stroke') || ''; var m = p.getAttribute('marker-end'); if (m) p.style.setProperty('marker-end', m, 'important'); p.style.opacity = '1'; p.style.strokeWidth = p.classList.contains('thick') ? '3' : p.classList.contains('thin') ? '1.8' : '2.3'; p.dataset.tb = '1'; }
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
    var glow = X.flow && X.flow.on(), conn = [];   /* MD-2: a new line connects in light (v2/flow.js); without it, it is drawn along its length as before */
    E.forEach(function (p, j) {
      var i = +p.dataset.e, on = spec.all || !!want[i];
      p.style.transitionDelay = on && order && !glow ? (order[j] * 16) + 'ms' : '';
      if (on && !p.dataset.tb && (fresh[i] || order)) { if (glow) conn.push(i); else if (fresh[i]) draw(p); }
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
    [].forEach.call(root.querySelectorAll('#isx-rmap .gt'), function (g) { g.classList.toggle('tb-n', !!nodes[g.dataset.n]); });   /* MD-1: his figure comes forward with the actor it belongs to */
    cur = spec; follow();
    if (X.flow) { X.flow.sync(); if (conn.length) X.flow.connect(conn, { sweep: !!order, quick: !!cueKeep }); }
    if (X.phCam) X.phCam();   /* phones: the camera frames what he lights, and the strip on his sheet names it */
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

  /* ---------- his line, in the console ---------- */
  function mount() {
    if (line && line.isConnected) { place(); return; }
    line = document.createElement('section'); line.className = 'tbl'; line.id = 'isx-tbl'; line.setAttribute('aria-label', 'T. Bill, at the Treasury desk'); line.tabIndex = -1;
    line.innerHTML = vig(0)
      + '<div class="tb-main"><div class="tb-hd tb-m"><span><span class="tb-lamp"></span><b>' + esc(D.who.name) + '</b></span><span class="tb-x tb-mt"></span><span class="tb-pr" hidden></span><button type="button" class="tb-src" hidden>Source</button><span class="tb-as"></span></div>'
      + '<p class="tb-say"></p><p class="tb-sr" aria-live="polite"></p><p class="tb-note" hidden></p></div>'
      + '<div class="tb-pick"></div>'
      + '<div class="tb-nav"><button type="button" class="tb-b" data-tb="back" aria-label="Back">←</button><span class="tb-dots" aria-hidden="true"></span><button type="button" class="tb-b tb-go tb-nx" data-tb="go"></button><button type="button" class="tb-b" data-tb="alone">Skip</button></div>';
    parts = { say: line.querySelector('.tb-say'), sr: line.querySelector('.tb-sr'), mt: line.querySelector('.tb-mt'), pr: line.querySelector('.tb-pr'), src: line.querySelector('.tb-src'), note: line.querySelector('.tb-note'), pick: line.querySelector('.tb-pick'), as: line.querySelector('.tb-as'), nx: line.querySelector('.tb-nav .tb-nx'), bk: line.querySelector('.tb-nav [data-tb="back"]'), dots: line.querySelector('.tb-nav .tb-dots') };
    parts.say.addEventListener('click', function (e) { if (S.on && !tick && !e.target.closest('.tb-cue')) go(); });
    wireCues(parts.say);
    place(); requestAnimationFrame(function () { requestAnimationFrame(function () { if (line) line.classList.add('is-in'); }); });
  }
  function place() { var host = PH() ? root : X.spot && X.spot.on() ? X.spot.host() : ($('s2low') || $('frame') || root), bar = $('s2bar');   /* MD-1: on a laptop his line lies on the board (v2/spot.js) */ if (line.parentNode !== host) { if (!PH() && bar && bar.parentNode === host) host.insertBefore(line, bar); else host.appendChild(line); } }
  /* the line is laid out whole and each letter is given its moment; the browser's own animation shows them, so a busy page cannot
     hold a letter back. 40 letters a second, a breath at a comma, a longer one at a full stop. */
  /* MD-1: on the board his panel has one size. A text that does not stand whole in it at 14 px turns at a full stop, as in the story: the next press gives
     the rest. S.sub: { list, i, o } while a page has more than one part. */
  function parts2(text, o) {
    if (!X.spot || !line || !X.spot.on() || !line.closest('.spot')) return [text];
    line.classList.toggle('is-rec', !!o.rec);
    var keep = parts.say.innerHTML, fits = function (t, first) { parts.say.innerHTML = (first && o.pre || '') + esc(t); return X.spot.room(line); }, out = [], acc = '';
    /* a sentence too long for the panel by itself turns at its colon or semicolon, then at a comma */
    var cut = function (t, re) { var L = t.split(re), n = re === C1 ? C2 : re === C2 ? null : C1, r = []; L.forEach(function (x) { if (n && !fits(x)) r = r.concat(cut(x, n)); else r.push(x); }); return r; }, C1 = /(?<=[:;]) /, C2 = /(?<=,) /;
    if (!fits(text, true)) { cut(String(text), /(?<=[.?!:”]) (?=[A-Z“])/).forEach(function (s) { var t = acc ? acc + ' ' + s : s; if (!acc || fits(t, !out.length)) acc = t; else { out.push(acc); acc = s; } }); if (acc) out.push(acc); }
    parts.say.innerHTML = keep; return out.length ? out : [text];
  }
  function type(text, o) { o = o || {}; var L = parts2(text, o), i = o.whole && !o.rec && !o.fresh ? L.length - 1 : 0; S.sub = L.length > 1 ? { list: L, i: i, o: o } : null; say1(L[i], i ? Object.assign({}, o, { pre: '', srPre: '' }) : o); }
  /* back from a word about a box: the part of the page he had reached, not its last (MD-2) */
  var held = 0; function again() { var i = held; show(S.k, 'back'); if (S.sub && i !== S.sub.i && S.sub.list[i]) sub(i - S.sub.i, true); }
  function sub(d, whole) { var q = S.sub; if (!q || !q.list[q.i + d]) return false; q.i += d; var o = Object.assign({}, q.o, { whole: whole || q.o.rec }); if (q.i) { o.pre = ''; o.srPre = ''; } say1(q.list[q.i], o); bar(); return true; }
  function say1(text, o) {
    clearTimeout(typeT); clearTimeout(srT); uncue();
    var h = '', t = 0, still = rm() || o.whole, words = String(text).split(' ');
    if (!still) {
      words.forEach(function (w, wi) {
        h += '<span class="tb-w">';
        for (var i = 0; i < w.length; i++) { var ch = w.charAt(i); h += '<i style="--d:' + Math.round(t) + 'ms">' + esc(ch) + '</i>'; t += 25; if (ch === ',') t += 150; else if (/[.:;?!]/.test(ch) && i === w.length - 1) t += 320; }
        h += '</span>' + (wi < words.length - 1 ? ' ' : '');
      });
      parts.say.setAttribute('aria-hidden', 'true');   /* letter by letter for the eye; the whole sentence stands in the live region beside it */
    }
    line.classList.toggle('is-rec', !!o.rec);
    said = { text: text, o: o };
    parts.sr.textContent = (o.srPre || '') + text;
    line.classList.toggle('is-whole', !!still); S.typing = !still;
    if (still) whole(); else { parts.say.innerHTML = (o.pre || '') + h + (o.post || ''); typeT = setTimeout(whole, t + 120); }
    if (X.spot) { X.spot.fit(line); requestAnimationFrame(function () { if (line) X.spot.fit(line); }); }   /* once more when the page has filled in the rest of the panel */
  }
  var said = null, srT = 0;
  function whole() {
    clearTimeout(typeT); S.typing = false; if (!line) return; line.classList.add('is-whole');
    if (said) { parts.say.innerHTML = (said.o.pre || '') + S.cued(said.text, said.o.cue) + (said.o.post || ''); parts.say.removeAttribute('aria-hidden'); srT = setTimeout(function () { if (parts.sr) parts.sr.textContent = ''; }, 1500); }
  }

  /* ---------- the phrases that point: hover, focus or a tap lights their lines and boxes; the page's own picture comes back after ---------- */
  var cueKeep = null, cueT = 0;
  S.cued = function (text, cue) {
    var h = esc(text); (cue || []).forEach(function (c) { var w = esc(c[0]); h = h.replace(w, '<span class="tb-cue" role="button" tabindex="0" data-e="' + (c[1] || []).join(',') + '" data-n="' + (c[2] || []).join(',') + '" aria-label="' + w + ': show it on the map">' + w + '</span>'); }); return h;
  };
  function cueOn(el) {
    var e = (el.dataset.e || '').split(',').filter(Boolean).map(Number), n = (el.dataset.n || '').split(',').filter(Boolean);
    if (!cueKeep) cueKeep = cur; clearTimeout(cueT);
    [].forEach.call(root.querySelectorAll('.tb-cue.on'), function (x) { x.classList.remove('on'); }); el.classList.add('on');
    root.classList.add('tb-cueing'); light({ e: e, n: n, fresh: e });
  }
  function uncue(stay) { clearTimeout(cueT); if (!cueKeep) return; var k = cueKeep; cueKeep = null; root.classList.remove('tb-cueing'); [].forEach.call(root.querySelectorAll('.tb-cue.on'), function (x) { x.classList.remove('on'); }); if (!stay) light({ all: k.all, e: k.e, n: k.n, fl: k.fl }); }
  function wireCues(host) {
    var hit = function (e) { return e.target.closest && e.target.closest('.tb-cue'); };
    host.addEventListener('pointerover', function (e) { var c = hit(e); if (c && e.pointerType !== 'touch') cueOn(c); });
    host.addEventListener('pointerout', function (e) { var c = hit(e); if (c && e.pointerType !== 'touch' && !c.contains(e.relatedTarget)) uncue(); });
    host.addEventListener('focusin', function (e) { var c = hit(e); if (c && c.matches(':focus-visible')) cueOn(c); });
    host.addEventListener('focusout', function (e) { if (hit(e)) uncue(); });
    /* a tap holds the light for a moment; a second tap lets it go */
    function press(c) { if (c.classList.contains('on') && c.dataset.held) { delete c.dataset.held; uncue(); return; } cueOn(c); c.dataset.held = '1'; cueT = setTimeout(function () { delete c.dataset.held; if (!c.matches(':hover, :focus-visible')) uncue(); }, 3600); }
    host.addEventListener('click', function (e) { var c = hit(e); if (!c) return; e.stopPropagation(); press(c); });
    host.addEventListener('keydown', function (e) { var c = hit(e); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); press(c); } });
  }

  /* ---------- a press on a box while he tells: he says what it is, and goes on where he was ---------- */
  S.react = function (n) {
    var L = D.node && D.node[n]; if (!S.on || tick || !L || !line) return false;
    unask();
    var k = cueKeep || cur; uncue(true);                 /* a phrase's light is only borrowed: the beat's own picture is what he goes back to */
    if (!S.aside) held = S.sub ? S.sub.i : 0;
    S.aside = n; face(line, L[0]);
    parts.pick.innerHTML = '<button type="button" class="tb-aside" data-tb="file">Open its card</button>';
    type(S.fill(L[1]), { whole: true, fresh: true }); light({ e: k.all ? [] : k.e, n: (k.n || []).concat([n]), fl: k.fl }); cur = k;
    parts.mt.textContent = 'On ' + X.simName(n); parts.src.hidden = true; parts.pr.hidden = true; parts.as.innerHTML = '';
    line.classList.add('is-aside'); bar(); emit('react', S.seq[S.k]); return true;
  };
  S.fill = function (t) { return String(t).replace(/\{(\w+)\}/g, function (m, id, at) { var v = (X.simVal && X.simVal(id)) || m; return v.charAt(0) === '≈' ? (at ? 'about ' : 'About ') + v.slice(1) : v; }); };
  S.vig = vig; S.face = face; S.wireCues = wireCues;

  /* the line's Source button: a record's source, or a page's or an answer's own (src in the lines; EN-2b) */
  function source(t) { parts.src.hidden = false; parts.src.setAttribute('data-tip', '<b>Source</b><p>' + esc(esc(t)) + '</p>'); parts.src.setAttribute('aria-label', 'Source: ' + t); }

  /* ---------- a page ---------- */
  function show(k, how) {
    var pg = S.seq[k]; if (!pg) return end('done');
    if (X.simSel && $('dx')) $('dx').click();   /* a card opened from the ledger closes as he goes on */
    S.k = k; if (pg.c != null && pg.c > S.reach) S.reach = pg.c;
    save(); mount(); unask();
    var C = pg.c != null ? D.calls[pg.c] : null, p = pg.p, n;
    S.aside = null; line.classList.remove('is-aside'); parts.as.innerHTML = ''; parts.pick.innerHTML = ''; parts.note.hidden = true; parts.pr.hidden = true; parts.src.hidden = true; line.classList.remove('is-more');
    parts.mt.textContent = C ? (X.spot && X.spot.on() ? '' : 'Decision ' + (pg.c + 1) + ' of ' + D.calls.length + ' · ') + C.tab + ' · ' + C.when : D.meta;   /* on the board the bar under him names the decision */
    if (pg.t === 'ticket') { ticket(pg.c); bar(); emit('page', pg); return; }
    if (tick) shut(true);
    if (pg.t === 'say') {
      face(line, p.f);
      light(pg.choose && how === 'start' ? {} : p.all ? { all: true, sweep: pg.part === 'enter' && how !== 'back' } : { e: p.e || [], n: p.n || [], fresh: how === 'back' ? [] : p.e || [] });
      if (p.note) parts.mt.textContent = p.note;
      /* one way on, the bar's: no second “Brief me” or “Open the decision” beside his words */
      if (pg.part === 'printer') { S.printer = true; parts.pr.textContent = D.printer.k; parts.pr.hidden = false; parts.pick.innerHTML = '<button type="button" class="tb-b" data-mpo>' + esc(D.printer.go) + '</button>'; }
      else if (pg.end) { parts.pick.innerHTML = '<button type="button" class="tb-b tb-go" data-tb="thesis">Read the preliminary thesis</button><button type="button" class="rd-sub" data-rd-sub="machinery" aria-haspopup="dialog" aria-expanded="false">Subscribe</button>'; }
      type(p.s, { whole: how === 'back' || (pg.choose && how === 'start'), cue: p.cue });   /* after the buttons: his words take the room they leave */
      if (p.thesis) { S.thesis = true; }
      if (p.src) source(p.src);
      if (!pg.choose && !pg.open && !pg.end) line.classList.add('is-more');
    } else if (pg.t === 'ans') {
      var L = chainOf(pg.c)[pg.i]; n = chainOf(pg.c).length;
      face(line, L.f != null ? L.f : 2);
      var sp = ansSpec(pg.c, pg.i); if (how === 'back') sp.fresh = []; light(sp);
      parts.mt.textContent = 'Decision ' + (pg.c + 1) + ' · the map answers · ' + (pg.i + 1) + ' of ' + n;
      type(L.s, { whole: how === 'back', cue: L.cue }); line.classList.add('is-more'); if (L.src) source(L.src);
    } else if (pg.t === 'rec') {
      face(line, 0); n = chainOf(pg.c).length; var s0 = ansSpec(pg.c, n - 1); s0.fresh = []; light(s0);
      parts.mt.textContent = 'Decision ' + (pg.c + 1) + ' · on the record';
      var same = S.pick[C.k] === C.real;
      type(C.rec, { rec: true, whole: true, pre: '<b>' + (same ? 'So did Washington. ' : 'Washington chose the other. ') + '</b>', srPre: same ? 'So did Washington. ' : 'Washington chose the other. ' });
      source(C.src);
      line.classList.add('is-more');
    }
    root.classList.toggle('tb-th', S.thesis);
    if (window.RD) window.RD.hideCard();   /* the asks (form, coffee, reminder, newest piece) wait behind “Subscribe” on his last page */
    bar(); emit('page', pg);
    /* 31 Dec 2026 (Elias: the first seconds are “a strange view”): every line of the machine shot up at once round one small line of his. He now introduces himself
       and asks on one screen, the machine at rest behind it; “Back to the map” shows him on the board, and the lines come up then. */
    if (pg.choose && how === 'start') ways(true);
  }
  function nextK(k, d) { var q = S.seq; k += d; while (q[k] && !valid(q[k])) k += d; return k; }
  function go() {
    if (!S.on || S.signing || S.asking || S.choosing) return;         /* the question is answered on its own two buttons */
    var pg = S.seq[S.k];
    if (pg.t === 'ticket') return;                       /* a ticket moves on only by a signature */
    if (S.aside) { again(); return; }
    if (S.typing) { whole(); return; }
    if (sub(1)) return;
    if (pg.choose) { ways(); return; }                    /* he has named himself: how shall he brief you? */
    var k = nextK(S.k, 1); if (!S.seq[k]) return end('done');
    show(k, 'next');
  }
  function back() {
    if (!S.on || S.signing || S.asking) return;
    if (S.choosing) { var first = tick && tick.classList.contains('is-first'); shut(false); bar(); if (first) light({ all: true, sweep: true }); if (line) line.focus({ preventScroll: true }); return; }
    if (S.aside) { again(); return; }
    if (sub(-1, true)) return;
    if (S.k <= 0) return;
    var k = nextK(S.k, -1); if (k < 0) return;
    if (S.seq[k].t === 'ticket') delete S.pick[D.calls[S.seq[k].c].k];   /* back to the ticket: unsigned again */
    show(k, 'back');
  }
  S.go = go; S.back = back;

  /* ---------- before he goes: one question in his own panel, at the size his words had, so the map does not move ---------- */
  S.ask = function () {
    if (!S.on || S.signing || tick || !line || S.asking) return;
    var h = line.querySelector('.tb-main').offsetHeight, L = D.leave;
    if (S.typing) whole(); uncue();
    askFrom = document.activeElement; S.asking = true; line.classList.add('is-ask');
    var q = document.createElement('div'); q.className = 'tb-ask'; q.style.setProperty('--h', h + 'px');
    q.setAttribute('role', 'alertdialog'); q.setAttribute('aria-labelledby', 'isx-tbq-h'); q.setAttribute('aria-describedby', 'isx-tbq-p');
    q.innerHTML = '<div class="tb-q"><h3 id="isx-tbq-h">' + esc(L.q) + '</h3><p id="isx-tbq-p">' + esc(L.p) + '</p></div><div class="tb-qb"><button type="button" class="tb-b tb-go" data-tb="stay">' + esc(L.stay) + '</button><button type="button" class="tb-b" data-tb="leave">' + esc(L.go) + '</button></div>';
    line.appendChild(q); bar(); q.querySelector('[data-tb="stay"]').focus({ preventScroll: true });
    if (X.phCam) X.phCam();
  };
  function unask() {
    if (!S.asking) return false; S.asking = false; var q = line && line.querySelector('.tb-ask'); if (q) q.remove(); if (line) line.classList.remove('is-ask'); return true;
  }
  /* he stays: the same beat, the same words, the same light, and the focus where it was */
  S.stay = function () {
    if (!unask()) return; bar(); if (X.phCam) X.phCam();
    var f = askFrom; askFrom = null; if (!f || !f.isConnected || f === document.body || !f.getClientRects().length) f = line; if (f) f.focus({ preventScroll: true });
  };

  /* ---------- the decision ticket ---------- */
  /* the toggle that lays an option open without signing: on a phone a pill with its impact; elsewhere a quiet link */
  function seeT(on) { var ph = window.matchMedia && matchMedia('(max-width: 760px)').matches; return ph ? (on ? 'Hide impact ▴' : 'Preview impact ▾') : (on ? 'Close' : 'Weigh it first'); }
  function ticket(c) {
    var C = D.calls[c], T = C.ticket, PRE = 'isx-tbk';
    if (tick) tick.remove();
    lastFocus = document.activeElement;
    var opt = function (O, key, L) {
      return '<div class="tb-opt" data-o="' + key + '" data-figs="' + O.fig.join(',') + '" role="group" aria-labelledby="' + PRE + '-o' + key + '"><span class="tb-l" aria-hidden="true">' + L + '</span><h3 id="' + PRE + '-o' + key + '">' + esc(O.t) + '</h3><p>' + tips(O.p) + '</p>'
        + '<div class="tb-who tb-m">' + esc(O.wl) + ' · <b>' + esc(O.w) + '</b></div><ul id="' + PRE + '-m' + key + '" aria-label="What it sets in motion">' + O.m.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
        + '<div class="tb-bears"><span class="tb-m">What it bears on</span>' + O.fig.map(function (i) { var f = T.figs[i]; return '<p><b>' + esc(f[0]) + '</b> ' + tips(f[1]) + '</p>'; }).join('') + '</div>'
        + '<button type="button" class="tb-see" data-see="' + key + '" aria-expanded="false" aria-controls="' + PRE + '-m' + key + '"><span>' + seeT(false) + '</span></button>'
        + '<div class="tb-sign"><span class="tb-m">Sign here</span><i></i><button type="button" class="tb-b" data-sign="' + key + '"><span>Sign: ' + esc(O.t.toLowerCase()) + '</span></button></div></div>';
    };
    tick = document.createElement('div'); tick.className = 'tbk'; tick.id = PRE; tick.setAttribute('role', 'dialog'); tick.setAttribute('aria-modal', 'true'); tick.setAttribute('aria-labelledby', PRE + '-h'); tick.dataset.c = c; tick.tabIndex = -1; tick.dataset.t0 = Date.now();
    tick.innerHTML = '<div class="tb-tk"><div class="tb-bar"><span class="tb-m"><span class="tb-lamp"></span><b>Decision ' + (c + 1) + '/' + D.calls.length + '</b></span><span class="tb-m">' + esc(C.tab) + '</span><span class="tb-m tb-x">' + esc(C.desk) + ' · ' + esc(C.when) + '</span><span class="tb-m tb-r tb-x">' + esc(D.eyes) + '</span></div><div class="tb-body">'
      + '<div class="tb-head">' + vig(1) + '<div><span class="tb-m"><b>' + esc(D.who.name) + '</b> · Treasury desk</span><q aria-live="polite">“' + esc(T.say) + '”</q><h2 id="' + PRE + '-h">' + esc(T.h) + '</h2></div></div>'
      + '<p class="tb-lede">' + tips(T.lede) + '</p>'
      + '<div class="tb-figs">' + T.figs.map(function (f, i) { return '<div class="tb-fig" data-f="' + i + '" tabindex="0"' + tip(f[0] + ' · ' + String(f[1]).replace(/\{\{[^|}]*\|([^}]*)\}\}/g, '$1'), 'Source: ' + f[2]) + '><b>' + esc(f[0]) + '</b><span>' + tips(f[1]) + '</span></div>'; }).join('') + '</div>'
      + '<div class="tb-how">' + esc(D.how) + '</div><div class="tb-opts">' + opt(T.a, 'a', 'A') + opt(T.b, 'b', 'B') + '</div>'
      + '<div class="tb-foot"><span>' + esc(D.foot) + '</span><div class="tb-sp"><button type="button" class="tb-b" data-tb="back">Back to the map</button></div></div></div></div>';
    root.appendChild(tick);
    var figs = tick.querySelector('.tb-figs');
    var held = null, hot = function (o) { o = o || held; var on = o ? o.dataset.figs.split(',') : null; figs.classList.toggle('is-hot', !!on); [].forEach.call(figs.children, function (f) { f.classList.toggle('is-hl', !!on && on.indexOf(f.dataset.f) >= 0); }); };
    [].forEach.call(tick.querySelectorAll('.tb-opt'), function (o) {
      o.addEventListener('pointerenter', function () { if (!S.signing) hot(o); }); o.addEventListener('pointerleave', function () { if (!S.signing) hot(null); });
      o.addEventListener('focusin', function () { if (!S.signing) hot(o); }); o.addEventListener('focusout', function () { if (!S.signing) hot(null); });
    });
    /* a tap on an option, or its “Weigh it first”, lays it open without signing: what it sets in motion and the figures it bears on. One at a time; only the Sign button signs. */
    var see = function (o) { held = held === o ? null : o; [].forEach.call(tick.querySelectorAll('.tb-opt'), function (x) { var on = x === held; x.classList.toggle('is-see', on); x.querySelector('.tb-see').setAttribute('aria-expanded', String(on)); x.querySelector('.tb-see span').textContent = seeT(on); }); hot(null); };
    tick.addEventListener('click', function (e) { var b = e.target.closest('[data-sign]'); if (b) { sign(b.dataset.sign); return; } if (S.signing || e.target.closest('a, dfn, .tb-foot')) return; var o = e.target.closest('.tb-opt'); if (o) see(o); });
    keys(tick); open();
  }
  /* ---------- how shall he brief you? (28 Dec 2026) One screen in the ticket's own frame, three cards: the thesis explained (his advice), the complete
     guide, or no T. Bill. Each says how long it takes and how hard it is. A press anywhere on a card takes it. ---------- */
  function ways(first) {
    var L = D.ways, PRE = 'isx-tbw', n = (X.chain && X.chain.n) || 12;
    if (tick) tick.remove(); S.choosing = true;
    tick = document.createElement('div'); tick.className = 'tbk tbw' + (first ? ' is-first' : ''); tick.id = PRE; tick.setAttribute('role', 'dialog'); tick.setAttribute('aria-modal', 'true'); tick.setAttribute('aria-labelledby', PRE + '-h'); tick.tabIndex = -1; tick.dataset.t0 = Date.now();
    tick.innerHTML = '<div class="tb-tk"><div class="tb-body"><div class="tb-head">' + vig(1) + '<div><span class="tb-m"><b>' + esc(D.who.name) + '</b> · ' + esc(first ? D.meta : L.k) + '</span>' + (first ? '<p class="tb-hi">' + esc(D.enter[0].s) + '</p>' : '') + '<h2 id="' + PRE + '-h">' + esc(L.h) + '</h2><q>“' + esc(L.say) + '”</q></div></div><div class="tb-ways">'
      + L.list.map(function (w) {
        return '<div class="tb-way' + (w.rec ? ' is-rec' : '') + '" data-way="' + w.id + '" role="group" aria-labelledby="' + PRE + '-' + w.id + '">' + (w.rec ? '<span class="tb-adv">' + esc(w.rec) + '</span>' : '')
          + '<h3 id="' + PRE + '-' + w.id + '">' + esc(w.t) + '</h3><p>' + esc(w.p) + '</p><div class="tb-len">' + esc(w.len.replace('{n}', n)) + '</div>'
          + '<div class="tb-lv"><span class="tb-lvb" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<i' + (i <= w.lv ? ' class="on"' : '') + '></i>'; }).join('') + '</span><span><span class="tb-sr">Difficulty: </span><b>' + esc(w.lt) + '</b> · ' + esc(w.ln) + '</span></div>'
          + '<button type="button" class="tb-b' + (w.rec ? ' tb-go' : '') + '" aria-describedby="' + PRE + '-' + w.id + '">' + esc(w.go) + '</button></div>';
      }).join('') + '</div><div class="tb-foot"><span>' + esc(L.foot) + '</span><div class="tb-sp"><button type="button" class="tb-b" data-tb="back">' + esc(L.back) + '</button></div></div></div></div>';
    root.appendChild(tick); bar();
    tick.addEventListener('click', function (e) { var w = e.target.closest('[data-way]'); if (w && Date.now() - tick.dataset.t0 > 500) way(w.dataset.way); });   /* not within the first moments: a press meant for his line must not choose */
    keys(tick); open();
  }
  function way(id) {
    if (!S.choosing) return; emit('way:' + id, S.seq[S.k]);
    if (id === 'full') { shut(false); show(nextK(S.k, 1), 'next'); if (line) line.focus({ preventScroll: true }); return; }
    end('skip');                                          /* at his first page there is no place to come back to: “T. Bill · Briefing” in the bar asks again */
    if (id === 'thesis' && X.simChain) { root.classList.add('tv-bill'); X.simChain(true); }
  }
  /* he explains the thesis: his portrait and name over the panel, and a line of his where the chain begins, where the state steps in and at the end */
  function tells() {
    var c = X.chain, p = $('tv'), on = !!(c && c.on); if (!on) { root.classList.remove('tv-bill'); }
    if (!p) return; var h = p.querySelector('.tv-who0'), his = on && root.classList.contains('tv-bill'); if (!his) { if (h) h.remove(); return; }
    if (!h) { h = document.createElement('div'); h.className = 'tv-who0'; h.innerHTML = vig(1) + '<div><b>' + esc(D.who.name) + ' ' + esc(D.tells.k) + '</b><p></p></div>'; p.insertBefore(h, p.firstChild); }
    var B = c.beats, k = B[c.beat].kind, s = c.solo == null && (!c.beat || B[c.beat - 1].kind !== k) ? D.tells[k] : ''; h.querySelector('p').textContent = s; face(h, k === 'end' ? 3 : k === 'state' ? 2 : 1);
  }
  S.tells = tells; S.way = way;

  /* the keys of a full screen of his: Escape goes back to the map, Tab stays inside */
  function keys(t) {
    t.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (X.remind && X.remind.on) return; e.preventDefault(); e.stopPropagation(); back(); return; }
      if (e.key === ' ' && !(e.target.closest && e.target.closest('button, a'))) { e.preventDefault(); return; }
      if (e.key !== 'Tab') return;
      var fs = [].slice.call(t.querySelectorAll('button, a[href], [tabindex="0"]')).filter(function (x) { return x.getClientRects().length && !x.disabled; }); if (!fs.length) return;
      var a = fs[0], z = fs[fs.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === a || at === t)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); }
    });
  }
  function open() {
    root.classList.add('tb-tk'); document.documentElement.classList.add('isx-enlock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (tick) { var t = tick; t.classList.add('is-in'); setTimeout(function () { t.classList.add('is-set'); }, 1100); t.focus({ preventScroll: true }); } }); });
  }
  function shut(now) {
    S.choosing = false; var t = tick; tick = null; root.classList.remove('tb-tk'); document.documentElement.classList.remove('isx-enlock'); if (!t) return;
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
    var c = pg.c, n, q = S.seq[nextK(S.k, 1)] || {}, D1 = function (x) { return 'Decision ' + (x + 1); };
    if (S.choosing) return { kind: 'hold', kicker: 'T. Bill', title: D.ways.next };
    if (S.asking) return { kind: 'hold', kicker: 'Briefing', title: 'Stay or leave' };
    if (S.aside) return { kicker: 'Back to', title: 'The briefing' };
    if (S.sub && S.sub.i < S.sub.list.length - 1) return { kicker: pg.t === 'rec' ? 'On the record' : 'T. Bill', title: 'Read on' };
    if (pg.t === 'ticket') return { kind: 'hold', kicker: D1(c), title: 'Sign one' };
    if (pg.choose) return { kicker: 'T. Bill', title: D.ways.next };
    if (pg.open) return { kicker: D1(c), title: 'Open the file' };
    if (pg.t === 'ans') { n = chainOf(c).length; return pg.i < n - 1 ? { kicker: 'The map answers', title: (pg.i + 2) + ' of ' + n } : { kicker: 'On the record', title: 'What Washington did' }; }
    if (pg.t === 'rec') return c < D.calls.length - 1 ? { kicker: 'Next', title: D1(c + 1) } : { kicker: 'Next', title: 'What it adds up to' };
    if (pg.end) return { kicker: 'The room is yours', title: 'Look round' };
    /* the press says where it goes, never only “go on” */
    if (pg.part === 'enter') return { kicker: 'The briefing', title: 'Go on' };
    if (pg.part === 'loop') return q.part === 'brief' ? { kicker: 'Next', title: D1(q.c) } : { kicker: 'How it turns', title: 'Go on' };
    if (pg.part === 'brief') return { kicker: D1(c), title: 'Go on' };
    return { kicker: pg.part === 'printer' && q.part === 'close' ? 'Next' : pg.part === 'printer' ? 'The printer' : 'To close', title: pg.part === 'printer' && q.part === 'close' ? 'To close' : 'Go on' };
  }
  function bar() {
    var pg = S.seq[S.k], nx = nextLabel(pg);
    if (parts.nx) { parts.nx.textContent = nx.title; parts.nx.disabled = nx.kind === 'hold'; parts.bk.disabled = S.k <= 0 && !S.aside; line.querySelector('.tb-nav [data-tb="alone"]').textContent = 'Leave'; line.classList.toggle('is-hello', !!pg.choose);   /* at his first words there is one way on; going alone is one of the three cards behind it */
      parts.dots.innerHTML = D.calls.map(function (C, i) { return '<i class="' + (S.pick[C.k] && (pg.c == null || i < pg.c || pg.t === 'rec') ? 'is-done' : pg.c === i ? 'is-now' : '') + '"></i>'; }).join(''); }
    var host = $('s2bar'); if (!host || !X.route || PH()) return;
    var marks = D.calls.map(function (C, i) {
      var done = !!S.pick[C.k] && (pg.c == null || pg.c > i || pg.t === 'rec'), here = pg.c === i;
      return { kind: 'step', n: done ? 'Signed' : 'Decision ' + (i + 1), t: C.mk || C.tab, state: (here ? 'cur ' : '') + (done ? 'done' : ''), colour: '#ffd27a', title: 'Decision ' + (i + 1) + ' · ' + C.tab, sub: C.when + (S.pick[C.k] ? ' · signed: ' + C.ticket[S.pick[C.k]].t.toLowerCase() : ''), target: i <= S.reach && (S.reach || S.pick[C.k] || here) ? 'c' + i : null };
    });
    X.route.render(host, { id: 'tb', label: 'T. Bill’s briefing: four decisions', stage: $('cock') || undefined,
      back: { enabled: S.k > 0 && !S.asking, label: 'Back' }, next: nx,
      segs: [{ label: D.calls.length + ' decisions', colour: '#ffd27a', current: true, lab: true, cls: 'tb-dec', marks: marks, grow: 9 }],
      controls: (S.printer ? '<button type="button" class="tb-prn" data-mpo' + tip('Secret money printer', 'Why the four steps together print money, though no one calls it that.') + '>Printer</button>' : '')
        + (pg.choose ? '' : '<button type="button" class="tb-alone" data-tb="alone">' + (pg.part === 'enter' ? 'Look round alone' : LEAVE + 'Leave briefing') + '</button>') });
  }

  var LEAVE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h5v16h-5M4 12h10M10.5 8l4 4-4 4"/></svg>';

  /* ---------- in and out ---------- */
  /* where a reader stopped, in words (the desk offers the way back: v2/desk.js); null when there is nothing to go back to */
  S.place = function () {
    var o = null; try { o = JSON.parse(U.stGet(PKEY) || 'null'); } catch (e) { return null; } var pg = o && S.seq[o.k]; if (!pg || !(o.k > 0)) return null;
    var c = pg.c, n = D.calls.length; if (c != null) return { k: o.k, c: c, n: n, t: D.calls[c].tab, short: 'decision ' + (c + 1) + ' of ' + n };
    return { k: o.k, c: null, n: n, t: '', short: pg.part === 'enter' || pg.part === 'loop' ? 'the opening' : 'the close' };
  };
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
    U.stSet(KEY, '1'); S.on = true; root.classList.add('tb-on');
    S.k = k; mount(); bar(); if (X.spot) X.spot.sync();   /* MD-2: the board takes its final measure before his first light, or the redraw would put it out */
    show(k, 'start'); watchBar();
    if (line) line.focus({ preventScroll: true });
    emit('start', S.seq[k]); return true;
  };
  S.end = function (how) {
    if (!S.on) return; unask(); S.on = false; S.signing = false; clearTimeout(typeT);
    if (how === 'done') { U.stSet(PKEY, null); } else save();
    uncue(true); S.aside = null; shut(true); unlight(); root.classList.remove('tb-on', 'tb-focus', 'tb-tk'); root.classList.toggle('tb-th', false);
    if (line) { line.remove(); line = null; parts = {}; }
    if (barObs) { barObs.disconnect(); barObs = null; }
    if (X.view === 'fin' && X.simFree && how !== 'away') X.simFree();   /* the page draws its own bar and trays again */
    emit('end', { t: how });
    var b = how !== 'away' && $('tb-chip'); if (b && b.getClientRects().length) b.focus({ preventScroll: true });   /* “T. Bill · Briefing”, in the bar the page has just drawn */
  };
  function end(how) { S.end(how); }
  /* the page may draw its bar again (a resize, a redraw): the route's model comes back */
  function watchBar() {
    var host = $('s2bar'); if (!host || !window.MutationObserver) return;
    if (barObs) barObs.disconnect();
    barObs = new MutationObserver(function () { if (!S.on || PH()) return; var b = host.querySelector('.rt'); if (b && b.dataset.id !== 'tb') bar(); });
    barObs.observe(host, { attributes: true, subtree: true, attributeFilter: ['data-id'] });
  }

  /* ---------- presses ---------- */
  /* “T. Bill · Briefing” in the page's bar (simTabsHTML): back to the place they left, or from the start */
  root.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tbs]'); if (b) S.start(b.dataset.tbs === 'over' ? 0 : null, true); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tb]'); if (!b || !S.on) return;
    var a = b.dataset.tb;
    if (a === 'go') go(); else if (a === 'back') back(); else if (a === 'alone') S.ask(); else if (a === 'stay') S.stay(); else if (a === 'leave') end('skip');
    else if (a === 'file') { var fn = S.aside; end('skip'); if (fn && X.simPick) X.simPick(fn); }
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
    if (e.key === 'Escape') { if (t && t.closest && t.closest('[role="dialog"], [role="menu"], .hlp')) return; e.preventDefault(); if (S.aside && !S.signing) { again(); return; }   /* the first Escape closes his remark on a box; the next one asks */
      if (S.asking) S.stay(); else S.ask(); return; }
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (t && t.closest && t.closest('button, a, input, textarea, select, dfn, .tb-cue, [role="dialog"], [role="menu"], [contenteditable="true"]')) return;
    e.preventDefault(); go();
  });
  window.addEventListener('resize', function () { if (!S.on) return; place(); bar(); light(cur); });
  X.on('simpick', function (e) { if (S.on && !tick && e && e.n && !S.aside) S.react(e.n); });   /* a row of the data ledger, opened while he briefs, leads to a box: he speaks to it too */
  X.on('maplay', function () { if (S.on) light(cur); });   /* the board was laid out anew: his light comes back on */
  /* a press on a box or its tag goes to him first while he tells */
  root.addEventListener('click', function (e) {
    if (!S.on || tick) return; var g = e.target.closest && e.target.closest('#isx-rmap .fn, #isx-rmap .gt'); if (g && S.react(g.dataset.n)) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  root.addEventListener('keydown', function (e) {
    if (!S.on || tick || (e.key !== 'Enter' && e.key !== ' ')) return; var g = e.target.closest && e.target.closest('#isx-rmap .fn, #isx-rmap .gt'); if (g && S.react(g.dataset.n)) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  /* ---------- when: the first time the tab is entered at its door; never over an opening or the map's own introduction ---------- */
  var pend = 0;
  function consider() {
    clearTimeout(pend);
    pend = setTimeout(function () {
      if (X.view !== 'fin') { if (S.on) end('away'); return; }
      if (S.on || off() || seen()) return;
      if (root.classList.contains('op-on') || X.intro) return;
      if (X.finMode !== 'plumb' || !X.simFresh || (X.chain && X.chain.on)) return;
      S.start(0);
    }, 160);
  }
  X.on('view', consider); X.on('opening', consider);
  if (X.booted) consider(); else window.addEventListener('load', consider);
})();
