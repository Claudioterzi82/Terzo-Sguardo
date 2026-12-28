from pathlib import Path as P
import re, json, datetime as dt, email.utils, hashlib, subprocess
from html import escape as E
from lxml import html,etree
from chapters import chapter_set,render_chapters
updates=chapter_set()
D=P('public')
S=P(__file__).parent
langs=['it','en','fr','es','ru']
dom='https://terzosguardo.com'
pref={l:'' if l=='it' else '/'+l for l in langs}
paths={l:pref[l]+'/notizie/cuba-28-dicembre-2026/' for l in langs}
t={l:dict(r.split('|',1) for r in (S/(l+'.txt')).read_text().splitlines() if r) for l in langs}
assert all(list(t[l])==list(t['it']) for l in langs)
refs=[row.split('|',1) for row in (S/'sources.txt').read_text().splitlines() if row]
stamp=(S/'time.txt').read_text().strip()
when=dt.datetime.fromisoformat(stamp)
assert when.utcoffset()==dt.timedelta(0)
img='/immagini/cuba28/terzi.png'
arti={l:t[l]['title'] for l in langs}
desc={l:t[l]['deck'] for l in langs}
meta=[]
for l in langs:
 f=D/f'ascolto/cuba28/{l}.mp3'
 sec=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(f)])))
 assert 50<sec<120
 meta.append(dict(id=l+'-cuba-20261228',recordId='cuba-20261228',language=l,kind='notizie',title=arti[l],duration=f'{sec//60}:{sec%60:02d}',date='2026-12-28',url='/'+str(f.relative_to(D)),mime='audio/mpeg',sha256=hashlib.sha256(f.read_bytes()).hexdigest(),size=f.stat().st_size,article=paths[l],image=img,descriptions=desc,articleTitles=arti,recordingKind='discussion',voiceProvider='Sound',pubDate=email.utils.format_datetime(when,usegmt=True)))
