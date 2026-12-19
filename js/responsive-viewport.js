/* DSMON — viewport responsivo. Apenas medidas de apresentação;
   não altera mapas, controles, combate, saves ou a lógica da campanha. */
(() => {
  'use strict';
  const root = document.documentElement;
  let frame = 0;
  let previous = '';

  function measure() {
    frame = 0;
    const viewport = window.visualViewport;
    const width = Math.max(1, Math.round(viewport?.width || window.innerWidth));
    const height = Math.max(1, Math.round(viewport?.height || window.innerHeight));
    const signature = width + 'x' + height;
    if (signature !== previous) {
      previous = signature;
      root.style.setProperty('--dsmon-viewport-width', width + 'px');
      root.style.setProperty('--dsmon-viewport-height', height + 'px');
    }
    // Somente para diagnóstico: os valores não são persistidos no save.
    window.DSMON_VIEWPORT_METRICS = {
      width, height, aspectRatio: width / height,
      devicePixelRatio: window.devicePixelRatio || 1,
      orientation: width >= height ? 'landscape' : 'portrait',
      visualScale: viewport?.scale || 1
    };
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure);
  }

  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('orientationchange', schedule, { passive: true });
  window.addEventListener('pageshow', schedule, { passive: true });
  document.addEventListener('fullscreenchange', schedule);
  window.visualViewport?.addEventListener('resize', schedule, { passive: true });
  // O iframe ocupa a área da página principal. Não precisamos trocar sua URL.
  if ('ResizeObserver' in window) {
    const frameContainer = document.querySelector('.dsmon-map-overlay');
    if (frameContainer) new ResizeObserver(schedule).observe(frameContainer);
  }
  measure();
})();
