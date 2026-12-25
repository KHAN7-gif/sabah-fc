/* Provider-hosted standings, no data extraction or auto-refresh.
   Only accept the published NinjaScore resize messages from our embedded iframe. */
(() => {
  'use strict';
  const origin = 'https://ninjascore.com';
  window.addEventListener('message', event => {
    if (event.origin !== origin) return;
    const frame = document.querySelector('.live-standing-frame');
    if (!frame || event.source !== frame.contentWindow) return;
    const d = event.data;
    if (d?.ns !== 'ninjascore-widget' || d.type !== 'height' || !Number.isFinite(d.height)) return;
    frame.style.height = Math.min(1400,Math.max(320,Math.ceil(d.height)))+'px';
  });
})();
