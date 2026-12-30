# Get Urban page generator used by the hourly build runs. Usage from repo root: python3 tools/getUrban/build_page.py cfg.json [...]
# A cfg with hero {'t':'anim','kind':'auto'} and 'scenes' {'kind','caps'} uses tools/getUrban/no_photo_scenes.py for no-photo pages.
import json,sys,html,urllib.parse
sys.path.insert(0,'tools/getUrban'); import no_photo_scenes as nps
def esc(s): return html.escape(s,quote=True)
DAYS=[('Monday',1),('Tuesday',2),('Wednesday',3),('Thursday',4),('Friday',5),('Saturday',6),('Sunday',0)]
def build(c):
    tel='+1'+c['digits']; ph=c['phone']
    maps='https://www.google.com/maps/search/?api=1&amp;query='+urllib.parse.quote(c['name']+' '+c['addr'])
    p=c['pal']
    css=f""":root{{--bg:{p['bg']};--ink:{p['ink']};--a:{p['a']};--b:{p['b']};--soft:{p['soft']};--on:{p['on']};--ac:{p['ac']};--btn:{p.get('btn','#fff')};--hd:'{c['fh']}',Georgia,serif;--bd:'{c['fb']}',system-ui,sans-serif}}
*{{box-sizing:border-box}}html{{scroll-behavior:smooth}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 var(--bd);overflow-x:hidden}}
img{{max-width:100%;display:block}}a{{color:inherit}}
.wrap{{max-width:1120px;margin:0 auto;padding:0 20px}}
nav{{position:sticky;top:0;z-index:20;background:var(--b);color:var(--on)}}
nav .wrap{{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:62px}}
nav .brand{{font:700 21px/1.1 var(--hd);text-decoration:none}}
nav ul{{display:flex;gap:18px;list-style:none;margin:0;padding:0;font-size:15px}}nav ul a{{text-decoration:none;opacity:.9}}
nav .ncall{{background:var(--a);color:var(--btn);padding:8px 14px;border-radius:{c.get('rad','4px')};font-weight:700;text-decoration:none;white-space:nowrap;font-size:15px}}
@media(max-width:860px){{nav ul{{display:none}}}}@media(max-width:420px){{nav .brand{{font-size:17px}}nav .ncall{{font-size:14px;padding:7px 10px}}}}
h1,h2,h3{{font-family:var(--hd);line-height:1.08;margin:0 0 .4em;font-weight:700}}
h1{{font-size:clamp(38px,6.4vw,72px)}}h2{{font-size:clamp(30px,4.2vw,46px);color:var(--ac)}}
.kick{{text-transform:uppercase;letter-spacing:2px;font-size:13px;font-weight:700;margin:0 0 12px;color:var(--a)}}
.lede{{font-size:19px;max-width:580px}}
.btn{{display:inline-block;background:var(--a);color:var(--btn);font-weight:700;padding:14px 22px;border-radius:{c.get('rad','4px')};text-decoration:none;border:2px solid var(--a)}}
.btn.ghost{{background:transparent;color:inherit;border-color:currentColor}}
.cta{{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}}
.hero.full{{position:relative;min-height:80vh;display:flex;align-items:flex-end;color:#fff;overflow:hidden}}
.hero.full>img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:{c.get('pos','50% 50%')}}}
.hero.full .shade{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.1) 0%,rgba(0,0,0,.45) 45%,rgba(0,0,0,.88) 100%)}}
.hero.full h1,.hero.full .lede,.hero.full .kick{{text-shadow:0 2px 14px rgba(0,0,0,.7)}}.hero.full .kick{{color:#fff}}
.hero.full .hero-in{{position:relative;max-width:1120px;margin:0 auto;padding:60px 20px 56px;width:100%}}
.hero.split{{display:grid;grid-template-columns:1.1fr 1fr;background:var(--b);color:var(--on)}}
.hero.split .hero-in{{padding:72px 40px 64px max(20px,calc((100vw - 1120px)/2 + 20px));align-self:center}}
.hero-pic img{{width:100%;height:100%;min-height:460px;max-height:640px;object-fit:cover;object-position:{c.get('pos','50% 50%')}}}
.hero.type{{background:var(--b);color:var(--on);padding:84px 0 70px;position:relative;overflow:hidden}}
.hero.split .big{{font-family:var(--hd);font-size:clamp(54px,9vw,120px);line-height:.85;color:var(--a);margin:0 0 18px}}
.hero.type .big{{font-family:var(--hd);font-size:clamp(70px,15vw,190px);line-height:.85;color:var(--a);margin:0 0 18px;letter-spacing:-1px}}
.hero.type .grid{{display:grid;grid-template-columns:1.4fr 1fr;gap:40px;align-items:end}}
.hero.type .card{{background:var(--bg);color:var(--ink);padding:14px;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.35);transform:rotate(1.5deg)}}
.hero.type .card img{{width:100%;border-radius:4px}}.hero.type .card p{{margin:8px 4px 2px;font-size:14px}}
@media(max-width:820px){{.hero.split{{grid-template-columns:1fr}}.hero.split .hero-in{{padding:44px 20px}}.hero-pic img{{min-height:280px;max-height:380px}}.hero.full{{min-height:84vh}}.hero.type .grid{{grid-template-columns:1fr}}.hero.type .card{{max-width:300px}}}}
.sec{{padding:68px 0}}.alt{{background:var(--soft)}}
.intro{{display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:start}}
.tiles{{display:grid;gap:14px}}.tile{{background:var(--bg);border-left:5px solid var(--a);padding:16px 18px;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.08)}}
.tile b{{display:block;font-family:var(--hd);font-size:23px;line-height:1.2}}.tile span{{font-size:15px;opacity:.85}}
@media(max-width:820px){{.intro{{grid-template-columns:1fr}}}}
.gal{{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}}
.gal figure{{margin:0;background:var(--bg);border-radius:10px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.1)}}
.gal img{{width:100%;aspect-ratio:4/3;object-fit:cover}}.gal figcaption{{padding:12px 14px;font-size:15px}}
.panels{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}}.panel{{background:var(--b);color:var(--on);padding:26px 24px;border-radius:10px}}.panel b{{font-family:var(--hd);font-size:24px;display:block;margin-bottom:6px;color:var(--pa,var(--a))}}.panel p{{margin:0}}
.quotes{{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}}
blockquote{{margin:0;background:var(--bg);padding:20px 22px;border-radius:10px;border-top:4px solid var(--a);font-size:17px}}
.small{{font-size:13px;opacity:.78}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:40px}}@media(max-width:820px){{.two{{grid-template-columns:1fr}}}}
.hrs{{width:100%;border-collapse:collapse}}.hrs th,.hrs td{{text-align:left;padding:9px 10px;border-bottom:1px solid rgba(0,0,0,.12)}}
.hrs tr.today{{background:var(--a);color:var(--btn);font-weight:700}}
form{{display:grid;gap:12px}}input,textarea{{font:inherit;padding:12px;border:1px solid rgba(0,0,0,.25);border-radius:6px;background:#fff;color:#111;width:100%}}
form button{{font:inherit;cursor:pointer}}
footer{{background:var(--b);color:var(--on);padding:40px 0 100px;font-size:15px}}footer a{{text-decoration:underline}}
footer .demo{{opacity:.75;font-size:13px;margin-top:16px}}
.callbar{{display:none}}
@media(max-width:760px){{.callbar{{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:30;background:var(--a);color:var(--btn);justify-content:center;align-items:center;padding:14px;font-weight:700;text-decoration:none;font-size:18px;box-shadow:0 -4px 16px rgba(0,0,0,.25)}}}}
@media print{{nav,.callbar,form,.cta{{display:none!important}}.hero.full{{min-height:auto;color:#000}}.hero.full>img,.hero.full .shade{{display:none}}.hero.split,.hero.type{{background:#fff;color:#000}}body{{background:#fff;color:#000}}.sec{{padding:20px 0}}footer{{padding:20px 0;background:#fff;color:#000}}}}
{c.get('extra','')}"""
    navl=''.join(f'<li><a href="#{a}">{b}</a></li>' for a,b in [('about','About'),('photos','Photos' if c.get('gal') else 'Services'),('reviews','Reviews'),('hours','Hours'),('contact','Contact')])
    ctas=f'<div class="cta"><a class="btn" href="tel:{tel}">Call {ph}</a><a class="btn ghost" href="{maps}" target="_blank" rel="noopener">Get directions</a></div>'
    hin=f'<p class="kick">{esc(c["kick"])}</p><h1>{esc(c["h1"])}</h1><p class="lede">{esc(c["lede"])}</p>{ctas}'
    h=c['hero']
    if h['t']=='full': hero=f'<header class="hero full" id="top"><img src="img/{h["img"]}" alt="{esc(h["alt"])}"><div class="shade"></div><div class="hero-in">{hin}</div></header>'
    elif h['t']=='split': hero=f'<header class="hero split" id="top"><div class="hero-in">{hin}</div><div class="hero-pic"><img src="img/{h["img"]}" alt="{esc(h["alt"])}"></div></header>'
    elif h['t']=='anim':
        hero=f'<header class="hero split anim" id="top"><div class="hero-in">{("<p class=\"big\">"+esc(h["big"])+"</p>") if h.get("big") else ""}{hin}</div>{nps.hero(h["kind"])}</header>'
    else:
        card=f'<figure class="card"><img src="img/{h["img"]}" alt="{esc(h["alt"])}"><p>{esc(h["cap"])}</p></figure>' if h.get('img') else ''
        hero=f'<header class="hero type" id="top"><div class="wrap grid"><div><p class="big">{esc(h["big"])}</p>{hin}</div>{card}</div></header>'
    tiles=''.join(f'<div class="tile"><b>{esc(a)}</b><span>{esc(b)}</span></div>' for a,b in c['tiles'])
    about=''.join(f'<p>{esc(x)}</p>' for x in c['about'])
    if c.get('gal'):
        mid=f'<section class="sec" id="photos"><div class="wrap"><h2>{esc(c["galh"])}</h2><div class="gal">'+''.join(f'<figure><img src="img/{i}" alt="{esc(cap)}" loading="lazy"><figcaption>{esc(cap)}</figcaption></figure>' for i,cap in c['gal'])+'</div></div></section>'
    else: mid=''
    if c.get('scenes'):
        mid+=f'<section class="sec" id="photos"><div class="wrap"><h2>{esc(c["scenesh"])}</h2>'+nps.strip(c['scenes']['kind'],[esc(x) for x in c['scenes']['caps']])+'</div></section>'
    if c.get('panels'):
        mid+=f'<section class="sec{" alt" if c.get("gal") else ""}" id="{"services" if c.get("gal") else "photos"}"><div class="wrap"><h2>{esc(c["panh"])}</h2><div class="panels">'+''.join(f'<div class="panel"><b>{esc(a)}</b><p>{esc(b)}</p></div>' for a,b in c['panels'])+'</div></div></section>'
    q=''.join(f'<blockquote>{esc(x)}</blockquote>' for x in c['quotes'])
    rows=''.join(f'<tr data-d="{n}"><th>{d}</th><td>{esc(c["hours"][d])}</td></tr>' for d,n in DAYS)
    hn=c.get('hnote','Holiday hours may differ. Call to confirm.')
    a1,a2=c['addr'].split(', ',1)
    page=f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(c['name'])} | {esc(c['town'])}</title>
