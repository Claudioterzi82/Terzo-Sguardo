"""Publish the accompanying short film without replacing the news or its podcasts."""
from pathlib import Path
from html import escape as esc
from urllib.parse import quote
from lxml import html, etree
import json, re, shutil

S = Path(__file__).resolve().parent
P = S.parents[1] / 'public'
root='https://terzosguardo.com'
route='/video/papi-son-bombas/'
poster=route+'papi-son-bombas.jpg'
source=route+'papi-son-bombas.mp4'
stream='/stream/papi-son-bombas.mp4'
ansa='https://www.ansa.it/sito/videogallery/short_video/2026/12/28/papi-son-bombas-in-un-video-le-esplosioni-e-il-fumo-che-si-alza-sopra-lavana_6d27b4c9-da09-4616-9b6d-05a9dff69fd1.html'
langs={'it':'Italiano','en':'English','fr':'Français','es':'Español','ru':'Русский'}
translations=json.loads((S/'video.json').read_text())
prefix={l:'' if l=='it' else '/'+l for l in langs}
video={l:prefix[l]+route for l in langs}
date='2026-12-28T12:30:00Z'
def icon(p):
 return f'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'
whatsapp=icon('<path d="M4 17a10 10 0 1 1 3.2 3L2 22z"/><path d="M8 6.6c-3 .2-2 4.4.8 7.2s7.6 4.9 8.6 1.2l-3.1-1.6-1.3 1c-1-.2-3.5-2.5-3.6-3.6l1-1.3L9 6.6Z" fill="currentColor" stroke-width=".8"/>')
copy=icon('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 4V3H3v13h1"/>')
share=icon('<path d="M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/>')
play=icon('<path d="M5 3.8v16.4L20 12Z" fill="currentColor"/>')
def insert(dest,needle,markup):
 s=re.sub('<!--papi-->.*?<!--/papi-->','',dest.read_text(),flags=re.S)
 assert needle in s, dest
 dest.write_text(s.replace(needle,'<!--papi-->'+markup+'<!--/papi-->'+needle,1))
