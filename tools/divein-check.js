/* BF-1 / LS-1 · the dive-in check. (EN-1, 13 Dec: the boxes now fade by default; ?dv=dive keeps the dive; the fade's layer, #sfade, must be gone too.) Walks the ways into the map from the story's start screen and from the story, at three windows, and fails if the
   map does not answer afterwards: the globe draws, a drag pans it, Next changes the step, a tab switch works and comes back, a term shows its tip, and
   no page error was thrown. A first visit gets the map's tour; the check dismisses it the way a reader does (Skip the tour) and counts that as a part.
   Usage: node tools/divein-check.js [baseUrl]      (needs the site served, e.g. `python3 -m http.server 8731` at the repo root)
   Env:   WIN=phone,laptop,wide (default all) · PATHS=<comma list of path names> (default all) · JSON=<file> to write every result · KEEP=<dir> for a still after each path
          GLOBE_LIB=<globe library file> (default imperial-stack/vendor/globe.gl-2.41.4.min.js, served in place of the CDN)
   Paths that must FAIL on the commit before the fix (cf91769) and pass after: story-dive-early (a press on Story while the fonts are still on their
   way: the start screen came back over the running story) and story-dive-throws (an error in the story's start left the dive's layers up). */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8731/imperial-stack/';
const LIB = process.env.GLOBE_LIB || path.join(__dirname, '..', 'imperial-stack', 'vendor', 'globe.gl-2.41.4.min.js');
const WINS = { phone: [390, 844, 2], laptop: [1440, 900, 1], wide: [1920, 1080, 1] };
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const only = (process.env.WIN || Object.keys(WINS).join(',')).split(','), onlyP = process.env.PATHS ? process.env.PATHS.split(',') : null;
const first = e => String(e && e.message || e).split('\n')[0].slice(0, 110);

/* a fresh visitor in a fresh context: nothing stored, so the first-visit tour and the story's start screen both show. slowFonts: every font file
   waits that many ms, as on a first visit over a slow line */
/* since 29 Dec 2026 a first visitor's press on Max's box opens the one-minute opening (welcome-check part 7); the story's own paths here come as a reader who has seen it */
async function open(b, [W, H, D], o = {}) {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: D, isMobile: W < 641, hasTouch: W < 641 });
  await c.route('https://cdn.jsdelivr.net/**', rt => rt.fulfill({ path: LIB, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await c.route(/umami/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.umami={track:function(){}};' }));
  if (o.slowFonts) await c.route(/\.woff2?(\?|$)/, async rt => { await sleep(o.slowFonts); try { await rt.continue(); } catch (e) { /* page gone */ } });
  await c.addInitScript(() => {
    /* headless full screen swells the window to a made-up screen; the dive's wait for full screen is tested by the page in a real browser */
    for (const k of ['fullscreenEnabled', 'webkitFullscreenEnabled']) Object.defineProperty(Document.prototype, k, { get: () => false, configurable: true });
    /* the graphics context seen from outside: draw calls, and the last camera matrices set (a pan changes them, a flow does not) */
    window.__ctx = 0; const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/.test(t)) window.__ctx++; return gc.call(this, t, ...a); };
    window.__draws = 0; window.__mat = 0;
    for (const K of ['WebGLRenderingContext', 'WebGL2RenderingContext']) { const P = window[K] && window[K].prototype; if (!P) continue;
      for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = P[f]; if (o) P[f] = function (...a) { window.__draws++; return o.apply(this, a); }; }
      const um = P.uniformMatrix4fv; P.uniformMatrix4fv = function (loc, t, v) { let s = 0; for (let i = 0; i < 16; i++) s += (v[i] || 0) * (i + 1); window.__mat = s; return um.call(this, loc, t, v); }; }
  });
  if (o.seen) await c.addInitScript(() => { try { localStorage.setItem('isx-intro', 'toured'); } catch (e) { /* no storage */ } });
  const p = await c.newPage(); p._errs = [];
  p.on('pageerror', e => p._errs.push('PAGE ' + String(e.message || e).slice(0, 160)));
  p.on('console', m => { if (m.type() === 'error' && !/GL Driver|WebGL|GPU stall|umami|Failed to load resource|dive: start failed/.test(m.text())) p._errs.push('console ' + m.text().slice(0, 160)); });
  return { c, p };
}
const press = (p, W, sel, o = {}) => W < 641 ? p.locator(sel).first().tap({ timeout: 8000, ...o }) : p.locator(sel).first().click({ timeout: 8000, ...o });
/* a tab's own entry screen (until LS-1's entrances replace them) is left by its Skip; none up is fine */
const introOff = async (p, W) => { try { await p.evaluate(() => ISX.narrator.skip(true)); await sleep(900); } catch (e) { /* no introduction up */ } };
const enterOff = async (p, W) => { await introOff(p, W);   /* EN-1: the order opens with its introduction on the stage, the header behind it as in the old prologue; Skip is the way on */
  try { await p.locator('#isx-enter').waitFor({ state: 'visible', timeout: 1500 }); } catch (e) { return; } for (let i = 0; i < 5 && await p.locator('#isx-enter').isVisible().catch(() => false); i++) { await sleep(1300); try { const sk = p.locator('.en-skip').first(); await (W < 641 ? sk.tap({ timeout: 3000 }) : sk.click({ timeout: 3000 })); } catch (e) { /* not ready yet */ } await sleep(900); } };