<meta name="description" content="{esc(c['desc'])}">
<meta name="unc-added" content="{c['date']}">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{c['gf']}&display=swap" rel="stylesheet">
<style>
{css}
</style>{nps.css() if (c.get('scenes') or c['hero']['t']=='anim') else ''}</head><body>
<nav><div class="wrap"><a class="brand" href="#top">{esc(c['short'])}</a><ul>{navl}</ul><a class="ncall" href="tel:{tel}">Call {ph}</a></div></nav>
{hero}
<section class="sec" id="about"><div class="wrap intro"><div><h2>{esc(c['abouth'])}</h2>{about}</div><div class="tiles">{tiles}</div></div></section>
{mid}
<section class="sec alt" id="reviews"><div class="wrap"><h2>What customers say</h2><div class="quotes">{q}</div><p class="small" style="margin-top:14px">Paraphrased from public Google reviews.</p></div></section>
<section class="sec" id="hours"><div class="wrap two"><div><h2>Hours</h2><table class="hrs">{rows}</table><p class="small" style="margin-top:10px">{esc(hn)}</p></div><div id="location"><h2>Find us</h2><p style="font-size:19px"><strong>{esc(c['name'])}</strong><br>{esc(c['addr'])}</p><p>{esc(c['where'])}</p><div class="cta"><a class="btn" href="{maps}" target="_blank" rel="noopener">Directions</a><a class="btn ghost" href="tel:{tel}">{ph}</a></div></div></div></section>
<section class="sec alt" id="contact"><div class="wrap two"><div><h2>{esc(c['formh'])}</h2><p>{esc(c['formp'])}</p><p style="font-size:22px"><a href="tel:{tel}"><strong>{ph}</strong></a></p></div><form onsubmit="event.preventDefault();this.innerHTML='<p><strong>Thanks!</strong> We will get back to you. For the fastest answer, call {ph}.</p>'"><input name="name" placeholder="Your name" required aria-label="Your name"><input name="phone" type="tel" placeholder="Phone" required aria-label="Phone"><textarea name="msg" rows="4" placeholder="{esc(c['formph'])}" aria-label="Message"></textarea><button class="btn" type="submit">Send</button></form></div></section>
<footer><div class="wrap"><p><strong>{esc(c['name'])}</strong><br>{esc(c['addr'])}<br><a href="tel:{tel}">{ph}</a></p><p class="demo">Demo homepage built by Get Urban, geturbanniche.com.{" Photos from the business's public Google listing." if c.get('photos',True) else ""}</p></div></footer><a class="callbar" href="tel:{tel}">Call now &middot; {ph}</a><script>(function(){{var d=new Date().getDay();var r=document.querySelector('.hrs tr[data-d="'+d+'"]');if(r)r.className='today';}})();</script>
</body></html>
"""
    open(f"demo/{c['slug']}/index.html",'w').write(page)
    print('wrote',c['slug'])
for f in sys.argv[1:]:
    build(json.load(open(f)))
