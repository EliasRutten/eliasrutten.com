/* RD-3 build (6 Dec 2026) · the look toggle. Two looks on the dashboard: “Original” (the default, everywhere: v2/look/original.css and
   original.js, loaded by the page) and “Editorial” (opt-in: editorial.css and editorial.js load only when it is chosen).
   - The control sits in the dashboard's header, next to the Story link: “Look: Original · Editorial”; with Editorial on, four swatches set
     the palette (claret and ink by default, slate teal, ink and salmon, Substack). On a phone it is a round button in the side tray.
   - data-look and data-pal on #isx-root; remembered in localStorage (rd3-look, rd3-pal); a link can set it: ?look=editorial&pal=substack.
   - Switching never reloads the globe: Original's sheet is switched off or on, Editorial's is added, and the globe is redrawn.
   - The story keeps its own look (this file does not run there). Opening the dashboard from the story lands in Original unless the
     reader chose Editorial before.
   - Accessibility: real buttons with aria-pressed, a radiogroup for the swatches, a polite announcement, 44 px targets on phones,
     reachable by keyboard; nothing animates under reduced motion. */
(function () {
  const BASE = (document.currentScript && document.currentScript.src && document.currentScript.src.replace(/look\.js.*$/, '')) || '/imperial-stack/v2/look/';
  const BUN = window.RD3BUNDLE || null;
  const PALS = [['b', 'claret', 'Claret and ink', '#1c1116', '#f4eadf'], ['c', 'teal', 'Slate teal', '#142a32', '#f1cd8c'], ['d', 'salmon', 'Ink and salmon', '#101924', '#f2a680'], ['e', 'substack', 'Substack', '#2a2018', '#F7E4CF']];
  const byName = n => PALS.find(p => p[0] === n || p[1] === n);
  const AMBI = !!(window.__ISX_CINE && window.__ISX_CINE.ambient);   /* CINE-2: the ambient background draws Original (unless the address asks otherwise) and never writes the visitor's saved look */
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { if (AMBI) return; try { localStorage.setItem(k, v); } catch (e) {} };
  const root = () => document.getElementById('isx-root');
  const q = new URLSearchParams(location.search);
  let look = (q.get('look') || (AMBI ? '' : get('rd3-look')) || 'original') === 'editorial' ? 'editorial' : 'original';
  let pal = (byName(q.get('pal') || (AMBI ? '' : get('rd3-pal')) || 'b') || PALS[0])[0];
  /* the Substack palette's fix (RD-3 build): 'plate' (S1) or 'dusk' (S2); ?sub= overrides it for a test */
  const SUB = ((q.get('sub') || '').match(/^(plate|dusk|cream)$/) || [])[0] || 'dusk';
  const oSheet = () => document.getElementById('isx-look-o');
  let eSheet = null;
  const edSheet = on => { if (!eSheet) { if (!on) return Promise.resolve();
      if (BUN && BUN['editorial.css'] != null) { eSheet = document.createElement('style'); eSheet.textContent = BUN['editorial.css']; document.head.appendChild(eSheet); return Promise.resolve(); }
      eSheet = document.createElement('link'); eSheet.rel = 'stylesheet'; eSheet.href = BASE + 'editorial.css';
      return new Promise(res => { eSheet.onload = eSheet.onerror = res; document.head.appendChild(eSheet); }); }
    eSheet.media = on ? 'all' : 'not all'; return Promise.resolve(); };
  let edJs = null;
  const edScript = () => edJs || (edJs = BUN && BUN['editorial.js'] != null ? (() => { const s = document.createElement('script'); s.textContent = BUN['editorial.js']; document.head.appendChild(s); return Promise.resolve(); })()
    : new Promise((res, rej) => { const s = document.createElement('script'); s.src = BASE + 'editorial.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }));
  const ready = () => new Promise(res => { const t = setInterval(() => { if (window.ISX && ISX.globe && window.RD3O) { clearInterval(t); res(); } }, 120); });
  const G = {};
  let seq = 0;
  /* Editorial covers the Circuit and the order tab; any other tab shows Original's chrome while Editorial is chosen, and the control says so */
  const ED_VIEWS = ['map', 'profit'];
  const eff = () => (look === 'editorial' && (!window.ISX || !ISX.view || ED_VIEWS.includes(ISX.view)) ? 'editorial' : 'original');
  let shown = null;
  async function apply(l, p, quiet) {
    const my = ++seq;
    look = l; if (p) pal = p; put('rd3-look', look); put('rd3-pal', pal);
    const R = root(); if (!R.getAttribute('data-alg')) R.setAttribute('data-alg', 'a');
    const look_ = look; look = eff(); shown = look;
    try { await apply2(R, my, quiet); } finally { look = look_; sync(); if (!quiet) say(); }
  }
  async function apply2(R, my, quiet) {
    if (look === 'editorial') { await edSheet(true); if (my !== seq) return; const o = oSheet(); if (o) o.media = 'not all'; }
    else { const o = oSheet(); if (o) o.media = 'all'; edSheet(false); }
    R.setAttribute('data-look', look); R.setAttribute('data-pal', look === 'editorial' ? pal : ''); R.setAttribute('data-sub', SUB);
    await ready(); if (my !== seq) return;
    if (!G.o) G.o = { go: window.RD3O.go, step: window.RD3O.step, pov: window.__rdPovFn };
    if (look === 'editorial') { if (!G.e) { await edScript(); G.e = { go: window.__rdGo, step: window.__rdStep, pov: window.__rdPovFn }; } if (window.RD3O.off) window.RD3O.off(); }
    if (my !== seq) return;
    const g = look === 'editorial' ? G.e : G.o; window.__rdGo = g.go; window.__rdStep = g.step; window.__rdPovFn = g.pov;
    try { g.go(); if (g.pov && ISX.view === 'map' && !quiet) ISX.globe.pointOfView(g.pov(), ISX.reduce ? 0 : 700); } catch (e) {}
    setTimeout(() => { try { window.dispatchEvent(new Event('resize')); ISX.relabel && ISX.relabel(); } catch (e) {} window.dispatchEvent(new CustomEvent('rd3-look', { detail: { look, pal } })); }, 300);
  }
  /* the reader moved: the look's framing, colour and key follow the page's own step */
  function follow() { let last = null; setInterval(() => { if (!window.ISX || !ISX.globe) return; const k = ISX.view + ':' + ISX.step; if (k === last) return; const first = last === null; last = k;
    if (shown !== null && eff() !== shown) { apply(look, pal, true); return; }
    try { window.__rdStep && window.__rdStep(); } catch (e) {} window.dispatchEvent(new CustomEvent('rd2-step', { detail: k }));
    if (!first && ISX.view === 'map' && window.__rdPovFn) setTimeout(() => { try { ISX.globe.pointOfView(window.__rdPovFn(), ISX.reduce ? 0 : 900); } catch (e) {} }, 60); }, 200); }

  /* ---- the control ---- */
  let ctl = null, live = null, phb = null, php = null;
  const NOTE = 'Editorial covers the Circuit and The order; this tab shows Original.';
  const label = () => (look === 'editorial' ? 'Look: Editorial, ' + byName(pal)[2].toLowerCase() : 'Look: Original') + (look === 'editorial' && eff() === 'original' ? '. ' + NOTE : '');
  const say = () => { if (live) { live.textContent = ''; setTimeout(() => { live.textContent = label(); }, 30); } };
  function build(where, phone) {
    const w = document.createElement('div'); w.className = 'rd3-lk' + (phone ? ' ph' : ''); w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Look of the dashboard');
    w.innerHTML = '<span class="lk-l" aria-hidden="true">Look</span><span class="lk-seg"><button type="button" data-l="original">Original</button><button type="button" data-l="editorial">Editorial</button></span>'
      + '<span class="lk-pal" role="radiogroup" aria-label="Editorial palette">' + PALS.map(p => `<button type="button" role="radio" data-p="${p[0]}" title="${p[2]}" aria-label="${p[2]}"><i style="background:${p[3]};box-shadow:inset 0 0 0 4px ${p[3]}, inset 0 0 0 9px ${p[4]}"></i></button>`).join('') + '</span>'
      + (phone ? '<span class="lk-note" hidden>' + NOTE + '</span>' : '');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) apply(b.dataset.l); if (b.dataset.p) apply('editorial', b.dataset.p); });
    w.addEventListener('keydown', e => { const r = e.target.closest('[role=radio]'); if (!r || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault();
      const all = [...w.querySelectorAll('[role=radio]')], i = all.indexOf(r), n = all[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? all.length - 1 : 1)) % all.length]; n.focus(); apply('editorial', n.dataset.p); });
    where(w); return w; }
  function sync() { document.querySelectorAll('.rd3-lk').forEach(w => {
      w.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === look)));
      const ed = look === 'editorial'; w.classList.toggle('ed', ed);
      w.querySelectorAll('[data-p]').forEach(b => { const on = ed && b.dataset.p === pal; b.setAttribute('aria-checked', String(on)); b.tabIndex = ed ? (on ? 0 : -1) : -1; b.hidden = !ed; });
      const n = w.querySelector('.lk-note'); if (n) n.hidden = !(ed && eff() === 'original'); });
    if (phb) phb.setAttribute('aria-label', label() + '. Change the look'); if (dkb) dkb.setAttribute('aria-label', label() + '. Change the look'); }
  const ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
  let dkb = null, opener = null;
  function openSheet(btn, below) { const open = php.hidden; if (!open) { closeSheet(true); return; } opener = btn; php.hidden = false; php.classList.toggle('dk', below); btn.setAttribute('aria-expanded', 'true');
    const r = btn.getBoundingClientRect(); if (below) { php.style.top = Math.round(r.bottom + 8) + 'px'; php.style.left = Math.round(r.left) + 'px'; php.style.right = 'auto'; } else { php.style.top = Math.round(r.top) + 'px'; php.style.right = Math.round(innerWidth - r.left + 10) + 'px'; php.style.left = 'auto'; }
    const f = php.querySelector('[aria-pressed=true]'); if (f) f.focus(); }
  function closeSheet(refocus) { if (!php || php.hidden) return; php.hidden = true; if (opener) { opener.setAttribute('aria-expanded', 'false'); if (refocus) opener.focus(); } }
  function mount() {
    const k = document.querySelector('#isx-root .kicker .kl') || document.querySelector('#isx-root .kicker');
    if (k && !ctl) { ctl = build(w => { const s = document.getElementById('isx-storyb'); if (s && s.parentNode) s.parentNode.insertBefore(w, s.nextSibling); else k.appendChild(w); }, false);
      /* narrower windows: the same control folds into one round button (“Look”) that opens the choices under it */
      dkb = document.createElement('button'); dkb.type = 'button'; dkb.className = 'rd3-lkb'; dkb.setAttribute('aria-expanded', 'false'); dkb.innerHTML = ICON + '<span>Look</span>'; ctl.parentNode.insertBefore(dkb, ctl.nextSibling);
      dkb.addEventListener('click', ev => { ev.stopPropagation(); openSheet(dkb, true); }); }
    if (!live) { live = document.createElement('span'); live.className = 'rd3-vh'; live.setAttribute('aria-live', 'polite'); root().appendChild(live); }
    const tr = document.getElementById('isx-trays');
    if (tr && !phb) { phb = document.createElement('button'); phb.type = 'button'; phb.className = 'ph-ib rd3-phb'; phb.setAttribute('aria-expanded', 'false');
      phb.innerHTML = ICON;
      tr.appendChild(phb);
      phb.addEventListener('click', ev => { ev.stopPropagation(); openSheet(phb, false); }); }
    if (!php) { php = build(w => root().appendChild(w), true); php.hidden = true;
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && php && !php.hidden) closeSheet(true); });
      document.addEventListener('pointerdown', e => { if (php && !php.hidden && !e.target.closest('.rd3-lk.ph, .rd3-lkb, .rd3-phb')) closeSheet(false); }, true); }
    sync(); }
  const css = BUN && BUN['look.css']; if (css) { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  window.RD3LOOK = { apply, get look() { return look; }, get pal() { return pal; }, PALS };
  /* before the first paint: the attributes, so Original's or Editorial's rules hold from the start */
  const early = setInterval(() => { const R = root(); if (!R) return; clearInterval(early); R.setAttribute('data-look', look); R.setAttribute('data-pal', look === 'editorial' ? pal : ''); R.setAttribute('data-sub', SUB); if (look === 'editorial') { const o = oSheet(); if (o) o.media = 'not all'; edSheet(true); } }, 20);
  const boot = setInterval(() => { if (!root() || !document.querySelector('#isx-root .kicker')) return; clearInterval(boot); mount(); apply(look, pal, true); follow();
    setInterval(() => { if (!document.contains(ctl) || (document.getElementById('isx-trays') && !document.contains(phb))) { if (!document.contains(ctl)) { ctl = null; if (dkb) dkb.remove(); dkb = null; } phb = phb && document.contains(phb) ? phb : null; mount(); } }, 1500); }, 100);
})();
