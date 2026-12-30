/* Accessibility check (axe-core, WCAG 2.0 and 2.1 A/AA) on the states v2 stage 1 adds or changes.
   Usage: AXE=/path/to/axe.min.js node tools/axe-check.js [baseUrl] */
const { chromium } = require('playwright');
const fs = require('fs');
const axeSrc = fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8');
const base = process.argv[2] || 'http://127.0.0.1:8731/imperial-stack/';
(async () => {
  const b = await chromium.launch(); let total = 0;
  let fromHit = false;
  const run = async (name, hash, ls, w, h, prep) => {
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return;
    if (process.env.FROM && !fromHit) { if (new RegExp(process.env.FROM).test(name)) fromHit = true; else return; }   /* FROM=<regex> resumes a run at the first state it matches */   /* ONLY=<regex> reruns a group of states */
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript(o => { try { localStorage.setItem('isx-tips-globe', 'off'); localStorage.setItem('isx-tour', 'off'); localStorage.setItem('isx-tips-sim', 'off'); localStorage.setItem('isx-stack', 'open'); Object.keys(o).forEach(k => { if (k === '__pos') sessionStorage.setItem('isx-sim-pos', o[k]); else if (o[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, o[k]); }); } catch (e) {} }, ls);
    const p = await c.newPage(); await p.goto(base + hash, { waitUntil: 'load', timeout: 90000 });
    await p.waitForFunction(() => window.ISX && ISX.booted && ISX.globe && ISX.own && ISX.own.data, null, { timeout: 60000 });
    await p.waitForTimeout(2500); if (prep) await prep(p);
    await p.evaluate(axeSrc);
    const r = await p.evaluate(async () => { const r = await axe.run(document.getElementById('isx-root'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }); return r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' :: ' + (n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 150)) })); });
    total += r.length; console.log(name + ': ' + r.length + ' violation(s)'); r.forEach(v => console.log('   ', v.id, v.impact, 'x' + v.n, JSON.stringify(v.ex).slice(0, 600)));
    await c.close();
  };
  const seen = { 'isx-first': 'off', 'isx-insights': 'off' };
  await run('circuit step 04 (reading notes on the map)', '#circuit/04', seen, 1440, 900);
  await run('country card with reading notes', '#circuit/04/c=chn', seen, 1440, 900, async p => { await p.evaluate(() => { const d = document.querySelector('.care2 details'); if (d) d.open = true; }); });
  await run('footprint: Besi', '#circuit/03/firm=besi', seen, 1440, 900);
  await run('footprint: Nexperia (disputed)', '#circuit/04/firm=nexperia', seen, 1440, 900);
  await run('footprint: Alphabet (founders)', '#circuit/02/firm=alphabet', seen, 1440, 900);
  await run('step 06, no pop-up', '#circuit', { 'isx-first': 'off' }, 1440, 900, async p => { await p.evaluate(() => ISX.setStep(6)); await p.waitForTimeout(2200); });
  await run('first moment', '', {}, 1440, 900);
  await run('phone: footprint', '#circuit/03/firm=besi', seen, 390, 844);
  await run('phone: first moment', '', {}, 390, 844);
  /* stage 2: the Circuit's trays and tour, and the Simulator on the stage */
  const click = sel => async p => { await p.evaluate(q => document.querySelector(q).click(), sel); await p.waitForTimeout(500); };
  /* clarity build (17 Nov 2026): 43 steps in three acts, so every position below was set again. Counting from 0: the step before the call on funding
     (0-1) is 9 and the step after it 10; “The Fed opens the tap” is 15; the step before the call on long yields (0-6) is 26; the Fed’s repo window is 28;
     the close is 43. The yen call is in the episode “The yen action” (line 18, before its second step); the oil shock is line 14. The primer’s screens:
     the pyramid 5, the eras 6, “Deficits become profits” 9, “Why the dollar needs the AI trade” 11. What follows is the older note, kept as history. */
  /* tiers build A (15 Nov 2026): positions moved with the chapter order (the step before decision 0-1 is 26, before 0-6 is 24, before the yen call 40; the backstop starts at 38).
     Tiers build B: the new step 30 moves what follows by one (the yen call after step 41, the backstop from 39, the close at 52); first principles close at 8 (guide build, 16 Nov: at 10) */
  const sim = (b, l) => ({ ...seen, 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: l || 0, b }) });
  await run('circuit: Firms tray open', '#circuit/04', seen, 1440, 900, click('#isx-tp-firms'));
  await run('circuit: Layers tray open', '#circuit/04', seen, 1440, 900, click('#isx-tp-layers'));
  /* first-visit welcome (18 Nov 2026): the welcome card, each of the tour's seven stops at desktop and phone width, and the deep link's offer
     (the old four-stop tour is gone). The key and the switches that keep it away are cleared for these states. */
  const wlFresh = { ...seen, 'isx-tips-sim': null, 'isx-tour': null, 'isx-intro': null, 'isx-enter': 'off' };
  const wlUp = async p => { await p.waitForFunction(() => ISX.tour.on && !ISX.opening.on, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(900); };   /* SJ-17: no card; the first visit's tour at stop 1, with the thesis */
  const wlStop = n => async p => { await p.waitForFunction(() => ISX.welcome.state === 'film', null, { timeout: 20000 }).catch(() => {}); await p.evaluate(k => { ISX.welcome.pause(true); if (k > 5) { ISX.welcome.doors(); if (k > 6) document.querySelector('.fv-own').click(); } else ISX.welcome.go(k); }, n); await p.waitForTimeout(1500); };   /* 27 Dec: the opening's moments, and the doors (6) */
  await run('welcome: the first visit (the opening, moment 1)', '', wlFresh, 1440, 900, wlUp);
  for (let n = 2; n <= 7; n++) await run('welcome: ' + (n < 6 ? 'the opening, moment ' + n : n < 7 ? 'the two choices' : 'the four questions'), '#circuit', wlFresh, 1440, 900, wlStop(n));
  await run('welcome: the deep link’s offer', '#circuit/04', wlFresh, 1440, 900, async p => { await p.waitForSelector('#isx-wlban', { timeout: 5000 }).catch(() => {}); });
  await run('phone: Firms tray open', '#circuit/04', seen, 390, 844, click('#isx-tp-firms'));
  await run('phone: welcome, the first visit (the opening, moment 1)', '', wlFresh, 390, 844, wlUp);
  for (let n = 2; n <= 7; n++) await run('phone: welcome, ' + (n < 6 ? 'the opening, moment ' + n : n < 7 ? 'the two choices' : 'the four questions'), '#circuit', wlFresh, 390, 844, wlStop(n));
  await run('phone: welcome, the deep link’s offer', '#profit', wlFresh, 390, 844, async p => { await p.waitForSelector('#isx-wlban', { timeout: 5000 }).catch(() => {}); });
  await run('simulator, guide: opening card', '#simulator', sim(-1), 1440, 900);
  await run('simulator, guide: a step, “The mechanism” open', '#simulator', sim(2), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  await run('simulator, guide: the step before a decision', '#simulator', sim(9), 1440, 900);
  await run('simulator, guide: a new lever’s card, opened from the step', '#simulator', sim(10), 1440, 900, click('#isx-sn-body .sn-chip.lv2'));
  await run('simulator, guide: Readings open', '#simulator', sim(20), 1440, 900, click('#isx-b1ind'));
  await run('simulator, guide: picker open', '#simulator', sim(23), 1440, 900, click('#isx-sn-pickb'));
  await run('simulator, guide: an episode’s step', '#simulator', sim(2, 14), 1440, 900);
  await run('simulator, guide: the whole machine', '#simulator', sim(43), 1440, 900);
  await run('simulator, full view', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 1440, 900);
  await run('simulator, full view: Readings open and an actor’s dossier', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 1440, 900, async p => { await p.evaluate(() => { document.getElementById('isx-b1ind').click(); document.querySelector('#isx-rmap .fn[data-n="TSY"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await p.waitForTimeout(500); });
  await run('simulator, full view: a play', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 1280, 760, click('#isx-cock .pchip'));
  await run('phone: simulator, guide', '#simulator', sim(2), 390, 844);
  await run('phone: simulator, full view', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 390, 844);
  /* stage 3: the strip, map modes, first principles, the ladder, sectors, Scenarios on the stage, the ownership web */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await run('circuit: hardware map mode, dollar measure', '#circuit', seen, 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-tp-layers').click(); document.querySelectorAll('#isx-tray-layers .mm')[2].click(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#isx-mapmodes [data-aim="abs"]').click()); await p.waitForTimeout(400); });
  await run('circuit at 1024 (strip on its own row)', '#circuit/07', seen, 1024, 760);
  await run('arm (switch in the strip)', '#arm', seen, 1440, 900);
  await run('simulator, first principles: opening', '#simulator', sim(-1, 12), 1440, 900);
  await run('simulator, first principles: a reveal, “The mechanism” open', '#simulator', sim(6, 12), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  await run('simulator, first principles: the close', '#simulator', sim(10, 12), 1440, 900);
  await run('simulator, guide: backstop, first step', '#simulator', sim(28), 1440, 900);
  await run('simulator, full view: the ladder open', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 1440, 900, click('#isx-b1ind'));
  await run('simulator, full view: a sector card', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-rmap .fzk[data-sec="hh"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); });
  /* B3 (15 Nov 2026): Scenarios in three depths. The stepped card with “Read more”, “Layers used” and the picker are gone, and so
     are their four states; in their place: the gallery, the end of the entry, a step, a switch step, the drawer, the ledger
     (whole and filtered) and the close. The pages here run with motion on, so the entry is ended with a key. */
  const scIn = n => async p => { await p.evaluate(() => document.querySelector('#isx-b3-gal .b3cta').click()); await p.waitForTimeout(300); await p.keyboard.press('Shift'); await p.waitForTimeout(700); for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); } await p.waitForTimeout(1900); };
  const scThen = (n, sel) => async p => { if (n != null) await scIn(n)(p); await p.evaluate(q => document.querySelector(q).click(), sel); await p.waitForTimeout(900); };
  await run('scenarios: the gallery', '#scenarios', seen, 1440, 900);
  await run('scenarios: the end of the entry, watched to step 1', '#scenarios', seen, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-b3-gal .b3cta').click()); await p.waitForTimeout(5400); });
  await run('scenarios: a step', '#scenarios', seen, 1440, 900, scIn(2));
  await run('scenarios: a switch step', '#scenarios', seen, 1440, 900, scIn(6));
  await run('scenarios: the drawer on a switch step', '#scenarios', seen, 1440, 900, scThen(6, '#isx-b3-card .b3more'));
  await run('scenarios: the ledger, from the gallery', '#scenarios', seen, 1440, 900, scThen(null, '#isx-b3-gal [data-b3="ledger"]'));
  await run('scenarios: the ledger filtered to US firms', '#scenarios', seen, 1440, 900, async p => { await scThen(null, '#isx-b3-gal [data-b3="ledger"]')(p); await p.evaluate(() => document.querySelector('#isx-b3-ledger [data-b3f="usfirm"]').click()); await p.waitForTimeout(500); });
  await run('scenarios: the ledger filtered by kind (Scenarios polish)', '#scenarios', seen, 1440, 900, async p => { await scThen(null, '#isx-b3-gal [data-b3="ledger"]')(p); await p.evaluate(() => document.querySelector('#isx-b3-ledger [data-b6c="finance"]').click()); await p.waitForTimeout(500); });
  await run('scenarios: the close', '#scenarios', seen, 1440, 900, scIn(8));
  /* round 2 (21 Nov 2026): the ownership web is folded into the firm web; its seam opens “where it is earned” there */
  await run('ownership web (now the firm web’s “where it is earned”)', '#circuit', seen, 1440, 900, async p => { await p.evaluate(() => ISX.web.open()); await p.waitForFunction(() => ISX.firms.isOpen && ISX.firms.state.firms > 0, null, { timeout: 30000 }); await p.waitForTimeout(700); });
  await run('ownership web: a firm (in the firm web)', '#circuit', seen, 1440, 900, async p => { await p.evaluate(() => ISX.web.open()); await p.waitForFunction(() => ISX.firms.isOpen && ISX.firms.state.firms > 0, null, { timeout: 30000 }); await p.evaluate(() => ISX.firms.pick('f:tsmc')); await p.waitForTimeout(500); });
  await run('phone: scenarios, the gallery', '#scenarios', seen, 390, 844);
  await run('phone: scenarios, a switch step', '#scenarios', seen, 390, 844, scIn(6));
  await run('phone: scenarios, the drawer', '#scenarios', seen, 390, 844, scThen(6, '#isx-b3-card .b3more'));
  await run('phone: scenarios, the ledger', '#scenarios', seen, 390, 844, scThen(null, '#isx-b3-gal [data-b3="ledger"]'));
  await run('phone: ownership web (in the firm web)', '#circuit', seen, 390, 844, async p => { await p.evaluate(() => ISX.web.open()); await p.waitForFunction(() => ISX.firms.isOpen && ISX.firms.state.firms > 0, null, { timeout: 30000 }); await p.waitForTimeout(700); });
  await run('phone: the ledger', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 390, 844, click('#isx-b1ind'));
  /* stage 5: readings as names until the guide reaches them, the strip of key readings below 1180 px, the full ladder as a list */
  const full = { ...seen, 'isx-sim-mode': 'full' };
  await run('stage 5, guide: step 10, rail part reached', '#simulator', sim(9), 1440, 900);
  await run('stage 5, guide: the ladder at step 10, a row open', '#simulator', sim(9), 1440, 900, async p => { await p.evaluate(() => document.getElementById('isx-b1ind').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#isx-b1led button.lrb[data-led]').click()); await p.waitForTimeout(200); });
  await run('stage 5, full view: the ladder with a row and everything behind a click open', '#simulator', full, 1440, 900, async p => { await p.evaluate(() => document.getElementById('isx-b1ind').click()); await p.waitForTimeout(300); await p.evaluate(() => { document.querySelectorAll('#isx-b1led details').forEach(d => { d.open = true; }); document.querySelectorAll('#isx-b1led button.lrb[data-led]')[5].click(); }); await p.waitForTimeout(200); });
  await run('stage 5, full view: an actor’s dossier beside the rail', '#simulator', full, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-rmap .fn[data-n="FED"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); });
  await run('stage 5 at 1024: the opening card under the strip', '#simulator', sim(-1), 1024, 768);
  await run('stage 5 at 1024: step 10 and the strip', '#simulator', sim(9), 1024, 768);
  await run('stage 5 at 1024: an actor selected in the guide', '#simulator', sim(11), 1024, 768, async p => { await p.evaluate(() => document.querySelector('#isx-rmap .fn[data-n="TSY"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); });
  await run('stage 5 at 768: full view, a lever pulled', '#simulator', full, 768, 1024, async p => { await p.evaluate(() => document.querySelector('[data-s4tab="levers"]').click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#isx-s2tray-lev .lv').click()); await p.waitForTimeout(400); });
  await run('stage 5 at 768: the ledger', '#simulator', sim(9), 768, 1024, click('#isx-b1ind'));
  await run('stage 5, phone: the opening card', '#simulator', sim(-1), 390, 844);
  await run('stage 5, phone: step 10 with the strip', '#simulator', sim(9), 390, 844);
  await run('stage 5, phone: the ladder in the guide, a row open', '#simulator', sim(9), 390, 844, async p => { await p.evaluate(() => document.getElementById('isx-b1ind').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#isx-b1led button.lrb[data-led]').click()); await p.waitForTimeout(200); });
  /* B1: the bar in three tabs, the Circuit's closing ring */
  await run('B1: the Circuit’s ring', '#circuit/ring', seen, 1440, 900);
  await run('B1: the ring as a list at 1024', '#circuit/ring', seen, 1024, 768);
  await run('B1, phone: the ring as a list under the card', '#circuit/ring', seen, 390, 844);
  await run('B1, phone: the Circuit’s bar', '#circuit/05', seen, 390, 844);
  await run('B1 at 900: the Simulator’s bar in one row', '#simulator', sim(21), 900, 700);
  await run('B1-3: a gauge selected in the guide (its dossier)', '#simulator', sim(21), 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-rmap .fn.gn[data-n="Y10"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); });
  await run('B1-3: the ledger in the guide, a row open', '#simulator', sim(21), 1280, 760, async p => { await p.evaluate(() => document.getElementById('isx-b1ind').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#isx-b1led button.lrb[data-led]').click()); await p.waitForTimeout(200); });
  await run('B1-3, phone: the in-play strip and the map', '#simulator', sim(22), 390, 844);
  await run('B1-3, phone: the ledger sheet, a role tab', '#simulator', sim(22), 390, 844, async p => { await p.evaluate(() => document.querySelector('#isx-b1play .ipc.all').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#isx-b1led [data-ltab="outcome"]').click()); await p.waitForTimeout(200); });
  await run('B1-3, phone: the “more” menu', '#simulator', sim(22), 390, 844, click('#isx-s2bar .rt-more'));
  /* B1-4: decisions, chain reactions, crisis cards */
  const ask = async p => { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); await p.evaluate(() => { const b = [...document.querySelectorAll('#isx-sn-body [data-dcp]')].pop(); if (b) b.click(); }); await p.waitForTimeout(400); };   /* clarity patch: to the call itself, past its setup pages */
  const chainTo = n => async p => { await ask(p); await p.evaluate(() => { document.querySelector('#isx-sn-body .dc-opt[data-dco="alt"]').click(); document.querySelector('#isx-sn-body .dc-go').click(); }); await p.waitForTimeout(700); for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(350); } };
  await run('B1-4: a decision (the yen call), an option chosen', '#simulator', sim(0, 18), 1440, 900, async p => { await ask(p); await p.click('#isx-sn-body .dc-opt'); await p.waitForTimeout(300); });
  await run('B1-4: a decision card at 1280×760', '#simulator', sim(9), 1280, 760, ask);
  await run('B1-4: a chain link, “The mechanism” open', '#simulator', sim(0, 18), 1440, 900, async p => { await chainTo(1)(p); await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(200); });
  await run('B1-4: a chain link with a relation that was not used', '#simulator', sim(26), 1440, 900, chainTo(0));
  await run('B1-4: a crisis card with its precedent and sources', '#simulator', sim(26), 1440, 900, chainTo(6));
  await run('B1-4: what happened, after the other path', '#simulator', sim(0, 18), 1440, 900, chainTo(6));
  await run('B1-4, phone: a decision card', '#simulator', sim(0, 18), 390, 844, ask);
  await run('B1-4, phone: a chain link and the strip', '#simulator', sim(0, 18), 390, 844, chainTo(1));
  await run('B1-4, phone: a crisis card', '#simulator', sim(9), 390, 844, chainTo(6));
  /* interface fixes: “Full screen” beside the zoom buttons and in the bar, the ring with its three doors, a line's card, the Arm's dock */
  await run('interface: the Circuit, “Full screen” beside zoom', '#circuit/03', seen, 1440, 900);
  await run('interface: the ring with the three doors', '#circuit/ring', seen, 1280, 760);
  await run('interface, phone: the ring’s card with the doors as rows', '#circuit/ring', seen, 390, 844);
  await run('interface: the Simulator’s bar with “Full screen”', '#simulator', sim(23), 1440, 900);
  await run('interface: a line’s card in the full view', '#simulator', full, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-rmap .feh[data-e="1"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); });
  await run('interface: a line’s card in the guide', '#simulator', sim(11), 1440, 900, async p => { await p.evaluate(() => { const S = ISX.sim, i = S.lines[S.line].steps[S.beat].e[0]; document.querySelector(`#isx-rmap .feh[data-e="${i}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await p.waitForTimeout(400); });
  await run('interface: Scenarios at 1024 × 768, a step (the strip beside the dock with “Full screen”)', '#scenarios', seen, 1024, 768, scIn(3));   /* B3: was the bar with “Full screen” in it */
  await run('interface: the Arm, the dock with “Full screen”', '#arm', seen, 1280, 760);
  await run('interface, phone: the Arm’s dock', '#arm', seen, 390, 844);
  /* content build: the three deeper views, a door, the yen card's history rail, the tour, the locked switch */
  const fullv = { ...seen, 'isx-sim-mode': 'full' }, vw = (id, o) => async p => { await p.evaluate(([i, q]) => ISX.views.open(i, q), [id, o || {}]); await p.waitForTimeout(450); };
  await run('content build: the money loop, a saver opened', '#simulator', fullv, 1440, 900, async p => { await vw('loop')(p); await p.click('#isx-vw .vw-kid'); await p.waitForTimeout(200); });
  await run('content build: the bond screen, level 1', '#simulator', fullv, 1440, 900, vw('bond'));
  await run('content build: the bond screen, level 2 with the currency row', '#simulator', fullv, 1280, 760, vw('bond', { level: 2 }));
  await run('content build: the two desks', '#simulator', fullv, 1440, 900, vw('desks'));
  await run('content build, phone: the bond screen, level 2', '#simulator', fullv, 390, 844, vw('bond', { level: 2 }));
  await run('content build, phone: the money loop', '#simulator', fullv, 390, 844, vw('loop'));
  await run('content build: a dossier with its door', '#simulator', fullv, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-rmap .fn[data-n="SAV"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); });
  await run('content build: the yen crisis card, its history rail open', '#simulator', sim(0, 18), 1440, 900, async p => { await chainTo(5)(p); await p.evaluate(() => { const d = document.querySelector('#isx-sn-body .cb-rail'); if (d) d.open = true; }); await p.waitForTimeout(250); });
  await run('content build: the play “Coordinate with the Fed”', '#simulator', fullv, 1440, 900, async p => { await p.evaluate(() => ISX.simPlay(10)); await p.waitForTimeout(400); });
  await run('content build: the Simulator’s tour', '#simulator', sim(-1), 1440, 900, async p => { await p.evaluate(() => ISX.simtour.open(true)); await p.waitForTimeout(1200); });   /* guide build: from the entry the tour first opens the level's first card */
  await run('content build, phone: the Simulator’s tour', '#simulator', sim(-1), 390, 844, async p => { await p.evaluate(() => ISX.simtour.open(true)); await p.waitForTimeout(1200); });   /* guide build: from the entry the tour first opens the level's first card */
  await run('content build: the capital stack locked in the switch', '#simulator', { ...sim(-1), 'isx-stack': 'shut' }, 1440, 900);
  /* fix round: the bond screen's panel (cursor moved, a chip pressed, the table view), the door tab and a borrowed gauge's dossier, the thesis */
  await run('fix round: level 2, cursor at May 2023, the MOVE chip pressed', '#simulator', fullv, 1440, 900, async p => { await vw('bond', { level: 2 })(p); await p.evaluate(() => { document.querySelector('#isx-vw [data-bxj="2023-05"]').click(); document.querySelector('#isx-vw .bx-chip[data-lane="move"]').click(); }); await p.waitForTimeout(200); });
  await run('fix round: level 2 as a table', '#simulator', fullv, 1280, 760, async p => { await vw('bond', { level: 2 })(p); await p.click('#isx-vw .bx-tg'); await p.waitForTimeout(200); });
  await run('fix round, phone: level 2 as a table', '#simulator', fullv, 390, 844, async p => { await vw('bond', { level: 2 })(p); await p.click('#isx-vw .bx-tg'); await p.waitForTimeout(200); });
  await run('fix round: a chain borrows the 10-year; its dossier with figure and door row', '#simulator', sim(9), 1440, 900, async p => { await chainTo(3)(p); await p.evaluate(() => document.querySelector('#isx-rmap .fn[data-n="Y10"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); });
  await run('fix round: the guide’s first step at 1280×760 (no opening card since 19 Nov 2026)', '#simulator', sim(-1), 1280, 760);
  /* tiers build A: the door card, a term's tip, the index of guide steps, a dossier with “In the guide”, a step opened from the index */
  await run('tiers: a term tip open on Expert’s thesis panel (was the door card, gone 19 Nov 2026)', '#simulator', { ...seen, 'isx-enter': 'off', 'isx-sim-mode': 'full', 'isx-way': 'map', 'isx-sim-thesis': '1' }, 1440, 900, async p => { await p.focus('#isx-thx .thx-t dfn.df'); await p.waitForTimeout(150); });
  await run('tiers: the guide’s first step at 1280×760 (was the door card)', '#simulator', { ...sim(-1), 'isx-enter': 'off' }, 1280, 760);
  await run('tiers, phone: the guide’s first step (was the door card)', '#simulator', { ...sim(-1), 'isx-enter': 'off' }, 390, 844);
  await run('tiers: the full map with Guide steps open', '#simulator', fullv, 1440, 900, async p => { await p.evaluate(() => document.getElementById('isx-gsb').click()); await p.waitForTimeout(250); });
  await run('tiers, phone: Guide steps as a sheet', '#simulator', fullv, 390, 844, async p => { await p.evaluate(() => { document.querySelector('[data-s4more]').click(); document.querySelector('#isx-b1more .tw-gsm').click(); }); await p.waitForTimeout(250); });
  await run('tiers: a dossier with “In the guide”', '#simulator', fullv, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-rmap .fn[data-n="TSY"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(300); });
  await run('tiers: a step opened from the index, with the way back', '#simulator', fullv, 1440, 900, async p => { await p.evaluate(() => { document.getElementById('isx-gsb').click(); document.querySelector('#isx-gsteps [data-gs="0:31"]').click(); }); await p.waitForTimeout(500); });
  /* tiers build B: the primer (a screen with a tip open, “Say more” open, the hand-over, a phone), the new step 30, the guide's close with its sources */
  await run('tiers B: a primer screen with a term tip open', '#simulator', sim(2, 13), 1440, 900, async p => { await p.focus('#isx-sn-body .s2p dfn.df'); await p.waitForTimeout(150); });
  await run('tiers B: a primer screen, “Say more” open', '#simulator', sim(6, 13), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  await run('tiers B: the primer’s hand-over', '#simulator', sim(12, 13), 1440, 900);
  await run('tiers B, phone: a primer screen', '#simulator', sim(0, 13), 390, 844);
  await run('tiers B: the new step “The Fed opens the tap”', '#simulator', sim(15), 1440, 900);
  await run('tiers B: the guide’s close, its sources open', '#simulator', sim(43), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  /* B4: the Arm in its three layouts, the sheets, the mistake panel */
  await run('B4: the Arm, full, Platforms selected', '#arm', seen, 1440, 900, async p => { await p.evaluate(() => ISX.setArmSel('PLAT')); await p.waitForTimeout(400); });
  await run('B4: the Arm, compact, a relation', '#arm', seen, 1280, 760, async p => { await p.evaluate(() => ISX.setArmRel('control')); await p.waitForTimeout(400); });
  await run('B4: the Arm, a relation with every link open in the card', '#arm', seen, 1440, 900, async p => { await p.evaluate(() => { ISX.setArmRel('rent'); document.querySelector('#isx-acard [data-acard="links"]').click(); }); await p.waitForTimeout(400); });
  await run('B4, tablet: the Arm in Reach (round 6)', '#arm', seen, 768, 1024);
  await run('B4: the relation picker sheet', '#arm', seen, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-tabs [data-ash="pick"]').click()); await p.waitForTimeout(500); });
  await run('B4, phone: the relation picker sheet', '#arm', seen, 390, 844, async p => { await p.evaluate(() => document.querySelector('#isx-tabs [data-ash="pick"]').click()); await p.waitForTimeout(500); });
  await run('B4: the Revenue map with its card', '#revenue', seen, 1440, 900);
  await run('B4: the mistake panel open', '#circuit/03', seen, 1440, 900, async p => { await p.evaluate(() => document.getElementById('isx-mis').click()); await p.waitForTimeout(300); });
  await run('B4, phone: the mistake panel open', '#arm', seen, 390, 844, async p => { await p.evaluate(() => document.querySelector('#isx-b4row [data-mis]').click()); await p.waitForTimeout(300); });
  /* guide build (16 Nov 2026): the entry (the full thesis, the reminder, a returning visitor), the primer's diagrams and their table views,
     the rewritten and the new reveals, the close with the reminder */
  /* machinery entry round (19 Nov 2026): the old in-page entry is gone; in its place the states that replace it: Expert's thesis panel
     (open, a chapter lit, folded, phone), the levels on the entry screen for a returning visitor, “How this tab works” on every tab with
     an entry screen, the Substack panel (desktop and phone), the network's three views at desktop and phone */
  const QE = { ...seen, 'isx-enter': 'off' };
  const XP = { ...QE, 'isx-sim-mode': 'full', 'isx-way': 'map', 'isx-sim-thesis': '1' };
  await run('entry round: Expert, the thesis on the map', '#simulator', XP, 1280, 760);
  await run('entry round: Expert, a chapter lit', '#simulator', XP, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-thx .thx-ch[data-thxc="2"]').click()); await p.waitForTimeout(300); });
  await run('entry round: Expert, the thesis folded', '#simulator', XP, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-thx [data-thxf]').click()); await p.waitForTimeout(300); });
  await run('entry round, phone: Expert, the thesis open', '#simulator', XP, 390, 844, async p => { await p.evaluate(() => { const t = document.querySelector('#isx-thx'); if (t.classList.contains('folded')) t.querySelector('[data-thxf]').click(); }); await p.waitForTimeout(300); });
  /* thesis view (23 Nov 2026): “Just the thesis”: the entry screen's fourth button, the header's button, a chain beat, the loop closing,
     a state beat, the thesis, a complex lit alone and the state lit alone, at desktop and phone */
  const TVQ = { ...QE, 'isx-sim-mode': 'full', 'isx-hints-off': '1' };
  const tvAt = (n, f) => async p => { await p.evaluate(() => ISX.simChain()); await p.waitForTimeout(900); if (n) { await p.evaluate(n => document.querySelector(`#isx-s2bar [data-rt-t="tv:${n}"]`) ? document.querySelector(`#isx-s2bar [data-rt-t="tv:${n}"]`).click() : [...Array(n)].forEach(() => document.querySelector('#isx-tv [data-tvn="1"]').click()), n); await p.waitForTimeout(1300); } if (f) { await p.evaluate(f); await p.waitForTimeout(1200); } };
  await run('thesis view: the entry screen, four ways in', '#simulator', { ...seen }, 1440, 900, async p => { await p.keyboard.press('Tab'); await p.waitForTimeout(400); });
  await run('thesis view: the header button on the full map', '#simulator', TVQ, 1440, 900);
  await run('thesis view: the chain, first beat', '#simulator', TVQ, 1440, 900, tvAt(0));
  await run('thesis view: the chain, a link lit', '#simulator', TVQ, 1280, 760, tvAt(3));
  await run('thesis view: the loop closes', '#simulator', TVQ, 1440, 900, tvAt(5));
  await run('thesis view: the state, first beat', '#simulator', TVQ, 1440, 900, tvAt(7));
  await run('thesis view: the state, the shocks', '#simulator', TVQ, 1280, 760, tvAt(10));
  await run('thesis view: the thesis', '#simulator', TVQ, 1440, 900, tvAt(11));
  await run('thesis view: a complex lit alone', '#simulator', TVQ, 1440, 900, tvAt(2, () => document.querySelector('#isx-tv [data-tvc="5"]').click()));
  await run('thesis view: the state lit alone', '#simulator', TVQ, 1440, 900, tvAt(2, () => document.querySelector('#isx-tv [data-tvc="6"]').click()));
  await run('thesis view, phone: a chain beat', '#simulator', TVQ, 390, 844, tvAt(2));
  await run('thesis view, phone: a state beat', '#simulator', TVQ, 390, 844, tvAt(8));
  await run('thesis view, phone: the thesis', '#simulator', TVQ, 390, 844, tvAt(11));
  await run('entry round: the levels for a returning visitor (“Last time”)', '#simulator', { ...sim(0), 'isx-way': 'ground' }, 1440, 900, async p => { await p.evaluate(() => ISX.enter.open('fin', true, 'levels')); await p.waitForTimeout(800); });
  for (const [hash, w, h] of [['#profit', 1280, 800], ['#elite-network', 1280, 800], ['#simulator', 1280, 800], ['#imperial-arm', 1280, 800], ['#profit', 390, 844], ['#elite-network', 390, 844], ['#simulator', 390, 844], ['#imperial-arm', 390, 844]])
    await run(`entry round${w < 700 ? ', phone' : ''}: “How this tab works” reopens the entry screen (${hash})`, hash, { ...seen }, w, h, async p => { await p.evaluate(() => document.getElementById('isx-tabx').click()); await p.waitForTimeout(900); });
  await run('entry round: the Substack panel', '#simulator', QE, 1440, 900, async p => { await p.evaluate(() => document.getElementById('isx-dk-es').click()); await p.waitForTimeout(400); });
  await run('entry round, phone: the Substack panel', '#circuit', QE, 390, 844, async p => { await p.evaluate(() => document.getElementById('isx-b4es').click()); await p.waitForTimeout(400); });
  for (const v of ['machine', 'reach', 'orbit']) await run(`entry round: the network, ${v === 'machine' ? 'Layers' : v}`, '#elite-network', { ...QE, 'isx-arm-view': v }, 1280, 800);
  await run('entry round: the network, Reach with a selection in the card', '#elite-network/node=ic/v=reach', { ...QE, 'isx-arm-view': 'reach' }, 1440, 900);
  for (const v of ['reach', 'orbit']) await run(`entry round, phone: the network, ${v}`, '#elite-network', { ...QE, 'isx-arm-view': v }, 390, 844);
  await run('guide build: the pyramid (P10)', '#simulator', sim(5, 13), 1440, 900);
  await run('guide build: the pyramid as a table', '#simulator', sim(5, 13), 1280, 760, async p => { await p.evaluate(() => document.querySelector('#isx-sn-body .gd-tg').click()); await p.waitForTimeout(250); });
  await run('guide build: the eras (P11), “Say more” open', '#simulator', sim(6, 13), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  await run('guide build: the fifth band lit (P13), as a table', '#simulator', sim(11, 13), 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-sn-body .gd-tg').click()); await p.waitForTimeout(250); });
  await run('guide build, phone: the eras (P11)', '#simulator', sim(6, 13), 390, 844);
  await run('guide build: “Deficits become profits” (P12), “Say more” open', '#simulator', sim(9, 13), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  await run('guide build: first principles R5, the mechanism open', '#simulator', sim(5, 12), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  await run('guide build: first principles R7, the mechanism open', '#simulator', sim(8, 12), 1440, 900, async p => { await p.evaluate(() => { document.querySelector('#isx-sn-body details.s2deep').open = true; }); await p.waitForTimeout(300); });
  await run('guide build: first principles R8', '#simulator', sim(9, 12), 1280, 760);
  await run('guide build: the guide’s close, the reminder open', '#simulator', sim(43), 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-sn-body [data-remind]').click()); await p.waitForTimeout(300); });
  /* round 5b (16 Nov 2026): a hint shown, the lever row with two pulled, both first openings held at one moment.
     The hints and the openings stay away while isx-tips-sim is 'off' (every other state here), so these states take it off. */
  const first = { ...seen, 'isx-enter': 'off', 'isx-tips-sim': null, 'isx-simtour': 'off', 'isx-open-circuit': '1', 'isx-open-sim': '1' };
  const hint = id => async p => { await p.waitForFunction(k => ISX.hints && ISX.hints.on === k, id, { timeout: 15000 }); await p.waitForTimeout(400); };
  await run('round 5b: a hint shown (Next), first principles', '#simulator', { ...first, 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: 12, b: 0 }) }, 1440, 900, hint('next'));
  await run('round 5b: a hint beside the card (a dotted word)', '#simulator', { ...first, 'isx-hints': 'next', 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: 12, b: 2 }) }, 1440, 900, hint('term'));
  await run('round 5b: a decision with hints on (the call screen says it itself; no hint behind it)', '#simulator', { ...first, 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: 0, b: 9, ph: 'ask' }) }, 1280, 760, async p => { await p.waitForTimeout(1200); });
  await run('round 5b, phone: a hint shown', '#simulator', { ...first, 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: 13, b: 0 }) }, 390, 844, hint('next'));
  const two = async p => { await p.evaluate(() => { ISX.simLever(0); ISX.simLever(14); }); await p.waitForTimeout(500); };
  await run('round 5b: the lever row, two pulled', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 1440, 900, two);
  await run('round 5b: the lever row at 1280 × 760, two pulled', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 1280, 760, two);
  await run('round 5b, phone: the lever row, two pulled', '#simulator', { ...seen, 'isx-sim-mode': 'full' }, 390, 844, two);
  const held = (name, t) => async p => { if (name === 'sim') { await p.evaluate(() => { ISX.opening.end(); document.getElementById('isx-v-fin').click(); }); await p.waitForTimeout(300); } await p.evaluate(([n, t]) => { if (ISX.opening.on !== n) throw new Error('the opening is not playing: ' + n); ISX.opening.seek(t); }, [name, t]); await p.waitForTimeout(700); };
  const fresh = { 'isx-tips-sim': null, 'isx-tour': null, 'isx-insights': 'off' };   /* welcome, 18 Nov: the Circuit's opening plays only before the welcome, so the old tour's key is cleared as well */
  await run('round 5b: the Circuit’s opening, the dark (1.8 s)', '', fresh, 1440, 900, held('circuit', 1.8));
  await run('round 5b: the Circuit’s opening, the line and the ring (5.2 s)', '', fresh, 1440, 900, held('circuit', 5.2));
  /* machinery entry round (19 Nov 2026): the Simulator's opening went with the old entry card; its states are gone */
  await run('round 5b, phone: the Circuit’s opening, the dark (1.8 s)', '', fresh, 390, 844, held('circuit', 1.8));
  /* round 6 (16 Nov 2026): the Arm rethought: Reach and Orbit on phones, the sheet, the switchboard, “Elsewhere on the map”, a hint */
  const tap = id => async p => { await p.evaluate(k => document.querySelector(`#isx-areach [data-anode="${k}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), id); await p.waitForTimeout(700); };
  await run('round 6, phone: Reach, the whole machine', '#arm', seen, 390, 844);
  await run('round 6, phone: Reach, a state body selected (the sheet peeks)', '#arm', seen, 390, 844, tap('COMM'));
  await run('round 6, phone: Reach, the sheet open (every link, Elsewhere, doors)', '#arm', seen, 390, 844, async p => { await tap('USER')(p); await p.evaluate(() => document.querySelector('#isx-asheet [data-ash="tall"]').click()); await p.waitForTimeout(600); });
  await run('round 6, phone: Reach, a sector with its firms', '#arm', seen, 390, 844, async p => { await tap('PLAT')(p); await p.evaluate(() => document.querySelector('#isx-asheet [data-ash="tall"]').click()); await p.waitForTimeout(600); });
  await run('round 6, phone: Orbit, the whole machine', '#arm/v=orbit', seen, 390, 844);
  await run('round 6, phone: Orbit, a selection', '#arm/v=orbit', seen, 390, 844, tap('COMM'));
  await run('round 6, phone: the switchboard, a tile open', '#arm/rel=control', seen, 390, 844, async p => { await p.evaluate(() => document.querySelector('[data-atile="COMM>FAB"]').click()); await p.waitForTimeout(400); });
  await run('round 6: the switchboard in the card', '#arm/rel=control', seen, 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-acard [data-acard="links"]').click()); await p.waitForTimeout(500); });
  await run('round 6: the switchboard in the sheet (strip card)', '#arm/rel=control', seen, 1100, 800, async p => { await p.evaluate(() => document.querySelector('#isx-acard [data-acard="links"]').click()); await p.waitForTimeout(600); });
  await run('round 6: Elsewhere on the map (Commerce)', '#arm/node=comm', seen, 1440, 900);
  await run('round 6: a hint on the Arm (a gold door)', '#arm', { ...first, 'isx-hints': 'arm-pick' }, 1440, 900, async p => { await p.evaluate(() => ISX.setArmSel('COMM')); await hint('arm-door')(p); });
  await run('round 6, phone: a hint on the Arm (the toggle)', '#arm', first, 390, 844, hint('arm-view'));
  /* clarity build (17 Nov 2026): the question card with its numbers (chart, table, tiles, bars, sources), “New here”, an episode as a fold
     and as a run with its way back, the picker with acts and episodes, the key on demand, the map at rest in grey; phone and 1280 × 760 */
  const cl = b2 => ({ ...seen, 'isx-way': 'ground', 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: 0, b: b2 }) });
  await run('clarity: a step with its numbers above the card (a chart)', '#simulator', cl(21), 1440, 900, async p => { await p.waitForTimeout(500); });
  await run('clarity: the chart as a table', '#simulator', cl(21), 1440, 900, async p => { await p.waitForTimeout(500); /* where the chart does not fit above the card it sits folded in the card: open the fold first */ await p.evaluate(() => { const f = document.querySelector('#isx-cl-nums.fold:not(.open) .cl-nh'); if (f) f.click(); }); await p.waitForTimeout(250); await p.click('#isx-cl-nums [data-cl-tbl]'); await p.waitForTimeout(250); });
  await run('clarity: tiles, sources open', '#simulator', cl(9), 1440, 900, async p => { await p.click('#isx-cl-nums [data-cl-src]'); await p.waitForTimeout(250); });
  await run('clarity: bars, “New here”, an episode folded open', '#simulator', cl(14), 1440, 900, async p => { await p.evaluate(() => document.querySelector('#isx-sn-body details.cl-epi summary').click()); await p.waitForTimeout(300); });
  await run('clarity: an episode step with the way back', '#simulator', cl(27), 1440, 900, async p => { await p.click('#isx-sn-body .cl-ep'); await p.waitForTimeout(500); });
  await run('clarity: the picker (acts and episodes)', '#simulator', cl(27), 1440, 900, async p => { await p.click('#isx-sn-pickb'); await p.waitForTimeout(300); });
  await run('clarity: the key, open (full view)', '#simulator', fullv, 1440, 900, async p => { await p.click('[data-cl-key]'); await p.waitForTimeout(300); });
  await run('clarity: the full view at rest, lines in grey', '#simulator', fullv, 1280, 760);
  await run('clarity, phone: a step with its numbers in the card', '#simulator', cl(12), 390, 844);
  await run('clarity: 1280 × 760, tiles above the card', '#simulator', cl(9), 1280, 760);
  /* call screen round (18 Nov 2026): the calls as whole-window screens: each step of the first call, a force open, an option chosen,
     the calendar's line, an episode's call, 1024 and a short window, and phones */
  const dc = (l, b2, dp) => ({ ...seen, 'isx-way': 'guide', 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l, b: b2, ph: 'ask', dp }) });
  await run('call: the first call, the problem', '#simulator', dc(0, 9, 0), 1440, 900);
  await run('call: the first call, what you weigh (bills and bonds)', '#simulator', dc(0, 9, 1), 1440, 900);
  await run('call: the first call, a force open', '#simulator', dc(0, 9, 1), 1440, 900, async p => { await p.click('#isx-sn-body .dc-var[data-dcv="3"]'); await p.waitForTimeout(300); });
  await run('call: the first call itself', '#simulator', dc(0, 9, 2), 1440, 900);
  await run('call: an option chosen, “Make this call”, the calendar’s line', '#simulator', dc(0, 14, 2), 1280, 720, async p => { await p.click('#isx-sn-body .dc-opt[data-dco="real"]'); await p.focus('#isx-sn-body .dc-sup [data-remind]'); await p.waitForTimeout(250); });
  await run('call: an episode’s call (oil), what you weigh', '#simulator', dc(14, 0, 1), 1280, 720, async p => { await p.click('#isx-sn-body .dc-var[data-dcv="0"]'); await p.waitForTimeout(300); });
  await run('call: 1024 × 768, the yen call', '#simulator', dc(18, 0, 2), 1024, 768);
  await run('call, phone: the first call itself, an option chosen', '#simulator', dc(0, 9, 2), 390, 844, async p => { await p.click('#isx-sn-body .dc-opt'); await p.waitForTimeout(300); });
  await run('call, phone: the problem', '#simulator', dc(0, 19, 0), 390, 844);
  await run('call: the guide’s first step with hints hidden (was the old entry with “Show hints again”)', '#simulator', { ...seen, 'isx-sim-mode': 'story', 'isx-hints-off': '1', '__pos': JSON.stringify({ l: 0, b: -1 }) }, 1440, 900);
  /* plain-language round (18 Nov 2026): the toast after a call, the secret money printer (locked and unlocked), an episode's entry screen */
  await run('plain: the printer toast after the first call', '#simulator', dc(0, 9, 2), 1440, 900, async p => { await p.click('#isx-sn-body .dc-opt[data-dco="real"]'); await p.click('#isx-sn-body .dc-go'); await p.waitForTimeout(1500); });
  await run('plain: the printer, one step unlocked', '#simulator', { ...dc(0, 9, 2), 'isx-printer': '["0-1"]' }, 1440, 900, async p => { await p.evaluate(() => { const b = document.createElement('button'); b.setAttribute('data-mpo', ''); document.body.appendChild(b); b.click(); b.remove(); }); await p.waitForTimeout(600); });
  await run('plain, phone: the printer, all four unlocked', '#simulator', { ...dc(0, 9, 2), 'isx-printer': '["0-1","0-7","0-4","0-6"]' }, 390, 844, async p => { await p.evaluate(() => { const b = document.createElement('button'); b.setAttribute('data-mpo', ''); document.body.appendChild(b); b.click(); b.remove(); }); await p.waitForTimeout(600); });
  await run('plain: an episode’s entry screen (oil)', '#simulator', { ...seen, 'isx-way': 'guide', 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: 14, b: -1 }) }, 1440, 900);
  await run('plain, phone: an episode’s entry screen (calm)', '#simulator', { ...seen, 'isx-way': 'guide', 'isx-sim-mode': 'story', '__pos': JSON.stringify({ l: 15, b: -1 }) }, 390, 844);
  /* profit tab build 1: the profit dollar's stations, views, a table, the text under the board, a hint, and the ring's four doors */
  const pf = (i, v, t) => async p => { await p.waitForFunction(() => ISX.profit && ISX.profit.state.ready, null, { timeout: 30000 }); await p.evaluate(([i, v, t]) => { ISX.profit.go(i, v); if (t) document.getElementById('isx-pf-table').click(); }, [i, v, t]); await p.waitForTimeout(350); };
  /* the arc (18 Nov): six stations; the views of build 1 in their new stations, with the three ways and the orbits */
  for (const [i, v] of [[0, 'pic'], [1, 'nat'], [0, 'own'], [1, 'roc'], [0, 'hold'], [0, 'flow'], [0, 'list'], [3, 'home'], [3, 'pay'], [3, 'all'], [3, 'sum'], [2, 'pos'], [2, 'ord'], [4, 'wt'], [4, 'capex'], [4, 'ni'], [3, 'why'], [1, 'tri']])
    await run('profit: view ' + v, '#profit', seen, 1440, 900, pf(i, v));
  /* orrery (OB1/OB2, 23 Nov): the new views of the order station, desktop and phone, and one table */
  for (const v of ['orr', 'rng', 'fig', 'pft', 'hyp']) await run('orrery: view ' + v, '#profit', seen, 1440, 900, pf(0, v));
  await run('orrery: the tear in 2025', '#profit/order/2025', seen, 1440, 900, async p => { await pf(0, 'orr')(p); await p.waitForTimeout(600); });
  await run('orrery, phone: the orrery', '#profit', seen, 390, 844, pf(0, 'orr'));
  await run('orrery, phone: German Hypocrisy', '#profit', seen, 390, 844, pf(0, 'hyp'));
  await run('orrery: booked profit as a table', '#profit', seen, 1440, 900, pf(0, 'pft', true));
  /* mobile round, 24 Nov: Full screen on a desktop, on a phone held sideways and upright (the key open, a body picked), and the other two views */
  const fsOpen = (v, pick) => async p => { await p.waitForFunction(() => ISX.profit && ISX.profit.state.ready, null, { timeout: 30000 }); await p.evaluate(() => { ISX.orrOpened = true; }); await pf(0, v)(p); await p.click('.orr-fsb'); await p.waitForTimeout(700); if (pick) { await p.evaluate(() => document.querySelector('.orr-fs .orr-svg .ob[data-b]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(250); } };
  await run('orrery: full screen, desktop', '#profit', seen, 1440, 900, fsOpen('orr', true));
  await run('orrery, phone: full screen, sideways, key open', '#profit', seen, 844, 390, fsOpen('orr'));
  await run('orrery, phone: full screen, sideways, a body picked', '#profit', seen, 844, 390, async p => { await fsOpen('orr', true)(p); await p.click('.orr-tbb.ky'); await p.waitForTimeout(150); });
  await run('orrery, phone: full screen, upright, with the hint', '#profit', seen, 390, 844, fsOpen('orr'));
  await run('orrery: full screen, creditors and debtors', '#profit', seen, 1440, 900, fsOpen('rng'));
  await run('orrery: full screen, German Hypocrisy', '#profit', seen, 1440, 900, fsOpen('hyp'));
  /* orrery OR7 (25 Nov): the frame, the arcs and the pause button in 2026; the two steps; one step as a table */
  const or7 = more => async p => { await p.waitForFunction(() => ISX.profit && ISX.profit.state.ready && document.querySelector('.orr-svg .ob'), null, { timeout: 30000 }); await p.evaluate(() => { const k = document.querySelector('.orr-skip'); if (k) k.click(); }); await p.waitForTimeout(900); if (more) await more(p); };
  await run('orrery OR7: 2026, the frame and China’s arcs', '#profit/order/2026', seen, 1440, 900, or7());
  await run('orrery OR7: step 1, profit and production', '#profit/order/profit-and-production', seen, 1440, 900, or7());
  await run('orrery OR7: step 2, clearing', '#profit/order/clearing', seen, 1440, 900, or7());
  await run('orrery OR7: step 1 as a table', '#profit/order/profit-and-production', seen, 1440, 900, or7(async p => { await p.click('#isx-pf-table'); await p.waitForTimeout(300); }));
  await run('orrery OR7, phone: 2026', '#profit/order/2026', seen, 390, 844, or7());
  await run('orrery OR7, phone: step 1', '#profit/order/profit-and-production', seen, 390, 844, or7());
  await run('orrery OR7, phone: step 2', '#profit/order/clearing', seen, 390, 844, or7());
  /* orrery OR8 (26 Nov): the stage. Its chapters with each layer of flows, the key and a body's card, the stage in full screen, and the stage on a middle-sized window and on a phone both ways */
  const ch8 = (i, more) => or7(async p => { await p.evaluate(i => ISX.profit.orrery.cur.SG.go(i, 'user'), i); await p.waitForTimeout(2900); if (more) await more(p); });
  await run('orrery OR8: chapter 1, the WTO order', '#profit/order', seen, 1440, 900, ch8(0));
  await run('orrery OR8: chapter 2, why profit flows to the centre', '#profit/order', seen, 1440, 900, ch8(1));
  await run('orrery OR8: chapter 3, clearing in 2007', '#profit/order', seen, 1440, 900, ch8(2, async p => { await p.evaluate(() => ISX.profit.orrery.cur.go(2007, 0)); await p.waitForTimeout(700); }));
  await run('orrery OR8: chapter 4, the paper out in 2008', '#profit/order', seen, 1440, 900, ch8(3));
  await run('orrery OR8: chapter 5, a rim notice', '#profit/order', seen, 1440, 900, ch8(4, async p => { await p.evaluate(() => document.querySelector('.orr-old').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(300); }));
  await run('orrery OR8: chapter 7, a body’s card and the key', '#profit/order', seen, 1440, 900, ch8(6, async p => { await p.evaluate(() => ISX.profit.orrery.cur.list.find(x => x.iso === 'JPN').g.dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(400); }));
  await run('orrery OR8: the stage in full screen', '#profit/order', seen, 1440, 900, ch8(7, async p => { await p.click('.orr-fsb'); await p.waitForTimeout(1200); }));
  await run('orrery OR8, 1024 × 768: 2026', '#profit/order', seen, 1024, 768, ch8(7));
  await run('orrery OR8, 1024 × 768: step 1, the charts beside the narration', '#profit/order/profit-and-production', seen, 1024, 768, or7());
  await run('orrery OR8, 1024 × 768: the key open', '#profit/order', seen, 1024, 768, ch8(5, async p => { await p.click('.orr-kyb:not(.tbl)'); await p.waitForTimeout(300); }));
  await run('orrery OR8, phone: chapter 4', '#profit/order', seen, 390, 844, ch8(3));
  await run('orrery OR8, phone: the key with the flows', '#profit/order', seen, 390, 844, ch8(2, async p => { await p.evaluate(() => document.querySelector('.orr-kyb:not(.tbl)').click()); await p.waitForTimeout(300); }));
  await run('orrery OR8, phone sideways: 2025', '#profit/order', seen, 844, 390, ch8(6));
  await run('orrery OR8, phone sideways: the narrator open', '#profit/order', seen, 844, 390, ch8(1, async p => { await p.evaluate(() => { const b = document.querySelector('.orr-nexp'); if (b) b.click(); }); await p.waitForTimeout(300); }));
  await run('orrery OR7: full screen in 2026', '#profit/order/2026', seen, 1440, 900, or7(async p => { await p.click('.orr-fsb'); await p.waitForTimeout(900); }));
  await run('profit: the ideal types as a table', '#profit', seen, 1440, 900, pf(2, 'ord', true));
  await run('profit: the equation as a table', '#profit', seen, 1280, 760, pf(3, 'all', true));
  await run('profit: the text under the board', '#profit/regime', seen, 1440, 900, async p => { await pf(3, 'all')(p); await p.click('[data-pf="read"]'); await p.waitForTimeout(500); });
  await run('profit: 1024 wide', '#profit/claims', seen, 1024, 768, pf(0, 'list'));
  await run('profit, phone: station 3', '#profit/regime', seen, 390, 844, pf(3, 'all'));
  await run('profit, phone: two orders', '#profit/regime/ord', seen, 390, 844, pf(2, 'ord'));
  await run('profit, phone: station 5, its sources', '#profit/ai', seen, 390, 844, async p => { await pf(4, 'wt')(p); await p.evaluate(() => document.querySelector('#isx-pf-text .pf-side').scrollIntoView()); await p.waitForTimeout(300); });
  await run('profit: a hint (the tiles)', '#profit/regime', { ...first, 'isx-hints': 'pf-table' }, 1440, 900, async p => { await p.waitForFunction(() => ISX.hints && ISX.hints.on === 'pf-tile', null, { timeout: 15000 }); });
  await run('profit: the ring with four doors', '#circuit/ring', seen, 1440, 900);
  await run('profit, phone: the ring with four doors', '#circuit/ring', seen, 390, 844);
  await run('profit: a link from the primer', '#simulator', { ...seen, __pos: JSON.stringify({ l: 13, b: 9 }) }, 1440, 900, async p => { await p.evaluate(() => { const d = document.querySelector('#isx-cock details.s2deep'); if (d) d.open = true; }); await p.waitForTimeout(300); });
  /* profit tab patch (18 Nov): the entry screens, the footnote, the finale, the orbits, the full-screen lines */
  const ent = { ...seen, 'isx-tips-sim': null, 'isx-hints-off': '1', 'isx-simtour': 'off', 'isx-open-circuit': '1', 'isx-open-sim': '1' };
  const entered = async p => { await p.waitForFunction(() => ISX.enter && ISX.enter.on, null, { timeout: 15000 }); await p.evaluate(() => document.getElementById('isx-enter').classList.add('en-all')); await p.waitForTimeout(200); };
  /* EN-1 landing, 13 Dec: two states retired here (the profit dollar’s entry screen, footnote and stations; the same with the reminder open). The order has no entry screen since EN-1; its introduction has its own two states. */
  /* EN-2, 13 Dec: the state “the entry screen of the imperial machinery, levels open” is retired here (the machinery has no entry screen since EN-2; the
     old screen's levels keep their state above, opened when asked). T. Bill has three states of his own (v2/tbill.js). */
  const tbOn = async p => { await p.waitForFunction(() => ISX.tbill && ISX.tbill.on, null, { timeout: 15000 }); await p.waitForTimeout(400); };
  await run('EN-2: T. Bill on the line, the choice', '#simulator', ent, 1440, 900, async p => { await tbOn(p); await p.evaluate(() => ISX.tbill.start(2, true)); await p.waitForTimeout(500); });
  for (const [w, h] of [[1440, 900], [390, 844]]) await run('T. Bill asks how he shall brief you, ' + w, '#simulator', ent, w, h, async p => { await tbOn(p); await p.evaluate(() => { const T = ISX.tbill; T.go(); if (!T.choosing) T.go(); }); await p.waitForTimeout(1200); });
  await run('EN-2: a decision ticket, open', '#simulator', ent, 1440, 900, async p => { await tbOn(p); await p.evaluate(() => ISX.tbill.start(7, true)); await p.waitForTimeout(1300); });
  await run('EN-2, phone: the record on the line', '#simulator', ent, 390, 844, async p => { await tbOn(p); await p.evaluate(() => ISX.tbill.start(7, true)); await p.waitForTimeout(1300); await p.evaluate(() => document.querySelector('#isx-tbk [data-sign="b"]').click()); await p.waitForTimeout(3200); await p.evaluate(() => { for (let i = 0; i < 4; i++) ISX.tbill.go(); }); await p.waitForTimeout(600); });
  await run('patch: the entry screen of the elite network', '#elite-network', ent, 1280, 760, entered);
  await run('patch, phone: the entry screen of the imperial arm', '#imperial-arm', ent, 390, 844, entered);
  await run('patch: the title’s footnote open in the tab', '#profit', seen, 1440, 900, async p => { await pf(0, 'pic')(p); await p.click('.pf-star'); await p.waitForTimeout(200); });
  await run('patch: Bought each year as a table', '#profit', seen, 1440, 900, pf(0, 'flow', true));
  await run('patch: the finale', '#profit/finale', seen, 1440, 900, async p => { await pf(5)(p); await p.waitForTimeout(400); });
  await run('patch, phone: the finale', '#profit/finale', seen, 390, 844, async p => { await pf(5)(p); await p.waitForTimeout(400); });
  const orb = (ord, more) => async p => { await pf(0, 'orb')(p);   /* 24 Nov 2026: the orbits are on station 0 since the orrery (OB1), no longer 2 */ await p.waitForFunction(() => ISX.profit.state.orbit > 0, null, { timeout: 20000 }); if (ord === 'ps') { await p.evaluate(() => document.querySelector('[data-po="ps"]').click()); await p.waitForTimeout(1300); } if (more) await more(p); await p.waitForTimeout(300); };
  await run('patch: the orbits, the WTO order', '#profit/order', seen, 1440, 900, orb('wto'));
  await run('patch: the orbits, Pax Silica, a body selected, a layer and the flows on', '#profit/order', seen, 1440, 900, orb('ps', async p => { await p.evaluate(() => { [...document.querySelectorAll('[data-ob]')].find(g => g.getAttribute('aria-label') === 'DR Congo').dispatchEvent(new MouseEvent('click', { bubbles: true })); document.querySelector('[data-pf="flows"]').click(); }); await p.evaluate(() => document.querySelector('[data-pl="waico"]').click()); }));
  await run('patch: the orbits as a table', '#profit/order', seen, 1280, 760, orb('wto', async p => { await p.click('#isx-pf-table'); }));
  await run('patch, phone: the orbits, Pax Silica', '#profit/order', seen, 390, 844, orb('ps'));
  await run('patch, phone: One year, the lines full screen', '#profit/regime/sum', seen, 390, 844, async p => { await pf(3, 'sum')(p); await p.click('.pf-zoomb'); await p.waitForTimeout(400); });
  /* firm web build (20 Nov 2026): the firm web with profits and owners, its tile in the Firms tray, the doors on station 1 */
  const fwUp = more => async p => { await p.waitForFunction(() => ISX.firms && ISX.firms.isOpen && ISX.firms.state.firms > 0, null, { timeout: 30000 }); if (more) await p.evaluate(more); await p.waitForTimeout(400); };
  await run('firm web: at rest', '#circuit/firms', seen, 1440, 900, fwUp());
  await run('firm web: a firm picked', '#circuit/firms', seen, 1440, 900, fwUp(() => ISX.firms.pick('f:tsmc')));
  await run('firm web: a holder picked, by country', '#circuit/firms=country', seen, 1280, 760, fwUp(() => ISX.firms.pick('h:BlackRock')));
  await run('firm web: a sector row, “How we count” open', '#circuit/firms', seen, 1440, 900, fwUp(() => { document.querySelector('#isx-fw [data-fw="how"]').click(); }));
  await run('firm web: a filter and calm', '#circuit/firms', seen, 1280, 760, fwUp(() => { ISX.firms.set('fc', 'China'); ISX.firms.set('calm', true); ISX.firms.pick('f:smic'); }));
  await run('firm web: the table view', '#circuit/firms', seen, 1280, 760, fwUp(() => ISX.firms.set('table', true)));
  await run('firm web, phone: at rest', '#circuit/firms', seen, 390, 844, fwUp());
  await run('firm web, phone: a firm picked', '#circuit/firms', seen, 390, 844, fwUp(() => ISX.firms.pick('f:huawei')));
  await run('firm web, phone: the table view', '#circuit/firms', seen, 390, 844, fwUp(() => ISX.firms.set('table', true)));
  await run('firm web: the tile in the Firms tray', '#circuit', seen, 1440, 900, async p => { await p.click('#isx-tp-firms'); await p.waitForTimeout(400); });
  await run('firm web: the doors on the profit dollar’s station 1', '#profit/profits', { ...seen, 'isx-enter': 'off' }, 1440, 900, async p => { await p.waitForFunction(() => ISX.profit && ISX.profit.state.ready, null, { timeout: 30000 }); await p.evaluate(() => document.getElementById('isx-pf-text').scrollIntoView()); await p.waitForTimeout(300); });
  await run('firm web: a footprint card with its door', '#circuit/05/firm=asml', seen, 1440, 900, async p => { await p.evaluate(() => { const c = document.getElementById('isx-card'); if (c) c.scrollIntoView(); }); await p.waitForTimeout(300); });
  /* round 2 (21 Nov 2026): the ten views, the chips and their panels, compare, a country, the WIP marker, the phone's views panel and caption */
  for (const v of ['claim', 'systems', 'state', 'chokepoints', 'ring', 'votes', 'losses', 'undisclosed', 'earned', 'debt']) await run('firm web, view: ' + v, '#circuit/firms=v=' + v, seen, 1440, 900, fwUp());
  await run('firm web: a filter’s panel open, two values picked', '#circuit/firms', seen, 1440, 900, fwUp(() => { ISX.firms.set('fc', ['Netherlands', 'Japan']); document.querySelector('#isx-fw [data-fwp="fc"]').click(); }));
  await run('firm web: compare two groups, its panel open', '#circuit/firms=fc=netherlands;vs;fc2=japan,taiwan', seen, 1280, 760, fwUp(() => { document.querySelector('#isx-fw [data-fwp="ht"]').click(); }));
  await run('firm web: a country of operation picked', '#circuit/firms', seen, 1440, 900, fwUp(() => ISX.firms.pick('c:TWN')));
  await run('firm web: “The web in numbers” open', '#circuit/firms', seen, 1440, 900, fwUp(() => { document.querySelector('#isx-fw [data-fw="more"]').click(); }));
  await run('firm web: a firm from the ownership web, its older owners unfolded', '#circuit/firms', seen, 1440, 900, fwUp(() => { ISX.firms.pick('f:nexperia'); const d = document.querySelector('#isx-fw .fold2'); if (d) d.open = true; }));
  await run('firm web, phone: the views panel', '#circuit/firms', seen, 390, 844, fwUp(() => { document.querySelector('#isx-fw .fvw').click(); }));
  await run('firm web, phone: a view with its caption', '#circuit/firms=v=systems', seen, 390, 844, fwUp());
  await run('firm web, phone: a filter’s panel', '#circuit/firms=v=earned', seen, 390, 844, fwUp(() => { document.querySelector('#isx-fw [data-fwp="hc"]').click(); }));
  /* FW-back (27 Nov 2026): the Back button, dim at the start and live after a step; the bar in two rows at 1280 */
  await run('firm web: Back, dim at rest (aria-disabled)', '#circuit/firms', seen, 1440, 900, fwUp());
  await run('firm web: Back, live after a view', '#circuit/firms', seen, 1440, 900, fwUp(() => ISX.firms.view('state')));
  await run('firm web: Back, live after two steps, bar in two rows', '#circuit/firms', seen, 1280, 760, fwUp(() => { ISX.firms.view('systems'); ISX.firms.set('fc', 'China'); }));
  await run('firm web, phone: Back, live after a view', '#circuit/firms', seen, 390, 844, fwUp(() => ISX.firms.view('state')));
  /* EN-4 phase 4 (14 Dec 2026): the order as a film: a title card, the newsreel, an archive insert, the end card, the choice of depth; the help menu with the analytics notice */
  const en4 = (id, keys, after) => async p => { await p.waitForFunction(() => ISX.orrEnLive && ISX.en4, null, { timeout: 30000 }); await p.evaluate(() => ISX.orrEnLive.start(0, 'pattern')); await p.waitForTimeout(900);
    if (id === 'END') { await p.evaluate(() => ISX.narrator.go(ISX.LINES.profit.beatsOf('pattern').length - 1)); for (let i = 0; i < 40 && await p.evaluate(() => ISX.narrator.on === 'profit'); i++) { await p.evaluate(() => ISX.narrator.next()); await p.waitForTimeout(200); } await p.waitForSelector('#en4-land.in', { timeout: 6000 }); await p.waitForTimeout(700); }
    else if (id) { await p.evaluate(id => { const B = ISX.LINES.profit.beatsOf('pattern'); ISX.narrator.go(B.findIndex(b => b.id === id)); }, id); for (let i = 0; i < (keys || 0); i++) { await p.evaluate(() => ISX.narrator.next()); await p.waitForTimeout(150); } await p.waitForTimeout(6500); }
    if (after) await after(p); };
  for (const [w, h] of [[1440, 900], [390, 844]]) { const t = w < 641 ? ', phone' : '';
    await run('EN-4' + t + ': the title card of Britain’s order (the film)', '#profit', seen, w, h, en4('e-britain'));
    await run('EN-4' + t + ': the newsreel, 1914 to 1918', '#profit', seen, w, h, en4('war'));
    await run('EN-4' + t + ': the zoom: TRIPS, the US close with its solar shield and the dated tag', '#profit', seen, w, h, en4('trips', 3));   /* EN-4 zoom, 15 Dec */
    await run('EN-4' + t + ': an archive insert (“The Open Door”)', '#profit', seen, w, h, en4('rivals', 1));
    await run('EN-4' + t + ': the end card', '#profit', seen, w, h, en4('END'));
    await run('EN-4' + t + ': the end card, its depths and ways on', '#profit', seen, w, h, en4('END', 0, async p => { await p.evaluate(() => { const l = document.getElementById('en4-land'); l.scrollTop = l.scrollHeight; }); await p.waitForTimeout(300); }));
    /* EN-5b (15 Dec 2026): the entry screen, Play for me on, an archive piece opened larger */
    await run('EN-5b' + t + ': the entry screen (three choices, Play for me)', '#profit', seen, w, h, async p => { await p.waitForFunction(() => ISX.orrEnLive && ISX.en4, null, { timeout: 30000 }); await p.evaluate(() => { if (!document.querySelector('#en4-land.intro')) ISX.orrEnLive.intro(); }); await p.waitForSelector('#en4-land.intro', { timeout: 10000 }); await p.waitForTimeout(900); });
    await run('EN-5b' + t + ': Play for me on, in the box', '#profit', seen, w, h, en4('britain', 0, async p => { await p.evaluate(() => ISX.narrator.auto(true)); await p.waitForTimeout(600); }));
    await run('EN-5b' + t + ': two archive pieces with their leaders and the marker', '#profit', seen, w, h, en4('late', 2));
    await run('EN-5b' + t + ': an archive piece opened larger', '#profit', seen, w, h, en4('late', 2, async p => { await p.evaluate(() => document.querySelector('.en4-plate .it:last-child .pl').click()); await p.waitForSelector('#en5-ins', { timeout: 5000 }); await p.waitForTimeout(500); }));
    /* EN-5c (16 Dec 2026): Britain's places by kind of control (1913), the chains alone and then the fort (1932), the war's claims (1945), 1944's handover and peg in colour film, 1949, the Cold War page */
    const cue5 = f => async p => { await p.evaluate(f => ISX.orrEnLive.cue(f), f); await p.waitForTimeout(6000); };
    await run('EN-5c' + t + ': Britain, 1913: formal and informal control, the key', '#profit', seen, w, h, en4('machine'));
    await run('EN-5c' + t + ': 1932, the chains', '#profit', seen, w, h, en4('late', 1, cue5(['gbFence', 'C:all'])));
    await run('EN-5c' + t + ': 1932, the fort landed', '#profit', seen, w, h, en4('late', 1, cue5(['gbFence', 'gbPref', 'gbSter', 'ev5ott', 'ev5gold', 'C:all'])));
    await run('EN-5c' + t + ': 1945, the war’s claims on London', '#profit', seen, w, h, en4('war2'));
    await run('EN-5c' + t + ': 1944, the handover (colour film A)', '#profit', { ...seen, 'isx-film': 'a' }, w, h, en4('y1944'));
    /* EN-5c-pick (16 Dec 2026): Britain's opening map under Part one's card; 1944 in look C (the default); the telling's Full screen note */
    await run('EN-5c-pick' + t + ': Britain’s opening, Arrighi’s chart', '#profit', seen, w, h, en4('e-britain', 0, async p => { await p.evaluate(() => ISX.en4.hold()); await p.waitForTimeout(900); }));
    await run('EN-5c-pick' + t + ': 1944, the handover (colour film C, the reel)', '#profit', seen, w, h, en4('y1944'));
    if (w > 640) await run('EN-5c-pick' + t + ': the Full screen note (a frame that blocks it)', '#profit', seen, w, h, en4('y1944', 0, async p => { await p.evaluate(() => { Object.defineProperty(document, 'fullscreenEnabled', { value: false, configurable: true }); document.querySelector('.en5-fs').click(); }); await p.waitForTimeout(400); }));
    await run('EN-5c' + t + ': 1944, the peg (colour film B)', '#profit', { ...seen, 'isx-film': 'b' }, w, h, en4('y1944', 3));   /* pick4: 1944 gained a first page, so the peg is page 4 */
    await run('EN-5c' + t + ': 1949, the devaluation', '#profit', seen, w, h, en4('y1949'));
    await run('EN-5c' + t + ': the Cold War page, legibility', '#profit', seen, w, h, en4('two'));
    /* EN-5c-pick3 (16 Dec 2026): the entry screen on the world map; a map scene; the small map beside the orrery; a paper mid-unfold */
    await run('EN-5c-pick3' + t + ': the entry screen on the world map', '#profit', seen, w, h, async p => { await p.waitForFunction(() => ISX.orrEnLive && ISX.en4, null, { timeout: 30000 }); await p.evaluate(() => { if (!document.querySelector('#en4-land.intro')) ISX.orrEnLive.intro(); }); await p.waitForSelector('#en4-land.intro .en5-introbg', { timeout: 15000 }); await p.waitForTimeout(6000); });
    await run('EN-5c-pick3' + t + ': a map scene (Moscow and Beijing)', '#profit', seen, w, h, en4('moscow', 1));
    await run('EN-5c-pick3' + t + ': the small map beside the orrery (the iPhone)', '#profit', seen, w, h, en4('trips', 2));
    await run('EN-5c-pick3' + t + ': a paper mid-unfold (5 August 1914)', '#profit', seen, w, h, async p => { await p.waitForFunction(() => ISX.orrEnLive && ISX.en4, null, { timeout: 30000 }); await p.evaluate(() => ISX.orrEnLive.start(0, 'pattern')); await p.waitForTimeout(900);
      await p.evaluate(() => { const B = ISX.LINES.profit.beatsOf('pattern'); ISX.narrator.go(B.findIndex(b => b.id === 'war')); }); await p.waitForTimeout(400); for (let i = 0; i < 2; i++) { await p.evaluate(() => { if (window.LINE) LINE.finish(); ISX.narrator.next(); }); await p.waitForTimeout(250); }
      await p.evaluate(() => { if (window.LINE) LINE.finish(); }); await p.waitForSelector('.en4-plate .it.pap', { timeout: 8000 }); await p.waitForTimeout(500); });
    /* EN-5d (18 Dec 2026): the comparison, each order in its era's look */
    for (const k of ['1913', '1944', '1995', '2026']) await run('EN-5d' + t + ': compare the orders, ' + k, '#profit/order/compare/' + k, Object.assign({}, seen, { 'isx-tips-sim': null }), w, h, async p => { await p.waitForFunction(() => ISX.cmp && ISX.cmp.on, null, { timeout: 40000 }); await p.waitForTimeout(3600); });
    /* EN-5c-pick3b (16 Dec 2026): the longue durée's war intermezzo (the wars of Italy, what their money bought) and Then and now (the rise charts) */
    const deep = (id, keys) => async p => { await p.waitForFunction(() => ISX.orrEnLive && ISX.en4, null, { timeout: 30000 }); await p.evaluate(() => ISX.orrEnLive.start(0, 'longue')); await p.waitForTimeout(900);
      await p.evaluate(id => { const B = ISX.LINES.profit.beatsOf('longue'); ISX.narrator.go(B.findIndex(b => b.id === id)); }, id); for (let i = 0; i < keys; i++) { await p.evaluate(() => { if (window.LINE) LINE.finish(); ISX.narrator.next(); }); await p.waitForTimeout(250); } await p.waitForTimeout(6500); };
    await run('EN-5c-pick3b' + t + ': the wars of Italy, what the money bought', '#profit', seen, w, h, deep('l2', 7));
    await run('EN-5c-pick3b' + t + ': Then and now, the rise charts', '#profit', seen, w, h, deep('l2x', 4));
    /* EN-5c-pick4 (17 Dec 2026): the ledger turned; 1944's 44 delegations; a card open (the Moscow Narodny Bank); Mexico's charts; the 2014 card */
    await run('EN-5c-pick4' + t + ': 1945, the ledger turned to dollars', '#profit', seen, w, h, en4('war2', 1));
    await run('EN-5c-pick4' + t + ': 1944, the 44 delegations', '#profit', seen, w, h, en4('y1944'));
    await run('EN-5c-pick4' + t + ': the eurodollar, a card open', '#profit', seen, w, h, async p => { await deep('h9', 3)(p); await p.evaluate(() => { const b = [...document.querySelectorAll('.en5-ck')].find(e => e.style.visibility !== 'hidden'); if (b) b.click(); }); await p.waitForTimeout(400); });
    await run('EN-5c-pick4' + t + ': Mexico 1982, the charts', '#profit', seen, w, h, deep('l11b', 1));
    await run('EN-5c-pick4' + t + ': from 2014, its card', '#profit', seen, w, h, en4('e-14'));
    await run('EN-4' + t + ': “Tell it again”, the choice of depth', '#profit', seen, w, h, async p => { await p.waitForFunction(() => ISX.orrEnLive && ISX.en4, null, { timeout: 30000 }); await p.evaluate(() => ISX.orrEnLive.pick()); await p.waitForTimeout(600); }); }
  await run('EN-4: the help menu without “About this map”, with the analytics notice', '#circuit', seen, 1440, 900, async p => { await p.click('#isx-helpb'); await p.waitForTimeout(300); });
  await b.close();
  console.log(total ? total + ' violation type(s) in all' : 'no violations');
  process.exit(total ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