(S/'episodes.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
# The previous data supplement remains available at its original URL.
def fmt(s):
 s=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',E(s))
 return re.sub(r'\[(\d+)\]',r'<sup><a href="#s\1">[\1]</a></sup>',s)
def patch(file,anchor,content,after=False):
 s=re.sub('<!--c28-->.*?<!--/c28-->','',file.read_text(),flags=re.S)
 i=s.index(anchor)+(len(anchor) if after else 0)
 file.write_text(s[:i]+'<!--c28-->'+content+'<!--/c28-->'+s[i:])
for m in meta:
 l=m['language'];a=t[l];path=m['article'];root=pref[l];url=dom+path
 yesterday=root+'/notizie/usa-cuba/'
 news=root+'/notizie/'
 title=E(a['title']);deck=E(a['deck'])
 def e(k):return E(a[k])
 original={'it':'Articolo iniziale','en':'Original article','fr':'Article initial','es':'Artículo inicial','ru':'Исходная статья'}
 time=original[l]+' · '+e('clock').split(' · ',1)[1].format(B=(when+dt.timedelta(hours=1)).strftime('%H:%M:%S'),H=(when-dt.timedelta(hours=4)).strftime('%H:%M:%S'))
 alt=''.join(f'<link rel="alternate" hreflang="{c}" href="{dom+paths[c]}">' for c in langs)
 links=''.join(f'<a lang="{c}" hreflang="{c}" href="{paths[c]}"'+(' aria-current="page"' if c==l else '')+'>'+c.upper()+'</a>' for c in langs)
 jumps,chapters,modified=render_chapters(updates,l,url,a['audionote'],a['download'])
 assert modified and dt.datetime.fromisoformat(modified)>when
 body=f'''<!doctype html><html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Terzo Sguardo</title><meta name="description" content="{deck}"><link rel="canonical" href="{url}">{alt}
<link rel="icon" href="/favicon.svg"><link rel="alternate" type="application/rss+xml" href="{root}/feed.xml" title="Terzo Sguardo">
<meta property="og:type" content="article"><meta property="og:title" content="{title}"><meta property="og:description" content="{deck}"><meta property="og:url" content="{url}"><meta property="og:image" content="{dom+img}"><meta property="article:published_time" content="2026-12-28T08:32:16+00:00"><meta property="article:modified_time" content="{modified}">
<style>{(S/'article.css').read_text()}{(S/'chapters.css').read_text()}</style></head><body><div class="frame" id="top">
<header><a href="{root}/">Terzo Sguardo</a><nav><a href="{news}">{e("news")}</a>{links}</nav></header>
<main><div class="kicker"><span>{e("news")} · 02 · {e("date")}</span><time class="time" datetime="{stamp}">{time}</time></div>
<div class="grid"><div><h1>{title}</h1><p class="deck">{deck}</p><p class="by">{e("by")}</p>
<div class="listen" id="podcast"><div><strong>{e("audio")}</strong><span>{m['duration']}</span></div>
<audio controls preload="none" src="{m["url"]}?v={m["sha256"][:10]}" aria-label="{e("audio")}"></audio><div class="meta"><span>{e("audionote")}</span><a download href="{m["url"]}?v={m["sha256"][:10]}">{e("download")} MP3</a></div></div>{jumps}</div>
<figure><img src="{img}" width="1536" height="1024" alt="{e("alt")}"><figcaption>{e("cap")}</figcaption></figure></div>
<article>
<p class="lead">{fmt(a['lead'])}</p><p>{fmt(a['local'])}</p><p><strong>{fmt(a['reply'])}</strong></p>'''
 for k in list(a)[list(a).index('h1'):list(a).index('sources')]:
  if k=='h2':body+=chapters
  v=fmt(a[k])
  if k.startswith('h'):body+=f'<h2>{v}</h2>'
  elif k in ['pull','end']:body+=f'<blockquote>{v}</blockquote>'
  elif k=='r1':
   body+='<table><tbody>'
   for n in range(1,4):
    body+=f'<tr><th scope="row">{e("r"+str(n))}</th><td>{e("s"+str(n))}</td></tr>'
   body+='</tbody></table>'
  elif k in ['r2','r3','s1','s2','s3']:continue
  else:body+=f'<p>{v}</p>'
 body+=f'<div class="links"><a href="{yesterday}">{e("past")}</a></div><section class="docs"><h2>{e("sources")}</h2><ol>'
 for j,(name,u) in enumerate(refs,1):
  body+=f'<li id="s{j}"><a href="{E(yesterday if u=="PREVIOUS" else u)}">{E(name)}</a></li>'
 body+=f'''</ol><p class="credits">{e("credits")}</p></section></article></main>
<footer><a href="{yesterday}">{e("past")}</a><a href="{root}/podcast/">Podcast</a><a href="{news}">{e("news")}</a></footer></div><script>{(S/'chapters.js').read_text()}</script></body></html>'''
 dest=D/path.strip('/')/'index.html'
 dest.parent.mkdir(exist_ok=True,parents=True)
 dest.write_text(body)
 card=f'''<section id="cuba-28" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));align-items:center;gap:clamp(1rem,3vw,2.5rem);margin:1.3rem 0;padding:clamp(1rem,2.5vw,1.8rem);background:#122f40;color:#fff"><a href="{path}" aria-hidden="true" tabindex="-1"><img src="{img}" width="1536" height="1024" alt="" style="display:block;width:100%;height:auto"></a><div><b style="color:#ffce94">{e("date")} · 02</b><h2 style="font:700 clamp(1.8rem,3.3vw,2.8rem)/1.08 Georgia,serif;color:white;margin:.5em 0"><a href="{path}" style="color:inherit;text-decoration:none">{title}</a></h2><p style="color:white">{deck}</p><a href="{path}#podcast" style="color:#ffce94">▶ {e("audio")} · {m["duration"]}</a></div></section>'''
 latest=updates[0]
 card=card.replace('</div></section>',f'<p style="font-size:.98rem;margin:.85rem 0 0"><a style="color:white" href="{path}#{latest[0]}">{E(latest[4][l][0])} · {latest[4][l][4]}</a></p></div></section>')
 patch(D/news.strip('/')/'index.html','<section id="usa-cuba"',card)
 hp=D/root.strip('/')/'index.html'
 patch(hp,'<a data-cuba-home="true"',f'<a class="site-reading-link" href="{path}">{e("news")} · {e("short")}</a><a class="site-reading-link" href="{path}#{latest[0]}">{E(latest[4][l][0])} · {latest[4][l][4]}</a>')
 hp.write_text(re.sub(r'(<time id="site-update-time" datetime=")[^"]*">[^<]+</time>',lambda z:z[1]+modified+'">'+modified.replace('T',' ')+'</time>',hp.read_text(),count=1))
 feed=D/root.strip('/')/'feed.xml'
 patch(feed,'</atom:link>' if '</atom:link>' in feed.read_text() else '/>',f'<item><title>{title}</title><link>{url}</link><guid isPermaLink="true">{url}</guid><pubDate>{m["pubDate"]}</pubDate><description>{deck}</description><category>{e("news")}</category></item>',True)
 assert etree.parse(str(feed)).findtext('./channel/item/link')==url
 doc=html.fromstring(body)
 assert doc.xpath('//audio/@src')[0].split('?')[0]==m['url'] and len(doc.xpath('//nav/a[@hreflang]'))==5
 assert all(doc.xpath('//*[@id=$x]',x=h[1:]) for h in doc.xpath('//a/@href') if h.startswith('#'))
 assert all((D/u.lstrip('/')).exists() for u in [yesterday,img])
 assert set(map(int,re.findall(r'\[(\d+)\]',body)))==set(range(1,len(refs)+1))
 print(l,title,m['duration'],time)
patch(D/'sitemap.xml','</urlset>',''.join(f'<url><loc>{dom+path}</loc><lastmod>2026-12-28</lastmod></url>' for path in paths.values()))
etree.parse(str(D/'sitemap.xml'))

# Also refresh the complementary film, cross-links and alternate language pages.
import runpy
runpy.run_path(str(S/"video.py"))

runpy.run_path(str(S/"live.py"))
