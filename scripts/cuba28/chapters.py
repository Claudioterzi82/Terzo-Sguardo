"""Append multilingual updates without editing the original story or audio."""
from pathlib import Path
from html import escape as esc
from datetime import datetime
from zoneinfo import ZoneInfo
import re, json, hashlib, subprocess

HERE=Path(__file__).resolve().parent
# These labels are shared between all chapters, not part of the article text.
UI={
 'it':('Aggiornamento','Ascolta solo l’aggiunta','Trascrizione','Fonti del capitolo','Link al capitolo','Bruxelles','Torna all’inizio','Copia link','Link copiato'),
 'en':('Update','Listen to this update','Transcript','Sources for this update','Link to this update','Brussels','Back to the top','Copy link','Link copied'),
 'fr':('Mise à jour','Écouter le complément','Transcription','Sources du complément','Lien vers ce complément','Bruxelles','Retour en haut','Copier le lien','Lien copié'),
 'es':('Actualización','Escuchar solo la actualización','Transcripción','Fuentes de la actualización','Enlace a la actualización','Bruselas','Volver al inicio','Copiar enlace','Enlace copiado'),
 'ru':('Обновление','Слушать дополнение','Расшифровка','Источники дополнения','Ссылка на дополнение','Брюссель','К началу','Копировать ссылку','Ссылка скопирована')
}

def chapter_set(folder=HERE/'chapters',media='/ascolto/cuba28'):
    """Each folder is independent. Only a completed set of five editions can go live."""
    data=[]
    for c in sorted(folder.iterdir()):
        if not c.is_dir() or c.name.startswith('.'): continue
        key=c.name
        if not re.fullmatch('[a-z][a-z0-9-]+',key): raise ValueError(key)
        stamp=(c/'utc.txt').read_text().strip()
        dt=datetime.fromisoformat(stamp)
        if dt.tzinfo is None: raise ValueError('Include UTC offset')
        published=dt.astimezone(ZoneInfo('Europe/Brussels')).strftime('%d.%m.%Y · %H:%M')
        refs=json.loads((c/'sources.json').read_text())
        assert refs and all(re.fullmatch('[a-z0-9-]+',tag) and label and url.startswith('https://') for tag,(label,url) in refs.items())
        edition={}
        for lang in UI:
            title,*pars=(c/(lang+'.txt')).read_text().strip().splitlines()
            trans=(c/(lang+'.speech')).read_text().strip().splitlines()
            url=f'{media}/{key}/{lang}.mp3'
            src=Path('public')/url.lstrip('/')
            sha=hashlib.sha256(src.read_bytes()).hexdigest()
            duration=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(src)])))
            assert title and len(pars)>0 and sum(map(len,trans))>70 and duration>5
            assert set(re.findall(r'\[([a-z0-9-]+)\]',' '.join(pars)))==set(refs), (lang,key)
            edition[lang]=(title,pars,trans,url+'?v='+sha[:10],f'{duration//60}:{duration%60:02d}')
        assert len({item[3].split('=')[-1] for item in edition.values()})==len(UI)
        data.append((key,stamp,published,refs,edition))
    return sorted(data,key=lambda row: datetime.fromisoformat(row[1]),reverse=True)

def render_chapters(data,l,base,player_note,download):
    if not data: return ('','','')
    update,listen,transcript,sources,permalink,city,top,copy,copied=UI[l]
    menu=[];sections=[]
    for key,stamp,printed,refs,edition in data:
        title,pars,trans,audio,duration=edition[l]
        def prose(line):
            def cite(m):
                tag=m[1]
                label,link=refs[tag]
                i=list(refs).index(tag)+1
                return f'<sup><a href="{esc(link)}" aria-label="{esc(label)}" title="{esc(label)}">[{i}]</a></sup>'
            rich=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',esc(line))
            return '<p>'+re.sub(r'\[([a-z0-9-]+)\]',cite,rich)+'</p>'
        clock=f'<time datetime="{esc(stamp)}">{printed} {city}</time>'
        menu.append(f'<a class="ts-jump" href="#{key}"><span>{update} · {clock}</span><b>{esc(title)}</b><small>{listen} · {duration}</small></a>')
        refshtml=''.join(f'<li><a href="{esc(url)}">{esc(label)}</a></li>' for label,url in refs.values())
        text=''.join(f'<p>{esc(s)}</p>' for s in trans if s.strip())
        sections.append(f"""<section id="{key}" class="ts-ep" tabindex="-1" aria-labelledby="{key}-title">
<div class="ts-clock">{update} · {clock}</div>
<h2 id="{key}-title">{esc(title)}</h2>
{prose(pars[0])}
<div class="listen"><div><strong>{listen}</strong><span>{duration}</span></div>
<audio controls preload="none" src="{audio}" aria-label="{listen} · {esc(title)}"></audio>
<div class="meta"><span>{esc(player_note)}</span><a href="{audio}" download>{esc(download)} MP3</a></div></div>
<details class="ts-words"><summary>{transcript}</summary>{text}</details>
{''.join(prose(x) for x in pars[1:] if x.strip())}
<details class="ts-ref"><summary>{sources} ({len(refs)})</summary><ol>{refshtml}</ol></details>
<div class="ts-links"><a data-share href="{esc(base)}#{key}">{permalink}</a><button type="button" hidden data-copied="{copied}">{copy}</button><a href="#top">{top}</a></div>
</section>""")
    return ''.join(menu),''.join(sections),data[0][1]
