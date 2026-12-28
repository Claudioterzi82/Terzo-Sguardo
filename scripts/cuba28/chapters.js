(function () {
 const chapters = [...document.querySelectorAll('section.ts-ep')];
 const langs = [...document.querySelectorAll('header a[hreflang]')];
 function linkLanguage() {
   const here = chapters.find(c => '#' + c.id === location.hash);
   langs.forEach(link => { link.hash = here ? here.id : ''; });
 }
 linkLanguage();
 window.addEventListener('hashchange', linkLanguage);
 document.addEventListener('play', ev => {
   if (ev.target.matches('main audio'))
     for (const a of document.querySelectorAll('main audio')) if (a !== ev.target && !a.paused) a.pause();
 }, true);
 for (const section of chapters) {
   const button = section.querySelector('.ts-links button');
   const link = section.querySelector('[data-share]');
   if (!button || !navigator.clipboard || !navigator.clipboard.writeText) continue;
   const label = button.textContent;
   button.hidden = false;
   button.setAttribute('aria-live','polite');
   button.addEventListener('click', async () => {
     try {
       await navigator.clipboard.writeText(link.href);
       button.textContent = button.dataset.copied;
       setTimeout(() => { button.textContent = label; }, 2400);
     } catch {
       button.hidden = true;
       link.textContent = link.href;
       link.style.overflowWrap = 'anywhere';
       link.focus();
     }
   });
 }
})();
