(()=>{'use strict';let size=1;try{size=Math.min(1.4,Math.max(.9,Number(localStorage.getItem('terzosguardo-text-scale'))||1))}catch(_){}
document.documentElement.style.setProperty('--text-scale',size.toFixed(2));
document.querySelectorAll('[data-int-size]').forEach(b=>b.addEventListener('click',()=>{size=b.dataset.intSize==='reset'?1:Math.min(1.4,Math.max(.9,size+(b.dataset.intSize==='up'?.1:-.1)));document.documentElement.style.setProperty('--text-scale',size.toFixed(2));try{localStorage.setItem('terzosguardo-text-scale',String(size))}catch(_){}}));
document.querySelector('[data-int-print]')?.addEventListener('click',()=>print());
if(!document.querySelector('[data-int-archive-form]'))document.querySelector('[data-int-filter]')?.addEventListener('input',e=>{const q=e.target.value.toLocaleLowerCase();document.querySelectorAll('[data-int-archive] li').forEach(li=>{li.hidden=!li.textContent.toLocaleLowerCase().includes(q)})});
// The archive keeps one set of records; the optional full-text index is loaded only on interaction.
const archiveForm=document.querySelector('[data-int-archive-form]');
if(archiveForm){
 const list=document.querySelector('[data-int-archive]'),result=document.querySelector('[data-int-result]'),empty=document.querySelector('[data-int-empty]');
 const query=archiveForm.elements.namedItem('q'),kind=archiveForm.elements.namedItem('kind'),order=archiveForm.elements.namedItem('order');
 const locale=['en','fr','es','ru'].includes(document.documentElement.lang)?document.documentElement.lang:'en';
 const messages={en:{count:'results',loading:'Loading full-text search…',fallback:'Full-text search unavailable. Searching titles and visible descriptions.'},fr:{count:'résultats',loading:'Chargement de la recherche dans les textes…',fallback:'Recherche dans les textes indisponible. Recherche dans les titres et descriptions visibles.'},es:{count:'resultados',loading:'Cargando la búsqueda en los textos…',fallback:'Búsqueda en los textos no disponible. Se buscan títulos y descripciones visibles.'},ru:{count:'результатов',loading:'Загрузка поиска по текстам…',fallback:'Поиск по полным текстам недоступен. Поиск выполняется по заголовкам и видимым описаниям.'}}[locale];
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase(locale).trim();
 const records=list?[...list.querySelectorAll('li[data-record]')].map((node,index)=>({node,index,id:node.dataset.record,title:node.dataset.title||node.textContent,search:norm((node.dataset.title||'')+' '+node.textContent),date:node.dataset.date||'',number:Number(node.dataset.number)||0,kind:node.dataset.kind||''})):[];
 const previews=new Map([...document.querySelectorAll('[data-int-preview]')].map(node=>[node.dataset.intPreview,node]));
 const collator=new Intl.Collator(locale,{sensitivity:'base',numeric:true});let indexMap=null,indexPromise=null,indexState='idle',lastSort=null;
 const params=new URLSearchParams(location.search);
 if(query)query.value=params.get('q')||'';
 if(kind)kind.value=['notizie','cultura'].includes(params.get('kind'))?params.get('kind'):'';
 if(order)order.value=['title','number'].includes(params.get('order'))?params.get('order'):'recent';
 function persist(){const u=new URL(location.href);for(const [key,value] of [['q',query?.value.trim()||''],['kind',kind?.value||''],['order',order?.value==='recent'?'':order?.value||'']]){value?u.searchParams.set(key,value):u.searchParams.delete(key)}history.replaceState(null,'',u.pathname+u.search+u.hash)}
 function filter(save=true){
  const q=norm(query?.value),selectedKind=kind?.value||'',sort=order?.value||'recent';let count=0;
  const sorted=records.slice().sort((a,b)=>{let diff=sort==='title'?collator.compare(a.title,b.title):sort==='number'?(a.number||Infinity)-(b.number||Infinity):(b.date.localeCompare(a.date)||(Number(b.id==='angelo-caduto')-Number(a.id==='angelo-caduto'))||(b.number-a.number));return diff||collator.compare(a.title,b.title)||a.index-b.index});
  for(const r of sorted){const text=indexMap?.has(r.id)?r.search+' '+indexMap.get(r.id):r.search;r.node.hidden=!!((selectedKind&&r.kind!==selectedKind)||(q&&!text.includes(q)));if(!r.node.hidden)count++;if(lastSort!==sort)list.appendChild(r.node);const preview=previews.get(r.id);if(preview){preview.hidden=r.node.hidden;if(lastSort!==sort)preview.parentElement.appendChild(preview)}}lastSort=sort;
  if(result)result.textContent=count+' '+messages.count+(q&&indexState==='loading'?' · '+messages.loading:q&&indexState==='failed'?' · '+messages.fallback:'');
  if(empty)empty.hidden=count!==0;
  if(save)persist();
 }
 async function loadIndex(){
  if(!query?.value.trim())return;if(indexPromise)return indexPromise;
  indexState='loading';filter(false);
  indexPromise=(async()=>{try{const url=new URL(archiveForm.dataset.index,location.href);if(!archiveForm.dataset.index||url.origin!==location.origin)throw Error('Invalid archive index');const response=await fetch(url.href);if(!response.ok)throw Error('Archive index unavailable');const rows=await response.json();if(!Array.isArray(rows)||rows.some(r=>!r||typeof r.id!=='string'||typeof r.searchText!=='string'))throw Error('Invalid archive index');let originals=[];if(archiveForm.dataset.originalIndex){const originalURL=new URL(archiveForm.dataset.originalIndex==='/catalogo.json'?'/search-index.json':archiveForm.dataset.originalIndex,location.href);if(originalURL.origin!==location.origin)throw Error('Invalid original index');const originalResponse=await fetch(originalURL.href);if(!originalResponse.ok)throw Error('Original index unavailable');originals=await originalResponse.json();if(!Array.isArray(originals))throw Error('Invalid original records')}indexMap=new Map(originals.map(r=>[r.id,norm([r.title,r.description,r.searchText].join(' '))]));rows.forEach(r=>indexMap.set(r.id,norm(r.searchText)));indexState='ready'}catch(_){indexState='failed'}filter(false)})();
  return indexPromise;
 }
 
 archiveForm.addEventListener('submit',e=>{e.preventDefault();filter();loadIndex()});
 query?.addEventListener('input',()=>{filter();loadIndex()});
 kind?.addEventListener('change',()=>filter());order?.addEventListener('change',()=>filter());
 archiveForm.addEventListener('reset',e=>{e.preventDefault();if(query)query.value='';if(kind)kind.value='';if(order)order.value='recent';filter()});
 filter(false);if(query?.value.trim())loadIndex();
}

const share=document.querySelector('[data-int-share]');share?.addEventListener('click',async()=>{const status=document.querySelector('[data-int-status]');try{await navigator.clipboard.writeText(location.href);status.textContent=share.dataset.copied}catch(_){status.textContent=share.dataset.failed}});
const dialog=document.querySelector('#image-zoom');if(dialog&&typeof dialog.showModal==='function'){const view=dialog.querySelector('img'),caption=dialog.querySelector('.zoom-caption');let last;document.querySelectorAll('.article-body img').forEach(img=>{img.tabIndex=0;img.setAttribute('role','button');const open=()=>{last=img;view.src=img.dataset.originalSrc||img.currentSrc||img.src;view.alt=img.alt;caption.textContent=img.closest('figure')?.querySelector('figcaption')?.textContent||img.alt;const frame=view.closest('.editorial-zoom-frame');if(frame){img.dataset.editorialSignature==='terzi'?frame.setAttribute('data-editorial-signature','terzi'):frame.removeAttribute('data-editorial-signature')}dialog.showModal()};img.addEventListener('click',open);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})});dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{view.removeAttribute('src');view.closest('.editorial-zoom-frame')?.removeAttribute('data-editorial-signature');last?.focus()})}
})();

(()=>{const a=document.querySelector('#episode-audio'),b=document.querySelector('[data-int-audio-toggle]'),s=document.querySelector('[data-int-audio-status]');if(!a||!b)return;const update=()=>{b.setAttribute('aria-pressed',String(!a.paused));b.setAttribute('aria-label',a.paused?'Play English audio':'Pause English audio');b.innerHTML=a.paused?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 6 27 16 11 26Z" fill="currentColor"/></svg>':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 6h5v20H9zm9 0h5v20h-5z" fill="currentColor"/></svg>';s.textContent=a.paused?'Paused.':'Playing in English.'};b.addEventListener('click',async()=>{try{a.paused?await a.play():a.pause()}catch(e){s.textContent='Playback unavailable. Try the direct audio link.'}});a.addEventListener('play',update);a.addEventListener('pause',update);document.querySelector('[data-int-copy-audio]')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(a.src);s.textContent='Audio link copied.'}catch(e){s.textContent='Open the audio link to copy its address.'}})})();
