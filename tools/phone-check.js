/* Phone round 1 checks (28 Nov 2026): the Circuit fits one screen on a phone.
   For each of 375 x 667, 390 x 844 and 430 x 932 (portrait) and 667 x 375 and 844 x 390 (landscape), at steps 00, 01, 05, 10 and the ring:
     - no page scroll (the document is no taller or wider than the window)
     - the card's title and three lines of its text are on screen, clear of the step bar (portrait: the peek sheet; landscape: the column)
     - the globe is at least 260 px across (portrait at the smallest, 375 x 667; and at every other portrait size)
     - no two labels overlap each other, the wheel, the icon column or the card
     - every tap target in the shell is at least 44 x 44 px
   Also: the wheel (ten stations, a closing ring, aria “Step 04 · Chips”), the tab picker (six items, Escape closes it),
   the top bar of every tab (nothing overlaps, nothing past the edge) at 375 x 667 and 390 x 844.
   Usage: node tools/phone-check.js [baseUrl] [--only=<n,n>]   — needs `python3 -m http.server 8731` at the repo root.
   Exits 1 on a failed check. */
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const base = args.find(a => /^https?:/.test(a)) || 'http://127.0.0.1:8731/imperial-stack/';
const only = (args.find(a => /^--only=/.test(a)) || '').replace('--only=', '').split(',').filter(Boolean).map(Number);
const want = n => !only.length || only.includes(n);
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  → ' + JSON.stringify(extra).slice(0, 360) : '')); };

