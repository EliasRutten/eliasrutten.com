/* Stage 2 behaviour checks: the Circuit's trays and legend, the first-visit tour, and the Simulator on the stage grammar.
   Usage: node tools/stage2-check.js [baseUrl]   — needs `python3 -m http.server 8731` at the repo root. Exits 1 on a failed check. */
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8731/imperial-stack/';
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + JSON.stringify(extra).slice(0, 260) : '')); };
(async () => {
  const b = await chromium.launch();
  const page = async (hash, ls = {}, opts = {}) => {
    const c = await b.newContext({ viewport: { width: opts.w || 1440, height: opts.h || 900 }, deviceScaleFactor: 1, reducedMotion: opts.reduce === false ? 'no-preference' : 'reduce', hasTouch: !!opts.touch, isMobile: !!opts.touch });
    const set = Object.assign({ 'isx-tips-globe': 'off', 'isx-tips-sim': 'off', 'isx-stack': 'open', 'isx-first': 'off', 'isx-insights': 'off', 'isx-tour': 'off' }, ls);
    await c.addInitScript(([o, ss]) => { try { if (!sessionStorage.getItem('__seeded')) { Object.keys(o).forEach(k => { if (o[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, o[k]); }); Object.keys(ss).forEach(k => sessionStorage.setItem(k, ss[k])); sessionStorage.setItem('__seeded', '1'); } } catch (e) {} }, [set, opts.ss || {}]);
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200)));
    await p.goto(base + hash, { waitUntil: 'load' });
    await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 60000 });
    await p.waitForTimeout(opts.wait || 1500);
    return p;
  };
  const vis = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); }, sel);

  /* ---------- 1. the Circuit: trays, legend, card ---------- */
  let p = await page('#circuit/04');
  await p.waitForFunction(() => ISX.own && ISX.own.data, null, { timeout: 30000 });
  ok('circuit: two pills on the map (19 Dec: they left the header), toggles and map modes off the stage', await p.evaluate(() => !!document.querySelector('#isx-mapact #isx-tp-firms') && !!document.querySelector('#isx-mapact #isx-tp-layers') && !!document.querySelector('#isx-tray-layers #isx-mapmodes') && !!document.querySelector('#isx-tray-layers #isx-waico')));
  ok('circuit: trays are closed at first', !(await vis(p, '#isx-tray-firms')) && !(await vis(p, '#isx-tray-layers')));
  await p.click('#isx-tp-firms'); await p.waitForTimeout(250);
  ok('firms tray: opens from the pill and lists every mapped firm', await p.evaluate(() => document.querySelectorAll('#isx-tray-firms .t2f').length === Object.keys(ISX.own.data.firms).length && document.getElementById('isx-tp-firms').getAttribute('aria-expanded') === 'true'), await p.evaluate(() => document.querySelectorAll('#isx-tray-firms .t2f').length));
  await p.click('#isx-tray-firms .t2f[data-firm="Besi"]'); await p.waitForTimeout(500);
  ok('firms tray: one click opens the footprint and closes the tray', await p.evaluate(() => ISX.sel.firm && ISX.sel.firm.name === 'Besi' && document.getElementById('isx-root').classList.contains('own-on') && document.getElementById('isx-tray-firms').hidden));
  ok('firms tray: the pill names the open footprint', await p.evaluate(() => /Besi/.test(document.getElementById('isx-tp-firms').textContent)));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400);
  ok('firms tray: stepping on brings the step back', await p.evaluate(() => !ISX.sel.firm && ISX.step === 5));
  await p.click('#isx-tp-layers'); await p.waitForTimeout(250);
  ok('layers tray: map modes, the two toggles and the tour', await p.evaluate(() => { const t = document.getElementById('isx-tray-layers'); return !t.hidden && t.querySelectorAll('.mm').length === 4 && !!t.querySelector('#isx-min') && !!t.querySelector('[data-tips="globe"]'); }));
  await p.evaluate(() => document.querySelectorAll('#isx-tray-layers .mm')[1].click()); await p.waitForTimeout(250);
  ok('layers tray: a map mode still switches', await p.evaluate(() => document.querySelectorAll('#isx-tray-layers .mm')[1].getAttribute('aria-pressed') === 'true'));
  await p.evaluate(() => document.querySelectorAll('#isx-tray-layers .mm')[0].click());
  await p.click('#isx-waico'); await p.waitForTimeout(200);
  ok('layers tray: the WAICO switch still works (on by default, a click turns it off)', await p.evaluate(() => document.getElementById('isx-waico').getAttribute('aria-checked') === 'false'));
  await p.click('#isx-waico'); await p.waitForTimeout(150);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok('layers tray: Esc closes it and returns focus to the pill', await p.evaluate(() => document.getElementById('isx-tray-layers').hidden && document.activeElement && document.activeElement.id === 'isx-tp-layers'));
  ok('legend: a box of its own on the stage, outside the tray', await p.evaluate(() => { const l = document.querySelector('#isx-legbox #isx-leg6'); return !!l && l.getClientRects().length > 0 && l.querySelectorAll('.lr').length > 0; }));
  await p.click('#isx-legtog'); await p.waitForTimeout(150);
  ok('legend: folds, and the fold is remembered', await p.evaluate(() => document.getElementById('isx-legbox').classList.contains('shut') && localStorage.getItem('isx-leg') === 'shut'));
  await p.click('#isx-legtog');
  /* B1: Back and Next left the card for the bar (v2/route.js); the old buttons stay in the DOM, hidden, for one release */
  ok('card: one progress display only; Back and Next in the bar, on one line (RD-3: Back at the bar’s left end, Next at its right end)', await p.evaluate(() => { const pp = document.getElementById('isx-t-pips'), a = document.querySelector('#isx-tabs .rt-bk').getBoundingClientRect(), n = document.querySelector('#isx-tabs .rt-nx').getBoundingClientRect(); return getComputedStyle(pp).display === 'none' && Math.abs((a.top + a.bottom) / 2 - (n.top + n.bottom) / 2) < 3 && n.left > a.right && a.width < 70 && n.width > 150 && !document.getElementById('isx-t-next').getClientRects().length; }));
  ok('stage: nothing covers the right half of the globe but the legend and zoom', await p.evaluate(() => { const fr = document.getElementById('isx-frame').getBoundingClientRect(); const els = document.elementsFromPoint(fr.left + fr.width * .78, fr.top + fr.height * .42); return !els.some(e => e.closest && e.closest('.mapmodes, .tray2, .resbar')); }));
  ok('no page errors (circuit)', p._errs.length === 0, p._errs); await p.context().close();

  /* ---------- 2. the tour (first-visit welcome, 18 Nov: six stops from the welcome card (19 Nov: the stop for the first card is gone); tools/welcome-check.js has the rest) ---------- */
  p = await page('', { 'isx-tour': null, 'isx-tips-sim': null, 'isx-enter': 'off' }, { wait: 1200 });
  /* SJ-17 (Elias, 7 Dec): no welcome card; the first visit goes straight into the tour */
  await p.waitForFunction(() => ISX.tour.on, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(400);
  ok('tour: a first visit goes straight into the tour, over the bare map, with no card', await p.evaluate(() => !document.querySelector('#isx-wl') && document.getElementById('isx-root').classList.contains('wl-stage') && ISX.tour.on));
  ok('tour: it starts at 1 of 6, focus on the tip, which is not modal', await p.evaluate(() => ISX.tour.on && /1 of 6/.test(document.querySelector('#isx-wltip .wl-n').textContent) && document.getElementById('isx-wltip').contains(document.activeElement) && document.getElementById('isx-wltip').getAttribute('aria-modal') === 'false'));
  ok('tour: stop 1 marks the card', await p.evaluate(() => document.getElementById('isx-cmd').classList.contains('wl-on')));
  const seen = [];
  for (let i = 0; i < 5; i++) { seen.push(await p.evaluate(() => document.querySelector('#isx-wltip h3').textContent)); await p.click('#isx-wltip [data-wt="next"]'); await p.waitForTimeout(250); }
  seen.push(await p.evaluate(() => document.querySelector('#isx-wltip h3').textContent));
  ok('tour: six stops, six tips', seen.length === 6 && new Set(seen).size === 6, seen);
  ok('tour: stop 5 marked the Firms and Layers group, stop 6 the dock', await p.evaluate(() => document.getElementById('isx-dock').classList.contains('wl-on') && !document.getElementById('isx-tgl').classList.contains('wl-on')));
  await p.click('#isx-wltip [data-wt="next"]'); await p.waitForTimeout(500);
  ok('tour: the last button starts the loop, and the tour counts as taken', await p.evaluate(() => ISX.step === 1 && !ISX.tour.on && localStorage.getItem('isx-intro') === 'toured' && !document.querySelector('.wl-on') && !document.getElementById('isx-root').classList.contains('wl-stage')));
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.ISX && ISX.booted); await p.waitForTimeout(2500);
  ok('tour: neither the welcome nor the tour comes back on the next visit', await p.evaluate(() => !ISX.tour.on && !document.querySelector('#isx-wl')));
  await p.click('#isx-tp-layers'); await p.waitForTimeout(200); await p.click('#isx-tray-layers [data-tips="globe"]'); await p.waitForTimeout(500);
  ok('tour: “Take the tour” in Layers brings it back at stop 2, with focus', await p.evaluate(() => ISX.tour.on && ISX.welcome.at === 2 && document.getElementById('isx-tray-layers').hidden && document.getElementById('isx-wltip').contains(document.activeElement)));
  await p.keyboard.press('Escape'); await p.waitForTimeout(350);
  ok('tour: Esc ends it', await p.evaluate(() => !ISX.tour.on));
  ok('no page errors (tour)', p._errs.length === 0, p._errs); await p.context().close();
  p = await page('#circuit/07', { 'isx-tour': null, 'isx-tips-sim': null }, { wait: 2000 });
  ok('tour: not shown on a link to a step; the one-line offer is', await p.evaluate(() => !ISX.tour.on && !document.querySelector('#isx-wl') && !!document.querySelector('#isx-wlban'))); await p.context().close();
  p = await page('', { 'isx-tour': null, 'isx-first': null }, { wait: 1800, reduce: false });
  ok('tour: no first card shows (gone 19 Nov), and the tour does not start by itself', await p.evaluate(() => !ISX.tour.on && !document.querySelector('#isx-insight.in')));
  await p.waitForFunction(() => ISX.tour.on, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(6000);
  ok('tour: with the welcome kept away, it never starts by itself (the old tour that followed the first moment is gone)', await p.evaluate(() => !ISX.tour.on && !document.querySelector('#isx-wltip:not([hidden])')));
  await p.context().close();

  /* ---------- 3. the Simulator: guide ---------- */
  p = await page('#simulator', { 'isx-sim-mode': 'story' });
  const geo = await p.evaluate(() => { const c = document.getElementById('isx-cock').getBoundingClientRect(), s = document.getElementById('isx-rmap').getBoundingClientRect(), f = document.getElementById('isx-frame').getBoundingClientRect(); return { cock: [c.width, c.height], svg: [s.width, s.height], frame: [f.width, f.height], vh: innerHeight }; });
  ok('simulator: one full-bleed stage, no longer than the window', Math.abs(geo.svg[0] - geo.cock[0]) < 3 && Math.abs(geo.svg[1] - geo.cock[1]) < 3 && geo.frame[1] <= geo.vh, geo);
  ok('simulator: card, bar with first principles and seven chapters (clarity build); trays closed', await p.evaluate(() => !!document.querySelector('#isx-cock .s2card #isx-sn-body') && document.querySelectorAll('#isx-s2bar .rt-s:not(.end)').length === 8 && document.getElementById('isx-s2tray-lev').hidden && document.getElementById('isx-s2tray-play').hidden));
  ok('simulator: the long lists moved under the stage', await p.evaluate(() => document.querySelectorAll('#isx-finmore details.fd').length === 3 && !document.querySelector('#isx-fin details.fd')));
  /* machinery entry round (19 Nov 2026): the guide stands at its first step already; nothing to start */
  await p.waitForTimeout(300);
  /* B1: → never chooses. At a choice the walk takes what happened on the card, then goes on with → */
  let worst = 0, n = 0, deepOk = true; const cnts = new Set();
  for (let i = 0; i < 90; i++) {
    const r = await p.evaluate(() => { const t = (document.querySelector('#isx-sn-body .s2p') || {}).textContent || ''; const s = t.split(/[.!?]\s+(?=[A-Z“‘$])/).length; const c = document.querySelector('.sn-cnt'); return { s, deep: !!document.querySelector('#isx-sn-body .s2deep'), cnt: c ? c.textContent.replace(/\s+/g, '') : '', held: (document.querySelector('#isx-s2bar .rt-nx') || {}).className || '' }; });
    if (r.cnt && !cnts.has(r.cnt)) { cnts.add(r.cnt); worst = Math.max(worst, r.s); n++; if (!r.deep) deepOk = false; }
    if (/^(\d+)\/\1$/.test(r.cnt)) break;
    if (/hold/.test(r.held)) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(80); await p.evaluate(() => { const o = document.querySelector('#isx-sn-body .dc-opt[data-dco="real"], #isx-sn-body [data-pick="real"]'); if (o) { o.click(); const g = document.querySelector('#isx-sn-body .dc-go'); if (g) g.click(); } }); }
    else await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(120);
  }
  ok('guide: all 43 steps are reachable with →, choosing on the card at each choice (clarity build: 43 steps)', n === 43, n);
  ok('guide: every reveal is at most two sentences, with the rest behind “The mechanism”', worst <= 2 && deepOk, { worst, deepOk });
  ok('guide: the bar follows the story (last chapter current)', await p.evaluate(() => document.querySelectorAll('#isx-s2bar .rt-s:not(.end)')[7].classList.contains('cur')));
  await p.evaluate(() => document.querySelectorAll('#isx-s2bar .rt-s')[3].querySelector('.rt-sl').click()); await p.waitForTimeout(300);
  ok('guide: a chapter in the bar jumps to its first step', await p.evaluate(() => document.querySelectorAll('#isx-s2bar .rt-s')[3].classList.contains('cur') && /^17\/43$/.test(document.querySelector('.sn-cnt').textContent.replace(/\s+/g, ''))));
  /* B1: the “Levers so far” tray is gone. A new lever is announced on the card and opens its own card from there */
  await p.evaluate(() => document.querySelector('#isx-s2bar [data-rt-t="0:10"]').click()); await p.waitForTimeout(300);
  ok('guide: no “Levers so far” in the bar; the step names its new lever on the card', await p.evaluate(() => !document.querySelector('#isx-s2bar [data-tray="lev"]') && document.querySelectorAll('#isx-sn-body .sn-chip.lv2').length === 1));
  await p.evaluate(() => document.querySelector('#isx-sn-body .sn-chip.lv2').click()); await p.waitForTimeout(300);
  ok('guide: a lever opens its dossier in the card, without a tray', await p.evaluate(() => { const d = document.querySelector('#isx-sn-det .dossier'); return !!d && !d.hidden && /Lever · /.test(d.textContent) && getComputedStyle(document.getElementById('isx-sn-body')).display === 'none' && document.getElementById('isx-s2tray-lev').hidden; }));
  await p.evaluate(() => document.getElementById('isx-dx').focus());
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok('guide: Esc closes the dossier', await p.evaluate(() => document.querySelector('#isx-rside').hidden && getComputedStyle(document.getElementById('isx-sn-body')).display !== 'none'));
  /* B1-3: readings became indicators; the ladder became the role ledger, opened by the Indicators button on the stage */
  await p.evaluate(() => document.getElementById('isx-b1ind').click()); await p.waitForTimeout(200);
  ok('guide: Indicators opens the role ledger: every indicator reached so far with its value, the rest as names', await p.evaluate(() => { const c = document.getElementById('isx-cock'), l = document.getElementById('isx-b1led'), got = l.querySelectorAll('.lr.ind:not(.later)').length, n = +document.querySelector('#isx-b1ind b').textContent.split('/')[0]; return c.classList.contains('led-open') && !l.hidden && l.querySelectorAll('.lr.ind').length === 24 && got === n && got > 0 && got < 24 && [...l.querySelectorAll('.lr.ind.later')].every(x => !/\d/.test(x.querySelector('b').textContent)); }));
  await p.evaluate(() => document.getElementById('isx-b1ind').click());
  await p.click('#isx-sn-pickb'); await p.waitForTimeout(200);
  ok('guide: the picker lists the basics, first principles, the three acts and the six episodes (clarity build)', await p.evaluate(() => !document.getElementById('isx-s2tray-pick').hidden && document.querySelectorAll('#isx-sn-pick .pk-l').length === 12));   /* plain-language round: and the secret money printer */
  await p.evaluate(() => document.querySelectorAll('#isx-sn-pick .pk-l')[5].click()); await p.waitForTimeout(300);
  ok('guide: an episode opens on its entry screen with its steps in the bar (plain-language round: the oil shock, six steps and one call)', await p.evaluate(() => document.getElementById('isx-s2tray-pick').hidden && document.querySelectorAll('#isx-s2bar .rt-s.wide .rt-m:not(.rt-e)').length === 6 && document.querySelectorAll('#isx-sn-body .dc-ep .dc-epst').length === 6 && /Episode/.test(document.querySelector('#isx-sn-body .dc-ep .dc-k').textContent)));
  /* clarity build: the call on the oil price moved, with its chain, into the episode “The oil shock”; the episode's opening card starts it,
     and its first step is the step before the call */
  await p.click('#isx-sn-body [data-sg="start"]'); await p.waitForTimeout(350);
  ok('guide: the step before a decision says so on Next', await p.evaluate(() => /Next · your call/i.test(document.querySelector('#isx-s2bar .rt-nx').textContent)));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);   /* call screen round: past the problem and what you weigh, to the call itself */
  ok('guide: a decision at the first key moment: its own screen, two options, the bar’s Next held', await p.evaluate(() => { const b = document.getElementById('isx-sn-body'), nx = document.querySelector('#isx-s2bar .rt-nx'); return b.querySelectorAll('.dc-opt').length === 2 && /Do you push the price down\?/.test(b.querySelector('.dc-h').textContent) && nx.classList.contains('hold') && nx.getAttribute('aria-disabled') === 'true' && !/What happened ·|Other outcome|Other path/.test(b.querySelector('.dc-opts').textContent); }));
  await p.click('#isx-sn-body .dc-opt[data-dco="alt"]'); await p.click('#isx-sn-body .dc-go'); await p.waitForTimeout(300);
  const chain = [];
  for (let i = 0; i < 9; i++) { const c = await p.evaluate(() => ({ k: document.querySelector('#isx-sn-body .s2k').textContent, s: document.querySelector('#isx-sn-body .s2p').textContent.split(/[.!?]\s+(?=[A-Z“‘$])/).length, nx: document.querySelector('#isx-s2bar .rt-nx').textContent })); chain.push(c); if (/Where it leads/.test(c.k)) break; await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250); }
  ok('guide: the other path is a chain of reveals, two sentences at most each, and ends on a crisis card that leads back', chain.length === 6 && chain.slice(0, 5).every(c => /Other path/.test(c.k) && c.s <= 2 && /Next in the chain/i.test(c.nx)) && /Where it leads/.test(chain[5].k) && /Back to\s*What happened/i.test(chain[5].nx), chain);
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  ok('guide: back on what happened, the card says how the call compares', await p.evaluate(() => { const b = document.getElementById('isx-sn-body'); return /What happened/.test(b.querySelector('.s2k').textContent) && /^02\/06$/.test(b.querySelector('.sn-cnt').textContent.replace(/\s+/g, '')) && /You chose Let the market price the war/.test(b.querySelector('.dyou').textContent) && /Washington added barrels and managed the news\./.test(b.querySelector('.dyou').textContent); }));
  await p.click('#isx-s2fold'); await p.waitForTimeout(250);
  ok('card: folds to its title', await p.evaluate(() => document.getElementById('isx-snarr').classList.contains('folded') && getComputedStyle(document.querySelector('#isx-sn-body .s2p')).display === 'none'));
  ok('no page errors (guide)', p._errs.length === 0, p._errs); await p.context().close();

  /* ---------- 4. the Simulator: full view, parity ---------- */
  p = await page('#simulator', { 'isx-sim-mode': 'full' });
  const par = await p.evaluate(() => { const c = document.getElementById('isx-cock'), v = s => [...c.querySelectorAll(s)].filter(x => x.getClientRects().length && !x.classList.contains('gh')).length; return { actors: v('#isx-rmap .fn'), relations: c.querySelectorAll('#isx-rmap .fe:not(.gh)').length, levers: v('.lv'), plays: v('.pchip'), card: v('.s2card'), bar: v('.s2bar') }; });
  ok('full view: every node (29 actors, 8 gauge nodes), relation and episode is on the stage (clarity build: six episodes in the tray); no card; the bar holds the switch', par.actors === 37 && par.relations === 75 && par.plays === 6 && par.card === 0 && par.bar === 1, par);
  await p.evaluate(() => document.querySelector('[data-s4tab="levers"]').click()); await p.waitForTimeout(300);
  ok('full view: the Levers tab shows all 17 levers', await p.evaluate(() => [...document.querySelectorAll('#isx-s2tray-lev .lv')].filter(x => x.getClientRects().length).length === 17 && document.getElementById('isx-s2tray-play').hidden));
  await p.evaluate(() => document.querySelector('[data-s4tab="plays"]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('isx-b1ind').click()); await p.waitForTimeout(200);
  ok('full view: Indicators opens all 24', await p.evaluate(() => [...document.querySelectorAll('#isx-b1led .lr.ind:not(.later)')].filter(x => x.getClientRects().length).length) === 24);
  await p.evaluate(() => document.getElementById('isx-b1ind').click());
  await p.evaluate(() => document.querySelector('#isx-rmap .fn[data-n="TSY"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(300);
  ok('full view: an actor opens a floating dossier, and its indicator shows in it', await p.evaluate(() => { const d = document.querySelector('#isx-cock > .dossier'); return !!d && !d.hidden && /US Treasury/i.test(d.textContent) && /Bills, share of marketable debt: 23\.0%/.test((d.querySelector('.dtile') || {}).textContent || '') && /Setting/.test(d.querySelector('.dtile .dr').textContent); }));
  await p.evaluate(() => document.querySelector('#isx-cock .dossier .dx').click());
  await p.evaluate(() => document.querySelectorAll('#isx-cock .pchip')[0].click()); await p.waitForTimeout(300);
  ok('full view: an episode runs in the dossier', await p.evaluate(() => /Episode ·/.test(document.querySelector('#isx-cock > .dossier').textContent) && !!document.getElementById('isx-pn')));
  await p.evaluate(() => document.querySelector('.sn-asstory').click()); await p.waitForTimeout(400);
  ok('full view: “Follow this episode in the guide” opens the episode’s opening card', await p.evaluate(() => document.getElementById('isx-cock').classList.contains('st') && /Episode/.test(document.querySelector('#isx-sn-body .dc-ep .dc-k').textContent) && ISX.sim.lines[ISX.sim.line].ep === 'oil' && ISX.sim.beat === -1));   /* plain-language round: the entry screen */
  await p.evaluate(() => document.querySelector('.smode [data-sm="full"]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.fsw [data-fm="stack"]').click()); await p.waitForTimeout(500);
  ok('the capital stack still opens, with the bottom tabs and the sales list', await p.evaluate(() => !!document.getElementById('isx-tower') && !!document.querySelector('#isx-fin #isx-issue') && document.getElementById('isx-finmore').innerHTML === '' && document.getElementById('isx-tabs').getClientRects().length > 0));
  await p.evaluate(() => document.querySelector('.fsw [data-fm="plumb"]').click()); await p.waitForTimeout(500);
  ok('and back to the plumbing', await p.evaluate(() => !!document.querySelector('#isx-cock.s2') && document.querySelectorAll('#isx-finmore details.fd').length === 3));
  ok('no page errors (full view)', p._errs.length === 0, p._errs); await p.context().close();

  /* ---------- 5. sizes ---------- */
  for (const [w, h, tag] of [[1280, 760, 'laptop'], [900, 700, 'small'], [390, 844, 'phone']]) {
    p = await page('#simulator', { 'isx-sim-mode': 'story' }, { w, h, touch: w < 600, ss: { 'isx-sim-pos': '{"l":0,"b":7}' } });
    const r = await p.evaluate(() => { const c = document.getElementById('isx-snarr').getBoundingClientRect(), bar = document.getElementById('isx-s2bar').getBoundingClientRect(); return { over: Math.max(0, document.documentElement.scrollWidth - innerWidth), cardW: Math.round(c.width), barOver: Math.round(Math.max(0, bar.right - innerWidth)), cardOverBar: innerWidth > 760 ? Math.round(Math.max(0, c.bottom - bar.top)) : 0 }; });
    ok(tag + ' (' + w + '×' + h + '): no sideways scroll, the card clear of the bar', r.over === 0 && r.barOver === 0 && r.cardOverBar === 0 && r.cardW > 250, r);
    await p.context().close();
  }
  p = await page('#circuit/04', {}, { w: 390, h: 844, touch: true });
  await p.click('#isx-tp-firms'); await p.waitForTimeout(250);
  ok('phone: the Firms tray is a sheet inside the screen', await p.evaluate(() => { const r = document.getElementById('isx-tray-firms').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth; }));
  ok('no page errors (phone)', p._errs.length === 0, p._errs); await p.context().close();

  await b.close();
  console.log(fails ? fails + ' FAILED' : 'all passed');
  process.exit(fails ? 1 : 0);
})();
