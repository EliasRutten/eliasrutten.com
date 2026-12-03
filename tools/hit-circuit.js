/* SK-1 (3 Dec 2026), Part D: the story's control check (SJ-11's hit.js and the page's 83-hit.js), run on the Circuit over the same
   27 windows. For every visible control in the Imperial Stack page, on the most seen screens of each tab: its centre is hit by the control
   itself (nothing lies over it), it lies inside the window, no two controls overlap by more than 2 px, and no text in it is cut off
   (an ellipsis made on purpose by the page is allowed only where the control carries the whole text in its title or aria-label).
   Usage: node tools/hit-circuit.js [baseUrl]   Env: ONLY (a regex on the size's name), SCREENS (a regex on the screen's name), OUT (a JSON file)
   Base defaults to http://127.0.0.1:8731/imperial-stack/?map (the plain address opens the story). Exits 1 on any problem. */
const { chromium } = require('playwright'); const fs = require('fs');
const base = process.argv.slice(2).find(a => /^https?:|^file:/.test(a)) || 'http://127.0.0.1:8731/imperial-stack/?map';
const D = [['1280×720', 1280, 720, 1], ['1366×768', 1366, 768, 1], ['1440×900', 1440, 900, 1], ['1536×864', 1536, 864, 1], ['1600×900', 1600, 900, 1],
  ['1920×1080', 1920, 1080, 1], ['1920×1080@125%', 1920, 1080, 1.25], ['1920×1080@150%', 1920, 1080, 1.5], ['2560×1440', 2560, 1440, 1]];
