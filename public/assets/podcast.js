(() => {
'use strict';
const form=document.querySelector('.podcast-filters');
if(!form)return;
const language=document.querySelector('#podcast-language'),kind=document.querySelector('#podcast-kind');
const cards=[...document.querySelectorAll('.podcast-card')],audios=[...document.querySelectorAll('.podcast-card audio')];
const count=document.querySelector('#podcast-count'),empty=document.querySelector('#podcast-empty');
const labels=JSON.parse(document.querySelector('#podcast-ui').textContent);
const languages=['all',...new Set(cards.map(c=>c.dataset.audioLanguage))],kinds=['all','notizie','cultura'];
function update(changeURL=true){
 let total=0;
 for(const card of cards){const show=(language.value==='all'||card.dataset.audioLanguage===language.value)&&(kind.value==='all'||card.dataset.kind===kind.value);card.hidden=!show;if(show)total++;else card.querySelector('audio').pause();}
 count.textContent=labels.countPrefix?labels.countPrefix+': '+total:total+' '+labels.count;empty.hidden=total!==0;
 if(changeURL){const u=new URL(location.href);u.hash='';for(const [key,value] of [['audio',language.value],['kind',kind.value]]){if(value==='all')u.searchParams.delete(key);else u.searchParams.set(key,value)}history.replaceState(null,'',u.pathname+u.search+u.hash);}
}
function restore(){const p=new URLSearchParams(location.search);language.value=languages.includes(p.get('audio'))?p.get('audio'):'all';kind.value=kinds.includes(p.get('kind'))?p.get('kind'):'all';
 // A shared episode anchor always makes that recording visible, even if old filters conflict.
 const selected=cards.find(c=>'#'+c.id===location.hash);if(selected){language.value=selected.dataset.audioLanguage;kind.value=selected.dataset.kind;}update(false);}
form.hidden=false;restore();form.addEventListener('change',()=>update());form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',e=>{e.preventDefault();language.value='all';kind.value='all';const u=new URL(location.href);u.hash='';history.replaceState(null,'',u.pathname+u.search);update();});
window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);
for(const audio of audios){const card=audio.closest('.podcast-card');audio.addEventListener('play',()=>{for(const other of audios)if(other!==audio)other.pause();card.classList.add('is-playing');});for(const event of ['pause','ended'])audio.addEventListener(event,()=>card.classList.remove('is-playing'));}
// Store the chosen interface language only. It never changes the recording's language.
for(const link of document.querySelectorAll('[data-podcast-language]'))link.addEventListener('click',()=>{const u=new URL(link.href,location.origin),current=new URL(location.href);for(const key of ['audio','kind']){if(current.searchParams.has(key))u.searchParams.set(key,current.searchParams.get(key))}u.hash=current.hash;link.href=u.pathname+u.search+u.hash;try{localStorage.setItem('terzosguardo-language',link.dataset.podcastLanguage)}catch(_){};});
})();
