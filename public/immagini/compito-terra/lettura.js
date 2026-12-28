
(function(){
 const q=s=>document.querySelector(s), menu=q('#index'), bar=q('#progress');
 function progress(){
   const length=document.documentElement.scrollHeight-window.innerHeight;
   bar.style.transform='scaleX('+Math.max(0,Math.min(1,window.scrollY/Math.max(1,length)))+')';
 }
 window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress);progress();
 document.addEventListener('click',e=>{
   if(!menu.contains(e.target)||e.target.closest('a')) menu.open=false;
 });
 document.addEventListener('keydown',e=>{
   if(menu.open&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}
 });
 const dialog=q('#viewer');
 if(typeof dialog.showModal!=='function') return;
 const figures=Array.from(document.querySelectorAll('.opera')), img=q('#large'), stage=q('#stage'), count=q('.tools output');
 let current=0,scale=1,opener;
 function zoom(value){
   const src=figures[current].querySelector('img'),w=+src.getAttribute('width'),h=+src.getAttribute('height');
   const x=(stage.scrollLeft+stage.clientWidth/2)/Math.max(1,stage.scrollWidth);
   const y=(stage.scrollTop+stage.clientHeight/2)/Math.max(1,stage.scrollHeight);
   const fit=Math.min(stage.clientWidth/w,stage.clientHeight/h);
   scale=Math.max(1,Math.min(6,value));
   img.style.width=Math.floor(fit*w*scale)+'px';img.style.height=Math.floor(fit*h*scale)+'px';
   img.classList.toggle('big',scale>1);
   stage.scrollLeft=stage.scrollWidth*x-stage.clientWidth/2;stage.scrollTop=stage.scrollHeight*y-stage.clientHeight/2;
   q('#minus').disabled=scale<=1;q('#plus').disabled=scale>=6;
 }
 function show(i){
   current=(i+figures.length)%figures.length;
   const figure=figures[current],src=figure.querySelector('img');
   count.textContent=(current+1)+' / '+figures.length;
   img.src=src.src;img.alt=src.alt;
   q('#detail').textContent=figure.querySelector('.dida').textContent;
   if(!dialog.open){document.documentElement.style.overflow='hidden';dialog.showModal()}
   zoom(1);
 }
 figures.forEach((f,i)=>{
   const btn=f.querySelector('button');btn.hidden=false;
   f.querySelector('img').addEventListener('click',()=>{opener=btn;show(i)});
   btn.addEventListener('click',()=>{opener=btn;show(i)});
 });
 q('#close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{
   document.documentElement.style.overflow='';img.removeAttribute('src');
   if(opener)opener.focus({preventScroll:true});
 });
 q('#prev').onclick=()=>show(current-1);q('#next').onclick=()=>show(current+1);
 q('#plus').onclick=()=>zoom(scale*1.6);q('#minus').onclick=()=>zoom(scale/1.6);
 q('#fit').onclick=()=>zoom(1);img.onclick=()=>zoom(scale===1?2.6:1);
 window.addEventListener('resize',()=>{if(dialog.open)zoom(scale)});
 dialog.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.key==='+'||e.key==='=')zoom(scale*1.6);
   else if(e.key==='-')zoom(scale/1.6);
   else if(e.key==='0')zoom(1);
   else if(scale===1&&e.key==='ArrowLeft')show(current-1);
   else if(scale===1&&e.key==='ArrowRight')show(current+1);
   else return;
   e.preventDefault();
 });
})();