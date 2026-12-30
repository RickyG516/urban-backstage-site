"""Animated stand-ins for Get Urban mockups whose Google listing has no usable photos.

Rule (2026-12-30, from Ricky): when a business has no usable photos, never ship a bare
text page. Use an animated scene where the photos would go: one large scene in the hero
and a strip of three smaller scene cards where the gallery would be.

Every scene is inline SVG + CSS (no images, no libraries, no external requests). Colors
come from the page's own CSS variables, so the scene matches the brand palette:
  --a  accent (brand color from the sign or logo)   --b  dark background
  --on text on dark                                  --soft light panel color
Motion stops for prefers-reduced-motion, and the scenes are hidden in print.

Usage (python, from the repo root):
    import sys; sys.path.insert(0, 'tools/getUrban'); import no_photo_scenes as nps
    nps.kinds()                       -> list of scene sets
    nps.css()                         -> one <style> block, include once per page
    nps.hero('auto')                  -> large hero scene (div.nps-hero)
    nps.strip('auto', ['cap1','cap2','cap3'])   -> section-ready grid of 3 scene cards
Pick the set by vertical with nps.kind_for('<vertical text>'). Unknown verticals get
'shop' (a storefront with a blinking OPEN sign). Add a new set by adding three scene
functions to SETS; keep each scene under ~40 lines of SVG.
"""
import math
import re

# ---------- helpers ----------

def _gear(cx, cy, r, teeth, depth=None, hole=None):
    depth = depth or r * 0.18
    hole = hole if hole is not None else r * 0.32
    pts = []
    n = teeth * 4
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = r if (i % 4) in (1, 2) else r - depth
        pts.append(f"{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}")
    return (f'<path d="M{" L".join(pts)} Z M{cx + hole},{cy} a{hole},{hole} 0 1,0 {-2 * hole},0 '
            f'a{hole},{hole} 0 1,0 {2 * hole},0" fill-rule="evenodd"/>')


def _svg(body, vb="0 0 400 300", cls=""):
    return f'<svg class="nps-svg {cls}" viewBox="{vb}" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">{body}</svg>'


# ---------- scenes (each returns an SVG string) ----------

def auto_gears():
    return _svg(
        f'<g class="nps-spin" style="transform-origin:150px 150px;animation-duration:9s" fill="var(--a)">{_gear(150,150,82,12)}</g>'
        f'<g class="nps-spin nps-rev" style="transform-origin:262px 108px;animation-duration:6s" fill="var(--on)" opacity=".9">{_gear(262,108,52,8)}</g>'
        f'<g class="nps-spin nps-rev" style="transform-origin:270px 222px;animation-duration:4.5s" fill="var(--a)" opacity=".55">{_gear(270,222,36,6)}</g>')


def auto_gauge():
    ticks = ''.join(
        f'<line x1="{200 + 92 * math.cos(math.radians(a)):.1f}" y1="{200 + 92 * math.sin(math.radians(a)):.1f}" '
        f'x2="{200 + 108 * math.cos(math.radians(a)):.1f}" y2="{200 + 108 * math.sin(math.radians(a)):.1f}" '
        f'stroke="var(--on)" stroke-width="{5 if i % 2 == 0 else 2}" stroke-linecap="round"/>'
        for i, a in enumerate(range(180, 361, 18)))
    return _svg(
        f'<path d="M80,200 A120,120 0 0,1 320,200" fill="none" stroke="var(--a)" stroke-width="10" stroke-linecap="round" opacity=".35"/>'
        f'<path class="nps-draw" d="M80,200 A120,120 0 0,1 320,200" fill="none" stroke="var(--a)" stroke-width="10" stroke-linecap="round" pathLength="100"/>'
        f'{ticks}<g class="nps-needle" style="transform-origin:200px 200px"><line x1="200" y1="200" x2="200" y2="104" stroke="var(--on)" stroke-width="6" stroke-linecap="round"/></g>'
        f'<circle cx="200" cy="200" r="14" fill="var(--a)"/>')