const PORTRAIT = [[375, 667], [390, 844], [430, 932]];
const LAND = [[667, 375], [844, 390]];
const STEPS = [['00', '#circuit'], ['01', '#circuit/01'], ['05', '#circuit/05'], ['10', '#circuit/10']];

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = async (hash, w, h) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await c.addInitScript(() => { try { ['isx-first', 'isx-insights', 'isx-tour', 'isx-simtour', 'isx-tips-sim', 'isx-tips-globe', 'isx-enter', 'isx-hints-off'].forEach(k => localStorage.setItem(k, 'off')); } catch (e) { /* ignore */ } });
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200)));
    await p.goto(base + hash, { waitUntil: 'load' });
    await p.waitForFunction(() => window.ISX && ISX.booted, null, { timeout: 60000 });
    await p.waitForTimeout(2600);
    return p;
  };
  const js = (p, f, a) => p.evaluate(f, a);

  /* what is on screen, measured in the page */
  const measure = p => js(p, () => {
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.05;
    const W = innerWidth, H = innerHeight, root = document.getElementById('isx-root');
    const o = { W, H, mode: ISX.phone.mode, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, ring: root.classList.contains('ring-on') };
    /* the card */
    const cmd = document.getElementById('isx-cmd'), tn = document.getElementById('isx-tournarr'), h3 = tn.querySelector('h3'), pp = document.getElementById('isx-t-p'), tabs = document.getElementById('isx-tabs');
    const tr = R(tabs), cr = R(cmd);
    o.card = { title: vis(h3) ? R(h3) : null, text: vis(pp) ? R(pp) : null, lines: vis(pp) ? Math.round(pp.getBoundingClientRect().height / parseFloat(getComputedStyle(pp).lineHeight)) : 0, tabsTop: tr.t, cmd: cr, h3text: h3.textContent.trim().slice(0, 40) };
    /* the globe: the disc's width on screen from the camera's altitude */
    const g = ISX.globe, host = document.getElementById('isx-globe'), gh = host.getBoundingClientRect();
    let disc = null;
    try { const pov = g.pointOfView(), fov = (g.camera() && g.camera().fov) || 50, th = Math.asin(1 / (1 + pov.altitude)); disc = gh.height * Math.tan(th) / Math.tan(fov * Math.PI / 360); } catch (e) { /* ignore */ }
    o.globe = { disc: disc, box: R(host) };
    /* labels */
    const labs = [...document.querySelectorAll('#isx-globe .glab, .glab')].filter(vis).map(e => ({ t: e.textContent.trim().slice(0, 30), r: R(e) })).filter(x => x.r.w > 0);
    const blockers = ['#isx-ph-wheel', '#isx-trays', '#isx-cmd', '.hud-top'].map(s => document.querySelector(s)).filter(vis).map(R);
    const ov = (a, c) => a.l < c.r - 1 && a.r > c.l + 1 && a.t < c.b - 1 && a.b > c.t + 1;
    o.labels = labs.length; o.labOver = [];
    for (let i = 0; i < labs.length; i++) {
      for (let j = i + 1; j < labs.length; j++) if (ov(labs[i].r, labs[j].r)) o.labOver.push(labs[i].t + ' × ' + labs[j].t);
      if (blockers.some(bl => ov(labs[i].r, bl))) o.labOver.push(labs[i].t + ' × shell');
      if (labs[i].r.l < -1 || labs[i].r.r > W + 1) o.labOver.push(labs[i].t + ' × edge');
    }
    /* tap targets in the shell */
    const sel = '.hud-top button, .ph-wheel button, #isx-trays button, #isx-cmd button, #isx-cmd a[href]:not(.dfl), #isx-tabs button, #isx-ringl button';
    o.small = [...document.querySelectorAll(sel)].filter(e => vis(e) && !e.closest('[inert]') && !e.closest('.tray2:not(.on)')).map(e => ({ e, r: R(e) }))
      .filter(x => x.r.w > 0 && x.r.t < H && x.r.b > 0 && x.r.l < W && x.r.r > 0)
      .filter(x => { const c = document.elementFromPoint(Math.min(W - 1, Math.max(0, x.r.l + x.r.w / 2)), Math.min(H - 1, Math.max(0, x.r.t + x.r.h / 2))); return c && (x.e === c || x.e.contains(c)); })
      .filter(x => x.r.w < 43.5 || x.r.h < 43.5).map(x => (x.e.id || x.e.className || x.e.tagName).toString().slice(0, 24) + ' ' + Math.round(x.r.w) + '×' + Math.round(x.r.h));
    return o;
  });

  /* ================= 1. the Circuit on one screen ================= */
  if (want(1)) {
    for (const [w, h] of PORTRAIT.concat(LAND)) {
      for (const [st, hash] of STEPS) {
        const p = await page(hash, w, h);
        const m = await measure(p);
        const tag = w + '×' + h + ' step ' + st + ': ';
        ok(tag + 'shell on (' + m.mode + ')', m.mode === (h > w ? 'p' : 'l'), m.mode);
        ok(tag + 'no page scroll', m.sh <= m.H + 1 && m.sw <= m.W + 1, [m.sw, m.sh, m.W, m.H]);
        const c = m.card;
        const portrait = h > w;
        ok(tag + 'card title on screen' + (st === '00' ? '' : ' (' + c.h3text + ')'), !!c.title && c.title.t >= 0 && c.title.b <= m.H + 1 && c.title.r <= m.W + 1, c.title);
        ok(tag + 'three lines of the text on screen, clear of the step bar', !!c.text && c.lines >= 3 && c.text.b <= c.tabsTop + 1 && c.text.b <= m.H, { lines: c.lines, text: c.text, tabsTop: c.tabsTop });
        if (portrait) ok(tag + 'globe at least 260 px across', m.globe.disc != null && m.globe.disc >= 259, m.globe.disc);
        else ok(tag + 'globe beside the card, at least 240 px across', m.globe.disc != null && m.globe.disc >= 239, m.globe.disc);
        ok(tag + 'labels do not overlap (' + m.labels + ' shown)', m.labOver.length === 0, m.labOver);
        ok(tag + 'tap targets at least 44 px', m.small.length === 0, m.small);
        ok(tag + 'no script error', p._errs.length === 0, p._errs);
        await p.context().close();
      }
      /* the ring */
      const p = await page('#circuit/10', w, h);
      await js(p, () => { const b = document.querySelector('#isx-ph-wheel button[data-i="ring"]'); b.click(); });
      await p.waitForTimeout(2200);
      const m = await measure(p), tag = w + '×' + h + ' ring: ';
      ok(tag + 'ring on', m.ring === true);
      ok(tag + 'no page scroll', m.sh <= m.H + 1 && m.sw <= m.W + 1, [m.sw, m.sh, m.W, m.H]);
      ok(tag + 'card title on screen', !!m.card.title && m.card.title.b <= m.H + 1, m.card.title);
      ok(tag + 'tap targets at least 44 px', m.small.length === 0, m.small);
      ok(tag + 'labels do not overlap', m.labOver.length === 0, m.labOver);
      await p.context().close();
    }
  }

  /* ================= 2. the wheel ================= */
  if (want(2)) {
    const p = await page('#circuit/04', 390, 844);
    const w = await js(p, () => {
      const wh = document.getElementById('isx-ph-wheel'), bs = [...wh.querySelectorAll('button')];
      const r = wh.getBoundingClientRect();
      return { n: bs.length, labels: bs.map(b => b.getAttribute('aria-label')), size: [Math.round(r.width), Math.round(r.height)], left: Math.round(r.left), top: Math.round(r.top), cur: wh.querySelectorAll('.pw-dot.cur').length };
    });
    ok('wheel: ten stations and the closing ring', w.n === 11, w.n);
    ok('wheel: aria “Step 04 · Chips”', w.labels.includes('Step 04 · Chips'), w.labels);
    ok('wheel: a 104 px disc top left', w.size[0] === 104 && w.size[1] === 104 && w.left < 16, w);
    ok('wheel: one station current', w.cur === 1, w.cur);
    await js(p, () => document.querySelector('#isx-ph-wheel button[aria-label="Step 07 · Capex"], #isx-ph-wheel button[data-i="7"]').click());
    await p.waitForTimeout(1500);
    ok('wheel: a tap goes to the step', (await js(p, () => ISX.step)) === 7, await js(p, () => ISX.step));
    await js(p, () => document.querySelector('#isx-ph-wheel button[data-i="ring"]').click());
    await p.waitForTimeout(1500);
    ok('wheel: the centre goes to the closing ring', await js(p, () => document.getElementById('isx-root').classList.contains('ring-on')));
    await p.context().close();
  }

  /* ================= 3. the tab picker and the top bar of every tab ================= */
  if (want(3)) {
    for (const [w, h] of [[375, 667], [390, 844]]) {
      const p = await page('#circuit/01', w, h);
      const names = ['map', 'fin', 'profit', 'story', 'arm'];
      for (let i = 0; i < names.length; i++) {
        if (i) {
          await js(p, () => document.getElementById('isx-ph-pickb').click()); await p.waitForTimeout(350);
          if (i === 1) {
            const pk = await js(p, () => [...document.querySelectorAll('#isx-ph-pick .pp-i')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.height); }));
            ok(w + '×' + h + ' picker: six items, each at least 44 px', pk.length === 6 && pk.every(x => x >= 44), pk);
            await p.keyboard.press('Escape'); await p.waitForTimeout(300);
            ok(w + '×' + h + ' picker: Escape closes it', !(await js(p, () => document.getElementById('isx-ph-pick').classList.contains('on'))));
            await js(p, () => document.getElementById('isx-ph-pickb').click()); await p.waitForTimeout(350);
          }
          await js(p, n => document.querySelectorAll('#isx-ph-pick .pp-i')[n].click(), i); await p.waitForTimeout(1800);
        }
        const bar = await js(p, () => {
          const W = innerWidth, root = document.getElementById('isx-root'), hud = root.querySelector('.hud-top');
          const kids = ['.er-home', 'h1', '#isx-ph-pickb', '.kl', '#isx-help'].map(s => hud.querySelector(s)).filter(e => e && e.getClientRects().length);
          const rs = kids.map(e => { const r = e.getBoundingClientRect(); return { n: (e.id || e.className || e.tagName).toString().slice(0, 14), l: r.left, r: r.right, t: r.top, b: r.bottom }; });
          const bad = []; rs.forEach((a, i) => { if (a.l < -1 || a.r > W + 1) bad.push(a.n + ' edge'); rs.slice(i + 1).forEach(c => { if (a.l < c.r - 1 && a.r > c.l + 1 && a.t < c.b - 1 && a.b > c.t + 1) bad.push(a.n + ' × ' + c.n); }); });
          const pk = document.getElementById('isx-ph-pickb'), pr = pk.getBoundingClientRect(), hr = hud.getBoundingClientRect();
          return { bad, view: ISX.view, pick: pk.textContent.trim(), barH: Math.round(hr.height), sw: document.documentElement.scrollWidth, W, pickH: Math.round(pr.height) };
        });
        const tag = w + '×' + h + ' ' + bar.view + ' (' + bar.pick + '): ';
        ok(tag + 'top bar: nothing overlaps, nothing past the edge', bar.bad.length === 0, bar.bad);
        ok(tag + 'no sideways scroll', bar.sw <= bar.W + 1, [bar.sw, bar.W]);
        ok(tag + 'picker button at least 40 px high', bar.pickH >= 40, bar.pickH);
      }
      await p.context().close();
    }
  }

  /* ================= 4. the open sheet, the trays and the full picture ================= */
  if (want(4)) {
    for (const [w, h] of PORTRAIT) {
      const p = await page('#circuit/01', w, h), tag = w + '×' + h + ' ';
      await js(p, () => ISX.phone.open(true)); await p.waitForTimeout(700);
      let m = await measure(p);
      const sh = await js(p, () => { const c = document.getElementById('isx-cmd').getBoundingClientRect(), t = document.getElementById('isx-tournarr'); return { top: Math.round(c.top), h: Math.round(c.height), inner: t.scrollHeight > t.clientHeight, vh: innerHeight, mis: !!document.getElementById('isx-ph-full') }; });
      ok(tag + 'open sheet: no page scroll, tall (≥ 80% of the screen); long text scrolls inside it', m.sh <= m.H + 1 && sh.h >= .8 * sh.vh, sh);
      ok(tag + 'open sheet: tap targets at least 44 px', m.small.length === 0, m.small);
      await js(p, () => ISX.phone.open(false)); await p.waitForTimeout(500);
      await js(p, () => document.getElementById('isx-tp-layers').click()); await p.waitForTimeout(600);
      m = await measure(p);
      ok(tag + 'Layers tray open: tap targets at least 44 px', m.small.length === 0, m.small);
      const tr = await js(p, () => { const t = document.querySelector('#isx-tray-layers'), r = t.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, fig: !!t.querySelector('.ph-figs') }; });
      ok(tag + 'Layers tray: under the bar, above the step bar, with “Figures”', tr.top >= 48 && tr.bottom <= tr.vh - 60 && tr.fig, tr);
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      await js(p, () => ISX.phone.open(true)); await p.waitForTimeout(600);
      await js(p, () => document.getElementById('isx-ph-full').click()); await p.waitForTimeout(900);
      const fp = await js(p, () => ({ fp: document.getElementById('isx-root').classList.contains('ph-fp'), sh: document.documentElement.scrollHeight, vh: innerHeight, back: !!document.getElementById('isx-ph-fpback') }));
      ok(tag + 'Read the full picture: the page of its own, with a way back', fp.fp && fp.sh > fp.vh && fp.back, fp);
      await js(p, () => document.getElementById('isx-ph-fpback').click()); await p.waitForTimeout(900);
      const back = await js(p, () => ({ fp: document.getElementById('isx-root').classList.contains('ph-fp'), sh: document.documentElement.scrollHeight, vh: innerHeight }));
      ok(tag + 'Back to the map: one screen again', !back.fp && back.sh <= back.vh + 1, back);
      await p.context().close();
    }
  }

  await b.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\nall passed');
  process.exit(fails ? 1 : 0);
})();