const storyUp = async p => { await p.goto(BASE + 'story/?start'); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); };

/* does the map answer? Each part is a real input at the real element; a covered element fails the part (Playwright checks the hit target). */
async function mapResponds(p, W) {
  const r = {};
  try { await p.waitForFunction(() => window.ISX && ISX.booted && document.querySelector('#isx-globe canvas'), null, { timeout: 45000 }); r.booted = true; } catch (e) { r.booted = false; return r; }
  /* 0. the first visit's tour: wait for it (it comes a few seconds in), then leave it as a reader does. No tour (a returning browser) is fine */
  try { const sk = p.locator('.fv-skip:not(.fv-again)').first(); await p.waitForFunction(() => window.ISX && ISX.welcome && ISX.welcome.state === 'film', null, { timeout: 16000 }); await sleep(900); /* a press during the fly-in only ends the fly-in */ r.tour = 'shown'; await (W < 641 ? sk.tap({ timeout: 6000 }) : sk.click({ timeout: 6000 })); await sleep(900); r.tour = (await sk.isVisible().catch(() => false)) ? 'stuck' : 'skipped'; } catch (e) { r.tour = r.tour === 'shown' ? 'stuck' : 'none'; }
  await sleep(1500);
  /* 1. the globe draws */
  const fr = () => p.evaluate(() => window.__draws);
  const f0 = await fr(); await sleep(2500); const f1 = await fr(); r.drawCalls = f1 - f0; r.draws = r.drawCalls >= 20;
  r.lost = await p.evaluate(() => { try { const g = ISX.globe && ISX.globe.renderer().getContext(); return g ? g.isContextLost() : null; } catch (e) { return null; } });
  /* what sits on top of the stage's middle: nothing that is not the map's own */
  r.onTop = await p.evaluate(() => { const G = document.getElementById('isx-globe'), g = G.getBoundingClientRect(), e = document.elementFromPoint(g.left + g.width / 2, g.top + g.height * .4); return !!e && (G.contains(e) || /^(isx-globe|isx-stage)$/.test(e.id)); });
  /* 2. a drag pans it */
  const g = await p.evaluate(() => { const b = document.getElementById('isx-globe').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height * .4 }; });
  await sleep(800); const v0 = await p.evaluate(() => window.__mat);
  await p.mouse.move(g.x, g.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(g.x + i * 12, g.y + i * 5); await sleep(60); } await p.mouse.up(); await sleep(900);
  const v1 = await p.evaluate(() => window.__mat); r.pan = Math.abs(v1 - v0) > 1e-4;
  /* 3. Next changes the step (the route bar's own key, at every window) */
  const st = () => p.evaluate(() => JSON.stringify(ISX.step));
  try { const s0 = await st(); await press(p, W, '.rt-nx'); await sleep(1100); r.step = (await st()) !== s0; } catch (e) { r.step = false; r.stepWhy = first(e); }
  /* 4. a tab switch, and back: the header's tabs, or the phone's tab picker */
  const vw = () => p.evaluate(() => ISX.view);
  try { const tab = async id => { if (W < 641) { await press(p, W, '#isx-ph-pickb'); await sleep(500); await press(p, W, `.pp-i[data-for="${id}"]`); } else await press(p, W, '#' + id); await sleep(1400); };
    const a = await vw(); await tab('isx-v-profit'); const bq = await vw(); await enterOff(p, W); await tab('isx-v-map'); const cq = await vw(); r.tab = a === 'map' && bq !== 'map' && cq === 'map'; if (!r.tab) r.tabWhy = [a, bq, cq].join('>');
    const d0 = await fr(); await sleep(2000); r.drawsAfterTab = (await fr()) - d0 >= 20;   /* the globe runs again after another tab was shown */
  } catch (e) { r.tab = false; r.tabWhy = first(e); }
  /* 5. a term in the page's words shows its tip: hover with a mouse, tap on a phone */
  try { if (W < 641) { const m = p.locator('.ph-more').first(); if (await m.isVisible().catch(() => false)) { await m.tap({ timeout: 4000 }); await sleep(700); } }
    const df = p.locator('dfn.df:visible').first(); if (W < 641) await df.tap({ timeout: 6000 }); else await df.hover({ timeout: 6000 }); await sleep(800);
    r.tip = await p.evaluate(() => [...document.querySelectorAll('#isx-tip,.isx-tip,.tip6,#tip6,[role=tooltip]')].some(e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return b.width > 20 && b.height > 10 && s.visibility !== 'hidden' && +s.opacity > .3 && e.textContent.trim().length > 3; }));
  } catch (e) { r.tip = false; r.tipWhy = first(e); }
  r.errs = p._errs.slice(0, 5); r.ctx = await p.evaluate(() => window.__ctx);
  r.kicks = await p.evaluate(() => (window.ISX && ISX.globeKicks) || 0);
  r.ok = r.booted && r.tour !== 'stuck' && r.draws && r.pan && r.step && r.tab && r.drawsAfterTab && r.tip && r.lost !== true && r.onTop && !p._errs.length;
  return r;
}

