/* EN-1 (12 Dec 2026) · the entrances: the shared narrator's box, the Circuit's introduction (Max, four beats, the chip, a step's first
   line) and the order's (Elias, 22 beats, on the tab's own stage). It replaces what tools/welcome-check.js checked of the tour and what
   entry-check.js and the OR9/OR10 checks checked of the order's entry screen and prologue (both are gone: handoff
   claude/handoffs/en-1-entrance-build-12-dec.md §2).
   The `beats` rule (the story's, scripts/beats.js): EVERY BEAT CHANGES THE PICTURE, and every cue is named by words that stand in its page.
   Also: a press never skips; Back gives the page before; no page is taller than the box's room; Skip and the end hand the tab over;
   a returning reader lands on the working view; 'off' keeps everything away; reduced motion shows each page whole; the typing engine the
   dashboard loads is byte for byte the story's.
   Usage: node tools/entrance-check.js [baseUrl] [--only=circuit|order] [--sizes=1366x768,390x844]   (no baseUrl: it serves the repo itself)
   Exits 1 on a failed check. Read the summary line and the FAIL lines only. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), argv = process.argv.slice(2), arg = k => (argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const only = arg('only'), sizes = (arg('sizes') || '1366x768,390x844').split(',').map(s => s.split('x').map(Number));
let base = argv.find(a => !a.startsWith('--')), srv = null, pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (info !== undefined ? ' :: ' + JSON.stringify(info).slice(0, 400) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp' };
const serve = () => new Promise(res => { srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); }); }); srv.listen(0, '127.0.0.1', () => res('http://127.0.0.1:' + srv.address().port + '/imperial-stack/')); });
const QUIET = { 'isx-simtour': 'off', 'isx-insights': 'off', 'isx-tips-globe': 'off' };

(async () => {
  if (!base) base = await serve();
  const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
  const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-networking', '--disable-component-update'] }), errors = [];
  const page = async (hash, W, H, ls = {}, o = {}) => { const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: W < 641 ? 2 : 1, isMobile: W < 641, hasTouch: W < 641, reducedMotion: o.rm ? 'reduce' : 'no-preference' });
    await c.route(/umami/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.umami={track:function(){}};' }));
    await c.addInitScript(s => { try { if (sessionStorage.getItem('en-set')) return; sessionStorage.setItem('en-set', '1'); for (const k in s) localStorage.setItem(k, s[k]); } catch (e) {} }, Object.assign({}, QUIET, ls));
    const p = await c.newPage(); p.on('pageerror', e => errors.push(String(e.message).slice(0, 160) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' < ').replace(/http:\/\/[^/]+\/imperial-stack\//g, '').slice(0, 220)));
    await p.goto(base + '?map' + hash); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 90000 }); return { c, p }; };
  const W8 = p => p.evaluate(() => ISX.narrator.where());
  const boxOn = (p, id, mode) => p.waitForFunction(([id, mode]) => { const w = window.ISX && ISX.narrator && ISX.narrator.where(); return w && w.id === id && w.mode === mode && w.text; }, [id, mode], { timeout: 40000 }).then(() => true, () => false);
  /* walk an introduction to its last page: each page made whole, measured, the picture's signature taken at each beat's end */
  const walk = async (p, sig) => { const R = { pages: 0, over: [], sigs: [], skipped: 0, backOk: null, rim: 1e9, rimAt: '', early: [], unl: [] }; let last = null;
    for (let g = 0; g < 140; g++) { let w = await W8(p); if (!w || w.mode !== 'intro') break;
      if (w.typing) { await p.keyboard.press('ArrowRight'); await sleep(60); const w1 = await W8(p); if (!w1 || w1.beat !== w.beat || w1.page !== w.page) R.skipped++; }
      await sleep(40); const m = await p.evaluate(() => { const l = document.querySelector('#isx-nrb .nrb-line'), s = document.querySelector('#isx-nrb .nrb-says'), b = document.getElementById('isx-nrb').getBoundingClientRect(); return { h: l.scrollHeight, room: s.clientHeight, whole: l.classList.contains('whole'), in: b.left >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 && b.top >= 0 }; });
      w = await W8(p); R.pages++; if (m.h > m.room + 2 || !m.whole || !m.in) R.over.push([w.beat + 1, w.page + 1, m]);
      /* the lens (a narrator whose box is one): the words, the name rail and the key stand inside the rim; no event is open before its beat */
      const lz = await p.evaluate(() => { const box = document.getElementById('isx-nrb'), sv = box.querySelector('.nrb-lens'); if (box.dataset.shape !== 'lens') return null; const o = {};
        if (sv.getClientRects().length) { const L = sv.getBoundingClientRect(), a = L.width / 2, bb = L.height / 2, cx = L.left + a, cy = L.top + bb, n = 2.3, boxes = [], rg = document.createRange(); rg.selectNodeContents(box.querySelector('.nrb-lwrap .nrb-line'));
          for (const r of rg.getClientRects()) if (r.width > 2) boxes.push(r); for (const q of ['.nrb-name', '.nrb-meta', '.nrb-next']) boxes.push(box.querySelector(q).getBoundingClientRect());
          let min = 1e9; for (const r of boxes) for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]) { const v = Math.abs(y - cy) / bb; min = Math.min(min, v >= 1 ? -99 : a * Math.pow(1 - Math.pow(v, n), 1 / n) - Math.abs(x - cx)); } o.rim = Math.round(min); }
        const ev = [...box.querySelectorAll('.nrb-ev')]; o.n = ev.length; o.open = ev.filter(e => !e.disabled).length; o.now = ev.findIndex(e => e.classList.contains('now')); o.ahead = ev.some((e, k) => k > o.now && !e.disabled); return o; });
      if (lz) { if (lz.rim !== undefined && lz.rim < R.rim) { R.rim = lz.rim; R.rimAt = (w.beat + 1) + '/' + (w.page + 1); } if (lz.ahead) R.early.push(w.beat + 1); if (w.page === 0) R.unl.push(lz.open); R.evN = lz.n; }
      if (R.pages === 3 && R.backOk === null) { await p.keyboard.press('ArrowLeft'); await sleep(120); const wb = await W8(p); R.backOk = !!wb && (wb.beat < w.beat || wb.page < w.page) && !wb.typing; await p.keyboard.press('ArrowRight'); await sleep(120); const wf = await W8(p); if (wf && wf.typing) { await p.keyboard.press('ArrowRight'); await sleep(60); } }
      if (w.page === w.pages - 1) { await sleep(260); R.sigs.push(await p.evaluate(sig)); if (w.beat === w.beats - 1) { last = w; break; } }
      await p.keyboard.press('ArrowRight'); await sleep(90); }
    R.last = last; return R; };

  /* ---------- 0 · the lines as data, and the typing engine ---------- */
  console.log('0 · data');
  ok('the dashboard’s typing engine is the story’s, byte for byte', fs.readFileSync(path.join(ROOT, 'imperial-stack/v2/line.js')).equals(fs.readFileSync(path.join(ROOT, 'imperial-stack/story/line.js'))));
  { const { c, p } = await page('#circuit', 1366, 768, { 'isx-intro': 'off' }); const D = await p.evaluate(() => JSON.parse(JSON.stringify(ISX.LINES)));
    const bad = [], long = [], untag = [];
    for (const k of ['map', 'profit']) D[k].intro.forEach(B => B.pages.forEach(P => { (P.cue || []).forEach(q => { if (q[0] && P.s.indexOf(q[0]) < 0) bad.push([k, B.id, q[0]]); }); if (!/^(v|vf|n)$/.test(P.tag || '')) untag.push([k, B.id]); if (!(P.cue || []).length && !(P.on || []).length && B.pages.length === 1 && B.id !== 'globe') long.push([k, B.id]); }));
    ok('every cue is named by words that stand in its page', !bad.length, bad); ok('every page says whose words it is (v, vf or n)', !untag.length, untag);
    ok('the Circuit: 4 beats, a line for each of its steps', D.map.intro.length === 4 && await p.evaluate(() => ISX.steps.every(s => ISX.LINES.map.steps[s.key])), D.map.intro.length);
    ok('the order: 22 beats, a beat for each chapter’s chip', D.profit.intro.length === 22 && Object.values(D.profit.steps).every(id => D.profit.intro.some(B => B.id === id)), D.profit.intro.length);
    ok('every line outside an introduction carries its “unprompted” flag', Object.values(D.map.steps).every(L => typeof L.unprompted === 'boolean'));
    await c.close(); }

  for (const [W, H] of sizes) { const ph = W < 641, tag = W + '×' + H;
    if (only !== 'order') { console.log('1 · the Circuit, ' + tag);
      { const { c, p } = await page('#circuit', W, H); const on = await boxOn(p, 'map', 'intro'); ok(tag + ' a first visit: Max’s introduction opens on the bare map', on && await p.evaluate(() => ISX.welcome.staged && !document.getElementById('isx-wltip')));
        if (on) { const sig = () => { const v = id => { const e = document.querySelector(id); return e && e.getClientRects().length && getComputedStyle(e).opacity !== '0' && !e.inert ? 1 : 0; }; return [ISX.globe ? ISX.globe.arcsData().length : -1, v('#isx-legbox') + v('#isx-zoom'), v('#isx-resbar') + v('#isx-trays'), v('#isx-cmd'), v('#isx-tabs'), v('.hud-top .seg') + v('#isx-ph-pickb')].join('|'); };
          const s0 = await p.evaluate(sig), R = await walk(p, sig), S = [s0].concat(R.sigs), same = S.map((x, i) => i && x === S[i - 1] ? i : 0).filter(Boolean);
          ok(tag + ' every beat changes the picture', R.sigs.length === 4 && !same.length, { sigs: S, same });
          ok(tag + ' no page is taller than its room or off the screen; each stands whole', !R.over.length, R.over.slice(0, 3)); ok(tag + ' a press never skips', R.skipped === 0, R.skipped); ok(tag + ' Back gives the page before, whole', R.backOk === true);
          ok(tag + ' the step is still 00 while he talks (no step is counted)', await p.evaluate(() => ISX.step === 0));
          await p.keyboard.press('ArrowRight'); await sleep(900);
          ok(tag + ' “Start the loop”: step 01, the map whole, the key kept, the chip', await p.evaluate(() => ISX.step === 1 && !ISX.welcome.staged && localStorage.getItem('isx-intro') === 'toured' && !ISX.narrator.on && !!document.querySelector('#isx-nrbchip-map:not([hidden])')), await p.evaluate(() => [ISX.step, ISX.welcome.staged, localStorage.getItem('isx-intro'), ISX.narrator.on])); }
        await c.close(); }
      { const { c, p } = await page('#circuit', W, H); await boxOn(p, 'map', 'intro'); await p.keyboard.press('Escape'); await sleep(900);
        ok(tag + ' Escape skips: the working view at step 00, nothing held back', await p.evaluate(() => ISX.step === 0 && !ISX.welcome.staged && !ISX.narrator.on && localStorage.getItem('isx-intro') === 'toured' && !document.querySelector('#isx-root [data-wli]'))); await c.close(); }
      { const { c, p } = await page('#circuit', W, H, { 'isx-intro': 'toured' }); await sleep(2500);
        ok(tag + ' a returning reader: the working view, no box, the chip', await p.evaluate(() => !ISX.narrator.on && !ISX.welcome.staged && !!document.querySelector('#isx-nrbchip-map:not([hidden])')));
        await p.evaluate(() => ISX.setStep(2)); const l1 = await boxOn(p, 'map', 'line'); const w = l1 ? await W8(p) : null;
        ok(tag + ' a step met for the first time: its line, once, with the step’s own figure', !!w && /\$730bn/.test(w.text) && !/\{fig/.test(w.text), w && w.text);
        ok(tag + ' a line does not take the focus or the map’s keys', await p.evaluate(() => !document.getElementById('isx-nrb').contains(document.activeElement)));
        await p.keyboard.press('Escape'); await sleep(300); await p.evaluate(() => ISX.setStep(0)); await sleep(1500); await p.evaluate(() => ISX.setStep(2)); await sleep(2200);
        ok(tag + ' the second visit to the step: he stays quiet', await p.evaluate(() => !ISX.narrator.on));
        await p.evaluate(() => document.getElementById('isx-nrbchip-map').click()); ok(tag + ' the chip pressed: the step’s line again', await boxOn(p, 'map', 'line')); await c.close(); }
      { const { c, p } = await page('#circuit', W, H, { 'isx-intro': 'off' }); await sleep(2200); await p.evaluate(() => ISX.setStep(3)); await sleep(2000);
        ok(tag + ' ‘off’ keeps the introduction, the chip and the lines away', await p.evaluate(() => !ISX.narrator.on && !document.querySelector('#isx-nrbchip-map:not([hidden])'))); await c.close(); }
      if (!ph) { const { c, p } = await page('#circuit', W, H, {}, { rm: true }); const on = await boxOn(p, 'map', 'intro'); const w = on ? await W8(p) : null;
        ok(tag + ' reduced motion: the page stands whole at once', !!w && !w.typing && await p.evaluate(() => document.querySelector('#isx-nrb .nrb-line').classList.contains('whole'))); await c.close(); } }

    if (only !== 'circuit') { console.log('2 · the order, ' + tag);
      { const { c, p } = await page('#profit', W, H); const on = await boxOn(p, 'profit', 'intro');
        ok(tag + ' a first visit: no entry screen; the introduction plays on the stage', on && await p.evaluate(() => !document.getElementById('isx-enter') && !!document.querySelector('.orr.stg.en') && !document.querySelector('.orr-skip')));
        if (on) { const sig = () => ISX.orrEnLive.sig(); const s0 = await p.evaluate(sig), R = await walk(p, sig), S = [s0].concat(R.sigs), same = S.map((x, i) => i && x === S[i - 1] ? i : 0).filter(Boolean);
          ok(tag + ' every beat changes the picture', R.sigs.length === 22 && !same.length, { n: R.sigs.length, same });
          if (!ph) ok(tag + ' the lens: every page’s words, the name rail and the key stand inside the rim (8px or more)', R.rim >= 8 && R.rim < 1e9, [R.rim, R.rimAt]);
          ok(tag + ' the timeline: ' + R.evN + ' events, none open before its beat, the last open at the end', R.evN === 14 && !R.early.length && R.unl[0] === 1 && R.unl[R.unl.length - 1] === 14 && R.unl.every((x, i) => !i || x >= R.unl[i - 1]), { early: R.early, unl: R.unl });
          if (!ph) { const tb = await p.evaluate(async () => { const b = document.querySelectorAll('#isx-nrb .nrb-ev')[3]; b.click(); await new Promise(r => setTimeout(r, 500)); const w = ISX.narrator.where(), open = [...document.querySelectorAll('#isx-nrb .nrb-ev')].filter(e => !e.disabled).length, id = ISX.LINES.profit.intro[w.beat].id; ISX.narrator.go(21); await new Promise(r => setTimeout(r, 400)); while (ISX.narrator.where().page < ISX.narrator.where().pages - 1 || ISX.narrator.where().typing) { ISX.narrator.next(); await new Promise(r => setTimeout(r, 120)); } return { id, open, typing: w.typing }; });
            ok(tag + ' the timeline: an open event is a way back (1944), whole, and what was unlocked stays unlocked', tb.id === 'y1944' && tb.open === 14 && !tb.typing, tb); await sleep(600); }
          ok(tag + ' no page is taller than its room or off the screen; each stands whole', !R.over.length, R.over.slice(0, 3)); ok(tag + ' a press never skips', R.skipped === 0, R.skipped); ok(tag + ' Back gives the page before, whole', R.backOk === true);
          ok(tag + ' the last beat hands over: Play is there and lit', await p.evaluate(() => { const b = document.querySelector('.orr-play'); return !!b && b.getClientRects().length > 0 && b.classList.contains('nrb-lit'); }));
          await p.keyboard.press('ArrowRight'); await sleep(1300);
          ok(tag + ' “Play the years”: the working view in 2026, its tools back, the key kept, the chip', await p.evaluate(() => !ISX.narrator.on && !document.querySelector('.orr.stg.en, .orr.stg.intro, .orr.stg.calm') && /2026/.test(document.querySelector('.orr-yr').textContent) && localStorage.getItem('isx-enter-profit') === '1' && !!document.querySelector('#isx-nrbchip-profit:not([hidden])')), await p.evaluate(() => [document.querySelector('.orr.stg').className, document.querySelector('.orr-yr').textContent])); }
        await c.close(); }
      { const { c, p } = await page('#profit', W, H); await boxOn(p, 'profit', 'intro'); await p.keyboard.press('Escape'); await sleep(1500);
        ok(tag + ' Escape skips: chapter 1 in 1995 as told, with its rings and bodies', await p.evaluate(() => { const w = document.querySelector('.orr.stg'); return !ISX.narrator.on && !w.classList.contains('en') && w.classList.contains('b-r2') && w.classList.contains('b-us') && /1995/.test(document.querySelector('.orr-yr').textContent) && !!document.querySelector('.orr-nar .bt.all'); }));
        await p.evaluate(() => document.getElementById('isx-nrbchip-profit').click()); const l1 = await boxOn(p, 'profit', 'line'), w = l1 ? await W8(p) : null;
        ok(tag + ' the chip: what the introduction said of this chapter', !!w && /Under its umbrella/.test(w.text), w && w.text);
        await p.evaluate(() => document.querySelector('#isx-nrb .nrb-skip').click()); ok(tag + ' “Play the introduction” plays it again', await boxOn(p, 'profit', 'intro')); await c.close(); }
      { const { c, p } = await page('#profit', W, H, { 'isx-enter-profit': '1' }); await sleep(3000);
        ok(tag + ' a returning reader: the working view, no box, the chip', await p.evaluate(() => !ISX.narrator.on && !document.querySelector('.orr.stg.en') && !!document.querySelector('.orr-nar .bt.all') && !!document.querySelector('#isx-nrbchip-profit:not([hidden])')));
        await p.evaluate(() => document.querySelector('.orr-play').click()); await sleep(2500);
        ok(tag + ' Play runs the film from chapter 1 (no prologue)', await p.evaluate(() => /Pause/.test(document.querySelector('.orr-play').textContent) && !document.querySelector('.orr-skip'))); await c.close(); }
      { const { c, p } = await page('#profit', W, H, { 'isx-intro': 'off' }); await sleep(3000);
        ok(tag + ' ‘off’ keeps the introduction and the chip away', await p.evaluate(() => !ISX.narrator.on && !document.querySelector('.orr.stg.en') && !document.querySelector('#isx-nrbchip-profit:not([hidden])'))); await c.close(); } } }
  ok('no page errors', !errors.length, errors.slice(0, 4));
  console.log(`\n${pass} passed, ${fail} failed`); await b.close(); if (srv) srv.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
