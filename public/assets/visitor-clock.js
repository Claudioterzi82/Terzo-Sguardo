(() => {
  'use strict';
  const clock = document.getElementById('visitor-local-clock');
  if (!clock) return;
  const locale = document.documentElement.lang || navigator.language || 'it';
  const format = new Intl.DateTimeFormat(locale, {weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const zone = document.getElementById('visitor-time-zone');
  if (zone) zone.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const updated = document.getElementById('site-update-time');
  if (updated && updated.dateTime) {
    const fixed = new Date(updated.dateTime);
    if (!Number.isNaN(fixed.getTime())) updated.textContent = new Intl.DateTimeFormat(locale,{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(fixed);
  }
  function tick() { const now = new Date(); clock.dateTime = now.toISOString(); clock.textContent = format.format(now); }
  tick();
  setInterval(tick, 1000);
})();
