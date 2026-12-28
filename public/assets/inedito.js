(() => {
  'use strict';
  document.querySelectorAll('[data-inedito-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const text = document.getElementById(button.dataset.ineditoCopy);
      const status = document.querySelector('[data-inedito-status]');
      if (!text || !status) return;
      try {
        await navigator.clipboard.writeText(text.value);
        status.textContent = status.dataset.success;
      } catch {
        const details = text.closest('details');
        if (details) details.open = true;
        text.focus(); text.select();
        status.textContent = status.dataset.fallback;
      }
    });
  });
})();
