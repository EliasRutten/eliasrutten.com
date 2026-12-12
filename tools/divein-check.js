/* BF-1 · the dive-in check. Walks the ways into the map from the story's start screen and from the story, at three windows, and fails if the map
   does not answer afterwards: the globe draws, a drag pans it, a step switch works, a hover-over shows its tip, and no page error was thrown.
   Usage: node tools/divein-check.js [baseUrl]      (needs the site served, e.g. `python3 -m http.server 8731` at the repo root)
   Env:   WIN=phone,laptop,wide (default all) · PATHS=<comma list of path names> (default all) · JSON=<file> to write every result · KEEP=<dir> for a still after each path
          GLOBE_LIB=<globe library file> (default imperial-stack/vendor/globe.gl-2.41.4.min.js, served in place of the CDN) */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8731/imperial-stack/';
const LIB = process.env.GLOBE_LIB || path.join(__dirname, '..', 'imperial-stack', 'vendor', 'globe.gl-2.41.4.min.js');
const WINS = { phone: [390, 844, 2], laptop: [1440, 900, 1], wide: [1920, 1080, 1] };
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const only = (process.env.WIN || Object.keys(WINS).join(',')).split(','), onlyP = process.env.PATHS ? process.env.PATHS.split(',') : null;

/* a fresh visitor in a fresh context: nothing stored, so the first-visit tour and the story's start screen both show */
async function open(b, [W, H, D]) {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: D, isMobile: W < 641, hasTouch: W < 641 });
  await c.route('https://cdn.jsdelivr.net/**', rt => rt.fulfill({ path: LIB, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await c.route(/umami/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.umami={track:function(){}};' }));
  await c.addInitScript(() => {   /* what the page does on its own: contexts made, animation-frame callbacks per second */
    window.__ctx = 0; const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/.test(t)) window.__ctx++; return gc.call(this, t, ...a); };
    /* the graphics context seen from outside: draw calls, and the last camera matrices set (a pan changes them, a flow does not) */
    window.__draws = 0; window.__mat = 0; window.__lostCtx = 0;
    for (const K of ['WebGLRenderingContext', 'WebGL2RenderingContext']) { const P = window[K] && window[K].prototype; if (!P) continue;
      for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = P[f]; if (o) P[f] = function (...a) { window.__draws++; return o.apply(this, a); }; }
      const um = P.uniformMatrix4fv; P.uniformMatrix4fv = function (loc, t, v) { let s = 0; for (let i = 0; i < 16; i++) s += (v[i] || 0) * (i + 1); window.__mat = s; return um.call(this, loc, t, v); }; }
    window.__raf = 0; const rq = window.requestAnimationFrame; window.requestAnimationFrame = function (f) { window.__raf++; return rq.call(window, f); };
  });
  const p = await c.newPage(); p._errs = [];
  p.on('pageerror', e => p._errs.push('PAGE ' + String(e.message || e).slice(0, 160)));
  p.on('console', m => { if (m.type() === 'error' && !/GL Driver|WebGL|GPU stall|umami|Failed to load resource/.test(m.text())) p._errs.push('console ' + m.text().slice(0, 160)); });
  return { c, p };
}

/* does the map answer? Each part is a real input at the real element; a covered element fails the part (Playwright checks the hit target). */
async function mapResponds(p, W) {
  const r = { };
  try { await p.waitForFunction(() => window.ISX && ISX.booted && document.querySelector('#isx-globe canvas'), null, { timeout: 45000 }); r.booted = true; } catch (e) { r.booted = false; return r; }
  await sleep(2500);
  /* 1. the globe draws */
  const fr = () => p.evaluate(() => window.__draws);
  const f0 = await fr(); await sleep(2500); const f1 = await fr(); r.drawCalls = f1 - f0; r.draws = r.drawCalls >= 20;
  r.lost = await p.evaluate(() => { const c = document.querySelector('#isx-globe canvas'); try { const g = c.getContext('webgl2') || c.getContext('webgl'); return g ? g.isContextLost() : null; } catch (e) { return null; } });
  /* what sits on top of the stage's middle: nothing that is not the map's own */
  r.top = await p.evaluate(() => { const g = document.getElementById('isx-globe').getBoundingClientRect(), e = document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2); return e ? (e.id || e.className || e.tagName).toString().slice(0, 40) : null; });
  r.onTop = /canvas/i.test(r.top || '') || /^(isx-globe|isx-stage)$/.test(r.top || '') || !!(await p.evaluate(() => { const g = document.getElementById('isx-globe').getBoundingClientRect(), e = document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2); return e && document.getElementById('isx-globe').contains(e); }));
  /* 2. a drag pans it */
  const pov = () => p.evaluate(() => [window.__mat, 0]);
  await sleep(1500); const v0 = await pov(), g = await p.evaluate(() => { const b = document.getElementById('isx-globe').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await p.mouse.move(g.x, g.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(g.x + i * 14, g.y + i * 6); await sleep(60); } await p.mouse.up(); await sleep(900);
  const v1 = await pov(); r.pan = Math.abs(v1[0] - v0[0]) > 1e-4; r.panBy = +Math.abs(v1[0] - v0[0]).toFixed(4);
  /* 3. the steps: a step switch by the Next button of the loop, and by a tab where the window shows the tabs */
  const st = () => p.evaluate(() => JSON.stringify(ISX.step));
  const s0 = await st();
  try { if (W < 641) { await p.keyboard.press('ArrowRight'); await sleep(900); r.tab = (await st()) !== s0; } else { await p.locator('.rt-nx').first().click({ timeout: 6000 }); await sleep(900); r.tab = (await st()) !== s0; } } catch (e) { r.tab = false; r.tabWhy = String(e.message).split('\n')[0].slice(0, 110); }
  /* 4. a hover-over: a term in the page's words shows its tip */
  if (W < 641) { r.hover = true; r.hoverNote = 'touch window: no hover'; } else try {
    const df = p.locator('dfn.df:visible').first(); await df.hover({ timeout: 6000 }); await sleep(700);
    r.hover = await p.evaluate(() => [...document.querySelectorAll('#isx-tip,.isx-tip,.tip6,#tip6,[role=tooltip]')].some(e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return b.width > 20 && b.height > 10 && s.visibility !== 'hidden' && +s.opacity > .3 && e.textContent.trim().length > 3; }));
  } catch (e) { r.hover = false; r.hoverWhy = String(e.message).split('\n')[0].slice(0, 110); }
  r.errs = p._errs.slice(0, 5); r.ctx = await p.evaluate(() => window.__ctx);
  r.ok = r.booted && r.draws && r.pan && r.tab && r.hover && r.lost !== true && r.onTop && !p._errs.length;
  return r;
}

