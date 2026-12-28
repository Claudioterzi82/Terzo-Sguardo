"""Publish new episodes without rewriting existing cards, anchors or recordings."""
from pathlib import Path
import hashlib,sys,subprocess,json,re
from xml.etree import ElementTree as ET
S=Path(__file__).resolve().parent
sys.path.insert(0,str(S.parent))
from podcast_pages import registry, LANGS, prefix, page, PUBLIC, COUNT_PREFIX
records=registry()
fresh=[r for r in records if r['recordId'] in ('cuba-20261228',)]
old=[r for r in records if r not in fresh]
assert len(fresh)==5 and len(old)==(18 if (S.parent/'compito-terra/episodes.json').exists() else 13)
catalog=PUBLIC/'podcast/catalog.json'
assert old==[r for r in json.loads(catalog.read_text()) if r['recordId'] not in ('cuba-20261228',)]
catalog.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
for l in LANGS:
 dest=PUBLIC/prefix(l).lstrip('/')/'podcast'/'index.html'
 body=dest.read_text()
 extract=r'<article class="podcast-card" id="[a-z]{2}-cuba-20261228" .*?</article>'
 matches=re.findall(extract,page(l,records),re.S)
 assert len(matches)==len(fresh)
 body=re.sub(extract,'',body,flags=re.S)
 anchor=body.index('<article class="podcast-card"',body.index('id="episodes"'))
 after=body[:anchor]+''.join(matches)+body[anchor:]
 after=re.sub(re.escape(COUNT_PREFIX[l])+r': [0-9]+</output>',COUNT_PREFIX[l]+': '+str(len(records))+'</output>',after)
 assert after.count('class="podcast-card"')==len(records)
 dest.write_text(after)
