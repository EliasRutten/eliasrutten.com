#!/usr/bin/env python3
"""SK-1 (3 Dec 2026): the skin's lettering for the Circuit, inlined as woff2 in imperial-stack/index.html (as the page carries its other faces).
Max Moat's label face, Chakra Petch 500 and 600, and his figures' face, Departure Mono, replace Martian Mono (the label face since 18 Nov,
which Elias found generic on 27 Nov). The files are the story's own (imperial-stack/story/pass3/fonts/), so both pages draw the same letters.
Chakra Petch: SIL Open Font License (Cadson Demak). Departure Mono: SIL Open Font License (Helena Zhang).
Usage: python3 -I tools/skin-fonts.py imperial-stack/index.html   (run once; it stops if the Martian Mono face is not found)"""
import base64, re, sys
page = sys.argv[1]
F = 'imperial-stack/story/pass3/fonts/'
b64 = lambda f: base64.b64encode(open(F + f, 'rb').read()).decode()
faces = '\n'.join([
    f"@font-face {{ font-family: 'Chakra Petch'; font-weight: 500; font-style: normal; font-display: swap; src: url(data:font/woff2;base64,{b64('chakra-petch-latin-500-normal.woff2')}) format('woff2'); }}",
    f"@font-face {{ font-family: 'Chakra Petch'; font-weight: 600; font-style: normal; font-display: swap; src: url(data:font/woff2;base64,{b64('chakra-petch-latin-600-normal.woff2')}) format('woff2'); }}",
    f"@font-face {{ font-family: 'Departure Mono'; font-weight: 400; font-style: normal; font-display: swap; src: url(data:font/woff2;base64,{b64('departure-mono.woff2')}) format('woff2'); }}"])
s = open(page, encoding='utf-8').read()
before = len(s.encode())
s, n = re.subn(r"@font-face \{ font-family: 'Martian Mono';[^}]*\}", lambda m: faces, s, count=1)
assert n == 1, 'the Martian Mono face was not found'
open(page, 'w', encoding='utf-8').write(s)
print(f'ok: {page} {before} -> {len(s.encode())} bytes')
