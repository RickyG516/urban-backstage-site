#!/usr/bin/env python3
"""Register one finished, hand-built spec mockup in all three library surfaces.

    python3 tools/register_mockup.py /path/to/spec.json

spec.json fields (all strings unless noted):
  slug           demo folder name, e.g. ia-damirs-handyman-waterloo (must already exist with index.html)
  name           business name as shown on the page
  trade_label    library index label, e.g. "Roofing", "Concrete / Masonry", "Remodeling / Design-Build"
  trade          EXACT HubSpot trade_type option (see sales-ops/mockup-reveal/queue/README.md)
  city, state    state is a 2-letter code
  phone          "(319) 555-0100"
  company_id     HubSpot COMPANY id
  contact_id     HubSpot CONTACT id (never the company id)
  first_name     owner first name or null
  last_name      owner last name or null
  channel        "phone" or "facebook_dm"
  fb             Facebook URL or ""
  note           long pipe-separated build note for demo/status.json
  notes_preview  one or two sentences for the cockpit card
  ai_hook        one or two sentences, the opener for the call

Writes: demo/index.html (row inserted alphabetically), demo/status.json (entry appended),
sales-ops/mockup-reveal/queue/latest.json (prospect appended, _session_cap kept equal to the count).
Refuses to run twice for the same slug. Run from anywhere.
"""
import html, json, os, re, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
sp = json.load(open(sys.argv[1]))
slug = sp['slug']
assert os.path.isfile(R + f'demo/{slug}/index.html'), 'page folder missing'
assert sp['contact_id'] != sp['company_id'], 'contact_id is the company id'
assert re.fullmatch(r'[A-Z]{2}', sp['state']), 'state must be a 2-letter code'


def esc(t):
    return html.escape(t, quote=True)


# 1. library index row, alphabetical by data-search
p = R + 'demo/index.html'
lines = open(p).read().split('\n')
assert not any(f'/demo/{slug}/' in l for l in lines), 'index row already exists'
rows = [i for i, l in enumerate(lines) if l.startswith('<tr data-search')]
key = (sp['name'] + ' ' + sp['trade_label'] + ' ' + sp['city'] + ' ' + sp['state']).lower()
row = (f'<tr data-search="{esc(key)}" data-state="{sp["state"]}" data-trade="{esc(sp["trade_label"])}">'
       f'<td class="biz"><a href="/demo/{slug}/" target="_blank" rel="noopener">{esc(sp["name"])}</a></td>'
       f'<td>{esc(sp["trade_label"])}</td><td>{esc(sp["city"])}, {sp["state"]}</td>'
       f'<td><a class="hs-link" href="https://app.hubspot.com/contacts/245833525/record/0-2/{sp["company_id"]}" target="_blank" rel="noopener">HubSpot &#8599;</a></td>'
       f'<td><a class="mock-link" href="/demo/{slug}/" target="_blank" rel="noopener">View mockup &#8599;</a></td></tr>')


def rkey(l):
    return html.unescape(re.search(r'data-search="([^"]*)"', l).group(1)).lower()


pos = rows[-1] + 1
for i in rows:
    if rkey(lines[i]) > key:
        pos = i
        break
lines.insert(pos, row)
open(p, 'w').write('\n'.join(lines))

# 2. demo/status.json, appended as text so the file's existing formatting is untouched
p = R + 'demo/status.json'
t = open(p).read()
assert f'"{slug}"' not in t, 'status entry already exists'
ent = {"channel": sp.get('channel', 'phone'), "fb": sp.get('fb', ''), "note": sp['note'],
       "photos": "real", "ready": True, "stage": "none"}
body = json.dumps(ent, indent=1, ensure_ascii=False).replace('\n', '\n ')
t = t.rstrip()
assert t.endswith('}\n}') or t.endswith('}}'), 'unexpected status.json tail'
t = t[:-1].rstrip() + ',\n "' + slug + '": ' + body + '\n}\n'
json.loads(t)
open(p, 'w').write(t)

# 3. mockup-reveal queue
p = R + 'sales-ops/mockup-reveal/queue/latest.json'
t = open(p).read()
assert f'/demo/{slug}/' not in t, 'queue entry already exists'
q = {"contact_id": sp['contact_id'], "company_id": sp['company_id'], "business_name": sp['name'],
     "first_name": sp.get('first_name'), "last_name": sp.get('last_name'), "trade": sp['trade'],
     "phone": sp['phone'], "city": sp['city'], "state": sp['state'],
     "hubspot_url": f"https://app.hubspot.com/contacts/245833525/record/0-1/{sp['contact_id']}",
     "last_touched": None, "last_outcome": None, "notes_preview": sp['notes_preview'],
     "pipeline_stage": "Prospect Identified",
     "mockup_url": f"https://urbanbackstage.com/demo/{slug}/", "ai_hook": sp['ai_hook']}
blk = json.dumps(q, indent=2, ensure_ascii=False).replace('\n', '\n    ')
marker = '\n    }\n  ],\n  "_comment"'
assert t.count(marker) == 1, 'unexpected queue layout'
t = t.replace(marker, '\n    },\n    ' + blk + '\n  ],\n  "_comment"')
n = len(json.loads(t)['prospects'])
t = re.sub(r'"_session_cap": \d+', f'"_session_cap": {n}', t, count=1)
json.loads(t)
open(p, 'w').write(t)
print('registered', slug, '| queue now', n)
