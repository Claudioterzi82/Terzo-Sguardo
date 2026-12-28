from pathlib import Path as P
from lxml import html,etree
import re,json,subprocess,hashlib
root=P('public')
S=P(__file__).parent
from chapters import chapter_set
updates=chapter_set()
record=json.loads((S/'episodes.json').read_text())
def doc(path):
 return html.fromstring((root/path.strip('/')/'index.html').read_text())
assert len(record)==len(set(x['sha256'] for x in record))==5
for m in record:
 l=m['language'];p='' if l=='it' else '/'+l
 a=m['article']; d=doc(a);u='https://terzosguardo.com'+a
 assert doc(p).xpath('//div[@class="site-reading-updates"]/a[1]/@href')==[a]
 assert doc(p+'/notizie/').xpath('//main/section[1]//a[1]/@href')[0]==a
 assert doc(p+'/notizie/').xpath('//main/section[@id="usa-cuba"]//a/@href')[0]==p+'/notizie/usa-cuba/'
 assert etree.parse(str(root/(p+'/feed.xml').lstrip('/'))).findtext('./channel/item/link')==u
 assert d.get('lang')==l and d.xpath('//link[@rel="canonical"]/@href')==[u]
 assert d.xpath('//h1/text()')==[m['title']]
 assert len(d.xpath('//audio[@controls and @preload="none" and not(@autoplay)]'))==len(updates)+1==len(d.xpath('//audio'))
 assert d.xpath('//audio/@src')==d.xpath('//a[@download]/@href')==[m['url']+'?v='+m['sha256'][:10]]+[x[4][l][3] for x in updates]
 assert len(d.xpath('//@id'))==len(set(d.xpath('//@id')))
 assert d.xpath('//meta[@property="article:modified_time"]/@content')==[updates[0][1]]
 for key,stamp,hour,refs,translations in updates:
  title,pars,speech,clip,duration=translations[l]
  sec=d.xpath('//section[@id=$k]',k=key)
  assert len(sec)==1 and sec[0].xpath('./h2/text()')==[title]
  assert sec[0].xpath('.//audio/@src')==[clip]
  assert sec[0].xpath('.//a[@data-share]/@href')==[u+'#'+key]
  assert len(sec[0].xpath('.//ol/li'))==len(refs)
  assert d.xpath('//a[@class="ts-jump"]/@href').count('#'+key)==1
  assert sec[0].xpath('.//details[@class="ts-words"]/p/text()')==[s for s in speech if s.strip()]
  subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(root/clip.split('?')[0].lstrip('/')),'-f','null','-'],check=True)
 assert doc(p+'/notizie/').xpath('//section[@id="cuba-28"]//a/@href')[-1]==a+'#'+updates[0][0]
 assert d.xpath('//a[@aria-current="page"]/@href')==[a]
 assert len(d.xpath('//article//tr'))==3 and len(d.xpath('//article//h2'))>=6
 assert d.xpath('//img/@alt')[0] and len(d.xpath('//article//p'))>=18
 for url in d.xpath('//@href|//@src'):
  if url.startswith('/'):
   f=root/url.split('?')[0].lstrip('/')
   if f.is_dir():f=f/'index.html'
   assert f.is_file(),url
 assert m['recordingKind']=='discussion' and m['voiceProvider']=='Sound'
 assert d.xpath('//article//a[@href=$url]',url=p+'/notizie/usa-cuba/')
 assert len(d.xpath('//ol/li'))>=16 and '2017' in d.text_content()
 assert not re.search(r'Brier|0[.,]7225|15\s*%|5/9|1[., ]?626 MW', d.text_content(), re.I)
 assert len(d.xpath('//table//th'))==3 and len(d.xpath('//table//td'))==3
 assert '15%' in doc(p+'/notizie/usa-cuba/').text_content().replace(' ','').replace('\u202f','').replace('\xa0','')
 subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(root/m['url'].lstrip('/')),'-f','null','-'],check=True)
 print('PASS',l,a,m['duration'],m['size'])
print('PASS five full editions, links, audio playback decoding, frozen forecast and RSS')