def auto_road():
    dashes = ''.join(f'<rect x="{x}" y="226" width="40" height="8" rx="4" fill="var(--on)" opacity=".8"/>' for x in range(-40, 520, 80))
    return _svg(
        '<rect x="0" y="200" width="400" height="60" fill="var(--on)" opacity=".08"/>'
        f'<g class="nps-slide">{dashes}</g>'
        '<g class="nps-bob"><path d="M95,190 L120,150 L250,150 L290,185 L320,190 Q335,192 335,205 L335,212 L80,212 L80,200 Q80,190 95,190 Z" fill="var(--a)"/>'
        '<path d="M132,158 L152,158 L152,182 L112,182 Z M162,158 L240,158 L268,182 L162,182 Z" fill="var(--b)" opacity=".7"/></g>'
        '<g class="nps-spin" style="transform-origin:135px 214px;animation-duration:.8s"><circle cx="135" cy="214" r="22" fill="var(--b)" stroke="var(--on)" stroke-width="6"/><line x1="135" y1="196" x2="135" y2="232" stroke="var(--on)" stroke-width="4"/></g>'
        '<g class="nps-spin" style="transform-origin:285px 214px;animation-duration:.8s"><circle cx="285" cy="214" r="22" fill="var(--b)" stroke="var(--on)" stroke-width="6"/><line x1="285" y1="196" x2="285" y2="232" stroke="var(--on)" stroke-width="4"/></g>')


def salon_pole():
    return _svg(
        '<defs><clipPath id="npsPole"><rect x="165" y="50" width="70" height="200" rx="35"/></clipPath>'
        '<pattern id="npsStripe" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">'
        '<rect width="40" height="40" fill="var(--on)"/><rect width="14" height="40" fill="var(--a)"/></pattern></defs>'
        '<g clip-path="url(#npsPole)"><rect class="nps-climb" x="120" y="-40" width="160" height="400" fill="url(#npsStripe)"/></g>'
        '<rect x="165" y="50" width="70" height="200" rx="35" fill="none" stroke="var(--on)" stroke-width="5"/>'
        '<rect x="150" y="30" width="100" height="24" rx="12" fill="var(--a)"/><rect x="150" y="246" width="100" height="24" rx="12" fill="var(--a)"/>')


def salon_scissors():
    blade = 'M200,150 L330,128 Q340,140 330,150 Z'
    return _svg(
        f'<g class="nps-snip-a" style="transform-origin:200px 150px"><path d="{blade}" fill="var(--on)"/><circle cx="150" cy="118" r="28" fill="none" stroke="var(--a)" stroke-width="12"/><line x1="172" y1="132" x2="200" y2="150" stroke="var(--a)" stroke-width="12"/></g>'
        f'<g class="nps-snip-b" style="transform-origin:200px 150px"><path d="M200,150 L330,172 Q340,160 330,150 Z" fill="var(--on)" opacity=".85"/><circle cx="150" cy="182" r="28" fill="none" stroke="var(--a)" stroke-width="12"/><line x1="172" y1="168" x2="200" y2="150" stroke="var(--a)" stroke-width="12"/></g>'
        '<circle cx="200" cy="150" r="7" fill="var(--b)" stroke="var(--on)" stroke-width="3"/>'
        + ''.join(f'<path class="nps-fall" style="animation-delay:{d}s" d="M{x},190 q6,14 0,28" stroke="var(--on)" stroke-width="3" fill="none" opacity=".7"/>' for x, d in [(300, 0), (322, .7), (280, 1.3)]))


def salon_comb():
    teeth = ''.join(f'<rect x="{110 + i * 14}" y="150" width="7" height="58" rx="3" fill="var(--on)"/>' for i in range(13))
    waves = ''.join(f'<path class="nps-draw" style="animation-delay:{i*.4}s" d="M60,{80 + i * 22} C120,{60 + i * 22} 180,{100 + i * 22} 240,{80 + i * 22} S340,{60 + i * 22} 360,{80 + i * 22}" pathLength="100" fill="none" stroke="var(--a)" stroke-width="6" stroke-linecap="round"/>' for i in range(3))
    return _svg(f'{waves}<g class="nps-sway" style="transform-origin:200px 160px"><rect x="100" y="128" width="200" height="30" rx="10" fill="var(--a)"/>{teeth}</g>')


