(()=>{
const $=id=>document.getElementById(id),v=$('papi'),url=document.querySelector('link[rel=canonical]').href;
const lang=document.documentElement.lang, source=new URL(location.href).searchParams.get('utm_source');
const channel=['whatsapp','share','copy'].includes(source)?source:(document.referrer.startsWith(location.origin+'/')?'site':'other');
const shared=s=>url+'?utm_source='+s+'&utm_medium=share&utm_campaign=papi';
function mark(e){
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 fetch('/event/papi?l='+lang+'&c='+channel+'&e='+e,{method:'POST',headers:{'X-TS-Video':'1'},credentials:'omit',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{});
}
if(document.visibilityState==='visible')mark('open');
else document.addEventListener('visibilitychange',()=>{if(!document.hidden)mark('open')},{once:true});
for(const a of document.querySelectorAll('[data-event]'))a.addEventListener('click',()=>mark(a.dataset.event));
function play(){v.play().catch(()=>{v.controls=true})}
$('start').hidden=false;$('start').onclick=play;
$('replay').onclick=()=>{v.currentTime=0;play()};
v.addEventListener('play',()=>{$('start').hidden=$('replay').hidden=true});
v.addEventListener('playing',()=>mark('play'),{once:true});
v.addEventListener('ended',()=>{$('replay').hidden=false});
v.addEventListener('ended',()=>mark('end'),{once:true});
function onerror(){if(!v.dataset.retry){v.dataset.retry='1';v.src=$('direct').href;v.load();return}$('err').hidden=false;$('start').hidden=true}
v.addEventListener('error',onerror);if(v.error)onerror();
const copy=$('copy'),saved=$('copytext'),original=saved.textContent;
copy.onclick=async()=>{try{await navigator.clipboard.writeText(shared('copy'));mark('copy');saved.textContent=copy.dataset.done;setTimeout(()=>saved.textContent=original,2000)}
catch{const input=$('manual');input.hidden=false;input.value=shared('copy');input.select()}};
if(navigator.share){$('share').hidden=false;$('share').onclick=async()=>{try{await navigator.share({title:document.title,text:$('share').dataset.msg,url:shared('share')});mark('share')}catch(e){if(e.name!=='AbortError')copy.click()}}}
})();
