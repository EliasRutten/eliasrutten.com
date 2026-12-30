/* The asks (27 Dec 2026): the sign-up form never opens by itself, and nothing says “Partly paid” (Elias, 29 Dec). assets/read.js, read.css.
   Usage: node tools/read-check.js [origin]   (default http://127.0.0.1:8731; start `python3 -m http.server 8731` at the repo root first).
   At four sizes: the end of the loop, T. Bill's last page, the story's end: no form on screen, one small “Subscribe” that lies over no other
   control; a press opens the form whole in the window; ×, Escape and a press outside close it. No “Partly paid” on any page. */
const { chromium } = require('playwright');
const O = process.argv[2] || 'http://127.0.0.1:8731'; let pass = 0, fail = 0;
const ok = (n, c, i) => { c ? pass++ : fail++; console.log((c ? '  ok   ' : '  FAIL ') + n + (!c && i !== undefined ? ' :: ' + JSON.stringify(i).slice(0, 500) : '')); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errs = [];
  for (const [w, h] of [[1366, 768], [1160, 727], [390, 844], [360, 740]]) { const S = `${w} × ${h} · `;
    const open = async (url, ls) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 761, isMobile: w < 761, reducedMotion: 'reduce' });
      await c.route(/umami\.(is|dev)|substack\.com/, r => r.fulfill({ status: 200, contentType: /script\.js/.test(r.request().url()) ? 'application/javascript' : 'text/html', body: '' })); await c.addInitScript(l => { try { for (const k in l) localStorage.setItem(k, l[k]); } catch (e) {} }, ls || {});
      const p = await c.newPage(); p.on('pageerror', e => errs.push(url + ' ' + String(e).slice(0, 160))); await p.goto(O + url, { waitUntil: 'load' }); return p; };
    const labels = async (p, where) => ok(S + where + ': no “Partly paid” (Elias, 29 Dec)', !(await p.evaluate(() => /partly paid/i.test(document.body.textContent))));
    const ask = async (p, where, sel) => {
      ok(S + where + ': no form by itself', !(await p.$('.rd-card, .rd-embed')));
      const lie = await p.evaluate(s => { const L = [...document.querySelectorAll(s)].filter(e => e.getClientRects().length), e = L[0]; if (!e) return 'none'; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (L.length > 1) return 'more than one'; if (t !== e && !e.contains(t)) return 'covered by ' + (t && (t.id || t.className)); return [...document.querySelectorAll('button, a, h2, h3')].filter(x => x !== e && !x.contains(e) && !e.contains(x) && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && !x.closest('[hidden], [inert]')).filter(x => { const q = x.getBoundingClientRect(), y = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return (y === x || x.contains(y)) && q.left < r.right - 2 && q.right > r.left + 2 && q.top < r.bottom - 2 && q.bottom > r.top + 2; }).filter(x => { if (!/^H/.test(x.tagName)) return true; const g = document.createRange(); g.selectNodeContents(x); return [...g.getClientRects()].some(q => q.left < r.right - 2 && q.right > r.left + 2 && q.top < r.bottom - 2 && q.bottom > r.top + 2); }).map(x => x.id || x.textContent.slice(0, 20)); }, sel);
      ok(S + where + ': one small “Subscribe”, on nothing', Array.isArray(lie) && !lie.length, lie);
      const press = () => p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length)[0].click(), sel), up = () => p.$('.rd-card');
      await press(); const box = await p.evaluate(() => { const c = document.querySelector('.rd-card'); if (!c) return null; const r = c.getBoundingClientRect(); return [r.left >= 0, r.top >= 0, r.right <= innerWidth, r.bottom <= innerHeight, !!c.querySelector('iframe')]; });
      ok(S + where + ': a press opens it, whole in the window', box && box.every(Boolean), box);
      await p.click('.rd-card .rd-x'); const a = !(await up()); await press(); await p.keyboard.press('Escape'); const c = !(await up()); await press(); await p.mouse.click(3, h / 2); const d = !(await up()); ok(S + where + ': ×, Escape and a press outside close it', a && c && d, [a, c, d]); };
    let p = await open('/imperial-stack/?map', { 'isx-intro': 'toured', 'isx-enter-fin': '1' }); await p.waitForFunction(() => window.ISX && ISX.booted && ISX.tbill); await p.waitForTimeout(1500); await labels(p, 'the Circuit');
    await p.evaluate(() => { ISX.setStep(10); ISX.stepBy(1); }); await p.waitForTimeout(1500); await ask(p, 'the end of the loop', '#rd-ring');
    await p.evaluate(() => ISX.setView('fin')); await p.waitForTimeout(1200); ok(S + 'the button leaves with the loop', !(await p.$('#rd-ring')));
    await p.evaluate(() => { const T = ISX.tbill; T.start(0, true); T.start(T.seq.findIndex(q => q.end), true); }); await p.waitForTimeout(1500); await ask(p, 'T. Bill’s last page', '.tb-pick .rd-sub'); await labels(p, 'T. Bill’s last page');
    await p.evaluate(() => document.querySelector('.tb-pick .rd-sub').click()); ok(S + 'the Machinery keeps coffee, reminder and the newest piece in the same pop-up', await p.evaluate(() => { const c = document.querySelector('.rd-card'); return !!c.querySelector('[data-remind]') && !!c.querySelector('[href*="buymeacoffee"]') && !!c.querySelector('[href*="ai-is-ending"]'); })); await p.keyboard.press('Escape');
    for (const v of ['profit', 'story', 'arm']) { await p.evaluate(v => ISX.setView(v), v); await p.waitForTimeout(1200); await labels(p, v); } await p.context().close();
    p = await open('/imperial-stack/story/?start'); await p.waitForFunction(() => window.__ready === true, null, { timeout: 90000 }); await p.waitForTimeout(800); if (w < 761) await p.evaluate(() => { const x = [...document.querySelectorAll('#start button')].find(e => /About this map/.test(e.textContent)); if (x) x.click(); }); await p.waitForTimeout(500); await labels(p, 'the introduction screen');
    await p.evaluate(() => { __begin(); __jump(__meta().units - 1); }); await p.waitForTimeout(3500); await ask(p, 'the story’s end', '#endcard a[href*="subscribe"]'); await p.context().close();
    p = await open('/'); await p.waitForTimeout(1500); await labels(p, 'the homepage'); await p.context().close(); }
  ok('no page errors', !errs.length, errs); await b.close(); console.log(`\n${pass} ok, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