def bakery_cup():
    steam = ''.join(f'<path class="nps-steam" style="animation-delay:{d}s" d="M{x},130 c-14,-20 14,-30 0,-50 c-14,-20 14,-30 0,-50" fill="none" stroke="var(--on)" stroke-width="7" stroke-linecap="round"/>' for x, d in [(170, 0), (200, .6), (230, 1.2)])
    return _svg(f'{steam}<path d="M120,150 L280,150 L262,262 Q258,276 244,276 L156,276 Q142,276 138,262 Z" fill="var(--a)"/>'
                '<path d="M280,172 q40,0 40,30 q0,30 -46,34" fill="none" stroke="var(--a)" stroke-width="14"/>'
                '<rect x="100" y="276" width="200" height="10" rx="5" fill="var(--on)" opacity=".6"/>')


def bakery_cupcake():
    sprinkles = ''.join(f'<rect class="nps-fall2" style="animation-delay:{d}s" x="{x}" y="40" width="5" height="16" rx="2" fill="{c}" transform="rotate({r} {x} 48)"/>' for x, d, c, r in [(140, 0, 'var(--on)', 20), (190, .5, 'var(--a)', -30), (240, 1, 'var(--on)', 45), (270, 1.5, 'var(--a)', 10), (165, 2, 'var(--a)', -10)])
    return _svg(f'{sprinkles}<g class="nps-bob"><path d="M135,180 Q120,150 150,140 Q150,104 200,104 Q250,104 250,140 Q280,150 265,180 Z" fill="var(--on)"/>'
                '<circle cx="200" cy="96" r="14" fill="var(--a)"/>'
                '<path d="M140,182 L260,182 L244,262 L156,262 Z" fill="var(--a)"/>'
                + ''.join(f'<line x1="{x}" y1="186" x2="{x + (200 - x) * .12:.0f}" y2="258" stroke="var(--b)" stroke-width="3" opacity=".35"/>' for x in range(160, 250, 18)) + '</g>')


def bakery_whisk():
    loops = ''.join(f'<ellipse cx="200" cy="170" rx="{r}" ry="70" fill="none" stroke="var(--on)" stroke-width="5"/>' for r in (14, 30, 46))
    return _svg(f'<ellipse cx="200" cy="250" rx="150" ry="26" fill="var(--a)" opacity=".35"/>'
                f'<g class="nps-whisk" style="transform-origin:200px 60px">{loops}<rect x="190" y="30" width="20" height="80" rx="10" fill="var(--a)"/></g>'
                '<path d="M60,240 Q200,290 340,240 L320,280 Q200,310 80,280 Z" fill="var(--a)"/>')


def bar_glass():
    bubbles = ''.join(f'<circle class="nps-rise" style="animation-delay:{d}s" cx="{x}" cy="260" r="{r}" fill="var(--on)" opacity=".8"/>' for x, d, r in [(170, 0, 5), (195, .7, 4), (215, 1.3, 6), (232, .3, 3), (185, 1.9, 4)])
    return _svg('<defs><clipPath id="npsGlass"><path d="M140,70 L260,70 L245,272 L155,272 Z"/></clipPath></defs>'
                f'<g clip-path="url(#npsGlass)"><rect x="130" y="100" width="150" height="180" fill="var(--a)"/>{bubbles}'
                '<path class="nps-foam" d="M130,104 q15,-22 30,0 q15,-22 30,0 q15,-22 30,0 q15,-22 30,0 q15,-22 30,0 L280,70 L130,70 Z" fill="var(--on)"/></g>'
                '<path d="M140,70 L260,70 L245,272 L155,272 Z" fill="none" stroke="var(--on)" stroke-width="6" stroke-linejoin="round"/>')


