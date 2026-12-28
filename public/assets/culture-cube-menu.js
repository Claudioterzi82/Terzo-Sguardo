(()=>{
const configNode=document.getElementById("culture-menu-locale");
const config=configNode?JSON.parse(configNode.textContent):null;
const topics = config?.topics || {"all": {"title": "Tutta la cultura", "description": "Le puntate in ordine numerico, dalla prima all’ultima, seguite dagli speciali. Scegli una rubrica per restringere la lettura."}, "arte": {"title": "Arte e patrimonio", "description": "Dipinti, bellezza, colori e patrimonio: come impariamo a vedere e che cosa scegliamo di custodire."}, "filosofia": {"title": "Filosofia e vita", "description": "Tempo, desideri, identità, amicizia e libertà: le domande che attraversano la nostra vita."}, "scienza": {"title": "Conoscenza e memoria", "description": "Gesti, apprendimento, archivi, lingue e prove: come costruiamo, conserviamo e verifichiamo il sapere."}, "societa": {"title": "Società ed economia", "description": "Denaro, fiducia, città, risorse e cooperazione: il valore delle scelte e di ciò che condividiamo."}, "miti": {"title": "Miti e intelligenza artificiale", "description": "Da Prometeo e Frankenstein alle macchine che parlano: immaginare la vita, creare intelligenza, assumersi responsabilità."}};

const membership={"puntata-42": "scienza", "puntata-41": "filosofia", "puntata-40": "filosofia", "angelo-caduto": "arte", "puntata-39": "societa", "puntata-38": "filosofia", "puntata-37": "filosofia", "puntata-36": "filosofia", "puntata-34": "scienza", "puntata-33": "scienza", "puntata-32": "societa", "puntata-29": "scienza", "puntata-28": "scienza", "puntata-27": "scienza", "puntata-26": "scienza", "puntata-25": "societa", "puntata-24": "societa", "puntata-23": "scienza", "puntata-22": "arte", "puntata-21": "scienza", "puntata-20": "filosofia", "puntata-19": "societa", "puntata-18": "arte", "puntata-17": "filosofia", "puntata-16": "filosofia", "puntata-15": "scienza", "puntata-14": "scienza", "puntata-13": "filosofia", "puntata-12": "filosofia", "puntata-11": "miti", "puntata-10": "miti", "puntata-09": "scienza", "puntata-08": "filosofia", "puntata-07": "filosofia", "puntata-06": "filosofia", "puntata-05": "societa", "puntata-04": "arte", "puntata-03": "scienza", "puntata-02": "scienza", "puntata-01": "filosofia", "il-fuoco-che-non-bastava": "miti", "il-denaro-che-non-basta": "societa", "il-debito-che-controlla": "societa", "puntata-31": "societa", "puntata-44": "filosofia", "puntata-43": "societa", "puntata-45": "filosofia", "puntata-46": "filosofia", "puntata-47": "societa", "puntata-48": "arte", "il-diritto-all-inedito": "filosofia", "puntata-49": "filosofia", "puntata-50": "societa", "puntata-51": "societa", "puntata-52": "societa", "puntata-53": "societa", "quando-qualcosa-diventa-semplice": "filosofia"};

const root=document.getElementById('culture-cube-menu');if(!root)return;
const grid=document.querySelector('main > .collection-grid, main > .international-cards');if(!grid)return;
const links=[...root.querySelectorAll('[data-filter]')], cards=[...grid.querySelectorAll(':scope > article')];
const heading=document.querySelector('main > .section-heading > p');const originalHeading=heading?.textContent;
const ids=cards.map(c=>{const a=[...c.querySelectorAll('a[href]')].find(a=>a.pathname.includes('/leggi/'));return a?a.pathname.split('/leggi/')[1].split('/')[0]:''});
function selectTopic(key,focus=false){if(!Object.hasOwn(topics,key))key='all';let n=0;
 links.forEach(a=>{const active=a.dataset.filter===key;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 cards.forEach((c,i)=>{const show=key==='all'||membership[ids[i]]===key;c.hidden=!show;c.style.display=show?'':'none';if(show)n++});
 const specialsHeading=document.getElementById('culture-specials-heading');
 if(specialsHeading){const show=cards.some((c,i)=>!c.hidden&&!/^puntata-\d+$/.test(ids[i]));specialsHeading.hidden=!show;specialsHeading.style.display=show?'':'none';}
 root.querySelector('#culture-topic-title').textContent=topics[key].title;
 root.querySelector('#culture-topic-description').textContent=topics[key].description;
 root.querySelector('#culture-topic-count').textContent=config?(config.readings+': '+n):(n+' letture');
 if(heading)heading.textContent=key==='all'?originalHeading:n+' / '+cards.length+' · '+topics[key].title;
 if(focus){const status=root.querySelector('#culture-topic-status');status.focus({preventScroll:true});status.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 return n;
}
links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();selectTopic(a.dataset.filter,true)}));
document.querySelector('#culture-series-index a[href="#culture-specials-heading"]')?.addEventListener('click',()=>selectTopic('all'));
const motion=root.querySelector('#culture-motion');motion.addEventListener('click',()=>{const paused=root.classList.toggle('motion-paused');motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?(config?.resume||'Riattiva le luci'):(config?.pause||'Metti in pausa le luci')});
selectTopic('all');
})();
