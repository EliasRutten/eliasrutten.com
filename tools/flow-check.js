/* LS-1 (A4) · the flow check. Elias, 12 Dec: “Flows cease randomly on the circuit view upon opening, and should run smoothly.”
   Opens the map cold (a fresh browser profile each time) and fails if, at 5, 30 and 120 seconds after it is up, the globe is not drawing or its
   flows are not moving; then the same after a tab switch and back, after the page has been in the background, after “About this map” was opened and
   closed (with a wake asked while it closes: the gap that left the globe stopped), and after the library's loop was killed by an error in one picture
   (the watch must restart it). “Moving” is read from the globe itself: pictures drawn (the renderer's count) and the dash offset of a moving flow.
   Usage: node tools/flow-check.js [baseUrl]
   Env:   WIN=phone,laptop,wide (default all) · N=<cold opens per window> (default 10) · AT=5,30,120 (seconds) · ONLY=cold,tab,hidden,about,kill · JSON=<file>
          GLOBE_LIB=<globe library file> (default the site's vendor copy)
   On the commit before the fix, `about` and `kill` fail. The sandbox draws 3 to 7 pictures a second: it proves the logic, not the smoothness;
   frame rates are measured in a real browser (checks-bf1/). */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8731/imperial-stack/';
const LIB = process.env.GLOBE_LIB || path.join(__dirname, '..', 'imperial-stack', 'vendor', 'globe.gl-2.41.4.min.js');
const WINS = { phone: [390, 844, 2], laptop: [1440, 900, 1], wide: [1920, 1080, 1] };
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const only = (process.env.WIN || Object.keys(WINS).join(',')).split(','), N = +(process.env.N || 10), AT = (process.env.AT || '5,30,120').split(',').map(Number), ONLY = (process.env.ONLY || 'cold,tab,hidden,about,kill').split(',');

async function open(b, [W, H, D]) {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: D, isMobile: W < 641, hasTouch: W < 641 });
  await c.route('https://cdn.jsdelivr.net/**', rt => rt.fulfill({ path: LIB, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await c.route(/umami/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.umami={track:function(){}};' }));
  const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e.message || e).slice(0, 140)));
  await p.goto(BASE + '?map'); await p.waitForFunction(() => window.ISX && ISX.booted && ISX.globe, null, { timeout: 60000 });
  return { c, p };
}
/* over `ms`: pictures drawn, and how far a moving flow's dash travelled. Works on any commit (it reads the globe, not the page's own watch) */
const sample = (p, ms = 1600) => p.evaluate(async ms => {
  const g = ISX.globe, fr = () => g.renderer().info.render.frame;
  const ph = () => { const a = g.arcsData(); for (const d of a) { if (!(d.time > 0)) continue; const o = d.__threeObjArc, m = o && o.children && o.children[0] && o.children[0].material, u = m && m.uniforms && m.uniforms.dashTranslate; if (u) return u.value; } return null; };
  const f0 = fr(), p0 = ph(); await new Promise(r => setTimeout(r, ms)); const f1 = fr(), p1 = ph();
  return { frames: f1 - f0, flow: p0 == null || p1 == null ? null : +(p1 - p0).toFixed(4), moving: g.arcsData().filter(d => d.time > 0).length, tier: window.ISXP && ISXP.tier, kicks: ISX.globeKicks || 0, lost: g.renderer().getContext().isContextLost(), view: ISX.view };
}, ms);
const good = s => s.frames > 0 && !s.lost && (s.flow == null ? s.moving === 0 : s.flow !== 0);
const tourOff = async (p, W) => { try { const sk = p.locator('.cq', { hasText: 'Skip' }).first(); await sk.waitFor({ state: 'visible', timeout: 16000 }); await (W < 641 ? sk.tap() : sk.click()); await sleep(800); } catch (e) { /* no tour */ } };