def bar_burger():
    return _svg('<g class="nps-stack">'
                '<path d="M110,150 Q110,90 200,90 Q290,90 290,150 Z" fill="var(--a)"/>'
                '<path d="M104,160 q16,14 32,0 q16,14 32,0 q16,14 32,0 q16,14 32,0 q16,14 32,0 q16,14 32,0 L296,172 L104,172 Z" fill="var(--on)" opacity=".85"/>'
                '<rect x="108" y="176" width="184" height="30" rx="14" fill="var(--b)" stroke="var(--on)" stroke-width="4"/>'
                '<path d="M110,212 L290,212 Q290,250 200,250 Q110,250 110,212 Z" fill="var(--a)" opacity=".8"/></g>'
                + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="var(--on)"/>' for x, y in [(160, 115), (200, 105), (240, 115), (180, 130), (225, 130)]))


def bar_tv():
    return _svg('<rect x="70" y="60" width="260" height="160" rx="12" fill="var(--b)" stroke="var(--on)" stroke-width="6"/>'
                '<rect x="86" y="76" width="228" height="128" fill="var(--a)" opacity=".25"/>'
                '<line x1="200" y1="76" x2="200" y2="204" stroke="var(--on)" stroke-width="2" opacity=".5"/><circle cx="200" cy="140" r="22" fill="none" stroke="var(--on)" stroke-width="2" opacity=".5"/>'
                '<g class="nps-kick"><ellipse cx="0" cy="0" rx="16" ry="10" fill="var(--on)"/></g>'
                '<rect x="180" y="220" width="40" height="20" fill="var(--on)" opacity=".6"/><rect x="140" y="240" width="120" height="10" rx="5" fill="var(--on)" opacity=".6"/>')


def pet_paws():
    def paw(x, y, d, r):
        return (f'<g class="nps-pop" style="animation-delay:{d}s;transform-origin:{x}px {y}px" fill="var(--a)" transform="rotate({r} {x} {y})">'
                f'<ellipse cx="{x}" cy="{y}" rx="16" ry="13"/><circle cx="{x - 16}" cy="{y - 16}" r="6"/><circle cx="{x - 5}" cy="{y - 24}" r="6"/>'
                f'<circle cx="{x + 7}" cy="{y - 24}" r="6"/><circle cx="{x + 17}" cy="{y - 15}" r="6"/></g>')
    return _svg(''.join(paw(x, y, i * .45, 70) for i, (x, y) in enumerate([(60, 220), (110, 180), (165, 215), (215, 172), (270, 205), (325, 160)])))


def pet_bubbles():
    bubbles = ''.join(f'<circle class="nps-rise" style="animation-delay:{d}s" cx="{x}" cy="230" r="{r}" fill="none" stroke="var(--on)" stroke-width="3"/>' for x, d, r in [(130, 0, 14), (180, .8, 9), (230, 1.5, 18), (270, .4, 10), (155, 2.1, 7)])
    return _svg(f'<path d="M70,180 L330,180 L310,262 Q306,276 292,276 L108,276 Q94,276 90,262 Z" fill="var(--a)"/>'
                f'<rect x="60" y="170" width="280" height="16" rx="8" fill="var(--on)"/>{bubbles}'
                '<path d="M300,170 L300,90 Q300,70 280,70 L250,70" fill="none" stroke="var(--on)" stroke-width="10" stroke-linecap="round"/>'
                + ''.join(f'<line class="nps-drip" style="animation-delay:{d}s" x1="{x}" y1="86" x2="{x}" y2="100" stroke="var(--on)" stroke-width="4" stroke-linecap="round"/>' for x, d in [(244, 0), (252, .3), (260, .6)]))


def pet_bone():
    return _svg('<g class="nps-wiggle" style="transform-origin:200px 150px">'
                '<path d="M120,130 a26,26 0 1,1 26,-26 L254,104 a26,26 0 1,1 26,26 a26,26 0 1,1 -26,26 L146,156 a26,26 0 1,1 -26,-26 Z" fill="var(--a)"/></g>'
                + ''.join(f'<path class="nps-pop" style="animation-delay:{d}s;transform-origin:{x}px {y}px" d="M{x},{y - 12} L{x + 4},{y - 4} L{x + 12},{y} L{x + 4},{y + 4} L{x},{y + 12} L{x - 4},{y + 4} L{x - 12},{y} L{x - 4},{y - 4} Z" fill="var(--on)"/>' for x, y, d in [(90, 70, 0), (320, 80, .6), (300, 230, 1.2), (100, 230, 1.8)]))


def florist_bloom():
    petals = ''.join(f'<ellipse class="nps-petal" style="animation-delay:{i*.12}s" cx="200" cy="105" rx="22" ry="46" fill="var(--a)" opacity=".9" transform="rotate({i*45} 200 150)"/>' for i in range(8))
    return _svg(f'<path d="M200,190 Q190,240 200,290" stroke="var(--on)" stroke-width="8" fill="none"/>'
                '<path d="M198,240 q-40,-10 -50,-40 q40,0 50,40 Z" fill="var(--on)" opacity=".7"/>'
                f'<g class="nps-spin" style="transform-origin:200px 150px;animation-duration:30s">{petals}</g><circle cx="200" cy="150" r="20" fill="var(--on)"/>')


def florist_petals():
    return _svg(''.join(f'<ellipse class="nps-float" style="animation-delay:{d}s" cx="{x}" cy="-20" rx="9" ry="16" fill="{c}"/>' for x, d, c in [(60, 0, 'var(--a)'), (120, 1.1, 'var(--on)'), (190, .5, 'var(--a)'), (250, 1.7, 'var(--on)'), (320, .9, 'var(--a)'), (360, 2.3, 'var(--on)')]))


def florist_vase():
    stems = ''.join(f'<path class="nps-grow" style="animation-delay:{i*.3}s" d="M200,200 Q{200 + dx // 2},{140} {200 + dx},{80 + abs(dx) // 3}" pathLength="100" fill="none" stroke="var(--on)" stroke-width="5"/>'
                    f'<circle class="nps-pop" style="animation-delay:{1 + i*.3}s;transform-origin:{200 + dx}px {80 + abs(dx)//3}px" cx="{200 + dx}" cy="{80 + abs(dx) // 3}" r="18" fill="var(--a)"/>' for i, dx in enumerate((-70, -25, 25, 70)))
    return _svg(f'{stems}<path d="M160,200 L240,200 L230,280 L170,280 Z" fill="var(--a)" opacity=".85"/>')


def nail_polish():
    return _svg('<rect x="150" y="140" width="100" height="120" rx="22" fill="var(--a)"/><rect x="170" y="150" width="14" height="90" rx="7" fill="var(--on)" opacity=".35"/>'
                '<rect x="175" y="70" width="50" height="74" rx="8" fill="var(--on)"/>'
                '<path class="nps-draw" d="M60,280 Q200,250 340,280" pathLength="100" stroke="var(--a)" stroke-width="16" fill="none" stroke-linecap="round"/>')


def nail_sparkle():
    return _svg(''.join(f'<path class="nps-twinkle" style="animation-delay:{d}s;transform-origin:{x}px {y}px" d="M{x},{y - s} Q{x},{y} {x + s},{y} Q{x},{y} {x},{y + s} Q{x},{y} {x - s},{y} Q{x},{y} {x},{y - s} Z" fill="{c}"/>'
                        for x, y, s, d, c in [(120, 100, 34, 0, 'var(--a)'), (250, 80, 22, .5, 'var(--on)'), (300, 190, 40, 1, 'var(--a)'), (160, 220, 24, 1.5, 'var(--on)'), (210, 150, 16, .8, 'var(--on)')]))


def nail_swatches():
    return _svg(''.join(f'<g class="nps-bob" style="animation-delay:{i*.3}s"><rect x="{60 + i*72}" y="90" width="56" height="120" rx="28" fill="var(--a)" opacity="{1 - i*.18:.2f}"/></g>' for i in range(4)))


def tattoo_line():
    return _svg('<path class="nps-ink" pathLength="100" d="M200,250 C120,220 90,150 140,110 C175,82 200,110 200,140 C200,110 225,82 260,110 C310,150 280,220 200,250 Z M200,140 C190,170 180,190 150,200 M200,140 C210,170 220,190 250,200" fill="none" stroke="var(--a)" stroke-width="6" stroke-linecap="round"/>')


def tattoo_machine():
    return _svg('<g class="nps-buzz"><rect x="150" y="90" width="110" height="60" rx="14" fill="var(--a)"/><rect x="230" y="150" width="20" height="70" rx="6" fill="var(--on)"/>'
                '<line x1="240" y1="220" x2="240" y2="250" stroke="var(--on)" stroke-width="4"/></g>'
                '<path class="nps-draw" d="M120,262 Q200,240 300,262" pathLength="100" fill="none" stroke="var(--on)" stroke-width="5" stroke-linecap="round"/>')


def tattoo_stars():
    return nail_sparkle()


def shop_front():
    return _svg('<rect x="70" y="110" width="260" height="160" fill="var(--on)" opacity=".12"/>'
                + ''.join(f'<path d="M{70 + i*52},110 L{122 + i*52},110 L{122 + i*52},134 Q{96 + i*52},150 {70 + i*52},134 Z" fill="{"var(--a)" if i % 2 == 0 else "var(--on)"}"/>' for i in range(5))
                + '<rect x="100" y="170" width="90" height="70" fill="var(--b)" stroke="var(--on)" stroke-width="4"/><rect x="220" y="160" width="70" height="110" fill="var(--b)" stroke="var(--on)" stroke-width="4"/>'
                '<g class="nps-blink"><rect x="112" y="188" width="66" height="30" rx="6" fill="none" stroke="var(--a)" stroke-width="4"/><text x="145" y="210" text-anchor="middle" font-size="18" font-weight="700" fill="var(--a)" font-family="sans-serif">OPEN</text></g>')


def shop_clock():
    return _svg('<circle cx="200" cy="150" r="100" fill="none" stroke="var(--on)" stroke-width="8"/>'
                + ''.join(f'<line x1="{200 + 82 * math.cos(math.radians(a)):.1f}" y1="{150 + 82 * math.sin(math.radians(a)):.1f}" x2="{200 + 92 * math.cos(math.radians(a)):.1f}" y2="{150 + 92 * math.sin(math.radians(a)):.1f}" stroke="var(--a)" stroke-width="6"/>' for a in range(0, 360, 30))
                + '<g class="nps-spin" style="transform-origin:200px 150px;animation-duration:60s"><line x1="200" y1="150" x2="200" y2="96" stroke="var(--on)" stroke-width="8" stroke-linecap="round"/></g>'
                '<g class="nps-spin" style="transform-origin:200px 150px;animation-duration:5s"><line x1="200" y1="150" x2="200" y2="70" stroke="var(--a)" stroke-width="4" stroke-linecap="round"/></g>'
                '<circle cx="200" cy="150" r="10" fill="var(--a)"/>')


def shop_pin():
    return _svg('<ellipse class="nps-ripple" cx="200" cy="250" rx="60" ry="16" fill="none" stroke="var(--a)" stroke-width="4"/>'
                '<g class="nps-bob"><path d="M200,240 C150,170 140,150 140,120 a60,60 0 1,1 120,0 C260,150 250,170 200,240 Z" fill="var(--a)"/><circle cx="200" cy="118" r="22" fill="var(--b)"/></g>')


SETS = {
    'auto':    [auto_gears, auto_gauge, auto_road],
    'salon':   [salon_scissors, salon_pole, salon_comb],
    'barber':  [salon_pole, salon_scissors, salon_comb],
    'bakery':  [bakery_cupcake, bakery_cup, bakery_whisk],
    'cafe':    [bakery_cup, bakery_cupcake, bakery_whisk],
    'bar':     [bar_glass, bar_burger, bar_tv],
    'pet':     [pet_bubbles, pet_paws, pet_bone],
    'florist': [florist_bloom, florist_vase, florist_petals],
    'nail':    [nail_polish, nail_sparkle, nail_swatches],
    'tattoo':  [tattoo_line, tattoo_machine, tattoo_stars],
    'shop':    [shop_front, shop_clock, shop_pin],
}

KEYWORDS = [
    ('auto', 'auto repair body tire truck mechanic muffler exhaust transmission collision oil lube car'),
    ('barber', 'barber'), ('nail', 'nail'), ('salon', 'salon hair beauty stylist'),
    ('bakery', 'bakery cake cupcake donut pastry cookie dessert'), ('cafe', 'cafe coffee espresso tea'),
    ('bar', 'bar grill pub tavern restaurant diner pizza burger food'),
    ('pet', 'pet dog groom grooming kennel'), ('florist', 'florist flower floral garden'),
    ('tattoo', 'tattoo piercing ink'),
]


def kinds():
    return list(SETS)


def kind_for(vertical):
    v = (vertical or '').lower()
    for k, words in KEYWORDS:
        if any(re.search(r'\b' + w, v) for w in words.split()):
            return k
    return 'shop'


def hero(kind, label=''):
    fn = SETS.get(kind, SETS['shop'])[0]
    lab = f'<p class="nps-label">{label}</p>' if label else ''
    return f'<div class="nps-hero">{fn()}{lab}</div>'


def strip(kind, captions):
    fns = SETS.get(kind, SETS['shop'])
    cards = ''.join(f'<figure class="nps-card">{fns[i % len(fns)]()}<figcaption>{c}</figcaption></figure>' for i, c in enumerate(captions[:3]))
    return f'<div class="nps-strip">{cards}</div>'


def css():
    return """<style>
.nps-hero{position:relative;display:flex;align-items:center;justify-content:center;min-height:420px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--a) 22%,transparent),transparent 65%),var(--b);overflow:hidden}
.nps-hero .nps-svg{width:min(92%,560px);height:auto}
.nps-hero .nps-label{position:absolute;bottom:14px;left:0;right:0;text-align:center;margin:0;color:var(--on);opacity:.7;font-size:13px;letter-spacing:2px;text-transform:uppercase}
.nps-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.nps-card{margin:0;background:var(--b);border-radius:10px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.12)}
.nps-card .nps-svg{display:block;width:100%;aspect-ratio:4/3;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--a) 18%,transparent),transparent 70%)}
.nps-card figcaption{padding:12px 14px;font-size:15px;background:var(--bg,#fff);color:var(--ink,#111)}
@media(max-width:820px){.nps-hero{min-height:280px}}
.nps-spin{animation:nps-spin 8s linear infinite}.nps-rev{animation-direction:reverse}
@keyframes nps-spin{to{transform:rotate(360deg)}}
.nps-draw{stroke-dasharray:100;stroke-dashoffset:100;animation:nps-draw 3.2s ease-in-out infinite alternate}
@keyframes nps-draw{to{stroke-dashoffset:0}}
.nps-ink{stroke-dasharray:100;stroke-dashoffset:100;animation:nps-draw 5s ease-in-out infinite alternate}
.nps-grow{stroke-dasharray:100;stroke-dashoffset:100;animation:nps-draw 2.4s ease-out infinite alternate}
.nps-needle{animation:nps-needle 3.2s ease-in-out infinite alternate}
@keyframes nps-needle{from{transform:rotate(-80deg)}to{transform:rotate(70deg)}}
.nps-slide{animation:nps-slide 1s linear infinite}@keyframes nps-slide{to{transform:translateX(-80px)}}
.nps-bob{animation:nps-bob 2.4s ease-in-out infinite}@keyframes nps-bob{50%{transform:translateY(-8px)}}
.nps-climb{animation:nps-climb 2.2s linear infinite}@keyframes nps-climb{to{transform:translateY(-49px)}}
.nps-snip-a{animation:nps-snipa 1.1s ease-in-out infinite}.nps-snip-b{animation:nps-snipb 1.1s ease-in-out infinite}
@keyframes nps-snipa{50%{transform:rotate(-9deg)}}@keyframes nps-snipb{50%{transform:rotate(9deg)}}
.nps-fall{animation:nps-fall 2s ease-in infinite}@keyframes nps-fall{from{transform:translateY(-20px);opacity:0}30%{opacity:.8}to{transform:translateY(70px);opacity:0}}
.nps-fall2{animation:nps-fall2 2.6s ease-in infinite}@keyframes nps-fall2{from{transform:translateY(-30px);opacity:0}20%{opacity:1}to{transform:translateY(80px);opacity:0}}
.nps-sway{animation:nps-sway 2.4s ease-in-out infinite}@keyframes nps-sway{50%{transform:translateX(30px) rotate(-4deg)}}
.nps-steam{stroke-dasharray:6 14;animation:nps-steam 2.4s ease-in-out infinite;opacity:.8}
@keyframes nps-steam{from{transform:translateY(10px);opacity:0}40%{opacity:.85}to{transform:translateY(-18px);opacity:0}}
.nps-whisk{animation:nps-whisk 1.2s ease-in-out infinite}@keyframes nps-whisk{25%{transform:rotate(12deg)}75%{transform:rotate(-12deg)}}
.nps-rise{animation:nps-rise 3s ease-in infinite}@keyframes nps-rise{from{transform:translateY(0);opacity:0}15%{opacity:.9}to{transform:translateY(-170px);opacity:0}}
.nps-foam{animation:nps-foam 3s ease-in-out infinite}@keyframes nps-foam{50%{transform:translateY(4px)}}
.nps-stack{animation:nps-bob 3s ease-in-out infinite}
.nps-kick{animation:nps-kick 2.6s ease-in-out infinite}@keyframes nps-kick{0%{transform:translate(110px,180px)}50%{transform:translate(200px,100px)}100%{transform:translate(290px,180px)}}
.nps-pop{animation:nps-pop 3s ease-in-out infinite}@keyframes nps-pop{0%{transform:scale(.55);opacity:.25}15%{transform:scale(1.12);opacity:1}25%,70%{transform:scale(1);opacity:1}100%{transform:scale(.55);opacity:.25}}
.nps-drip{animation:nps-drip 1s ease-in infinite}@keyframes nps-drip{to{transform:translateY(60px);opacity:0}}
.nps-wiggle{animation:nps-wiggle 1.6s ease-in-out infinite}@keyframes nps-wiggle{25%{transform:rotate(8deg)}75%{transform:rotate(-8deg)}}
.nps-petal{animation:nps-petal 4s ease-in-out infinite}@keyframes nps-petal{50%{opacity:.55}}
.nps-float{animation:nps-float 5s linear infinite}@keyframes nps-float{from{transform:translate(0,0) rotate(0)}to{transform:translate(-40px,340px) rotate(300deg)}}
.nps-twinkle{animation:nps-twinkle 2s ease-in-out infinite}@keyframes nps-twinkle{0%,100%{transform:scale(.4);opacity:.3}50%{transform:scale(1);opacity:1}}
.nps-buzz{animation:nps-buzz .12s linear infinite}@keyframes nps-buzz{50%{transform:translate(1px,-1px)}}
.nps-blink{animation:nps-blink 2s steps(2) infinite}@keyframes nps-blink{50%{opacity:.25}}
.nps-ripple{animation:nps-ripple 2.4s ease-out infinite;transform-origin:200px 250px}@keyframes nps-ripple{from{transform:scale(.5);opacity:1}to{transform:scale(1.6);opacity:0}}
@media(prefers-reduced-motion:reduce){.nps-svg *{animation:none!important}.nps-draw,.nps-ink,.nps-grow{stroke-dashoffset:0}.nps-pop{transform:none;opacity:1}}
@media print{.nps-hero,.nps-strip{display:none!important}}
</style>"""


if __name__ == '__main__':
    # Preview every scene set on one page: python3 tools/getUrban/no_photo_scenes.py > /tmp/nps.html
    body = ''.join(f'<h3 style="color:#fff;font-family:sans-serif">{k}</h3>{hero(k)}<div style="padding:16px 0">{strip(k, ["one", "two", "three"])}</div>' for k in SETS)
    print(f'<!doctype html><html><head><meta charset="utf-8">{css()}<style>:root{{--a:#e0a526;--b:#1d2733;--on:#fff;--bg:#fff;--ink:#111}}body{{background:#111;padding:20px}}</style></head><body>{body}</body></html>')
