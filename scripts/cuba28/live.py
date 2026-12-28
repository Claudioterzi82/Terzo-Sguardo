from pathlib import Path as P
from lxml import html,etree
from html import escape as esc
import re
s=P(__file__).resolve().parent
root=P('public')
base='https://cuba-al-dia-francia.npn8km6jm7.chatgpt.site'
origin='https://terzosguardo.com'
dialects={
'it':('Cuba in diretta','L’articolo di oggi','Apri il sito completo','Le notizie, la mappa, le radio e le televisioni di Cuba.','Il punto di Raffaello','Il 28 dicembre Pechino ha poi pubblicato la sua posizione.','Comunicato del ministero degli Esteri cinese'),
'es':('Cuba en directo','El artículo de hoy','Abrir el sitio completo','Noticias, mapa, radio y televisión de Cuba.','El punto de Raffaello','Pekín publicó después su posición el 28 de diciembre.','Comunicado del Ministerio de Asuntos Exteriores de China'),
'fr':('Cuba en direct','L’article du jour','Ouvrir le site complet','Actualités, carte, radios et télévisions de Cuba.','Le point de Raffaello','Pékin a ensuite publié sa position le 28 décembre.','Communiqué du ministère chinois des Affaires étrangères'),
'en':('Cuba live','Today’s article','Open the full site','News, map, radio and TV from Cuba.','Raffaello’s briefing','Beijing later issued a statement on 28 December.','Chinese Foreign Ministry statement'),
'ru':('Куба в прямом эфире','Статья дня','Открыть весь сайт','Новости, карта, радио и телевидение Кубы.','Взгляд Раффаэлло','Позднее, 28 декабря, Пекин опубликовал заявление.','Заявление МИД Китая')}
def strip(x):return re.sub('<!--tsdesk-->.*?<!--/tsdesk-->','',x,flags=re.S)
def mark(x):return '<!--tsdesk-->'+x+'<!--/tsdesk-->'
def route(l):return ('' if l=='it' else '/'+l)+'/notizie/cuba-in-diretta/'
campaign={'it': {'home': '601FAED21A', 'notizie': '11ABC3225C', 'articolo': '4CFD649BCD', 'diretta': '30D5E50F33', 'finestra': '24762C460A'}, 'en': {'home': 'BF66D57F9D', 'notizie': 'AF96885605', 'articolo': '96EE6660EA', 'diretta': '0DE2B63644', 'finestra': 'DDCC7B637B'}, 'fr': {'home': 'CA2AE8EBDC', 'notizie': 'A44BBFCF2C', 'articolo': '5B80E3523F', 'diretta': 'E38481AC5E', 'finestra': 'C326D8B8D8'}, 'es': {'home': '6C4EE20F7B', 'notizie': '392FEF17A0', 'articolo': 'E82F8E2F72', 'diretta': '5BD6FEDA77', 'finestra': '2C7291F01C'}, 'ru': {'home': '3712EFDE32', 'notizie': '65244B6833', 'articolo': '1A166BBD1D', 'diretta': '92E38FDAD4', 'finestra': '67BFD3FA87'}}
alt=''.join(f'<link rel="alternate" hreflang="{l}" href="{origin}{route(l)}">' for l in dialects)
column=(s/'desk.js').read_text().replace('</script','<\\/script')
for lang,(title,today,external,desc,read,update,release) in dialects.items():
 pre='' if lang=='it' else '/'+lang
 news=pre+'/notizie/'
 post=news+'cuba-28-dicembre-2026/'
 dest=route(lang)
 def public(placement):
  return esc(base+'/ultima-hora?lang='+(lang if placement in ['finestra','diretta'] else 'es')+'&src=web&r='+campaign[lang][placement])
 live=public('finestra')
 esLabel='Cuba en español' if lang!='es' else 'Abrir en español'
 jump=lambda placement:f'<a href="{public(placement)}" target="_blank" rel="noopener noreferrer" lang="es" style="font:700 1rem Arial;color:inherit;text-decoration:underline;text-underline-offset:3px">{esLabel} ↗</a>' 
 folder=root/dest.strip('/')
 folder.mkdir(parents=True,exist_ok=True)
 languages=''.join(f'<a hreflang="{l}" lang="{l}" href="{route(l)}"'+(' aria-current="page"' if l==lang else '')+'>'+l.upper()+'</a>' for l in dialects)
 body=f"""<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Terzo Sguardo</title><meta name="description" content="{desc} · Somos Cubanos en Francia">
<link rel="canonical" href="{origin}{dest}">{alt}<link rel="icon" href="/assets/favicon-96.png"><meta property="og:title" content="{title} · Terzo Sguardo"><meta property="og:image" content="{base}/ultima-hora.jpg">
<style>*{{box-sizing:border-box}}body{{height:100vh;height:100dvh;display:flex;flex-direction:column;margin:0;font:16px Arial,sans-serif;color:#112a40}}header,nav,.ts{{display:flex;align-items:center;gap:18px}}header{{padding:10px 4%;justify-content:space-between;flex-wrap:wrap;gap:5px 14px;border-bottom:1px solid #abc2d5}}a{{color:#123551;text-underline-offset:3px}}.ts{{font:26px Georgia;letter-spacing:-.045em;gap:6px;text-decoration:none}}.ts img{{width:36px;height:36px}}nav a{{padding:6px 3px;font:700 14px Arial}}nav{{gap:8px}}[aria-current]{{color:#a51c31}}iframe{{flex:1;min-height:0;border:0;width:100%;display:block}}.links{{display:flex;flex-wrap:wrap;gap:8px 22px;font-size:15px;line-height:1.35}}a:focus-visible{{outline:3px solid #c71b39;outline-offset:2px}}@media(max-width:810px){{header{{padding:7px 3%}}nav{{gap:4px}}.ts{{font-size:20px}}.ts img{{width:25px;height:25px}}.links{{width:100%;order:3;justify-content:space-between;font-size:14px;gap:6px}}}}@media(max-width:375px){{nav a{{padding:3px 1px}}}}</style></head>
<body><header><a href="{news}" class="ts"><img alt="" src="/assets/cube-eye-open.webp">Terzo Sguardo</a>
<div class="links"><a href="{post}">{today}</a><a href="{public('diretta')}" target="_blank" rel="noopener">{external}</a></div><nav>{languages}</nav></header>
<iframe title="{title} · Somos Cubanos en Francia" loading="eager" referrerpolicy="no-referrer" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen src="{live}"></iframe></body></html>"""
 (folder/'index.html').write_text(body)
 article=root/post.strip('/')/'index.html'
 full=strip(article.read_text())
 card=f'''<section id="raffaello" aria-label="{read}" data-endpoint="/api/raffaello" style="display:block;max-width:100%;margin:1.4rem 0 0"></section><script>{column}</script>
 <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.7em;background:#102e49;color:white;padding:1em 1.3em;margin:0 0 1.4em"><div><b style="color:white;font:700 1.25rem Georgia">{title}</b><div style="color:white;font:1rem/1.4 Arial">{desc}</div></div><a href="{dest}" style="color:#fff0b9;font:700 1rem Arial;text-decoration:underline;text-underline-offset:3px">{external}</a>{jump("articolo")}</div>'''
 assert full.count('<article>')==1
 full=full.replace('<article>',mark(card)+'<article>')
 h=re.search('<h2 id="mosca-pechino-title">.*?</h2>',full)[0]
 full=full.replace(h,h+mark(f'<p style="font-size:1rem;line-height:1.45;border-left:3px solid #c11829;padding-left:.8em">{update} <a target="_blank" rel="noopener" href="https://www.mfa.gov.cn/eng/xw/fyrbt/fyrbt/202612/t20261228_12087549.html">{release}</a>.</p>'))
 article.write_text(full)
 nd=root/news.strip('/')/'index.html'
 index=strip(nd.read_text())
 row=f'<aside style="display:flex;align-items:center;gap:10px 24px;justify-content:space-between;flex-wrap:wrap;padding:16px 20px;margin:0 0 24px;background:#edf3f8;border-left:4px solid #b61c32"><div><a style="font:700 1.5rem Georgia;color:#112f49" href="{dest}">{title}</a><div style="font:1rem/1.5 Arial;color:#1c3853">{desc}</div></div>{jump("notizie")}<a style="color:#143c5e;font:700 1rem Arial;text-decoration:underline" href="{post}#raffaello">{read}</a></aside>'
 assert index.count('<!--/c28-->')==1
 nd.write_text(index.replace('<!--/c28-->','<!--/c28-->'+mark(row)))
 hd=root/pre.strip('/')/'index.html';home=strip(hd.read_text())
 hd.write_text(home.replace('<!--/c28-->','<!--/c28-->'+mark(f'<a href="{dest}" class="site-reading-link">{title} · Somos Cubanos en Francia</a><a href="{public("home")}" target="_blank" rel="noopener noreferrer" class="site-reading-link" lang="es">{esLabel} ↗</a><a href="{post}#raffaello" class="site-reading-link">{read}</a>')))
 assert html.fromstring(full).xpath('//*[@id="raffaello"]/@data-endpoint')==['/api/raffaello']
 assert html.fromstring(body).xpath('//iframe/@src')==[base+'/ultima-hora?lang='+lang+'&src=web&r='+campaign[lang]['finestra']]
 assert full.count('id="raffaello"')==1
 print('PASS',dest,read)
sitemap=root/'sitemap.xml'
sitemap.write_text(strip(sitemap.read_text()).replace('</urlset>',mark(''.join(f'<url><loc>{origin+route(l)}</loc><lastmod>2026-12-28</lastmod></url>' for l in dialects))+'</urlset>'))
etree.parse(str(sitemap))
