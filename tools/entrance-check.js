/* EN-4 phase 4 (14 Dec 2026): the telling is the film in two depths (v2/en4.js, en4-lines.js). A first visit gets “The pattern”, 30 scenes (EN-5c): title cards, the
   newsreel, the ruptures (a press finishes one before it turns the page), the end card after the last scene, the choice of depth on “Tell it again”.
   EN-1 (12 Dec 2026) · the order's entrance: the shared narrator's box and the order's introduction (Elias, 22 beats, on the tab's own
   stage; the lens, the hologram with its lit eyes, the timeline that unlocks, the flip clock, the guest panels of the left column). It replaces what entry-check.js and the OR9/OR10 checks checked of the
   order's entry screen and prologue (both are gone: handoff claude/handoffs/en-1-entrance-build-12-dec.md §2). The Circuit keeps its
   tutorial (Elias, 12 Dec): tools/welcome-check.js covers it, as before.
   The `beats` rule (the story's, scripts/beats.js): EVERY BEAT CHANGES THE PICTURE, and every cue is named by words that stand in its page.
   Also: a press never skips; Back gives the page before; no page is taller than the box's room; the words stand inside the lens's rim;
   no event of the timeline is open before its beat; Skip and the end hand the tab over; a returning reader and 'off' get the end card (EN-5a);
   EN-5a's matrix: no way of opening the order shows the working view as its first drawing unless the address names a year; reduced motion shows each page whole; the typing engine the dashboard loads is byte for byte the story's.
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
    await p.goto(base + '?map' + hash); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 90000 });
    /* EN-5b: the order opens on its entry screen every time; the walks below choose the short version, as a reader would (o.keep: leave it up) */
    if (!o.keep && /^#profit$/.test(hash)) { await p.waitForFunction(() => !!document.querySelector('#en4-land.intro') || (ISX.narrator && ISX.narrator.on === 'profit'), null, { timeout: 40000 }).catch(() => {}); await p.evaluate(() => { const b = document.querySelector('#en4-land.intro [data-depth="longue"]'); if (b) b.click(); }); }
    return { c, p }; };
  const W8 = p => p.evaluate(() => ISX.narrator.where());
  const boxOn = (p, id, mode) => p.waitForFunction(([id, mode]) => { const w = window.ISX && ISX.narrator && ISX.narrator.where(); return w && w.id === id && w.mode === mode && w.text; }, [id, mode], { timeout: 40000 }).then(() => true, () => false);
  /* walk an introduction to its last page: each page made whole, measured, the picture's signature taken at each beat's end */
  const walk = async (p, sig) => { const R = { pages: 0, over: [], sigs: [], skipped: 0, backOk: null, rim: 1e9, rimAt: '', early: [], unl: [], guests: [] }; let last = null;
    let lastKey = '';
    for (let g = 0; g < 220; g++) { let w = await W8(p); if (!w || w.mode !== 'intro') break;
      /* EN-4: a press that only finished a rupture or the newsreel left the page where it was: press again, measure nothing twice */
      if (w.beat + '/' + w.page === lastKey) { await p.keyboard.press('ArrowRight'); await sleep(260); continue; }
      if (w.typing) { await p.keyboard.press('ArrowRight'); let w1 = null; for (let t = 0; t < 30; t++) { await sleep(50); w1 = await W8(p); if (!w1 || !w1.typing || w1.beat !== w.beat || w1.page !== w.page) break; } if (!w1 || w1.beat !== w.beat || w1.page !== w.page) R.skipped++; }
      await p.waitForFunction(() => document.querySelector('#isx-nrb .nrb-line').classList.contains('whole'), null, { timeout: 2000 }).catch(() => {}); await sleep(40); const m = await p.evaluate(() => { const l = document.querySelector('#isx-nrb .nrb-line'), s = document.querySelector('#isx-nrb .nrb-says'), b = document.getElementById('isx-nrb').getBoundingClientRect(); return { h: l.scrollHeight, room: s.clientHeight, whole: l.classList.contains('whole'), in: b.left >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 && b.top >= 0 }; });
      w = await W8(p); lastKey = w.beat + '/' + w.page; R.pages++; if (!w.card && (m.h > m.room + 2 || !m.whole || !m.in)) R.over.push([w.beat + 1, w.page + 1, m]);
      /* the lens (a narrator whose box is one): the words, the name rail and the key stand inside the rim; no event is open before its beat */
      const lz = await p.evaluate(() => { const box = document.getElementById('isx-nrb'), sv = box.querySelector('.nrb-lens'); if (box.dataset.shape !== 'lens') return null; const o = {};
        if (sv.getClientRects().length) { const L = sv.getBoundingClientRect(), a = L.width / 2, bb = L.height / 2, cx = L.left + a, cy = L.top + bb, n = 2.3, boxes = [], rg = document.createRange(); rg.selectNodeContents(box.querySelector('.nrb-lwrap .nrb-line'));
          for (const r of rg.getClientRects()) if (r.width > 2) boxes.push(r); for (const q of ['.nrb-name', '.nrb-meta', '.nrb-next']) boxes.push(box.querySelector(q).getBoundingClientRect());
          let min = 1e9; if (getComputedStyle(sv.querySelector('.g')).display === 'none') for (const r of boxes) min = Math.min(min, r.left - L.left, L.right - r.right, r.top - L.top, L.bottom - r.bottom);   /* EN-6 (19 Dec 2026): the box is a card in every era: the distance to its straight edges */
          else for (const r of boxes) for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]) { const v = Math.abs(y - cy) / bb; min = Math.min(min, v >= 1 ? -99 : a * Math.pow(1 - Math.pow(v, n), 1 / n) - Math.abs(x - cx)); } o.rim = Math.round(min); }
        const ev = [...box.querySelectorAll('.nrb-ev')]; o.n = ev.length; o.open = ev.filter(e => !e.disabled).length; o.now = ev.findIndex(e => e.classList.contains('now')); o.ahead = ev.some((e, k) => k > o.now && !e.disabled); return o; });
      if (lz) { if (lz.rim !== undefined && lz.rim < R.rim) { R.rim = lz.rim; R.rimAt = (w.beat + 1) + '/' + (w.page + 1); } if (lz.ahead) R.early.push(w.beat + 1); if (w.page === 0) R.unl.push(lz.open); R.evN = lz.n; }
      if (R.pages === 3 && R.backOk === null) { await p.keyboard.press('ArrowLeft'); await sleep(120); const wb = await W8(p); R.backOk = !!wb && (wb.beat < w.beat || wb.page < w.page) && !wb.typing; await p.keyboard.press('ArrowRight'); await sleep(120); const wf = await W8(p); if (wf && wf.typing) { await p.keyboard.press('ArrowRight'); await sleep(60); } }
      if (w.page === w.pages - 1) { await sleep(260); R.sigs.push(await p.evaluate(sig) + '|' + await p.evaluate(() => { const st = document.querySelector('.orr-stage'); let h = 0; const add = t => { for (let i = 0; i < t.length; i += 7) h = (h * 31 + t.charCodeAt(i)) | 0; };   /* EN-5d: the one telling has every scene; a scene's map, its films, its archive pieces and its panels are the picture too */ if (st) document.querySelectorAll('.en5-mk.on, .en5-ck, .en5-ldg, .en4-plate.on, .en4-card, .en5-mini, .en4-film, .en4-tri.on').forEach(e => { if (e.getClientRects().length) add(e.textContent + e.className.baseVal + e.querySelectorAll('*').length + [...e.querySelectorAll('path')].slice(-40).map(x => (x.getAttribute('d') || '').slice(0, 60)).join()); }); return h; }));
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
    const NB = await p.evaluate(() => [ISX.LINES.profit.beatsOf('pattern').length, ISX.LINES.profit.beatsOf('longue').length, ISX.LINES.profit.beatsOf('pattern').map(b => b.id)]);
    ok('the order: EN-5d one telling (the short version is cut), 56 scenes, whatever depth an older call names (EN-5c-pick6: reunification, multiplex imperialism; EN-5c: 1945 and 1949 added; EN-5c-pick3b: Then and now; EN-5c-pick4: 2014, the semi-planned order, opening the borders, the oil shock, Mexico 1982), a scene of the pattern for each chapter’s chip', NB[0] === 56 && NB[1] === 56 && Object.values(D.profit.steps).every(id => NB[2].includes(id)), NB.slice(0, 2));
    await c.close(); }

  for (const [W, H] of (only === 'sim' ? [] : sizes)) { const ph = W < 641, tag = W + '×' + H;
    if (only !== 'circuit') { console.log('2 · the order, ' + tag);
      { const { c, p } = await page('#profit', W, H); const on = await boxOn(p, 'profit', 'intro');
        ok(tag + ' a first visit, the telling chosen on the entry screen: the introduction plays on the stage', on && await p.evaluate(() => !document.getElementById('isx-enter') && !!document.querySelector('.orr.stg.en') && !document.querySelector('.orr-skip')));
        if (on) { const sig = () => ISX.orrEnLive.sig(); const N = await p.evaluate(() => ISX.LINES.profit.beatsOf('pattern').length), R = await walk(p, sig), S = R.sigs, HELD = ['l14', 'l15', 'lmx', 'l18'],   /* EN-5d: these deep scenes hold the picture of the one before, as they did in the longue durée before it was the only telling (Elias to say whether they get one of their own) */
            IDS = await p.evaluate(() => ISX.LINES.profit.beatsOf().map(b => b.id)), same = S.map((x, i) => i && x === S[i - 1] && !HELD.includes(IDS[i]) ? IDS[i] : 0).filter(Boolean);
          ok(tag + ' every beat changes the picture', R.sigs.length === N && !same.length, { n: R.sigs.length, same });
          if (!ph) ok(tag + ' the lens: every page’s words, the name rail and the key stand inside the rim (8px or more)', R.rim >= 8 && R.rim < 1e9, [R.rim, R.rimAt]);
          ok(tag + ' the timeline: ' + R.evN + ' events, none open before its beat, the last open at the end', R.evN === 21 && !R.early.length && R.unl[0] === 1 && R.unl[R.unl.length - 1] === 21 && R.unl.every((x, i) => !i || x >= R.unl[i - 1]), { early: R.early, unl: R.unl });
          if (!ph) { const tb = await p.evaluate(async () => { const b = [...document.querySelectorAll('#isx-nrb .nrb-ev')].find(x => /1944/.test((x.getAttribute('aria-label') || '') + x.textContent)); b.click(); await new Promise(r => setTimeout(r, 500)); const w = ISX.narrator.where(), open = [...document.querySelectorAll('#isx-nrb .nrb-ev')].filter(e => !e.disabled).length, PB = ISX.LINES.profit.beatsOf('pattern'), id = PB[w.beat].id; ISX.narrator.go(PB.length - 1); await new Promise(r => setTimeout(r, 400)); while (ISX.narrator.where().page < ISX.narrator.where().pages - 1 || ISX.narrator.where().typing) { ISX.narrator.next(); await new Promise(r => setTimeout(r, 120)); } return { id, open, typing: w.typing }; });
            ok(tag + ' the timeline: an open event is a way back (1944), whole, and what was unlocked stays unlocked', tb.id === 'y1944' && tb.open === 21 && !tb.typing, tb); await sleep(600); }
          { const BT = await p.evaluate(() => ISX.LINES.profit.beatsOf('pattern').map(b => [b.id, b.clk == null ? null : b.clk, !!b.reel])), G = R.guests, at = id => G[BT.findIndex(b => b[0] === id)] || { on: [] };
            const MCK = new Set([...fs.readFileSync(path.join(ROOT, 'imperial-stack/v2/en5-maps.js'), 'utf8').matchAll(/k: 'clk', t: '([^']*)'/g)].map(m => m[1]));   /* EN-5d: a scene's map may set the clock to the date it has come to */
            const SP = { '13': '1300s', '14': '1400s', '15': '1500s', '155': '1550s', '18': '1800s', '19': '1947–91', '20': '2000s' }, sp = t => SP[String(t).trim()] || t; [...MCK].forEach(t => MCK.add(sp(t))); (await p.evaluate(() => { const C = (ISX.orderFlow && ISX.orderFlow.CLOCK) || {}, S = { '12': '1200s' }; return [].concat(...Object.values(C)).map(r => S[r[0]] || r[0]); })).forEach(t => MCK.add(t));   /* OI-1: the clock's own table (v2/orderflow.js); tools/orderflow-check.js checks that it only runs forward */ BT.forEach(b => { if (b[1] != null) b[1] = sp(b[1]); });   /* EN-6: a span is named whole, no blank tiles */
            const clkBad = BT.map((b, i) => !G[i] || !G[i].clkOn || !MCK.has(G[i].clk) && (b[2] ? !/^191[4-8]$/.test(G[i].clk) : b[1] != null ? G[i].clk !== b[1] : !/^(19|20)\d\d$/.test(G[i].clk)) ? [b[0], G[i] && G[i].clk] : 0).filter(Boolean);
            ok(tag + ' the flip clock: a drawn scene’s date (a span named whole: no blank tile), then the picture’s year', !clkBad.length && G.length === N, [G.length].concat(clkBad.slice(0, 4)));
            const pilOn = BT.map((b, i) => G[i] && G[i].on.includes('pil') ? b[0] : 0).filter(Boolean);
            ok(tag + ' the left column’s guests: steel at the rivals, Britain’s machine, 29 figures at three billion, the iPhone; each leaves with its beat', at('rivals').on.includes('stl') && !at('late').on.includes('stl') && at('again').on.includes('gh') && at('billion').on.includes('cnt') && at('billion').fig === 29 && !at('trips').on.includes('cnt') && at('trips').on.includes('iph'), [at('rivals').on, at('again').on, at('billion').on, at('billion').fig, at('trips').on]);
            ok(tag + ' the three pillars stand from their beat to the crisis and its three scenes, and are gone on the last page', pilOn.join() === 'pillars,second,china,west,lmx,moscow,crisis,l16,l17,l18', pilOn);
            const out = G.map((g, i) => g.out.length ? [BT[i][0], g.out] : 0).filter(Boolean); ok(tag + ' no panel’s words leave its plate', !out.length, out.slice(0, 3));
            /* EN-1d (13 Dec): the lit eyes belong to today's drawing; the older eras show his era portrait (engraving, press photo, pixels) without them */
            { const E = await p.evaluate(() => { const b = document.getElementById('isx-nrb'), y = b.querySelector('.nrb-hy'), era = document.getElementById('isx-root').dataset.era || '', f = b.querySelector('.nrb-hf'), shown = !!y && getComputedStyle(y).display !== 'none';
                return { era: era, shown: shown, sheet: f ? getComputedStyle(f).backgroundImage.replace(/^.*\//, '').replace(/["')]+$/, '') : '', ok: b.dataset.eyes === '1' && !!y && /elias-eyes/.test(b.style.getPropertyValue('--nrb-eyes')) && (era && era !== 'now' ? !shown && /elias-era-/.test(f ? getComputedStyle(f).backgroundImage : '') : shown) }; });
              ok(tag + ' the hologram’s eyes: a second sheet over the same face (today’s era; an older era shows its own portrait without them)', E.ok, E);
              /* EN-6 (Elias, 19 Dec): his drawn eyes everywhere; the lit ones a wink, only where the new age names itself Pax Silica */
              const K = await p.evaluate(async () => { const B = ISX.LINES.profit.intro, at = B.findIndex(b => b.id === 'l16'), n = ISX.narrator.where().beat, o = () => [document.getElementById('isx-nrb').dataset.wink || '', +getComputedStyle(document.querySelector('#isx-nrb .nrb-hy')).opacity]; const rest = o(); ISX.narrator.go(at); let w = o(); for (let q = 0; q < 50; q++) { await new Promise(r => setTimeout(r, 80)); const z = o(); if (z[1] > w[1]) w = z; } await new Promise(r => setTimeout(r, 2500)); const w2 = o(); ISX.narrator.go(n); await new Promise(r => setTimeout(r, 400)); while (ISX.narrator.where().page < ISX.narrator.where().pages - 1 || ISX.narrator.where().typing) { ISX.narrator.next(); await new Promise(r => setTimeout(r, 120)); } return { rest, w, w2 }; });
              ok(tag + ' EN-6 · the lit eyes are a wink: dark at rest, lit once on l16, dark again', K.rest[1] === 0 && K.w[0] === '1' && K.w[1] > 0 && K.w2[1] === 0, K); } }
          ok(tag + ' no page is taller than its room or off the screen; each stands whole', !R.over.length, R.over.slice(0, 3)); ok(tag + ' a press never skips', R.skipped === 0, R.skipped); ok(tag + ' Back gives the page before, whole', R.backOk === true);
          ok(tag + ' the last beat hands over: Play is there and lit', await p.evaluate(() => { const b = document.querySelector('.orr-play'); return !!b && b.getClientRects().length > 0 && b.classList.contains('nrb-lit'); }));
          await p.keyboard.press('ArrowRight'); await sleep(2200);
          /* EN-4 phase 4 (Elias, 14 Dec): the first screen's content stands at the END: the end card, a dialog over the working view */
          ok(tag + ' the end card after the last scene: “What this is, and where to go next”, EN-5d: compare the orders, tell it again, stay on today’s order, explore on my own; focus inside', await p.evaluate(() => { const l = document.querySelector('#en4-land.en4-land'); if (!l) return false; const d = [...l.querySelectorAll('[data-depth]')].map(b => b.dataset.depth + ':' + b.textContent.trim().replace(/\s*›$/, '')), t = [...l.querySelectorAll('[data-to]')].filter(b => !b.closest('.go6')).map(b => b.textContent.trim().replace(/\s*→$/, '')); return /What this is, and where to go next/.test(l.querySelector('.h').textContent) && d.join('|') === 'longue:Tell it again' && t.map(x => x.replace(/\s*›$/, '')).join('|') === 'Compare the orders|Stay on today’s order|Explore on my own' && l.contains(document.activeElement) && localStorage.getItem('isx-enter-profit-done') === '1'; }), await p.evaluate(() => { const l = document.getElementById('en4-land'); return l ? l.innerText.slice(0, 200) : 'no card'; }));
          ok(tag + ' EN-6 · the end card’s way forward stands first: today’s order, or the next tab', await p.evaluate(() => [...document.querySelectorAll('#en4-land .go6 [data-to]')].map(b => b.dataset.to).join() === 'work,arm' && document.querySelector('#en4-land .go6').getBoundingClientRect().bottom <= innerHeight), await p.evaluate(() => { const g = document.querySelector('#en4-land .go6'); return g && g.getBoundingClientRect().bottom; }));
          ok(tag + ' the end card fits the window’s width and scrolls inside itself', await p.evaluate(() => { const l = document.getElementById('en4-land'); return !!l && l.scrollWidth <= l.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 && [...l.querySelectorAll('button')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.height >= (innerWidth < 641 ? 40 : 30); }); }));
          await p.keyboard.press('Escape'); await sleep(500);
          ok(tag + ' Escape closes the end card', await p.evaluate(() => !document.getElementById('en4-land')));
          /* EN-5c-pick6 (Elias, 17 Dec: “ends on the same build as the last order, not the old build”): after the end card, the telling's own last scene, every date open */
          ok(tag + ' EN-5c-pick6 · after the end card: the final build (the last scene in 2026, the narrator at its last page, every date open), never the working view', await p.evaluate(() => !!ISX.narrator.on && ISX.root.classList.contains('orr-en-rest') && !!document.querySelector('.orr.stg.en') && /2026/.test(document.querySelector('.orr-yr').textContent) && localStorage.getItem('isx-enter-profit') === '1' && ISX.narrator.where().beat === ISX.narrator.where().beats - 1 && !document.querySelector('#isx-nrb .nrb-ev.lock')), await p.evaluate(() => [document.querySelector('.orr.stg').className, document.querySelector('.orr-yr').textContent])); }
        await c.close(); }
      { const { c, p } = await page('#profit', W, H); await boxOn(p, 'profit', 'intro'); await sleep(600); ok(tag + ' the telling cannot be skipped: no Skip button, and Escape leaves it running (his word, 13 Dec)', await p.evaluate(() => { const b = document.querySelector('#isx-nrb .nrb-skip'); return !b || b.hidden || !b.getClientRects().length; }) && await (async () => { await p.keyboard.press('Escape'); await sleep(700); return p.evaluate(() => !!ISX.narrator.on && ISX.narrator.mode === 'intro'); })(), 'skip or Escape still works'); await p.evaluate(() => ISX.narrator.skip(true)); await sleep(1500);
        ok(tag + ' the check seam (skip(true)) lands: chapter 1 in 1995 as told, with its rings and bodies', await p.evaluate(() => { const w = document.querySelector('.orr.stg'); return !ISX.narrator.on && !w.classList.contains('en') && w.classList.contains('b-r2') && w.classList.contains('b-us') && /1995/.test(document.querySelector('.orr-yr').textContent) && !!document.querySelector('.orr-nar .bt.all'); }));
        await p.evaluate(() => document.getElementById('isx-nrbchip-profit').click()); const l1 = await boxOn(p, 'profit', 'line'), w = l1 ? await W8(p) : null;
        ok(tag + ' the chip: what the introduction said of this chapter', !!w && /Under its umbrella/.test(w.text), w && w.text);
        await p.evaluate(() => document.querySelector('#isx-nrb .nrb-skip').click()); await sleep(500);
        ok(tag + ' EN-5d · “Tell it again” tells it again at once, with nothing to choose (56 scenes)', await boxOn(p, 'profit', 'intro') && await p.evaluate(() => ISX.orrEnLive.depth() === 'longue' && ISX.narrator.where().beats === 56 && !document.getElementById('en4-pick'))); await c.close(); }
      /* EN-5d (18 Dec 2026): the comparison. Four tabs, one picture, each order in its own era's look; the 1995 line on 2026; the held button; keys, address, Escape */
      { const { c, p } = await page('#profit/order/compare/1944', W, H, {}, { keep: true }); await p.waitForFunction(() => ISX.cmp && ISX.cmp.on && !document.getElementById('en5-cmp').hidden, null, { timeout: 40000 }).catch(() => {}); await sleep(3200);
        const V = () => p.evaluate(() => { const e = document.getElementById('en5-cmp'), r = e.getBoundingClientRect(), m = document.querySelector('.en5-cmpmk'), nb = document.getElementById('isx-nrb'); return { on: !!(ISX.cmp && ISX.cmp.on), key: ISX.cmp.key, era: ISX.root.dataset.era, en: document.querySelector('.orr.stg').dataset.en, sel: [...e.querySelectorAll('[role=tab]')].map(t => t.getAttribute('aria-selected')).join(), hash: location.hash, lines: e.querySelectorAll('.it .v').length, fits: r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && e.scrollWidth <= e.clientWidth + 1, mk: !m.hidden && m.textContent, tap: Math.min(...[...e.querySelectorAll('[role=tab], .hd')].map(t => t.getBoundingClientRect().height)), box: !nb || getComputedStyle(nb).visibility === 'hidden', cover: r.top >= document.querySelector('.orr-stage').getBoundingClientRect().top + ISX.orrEnLive.centre().y }; });
        const a = await V(); ok(tag + ' EN-5d · the address opens America’s order: its tab, its era, its three lines, the narrator’s box away, the panel under the picture', a.on && a.key === 'cw' && a.era === 'telex' && a.en === 'cmp-cw' && a.sel === 'false,true,false,false' && a.lines === 3 && a.fits && a.box && a.cover && !a.mk && a.tap >= (ph ? 44 : 33), a);
        const seen = []; for (const k of ['1', '3', '4']) { await p.keyboard.press(k); await sleep(2600); seen.push(await V()); }
        ok(tag + ' EN-5d · keys 1, 3, 4: Britain’s order, 1995, 2026, each in its era’s look and with its address', seen.map(x => x.key + x.era + x.hash.split('/').pop()).join() === 'gbtype1913,o95term1995,o26now2026' && seen.every(x => x.fits && x.cover), seen);
        ok(tag + ' EN-5d · the 1995 line stands on 2026 and nowhere else', seen[2].mk === '1995: the one centre stood here' && !seen[0].mk && !seen[1].mk, seen.map(x => x.mk));
        await p.focus('#en5-cmp .hd'); await p.keyboard.down(' '); await sleep(700); const h = await V(); await p.keyboard.up(' '); await sleep(900); const h2 = await V();
        ok(tag + ' EN-5d · the button, held, brings the order before back, and lets it go', h.era === 'term' && h.key === 'o26' && !h.mk && h2.era === 'now' && !!h2.mk, [h, h2]);
        await p.keyboard.press('Escape'); await sleep(1800); ok(tag + ' EN-5d · Escape: back to today’s order, the box there, the comparison’s address gone', await p.evaluate(() => !ISX.cmp.on && document.getElementById('en5-cmp').hidden && !!ISX.narrator.on && ISX.root.classList.contains('orr-en-rest') && !/compare/.test(location.hash)));
        /* FB-1 (20 Dec 2026): the stage runs to every edge under two bars of glass in the era's own paper or night; the tabs stand in the site's own order; the card and its portrait end above the lower bar */
        if (W > 640) { const FB = await p.evaluate(async () => { const at = id => ISX.LINES.profit.beatsOf('longue').findIndex(b => b.id === id), o = { tabs: [...document.querySelectorAll('#en6-top .tb')].map(b => b.textContent).join('|') }, n = ISX.narrator.where().beat;
          for (const [k, id] of [['light', 'l1'], ['dark', 'l10']]) { ISX.narrator.go(at(id)); await new Promise(r => setTimeout(r, 1800)); const c = q => getComputedStyle(document.querySelector(q)).backgroundColor.match(/[\d.]+/g).map(Number), R = q => document.querySelector(q).getBoundingClientRect(), s = R('.orr-stage'), d = R('#en6-dock').top; o[k] = { top: c('#en6-top'), dock: c('#en6-dock'), full: s.left === 0 && s.top === 0 && s.right === innerWidth && s.bottom === innerHeight, gap: Math.round(d - Math.max(R('#isx-nrb .nrb-lens').bottom, R('#isx-nrb .nrb-holo').bottom)) }; }
          ISX.narrator.go(n); await new Promise(r => setTimeout(r, 600)); return o; });
          ok(tag + ' FB-1 · the bar’s tabs in the site’s order: Circuit, Machinery, The order, Arm, Network', FB.tabs === 'Circuit|Machinery|The order|Arm|Network', FB.tabs);
          ok(tag + ' FB-1 · the stage fills the window under both bars, which are translucent: paper over the 1300s, night over 1971', FB.light.full && FB.dark.full && [FB.light.top, FB.light.dock].every(c => c[0] > 200 && c[3] < 1) && [FB.dark.top, FB.dark.dock].every(c => c[0] < 40 && c[3] < 1), FB);
          ok(tag + ' FB-1 · the card and the portrait end clear above the lower bar', FB.light.gap >= 8 && FB.dark.gap >= 8, [FB.light.gap, FB.dark.gap]); }
        ok(tag + ' EN-5d · “Compare the orders” stands on today’s order, inside the window', await p.evaluate(() => { const b = document.querySelector('.en5-cb'), r = b && b.getBoundingClientRect(), nb = document.querySelector('#isx-nrb').getBoundingClientRect(); return !!r && r.width > 60 && r.left >= 0 && r.right <= innerWidth && r.height >= (innerWidth < 641 ? 44 : 28) && (innerWidth > 640 || r.bottom <= nb.top + 60); })); await c.close(); }
      if (ph) { const { c, p } = await page('#profit', W, H); await boxOn(p, 'profit', 'intro');   /* EN-1b: the stage lay over the phone's top bar while the order was told */
        const open = await p.locator('#isx-ph-pickb').tap({ timeout: 6000 }).then(() => sleep(600)).then(() => p.evaluate(() => { const it = document.querySelector('.pp-i[data-for="isx-v-map"]'), r = it.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return document.getElementById('isx-ph-pickb').getAttribute('aria-expanded') === 'true' && !!e && it.contains(e); }), () => false);
        ok(tag + ' while the order is told the top bar answers: the tab picker opens, above the telling', open);
        if (open) { await p.locator('.pp-i[data-for="isx-v-map"]').tap({ timeout: 6000 }).catch(() => {}); await sleep(1800); ok(tag + ' leaving for another tab ends the telling', await p.evaluate(() => ISX.view === 'map' && !ISX.narrator.on && !document.querySelector('.orr.stg.en'))); }
        await c.close(); }
      /* EN-5a (Elias, 15 Dec: “the bug where it shows the old order is here again. Fix it once and for all”): a returning reader gets the end card over the end state, then the working view on their word */
      { const { c, p } = await page('#profit', W, H, { 'isx-enter-profit': '1' }, { keep: true }); await sleep(3500);
        ok(tag + ' EN-5b · a returning reader: the entry screen too (no telling, no working view first); the gate says so', await p.evaluate(() => !ISX.narrator.on && !!document.querySelector('#en4-land.intro:not([hidden])') && ISX.orderWhy === 'intro'), await p.evaluate(() => ISX.orderWhy));
        await p.evaluate(() => document.querySelector('#en4-land.intro [data-to="today"]').click()); await sleep(900);
        ok(tag + ' EN-5c-pick6 · “Explore on my own”: today’s order on the final build (the last scene in 2026, every date open), not the working view', await p.evaluate(() => !document.getElementById('en4-land') && !!ISX.narrator.on && ISX.root.classList.contains('orr-en-rest') && !!document.querySelector('.orr.stg.en') && /2026/.test(document.querySelector('.orr-yr').textContent)));
        await c.close(); }
      if (false) { const { c, p } = await page('#profit', W, H, { 'isx-enter-profit': '1' }); await sleep(3500);
        ok(tag + ' a returning reader: the end card over 2026 (no telling, no working view first), the chip; the gate says so', await p.evaluate(() => !ISX.narrator.on && !!document.querySelector('#en4-land:not([hidden])') && !document.querySelector('.orr.stg.en') && /2026/.test(document.querySelector('.orr-yr').textContent) && !/told just now/.test(document.getElementById('en4-land').textContent) && /^end card/.test(ISX.orderWhy || '')), await p.evaluate(() => ISX.orderWhy));
        await p.evaluate(() => document.querySelector('#en4-land [data-to="work"]').click()); await sleep(600);
        ok(tag + ' “Go to the working view”: the working view, the chip', await p.evaluate(() => !document.getElementById('en4-land') && !document.querySelector('.orr.stg.en') && !!document.querySelector('.orr-nar .bt.all') && !!document.querySelector('#isx-nrbchip-profit:not([hidden])')));
        await p.evaluate(() => document.querySelector('.orr-play').click()); await sleep(2500);
        ok(tag + ' Play runs the film (no prologue)', await p.evaluate(() => /Pause/.test(document.querySelector('.orr-play').textContent) && !document.querySelector('.orr-skip'))); await c.close(); }
      { const { c, p } = await page('#profit', W, H, { 'isx-intro': 'off' }, { keep: true }); await sleep(3500);
        ok(tag + ' ‘off’ (the Circuit’s “no introductions”): no telling, the entry screen, never the working view first', await p.evaluate(() => !ISX.narrator.on && !!document.querySelector('#en4-land.intro:not([hidden])')), await p.evaluate(() => ISX.orderWhy)); await c.close(); }
      /* EN-5b · the entry screen, Play for me, the archive's pieces and the marker */
      { const { c, p } = await page('#profit', W, H, {}, { keep: true }); await p.waitForSelector('#en4-land.intro', { timeout: 40000 }).catch(() => {}); await sleep(800);
        const E = await p.evaluate(() => { const l = document.querySelector('#en4-land.intro'); if (!l) return null; const bs = [...l.querySelectorAll('.three .b')], r = bs.map(b => b.closest('.c3').getBoundingClientRect());
          return { three: bs.map(b => b.dataset.depth || b.dataset.to).join(), equal: r.length === 3 && (innerWidth < 641 ? r.every(x => Math.abs(x.width - r[0].width) < 2) : r.every(x => Math.abs(x.width - r[0].width) < 2 && Math.abs(x.height - r[0].height) < 2)), op: getComputedStyle(l).opacity, bg: getComputedStyle(l).backgroundImage !== 'none', focus: document.activeElement === l.querySelector('.h'), por: !!l.querySelector('.por'), sw: l.querySelector('.ap').getAttribute('aria-checked'), fits: innerWidth < 641 || l.scrollHeight <= l.clientHeight + 1 }; });
        ok(tag + ' EN-5b · the entry screen: portrait, three equal choices (EN-5d: the telling, the comparison, today), Play for me off, focus on its heading, opaque' + (ph ? '' : ', one screen without a scroll'), !!E && E.three === 'longue,compare,today' && E.equal && E.op === '1' && E.bg && E.focus && E.por && E.sw === 'false' && E.fits, E);
        await p.evaluate(() => document.querySelector('#en4-land.intro .ap').click()); await p.evaluate(() => document.querySelector('#en4-land.intro [data-depth="longue"]').click());
        const on = await boxOn(p, 'profit', 'intro'); const t0 = await p.evaluate(() => { const w = ISX.narrator.where(); return w.beat + '/' + w.page; }); await sleep(9000);
        const A = await p.evaluate(() => { const w = ISX.narrator.where(), b = document.querySelector('#isx-nrb .nrb-auto'); return { at: w.beat + '/' + w.page, pressed: b && b.getAttribute('aria-pressed'), shown: !!b && b.getClientRects().length > 0, on: ISX.narrator.auto() }; });
        ok(tag + ' EN-5b · Play for me, chosen on the entry screen: the pages turn by themselves (no press in 9 s); the switch in the box says so', on && A.at !== t0 && A.pressed === 'true' && A.shown && A.on, [t0, A]);
        await p.keyboard.press(' '); await sleep(200); const a1 = await p.evaluate(() => { const w = ISX.narrator.where(); return [ISX.narrator.auto(), w.beat + '/' + w.page]; }); await sleep(6000); const a2 = await p.evaluate(() => { const w = ISX.narrator.where(); return w.beat + '/' + w.page; });
        ok(tag + ' EN-5b · Space pauses it: no page turns while it is off', a1[0] === false && a1[1] === a2, [a1, a2]);
        /* the archive: late, page 2 (two pieces, the marker), then a piece opened larger */
        await p.evaluate(() => { const B = ISX.LINES.profit.beatsOf('pattern'); ISX.narrator.go(B.findIndex(b => b.id === 'late')); }); await sleep(400); await p.evaluate(() => { if (window.LINE) LINE.finish(); ISX.narrator.next(); }); await sleep(300); await p.evaluate(() => { if (window.LINE) LINE.finish(); }); await sleep(2400);
        const P = await p.evaluate(() => { const its = [...document.querySelectorAll('.en4-plate.on .it')], last = its[its.length - 1], nb = document.getElementById('isx-nrb').getBoundingClientRect(), pr = last ? last.getBoundingClientRect() : null;
          return { n: its.length, kd: last && last.querySelector('.kd').textContent, why: last && !!last.querySelector('.why').textContent, btn: last && last.querySelector('.pl').tagName, leads: document.querySelectorAll('.en4-ld path.l').length, marks: document.querySelectorAll('#isx-nrb .nrb-mk').length, clear: !!pr && pr.bottom <= nb.top + 2 }; });
        ok(tag + ' EN-5b, as changed by EN-5c-pick3 (one piece at a time): at “imperial preference” the tin alone, the poster gone; it says what it is and when, with a leader to Britain; the words get the marker; clear of the box', P.n === 1 && /Tobacco tin/.test(P.kd || '') && P.why && P.btn === 'BUTTON' && P.leads >= 1 && P.marks >= 2 && P.clear, P);
        await p.evaluate(() => document.querySelector('.en4-plate.on .it:last-child .pl').click()); await sleep(500);
        const G = await p.evaluate(() => { const d = document.getElementById('en5-ins'); return d ? { modal: d.getAttribute('aria-modal'), h: d.querySelector('h2').textContent, src: /Abdulla/.test(d.querySelector('.src').textContent), focus: document.activeElement === d.querySelector('.x') } : null; });
        await p.keyboard.press('Escape'); await sleep(300);
        ok(tag + ' EN-5b · a click opens the piece larger with its full credit (a dialog, focus on Close); Escape closes it', !!G && G.modal === 'true' && G.src && G.focus && await p.evaluate(() => !document.getElementById('en5-ins')), G);
        await c.close(); }
      /* EN-5a · the matrix: every way of opening the order that a reader can meet; the first drawing must be the telling or the end card */
      { const PROBE = () => { window.__en5 = { seq: [] }; let last = ''; const hid = { v: !!window.__en5h0 }; window.__en5hid = hid;
          try { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid.v }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => hid.v ? 'hidden' : 'visible' }); } catch (e) {}
          setInterval(() => { const X = window.ISX; let s = 'none'; if (X) { const l = document.getElementById('en4-land'), o = document.querySelector('.orr.stg'); s = X.narrator && X.narrator.on === 'profit' ? 'tell' : l && !l.hidden ? (l.classList.contains('intro') ? 'intro' : 'card') : !o || X.view !== 'profit' ? 'none' : o.classList.contains('en') || o.classList.contains('intro') ? 'wait' : 'work'; }
            if (s !== last) { last = s; window.__en5.seq.push(s); } }, 50); };
        const show = p => p.evaluate(() => { window.__en5hid.v = false; document.dispatchEvent(new Event('visibilitychange')); });
        const CELLS = [['cold', '#profit', {}], ['a redraw in the wait (width −16 px at 150 ms)', '#profit', {}, async (p) => { await p.waitForSelector('.orr-stage'); await sleep(150); await p.setViewportSize({ width: W - 16, height: H }); }],
          ['opened hidden, resized, then shown (the Claude app)', '#profit', {}, async (p) => { await sleep(1500); await p.setViewportSize({ width: W - 16, height: H }); await sleep(1200); await show(p); }, true],
          ['opened hidden for 5 s', '#profit', {}, async (p) => { await sleep(5000); await show(p); }, true],
          ['seen before', '#profit', { 'isx-enter-profit': '1' }], ['told to its end before', '#profit', { 'isx-enter-profit': '1', 'isx-enter-profit-done': '1' }],
          ['the Circuit’s “no introductions”', '#profit', { 'isx-intro': 'off' }], ['the old entry screen’s off', '#profit', { 'isx-enter': 'off' }],
          ['the Circuit first, then the tab', '#map', {}, async (p) => { await sleep(2000); await p.evaluate(() => { location.hash = '#profit'; }); }],
          ['reload mid-telling', '#profit', {}, async (p) => { await sleep(3500); await p.reload(); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 90000 }); }],
          ['away mid-telling and back', '#profit', {}, async (p) => { await sleep(3000); await p.evaluate(() => { const b = document.querySelector('#en4-land.intro [data-depth="longue"]'); if (b) b.click(); }); await sleep(2500); await p.evaluate(() => { location.hash = '#map'; }); await sleep(1500); await p.evaluate(() => { location.hash = '#profit'; }); }, false, 'tell'],
          ['an address that names a year (EN-5c-pick6: the final build at that year)', '#profit/order/2010', {}, null, false, 'rest']];
        const tried = [];
        for (const [name, hash, ls, act, hid, want] of CELLS) { const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: W < 641 ? 2 : 1, isMobile: W < 641, hasTouch: W < 641 });
          await c.route(/umami/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.umami={track:function(){}};' }));
          await c.addInitScript(([s, h]) => { try { if (sessionStorage.getItem('en-set')) return; sessionStorage.setItem('en-set', '1'); for (const k in s) localStorage.setItem(k, s[k]); if (h) window.__en5h0 = true; } catch (e) {} }, [Object.assign({}, QUIET, ls), !!hid]); await c.addInitScript(PROBE);
          const p = await c.newPage(); await p.goto(base + '?map' + hash); await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 90000 }); if (act) await act(p); await sleep(4500);
          const r = await p.evaluate(() => ({ seq: window.__en5.seq.filter(s => s !== 'none' && s !== 'wait'), why: ISX.orderWhy }));
          const firstD = r.seq[0] || 'none', good = want === 'rest' ? firstD === 'tell' && /^the final build/.test(r.why || '') : want === 'work' ? firstD === 'work' : want === 'tell' ? firstD === 'intro' && r.seq.slice(1).every(s => s === 'tell') : firstD === 'intro';   /* EN-5b: the entry screen is every first drawing; back from another tab mid-telling, the telling again */
          tried.push(name + ': ' + r.seq.join('→')); ok(tag + ' EN-5b matrix · ' + name + ': first drawing ' + firstD + (want === 'work' ? ' (chosen by the address)' : ''), good, r); await c.close(); }
        console.log('  cells tried (' + tag + '): ' + tried.join(' · ')); } } }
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
      await p.keyboard.press('Escape'); await sleep(400); s = await st(p); ok(tag + ' Escape asks before he goes (20 Dec 2026)', s.on && s.k === 1 && await p.evaluate(() => !!document.querySelector('#isx-tbl .tb-ask')), s);
      await p.evaluate(() => document.querySelector('[data-tb="leave"]').click()); await sleep(900); s = await st(p);
      ok(tag + ' “Leave briefing” hands the tab over: the working view, the page’s own bar, “T. Bill · Briefing” in it', !s.on && s.top == null && s.chip && (ph || s.bar === 'sim'), s);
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
        if (!ph) { const hit = await p.evaluate(() => { const l = document.querySelector('#isx-tbl'); if (!l || !l.getClientRects().length) return []; const q = l.getBoundingClientRect(); return [...document.querySelectorAll('#isx-rmap .fn .fnr, #isx-rmap .gtb, #isx-rmap .fzt')].filter(x => { const r = x.getBoundingClientRect(); return r.right > q.left + 1 && r.left < q.right - 1 && r.bottom > q.top + 1 && r.top < q.bottom - 1; }).map(x => (x.closest('[data-n]') || x).dataset.n || x.textContent); }); if (hit.length) bad.cover.push([s.k, hit.slice(0, 5)]); }   /* MD-1: his panel lies in the board's empty field: over no box, no figure and no sector's name */
        await press(p); await sleep(40); }
      const end = await p.evaluate(() => ({ on: ISX.tbill.on, printer: JSON.parse(localStorage.getItem('isx-printer') || '[]').length, chip: !!document.querySelector('#isx-tb-chip:not([hidden])'), bar: (document.querySelector('#isx-s2bar .rt') || { dataset: {} }).dataset.id, lit: ISX.tbill.lit().length, th: ISX.root.classList.contains('tb-on') }));
      const nm = tag + ' signing ' + picks.join('');
      ok(nm + ': the route runs to its end by presses and four signatures', !end.on && signed === 4 && n > 20, { n, signed, end });
      ok(nm + ': every page says something', !bad.empty.length, bad.empty);
      ok(nm + ': one or two sentences a press (36 words at most; a record 60)', !bad.long.length, bad.long);
      ok(nm + ': every press changes the line or the picture', !bad.same.length, bad.same);
      if (!ph) ok(nm + ': his panel covers no box, figure or sector name', !bad.cover.length, bad.cover.slice(0, 4));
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
