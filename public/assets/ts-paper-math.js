(function(root){'use strict';
function fit(w,h,pw,ph){const s=Math.min((w-32)/pw,(h-32)/ph);return{x:(w-pw*s)/2,y:(h-ph*s)/2,s}}
function zoomAt(st,s,x,y){return{x:x-(x-st.x)*s/st.s,y:y-(y-st.y)*s/st.s,s}}
function clamp(st,w,h,pw,ph){const x=pw*st.s<w?(w-pw*st.s)/2:Math.max(w-pw*st.s-48,Math.min(48,st.x));const y=ph*st.s<h?(h-ph*st.s)/2:Math.max(h-ph*st.s-48,Math.min(48,st.y));return{x,y,s:st.s}}
root.paperMath={fit,zoomAt,clamp};})(typeof module==='object'?module.exports:window);
