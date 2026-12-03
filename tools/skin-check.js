/* SK-1 (3 Dec 2026) · one skin, by test. No browser; about a second.
   Usage: node tools/skin-check.js [--write]   (from the site repository's root)
   1. The story's copy of the skin (imperial-stack/story/skin.css) and the Circuit's (imperial-stack/v2/skin.css) are the same file.
   2. Fonts: no sheet of either page names a typeface outside the skin; every family is a token (var(--…)). @font-face rules are exempt.
   3. Colours and radii: a ratchet. Each sheet's count of raw colour literals (#hex, rgb(), hsl()) and raw border radii (a length,
      not 0, not 50%, not a var()) may not rise above the count frozen in tools/skin-baseline.json, and a sheet not in the baseline
      may have none. So no new value can be set outside the tokens; old ones are moved to tokens round by round and the count falls.
      --write freezes today's counts (only after a round has lowered them; say so in the round's notes).
   Scope: the stylesheets of the Circuit (imperial-stack/v2/*.css and the <style> blocks of imperial-stack/index.html) and of the
   story (imperial-stack/story/*.css). Colours the pages' scripts draw with (the globe, the flows, the maps) are outside it. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), IS = path.join(ROOT, 'imperial-stack'), BASE = path.join(__dirname, 'skin-baseline.json');
let fails = 0; const ok = (n, c, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x).slice(0, 1200))); };
const sheets = {};
for (const f of fs.readdirSync(path.join(IS, 'v2')).filter(f => f.endsWith('.css') && f !== 'skin.css')) sheets['v2/' + f] = fs.readFileSync(path.join(IS, 'v2', f), 'utf8');
sheets['index.html'] = [...fs.readFileSync(path.join(IS, 'index.html'), 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
for (const f of fs.readdirSync(path.join(IS, 'story')).filter(f => f.endsWith('.css') && f !== 'skin.css')) sheets['story/' + f] = fs.readFileSync(path.join(IS, 'story', f), 'utf8');
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face\s*\{[^}]*\}/g, '');
const decls = (s, re) => [...strip(s).matchAll(re)].map(m => m[1].trim());
const count = s => {
  const t = strip(s);
  const colours = (t.match(/#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z_-])|\b(?:rgba?|hsla?)\(/g) || []).length;
  const radii = decls(s, /border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:\s*([^;}]+)/g).filter(v => v.replace(/var\([^)]*\)/g, '').replace(/!important/, '').split(/[\s/]+/).some(x => /^-?[\d.]+(px|em|rem)$/.test(x) && parseFloat(x) !== 0)).length;
  const noVar = v => { let o; do { o = v; v = v.replace(/var\((?:[^()]|\([^()]*\))*\)/g, ''); } while (v !== o); return v; };
  const fams = [...decls(s, /(?<![\w-])font-family\s*:\s*([^;}]+)/g), ...decls(s, /(?<![\w-])font\s*:\s*([^;}]+)/g)]
    .filter(v => /["']|\b(?:sans-serif|serif|monospace|system-ui|ui-monospace|cursive|fantasy)\b/.test(noVar(v)));
  return { colours, radii, fonts: fams.length, fontEx: fams.slice(0, 4) };
};
// 1
const a = path.join(IS, 'story', 'skin.css'), b = path.join(IS, 'v2', 'skin.css');
ok('1 · the story and the Circuit load the same skin (story/skin.css = v2/skin.css)', fs.existsSync(a) && fs.existsSync(b) && fs.readFileSync(a, 'utf8') === fs.readFileSync(b, 'utf8'));
const html = fs.readFileSync(path.join(IS, 'index.html'), 'utf8'), sto = fs.readFileSync(path.join(IS, 'story', 'index.html'), 'utf8');
ok('1 · the Circuit loads v2/skin.css before its own sheets', html.indexOf('/imperial-stack/v2/skin.css') > 0 && html.indexOf('/imperial-stack/v2/skin.css') < html.indexOf('/imperial-stack/v2/v2.css'));
ok('1 · the story loads skin.css first', /<link rel="stylesheet" href="skin.css">\s*<link rel="stylesheet" href="base.css">/.test(sto));
// 2 and 3
const now = Object.fromEntries(Object.entries(sheets).map(([k, s]) => [k, count(s)]));
const badF = Object.entries(now).filter(([, c]) => c.fonts).map(([k, c]) => k + ': ' + c.fontEx.join(' | '));
ok('2 · no sheet names a typeface outside the skin (every font family is a token)', !badF.length, badF);
if (process.argv.includes('--write')) { fs.writeFileSync(BASE, JSON.stringify(Object.fromEntries(Object.entries(now).map(([k, c]) => [k, { colours: c.colours, radii: c.radii }])), null, 1) + '\n'); console.log('baseline written'); }
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
const up = Object.entries(now).filter(([k, c]) => c.colours > ((base[k] || {}).colours || 0) || c.radii > ((base[k] || {}).radii || 0)).map(([k, c]) => `${k}: colours ${c.colours} (frozen ${(base[k] || {}).colours || 0}), radii ${c.radii} (frozen ${(base[k] || {}).radii || 0})`);
ok('3 · no sheet sets more raw colours or radii than frozen (new values come from the tokens)', !up.length, up);
const tot = k => Object.values(now).reduce((x, c) => x + c[k], 0), totB = k => Object.values(base).reduce((x, c) => x + (c[k] || 0), 0);
console.log(`     raw colours ${tot('colours')} (frozen ${totB('colours')}), raw radii ${tot('radii')} (frozen ${totB('radii')}) in ${Object.keys(now).length} sheets`);
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