const M = [];
for (const [n, w, h, z] of D) for (const f of [false, true]) M.push([`${n} ${f ? 'full screen' : 'windowed'}`, Math.round(w / z), Math.round((h - (f ? 0 : 88)) / z), z]);
M.push(['Windows 1920×1080 windowed, taskbar', 1920, 947, 1]);
M.push(['bench 1250×1098@175%', 1250, 1098, 1.75], ['bench 1615×1303@150%', 1615, 1303, 1.5], ['phone 390×844', 390, 844, 3], ['phone 360×740', 360, 740, 3], ['phone 430×932', 430, 932, 3], ['phone sideways 844×390', 844, 390, 3]);
const SCREENS = [['circuit 01', '#circuit/01'], ['circuit 04', '#circuit/04'], ['the tour', null, () => ISX.tour.open()], ['the order', null, () => document.getElementById('isx-v-profit').click()],
  ['machinery', null, () => document.getElementById('isx-v-fin').click()], ['firm web', '#circuit/firms'], ['network', null, () => document.getElementById('isx-v-arm').click()], ['arm', null, () => document.getElementById('isx-v-story').click()]];
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, SO = process.env.SCREENS ? new RegExp(process.env.SCREENS) : null;
const RUN = where => {
  const CTRL = 'button, a[href], summary, [role="button"], [role="radio"], [role="tab"], [role="menuitem"], input, select';
  const vis = e => { if (!e || !e.isConnected || e.closest('[hidden], [inert]')) return false; let o = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; o *= +s.opacity; } const r = e.getBoundingClientRect(); return o > .2 && r.width > 1 && r.height > 1; };
  const name = e => { const t = String(e.getAttribute('aria-label') || e.textContent || e.id || e.tagName).replace(/\s+/g, ' ').trim(); return `${e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '')} “${t.slice(0, 26)}”`; };
  const room = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1)) return x; } return null; };
  const titled = (c, e) => { const t = (c.getAttribute('title') || '') + ' ' + (c.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('title') || ''); return t.replace(/\W/g, '').length >= e.textContent.replace(/\W/g, '').length * .8; };
  const clipped = e => { if (!(e instanceof HTMLElement) || !e.clientWidth || !e.textContent.trim()) return false; const s = getComputedStyle(e); if (s.display === 'inline') return false; return e.scrollWidth > e.clientWidth + 1 && (s.overflowX !== 'visible' || s.textOverflow === 'ellipsis' || e.scrollWidth > e.clientWidth + 3); };
  const W = innerWidth, H = innerHeight, out = [], ctl = [];
  const POPS = '[role="dialog"]:not([hidden]), [role="menu"]:not([hidden]), .shpop:not([hidden]), .espop:not([hidden]), .tip:not([hidden])';
  document.querySelectorAll('#isx-root ' + CTRL.split(', ').join(', #isx-root ')).forEach(c => { if (!vis(c) || ctl.includes(c) || c.getAttribute('aria-hidden') === 'true' || c.disabled || getComputedStyle(c).pointerEvents === 'none' || c.closest('details:not([open]) > :not(summary)') || c.closest('svg')) return; ctl.push(c); });
  const check = (c, r) => { const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) { if (!document.scrollingElement || document.scrollingElement.scrollHeight <= H + 1 || r.left < -1 || r.right > W + 1) out.push(`${where}: ${name(c)} runs outside the window (${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)} of ${W}×${H})`); return; }
    const t = document.elementFromPoint(Math.min(Math.max(cx, 0), W - 1), Math.min(Math.max(cy, 0), H - 1)); if (t && t.closest(POPS) && !c.closest(POPS)) return;
    if (!t || !(c === t || c.contains(t) || (t.closest('label') && t.closest('label').contains(c)))) out.push(`${where}: ${name(c)} is covered at its centre by ${t ? name(t) : 'nothing'}`);
    const tx = [c, ...c.querySelectorAll('*')].find(clipped); if (tx && !titled(c, tx)) out.push(`${where}: the text of ${name(c)} is cut off (${tx.scrollWidth} > ${tx.clientWidth} px)`); };
  for (const c of ctl) { const rm = room(c); let r = c.getBoundingClientRect();
    if (rm) { const R = rm.getBoundingClientRect(); if (r.top < R.top - 1 || r.bottom > R.bottom + 1 || r.left < R.left - 1 || r.right > R.right + 1) { const y0 = rm.scrollTop, x0 = rm.scrollLeft; c.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); r = c.getBoundingClientRect(); check(c, r); c.__rr = null; rm.scrollTop = y0; rm.scrollLeft = x0; continue; } }
    if (r.bottom > H + 1 && document.scrollingElement.scrollHeight > H + 1) { c.__rr = null; continue; }   /* the page below the stage scrolls by design (the full picture) */
    c.__rr = r; check(c, r); }
  for (let i = 0; i < ctl.length; i++) for (let j = i + 1; j < ctl.length; j++) { const a = ctl[i], b = ctl[j], A = a.__rr, B = b.__rr; if (!A || !B || a.contains(b) || b.contains(a) || !!a.closest(POPS) !== !!b.closest(POPS)) continue;
    const ow = Math.min(A.right, B.right) - Math.max(A.left, B.left), oh = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (ow > 2 && oh > 2) out.push(`${where}: ${name(a)} and ${name(b)} overlap by ${Math.round(ow)} × ${Math.round(oh)} px`); }
  return { n: ctl.length, problems: [...new Set(out)] };
};
(async () => { const b = await chromium.launch(); const rows = []; let bad = 0;
  for (const [name, W, H, DPR] of M) { if (ONLY && !ONLY.test(name)) continue; const phone = W <= 760;
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, reducedMotion: 'reduce', hasTouch: phone, isMobile: phone });
    await c.addInitScript(() => { try { ['isx-tips-globe', 'isx-tips-sim', 'isx-first', 'isx-insights', 'isx-tour', 'isx-simtour'].forEach(k => localStorage.setItem(k, 'off')); localStorage.setItem('isx-intro', 'off'); localStorage.setItem('isx-intro-off', '1'); localStorage.setItem('isx-way', 'guide'); } catch (e) {} });
    const p = await c.newPage(); await p.route(/umami/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    let n = 0; const probs = [];
    for (const [sn, hash, act] of SCREENS) { if (SO && !SO.test(sn)) continue;
      try { await p.goto(base.replace(/#.*$/, '') + (hash || '#circuit'), { waitUntil: 'load', timeout: 90000 });
        await p.waitForFunction(() => window.ISX && ISX.booted && !document.getElementById('isx-root').classList.contains('booting'), null, { timeout: 90000 }); await p.waitForTimeout(1200);
        if (act) { await p.evaluate(act); await p.waitForTimeout(1800); }
        const r = await p.evaluate(RUN, sn); n += r.n; probs.push(...r.problems); } catch (e) { probs.push(`${sn}: ${String(e).slice(0, 120)}`); } }
    rows.push({ name, W, H, DPR, n, problems: probs }); bad += probs.length; console.log(`${probs.length ? 'FAIL' : 'PASS'} ${name} (${W}×${H}@${DPR}): ${n} controls, ${probs.length} problems${probs.length ? '\n   ' + probs.join('\n   ') : ''}`);
    await c.close(); }
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(rows, null, 1));
  console.log(bad ? `${bad} problems` : 'ALL PASS'); await b.close(); process.exit(bad ? 1 : 0); })();
