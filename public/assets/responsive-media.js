(() => {
  'use strict';
  // Keep the original as a real no-WebP / failed-derivative fallback.
  document.querySelectorAll('picture[data-responsive-editorial] img[data-original-src]').forEach(img => {
    const fallback = () => {
      const picture = img.closest('picture');
      picture?.querySelectorAll('source').forEach(source => source.remove());
      if (img.getAttribute('src') !== img.dataset.originalSrc) img.src = img.dataset.originalSrc;
    };
    img.addEventListener('error', fallback, {once:true});
    if (img.complete && img.naturalWidth === 0) fallback();
  });
})();