/* the dive must never leave its layers over a running story, even when the story's start throws (BF-1: the intro stayed over “Count of Palo Alto”) */
async function diveClean(p, throwing) {
  await p.goto(BASE); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500);
  if (throwing) await p.evaluate(() => { HTMLElement.prototype.blur = function () { throw new Error('test: the start throws'); }; });
  await p.click('#sbegin'); await sleep(6500);
  const s = await p.evaluate(() => ({ sdive: !!document.getElementById('sdive'), sland: !!document.getElementById('sland'), diving: document.body.classList.contains('diving') }));
  return Object.assign({ ok: !s.sdive && !s.sland && !s.diving }, s);
}
const PATHS = {
  'story-dive-clean': async () => 'clean',
  'story-dive-throws': async () => 'throws',
  /* from the plain address, which sends a first visit to the story's start screen */
  'dash-dive': async (p, W) => { await p.goto(BASE); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(3000); await p.click('#sopen'); },
  'map-direct': async (p) => { await p.goto(BASE + '?map'); },
  'dash-dive-back-dive': async (p) => { await p.goto(BASE); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); await p.click('#sopen'); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 60000 }); await sleep(2500); await p.goBack(); await sleep(3500); await p.click('#sopen'); },
  'dash-dive-reload': async (p) => { await p.goto(BASE); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); await p.click('#sopen'); await sleep(3500); await p.reload(); },
  'story-end-to-map': async (p) => { await p.goto(BASE); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); await p.click('#sbegin'); await sleep(4000);
    await p.evaluate(() => { location.href = '/imperial-stack/#circuit'; }); },   /* the end of the story hands over with exactly this address (40-director.js, onward at the last unit) */
  'story-then-back-to-map': async (p) => { await p.goto(BASE); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); await p.click('#sbegin'); await sleep(4000); await p.goto(BASE + '?map'); },
  'map-story-back': async (p) => { await p.goto(BASE + '?map'); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 60000 }); await sleep(2500); try { await p.click('.cq', { timeout: 15000 }); } catch (e) { /* no tour */ } await sleep(800); await p.click('#isx-storyb'); await sleep(4500); await p.goBack(); },
  'story-reload-then-dash': async (p) => { await p.goto(BASE); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); await p.click('#sbegin'); await sleep(3500); await p.reload(); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); const o = await p.$('#sopen'); if (o && await o.isVisible()) await o.click(); else await p.goto(BASE + '#circuit'); },
};

(async () => {
  const b = await chromium.launch({ args: ARGS }); const all = []; let fails = 0;
  for (const w of only) for (const [name, run] of Object.entries(PATHS)) {
    if (onlyP && !onlyP.includes(name)) continue;
    const { c, p } = await open(b, WINS[w]); let r;
    try { const kind = (name === 'story-dive-clean' || name === 'story-dive-throws') ? await run(p) : null; if (kind) r = await diveClean(p, kind === 'throws'); else { await run(p, WINS[w][0]); r = await mapResponds(p, WINS[w][0]); } } catch (e) { r = { ok: false, threw: String(e.message).split('\n')[0].slice(0, 200), errs: p._errs.slice(0, 5) }; }
    r.win = w; r.path = name; r.url = p.url().replace(/^https?:\/\/[^/]+/, ''); all.push(r); if (!r.ok) fails++;
    console.log((r.ok ? 'PASS ' : 'FAIL ') + w + ' · ' + name + '  ' + JSON.stringify(r).slice(0, 420));
    if (process.env.KEEP) { try { await p.screenshot({ path: path.join(process.env.KEEP, `${w}-${name}.png`) }); } catch (e) { /* gone */ } }
    await c.close();
  }
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(all, null, 1));
  console.log(fails ? `${fails} of ${all.length} FAILED` : `all ${all.length} passed`); await b.close(); process.exit(fails ? 1 : 0);
})();