/* a tab's own entry screen (until LS-1's entrances replace them) is left by its Skip, pressed until it has gone; none up is fine */
/* EN-1: the order has no entry screen any more; its introduction is told on the stage and is left by its own Skip (on a laptop the stage covers the tabs while it is told) */
const introOff = async (p, W) => { await sleep(1500); const on = await p.evaluate(() => !!(window.ISX && ISX.narrator && ISX.narrator.mode === 'intro')).catch(() => false); if (!on) return; try { const sk = p.locator('#isx-nrb .nrb-skip').first(); await (W < 641 ? sk.tap({ timeout: 4000 }) : sk.click({ timeout: 4000 })); } catch (e) { /* gone already */ } await sleep(1200); };
const enterOff = async (p, W) => { try { await p.locator('#isx-enter').waitFor({ state: 'visible', timeout: 4000 }); } catch (e) { return introOff(p, W); } for (let i = 0; i < 5 && await p.locator('#isx-enter').isVisible().catch(() => false); i++) { await sleep(1300); try { const sk = p.locator('.en-skip').first(); await (W < 641 ? sk.tap({ timeout: 3000 }) : sk.click({ timeout: 3000 })); } catch (e) { /* not ready yet */ } await sleep(900); } };
const TESTS = {
  /* a cold open, watched at 5, 30 and 120 s */
  /* a flow that is listed but not yet built (its first seconds, in a slow browser) cannot be read: looked at once more 3 s later, and noted as late */
  cold: async (p, W, r) => { const t0 = Date.now(); r.at = {}; for (const s of AT) { await sleep(Math.max(0, s * 1000 - (Date.now() - t0))); let x = await sample(p); if (x.flow == null && x.moving > 0 && x.frames > 0) { await sleep(3000); x = await sample(p); x.late = true; } r.at[s] = x; if (!good(x)) r.ok = false; } },
  tab: async (p, W, r) => { await tourOff(p, W); const tab = async id => { if (W < 641) { await p.locator('#isx-ph-pickb').tap(); await sleep(500); await p.locator(`.pp-i[data-for="${id}"]`).tap(); } else await p.locator('#' + id).click(); await sleep(1800); };
    await tab('isx-v-profit'); await enterOff(p, W); await tab('isx-v-map'); await sleep(3500); r.after = await sample(p); if (!good(r.after) || r.after.view !== 'map') r.ok = false; },
  /* the page goes to the background and comes back (the browser's own signal, sent to the page) */
  hidden: async (p, W, r) => { await sleep(3000); const vis = v => p.evaluate(v => { Object.defineProperty(document, 'hidden', { get: () => v, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => v ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    await vis(true); await sleep(2500); r.while = await sample(p, 1200); await vis(false); await sleep(3500); r.after = await sample(p); if (!good(r.after)) r.ok = false; },
  /* “About this map” opened and closed; while it fades, the globe is asked to wake (as the globe box coming into view, or a late library, does) */
  about: async (p, W, r) => { await tourOff(p, W); await sleep(1500);
    const up = await p.evaluate(() => { const b = document.getElementById('isx-about'); if (!b) return false; b.click(); return true; }); if (!up) { r.note = 'no About button'; return; } await sleep(1200);
    await p.evaluate(() => { const b = document.querySelector('#isx-in-go') || document.querySelector('#isx-in-skip'); b.click(); setTimeout(() => window.dispatchEvent(new Event('pageshow')), 250); });
    await sleep(5500); r.after = await sample(p); if (!good(r.after)) r.ok = false; },
  /* one picture throws inside the library's loop: the loop dies. The watch must bring it back within a few seconds */
  kill: async (p, W, r) => { await sleep(3000);
    await p.evaluate(() => { const R = ISX.globe.renderer(), o = R.render; let once = true; R.render = function () { if (once) { once = false; R.render = o; throw new Error('test: one picture fails'); } return o.apply(this, arguments); }; });
    await sleep(1500); r.dead = await sample(p, 800); await sleep(6500); r.after = await sample(p); r.errs = 0; if (!good(r.after)) r.ok = false; },
};

(async () => {
  const all = []; let fails = 0;
  for (const w of only) for (const name of ONLY) { const runs = name === 'cold' ? N : 1;
    for (let i = 0; i < runs; i++) { const r = { win: w, test: name, run: i + 1, ok: true }; let c; const b = await chromium.launch({ args: ARGS });   /* a cold open is a new browser */
      try { const o = await open(b, WINS[w]); c = o.c; await TESTS[name](o.p, WINS[w][0], r); if (name !== 'kill' && o.p._errs.length) { r.errs = o.p._errs.slice(0, 3); } } catch (e) { r.ok = false; r.threw = String(e.message).split('\n')[0].slice(0, 160); }
      all.push(r); if (!r.ok) fails++; console.log((r.ok ? 'PASS ' : 'FAIL ') + w + ' · ' + name + (runs > 1 ? ' ' + (i + 1) : '') + '  ' + JSON.stringify(r).slice(0, 420)); if (c) await c.close().catch(() => 0); await b.close().catch(() => 0); if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(all, null, 1)); } }
  console.log(fails ? `${fails} of ${all.length} FAILED` : `all ${all.length} passed`); process.exit(fails ? 1 : 0);
})();
