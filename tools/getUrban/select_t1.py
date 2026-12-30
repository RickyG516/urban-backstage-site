#!/usr/bin/env python3
"""Pick today's Get Urban first-touch batch.

Pool: demo/status.json entries whose note starts with GET URBAN PROSPECT, page exists,
`ready` not false, no `gu_t1` stamp yet (any channel), not marked declined/closed.
Ranked by Google review count (parsed from the note), then rating.

  python3 tools/getUrban/select_t1.py --dm 7 --email 3 --json
  python3 tools/getUrban/select_t1.py --stats

Each row carries the facts the opener needs: name, town, rating, reviews, a customer
praise line taken from the mockup's "What customers say" block, the FB url or email.
Output never contains the mockup link on purpose: links go out only after a yes.
"""
import argparse, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
st = json.load(open(os.path.join(ROOT, 'demo/status.json')))
TOWN = {m.group(1): html.unescape(m.group(2)) for m in re.finditer(r'href="/demo/([^/]+)/"[^>]*>[^<]*</a></td><td>[^<]*</td><td>([^<]*)</td>', open(os.path.join(ROOT, 'demo/index.html'), encoding='utf-8').read())}


def facts(slug, v):
    note = v.get('note', '')
    m = re.search(r'\(([\d.]+), ([\d,]+) reviews\)', note)
    rating, reviews = (float(m.group(1)), int(m.group(2).replace(',', ''))) if m else (0.0, 0)
    em = re.search(r'email ([^\s|]+@[^\s|]+)', note)
    fb = v.get('fb', '') or ''
    if not fb.startswith('http'):
        f2 = re.search(r'(https?://(www\.)?facebook\.com/[^\s|]+)', note)
        fb = f2.group(1) if f2 else ''
    p = os.path.join(ROOT, 'demo', slug, 'index.html')
    name = town = ''
    quotes = []
    if os.path.exists(p):
        h = open(p, encoding='utf-8').read()
        t = re.search(r'<title>(.*?)</title>', h, re.S)
        if t:
            parts = html.unescape(t.group(1)).split('|')
            name = parts[0].strip()
            town = TOWN.get(slug) or (parts[1].strip() if len(parts) > 1 else '')
        quotes = [html.unescape(re.sub('<[^>]+>', '', q)).strip() for q in re.findall(r'<blockquote>(.*?)</blockquote>', h, re.S)]
    vert = note.split('|')[1].strip() if note.count('|') >= 1 else ''
    return dict(slug=slug, name=name, town=town, vertical=vert, rating=rating, reviews=reviews,
                fb=fb, email=em.group(1) if em else '', quotes=quotes[:3],
                page=os.path.exists(p))


def pool():
    out = []
    for slug, v in st.items():
        note = v.get('note', '')
        if 'GET URBAN PROSPECT' not in note:
            continue
        if v.get('ready') is False or v.get('gu_t1') or v.get('status') in ('declined', 'closed', 'client'):
            continue
        if re.search(r'\b(DECLINED|DO NOT CONTACT|DNC)\b', note):
            continue
        f = facts(slug, v)
        if not f['page'] or not f['name']:
            continue
        out.append(f)
    out.sort(key=lambda r: (r['reviews'], r['rating']), reverse=True)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dm', type=int, default=7)
    ap.add_argument('--email', type=int, default=3)
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--stats', action='store_true')
    a = ap.parse_args()
    P = pool()
    dm = [r for r in P if r['fb']]
    em = [r for r in P if r['email'] and not r['fb']]
    ph = [r for r in P if not r['fb'] and not r['email']]
    if a.stats:
        touched = sum(1 for v in st.values() if v.get('gu_t1'))
        print(json.dumps({'untouched': len(P), 'dm_ready': len(dm), 'email_ready': len(em),
                          'phone_only': len(ph), 'touched': touched}, indent=1))
        return
    # phone-only rows to research today: the strongest ones, enough to refill tomorrow
    batch = {'dm': dm[:a.dm], 'email': em[:a.email], 'research': ph[:max(a.dm, 10)]}
    if a.json:
        print(json.dumps(batch, indent=1, ensure_ascii=False))
    else:
        for k, rows in batch.items():
            print('==', k, len(rows))
            for r in rows:
                print('  %-48s %-22s %s/%s %s' % (r['slug'][:48], r['town'][:22], r['rating'], r['reviews'], r['fb'] or r['email']))


if __name__ == '__main__':
    main()
