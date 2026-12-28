(()=>{'use strict';
const path=location.pathname.replace(/^\/(en|fr|es|ru)(?=\/|$)/,'').replace(/\/+$/,'')||'/';
const home=path==='/',reading=path==='/notizie'||path.startsWith('/leggi/');if(!home&&!reading)return;
const key='terzosguardo-welcome-seen-v1';let storage=null;
if(home)for(const name of ['localStorage','sessionStorage']){try{const s=window[name];if(s.getItem(key)==='1')return;const probe=key+'-probe';s.setItem(probe,'1');s.removeItem(probe);storage=s;break}catch(_){}}
const words={
it:['Benvenuto in Terzo Sguardo','Questo giornale vive del lavoro di chi lo crea e della generosità di chi lo legge. Mantenerlo vivo comporta costi; i contributi ci aiutano a continuare. La lettura resta libera. Se vuoi, sostienici con un contributo volontario, secondo il valore che trovi in queste pagine. Grazie di esserci.','Contribuisci con Revolut','Contribuisci con PayPal','Chiudi il benvenuto'],
en:['Welcome to Terzo Sguardo','This publication lives through the work of its creators and the generosity of its readers. Keeping it alive has real costs; contributions help us continue. Reading remains free. If you wish, support us with a voluntary contribution that reflects the value you find in these pages. Thank you for being here.','Contribute with Revolut','Contribute with PayPal','Close welcome message'],
fr:['Bienvenue dans Terzo Sguardo','Ce journal vit du travail de ses auteurs et de la générosité de ses lecteurs. Le faire vivre a un coût ; vos contributions nous aident à continuer. La lecture reste libre. Si vous le souhaitez, soutenez-nous par une contribution volontaire, selon la valeur que vous trouvez dans ces pages. Merci de votre présence.','Contribuer avec Revolut','Contribuer avec PayPal','Fermer le message de bienvenue'],
es:['Bienvenido a Terzo Sguardo','Este periódico vive del trabajo de quienes lo crean y de la generosidad de quienes lo leen. Mantenerlo vivo tiene costes; las aportaciones nos ayudan a continuar. La lectura sigue siendo gratuita. Si lo deseas, apóyanos con una contribución voluntaria, según el valor que encuentres en estas páginas. Gracias por estar aquí.','Contribuir con Revolut','Contribuir con PayPal','Cerrar la bienvenida'],
ru:['Добро пожаловать в Terzo Sguardo','Это издание живёт благодаря труду авторов и щедрости читателей. Его работа требует средств, и ваша поддержка помогает нам продолжать. Читать по-прежнему можно бесплатно. Если захотите, поддержите нас добровольным вкладом — таким, какой считаете соразмерным ценности этих страниц для вас. Спасибо, что вы с нами.','Поддержать через Revolut','Поддержать через PayPal','Закрыть приветствие']};
const lang=words[document.documentElement.lang]?document.documentElement.lang:'it',t=words[lang];
const headings={it:'Aiutaci a mantenere vivo il giornale',en:'Help keep this publication alive',fr:'Aidez-nous à faire vivre ce journal',es:'Ayúdanos a mantener vivo este periódico',ru:'Помогите нашему изданию продолжать работу'};
const close={it:'Chiudi il messaggio di sostegno',en:'Close support message',fr:'Fermer le message de soutien',es:'Cerrar el mensaje de apoyo',ru:'Закрыть сообщение о поддержке'};
function show(){const main=document.querySelector('#main');if(!main||document.querySelector('.support-banner'))return;
const box=document.createElement('section');box.className='support-banner';box.setAttribute('aria-labelledby','support-banner-title');box.innerHTML=`<button class="support-banner-close" type="button" aria-label="${close[lang]}">×</button><h2 id="support-banner-title">${home?t[0]:headings[lang]}</h2><p>${t[1]}</p><div class="support-banner-links"><a href="https://revolut.me/claudioterzi" target="_blank" rel="noopener noreferrer">${t[2]} ↗</a><a href="https://www.paypal.com/qrcodes/p2pqrc/HGLSNKNUE25DQ" target="_blank" rel="noopener noreferrer">${t[3]} ↗</a></div>`;
box.querySelector('button').addEventListener('click',()=>box.remove());
const header=reading?document.querySelector('.reading-header'):null;if(header)header.after(box);else main.prepend(box);
if(home)try{storage?.setItem(key,'1')}catch(_){}
}
if(home)show();else setTimeout(show,25000);
})();
