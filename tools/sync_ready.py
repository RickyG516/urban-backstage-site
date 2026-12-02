#!/usr/bin/env python3
"""Make demo/status.json "ready" mean what the library legend says: ready to send.

enrich_level.py decides sendable (GOLD, SILVER, BRONZE, PRIMED) vs BASE (bare,
not sendable). new_page.py used to set ready=true on every build, so the library
header counted BASE pages as "ready to send" (277 flagged against 157 sendable on
2026-12-02). This script sets ready from the page's real level.

Pages in .client-sites, .non-prospects and .website-build-prospects are left
alone: they are not scored by enrich_level.py either.

  python tools/sync_ready.py            # dry run, lists every flip
  python tools/sync_ready.py --write    # apply (status.json formatting kept)
"""
import os, sys, glob, json
ROOT = os.environ.get("UBS_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from enrich_level import classify

def main():
    excl = set()
    for f in ('.client-sites', '.non-prospects', '.website-build-prospects'):
        p = os.path.join(ROOT, 'demo', f)
        if os.path.exists(p):
            for l in open(p, encoding='utf-8'):
                l = l.split('#')[0].strip()
                if l: excl.add(l)
    sp = os.path.join(ROOT, 'demo', 'status.json')
    status = json.load(open(sp, encoding='utf-8'))
    flips = []
    for d in sorted(glob.glob(os.path.join(ROOT, 'demo', '*', 'index.html'))):
        slug = os.path.basename(os.path.dirname(d))
        if slug in excl or slug not in status: continue
        lvl = classify(open(d, encoding='utf-8').read())[0]
        want = lvl != "BASE"
        if bool(status[slug].get('ready')) != want:
            flips.append((slug, lvl, status[slug].get('ready'), want))
            status[slug]['ready'] = want
    for slug, lvl, was, now in flips:
        print(f"  {slug}: {lvl}  ready {was} -> {now}")
    print(f"{len(flips)} flip(s)")
    if "--write" in sys.argv and flips:
        with open(sp, 'w', encoding='utf-8', newline='') as fh:
            fh.write(json.dumps(status, indent=1, ensure_ascii=False) + "\n")
        print("status.json written")
    return 0

if __name__ == "__main__":
    sys.exit(main())
