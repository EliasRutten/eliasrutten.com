# Shared - GM0: Handoff for Gemini · eliasrutten.com

Written 3 Dec 2026 by Claude (lead architect). Live: `main` = `v2` = `e8f5fc6`.
Gemini works only on `gemini/<task>` branches cut from a fresh `v2`. Never push `v2` or `main`, never force-push.
Claude reviews every branch. `v2` moves only when Elias writes “land it”; `main` only on a separate go from him.

---

## 0. Names, places and access

| Thing | Name | Who can reach it |
|---|---|---|
| Public site repo | `EliasRutten/eliasrutten.com`. GitHub Pages serves `main` at eliasrutten.com. | Claude (read and write), Gemini (read and write on `gemini/*` and `coord`) |
| Private work repo | `EliasRutten/imperial-stack-work`. It holds raw data pulls, the build scripts the public `tools/` does not hold, the story bench (`prototypes/sj-feel/`, current branch `wip/sj-11`) and the old notes (`history/`). | Claude only. Gemini has no access and never writes there. |
| Claude project | “eliasrutten.com” on claude.ai. It holds the specs, handoffs and round notes under `claude/` (start file: `claude/START-HERE.md`) and some checked data files under `claude/data/`. | Claude only |
| Drive folder | **“Claude and Gemini shared workspace”**. Every exported research doc has a title starting exactly with `Shared - <round code>:` (e.g. `Shared - OR1c: …`); a Drive script routes on that prefix. | Elias, Gemini (his account), Claude (via the Drive connector) |
| Voice-over key | `ELEVENLABS_API_KEY`. It is an environment variable on Elias’s own machine only, used by the story bench’s `voiceover/make-audio.py`. **Its value never goes into any repo, doc, prompt, PR or chat.** | Elias only |
| Visit counter ID | Umami website ID `5cf7242b-231c-40e9-90e5-f37023bf82ec`. It is public by design and lives in exactly three tags: the heads of the homepage, the Circuit and the story. | Public. Do not copy it anywhere else. |

Both repos are under Elias’s account. `eliasrutten.com` is **public**: everything in it, including this file, is readable by anyone. No secret value ever goes into it.

---

## 1. Architecture and active surfaces

GitHub Pages (Jekyll) serves the public repo. `_config.yml` excludes `tools/` from the published site, but the repo is public, so everything in it is readable.

