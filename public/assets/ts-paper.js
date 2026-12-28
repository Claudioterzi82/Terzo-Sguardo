(() => {
 'use strict';
 const root=document.querySelector('.ts-paper');if(!root)return;
 const q=s=>root.querySelector(s), view=q('.ts-paper-viewport'), world=q('.ts-paper-world'), m=window.paperMath;
 if(!view||!world||!m)return;
 let st={x:0,y:0,s:1}, prior=null, linear=false, shortClickUntil=0, gesture=null;
 const points=new Map();
 const size=()=>[view.clientWidth,view.clientHeight,world.offsetWidth,world.offsetHeight];
 function draw(){st=m.clamp(st,...size());world.style.transform=`translate(${st.x}px,${st.y}px) scale(${st.s})`;q('[data-level]').textContent=Math.round(st.s*100)+'%';}
 function fit(){prior=null;q('[data-back]').hidden=true;st=m.fit(...size());draw();}
 function zoom(f,x=view.clientWidth/2,y=view.clientHeight/2){st=m.zoomAt(st,Math.min(3,Math.max(.08,st.s*f)),x,y);draw();}
 function announce(s){q('.ts-paper-sr').textContent=s;}
 function setLinear(value){linear=value;root.classList.toggle('linear',value);q('[data-linear-toggle]').setAttribute('aria-pressed',String(value));q('[data-linear-toggle]').textContent=value?root.dataset.paper:root.dataset.linear;for(const b of root.querySelectorAll('[data-plus],[data-minus],[data-fit],[data-back],[data-focus]'))b.disabled=value;if(value)world.style.transform='';else fit();}
 function focusCard(button){const card=world.querySelector(`[data-story="${button.dataset.focus}"]`),a=card.getBoundingClientRect(),v=view.getBoundingClientRect();
  prior={st:{...st},button};q('[data-back]').hidden=false;
  const x=(a.left-v.left-st.x)/st.s,y=(a.top-v.top-st.y)/st.s,w=a.width/st.s,h=a.height/st.s;
  const s=Math.max(.08,Math.min(2.5,(v.width-28)/w,(v.height-28)/h));
  st={x:(v.width-w*s)/2-x*s,y:(v.height-h*s)/2-y*s,s};draw();
  card.querySelector('a').focus({preventScroll:true});announce(root.dataset.focusMessage+' '+card.querySelector('h3').textContent);
 }
 for(const b of root.querySelectorAll('[data-focus]'))b.onclick=()=>focusCard(b);
 let lastLink=null;
 world.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)lastLink=a;});
 for(const a of document.querySelectorAll('[data-ts-return]'))a.addEventListener('click',()=>{
  if(lastLink?.isConnected)requestAnimationFrame(()=>lastLink.focus({preventScroll:true}));
 });
 // Native anchor navigation leaves the live transform intact; no history or session cookies.
 world.addEventListener('focusin',e=>{
  if(linear||!e.target.closest('[data-story]'))return;
  const r=e.target.getBoundingClientRect(),v=view.getBoundingClientRect();
  if(r.top<v.top||r.bottom>v.bottom||r.left<v.left||r.right>v.right){
   st.x+=(v.left+v.right-r.left-r.right)/2;st.y+=(v.top+v.bottom-r.top-r.bottom)/2;draw();
  }
 });
 q('[data-back]').onclick=()=>{if(!prior)return;const {st:old,button}=prior;prior=null;st=old;draw();q('[data-back]').hidden=true;button.focus({preventScroll:true});announce(root.dataset.restoreMessage);};
 q('[data-plus]').onclick=()=>zoom(1.32);q('[data-minus]').onclick=()=>zoom(1/1.32);q('[data-fit]').onclick=fit;q('[data-linear-toggle]').onclick=()=>setLinear(!linear);
 const xy=e=>({x:e.clientX,y:e.clientY});
 function startGesture(){const [a,b]=points.values();gesture=b?{base:{...st},x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:a?{base:{...st},x:a.x,y:a.y,d:0}:null;}
 view.addEventListener('pointerdown',e=>{if(linear||e.button!==0||points.size>=2)return;points.set(e.pointerId,xy(e));startGesture();});
 window.addEventListener('pointermove',e=>{if(linear||!points.has(e.pointerId)||!gesture)return;points.set(e.pointerId,xy(e));const [a,b]=points.values(),g=gesture;
  if(b){const r=view.getBoundingClientRect(),d=Math.hypot(a.x-b.x,a.y-b.y),s=Math.min(3,Math.max(.08,g.base.s*d/Math.max(1,g.d)));
   st=m.zoomAt(g.base,s,g.x-r.left,g.y-r.top);st.x+=(a.x+b.x)/2-g.x;st.y+=(a.y+b.y)/2-g.y;
  }else{const dx=a.x-g.x,dy=a.y-g.y;if(Math.hypot(dx,dy)<6)return;st={...g.base,x:g.base.x+dx,y:g.base.y+dy};}
  shortClickUntil=performance.now()+300;draw();
 });
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{if(points.delete(e.pointerId))startGesture();});
 window.addEventListener('blur',()=>{points.clear();gesture=null;});
 view.addEventListener('click',e=>{if(e.detail&&performance.now()<shortClickUntil){e.preventDefault();e.stopPropagation();}},true);
 view.addEventListener('keydown',e=>{if(linear||e.target!==view)return;switch(e.key){case '+':case '=':zoom(1.32);break;case '-':zoom(1/1.32);break;case 'Home':fit();break;case 'ArrowLeft':st.x+=46;draw();break;case 'ArrowRight':st.x-=46;draw();break;case 'ArrowUp':st.y+=46;draw();break;case 'ArrowDown':st.y-=46;draw();break;default:return;}e.preventDefault();});
 window.addEventListener('resize',()=>{if(!linear)fit();});
 root.classList.add('enhanced');q('.ts-paper-controls').hidden=false;fit();
})();
