(()=>{'use strict';
let navigating=false,timer=null;
const reset=()=>{navigating=false;if(timer!==null)clearTimeout(timer);timer=null;document.querySelectorAll('.cube-gateway.is-opening').forEach(a=>a.classList.remove('is-opening'))};
window.addEventListener('pageshow',reset);
document.querySelectorAll('.cube-gateway').forEach(a=>a.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 let destination;try{destination=new URL(a.href,location.href);if(destination.origin!==location.origin)return}catch(_){return}
 if(navigating)return;
 event.preventDefault();navigating=true;a.classList.add('is-opening');
 // The real href remains usable without JS. Navigation never depends on animation events.
 timer=setTimeout(()=>{location.assign(destination.href)},920);
}));
})();
