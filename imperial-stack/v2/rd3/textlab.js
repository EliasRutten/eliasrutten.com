/* RD-2 · the text lab (test build only): six ways for the step's title, its figures and its caption to appear, to try together with each
   look. Rules kept: reduced motion shows text whole; the full text stays in the page for screen readers (aria-label on the element, the
   per-letter pieces hidden from them); motion is opacity, transform and filter only (the typewriter and the scramble run on one clock each and
   change opacity or the letter in a fixed-width cell, never the layout); a line already shown stays whole on a second visit; a figure's effect ends within 0.9 s and a title's within 1.5 s
   at speed 1; a click or any key finishes everything at once. The effect is a setting apart from the look; each look has a default. */
(function () {
  const FX = [['off', 'Off (whole at once)'], ['type', '1 · Typewriter, rests at punctuation'], ['fade', '2 · Letters fade in, soft blur'], ['scramble', '3 · Scramble to text'], ['scan', '4 · Line scan'], ['words', '5 · Word cascade'], ['roll', '6 · Digits roll (figures)']];
  /* RD-3: one proposed default per look. Original: the story's way for the title (typed, with rests), figures that roll, the caption in a word cascade; Editorial: a word cascade for the title, rolling figures, the caption whole. */
  const DEF = { o: ['type', 'roll', 'words'], e: ['words', 'roll', 'off'], l: ['off', 'off', 'off'] };
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const S = { title: get('tl-title'), fig: get('tl-fig'), cap: get('tl-cap'), speed: +(get('tl-speed') || 1) };
  const seen = new Set(), H = new Map(); let timers = [], rafs = [], live = false, obs = null, busy = false;
  const css = document.createElement('style'); css.textContent = `
  .tl-w { display: inline-block; white-space: nowrap; } .tl-c { display: inline-block; white-space: pre; }
  .tl-run .tl-c, .tl-run .tl-w.tl-a { animation-duration: var(--tl-d, .4s); animation-delay: var(--tl-t, 0s); animation-fill-mode: both; animation-timing-function: cubic-bezier(.2, .7, .2, 1); }
  .tl-type .tl-c { opacity: 0; } .tl-type .tl-c.tl-on { opacity: 1; }
  .tl-fade .tl-c { animation-name: tl-fade; --tl-d: .42s; } .tl-words .tl-w.tl-a { animation-name: tl-rise; --tl-d: .46s; } .tl-scanx .tl-w.tl-a { animation-name: tl-pop; animation-timing-function: steps(1, end); --tl-d: .01s; }
  .tl-scramble .tl-c { text-align: center; overflow: hidden; vertical-align: bottom; } .tl-scramble .tl-c.tl-x { opacity: .55; }
  .tl-bar { position: absolute; width: 3px; border-radius: 2px; background: currentColor; box-shadow: 0 0 12px 2px currentColor; opacity: 0; pointer-events: none; animation: tl-bar var(--tl-d) linear var(--tl-t) both; }
  .tl-roll { display: inline-block; height: 1em; line-height: 1; overflow: hidden; vertical-align: -.08em; } .tl-roll > i { display: block; font-style: normal; animation: tl-roll var(--tl-d) cubic-bezier(.15, .8, .2, 1) var(--tl-t) both; } .tl-roll > i > b { display: block; height: 1em; font: inherit; color: inherit; margin: 0 !important; }
  .tl-unit { display: inline-block; animation: tl-settle .3s cubic-bezier(.2, .8, .2, 1) var(--tl-t) both; }
  @keyframes tl-pop { from { opacity: 0; } to { opacity: 1; } }
  @keyframes tl-fade { from { opacity: 0; filter: blur(6px); transform: translateY(4px); } to { opacity: 1; filter: blur(0); transform: none; } }
  @keyframes tl-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  @keyframes tl-bar { 0% { opacity: 0; transform: translateX(0); } 8% { opacity: .9; } 92% { opacity: .9; } 100% { opacity: 0; transform: translateX(var(--tl-x)); } }
  @keyframes tl-roll { from { transform: translateY(0); } to { transform: translateY(var(--tl-y)); } }
  @keyframes tl-settle { from { opacity: 0; transform: scale(1.18); } to { opacity: 1; transform: none; } }
  .tl-skip .tl-c, .tl-skip .tl-w, .tl-skip .tl-unit { animation: none !important; opacity: 1 !important; transform: none !important; filter: none !important; } .tl-skip .tl-bar { display: none; } .tl-skip .tl-roll > i { animation: none !important; transform: translateY(var(--tl-y)) !important; }
  #tl-panel { position: fixed; z-index: 2147483000; right: 8px; top: 50%; transform: translateY(-50%); max-height: 92vh; overflow: auto; font: 500 12px/1.3 "Saira", system-ui, sans-serif; color: #e9eef3; }
  #tl-panel button, #tl-panel select, #tl-panel input { font: inherit; color: inherit; }
  #tl-tog { display: block; margin: 0 auto; height: 28px; padding: 0 14px; border-radius: 999px; border: 1px solid #ffb547; background: rgba(8, 12, 18, .92); cursor: pointer; letter-spacing: .08em; text-transform: uppercase; font-size: 11px; }
  #tl-body { margin-top: 6px; padding: 12px 14px; width: min(620px, calc(100vw - 16px)); box-sizing: border-box; border-radius: 14px; border: 1px solid #2f4155; background: rgba(8, 12, 18, .96); box-shadow: 0 18px 50px -14px #000; display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; align-items: center; }
  #tl-body[hidden] { display: none; } #tl-body label { color: #aab8c5; } #tl-body select { height: 32px; border-radius: 8px; border: 1px solid #2f4155; background: #0d141d; padding: 0 8px; width: 100%; }
  #tl-body .row { grid-column: 1 / -1; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; } #tl-body .row button { height: 32px; padding: 0 14px; border-radius: 999px; border: 1px solid #2f4155; background: #0d141d; cursor: pointer; } #tl-body .row button.go { border-color: #ffb547; }
  #tl-body small { grid-column: 1 / -1; color: #8fa0af; } #tl-body input[type=range] { flex: 1; min-width: 120px; }`;
  document.head.appendChild(css);
  const els = () => ({ title: [document.getElementById('isx-t-h')], fig: [document.getElementById('isx-t-v'), ...document.querySelectorAll('#isx-resbar .res .v')], cap: [document.getElementById('isx-t-p')] });
  const clear = () => { timers.forEach(clearTimeout); rafs.forEach(cancelAnimationFrame); timers = []; rafs = []; };
  /* split an element's text into words and letters, keeping its own markup (links, terms) in place */
  function split(el) { const words = [], chars = []; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach(n => { if (!n.nodeValue) return; const f = document.createDocumentFragment(); n.nodeValue.split(/(\s+)/).forEach(tok => { if (!tok) return; if (/^\s+$/.test(tok)) { f.appendChild(document.createTextNode(tok)); return; }
        const w = document.createElement('span'); w.className = 'tl-w'; w.setAttribute('aria-hidden', 'true'); [...tok].forEach(ch => { const c = document.createElement('span'); c.className = 'tl-c'; c.textContent = ch; w.appendChild(c); chars.push(c); }); f.appendChild(w); words.push(w); });
      n.parentNode.replaceChild(f, n); });
    return { words, chars }; }
  function run(el, fx, kind) { if (!el || !fx || fx === 'off') return; const text = el.textContent; if (!text.trim()) return;
    const cap = (kind === 'fig' ? .9 : kind === 'title' ? 1.5 : 3.2) / S.speed, sp = S.speed;
    el.setAttribute('aria-label', text.replace(/\s+/g, ' ').trim()); el.classList.remove('tl-type', 'tl-fade', 'tl-words', 'tl-scanx', 'tl-scramble', 'tl-skip'); el.classList.add('tl-run');
    if (fx === 'roll' && !/\d/.test(text)) fx = 'fade';
    if (fx === 'roll') { /* a counter: each digit is a strip that rolls to its number; the sign and the unit settle last */
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode); let di = 0; const nd = (text.match(/\d/g) || []).length, d = Math.min(.62, cap * .7), st = nd > 1 ? Math.min(.07, (cap - d - .05) / (nd - 1)) : 0;
      nodes.forEach(n => { const f = document.createDocumentFragment(); [...n.nodeValue].forEach(ch => { if (/\d/.test(ch)) { const r = document.createElement('span'); r.className = 'tl-roll'; r.setAttribute('aria-hidden', 'true'); const i = document.createElement('i'); const seq = []; for (let k = 0; k <= 10 + (+ch); k++) seq.push((k + di * 3) % 10); seq[seq.length - 1] = +ch; i.innerHTML = seq.map(x => '<b>' + x + '</b>').join(''); i.style.setProperty('--tl-y', '-' + (seq.length - 1) + 'em'); i.style.setProperty('--tl-d', d + 's'); i.style.setProperty('--tl-t', (di * st) + 's'); r.appendChild(i); f.appendChild(r); di++; }
          else { const u = document.createElement('span'); u.className = 'tl-unit'; u.setAttribute('aria-hidden', 'true'); u.textContent = ch; u.style.setProperty('--tl-t', (/[a-z%]/i.test(ch) ? Math.max(0, cap - .32) : 0) + 's'); f.appendChild(u); } }); n.parentNode.replaceChild(f, n); });
      return; }
    const { words, chars } = split(el), n = chars.length;
    if (fx === 'type') { /* one clock for the whole line (letters never arrive out of order, even when a frame is late) */
      el.classList.add('tl-type'); let t = 0; const per = 1 / (35 * sp), rest = c => (/[,;]/.test(c.textContent) ? .12 : /[.:?!]/.test(c.textContent) ? .26 : 0) / sp, total = chars.reduce((a, c) => a + per + rest(c), 0), k = Math.min(1, cap / total), at = [];
      chars.forEach(c => { at.push(t); t += (per + rest(c)) * k; }); let i = 0; const t0 = performance.now();
      const tick = now => { const e = (now - t0) / 1000; while (i < n && at[i] <= e) chars[i++].classList.add('tl-on'); if (i < n && !el.classList.contains('tl-skip')) rafs.push(requestAnimationFrame(tick)); }; rafs.push(requestAnimationFrame(tick)); }
    else if (fx === 'fade') { el.classList.add('tl-fade'); const st = Math.min(.028 / sp, Math.max(0, cap - .42) / Math.max(1, n)); chars.forEach((c, i) => c.style.setProperty('--tl-t', (i * st) + 's')); }
    else if (fx === 'words') { el.classList.add('tl-words'); const st = Math.min(.06 / sp, Math.max(0, cap - .46) / Math.max(1, words.length)); words.forEach((w, i) => { w.classList.add('tl-a'); w.style.setProperty('--tl-t', (i * st) + 's'); }); }
    else if (fx === 'scan') { el.classList.add('tl-scanx'); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; const er = el.getBoundingClientRect(), lines = []; words.forEach(w => { const r = w.getBoundingClientRect(); let L = lines.find(l => Math.abs(l.y - r.top) < r.height * .5); if (!L) { L = { y: r.top, h: r.height, x0: r.left, x1: r.right, w: [] }; lines.push(L); } L.w.push([w, r]); L.x0 = Math.min(L.x0, r.left); L.x1 = Math.max(L.x1, r.right); });
      const per = Math.min(.5 / sp, cap / Math.max(1, lines.length)); lines.forEach((L, i) => { const t0 = i * per * .82; L.w.forEach(([w, r]) => { w.classList.add('tl-a'); w.style.setProperty('--tl-t', (t0 + per * ((r.left + r.width / 2 - L.x0) / Math.max(1, L.x1 - L.x0))) + 's'); });
        const b = document.createElement('i'); b.className = 'tl-bar'; b.setAttribute('aria-hidden', 'true'); b.style.left = (L.x0 - er.left) + 'px'; b.style.top = (L.y - er.top) + 'px'; b.style.height = L.h + 'px'; b.style.setProperty('--tl-x', (L.x1 - L.x0) + 'px'); b.style.setProperty('--tl-d', per + 's'); b.style.setProperty('--tl-t', t0 + 's'); el.appendChild(b); timers.push(setTimeout(() => b.remove(), (t0 + per) * 1000 + 80)); }); }
    else if (fx === 'scramble') { el.classList.add('tl-scramble'); const G = 'ABCDEFGHJKLMNPRSTUVXYZ#%&/<>+=', fin = chars.map(c => c.textContent); chars.forEach(c => { c.style.width = c.getBoundingClientRect().width + 'px'; });
      const total = Math.min(cap, (.5 + n * .016) / sp) * 1000, t0 = performance.now(); const tick = now => { const p = (now - t0) / total; let done = true; chars.forEach((c, i) => { const at = (i / n) * .78 + .22; if (p >= at) { if (c.textContent !== fin[i]) { c.textContent = fin[i]; c.classList.remove('tl-x'); } } else { done = false; if (/\S/.test(fin[i]) && (Math.random() < .5 || !c.classList.contains('tl-x'))) { c.textContent = /\d/.test(fin[i]) ? String(Math.floor(Math.random() * 10)) : G[Math.floor(Math.random() * G.length)]; c.classList.add('tl-x'); } } });
          if (!done && !el.classList.contains('tl-skip')) rafs.push(requestAnimationFrame(tick)); else chars.forEach((c, i) => { c.textContent = fin[i]; c.classList.remove('tl-x'); }); }; rafs.push(requestAnimationFrame(tick)); }
  }
  const whole1 = (el, html) => { if (!el.querySelector('.tl-w, .tl-roll, .tl-unit, .tl-bar')) return; busy = true; el.innerHTML = html; el.classList.remove('tl-run', 'tl-type', 'tl-fade', 'tl-words', 'tl-scanx', 'tl-scramble', 'tl-skip'); el.removeAttribute('aria-label'); setTimeout(() => { busy = false; }, 0); };
  let open = [];
  const skip = () => { if (!live) return; live = false; clear(); open.forEach(([el, html]) => whole1(el, html)); open = []; };
  function play(force, only) { if (busy) return; busy = true; try { clear(); open.forEach(([el, html]) => whole1(el, html)); open = []; busy = true; const e = els(), k = window.ISX ? ISX.view + ':' + ISX.step : '0';
      if (window.ISX && ISX.view !== 'map') return; const whole = RM.matches;
      const one = (kind, list) => list.forEach((el, i) => { if (!el) return; const id = kind === 'fig' && i > 0 ? 'key' + i : k + ':' + kind; if (only && only !== kind) return; if (whole || (seen.has(id) && !force)) { seen.add(id); return; }
        if (force && H.has(id) && el.querySelector('.tl-w, .tl-roll, .tl-unit')) el.innerHTML = H.get(id); else H.set(id, el.innerHTML); seen.add(id); const html = H.get(id); run(el, S[kind], kind); const capS = (kind === 'fig' ? .9 : kind === 'title' ? 1.5 : 3.2) / S.speed + .45; open.push([el, html]); timers.push(setTimeout(() => whole1(el, html), capS * 1000)); });
      one('title', e.title); one('fig', e.fig); one('cap', e.cap); live = true; } finally { setTimeout(() => { busy = false; }, 0); } }
  window.addEventListener('pointerdown', ev => { if (!ev.target.closest('#tl-panel')) skip(); }, true); window.addEventListener('keydown', ev => { if (!ev.target.closest || !ev.target.closest('#tl-panel')) skip(); }, true);
  /* the panel */
  const lookKey = () => (window.RD3LOOK ? RD3LOOK.look[0] : 'o');
  const defaults = () => { const d = DEF[lookKey()] || DEF.l; if (!get('tl-title')) S.title = d[0]; if (!get('tl-fig')) S.fig = d[1]; if (!get('tl-cap')) S.cap = d[2]; };
  function panel() { const p = document.createElement('div'); p.id = 'tl-panel'; const opt = (v, sel) => FX.map(f => `<option value="${f[0]}"${f[0] === sel ? ' selected' : ''}>${f[1]}</option>`).join('');
    const R = document.getElementById('isx-root'), ovNow = R.getAttribute('data-ov') || '1', algNow = R.getAttribute('data-alg') || 'a';
    const looks = [['1', 'O1 · Open'], ['2', 'O2 · Docked'], ['3', 'O3 · Rail']].map(l => `<option value="${l[0]}"${ovNow === l[0] ? ' selected' : ''}>${l[1]}</option>`).join('');
    const algs = [['a', 'a · flat fills in the bloc colour'], ['b', 'b · coloured coasts, light fill'], ['c', 'c · low walls on bloc members']].map(l => `<option value="${l[0]}"${algNow === l[0] ? ' selected' : ''}>${l[1]}</option>`).join('');
    p.innerHTML = `<button id="tl-tog" aria-expanded="true" aria-controls="tl-body">Test panel · versions and text</button><div id="tl-body">
      <small>The look itself is switched by the control in the page's header (“Look: Original · Editorial”), as it would ship.</small>
      <label for="tl-look">Original’s version</label><select id="tl-look">${looks}</select>
      <label for="tl-alg">Allegiance on the globe (Original)</label><select id="tl-alg">${algs}</select>
      <label for="tl-s-title">Title</label><select id="tl-s-title">${opt(0, S.title)}</select>
      <label for="tl-s-fig">Figures</label><select id="tl-s-fig">${opt(0, S.fig)}</select>
      <label for="tl-s-cap">Caption</label><select id="tl-s-cap">${opt(0, S.cap)}</select>
      <div class="row"><label for="tl-speed">Speed</label><input id="tl-speed" type="range" min="0.5" max="2" step="0.1" value="${S.speed}"><span id="tl-spv">${S.speed.toFixed(1)}×</span><button class="go" id="tl-replay">Replay</button><button id="tl-def">This look’s defaults</button></div>
      <small>Go to another step to see the effects on new text. A click or any key finishes them at once. A step you have seen stays whole; Replay shows it again. With reduced motion switched on in your system, text always appears whole.</small></div>`;
    document.body.appendChild(p); const $ = id => p.querySelector('#' + id);
    $('tl-tog').onclick = () => { const b = $('tl-body'); b.hidden = !b.hidden; $('tl-tog').setAttribute('aria-expanded', String(!b.hidden)); set('tl-open', b.hidden ? '0' : '1'); }; if (get('tl-open') !== '1') { $('tl-body').hidden = true; $('tl-tog').setAttribute('aria-expanded', 'false'); }
    [['tl-s-title', 'title'], ['tl-s-fig', 'fig'], ['tl-s-cap', 'cap']].forEach(([id, k]) => { $(id).onchange = ev => { S[k] = ev.target.value; set('tl-' + k, S[k]); play(true, k); }; });
    $('tl-speed').oninput = ev => { S.speed = +ev.target.value; $('tl-spv').textContent = S.speed.toFixed(1) + '×'; set('tl-speed', String(S.speed)); };
    $('tl-replay').onclick = () => play(true);
    $('tl-def').onclick = () => { ['tl-title', 'tl-fig', 'tl-cap'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} }); const d = DEF[lookKey()] || DEF.l; S.title = d[0]; S.fig = d[1]; S.cap = d[2]; $('tl-s-title').value = S.title; $('tl-s-fig').value = S.fig; $('tl-s-cap').value = S.cap; play(true); };
    $('tl-look').onchange = ev => window.RD3LOOK && RD3LOOK.ov(ev.target.value);
    $('tl-alg').onchange = ev => { R.setAttribute('data-alg', ev.target.value); try { localStorage.setItem('rd3-alg', ev.target.value); } catch (e) {} if (window.RD3O && RD3LOOK.look === 'original') RD3O.alg(ev.target.value); };
    window.addEventListener('rd3-look', ev => { defaults(); $('tl-s-title').value = S.title; $('tl-s-fig').value = S.fig; $('tl-s-cap').value = S.cap; setTimeout(() => play(true), 500); }); }
  defaults();
  const start = () => { panel(); window.addEventListener('rd2-step', () => setTimeout(() => play(false), 60)); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.TEXTLAB = { play, S, FX };
})();
