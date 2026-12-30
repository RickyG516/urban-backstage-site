"""Retrofit existing Get Urban mockups to the no-photo rule (2026-12-30).

Zero-image pages: an animated scene band right after the hero, plus a 3-card animated strip.
One-image pages without a gallery: the 3-card strip only.
Colors are read from the page's own :root palette; captions come from the page's own fact
tiles or panels (fallback: address, hours and phone lines already on the page).

    python3 tools/getUrban/retrofit_no_photo.py --dry      # list what would change
    python3 tools/getUrban/retrofit_no_photo.py            # apply
Idempotent: pages that already contain nps- markup are skipped.
"""
import colorsys, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import no_photo_scenes as nps

VOID = {'br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'wbr', 'area', 'col', 'embed', 'param', 'track'}


def element_end(t, start):
    """Index just after the element that opens at t[start]."""
    m = re.match(r'<([a-zA-Z0-9]+)', t[start:])
    name = m.group(1).lower()
    depth = 0
    for tm in re.finditer(r'<(/?)([a-zA-Z0-9]+)[^>]*?(/?)>', t[start:]):
        tag = tm.group(2).lower()
        if tag != name or tag in VOID:
            continue
        if tm.group(1):
            depth -= 1
            if depth == 0:
                return start + tm.end()
        elif not tm.group(3):
            depth += 1
    return -1


def hexes(t):
    root = re.search(r':root\s*\{([^}]*)\}', t)
    src = root.group(1) if root else t[:6000]
    out = []
    for h in re.findall(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b', src):
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        out.append('#' + h.lower())
    return out


def lum(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    return .2126 * r + .7152 * g + .0722 * b


def palette(t):
    cs = [c for c in dict.fromkeys(hexes(t)) if c != '#e36b1e']
    if not cs:
        return '#2f6f9f', '#1c232b'
    dark = min(cs, key=lum)
    if lum(dark) > .25:
        dark = '#1c232b'

    def sat(h):
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
        hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
        return ss * (1 - abs(ll - .5) * 1.6)
    acc = [c for c in cs if c != dark and .08 < lum(c) < .85]
    accent = max(acc, key=sat) if acc else '#2f6f9f'
    if lum(accent) < .07:
        accent = '#5a8fd0'
    return accent, dark


def strip_tags(s):
    return html.unescape(re.sub(r'<[^>]+>', ' ', s)).strip()


def captions(t):
    caps = []
    for b, rest in re.findall(r'<(?:div|li|article)[^>]*class="[^"]*(?:fact|tile|panel|card|svc|service)[^"]*"[^>]*>\s*<(?:b|strong|h3|h4)[^>]*>(.*?)</(?:b|strong|h3|h4)>\s*(?:<(?:span|p)[^>]*>(.*?)</(?:span|p)>)?', t, re.S):
        a, r = strip_tags(b), strip_tags(rest or '')
        if not a or len(a) > 60:
            continue
        if r and len(r) < 90:
            cap = f'{a} {r[0].lower() + r[1:]}' if re.match(r'^[\d.,★\s]+$', a) else f'{a}: {r}'
        else:
            cap = a
        cap = re.sub(r'\s+', ' ', cap).replace(' - ', ', ').replace(' — ', ', ').replace('—', ', ')
        if cap not in caps:
            caps.append(cap)
        if len(caps) == 3:
            return caps
    addr = re.search(r'\d{2,6} [A-Z0-9][^<,]{2,40}, [A-Z][A-Za-z .]+, [A-Z]{2}', strip_tags(t))
    ph = re.search(r'\(\d{3}\) \d{3}-\d{4}', t)
    extra = []
    if addr:
        extra.append(f'Find us at {addr.group(0)}')
    extra.append('Open hours listed below')
    if ph:
        extra.append(f'Call {ph.group(0)}')
    for e in extra:
        if len(caps) < 3:
            caps.append(e)
    return caps[:3]


def img_count(t):
    imgs = set(re.findall(r'<img[^>]+src="(?!data:)([^"]+)"', t))
    bg = set(re.findall(r'url\((?:\'|")?(img/[^\'")]+)', t))
    return len(imgs | bg)


def wrap_vars(accent, dark):
    return f'--a:{accent};--b:{dark};--on:#ffffff;--bg:#ffffff;--ink:#1a1a1a'


def retrofit(t, kind):
    n = img_count(t)
    has_gal = bool(re.search(r'class="[^"]*\b(gal|gallery)\b', t))
    if 'nps-' in t or n >= 2 or (n == 1 and has_gal):
        return None, 'skip'
    accent, dark = palette(t)
    vars_ = wrap_vars(accent, dark)
    out = t
    did = []
    if n == 0:
        hm = re.search(r'<(header|section|div)\b[^>]*class="[^"]*\bhero[^"]*"', out) or re.search(r'<header\b[^>]*id="top"', out)
        if hm:
            end = element_end(out, hm.start())
            if end > 0:
                band = f'\n<section class="nps-band" style="{vars_}">{nps.hero(kind)}</section>'
                out = out[:end] + band + out[end:]
                did.append('band')
    caps = [html.escape(c) for c in captions(t)]
    strip = (f'\n<section class="nps-sec" style="{vars_};padding:56px 0"><div style="max-width:1120px;margin:0 auto;padding:0 20px">'
             f'{nps.strip(kind, caps)}</div></section>\n')
    rm = None
    for pat in (r'What customers say', r'id="reviews"', r'class="[^"]*(said|reviews|quotes)', r'id="(hours|visit)"', r'<footer'):
        mm = re.search(pat, out)
        if mm:
            sec = out.rfind('<section', 0, mm.start() + 1) if pat != r'<footer' else mm.start()
            rm = sec if sec >= 0 else mm.start()
            break
    if rm is None:
        return None, 'no anchor'
    out = out[:rm] + strip + out[rm:]
    did.append('strip')
    css = nps.css().replace('<style>', '<style>.nps-band .nps-hero{min-height:340px}@media(max-width:820px){.nps-band .nps-hero{min-height:240px}}\n', 1)
    out = out.replace('</head>', css + '</head>', 1)
    return out, '+'.join(did)


if __name__ == '__main__':
    dry = '--dry' in sys.argv
    lg = json.load(open('tools/getUrban/ledger.json'))
    res = {}
    for v in lg.values():
        s = v.get('slug')
        p = f'demo/{s}/index.html'
        if not s or not os.path.exists(p):
            continue
        t = open(p).read()
        new, what = retrofit(t, nps.kind_for(v.get('vertical', '')))
        if new:
            res[s] = what
            if not dry:
                open(p, 'w').write(new)
        elif what != 'skip':
            res[s] = what
    print(json.dumps(res, indent=0))
    from collections import Counter
    print(Counter(res.values()), file=sys.stderr)
