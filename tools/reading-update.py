#!/usr/bin/env python3
"""Refresh assets/reading.json from Substack (run daily by .github/workflows/reading.yml).
Keeps the posts already listed, adds new ones and updates each title, date and Free/Paid mark."""
import json, pathlib, subprocess

API = 'https://eliasrutten.substack.com/api/v1/archive?sort=new&limit=12'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'reading.json'
# Never listed (Elias, 26 Dec 2026): the interview with Pyotr Kurzin.
SKIP = {'its-either-fascism-or-redistribution'}


def main():
    # plain curl: Substack answers it from GitHub's runners and refuses Python's own client (tried 26 Dec 2026);
    # it also refuses a runner now and then (29 Dec 2026: two runs of three), so a refusal is tried again before the job fails
    data = json.loads(subprocess.run(['curl', '-fsS', '-m', '60', '--retry', '5', '--retry-delay', '45', '--retry-all-errors', API], check=True, capture_output=True).stdout)
    posts = data['posts'] if isinstance(data, dict) else data
    if not posts:
        raise SystemExit('Substack returned no posts; the list is left as it is.')
    have = {p['s']: p for p in json.loads(OUT.read_text())['posts']}
    for p in posts:
        if p['slug'] in SKIP:
            continue
        have[p['slug']] = {'s': p['slug'], 't': p['title'].strip(), 'd': p['post_date'][:10],
                           'a': 'paid' if p['audience'] in ('only_paid', 'founding') else 'free'}
    rows = sorted(have.values(), key=lambda x: (x['d'], x['s']), reverse=True)
    OUT.write_text(json.dumps({'posts': rows}, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