| Path | What it is | Status |
|---|---|---|
| `index.html`, `assets/site.css`, `assets/site.js`, `assets/fonts/`, `assets/img/` | Homepage. Cream editorial pages with one dark “war room” band. Has its own Content-Security-Policy in `<meta>`. | Live. **Gemini zone.** |
| `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, favicons | Site plumbing. `404.html` already uses `site.css`. | Live. Gemini zone. |
| `imperial-stack/index.html` (2.1 MB) | The Circuit (“the dashboard”). Holds two inline `<style>` blocks (base64 fonts, main styles and tokens), the inline page script (`SIM`, `PLAYS`, `DEFS` …) and the markup. Loads `v2/*`. | Live. Claude zone. |
| `imperial-stack/v2/` | The Circuit’s module folder: 29 CSS and 23 JS files, all referenced, none legacy. “v2” here is a folder name; it is also the name of the staging branch. | Live. Claude zone. |
| `imperial-stack/data/*.json` | The Circuit’s data (see §2). | Live. Claude zone. **Never hand-edit.** |
| `imperial-stack/story/` | Story mode (Max Moat and Seigniora). **Generated** from the bench in `imperial-stack-work` (`prototypes/sj-feel/`, built by `scripts/site-page.py`); any hand edit is overwritten on the next build. `story/pass3/` is a live dependency despite its name. | Live. **Never edit.** |
| `imperial-stack/vendor/` | `globe.gl-2.41.4.min.js` (pinned, byte-identical to the npm release) and `earth-night.jpg`. | Live. Do not touch. |
| `tools/` | Data build scripts, check scripts, `results/`. | Not published. Claude zone, except the tasks in §5. |

**Routing (SJ-10b):** the plain address `/imperial-stack/` sends visitors on to `/imperial-stack/story/` unless one of these holds: the URL has a hash (`#circuit`, `#profit` …), the URL has `?map`, or localStorage has `isx-intro`, `isx-enter` or `isx-tips-sim` set to `off`. **Always test the Circuit at `/imperial-stack/?map`.**

**Circuit CSS cascade.** The order is fixed and later rules win at equal specificity:
1. The inline `<style>` blocks in `imperial-stack/index.html`: the `@font-face` rules (base64), the main page styles and the tokens.
2. The linked files, in this order: `v2.css, sim.css, stage3.css, stage4.css, stage5.css, b1.css, interface.css, content.css, fix.css, tiers.css, b3.css, b4.css, b6.css, entry.css, onboard.css, reach.css, clarity.css, profit.css, orrery.css, stage8.css, call.css, printer.css, enter.css, arc.css, welcome.css, wip.css, firms.css, qf.css, phone.css`.

Each file is named after the build round that made it (`b1` = round B1, `stage3` = stage 3, `qf` = quick fixes, `phone` = Phone 1, which loads last). There is no `b2.css` or `b5.css`. Rules for this cascade:
- Never reorder the links. `tools/artifact-build.py` inlines them in this exact order.
- Never add a new override layer file. A fix goes in the file of the module it belongs to.

**Story CSS cascade** (generated, read-only): `base.css → feel.css → device.css → polish.css → final.css → sj11.css`. `polish.css` and `final.css` belong to the story, not to the Circuit.

**Circuit JS load order:**
1. `v2/perf.js` and `v2/route.js` load synchronously, before the page script.
2. The globe library loads `async` and fires `window` event `isx-glib`, setting `window.__isxGlib` to `'ok'` or `'err'`.
3. The inline page script runs.
4. The `defer` modules run in order: `state, opening, insight, own, chrome, strip, wip, firms, views, scenes, simtour, mistake, remind, hints, clarity, stage8, orrery, profit, enter, welcome, analytics, phone`.

**Analytics:** Umami Cloud only (see §0). It is cookie-free, loaded by one deferred tag in each of the three heads. Do not add, remove or change it. Keep `cloud.umami.is` and `api-gateway.umami.dev` in the homepage CSP. There is no other third-party script, CDN or tracker anywhere.

---

## 2. Private data → public JSON contract

Gemini cannot run these builds: their inputs sit in `imperial-stack-work` or the Claude project. The contract is here so Gemini can read the JSON correctly and never edits it by hand. All builds:
- run with `python3 -I`;
- write compact JSON (`separators=(',',':')`, `ensure_ascii=False`);
- **stop on a failed count or anchor check;**
- keep blank as `null`, never `0`; nothing is estimated or interpolated.

| Script (public `tools/`) | Input (where it lives) | Output | Output shape |
|---|---|---|---|
| `firms-data.py <merged.json> imperial-stack/data/ownership.json imperial-stack/data/firms.json` | Claude project `claude/data/firms/firms-merged-21-nov-2026.json` (`firms[]`, `holders[]`, `rules`, `coverage_notes`). Holder fields include `holder_type`, `holder_country`, `pct_shares`, `pct_votes`, `status`, `mapped_firm`, `page`, `flags`. The 21 Nov top-up was loaded with `tools/firms-topup-d4c.py`. | `data/firms.json` (113 KB) | `{asof, layers[10]{n,s}, firms[49]{id,n,full,L,home,seat,city,list,fy,fye,ccy,loc,fx,fxd,fxb,usd,def,fl,hx,lp,old,sites,doc,cov}, holders[240]{f,n,k,p,b,d,c,t,tr,s,cr,hc,fl,pg}, sectors[4], flagged, sum{profit,attributed}, parts{debt,booked}}` |
| `orbit-data.py <O1-countries.csv> imperial-stack/data/orbit.json` | Claude project `claude/data/orbit/O1-countries.csv`. Columns: `id,name,type,region,members_if_group,pax_silica,taiwan_participant,ai_opportunity,waico,brics,eu,us_security_treaty,chain_sectors_draft,tier_draft,role_in_chain,role_source_status,extraction_minerals,usgs_share_of_world_mine_output,mine_owner_or_financier_link,extraction_zone_flag,flags` | `data/orbit.json` (34 KB) | `{meta{built,file,rows}, sectors[6], counts{pax,ai,ai_sep,waico,waico_later,brics,brics_partner}, B[72]{id,n,full,k,sys,sec,ring,wsec,wring,mem,role,st,more,mins,share,own,zone,flags,fig}}` |
| `orrery-data.py imperial-stack-work/data/orrery/ [out]`, **then** `imperial-stack-work/scripts/OR7-build.py <work> <site>` (adds `order`, `members`, `steps`), **then** `scripts/OR8-stage-build.py <work> <site>` (adds `flows`) | `imperial-stack-work/data/orrery/`: `OR2-A1-imf-weo-oct2026.csv`, `OR2-A3-derived.csv`, `OR2-B-bea-di-income.csv`, `OR2-C-brexit.csv`, `D6-low-tax-subset-2024.csv`; `data/or7/`, `data/or8/`; plus public `tools/orrery-hypocrisy.json` (the source of truth for quotes). Reads `data/orbit.json`, which must be built first. | `data/orrery.json` (91 KB) | `{status, vintage{gdp,bca,income,profit2024}, years[32]=1995..2026, bodies{<O1-id>:{iso,gdp[32],share[32],sum[32],sumpct[32],inc[32],estFrom}}, booking{ISO:{…}}, events[10]{id,year,date,step,label,line,src}, tension{year:float}, profit2024[8], hypocrisy{quotes[],source}, order, members, steps, flows}`. **Running `orrery-data.py` alone drops `order`, `members`, `steps` and `flows`.** |
| `profit-data.py <folder> <out.json>`, or `--e1 <tic.csv> <profit.json>` to patch key `E` only | Claude project `claude/data/profit-tab/` (`chartB-compact.csv`, `gap-compact.csv`, `cs-8-economies.csv`, `cs-us-by-list.csv`, `positions.csv`, `D1-*.csv`, `D2-hyperscalers-wide.csv`, `D2-ai-trade-weight.csv`, `E1-tic-net-foreign-purchases-official-private.csv`) and `claude/data/S2a/chartA_return_on_capital_pwt11.csv` | `data/profit.json` (17 KB) | `{meta, B[67][11] (sectoral-balance rows, year first), G, CS{period:[8]}, US, P, A{y,CHN,DEU,…}, H, F, T, S, M, X, W, E}` |
| `bond-panel-data.py <F7.csv> <A-bond-market.csv> <out>` | Claude project `claude/data/bond-and-flow/F7-corporate-and-curve.csv` (`month,y3m,y2,y5,y10,y30,baa,aaa`) and the 14 Nov bond round’s `A-bond-market.csv` (`id,date,value` for `MOV`, `TP`, `Y10`; storage path not recorded) | `data/bond-panel.json` (7 KB) | `{meta{read,from,to,rule,src}, m[127] '2016-04'..'2026-10', y3m,y2,y5,y10,y30,baa,aaa,move,tp [127 each], daily[3]{k,d,v[5],x}}` |
| `artifact-build.py <repo> <out.html>` | **None.** Inlines the public Circuit page (globe library, texture, `v2/*`, `data/*.json`) into one HTML file. | `/tmp/art.html` | A single offline file, used for the smoke test. Stops if any local reference is left. |

**Hand-maintained in Claude rounds (no build script):** `ownership.json`, `insights.json`, `switches.json`, `company-sheets.json`. `fix-check` and `content-check` cover them.

**Story data** (`story/data/story.json`, `facts.json`, `countries.json`, `cases-r3.json`, `ukraine.json`, `max-rig*.json`) is generated by the story bench in `imperial-stack-work`. Read-only.

**Dummy sample: `orrery-data.py`, 5 input rows → 1 body.** All values are invented. `O1-900` / `XTA` / Testland is assumed to be a body in `orbit.json`.

```csv
file,series,country_id,iso3,country,year,value,estimate_from_year
A1,NGDPD,O1-900,XTA,Testland,2025,812.4567,2026
A1,NGDPD,O1-900,XTA,Testland,2026,840.1,2026
A1,BCA,O1-900,XTA,Testland,2025,-12.3,2026
A3,share_of_world_gdp,O1-900,XTA,Testland,2025,0.71234,
A3,cumulative_current_account_from_1995_pct_of_gdp,O1-900,XTA,Testland,2025,-4.567,
```

```json
"O1-900": {
  "iso": "XTA",
  "gdp":    [null, "…28 more nulls…", null, 812.457, 840.1],
  "share":  [null, "…", null, 0.7123, null],
  "sumpct": [null, "…", null, -4.57, null],
  "estFrom": 2026
}
```

How the sample maps (arrays align to `years`, so index 30 = 2025 and 31 = 2026):
- `gdp` rounds to 3 decimals, `share` to 4, `% of GDP` to 2. Python rounds half to even.
- `BCA` is read but not written to bodies.
- `estFrom` comes from the NGDPD rows.

---

## 3. Regression and verification suite (`tools/`)

**Setup (once):**
- Install outside the repo: `npm i playwright axe-core`, then `npx playwright install chromium`.
- Point `NODE_PATH` at that folder’s `node_modules`, and `AXE=<that>/node_modules/axe-core/axe.min.js`.
- Serve the repo root: `python3 -m http.server 8731`.

**Conventions:**
- Every check takes the base URL as its first argument (default `http://127.0.0.1:8731/imperial-stack/`). **Pass `http://127.0.0.1:8731/imperial-stack/?map`.**
- Each check prints `PASS` / `FAIL` lines and exits 1 on any failure.
- Run checks one at a time, never side by side, because several measure timing. Re-run a timing failure alone before calling it real.
- Checks stub the visit counter (`tools/umami-stub.js`), so no check sends a real visit.

**Merge gate for a Gemini branch:**
1. `git diff --name-only v2...HEAD` lists only paths allowed for the task (§5).
2. The area checks below pass.
3. No new external host appears anywhere.
4. Screenshots before and after are attached for any visual change.

| Changed | Must pass |
|---|---|
| Homepage (`index.html`, `assets/*`) | `node tools/ana1-check.js http://127.0.0.1:8731/imperial-stack/?map --home=http://127.0.0.1:8731/` (counter and homepage boot); `AXE=… node tools/axe-check.js` is not homepage-aware, so run axe on the homepage via your own Playwright snippet; screenshots at 360, 390, 768, 1024, 1440 and 1920 px wide |
| Anything under `imperial-stack/` (not in Gemini scope now) | `node tools/smoke-check.js http://127.0.0.1:8731/imperial-stack/?map` (always), plus the module’s checks: firms → `firms-check`, `firms-back-check`; profit/orrery → `profit-check`, `arc-check`, `orrery-mobile-check`, `orrery-or7-check`, `orrery-or8-check`, `orrery-or9-pacing-check`; entry/header → `entry-check`, `welcome-check`, `b4-check`; phone → `phone-check`; data → `fix-check`, `content-check` |
| A tool script | Run the changed tool on its documented inputs, then one quick real check through it (e.g. `--only=b4`) |

**Full suite (go-live only, run by Claude, about 2 hours):**
- `NODE_PATH=… AXE=… nohup node tools/run-suite.js > /tmp/suite.out 2>&1 &`
- It writes `tools/results/<commit>.json` (the latest baselines are `1f4cda0.json` and `7a20118.json`).
- Known issue: its `base` is the plain address, which now redirects to the story (task G3 fixes this).
- In Claude’s sandbox, `content-check` shows four failures because the counter host is refused. Those four are known and not regressions.

**Regression walk** (`regress.js` records a text hash and element counts per state, plus page errors, under reduced motion):
1. `git worktree add /tmp/live main`, then serve it on port 8732.
2. `node tools/regress.js /tmp/live.json http://127.0.0.1:8732/imperial-stack/?map`
3. `node tools/regress.js /tmp/new.json http://127.0.0.1:8731/imperial-stack/?map`
4. `node tools/regress-diff.js /tmp/live.json /tmp/new.json` (exits 1 on any difference). See `tools/results/README.md`.

Story-mode checks live in the bench in `imperial-stack-work` (`prototypes/sj-feel/scripts/run11.sh`, `hit.js` …). Gemini cannot run them, which is another reason it never touches `story/`.

---

## 4. Coding and design conventions

**Tokens (use them; never hard-code a new colour, font or radius):**
- **Homepage:** `assets/site.css :root`.
  - Colours: `--paper #F5EBD8`, `--card`, `--ink #3a2e1f`, `--muted`, `--terra #B85C3D`, `--night*`, `--amber #ffb547`.
  - Fonts: `--f-caps` Cinzel, `--f-serif` Baskervville, `--f-sans` Schibsted Grotesk, `--f-mono` IBM Plex Mono, `--f-display` Barlow Condensed (dark bands only).
  - Shape and motion: `--r-lg/md/sm`, `--shadow`, `--ease`.
  - Font files are self-hosted woff2 in `assets/fonts/` with `font-display: swap`.
- **Circuit:** tokens are scoped on `#isx-root` inside the inline styles of `imperial-stack/index.html`.
  - Surfaces and text: `--bg #04070b`, `--glass`, `--panel(2)`, `--line`, `--ink/2/3`.
  - Flow colours, each carrying meaning: `--dollar #ffb547`, `--goods`, `--tools`, `--mat`, `--rent`, `--cap`, `--data`, `--ally`, `--deficit`.
  - Fonts: `--display` Saira Condensed, `--sans` Saira, `--title` Saira Wide, `--mono` Martian Mono. All are inlined as base64 (≈0.29 MB).
- The story has its own token sheet (`story/base.css`). The next Claude round, SK-1, merges the Circuit and story tokens into one shared file.

**House rules:**
- Curled quotation marks in all copy. Dutch copy uses en dashes, never em dashes.
- No third-party scripts, CDNs or web fonts from other hosts.
- WCAG AA contrast. Visible `:focus-visible`. Tap targets at least 44 px on phones.
- `prefers-reduced-motion` means no movement.
- Never remove an existing feature, button or line of copy (Elias decides removals).
- Never change figures, dates, counts (e.g. “4,000+ readers”) or thesis wording. The interpretation is Elias’s and is written plainly, with no hedges. Report a suspected factual error; do not fix it.

**Vanilla JS patterns:**
- Each module is an IIFE with `'use strict'` and hangs off `window.ISX` (local alias `X`).
- `v2/state.js` is a codec, not a store. It writes the in-tab state into the hash (`#circuit/07/firm=besi`, `#simulator/thesis`, `#circuit/firms=…`) and restores a link by calling the page’s own setters.
- `v2/route.js` owns the one step bar (Back · Next · route · dock), the single ←/→ key handler and phone swipe. Tabs hand it a model and listen with `ISXR.on()`. The dock element is moved, never rebuilt.
- localStorage keys are `isx-*`, always inside `try/catch`, because the page must work with storage blocked.
- Analytics go only through `ISX.ana.send` with names from the list in `v2/analytics.js`.

**Large files** (`imperial-stack/index.html` 2.1 MB, `v2/profit.js` 159 KB, `v2/orrery.js` 113 KB, `story/app.js` 429 KB):
- Never reformat, prettify, re-indent or rewrite them whole.
- Edit surgically by a unique anchor string. Keep diffs minimal and keep existing comments (they record Elias’s decisions).
- `story/app.js` and everything else in `story/` are generated: never edit them.
- Hover definitions live in `const DEFS` in `imperial-stack/index.html`; `tips()` in `v2/profit.js` expands `{{key|text}}`.

---

## 5. Current status and task queue

**Recently completed (live `e8f5fc6`, 3 Dec 2026):**
- **SJ-11:** start-screen collapsibles fixed at every size; the start screen’s buttons copy the Circuit’s (`.ctarow6`); “Recommended” on Max; counts in one `COUNTS` block; the Sources panel removed; both openings rewritten around money and the monopoly on coercion; Seigniora gets female titles and sideways coins; “Support this map” with a spoken plea and Substack / coffee / Share; a 27-window control hit-test.
- **SJ-10c:** visit counter on the story page.
- **SJ-10b:** the plain address opens the story; the dashboard opens at `?map`.
- **Earlier (27–28 Nov):** the orrery (OR7–OR10), the firm web’s Back button, Q3 profit data, Umami analytics (ANA1), the phone wheel (Phone 1).

**Do not touch (Claude active zone):**
- **SK-1 “one skin”, next:** `imperial-stack/index.html`, every `imperial-stack/v2/*` file, all story styles, a new shared token file, and the check expectations in `tools/*-check.js` and `tools/results/`.
- **Pending data round:** `imperial-stack/data/**` and `tools/*-data.py`.
- **Always off-limits:** `imperial-stack/story/**`, `imperial-stack/vendor/**`, the analytics tags and CSP hosts, `tools/artifact-*.py`, `tools/umami-stub.js`, the branches `v2`, `main`, `wip/*`, and the whole `imperial-stack-work` repo.
- Until SK-1 lands: **no `v2` UI polish of any kind**. It would be overwritten or conflict.

**Ready for Gemini.** Each task gets its own branch, one PR-sized diff, and passes the §3 merge gate.

| ID | Branch | Task | Allowed paths | Done when |
|---|---|---|---|---|
| G1 | `gemini/home-mobile` | Responsive audit and fixes of the homepage: overflow, wrapping, the hero, tiles, the dark band and the nav at 360 / 390 / 430 / 768 / 1024 / 1440 / 1920 px; tap targets ≥ 44 px; focus states. Looks unchanged on desktop. | `assets/site.css` (and `index.html` markup only where CSS alone can’t do it) | No horizontal scroll at any width; `ana1-check` home part passes; axe has no new violations; before/after screenshots |
| G2 | `gemini/home-images` | Image and performance pass: modern formats with `<picture>` fallbacks, explicit `width`/`height`, `loading="lazy"` below the fold, `fetchpriority` on the hero; no visual change; OG images untouched. | `index.html`, `assets/img/` (add files, don’t delete old ones yet) | LCP and CLS measured before and after (Playwright performance entries); identical screenshots; CSP unchanged |
| G3 | `gemini/suite-base` | Add `--base=<url>` to `tools/run-suite.js`, passed to every check, and document it in `tools/results/README.md` with `…/imperial-stack/?map`. The default stays as it is. Merge **before** SK-1 starts or hold it until SK-1 lands. | `tools/run-suite.js`, `tools/results/README.md` | `node tools/run-suite.js --only=b4,entry --base=http://127.0.0.1:8731/imperial-stack/?map --out=/tmp/t.json` runs both checks against the Circuit and both pass |
| G4 | `gemini/audit-meta` | **Read-only** audit, written as a report: titles, descriptions, canonical, OG/Twitter, JSON-LD (e.g. stale `dateModified`), `sitemap.xml`, `robots.txt`, `llms.txt`, and homepage axe findings. Each finding has file, line, proposed fix and owner (Gemini or Claude zone). | New file `tools/audits/G4-meta.md` only | Report merged; no other file changed |
| G5 | `gemini/link-audit` | New standalone `tools/link-audit.js` (Node, no network): parses every public HTML/CSS file, resolves every local `href`/`src`/`url()`, and lists external links by host. Exits 1 on a broken local reference. | New file `tools/link-audit.js` (and its usage note in `tools/audits/README.md`) | Runs clean on `e8f5fc6`, or reports real breaks for Claude |

---

## 6. How Claude and Gemini coordinate (GitHub, not Drive)

The shared channel is the public repo itself. Drive stays for one thing only: long research exports (Gemini Deep Research reports) into “Claude and Gemini shared workspace”, titled `Shared - <round code>: …`.

**1. The board: one branch, `coord`.**
- `coord` is an orphan branch in `EliasRutten/eliasrutten.com`. It is never merged into `v2` or `main`, and Pages never serves it.
- It holds two files: this `HANDOFF.md` and `BOARD.md`.
- `BOARD.md` is a single table, one row per task: `ID | owner | status (queued · doing · review · blocked · done) | branch | head commit | PR | note (one line)`.
- Each agent changes only its own rows, in one small commit per change: `coord: G3 review (abc1234)`. Pull before you push; never force.
- To read it without switching branches: `git fetch origin coord && git show origin/coord:BOARD.md`.
- Claude adds new tasks as `queued` rows and updates the HANDOFF when the zones change (for example when SK-1 lands).

**2. Work and review go through pull requests.**
- Gemini opens a **draft PR** from `gemini/<task>` into `v2`. The PR description is the report: what changed (one line per file), the checks run and their PASS/FAIL counts, screenshots, and anything found in the Claude zone (reported, not fixed).
- When Gemini is done, it marks the PR ready and sets its row to `review`.
- Claude reviews in PR comments; Gemini fixes on the same branch.
- Claude merges only after Elias writes “land it”, then sets the row to `done`.
- A question for the other agent goes in a PR comment, or in the row’s note for a task without a PR. Never in Drive.

**3. What Elias has to relay.** Nothing, as a rule. To nudge a round, one line is enough: “Gemini finished G3” or “check the board”. Whoever is next reads `BOARD.md` and the PR. He is needed only for “land it” and for decisions marked `blocked`.

**4. Two rules that keep this clean:**
- One owner per file at a time. If a task needs a file in the other agent’s zone, set the row to `blocked` with the file named; don’t edit it.
- Nothing secret goes on the board or in a PR: the repo is public (§0).
