/* RD-3 · the look toggle (6 Dec 2026). Two looks on the dashboard: “Original” (the default, everywhere) and “Editorial” (opt-in).
   - The control sits in the dashboard's header, next to the Story link: “Look: Original · Editorial”; with Editorial on, four swatches set
     the palette (claret and ink by default, slate teal, ink and salmon, Substack). On a phone it is a round button in the side tray that
     opens the same choices.
   - data-look and data-pal on #isx-root; remembered in localStorage (rd3-look, rd3-pal); a link can set it: ?look=editorial&pal=substack.
   - Editorial's stylesheet (and so its font) loads only when it is chosen. Switching never reloads the globe: the stylesheets are swapped
     and the globe is redrawn with the look's settings.
   - The story keeps its own look: nothing here runs on it. Opening the dashboard from the story lands in Original unless the reader chose
     Editorial before.
   - Accessibility: real buttons with aria-pressed, a radiogroup for the swatches, a polite announcement, 44 px targets on phones,
     reachable by keyboard; nothing animates under reduced motion.
   For the test build only, window.RD3LOOK.ov(x) switches Original's version (O1, O2, O3). */
(function () {
  const BASE = (document.currentScript && document.currentScript.src.replace(/look\.js.*$/, '')) || '/imperial-stack/v2/rd3/';
  const BUN = window.RD3BUNDLE || null;
  const PALS = [['b', 'claret', 'Claret and ink', '#1c1116', '#f4eadf'], ['c', 'teal', 'Slate teal', '#142a32', '#f1cd8c'], ['d', 'salmon', 'Ink and salmon', '#101924', '#f2a680'], ['e', 'substack', 'Substack', '#F7E4CF', '#B85C3D']];
  const byName = n => PALS.find(p => p[0] === n || p[1] === n);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const root = () => document.getElementById('isx-root');
  const q = new URLSearchParams(location.search);
  let look = (q.get('look') || get('rd3-look') || 'original') === 'editorial' ? 'editorial' : 'original';
  let pal = (byName(q.get('pal') || get('rd3-pal') || 'b') || PALS[0])[0];
  let ov = q.get('ov') || get('rd3-ov') || '1';
  const sheets = {};
  const sheet = (name, on) => { let l = sheets[name];
    if (!l) { if (!on) return Promise.resolve();
      if (BUN && BUN[name] != null) { l = document.createElement('style'); l.textContent = BUN[name]; document.head.appendChild(l); sheets[name] = l; return Promise.resolve(); }
      l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + name; sheets[name] = l;
      return new Promise(res => { l.onload = l.onerror = res; document.head.appendChild(l); }); }
    l.disabled = !on; if (l.tagName === 'STYLE') l.media = on ? 'all' : 'not all'; return Promise.resolve(); };
  const loaded = {};
  const script = name => loaded[name] || (loaded[name] = BUN && BUN[name] != null ? (() => { const s = document.createElement('script'); s.textContent = BUN[name]; document.head.appendChild(s); return Promise.resolve(); })()
    : new Promise((res, rej) => { const s = document.createElement('script'); s.src = BASE + name; s.onload = res; s.onerror = rej; document.head.appendChild(s); }));
  const ready = () => new Promise(res => { const t = setInterval(() => { if (window.ISX && ISX.globe && ISX.booted !== false) { clearInterval(t); res(); } }, 120); });
  const G = {};
  async function apply(l, p, quiet) {
    look = l; if (p) pal = p; put('rd3-look', look); put('rd3-pal', pal);
    const R = root(); if (!R.getAttribute('data-alg')) R.setAttribute('data-alg', get('rd3-alg') || 'a'); R.setAttribute('data-look', look); R.setAttribute('data-pal', look === 'editorial' ? pal : ''); R.setAttribute('data-ov', ov);
    if (look === 'editorial') { await sheet('editorial.css', true); ['o-base.css', 'o1.css', 'o2.css', 'o3.css'].forEach(n => sheet(n, false)); }
    else { await Promise.all(['o-base.css', 'o1.css', 'o2.css', 'o3.css'].map(n => sheet(n, true))); sheet('editorial.css', false); }
    sync(); if (!quiet) say();
    await ready(); await script('globe.js');
    if (look === 'editorial') { if (!G.e) { await script('editorial.js'); G.e = { go: window.__rdGo, step: window.__rdStep, pov: window.__rdPovFn }; } }
    else if (!G.o) { await script('original.js'); G.o = { go: window.__rdGo, step: window.__rdStep, pov: window.__rdPovFn }; }
    const g = look === 'editorial' ? G.e : G.o; window.__rdGo = g.go; window.__rdStep = g.step; window.__rdPovFn = g.pov;
    try { g.go(); if (g.pov && ISX.view === 'map') ISX.globe.pointOfView(g.pov(), ISX.reduce ? 0 : 700); } catch (e) {}
    setTimeout(() => { try { window.dispatchEvent(new Event('resize')); ISX.relabel && ISX.relabel(); } catch (e) {} window.dispatchEvent(new CustomEvent('rd3-look', { detail: { look, pal } })); }, 300);
  }
  /* the reader moved: the page flies to its own framing; the look's framing, colour and key follow */
  function follow() { let last = null; setInterval(() => { if (!window.ISX || !ISX.globe) return; const k = ISX.view + ':' + ISX.step; if (k === last) return; const first = last === null; last = k;
    try { window.__rdStep && window.__rdStep(); } catch (e) {} window.dispatchEvent(new CustomEvent('rd2-step', { detail: k }));
    if (!first && ISX.view === 'map' && window.__rdPovFn) setTimeout(() => { try { ISX.globe.pointOfView(window.__rdPovFn(), ISX.reduce ? 0 : 900); } catch (e) {} }, 60); }, 200); }

  /* ---- the control ---- */
  let ctl = null, live = null, phb = null, php = null;
  const label = () => look === 'editorial' ? 'Look: Editorial, ' + byName(pal)[2].toLowerCase() : 'Look: Original';
  const say = () => { if (live) { live.textContent = ''; setTimeout(() => { live.textContent = label(); }, 30); } };
  function build(where, phone) {
    const w = document.createElement('div'); w.className = 'rd3-lk' + (phone ? ' ph' : ''); w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Look of the dashboard');
    w.innerHTML = '<span class="lk-l" aria-hidden="true">Look</span><span class="lk-seg"><button type="button" data-l="original">Original</button><button type="button" data-l="editorial">Editorial</button></span>'
      + '<span class="lk-pal" role="radiogroup" aria-label="Editorial palette">' + PALS.map(p => `<button type="button" role="radio" data-p="${p[0]}" title="${p[2]}" aria-label="${p[2]}"><i style="background:${p[3]};box-shadow:inset 0 0 0 4px ${p[3]}, inset 0 0 0 9px ${p[4]}"></i></button>`).join('') + '</span>';
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) apply(b.dataset.l); if (b.dataset.p) apply('editorial', b.dataset.p); });
    w.addEventListener('keydown', e => { const r = e.target.closest('[role=radio]'); if (!r || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault();
      const all = [...w.querySelectorAll('[role=radio]')], i = all.indexOf(r), n = all[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? all.length - 1 : 1)) % all.length]; n.focus(); apply('editorial', n.dataset.p); });
    where(w); return w; }
  function sync() { document.querySelectorAll('.rd3-lk').forEach(w => {
      w.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === look)));
      const ed = look === 'editorial'; w.classList.toggle('ed', ed);
      w.querySelectorAll('[data-p]').forEach(b => { const on = ed && b.dataset.p === pal; b.setAttribute('aria-checked', String(on)); b.tabIndex = ed ? (on ? 0 : -1) : -1; b.hidden = !ed; }); });
    if (phb) phb.setAttribute('aria-label', label() + '. Change the look'); }
  function mount() {
    const k = document.querySelector('#isx-root .kicker .kl') || document.querySelector('#isx-root .kicker');
    if (k && !ctl) ctl = build(w => { const s = document.getElementById('isx-storyb'); if (s && s.parentNode) s.parentNode.insertBefore(w, s.nextSibling); else k.appendChild(w); }, false);
    if (!live) { live = document.createElement('span'); live.className = 'rd3-vh'; live.setAttribute('aria-live', 'polite'); document.getElementById('isx-root').appendChild(live); }
    const tr = document.getElementById('isx-trays');
    if (tr && !phb) { phb = document.createElement('button'); phb.type = 'button'; phb.className = 'ph-ib rd3-phb'; phb.setAttribute('aria-expanded', 'false');
      phb.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
      tr.appendChild(phb);
      php = build(w => document.getElementById('isx-root').appendChild(w), true); php.hidden = true;
      phb.addEventListener('click', () => { const open = php.hidden; php.hidden = !open; phb.setAttribute('aria-expanded', String(open)); if (open) { const r = phb.getBoundingClientRect(); php.style.top = Math.round(r.top) + 'px'; php.style.right = Math.round(innerWidth - r.left + 10) + 'px'; php.querySelector('[aria-pressed=true]').focus(); } });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && php && !php.hidden) { php.hidden = true; phb.setAttribute('aria-expanded', 'false'); phb.focus(); } }); }
    sync(); }
  const css = document.createElement('style'); css.textContent = BUN && BUN['look.css'] || ''; if (!css.textContent) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'look.css'; document.head.appendChild(l); } else document.head.appendChild(css);
  window.RD3LOOK = { apply, get look() { return look; }, get pal() { return pal; }, PALS, ov: x => { ov = x; put('rd3-ov', x); root().setAttribute('data-ov', x); setTimeout(() => { window.dispatchEvent(new Event('resize')); }, 200); } };
  const boot = setInterval(() => { if (!root() || !document.querySelector('#isx-root .kicker')) return; clearInterval(boot); mount(); apply(look, pal, true); follow(); setInterval(() => { if (!document.contains(ctl) || (document.getElementById('isx-trays') && !document.contains(phb))) { ctl = ctl && document.contains(ctl) ? ctl : null; phb = phb && document.contains(phb) ? phb : null; mount(); } }, 1500); }, 100);
})();
