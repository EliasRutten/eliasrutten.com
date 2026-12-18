"""Build the single-file artifact from the site page.
Usage: python3 tools/artifact-build.py <repo_root> <out_html> [tab the file opens on, e.g. profit]
Reads imperial-stack/index.html and inlines everything it loads from the site: the globe.gl library, the earth texture
and the fallback picture (as data URIs), and the v2 files (stylesheet, scripts and data). Drops the preload link and the
site's favicons. Stops with an error if any local file is still referenced, so site and artifact stay one source."""
import base64, json, os, re, sys
root, out = sys.argv[1], sys.argv[2]
site = os.path.join(root, 'imperial-stack')
s = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
read = lambda *p: open(os.path.join(site, *p), encoding='utf-8').read()
lib = read('vendor', 'globe.gl-2.41.4.min.js')
tex = open(os.path.join(site, 'vendor', 'earth-night.jpg'), 'rb').read()
assert '</script' not in lib.lower(), 'library contains </script'

def rep(old, new):
    global s
    n = s.count(old); assert n == 1, f'expected 1 match, found {n}: {old[:80]!r}'
    s = s.replace(old, new)

# 1. the library: an inline script in place of the async tag; then the same load event the site listens for.
#    window.ISX_ART marks the artifact build: the reminder hides its .ics file there (an artifact blocks downloads)
tag = re.search(r'<script async src="/imperial-stack/vendor/globe\.gl-2\.41\.4\.min\.js"[^>]*></script>', s)
assert tag, 'globe script tag not found'
s = s.replace(tag.group(0), '<script>' + lib + '\n</script>\n<script>window.__isxGlib="ok";window.ISX_ART=true;window.dispatchEvent(new Event("isx-glib"));</script>')
# 2. the texture as a data URI
# (EN-5d: since CINE-1 the page chooses between this picture and a 4K one; a single file carries the light one, whatever the machine)
TEXL = re.findall(r'const TEX = [^;\n]*earth-night[^;\n]*;', s); assert len(TEXL) == 1, 'globe texture line not found'
rep(TEXL[0], 'const TEX = "data:image/jpeg;base64,' + base64.b64encode(tex).decode() + '";')
# 3. the preload hint points at a file the artifact does not have
s = re.sub(r'<link rel="preload" href="/imperial-stack/vendor/[^"]*" as="script">\n', '', s)
# 4. the no-WebGL fallback picture as a data URI
img = open(os.path.join(root, 'assets', 'img', 'globe-1000.webp'), 'rb').read()
rep('src="/assets/img/globe-1000.webp"', 'src="data:image/webp;base64,' + base64.b64encode(img).decode() + '"')
# 5. the site's favicons and touch icon: the artifact has its own icon
s = re.sub(r'<link rel="(?:icon|apple-touch-icon)" href="/[^"]+"[^>]*>\n', '', s)
# 6. v2: the stylesheet, the scripts and the data files, inline and in the same order
# (RD-3 build) a stylesheet may carry an id (the look's own sheet, which the toggle switches off); its fonts become data URIs
def css_inline(path):
    txt = read(*path.split('/')); base = os.path.dirname(path)
    def font(m):
        u = m.group(1).strip('"\'')
        p = u[len('/imperial-stack/'):] if u.startswith('/imperial-stack/') else base + '/' + u
        return 'url(data:font/woff2;base64,' + base64.b64encode(open(os.path.join(site, *p.split('/')), 'rb').read()).decode() + ')'
    return re.sub(r'url\(([^)]+\.woff2)\)', font, txt)
for lid, m in re.findall(r'<link rel="stylesheet"(?: id="([^"]+)")? href="/imperial-stack/(v2/[^"]+\.css)">', s):
    rep(f'<link rel="stylesheet"{(" id=%s" % chr(34) + lid + chr(34)) if lid else ""} href="/imperial-stack/{m}">', '<style' + (f' id="{lid}"' if lid else '') + '>\n' + css_inline(m) + '</style>')
