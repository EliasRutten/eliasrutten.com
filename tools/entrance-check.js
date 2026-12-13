/* EN-1 (12 Dec 2026) · the order's entrance: the shared narrator's box and the order's introduction (Elias, 22 beats, on the tab's own
   stage; the lens, the hologram with its lit eyes, the timeline that unlocks, the flip clock, the guest panels of the left column). It replaces what entry-check.js and the OR9/OR10 checks checked of the
   order's entry screen and prologue (both are gone: handoff claude/handoffs/en-1-entrance-build-12-dec.md §2). The Circuit keeps its
   tutorial (Elias, 12 Dec): tools/welcome-check.js covers it, as before.
   The `beats` rule (the story's, scripts/beats.js): EVERY BEAT CHANGES THE PICTURE, and every cue is named by words that stand in its page.
   Also: a press never skips; Back gives the page before; no page is taller than the box's room; the words stand inside the lens's rim;
   no event of the timeline is open before its beat; Skip and the end hand the tab over; a returning reader lands on the working view;
   'off' keeps everything away; reduced motion shows each page whole; the typing engine the dashboard loads is byte for byte the story's.
   EN-2 (13 Dec 2026): part 3, the Machinery told by T. Bill (its rules stand above the part). --only=sim runs it alone.
   Usage: node tools/entrance-check.js [baseUrl] [--sizes=1366x768,390x844]   (no baseUrl: it serves the repo itself)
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
  const walk = async (p, sig) => { const R = { pages: 0, over: [], sigs: [], skipped: 0, backOk: null, rim: 1e9, rimAt: '', early: [], unl: [], guests: [] }; let last = null;
    for (let g = 0; g < 140; g++) { let w = await W8(p); if (!w || w.mode !== 'intro') break;
      if (w.typing) { await p.keyboard.press('ArrowRight'); let w1 = null; for (let t = 0; t < 30; t++) { await sleep(50); w1 = await W8(p); if (!w1 || !w1.typing || w1.beat !== w.beat || w1.page !== w.page) break; } if (!w1 || w1.beat !== w.beat || w1.page !== w.page) R.skipped++; }
      await p.waitForFunction(() => document.querySelector('#isx-nrb .nrb-line').classList.contains('whole'), null, { timeout: 2000 }).catch(() => {}); await sleep(40); const m = await p.evaluate(() => { const l = document.querySelector('#isx-nrb .nrb-line'), s = document.querySelector('#isx-nrb .nrb-says'), b = document.getElementById('isx-nrb').getBoundingClientRect(); return { h: l.scrollHeight, room: s.clientHeight, whole: l.classList.contains('whole'), in: b.left >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 && b.top >= 0 }; });
      w = await W8(p); R.pages++; if (m.h > m.room + 2 || !m.whole || !m.in) R.over.push([w.beat + 1, w.page + 1, m]);
      /* the lens (a narrator whose box is one): the words, the name rail and the key stand inside the rim; no event is open before its beat */
      const lz = await p.evaluate(() => { const box = document.getElementById('isx-nrb'), sv = box.querySelector('.nrb-lens'); if (box.dataset.shape !== 'lens') return null; const o = {};
        if (sv.getClientRects().length) { const L = sv.getBoundingClientRect(), a = L.width / 2, bb = L.height / 2, cx = L.left + a, cy = L.top + bb, n = 2.3, boxes = [], rg = document.createRange(); rg.selectNodeContents(box.querySelector('.nrb-lwrap .nrb-line'));
          for (const r of rg.getClientRects()) if (r.width > 2) boxes.push(r); for (const q of ['.nrb-name', '.nrb-meta', '.nrb-next']) boxes.push(box.querySelector(q).getBoundingClientRect());
          let min = 1e9; for (const r of boxes) for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]) { const v = Math.abs(y - cy) / bb; min = Math.min(min, v >= 1 ? -99 : a * Math.pow(1 - Math.pow(v, n), 1 / n) - Math.abs(x - cx)); } o.rim = Math.round(min); }
        const ev = [...box.querySelectorAll('.nrb-ev')]; o.n = ev.length; o.open = ev.filter(e => !e.disabled).length; o.now = ev.findIndex(e => e.classList.contains('now')); o.ahead = ev.some((e, k) => k > o.now && !e.disabled); return o; });
      if (lz) { if (lz.rim !== undefined && lz.rim < R.rim) { R.rim = lz.rim; R.rimAt = (w.beat + 1) + '/' + (w.page + 1); } if (lz.ahead) R.early.push(w.beat + 1); if (w.page === 0) R.unl.push(lz.open); R.evN = lz.n; }
      if (R.pages === 3 && R.backOk === null) { await p.keyboard.press('ArrowLeft'); await sleep(120); const wb = await W8(p); R.backOk = !!wb && (wb.beat < w.beat || wb.page < w.page) && !wb.typing; await p.keyboard.press('ArrowRight'); await sleep(120); const wf = await W8(p); if (wf && wf.typing) { await p.keyboard.press('ArrowRight'); await sleep(60); } }
      if (w.page === w.pages - 1) { await sleep(260); R.sigs.push(await p.evaluate(sig));
        /* the left column at the beat's end: the clock's tiles, which guest panel stands, whether its words stay on its plate, the figures standing */
        R.guests.push(await p.evaluate(async () => { const on = [...document.querySelectorAll('.orr-enh > g')].filter(g => g.style.opacity === '1' && g.querySelector('.enh-plate')), o = { on: on.map(g => g.getAttribute('class').replace('enh-', '')), out: [] };
          if (o.on.includes('cnt')) await new Promise(r => setTimeout(r, 2700));
          on.forEach(g => { const pl = g.querySelector('.enh-plate').getBoundingClientRect(); g.querySelectorAll('text').forEach(t => { if (getComputedStyle(t).opacity === '0') return; const q = t.getBoundingClientRect(); if (q.right > pl.right - 3 || q.left < pl.left + 3 || q.bottom > pl.bottom - 2) o.out.push(t.textContent.slice(0, 24)); }); });
          o.fig = [...document.querySelectorAll('.enh-cnt > .enh-fgw .enh-fg')].filter(f => +getComputedStyle(f).opacity > .9).length;
          const ck = document.querySelector('.orr-stage > .orr-enck') || document.querySelector('.orr-ct .orr-yr'); o.clk = ck ? [...ck.querySelectorAll('.fl')].map(f => f.dataset.c).join('') : null; o.clkOn = !!ck && ck.getClientRects().length > 0 && getComputedStyle(ck).visibility === 'visible'; return o; })); if (w.beat === w.beats - 1) { last = w; break; } }
      { const k0 = w.beat + '/' + w.page; await p.keyboard.press('ArrowRight'); for (let t = 0; t < 40; t++) { await sleep(45); const x = await W8(p); if (!x || x.mode !== 'intro' || x.beat + '/' + x.page !== k0) break; } } }
    R.last = last; return R; };

  /* ---------- 0 · the lines as data, and the typing engine ---------- */
  console.log('0 · data');
  ok('the dashboard’s typing engine is the story’s, byte for byte', fs.readFileSync(path.join(ROOT, 'imperial-stack/v2/line.js')).equals(fs.readFileSync(path.join(ROOT, 'imperial-stack/story/line.js'))));
  { const { c, p } = await page('#circuit', 1366, 768, { 'isx-intro': 'off' }); const D = await p.evaluate(() => JSON.parse(JSON.stringify(ISX.LINES)));
    const bad = [], long = [], untag = [];
    for (const k of ['profit']) D[k].intro.forEach(B => B.pages.forEach(P => { (P.cue || []).forEach(q => { if (q[0] && P.s.indexOf(q[0]) < 0) bad.push([k, B.id, q[0]]); }); if (!/^(v|vf|n)$/.test(P.tag || '')) untag.push([k, B.id]); if (!(P.cue || []).length && !(P.on || []).length && B.pages.length === 1 && B.id !== 'globe') long.push([k, B.id]); }));
    ok('every cue is named by words that stand in its page', !bad.length, bad); ok('every page says whose words it is (v, vf or n)', !untag.length, untag);
    ok('the order: 22 beats, a beat for each chapter’s chip', D.profit.intro.length === 22 && Object.values(D.profit.steps).every(id => D.profit.intro.some(B => B.id === id)), D.profit.intro.length);
    await c.close(); }

  for (const [W, H] of (only === 'sim' ? [] : sizes)) { const ph = W < 641, tag = W + '×' + H;
    if (only !== 'circuit') { console.log('2 · the order, ' + tag);
      { const { c, p } = await page('#profit', W, H); const on = await boxOn(p, 'profit', 'intro');
        ok(tag + ' a first visit: no entry screen; the introduction plays on the stage', on && await p.evaluate(() => !document.getElementById('isx-enter') && !!document.querySelector('.orr.stg.en') && !document.querySelector('.orr-skip')));
        if (on) { const sig = () => ISX.orrEnLive.sig(); const s0 = await p.evaluate(sig), R = await walk(p, sig), S = [s0].concat(R.sigs), same = S.map((x, i) => i && x === S[i - 1] ? i : 0).filter(Boolean);
          ok(tag + ' every beat changes the picture', R.sigs.length === 22 && !same.length, { n: R.sigs.length, same });
          if (!ph) ok(tag + ' the lens: every page’s words, the name rail and the key stand inside the rim (8px or more)', R.rim >= 8 && R.rim < 1e9, [R.rim, R.rimAt]);
          ok(tag + ' the timeline: ' + R.evN + ' events, none open before its beat, the last open at the end', R.evN === 14 && !R.early.length && R.unl[0] === 1 && R.unl[R.unl.length - 1] === 14 && R.unl.every((x, i) => !i || x >= R.unl[i - 1]), { early: R.early, unl: R.unl });
          if (!ph) { const tb = await p.evaluate(async () => { const b = document.querySelectorAll('#isx-nrb .nrb-ev')[3]; b.click(); await new Promise(r => setTimeout(r, 500)); const w = ISX.narrator.where(), open = [...document.querySelectorAll('#isx-nrb .nrb-ev')].filter(e => !e.disabled).length, id = ISX.LINES.profit.intro[w.beat].id; ISX.narrator.go(21); await new Promise(r => setTimeout(r, 400)); while (ISX.narrator.where().page < ISX.narrator.where().pages - 1 || ISX.narrator.where().typing) { ISX.narrator.next(); await new Promise(r => setTimeout(r, 120)); } return { id, open, typing: w.typing }; });
            ok(tag + ' the timeline: an open event is a way back (1944), whole, and what was unlocked stays unlocked', tb.id === 'y1944' && tb.open === 14 && !tb.typing, tb); await sleep(600); }
          { const BT = await p.evaluate(() => ISX.LINES.profit.intro.map(b => [b.id, b.clk == null ? null : b.clk])), G = R.guests, at = id => G[BT.findIndex(b => b[0] === id)] || { on: [] };
            const clkBad = BT.map((b, i) => !G[i] || !G[i].clkOn || (b[1] != null ? G[i].clk !== b[1] : !/^(19|20)\d\d$/.test(G[i].clk)) ? [b[0], G[i] && G[i].clk] : 0).filter(Boolean);
            ok(tag + ' the flip clock: a drawn scene’s date (a blank tile where it gives none), then the picture’s year', !clkBad.length && G.length === 22, [G.length].concat(clkBad.slice(0, 4)));
            const pilOn = BT.map((b, i) => G[i] && G[i].on.includes('pil') ? b[0] : 0).filter(Boolean);
            ok(tag + ' the left column’s guests: steel at the rivals, Britain’s machine, 29 figures at three billion, the iPhone; each leaves with its beat', at('rivals').on.includes('stl') && !at('late').on.includes('stl') && at('again').on.includes('gh') && at('billion').on.includes('cnt') && at('billion').fig === 29 && !at('trips').on.includes('cnt') && at('trips').on.includes('iph'), [at('rivals').on, at('again').on, at('billion').on, at('billion').fig, at('trips').on]);
            ok(tag + ' the three pillars stand from their beat to the crisis and are gone on the last page', pilOn.join() === 'pillars,second,china,west,moscow,crisis', pilOn);
            const out = G.map((g, i) => g.out.length ? [BT[i][0], g.out] : 0).filter(Boolean); ok(tag + ' no panel’s words leave its plate', !out.length, out.slice(0, 3));
            /* EN-1d (13 Dec): the lit eyes belong to today's drawing; the older eras show his era portrait (engraving, press photo, pixels) without them */
            { const E = await p.evaluate(() => { const b = document.getElementById('isx-nrb'), y = b.querySelector('.nrb-hy'), era = document.getElementById('isx-root').dataset.era || '', f = b.querySelector('.nrb-hf'), shown = !!y && getComputedStyle(y).display !== 'none';
                return { era: era, shown: shown, sheet: f ? getComputedStyle(f).backgroundImage.replace(/^.*\//, '').replace(/["')]+$/, '') : '', ok: b.dataset.eyes === '1' && !!y && /elias-eyes/.test(b.style.getPropertyValue('--nrb-eyes')) && (era && era !== 'now' ? !shown && /elias-era-/.test(f ? getComputedStyle(f).backgroundImage : '') : shown) }; });
              ok(tag + ' the hologram’s eyes: a second sheet over the same face (today’s era; an older era shows its own portrait without them)', E.ok, E); } }
          ok(tag + ' no page is taller than its room or off the screen; each stands whole', !R.over.length, R.over.slice(0, 3)); ok(tag + ' a press never skips', R.skipped === 0, R.skipped); ok(tag + ' Back gives the page before, whole', R.backOk === true);
          ok(tag + ' the last beat hands over: Play is there and lit', await p.evaluate(() => { const b = document.querySelector('.orr-play'); return !!b && b.getClientRects().length > 0 && b.classList.contains('nrb-lit'); }));
          await p.keyboard.press('ArrowRight'); await sleep(1300);
          ok(tag + ' “Play the years”: the working view in 2026, its tools back, the key kept, the chip', await p.evaluate(() => !ISX.narrator.on && !document.querySelector('.orr.stg.en, .orr.stg.intro, .orr.stg.calm') && /2026/.test(document.querySelector('.orr-yr').textContent) && [...document.querySelectorAll('.orr-ct .orr-yr .fl')].map(f => f.dataset.c).join('') === '2026' && localStorage.getItem('isx-enter-profit') === '1' && !!document.querySelector('#isx-nrbchip-profit:not([hidden])')), await p.evaluate(() => [document.querySelector('.orr.stg').className, document.querySelector('.orr-yr').textContent])); }
        await c.close(); }
      { const { c, p } = await page('#profit', W, H); await boxOn(p, 'profit', 'intro'); await p.keyboard.press('Escape'); await sleep(1500);
        ok(tag + ' Escape skips: chapter 1 in 1995 as told, with its rings and bodies', await p.evaluate(() => { const w = document.querySelector('.orr.stg'); return !ISX.narrator.on && !w.classList.contains('en') && w.classList.contains('b-r2') && w.classList.contains('b-us') && /1995/.test(document.querySelector('.orr-yr').textContent) && !!document.querySelector('.orr-nar .bt.all'); }));
        await p.evaluate(() => document.getElementById('isx-nrbchip-profit').click()); const l1 = await boxOn(p, 'profit', 'line'), w = l1 ? await W8(p) : null;
        ok(tag + ' the chip: what the introduction said of this chapter', !!w && /Under its umbrella/.test(w.text), w && w.text);
        await p.evaluate(() => document.querySelector('#isx-nrb .nrb-skip').click()); ok(tag + ' “Play the introduction” plays it again', await boxOn(p, 'profit', 'intro')); await c.close(); }
      if (ph) { const { c, p } = await page('#profit', W, H); await boxOn(p, 'profit', 'intro');   /* EN-1b: the stage lay over the phone's top bar while the order was told */
        const open = await p.locator('#isx-ph-pickb').tap({ timeout: 6000 }).then(() => sleep(600)).then(() => p.evaluate(() => { const it = document.querySelector('.pp-i[data-for="isx-v-map"]'), r = it.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return document.getElementById('isx-ph-pickb').getAttribute('aria-expanded') === 'true' && !!e && it.contains(e); }), () => false);
        ok(tag + ' while the order is told the top bar answers: the tab picker opens, above the telling', open);
        if (open) { await p.locator('.pp-i[data-for="isx-v-map"]').tap({ timeout: 6000 }).catch(() => {}); await sleep(1800); ok(tag + ' leaving for another tab ends the telling', await p.evaluate(() => ISX.view === 'map' && !ISX.narrator.on && !document.querySelector('.orr.stg.en'))); }
        await c.close(); }
      { const { c, p } = await page('#profit', W, H, { 'isx-enter-profit': '1' }); await sleep(3000);
        ok(tag + ' a returning reader: the working view, no box, the chip', await p.evaluate(() => !ISX.narrator.on && !document.querySelector('.orr.stg.en') && !!document.querySelector('.orr-nar .bt.all') && !!document.querySelector('#isx-nrbchip-profit:not([hidden])')));
        await p.evaluate(() => document.querySelector('.orr-play').click()); await sleep(2500);
        ok(tag + ' Play runs the film from chapter 1 (no prologue)', await p.evaluate(() => /Pause/.test(document.querySelector('.orr-play').textContent) && !document.querySelector('.orr-skip'))); await c.close(); }
      { const { c, p } = await page('#profit', W, H, { 'isx-intro': 'off' }); await sleep(3000);
        ok(tag + ' ‘off’ keeps the introduction and the chip away', await p.evaluate(() => !ISX.narrator.on && !document.querySelector('.orr.stg.en') && !document.querySelector('#isx-nrbchip-profit:not([hidden])'))); await c.close(); } } }
  /* ---------- 3 · the Machinery, told by T. Bill (EN-2, 13 Dec 2026; v2/tbill.js, v2/lines.js 'sim'). --only=sim runs this part alone ----------
     His device is the tab's own: a secure line at the foot of the map and one decision ticket a call. The rules checked: no entry screen;
     the whole machine lit as he begins; a press never skips; every page says something and (bar the choice and the records) changes the
     picture; a ticket is one screen with three dated figures and two options, and moves on only by a signature; the stamp lands; the map
     answers; Back from the first answer gives the ticket unsigned; the line never covers the map on a laptop; modern type (no pixel face);
     the four signatures unlock the page's own printer; the end and Skip hand the tab over; a returning reader lands on the working view
     with the chip; 'off' keeps everything away; reduced motion shows each page whole. */
  if (!only || only === 'sim') for (const [W, H] of sizes) { const ph = W < 641, tag = 'sim ' + W + '×' + H; console.log('3 · the machinery, ' + tag);
    const st = p => p.evaluate(() => { const T = ISX.tbill, pg = T.pageOf(T.k) || {}, l = document.querySelector('#isx-tbl'), say = l && l.querySelector('.tb-say'), tk = document.querySelector('#isx-tbk .tb-tk');
      const low = Math.max(...[...document.querySelectorAll('#isx-rmap .fn rect, #isx-rmap .fzg rect')].map(r => r.getBoundingClientRect().bottom));
      return { on: T.on, k: T.k, t: pg.t, part: pg.part, c: pg.c, typing: T.typing, lit: T.lit().join(','), nodes: [...document.querySelectorAll('#isx-rmap .fn.tb-n')].map(g => g.dataset.n).join(','), text: say ? say.textContent.trim() : '', top: l ? Math.round(l.getBoundingClientRect().top) : null, low: Math.round(low),
        font: l ? getComputedStyle(say).fontFamily : '', tk: tk ? { bottom: Math.round(tk.getBoundingClientRect().bottom), figs: tk.querySelectorAll('.tb-fig').length, opts: tk.querySelectorAll('.tb-opt').length, font: getComputedStyle(tk.querySelector('h2')).fontFamily + ' ' + getComputedStyle(tk.querySelector('.tb-fig b')).fontFamily, scroll: document.querySelector('#isx-tbk').scrollHeight - document.querySelector('#isx-tbk').clientHeight } : null,
        bar: (document.querySelector('#isx-s2bar .rt') || { dataset: {} }).dataset.id, enter: !!document.querySelector('#isx-enter'), chip: !!document.querySelector('#isx-tb-chip:not([hidden])') }; });
    const press = async p => { await p.evaluate(() => ISX.tbill.go()); await sleep(60); };
    { const { c, p } = await page('#simulator', W, H); await sleep(3600); let s = await st(p);
      ok(tag + ' a first visit: T. Bill is on the line, no entry screen', s.on && s.k === 0 && !s.enter && s.top != null, s);
      ok(tag + ' the whole machine is lit as he begins (75 lines)', s.lit.split(',').length === 75, s.lit.split(',').length);
      if (!ph) ok(tag + ' the page’s one bar carries his route', s.bar === 'tb', s.bar);
      ok(tag + ' modern type on the line (no pixel face)', /Saira/.test(s.font) && !/Departure|VT323|Plex/.test(s.font), s.font);
      await p.evaluate(() => ISX.tbill.start(0, true)); await sleep(300); s = await st(p);
      if (s.typing) { await press(p); const a = await st(p); ok(tag + ' a press never skips: the first press makes the line whole', a.k === 0 && !a.typing, a); }
      await press(p); s = await st(p); ok(tag + ' the second press moves on', s.k === 1, s.k);
      await p.keyboard.press('Escape'); await sleep(900); s = await st(p);
      ok(tag + ' Escape hands the tab over: the working view, the page’s own bar, the chip', !s.on && s.top == null && s.chip && (ph || s.bar === 'sim'), s);
      await p.evaluate(() => document.querySelector('#isx-tb-chip').click()); await sleep(900); s = await st(p);
      ok(tag + ' the chip brings him back to the reader’s place', s.on && s.k === 1, s);
      await c.close(); }
    for (const picks of [['b', 'b', 'a', 'a'], ['a', 'a', 'b', 'b']]) { const { c, p } = await page('#simulator', W, H); await sleep(3200);
      await p.evaluate(() => ISX.tbill.start(0, true)); await sleep(400);
      const bad = { empty: [], long: [], same: [], cover: [], ticket: [], held: [], stamp: [], ans: [] }; let prev = null, n = 0, signed = 0, backOk = null, s;
      for (let i = 0; i < 80; i++) { s = await st(p); if (!s.on) break; n++;
        if (s.t === 'ticket') { await sleep(700); s = await st(p);
          if (!s.tk || s.tk.figs !== 3 || s.tk.opts !== 2 || (!ph && (s.tk.bottom > H || s.tk.scroll > 1)) || /Departure|VT323/.test(s.tk.font)) bad.ticket.push([s.c, s.tk]);
          await press(p); await press(p); const h = await st(p); if (h.k !== s.k) bad.held.push(s.c);
          await p.evaluate(o => document.querySelector('#isx-tbk [data-sign="' + o + '"]').click(), picks[s.c]); await sleep(500);
          if (!(await p.evaluate(() => !!document.querySelector('#isx-tbk .tb-opt.is-on .tb-stamp') && /Executed/.test(document.querySelector('#isx-tbk .tb-stamp').textContent)))) bad.stamp.push(s.c);
          await sleep(2300); const a = await st(p); if (a.t !== 'ans' || !(a.lit || a.nodes) || !a.text) bad.ans.push([s.c, a.t, a.lit]); signed++;
          if (backOk === null) { await p.evaluate(() => ISX.tbill.back()); await sleep(500); backOk = await p.evaluate(() => { const T = ISX.tbill; return T.pageOf(T.k).t === 'ticket' && !document.querySelector('#isx-tbk .tb-opt.is-on') && !Object.keys(T.pick).length; });
            await sleep(700); await p.evaluate(o => document.querySelector('#isx-tbk [data-sign="' + o + '"]').click(), picks[0]); await sleep(2900); }
          prev = null; continue; }
        if (s.typing) { await press(p); s = await st(p); }
        const words = s.text.split(/\s+/).filter(Boolean).length; if (!words) bad.empty.push(s.k); if (words > (s.t === 'rec' ? 60 : 36)) bad.long.push([s.k, words]);
        const sig = s.text + '|' + s.lit + '|' + s.nodes; if (prev === sig) bad.same.push(s.k); prev = sig;
        if (!ph && s.top < s.low) bad.cover.push([s.k, s.top, s.low]);
        await press(p); await sleep(40); }
      const end = await p.evaluate(() => ({ on: ISX.tbill.on, printer: JSON.parse(localStorage.getItem('isx-printer') || '[]').length, chip: !!document.querySelector('#isx-tb-chip:not([hidden])'), bar: (document.querySelector('#isx-s2bar .rt') || { dataset: {} }).dataset.id, lit: ISX.tbill.lit().length, th: ISX.root.classList.contains('tb-on') }));
      const nm = tag + ' signing ' + picks.join('');
      ok(nm + ': the route runs to its end by presses and four signatures', !end.on && signed === 4 && n > 20, { n, signed, end });
      ok(nm + ': every page says something', !bad.empty.length, bad.empty);
      ok(nm + ': one or two sentences a press (36 words at most; a record 60)', !bad.long.length, bad.long);
      ok(nm + ': every press changes the line or the picture', !bad.same.length, bad.same);
      if (!ph) ok(nm + ': the line never covers the map', !bad.cover.length, bad.cover.slice(0, 4));
      ok(nm + ': a ticket is one screen: three figures, two options, modern type' + (ph ? '' : ', inside the window'), !bad.ticket.length, bad.ticket.slice(0, 2));
      ok(nm + ': a ticket moves on only by a signature', !bad.held.length, bad.held);
      ok(nm + ': the stamp “Executed” lands on the signed option', !bad.stamp.length, bad.stamp);
      ok(nm + ': after the ticket the map answers and he reports', !bad.ans.length, bad.ans);
      ok(nm + ': Back from the first answer gives the ticket unsigned', backOk === true, backOk);
      ok(nm + ': the end hands the tab over; the four signatures unlocked the printer', end.printer === 4 && end.chip && !end.lit && !end.th && (ph || end.bar === 'sim'), end);
      await c.close(); }
    { const { c, p } = await page('#simulator', W, H, {}, { rm: true }); await sleep(3200); const s = await st(p);
      ok(tag + ' reduced motion: the first line stands whole at once', s.on && !s.typing && /T\. Bill/.test(s.text), s); await press(p); const a = await st(p); ok(tag + ' reduced motion: one press moves on, whole', a.k === 1 && !a.typing, a);
      if (!ph) { await p.click('#isx-v-map'); await sleep(1800); ok(tag + ' leaving for another tab ends the telling', await p.evaluate(() => ISX.view === 'map' && !ISX.tbill.on && !document.querySelector('#isx-tbl'))); }
      await c.close(); }
    { const { c, p } = await page('#simulator', W, H, { 'isx-enter-fin': '1' }); await sleep(3000); const s = await st(p);
      ok(tag + ' a returning reader: the working view, no line, the chip', !s.on && s.top == null && s.chip && !s.enter, s); await c.close(); }
    { const { c, p } = await page('#simulator', W, H, { 'isx-intro': 'off' }); await sleep(3000); const s = await st(p);
      ok(tag + ' ‘off’ keeps him and the chip away', !s.on && s.top == null && !s.chip && !s.enter, s);
      ok('his lines: “Mr President”, never “Mr Secretary”; no China on this tab', await p.evaluate(() => { const t = JSON.stringify(ISX.LINES.sim); return /Mr President/.test(t) && !/Mr Secretary/.test(t) && !/China|Chinese|Beijing/.test(t); })); await c.close(); } }
  ok('no page errors', !errors.length, errors.slice(0, 4));
  console.log(`\n${pass} passed, ${fail} failed`); await b.close(); if (srv) srv.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
