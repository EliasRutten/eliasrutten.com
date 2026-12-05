/* RD-2 · looks on the real page, for the test build only (not loaded by the live page). Sets data-look and data-pal on #isx-root, loads the
   look's stylesheet and globe settings, and keeps the step colour, the camera and the frame round the globe in step when the reader moves.
   Chosen by ?look= (3, 4a, 4b, 4c, 4d, 1, 5, 6, live) or by the lab's menu; remembered in localStorage. Switching a look does not reload
   the globe; going back to “live” reloads the page once, because the globe's own drawing is wrapped. */
(function () {
  const BASE = (document.currentScript && document.currentScript.src.replace(/look\.js.*$/, '')) || '/imperial-stack/v2/rd2/';
  const LOOKS = [['3', 'Cinematic'], ['4a', 'Editorial · warm paper'], ['4b', 'Editorial · claret and ink'], ['4c', 'Editorial · slate teal'], ['4d', 'Editorial · ink and salmon'], ['1', 'The story’s device'], ['5', 'Bridge'], ['6', 'Strategy table'], ['live', 'Today’s map']];
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const q = new URLSearchParams(location.search);
  let cur = null, link = null;
  const root = () => document.getElementById('isx-root');
  const BUN = window.RD2BUNDLE || null;   /* the single-file test build carries the looks inside the page */
  const load = src => { const f = src.replace(BASE, '').replace(/\?.*$/, ''); if (BUN && BUN[f] != null) { const s = document.createElement('script'); s.textContent = BUN[f]; document.head.appendChild(s); return Promise.resolve(); }
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); };
  const ready = () => new Promise(res => { const t = setInterval(() => { if (window.ISX && ISX.globe && ISX.booted !== false) { clearInterval(t); res(); } }, 120); });
  let base = null;
  async function apply(name) {
    if (name === 'live') { set('rd2-look', 'live'); if (cur && cur !== 'live') location.reload(); cur = 'live'; return; }
    await ready(); if (!base) base = (async () => { await load(BASE + 'globe.js'); await load(BASE + 'hud.js'); })(); await base;
    const n = name[0], pal = name.slice(1);
    let l; if (BUN && BUN['d' + n + '.css'] != null) { l = document.createElement('style'); l.textContent = BUN['d' + n + '.css']; document.head.appendChild(l); }
    else { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'd' + n + '.css'; await new Promise(res => { l.onload = res; l.onerror = res; document.head.appendChild(l); }); }
    if (link) link.remove(); link = l;
    root().setAttribute('data-look', name); root().setAttribute('data-pal', pal);
    await load(BASE + 'd' + n + '.js?' + Date.now());
    const hud = n === '3' || n === '5'; document.querySelectorAll('#isx-globe .rd-hud, #isx-globe .rd-read').forEach(e => { e.style.display = hud ? '' : 'none'; });
    cur = name; set('rd2-look', name);
    setTimeout(() => { try { window.dispatchEvent(new Event('resize')); window.__rdGo && window.__rdGo(); } catch (e) {} window.dispatchEvent(new CustomEvent('rd2-look', { detail: name })); }, 350);
  }
  /* the reader moved to another step: the page flies to its own framing; the look then takes its own, and its colour and readout follow */
  function follow() { let last = null; setInterval(() => { if (!window.ISX || !ISX.globe) return; const k = ISX.view + ':' + ISX.step; if (k === last) return; const first = last === null; last = k;
      if (!cur || cur === 'live') { window.dispatchEvent(new CustomEvent('rd2-step', { detail: k })); return; }
      try { window.__rdStep && window.__rdStep(); } catch (e) {}
      if (!first && ISX.view === 'map' && window.__rdPovFn) { try { ISX.globe.pointOfView(window.__rdPovFn(), ISX.reduce ? 0 : 1050); } catch (e) {} }
      setTimeout(() => { try { ISX.renderGlobe(false); window.RDHUD && (cur[0] === '3' || cur[0] === '5') && window.RDHUD.draw(); } catch (e) {} }, 1150);
      window.dispatchEvent(new CustomEvent('rd2-step', { detail: k })); }, 200); }
  window.RD2LOOK = { LOOKS, apply, get cur() { return cur; }, BASE };
  const first = q.get('look') || get('rd2-look') || (window.RD_LAB ? '3' : 'live');
  if (first !== 'live') apply(first); else cur = 'live';
  follow();
})();