# (RD-3 build) Editorial loads only when chosen: in the artifact its sheet and script ride along in one bundle the toggle reads
BUN = {'editorial.css': css_inline('v2/look/editorial.css'), 'editorial.js': read('v2', 'look', 'editorial.js')}
rep('<script defer src="/imperial-stack/v2/look/look.js"></script>', '<script>window.RD3BUNDLE = ' + json.dumps(BUN, ensure_ascii=False).replace('</', '<\\/') + ';</script>\n<script defer src="/imperial-stack/v2/look/look.js"></script>')
data = ''
for f in sorted(os.listdir(os.path.join(site, 'data'))):
    if f.endswith('.json'):
        txt = json.dumps(json.loads(read('data', f)), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
        data += f'<script type="application/json" id="isx-data-{f[:-5]}">{txt}</script>\n'
first = True
for m in re.findall(r'<script(?: defer)? src="/imperial-stack/(v2/[^"]+\.js)"></script>', s):
    js = read(*m.split('/')); assert '</script' not in js.lower(), m + ' contains </script'
    tagtxt = re.search(r'<script(?: defer)? src="/imperial-stack/' + re.escape(m) + r'"></script>', s).group(0)
    pre = data if (first and 'defer' in tagtxt) else ''
    if pre: first = False
    rep(tagtxt, pre + '<script>\n' + js + '</script>')
assert not first, 'data files were not placed'

# (EN-1 build) the narrators' portraits (named in v2/lines.js, fetched when a box first opens) as data URIs: the artifact has no files beside it
def portrait(m):
    f = m.group(1); mime = {'webp': 'image/webp', 'jpg': 'image/jpeg', 'png': 'image/png'}[f.rsplit('.', 1)[1]]
    return 'data:' + mime + ';base64,' + base64.b64encode(open(os.path.join(site, *f.split('/')), 'rb').read()).decode()
s, n_port = re.subn(r'/imperial-stack/((?:v2/narr|story/img)/[\w.-]+\.(?:webp|jpg|png))', portrait, s)
assert n_port >= 2, 'narrator portraits not found'

# (EN-4 phase 4 build, 14 Dec) every picture the v2 files name by a path beside themselves (the archive, the era grounds, the film's grain, the
# portraits, the eras' fonts): a file on its own has no folder beside it, and without this the order's film opened with empty frames
V2MIME = {'webp': 'image/webp', 'png': 'image/png', 'jpg': 'image/jpeg', 'woff2': 'font/woff2'}
def v2file(m):
    q, f = m.group(1), m.group(2); fp = os.path.join(site, 'v2', *f.split('/'))
    if not os.path.isfile(fp): return m.group(0)
    return q + 'data:' + V2MIME[f.rsplit('.', 1)[1]] + ';base64,' + base64.b64encode(open(fp, 'rb').read()).decode() + q
s, n_v2 = re.subn(r'(["\'])((?:arch|look|narr|rd\d)/[\w./-]+\.(?:webp|png|jpg|woff2))\1', v2file, s)
print('v2 pictures and fonts inlined:', n_v2)
left_v2 = sorted(set(re.findall(r'(?:["\']|url\()((?:arch|look|narr)/[\w./-]+\.(?:webp|png|jpg|woff2))', s)))
assert not left_v2, 'v2 file still named by path: %s' % left_v2
# optional third argument: the tab the file opens on when its address names none (a preview of one tab, e.g. profit for the order)
if len(sys.argv) > 3:
    i = s.find('<head>'); assert i > 0
    s = s[:i + 6] + '<script>if(!location.hash)try{history.replaceState(null,"","#%s")}catch(e){location.hash="#%s"}</script>' % (sys.argv[3], sys.argv[3]) + s[i + 6:]

# 7. links to the site: the artifact is not on the site, so the header's link home (it would be a dead link there) goes,
#    and the About box links to the site by its full address
# (RD-3 build) the story lives on the site: its links open it there; the plain address's redirect to the story (SJ-10b) does not apply here
s = s.replace('href="/imperial-stack/story/"', 'href="https://eliasrutten.com/imperial-stack/story/" target="_blank" rel="noopener"')
s, n = re.subn(r'<script>/\* SJ-10b.*?</script>\n?', '', s, count=1, flags=re.S); assert n == 1, 'SJ-10b redirect not found'
rep('<a class="er-home" href="/">← Elias Rutten</a><span class="er-ps"> · Pax Silica · </span>', '<span class="er-ps">Pax Silica · </span>')
rep('<a class="b b2" href="/">More work by Elias Rutten</a>', '<a class="b b2" href="https://eliasrutten.com/" target="_blank" rel="noopener">More work by Elias Rutten</a>')

# 8. artifact only: a way to see the first visit again. An open artifact has already stored "toured", so the welcome
#    would never show; this small button clears the first-visit keys and reloads. The site does not get it.
ART_BTN = ('<style>#isx-art-replay{position:fixed;left:10px;bottom:10px;z-index:40;font:600 11px/1 system-ui,sans-serif;'
           'color:#cfe3f2;background:rgba(11,19,28,.92);border:1px solid rgba(160,200,230,.35);border-radius:999px;padding:8px 12px;'
           'cursor:pointer}#isx-art-replay:hover,#isx-art-replay:focus-visible{background:#16293a;outline:2px solid #7fc4f0}'
           '.wl-stage:not(.wl-in) #isx-art-replay{display:none}</style>'
           '<button id="isx-art-replay" type="button" aria-label="Show the first visit again: clear the saved tour and reload">\u21BB Show the first visit again</button>'
           '<script>document.getElementById("isx-art-replay").addEventListener("click",function(){'
           'try{["isx-intro","isx-tour","isx-enter-profit","isx-enter-profit-done","isx-nl-map"].forEach(function(k){localStorage.removeItem(k)})}catch(e){}'
           'try{location.reload()}catch(e){location.href=location.href}});</script>\n')
i = s.rfind('</html>'); assert i > 0, 'page end not found'
s = s[:i] + ART_BTN + s[i:]

# checks: no remaining code or attribute reference to a file outside the page (comments and absolute URLs aside)
left = sorted(set(re.findall(r'(?:src|href)="(/[^"]+)"', s)))
print('local references left:', left)
assert not left, 'local file still referenced'
assert not re.search(r'(?:TEX|src)\s*=\s*"/imperial-stack/vendor/', s), 'vendor path still referenced in code'
open(out, 'w', encoding='utf-8').write(s)
print('wrote', out, len(s.encode('utf-8')), 'bytes')
