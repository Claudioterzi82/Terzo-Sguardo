(()=>{'use strict';const config=document.querySelector('[data-disc-sleeves]');if(!config)return;let fetched;
const dictionary=()=>fetched??=(fetch('/assets/catalogo-schede-v1.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).catch(e=>{fetched=null;throw e;}));
const element=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const allowed=/^(?:\/cultura\/saint-germain\/quel-che-vi-lascio-copertina\.png|https:\/\/cdn[12]\.suno\.ai\/[a-zA-Z0-9._/-]+\.(?:png|webp|jpe?g))$/;
async function sleeve(track){
 if(!track.open||track.dataset.sleeve==='loading'||track.dataset.sleeve==='ready')return;const slot=track.querySelector(':scope > .track-body > [data-song]');if(!slot)return;
 track.dataset.sleeve='loading';try{const x=(await dictionary())[slot.dataset.song];if(!x||!track.open){delete track.dataset.sleeve;return}
 const frame=element('div','disc-entry-sleeve');const image=element('div','disc-entry-art');const decoration=element('div','disc-entry-inner');
 if(allowed.test(x.cover||'')){const a=element('img');a.src=x.cover;a.alt='';a.width=300;a.height=300;a.loading='lazy';a.decoding='async';image.append(a);a.addEventListener('error',()=>{a.hidden=true},{once:true})}
 decoration.append(element('p','eyebrow',config.dataset.series),element('h3',null,x.title));frame.append(image,decoration);slot.parentElement.insertBefore(frame,slot);
 if(x.lyrics){const details=element('details','disc-lyrics');details.open=true;details.append(element('summary',null,config.dataset.read),element('div','disc-lyrics-text',x.lyrics));slot.parentElement.append(details);}
 else{const a=element('a','disc-lyrics-missing',config.dataset.source);a.href='https://suno.com/song/'+slot.dataset.song;a.target='_blank';a.rel='noopener noreferrer';slot.parentElement.append(a);}
 track.dataset.sleeve='ready'
 }catch(e){delete track.dataset.sleeve}}
const tracks=[...document.querySelectorAll('details.track')];tracks.forEach(t=>{t.addEventListener('toggle',()=>sleeve(t));if(t.open)sleeve(t);});
})();
