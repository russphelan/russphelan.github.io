/* Same-origin applet sizing, isolated from the site's theme scripts. */
(() => {
  'use strict';
  document.querySelectorAll('iframe[data-geometry-applet]').forEach(frame => {
    if (frame.dataset.geometryResizeBound) return;
    frame.dataset.geometryResizeBound = 'true';
    frame.setAttribute('scrolling', 'no');
    const origin = new URL(frame.getAttribute('src'), document.baseURI).origin;
    const targetOrigin = origin === 'null' ? '*' : origin;
    let scheduled = false;
    function requestSize() {
      frame.contentWindow?.postMessage({type: 'geometry-applet-resize'}, targetOrigin);
    }
    function scheduleSize() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        requestSize();
      });
    }
    window.addEventListener('message', event => {
      if (event.source !== frame.contentWindow || event.origin !== origin) return;
      if (event.data?.type !== 'geometry-applet-height') return;
      const value = event.data.height;
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 1) return;
      const height = Math.min(20000, Math.ceil(value));
      if (Math.abs(frame.getBoundingClientRect().height - height) > .5) {
        frame.style.height = height + 'px';
        frame.setAttribute('height', String(height));
      }
    });
    frame.addEventListener('load', requestSize);
    window.addEventListener('resize', scheduleSize);
    // Also covers a cached iframe that finished before this deferred script ran.
    requestSize();
  });
})();
