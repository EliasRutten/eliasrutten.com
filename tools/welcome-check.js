/* The first visit to the Circuit (27 Dec 2026, round first-visit): the one-minute opening that replaced the tour. v2/welcome.js, welcome.css.
   Usage: node tools/welcome-check.js [baseUrl] [--only=1,2,…]   1 the bare map and the start · 2 the five moments, the clock, the keys · 3 the two choices ·
   4 leaving, the key, playing it again, the deep link's offer · 5 every size: nothing scrolls, nothing is cut · 6 reduced motion, no WebGL, blocked storage ·
   7 the opening screen's main button leads through it (29 Dec 2026) · 8 the plain address opens on the thesis (30 Dec 2026).
   Start `python3 -m http.server 8731` at the repo root first. Run it alone. Exits 1 on a failed check. */
const { chromium } = require('playwright');
const base = (process.argv.slice(2).find(a => !a.startsWith('--')) || 'http://127.0.0.1:8731/imperial-stack/').replace(/\?.*$/, '');
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean).map(Number), want = n => !only.length || only.includes(n);
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (info !== undefined ? ' :: ' + JSON.stringify(info).slice(0, 600) : '')); } };
const HELD = ['#isx-cmd', '#isx-tabs', '#isx-legbox', '#isx-zoom', '#isx-resbar', '#isx-strip', '#isx-trays', '#isx-dock', '#isx-help', '#rd-btn'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errors = [];
  const page = async (hash = '#circuit', o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 1366, height: o.h || 768 }, reducedMotion: o.rm ? 'reduce' : 'no-preference', hasTouch: !!o.touch, isMobile: !!o.touch });
    await c.route(/umami\.(is|dev)|substack\.com/, r => r.fulfill({ status: 200, contentType: /script\.js/.test(r.request().url()) ? 'application/javascript' : 'text/html', body: '' }));
    await c.addInitScript(([ls, block, nogl]) => {
      if (block) { try { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }); } catch (e) {} }
      if (nogl) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/i.test(t) ? null : g.call(this, t, ...a); }; }
      if (block) return; try { if (sessionStorage.getItem('wl-set')) return; sessionStorage.setItem('wl-set', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); } catch (e) {}
    }, [o.ls || {}, !!o.block, !!o.nogl]);
    const p = await c.newPage(); p.on('pageerror', e => errors.push(hash + ': ' + String(e).slice(0, 200)));
    await p.goto(base + hash, { waitUntil: 'load' }); await p.waitForFunction(raw => raw ? window.__ready : window.ISX && ISX.booted && ISX.welcome, !!o.raw, { timeout: 90000 }); return p;
  };
  const done = p => p.context().close(), W = p => p.evaluate(() => ({ state: ISX.welcome.state, at: ISX.welcome.at, staged: ISX.welcome.staged, paused: ISX.welcome.paused, view: ISX.view, step: ISX.step, key: (() => { try { return localStorage.getItem('isx-intro'); } catch (e) { return 'blocked'; } })() }));
  const film = async p => { await p.waitForFunction(() => ISX.welcome.state === 'film', null, { timeout: 60000 }).catch(() => 0); return W(p); };
  const seen = (p, sels) => p.evaluate(L => L.filter(q => { const e = document.querySelector('#isx-root ' + q) || document.querySelector(q); if (!e) return false; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 0 && c.visibility !== 'hidden' && +c.opacity > 0; }), sels);
  const out = p => p.waitForFunction(() => ISX.welcome.state === 'done', null, { timeout: 6000 }).then(() => p.waitForTimeout(1000), () => 0);

  if (want(1)) { console.log('1 · the bare map, and the start');
    const p = await page(); ok('a first visit opens on the bare map', (await W(p)).staged && !(await seen(p, HELD)).length, await seen(p, HELD));
    const s = await film(p); ok('after the fly-in the first moment is there, by itself', s.state === 'film' && s.at === 1 && !s.paused, s);
    ok('the interface waits; the title and the way home stay', !(await seen(p, HELD)).length && (await seen(p, ['.brand'])).length === 1);
    ok('the globe is not to be dragged during the opening', await p.evaluate(() => getComputedStyle(document.getElementById('isx-globe')).pointerEvents) === 'none');
    ok('the address is untouched', /#circuit$/.test(p.url()), p.url()); await done(p); }

  if (want(2)) { console.log('2 · the five moments');
    const p = await page(); await film(p); await p.evaluate(() => ISX.welcome.pause(true));
    const M = await p.evaluate(() => ISX.welcome.moments); ok('five moments, each with a line, a sentence and a figure', M.length === 5 && M.every(m => m.h && m.p && /\d/.test(m.f) && m.u), M);
    ok('no moment is longer than its twelve seconds allow (45 words)', M.every(m => (m.h + ' ' + m.p + ' ' + m.u).split(/\s+/).length <= 50), M.map(m => (m.h + ' ' + m.p + ' ' + m.u).split(/\s+/).length));
    ok('the figures are the map’s own live row and steps', await p.evaluate(() => { const L = id => ISX.live.resbar.find(r => r.id === id).v, m = ISX.welcome.moments, v = f => typeof f === 'function' ? f() : f; return m[0].f === v(ISX.steps[1].fig) && m[1].f === L('capex') && m[2].f === v(ISX.steps[0].fig) && m[3].f === L('off') && +m[4].f === Object.values(ISX.data.CTY).filter(c => c.pax).length + 1; }));
    const arcs = []; for (let i = 1; i <= 5; i++) { await p.evaluate(n => ISX.welcome.go(n), i); await p.waitForTimeout(500); arcs.push(await p.evaluate(() => [...new Set(ISX.globe.arcsData().map(a => a.from + '>' + a.to))])); }
    const has = (a, r) => a.some(x => r.test(x)), RE = { rent: /^R_.*>PLAT/, build: /^PLAT>/, back: /[A-Z]{3}>NYC/, dc: /^DC>NYC/ };
    ok('the loop is built up: rents, then orders, then what comes back, then Washington; nothing goes', arcs.every((a, i) => ['rent', 'build', 'back', 'dc'].every((k, n) => has(a, RE[k]) === (i >= n))), arcs);
    await p.evaluate(() => ISX.welcome.go(1)); const K = async k => { await p.keyboard.press(k); await p.waitForTimeout(150); return W(p); };
    ok('→ next, ← back, Enter next', (await K('ArrowRight')).at === 2 && (await K('ArrowLeft')).at === 1 && (await K('Enter')).at === 2);
    ok('P plays and pauses', !(await K('p')).paused && (await K('p')).paused); ok('the map’s own step has not moved', (await W(p)).step === 0);
    await p.click('[data-fm="3"]'); ok('a press on a bar goes to that moment', (await W(p)).at === 4);
    await p.evaluate(() => { ISX.welcome.go(1); ISX.welcome.pause(false); });
    const run = await p.evaluate(async () => { const o = []; for (let i = 0; i < 5; i++) { const a = document.querySelector('.fv-bars .is-now i i').getAnimations()[0]; o.push(a.effect.getTiming().duration); a.currentTime = a.effect.getTiming().duration - 50; await new Promise(r => setTimeout(r, 400)); } return [o, ISX.welcome.state]; });
    ok('left alone it plays: five times 12 seconds, then the doors', run[0].join() === '12000,12000,12000,12000,12000' && run[1] === 'doors', run); await done(p); }

  if (want(3)) { console.log('3 · the two choices');
    const at = async () => { const p = await page(); await film(p); await p.evaluate(() => ISX.welcome.doors()); await p.waitForTimeout(300); return p; };
    let p = await at(); ok('two choices: get guided, explore on my own', (await p.$$eval('.fv-doors .fv-door', L => L.map(e => e.dataset.fd))).join() === 'max,own');
    ok('the opening counts as seen', (await W(p)).key === 'toured'); await p.keyboard.press('ArrowLeft'); ok('← goes back to the fifth moment', (await W(p)).at === 5); await p.evaluate(() => ISX.welcome.doors());
    await p.click('.fv-own'); await p.waitForTimeout(300); ok('“Explore on my own” asks first: four questions and the map', (await W(p)).state === 'doors' && (await p.$$eval('.fv-qu', L => L.map(e => e.dataset.fq))).join() === 'profit,fin,story,arm'); await p.keyboard.press('ArrowLeft'); ok('← goes back to the two choices', await p.isVisible('.fv-own')); await p.click('.fv-own'); await p.click('[data-fa="map"]'); await out(p); let s = await W(p); ok('“Explore on my own”: the whole map, on the overview', s.state === 'done' && !s.staged && s.view === 'map' && s.step === 0 && (await seen(p, HELD)).length >= 9, [s, await seen(p, HELD)]);
    ok('the globe is the reader’s again, in its own place', await p.evaluate(() => { const g = document.getElementById('isx-globe'); return getComputedStyle(g).pointerEvents !== 'none' && !g.style.top && !ISX.welcome.film && ISX.globe.arcsData().length > 20; })); await done(p);
    for (const v of ['profit', 'fin', 'story', 'arm']) { p = await at(); await p.click('.fv-own'); await p.click(`[data-fq="${v}"]`); await p.waitForFunction(v => ISX.view === v, v, { timeout: 8000 }).catch(() => 0); await p.waitForTimeout(900); const t = await W(p); ok('a question opens its tab · ' + v, t.view === v && !t.staged && await p.evaluate(() => document.getElementById('isx-fv').hidden), t); await done(p); }
    p = await at(); await p.click('.fv-max'); await p.waitForURL(/\/story\//, { timeout: 15000 }); await p.waitForFunction(() => window.__ready && !document.body.classList.contains('prestart'), null, { timeout: 90000 }).catch(() => 0); await p.waitForTimeout(1200);
    ok('“Let Max take you through it” begins the story at once, without the start screen', await p.evaluate(() => !document.body.classList.contains('prestart') && !document.documentElement.classList.contains('st-go') && !/begin/.test(location.href))); await done(p); }

  if (want(4)) { console.log('4 · leaving, and coming back');
    let p = await page(); await film(p); await p.click('.fv-ctl .fv-skip'); await out(p); let s = await W(p); ok('“Skip to the map” brings in the whole map', s.state === 'done' && !s.staged && s.key === 'toured' && (await seen(p, HELD)).length >= 9, s);
    await p.reload(); await p.waitForFunction(() => window.ISX && ISX.booted && ISX.welcome); await p.waitForTimeout(1500); ok('it does not come back', (await W(p)).state === 'off');
    await p.click('#isx-helpb'); await p.click('#isx-tourb'); s = await film(p); ok('“Watch the opening” in the “?” menu plays it again', s.state === 'film' && s.at === 1 && s.staged, s); await p.keyboard.press('Escape'); await out(p); ok('Escape leaves', (await W(p)).state === 'done'); await done(p);
    p = await page('#circuit', { ls: { 'imperial-stack:story': '{"finished":"2026-12-27"}' } }); await p.waitForTimeout(1500); ok('not for a reader who has finished Max’s story', (await W(p)).state === 'off'); await done(p);
    p = await page('#circuit/03'); await p.waitForTimeout(2000); ok('a link into the map gets one line that offers it', /New here\?\s*See the argument in one minute/.test(await p.evaluate(() => (document.getElementById('isx-wlban') || {}).textContent || '')) && (await W(p)).state === 'off'); await p.click('[data-wb="go"]'); ok('and plays it', (await film(p)).state === 'film'); await done(p); }

  if (want(5)) { console.log('5 · every size');
    for (const [w, h] of (process.argv.find(a => a.startsWith('--size=')) ? [process.argv.find(a => a.startsWith('--size=')).slice(7).split('x').map(Number)] : [[1366, 768], [1160, 727], [390, 844], [360, 740], [390, 664], [360, 640], [360, 560], [1024, 600], [1536, 864], [1920, 1080], [768, 1024], [844, 390]])) {
      const p = await page('#circuit', { w, h, touch: w < 761 || h < 400, rm: true }); await film(p); const bad = [];
      for (let i = 1; i <= 7; i++) { if (i === 7) await p.click('.fv-own'); else if (i > 1) await p.evaluate(() => ISX.welcome.next()); await p.waitForTimeout(250);
        bad.push(...await p.evaluate(i => { const o = [], I = document.querySelector('.fv-in'), r = I.getBoundingClientRect(), hud = document.querySelector('#isx-root .hud-top').getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.top < hud.bottom - 1) o.push([i, 'panel', Math.round(r.top), Math.round(r.bottom), Math.round(hud.bottom), innerHeight]); if (I.scrollHeight > I.clientHeight + 1) o.push([i, 'scrolls', I.scrollHeight, I.clientHeight]); if (scrollY) o.push([i, 'page scrolled']);
          I.querySelectorAll('h2, p, button, a, b, small, .fv-dt span').forEach(e => { if (e.closest('.fv-size') || !e.getClientRects().length) return; const q = e.getBoundingClientRect(); if (q.left < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1) o.push([i, 'outside', e.textContent.slice(0, 20)]); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') o.push([i, 'cut', e.textContent.slice(0, 20)]); if (e.matches('button, a')) { const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (!e.contains(t) && !e.disabled) o.push([i, 'covered', e.textContent.slice(0, 20)]); if (matchMedia('(pointer: coarse)').matches && q.height < 26) o.push([i, 'small', e.getAttribute('aria-label') || e.textContent, Math.round(q.height)]); } }); return o; }, i)); }
      ok(`${w} × ${h}: seven screens, nothing scrolls, nothing is cut or covered`, !bad.length, bad); await done(p); } }

  if (want(6)) { console.log('6 · reduced motion, no 3D, blocked storage');
    let p = await page('#circuit', { rm: true }); await film(p); await p.waitForTimeout(700); ok('reduced motion: nothing plays by itself, no Pause button', await p.evaluate(() => !document.querySelector('.fv-bars .is-now i i').getAnimations().length && document.querySelector('[data-fa="pause"]').hidden)); await p.keyboard.press('ArrowRight'); ok('… and Next works', (await W(p)).at === 2); await done(p);
    p = await page('#circuit', { nogl: true }); let s = await film(p); ok('without 3D the words still run, to the doors', s.state === 'film'); await p.evaluate(() => { for (let i = 0; i < 5; i++) ISX.welcome.next(); }); ok('… doors', (await W(p)).state === 'doors'); await p.click('.fv-own'); await p.click('[data-fa="map"]'); await out(p); ok('… and out', (await W(p)).state === 'done'); await done(p);
    p = await page('#circuit', { block: true }); s = await film(p); ok('with storage blocked it plays and can be left', s.state === 'film'); await p.keyboard.press('Escape'); await out(p); ok('… left', (await W(p)).state === 'done'); await done(p); }
  if (want(7)) { console.log('7 · Max’s box on the opening screen');
    const story = async (o = {}) => { const p = await page('story/?start', Object.assign({ raw: true }, o)); await p.waitForTimeout(2500); return p; };
    const running = p => p.waitForFunction(() => window.__ready && !document.body.classList.contains('prestart'), null, { timeout: 90000 }).then(() => /\/story\//.test(p.url()), () => false);
    for (const [w, h] of [[1366, 768], [390, 844]]) { const p = await story({ w, h, touch: w < 761 });
      ok(`${w}: the line under the box says the argument comes first`, /argument first/.test(await p.textContent('#sd-story-m')));
      await p.click('#sbegin'); await p.waitForURL(/#circuit$/, { timeout: 15000 }); await p.waitForFunction(() => window.ISX && ISX.welcome); const s = await film(p); ok(`${w}: a first visitor's press opens the argument`, s.state === 'film' && s.at === 1, s);
      await p.click('.fv-ctl .fv-skip'); await p.waitForTimeout(400); ok(`${w}: Skip goes to the two choices, not the map`, (await W(p)).state === 'doors');
      await p.click('.fv-max'); await p.waitForURL(/story/); ok(`${w}: Max’s door begins the story`, await running(p)); await done(p); }
    let p = await story(); await p.keyboard.press('Enter'); await p.waitForURL(/#circuit$/, { timeout: 15000 }).catch(() => 0); ok('Enter on the opening screen does the same', /#circuit$/.test(p.url()), p.url()); await done(p);
    for (const ls of [{ 'isx-intro': 'toured' }, { 'imperial-stack:story': '{"finished":"2026-12-27"}' }]) { p = await story({ ls }); await p.click('#sbegin'); ok('who has seen it goes straight to Max · ' + Object.keys(ls)[0], await running(p)); await done(p); } }
  if (want(8)) { console.log('8 · the front (30 Dec 2026): the plain address opens on the thesis');
    const inFilm = async p => { const s = await film(p); return s.state === 'film' && s.at === 1; };
    for (const ls of [{}, { 'isx-intro': 'toured' }, { 'imperial-stack:story': '{"finished":"2026-12-27"}' }]) { const p = await page('', { ls }); ok('the plain address opens on the first moment · ' + (Object.keys(ls)[0] || 'first visit'), await inFilm(p), p.url());
      ok('the guided thesis is a quiet line under the moment', /^Prefer a guide\? Take the whole thesis with Max$/.test(await p.textContent('.fv-guide')) && /^It starts with what the world pays\./.test(await p.textContent('.fv-now')));
      await p.click('.fv-ctl .fv-skip'); await p.waitForTimeout(400); ok('Skip goes to the two choices', (await W(p)).state === 'doors'); await p.click('.fv-own'); await p.click('[data-fa="map"]'); await out(p); ok('“Explore on my own” leaves the map, and a reload stays on it', /#circuit$/.test(p.url()), p.url());
      await p.reload(); await p.waitForFunction(() => window.ISX && ISX.booted && ISX.welcome); await p.waitForTimeout(1200); ok('… reloaded', (await W(p)).state === 'off'); await done(p); }
    let p = await page('story/'); ok('the story’s plain address opens on the thesis too', /imperial-stack\/$/.test(p.url()) && await inFilm(p), p.url());
    await p.click('.fv-guide'); await p.waitForURL(/story/); ok('the quiet line begins the guided thesis', await p.waitForFunction(() => window.__ready && !document.body.classList.contains('prestart'), null, { timeout: 90000 }).then(() => true, () => false));
await p.reload(); await p.waitForURL(/imperial-stack\/$/, { timeout: 15000 }).catch(() => 0); ok('a reload of the story opens on the thesis', /imperial-stack\/$/.test(p.url()), p.url()); await done(p);
    p = await page('', { ls: { 'isx-intro': 'off' } }); await p.waitForTimeout(1200); ok('“Don’t show this again” opens the map', (await W(p)).state === 'off'); await done(p);
    p = await page('#circuit/03'); await p.waitForTimeout(1200); ok('a link into the map still opens there', (await W(p)).step === 3 && (await W(p)).state === 'off'); await done(p); }
  if (want(9)) { console.log('9 · the prelude (30 Dec 2026): the globe with every flow, three large lines, then the first moment');
    const pre = async p => { await p.waitForFunction(() => ISX.welcome.state === 'pre' || ISX.welcome.state === 'film', null, { timeout: 30000 }); return (await W(p)).state; };
    const line = (p, t) => p.waitForFunction(t => { const e = document.querySelector('.fv-pre p'); return e.classList.contains('on') && e.textContent.includes(t); }, t, { timeout: 30000 }).then(() => p.waitForTimeout(1200)).then(() => true, () => false);
    for (const [w, h] of [[1366, 768], [390, 844], [360, 560], [844, 390], [1024, 600]]) { const p = await page('', { w, h, touch: w < 761 || h < 400, rm: w === 1024 }); const s = await pre(p);
      const box = () => p.evaluate(() => { const r = document.querySelector('.fv-pre p').getBoundingClientRect(), n = document.querySelector('.fv-pre .fv-next').getBoundingClientRect(), o = r.right > n.left && r.bottom > n.top; return r.left >= 0 && r.right <= innerWidth && r.top > 50 && r.bottom < innerHeight && n.bottom <= innerHeight && !o ? 'ok' : [r.left, r.top, r.right, r.bottom, n.top]; });
      ok(`${w} × ${h}: the first line, whole, over every flow`, s === 'pre' && await line(p, 'This is what our global monetary and trading system looks like') && await box() === 'ok' && await p.evaluate(() => ISX.globe.arcsData().length > 40), [s, await box()]);
      ok(`${w} × ${h}: then the second`, await line(p, 'it now runs on artificial intelligence') && await box() === 'ok', await box());
      ok(`${w} × ${h}: then the third`, await line(p, 'to a single bet on AI') && await box() === 'ok', await box());
      const f = await film(p); await p.waitForTimeout(1800); ok(`${w} × ${h}: then the first moment, the globe back in its place`, f.at === 1 && await p.evaluate(() => document.querySelector('.fv-pre').hidden && getComputedStyle(document.getElementById('isx-globe')).transform === 'none' && getComputedStyle(document.querySelector('.fv-in')).opacity === '1'), f); await done(p); }
    let p = await page(''); await pre(p); await p.click('.fv-pre .fv-skip'); await p.waitForTimeout(400); ok('Skip goes to the two choices', (await W(p)).state === 'doors'); await p.waitForTimeout(9000); ok('… and nothing of the prelude comes after it', (await W(p)).state === 'doors'); await done(p);
    p = await page(''); await pre(p); for (let i = 0; i < 7 && (await W(p)).state === 'pre'; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); } ok('→ goes through it by hand', (await W(p)).state === 'film' && (await W(p)).at === 1, await W(p)); await done(p); }
  ok('no page errors', !errors.length, errors); await b.close(); console.log(`\n${pass} ok, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