for a in ['video.css','video.js']:shutil.copyfile(S/a,P/route.strip('/')/a)
for l,pre in prefix.items():
 d=P/pre.strip('/')
 text=translations[l]
 t=list(map(esc,text))
 path=video[l];url=root+path
 article=pre+'/notizie/cuba-28-dicembre-2026/'
 journal=d/'notizie/cuba-28-dicembre-2026/index.html'
 title=esc(html.parse(str(journal)).findtext('.//h1'))
 alt=''.join(f'<link rel="alternate" hreflang="{k}" href="{root+v}">' for k,v in video.items())
 switch=''.join(f'<a lang="{k}" hreflang="{k}" href="{v}" aria-label="{langs[k]}"'+(' aria-current="page"' if k==l else '')+'>'+k.upper()+'</a>' for k,v in video.items())
 tracks=''.join(f'<track kind="captions" label="{langs[k]}" srclang="{k}" src="{route+k}.vtt"'+(' default' if k==l else '')+'>' for k in langs)
 msg=quote(text[17]+' '+url+'?utm_source=whatsapp&utm_medium=share&utm_campaign=papi',safe='')
 hd='¡Papi, son bombas! · '+t[22]+' · Terzo Sguardo'
 schema={'@context':'https://schema.org','@type':'VideoObject','name':'¡Papi, son bombas!','description':text[2],'thumbnailUrl':[root+poster],'uploadDate':date,'duration':'PT35S','contentUrl':root+stream,'url':url,'inLanguage':'es','caption':list(langs.values()),'genre':text[22],'publisher':{'@type':'Organization','name':'Terzo Sguardo','url':root}}
 body=f'''<!doctype html><html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fbfaf5">
<title>{hd}</title><meta name="description" content="{t[1]}. {t[2]}"><link rel="canonical" href="{url}">{alt}<link rel="alternate" hreflang="x-default" href="{root+route}"><link rel="icon" href="/favicon.svg">
<meta property="og:site_name" content="Terzo Sguardo"><meta property="og:type" content="article"><meta property="og:url" content="{url}"><meta property="og:title" content="{hd}"><meta property="og:description" content="{t[2]}"><meta property="og:image" content="{root+poster}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="512"><meta property="og:image:height" content="910"><meta property="og:image:alt" content="{t[20]}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{root+poster}">
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script><link rel="stylesheet" href="{route}video.css"><script src="{route}video.js" defer></script></head>
<body><div class="sheet"><header><a href="{pre}/" class="logo" data-event="news" aria-label="Terzo Sguardo · {t[18]}">Terzo Sguardo</a><nav aria-label="{t[12]}">{switch}</nav></header>
<main><section class="top"><div class="row"><span class="k">{t[0]}</span><small>28.12.2026 &nbsp; · &nbsp; 0:35</small></div><h1 lang="es">¡Papi, <em>son bombas!</em></h1></section>
<figure class="film"><video id="papi" width="512" height="910" controls playsinline preload="none" poster="{poster}" src="{stream}" aria-label="{t[22]} · ¡Papi, son bombas!">{tracks}<a href="{source}">{t[11]}</a></video><button id="start" hidden class="start" aria-label="{t[3]}">{play}</button></figure>
<section class="body"><p class="summary">{t[2]}</p><div class="by"><strong>{t[16]}</strong><span>{t[13]}</span></div>
<div class="tools"><a class="button wa" target="_blank" rel="noopener noreferrer" data-event="whatsapp" href="https://wa.me/?text={msg}">{whatsapp}{t[4]}</a><button class="button" id="copy" data-done="{t[6]}">{copy}<span aria-live="polite" id="copytext">{t[5]}</span></button><button id="share" class="button share" hidden aria-label="{t[7]}" title="{t[7]}" data-msg="{t[17]}">{share}</button></div>
<input id="manual" hidden readonly aria-label="{t[23]}"><button id="replay" class="button replay" hidden>{play}{t[10]}</button>
<span class="cc">{t[14]} &nbsp; · &nbsp; IT / EN / FR / ES / RU</span><p class="err" id="err" hidden>{t[19]}</p></section>
<section class="next"><div class="k">{t[8]}</div><a class="more" data-event="article" href="{article}">{title} <span aria-hidden="true">↗</span></a><a class="read" data-event="article" href="{article}">{t[9]} →</a></section></main>
<footer class="end"><p>{t[15]} <a href="{ansa}" target="_blank" rel="noopener noreferrer">ANSA</a>.</p><a id="direct" href="{route}originale.mp4">{t[11]} · 22 MB</a><a data-event="news" href="{pre}/notizie/">{t[24]} →</a></footer></div></body></html>'''
 out=P/path.strip('/');out.mkdir(exist_ok=True,parents=True);(out/'index.html').write_text(body)
 assert 'undefined' not in body and ansa.startswith('https://www.ansa.it/')
 label=f'{t[22]} · ¡Papi, son bombas! · 0:35'
 insert(d/'index.html','<a data-cuba-home="true"',f'<a class="site-reading-link" href="{path}">▶ {label}</a>')
 insert(d/'notizie/index.html','<section id="usa-cuba"',f'<aside style="margin:1em 0 1.6em"><a href="{path}" style="display:flex;align-items:center;gap:1rem;color:#122c39;background:#f6f1e7;border-block:1px solid #c5c5b6;padding:12px;text-decoration:none"><img style="object-fit:cover;width:86px;height:92px" src="{poster}" width="86" height="92" alt="{t[20]}" loading="lazy"><span><b style="font:700 12px system-ui;text-transform:uppercase;color:#9b3925">{t[0]} · 0:35</b><strong lang="es" style="display:block;font:700 clamp(1.2rem,3vw,1.7rem) Georgia;margin:.22em 0">¡Papi, son bombas!</strong><span style="text-decoration:underline">▶ {t[3]}</span></span></a></aside>')
 insert(journal,'<div class="links">',f'<aside style="margin-block:1.6rem;padding:1rem;border-block:1px solid #879798"><a href="{path}">▶ {label}</a></aside>')
 insert(d/'feed.xml','<!--/c28-->',f'<item><title>{hd}</title><link>{url}</link><guid isPermaLink="true">{url}</guid><pubDate>Mon, 28 Dec 2026 12:30:00 GMT</pubDate><description>{t[2]}</description><category>{t[22]}</category></item>')
 assert etree.parse(str(d/'feed.xml')).xpath('count(//item[link=$url])',url=url)==1
 assert len(html.fromstring(body).xpath('//video//track'))==5
insert(P/'sitemap.xml','</urlset>',''.join(f'<url><loc>{root+v}</loc><lastmod>2026-12-28</lastmod></url>' for v in video.values()))
etree.parse(str(P/'sitemap.xml'))