/* the story after its dive: running, alone on the screen. No layer of the dive, no start screen over it, a line in the box */
async function storyClean(p, waitReady) {
  if (waitReady) await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  await sleep(6500);
  const s = await p.evaluate(() => { const st = document.getElementById('start'); return { sdive: !!document.getElementById('sdive'), sfade: !!document.getElementById('sfade'), sland: !!document.getElementById('sland'), diving: document.body.classList.contains('diving'), prestart: document.body.classList.contains('prestart'), startShown: !!st && +getComputedStyle(st).opacity > .05, line: ((document.getElementById('line') || {}).textContent || '').length > 3, started: !!(window.__state && __state.started) }; });
  return Object.assign({ ok: !s.sdive && !s.sfade && !s.sland && !s.diving && !s.prestart && !s.startShown && s.started && s.line }, s, { errs: p._errs.slice(0, 5) });
}
const STORY = {
  'story-dive-clean': async p => { await storyUp(p); await p.click('#sbegin'); return storyClean(p); },
  /* the story's start throws: the dive's layers must still go (Sonnet, BF-1) */
  'story-dive-throws': async p => { await storyUp(p); await p.evaluate(() => { HTMLElement.prototype.blur = function () { throw new Error('test: the start throws'); }; }); await p.click('#sbegin'); const r = await storyClean(p); r.ok = !r.sdive && !r.sland && !r.diving; return r; },
  /* LS-1 (A1): the press comes while the fonts are still loading. Before the fix the story started and the start screen came back over it */
  'story-dive-early': async p => { await p.goto(BASE + 'story/?start', { waitUntil: 'commit' }); await p.waitForSelector('#sbegin', { timeout: 120000 }); const early = await p.evaluate(() => !window.__ready); await p.click('#sbegin', { force: true }); const r = await storyClean(p, true); r.early = early; if (!early) { r.ok = false; r.why = 'the press was not early: the page was ready first'; } return r; },
  /* Enter on the start screen, also early */
  'story-enter-early': async p => { await p.goto(BASE + 'story/?start', { waitUntil: 'commit' }); await p.waitForSelector('#sbegin', { timeout: 120000 }); const early = await p.evaluate(() => !window.__ready); await p.keyboard.press('Enter'); const r = await storyClean(p, true); r.early = early; return r; },
};
const SLOW = { 'story-dive-early': 5000, 'story-enter-early': 5000 };
const PATHS = {
  /* from the plain address, which sends a first visit to the story's start screen */
  'dash-dive': async p => { await storyUp(p); await p.click('#sopen'); },
  'map-direct': async p => { await p.goto(BASE + '?map'); },
  'dash-dive-back-dive': async p => { await storyUp(p); await p.click('#sopen'); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 60000 }); await sleep(2500); await p.goBack(); await sleep(3500); await p.click('#sopen'); },
  'dash-dive-reload': async p => { await storyUp(p); await p.click('#sopen'); await sleep(3500); await p.reload(); },
  /* the story's own end: its last scene's Next hands over to the map. The page's hooks jump there (FX, the story's facts, is private to the page) */
  'story-end-to-map': async p => { await storyUp(p); await p.click('#sbegin'); await sleep(4500);
    await p.evaluate(() => { window.__jump(window.__units().length - 1, true); }); await sleep(1200);
    for (let i = 0; i < 14 && /\/story\//.test(p.url()); i++) { await p.evaluate(() => { try { window.__plea && __plea('end'); } catch (e) { /* no plea up */ } try { window.__key('next'); } catch (e) { /* leaving */ } }).catch(() => 0); await sleep(700); }
    if (/\/story\//.test(p.url())) throw new Error('the story’s last Next did not leave for the map'); },
  'story-then-map-address': async p => { await storyUp(p); await p.click('#sbegin'); await sleep(4000); await p.goto(BASE + '?map'); },
  /* map → the Story link → the browser's Back → the map answers. The tour is left first: while it is up the header is inert, by design */
  'map-story-back': async (p, W) => { await p.goto(BASE + '?map'); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 60000 });
    try { const sk = p.locator('.fv-skip:not(.fv-again)').first(); await p.waitForFunction(() => window.ISX && ISX.welcome && ISX.welcome.state === 'film', null, { timeout: 16000 }); await sleep(900); /* a press during the fly-in only ends the fly-in */ await (W < 641 ? sk.tap() : sk.click()); } catch (e) { /* no tour */ } await sleep(900);
    if (W < 641) { await press(p, W, '#isx-ph-pickb'); await sleep(500); await press(p, W, '.pp-story'); } else await press(p, W, '#isx-storyb');
    await p.waitForURL(/\/story\//, { timeout: 15000 }); await sleep(4000); await p.goBack(); },
  'story-reload-then-dash': async p => { await storyUp(p); await p.click('#sbegin'); await sleep(3500); await p.reload(); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await sleep(2500); const o = await p.$('#sopen'); if (o && await o.isVisible()) await o.click(); else await p.goto(BASE + '#circuit'); },
};

(async () => {
  const all = []; let fails = 0;
  for (const w of only) for (const name of [...Object.keys(STORY), ...Object.keys(PATHS)]) {
    if (onlyP && !onlyP.includes(name)) continue;
    const b = await chromium.launch({ args: ARGS });   /* a browser a path: software graphics run out of contexts after a few dozen pages in one browser */
    const { c, p } = await open(b, WINS[w], { slowFonts: SLOW[name], seen: /^story-/.test(name) }); let r;
    try { if (STORY[name]) r = await STORY[name](p); else { await PATHS[name](p, WINS[w][0]); r = await mapResponds(p, WINS[w][0]); } } catch (e) { r = { ok: false, threw: String(e.message).split('\n')[0].slice(0, 200), errs: p._errs.slice(0, 5) }; }
    r.win = w; r.path = name; r.url = p.url().replace(/^https?:\/\/[^/]+/, ''); all.push(r); if (!r.ok) fails++;
    console.log((r.ok ? 'PASS ' : 'FAIL ') + w + ' · ' + name + '  ' + JSON.stringify(r).slice(0, 460));
    if (process.env.KEEP) { try { await p.screenshot({ path: path.join(process.env.KEEP, `${w}-${name}.png`) }); } catch (e) { /* gone */ } }
    await c.close().catch(() => 0); await b.close().catch(() => 0);
    if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(all, null, 1));
  }
  console.log(fails ? `${fails} of ${all.length} FAILED` : `all ${all.length} passed`); process.exit(fails ? 1 : 0);
})();
