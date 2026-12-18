/* Watch links stay external. Match status does not control the remote action. */
(() => {
  'use strict';
  const isTv = document.documentElement.classList.contains('tv-mode') ||
    /SabahFCTV|Android TV|\b(?:AFT[A-Z0-9]*|GoogleTV)\b/i.test(navigator.userAgent || '');
  if (!isTv) return;
  const control = '[data-watch-live][href], [data-tv-youtube][href]';
  const urlFor = target => {
    const link = target?.closest?.(control);
    if (!link || link.closest('[hidden],[inert]') || link.getAttribute('aria-disabled') === 'true') return '';
    try {
      const u = new URL(link.href);
      if (u.protocol !== 'https:' || u.username || u.password) return '';
      if (link.hasAttribute('data-tv-youtube') && (u.hostname !== 'www.youtube.com' || u.pathname !== '/watch' || !/^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get('v') || ''))) return '';
      return u.href;
    } catch { return ''; }
  };
  const confirmKeys = new Set(['Enter','NumpadEnter','Select','Accept','OK',' ','Spacebar']);
  const confirmCodes = new Set([13,23,32,66]);
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
        (!confirmKeys.has(e.key) && !confirmCodes.has(e.keyCode))) return;
    const url = urlFor(document.activeElement);
    if (!url) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) location.assign(url);
  }, true);
  document.addEventListener('click', e => {
    if (e.button !== 0 || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    const url = urlFor(e.target);
    if (!url) return;
    e.preventDefault();
    location.assign(url);
  }, true);
  // Some installed Android TV builds intercept OK before the WebView emits a key.
  // Return the existing handoff value to their native browser launcher.
  function bindNativeRemote() {
    const remote = window.SabahTVRemote;
    if (!remote || typeof remote.activate !== 'function') return false;
    if (remote.watchLiveBound) return true;
    const original = remote.activate;
    remote.activate = function (...args) {
      const url = urlFor(document.activeElement) || urlFor(document.querySelector('.tv-focused'));
      return url ? 'external:' + url : original.apply(this, args);
    };
    remote.watchLiveBound = true;
    return true;
  }
  document.addEventListener('focusin', bindNativeRemote);
  window.addEventListener('load', bindNativeRemote);
  if (!bindNativeRemote()) {
    let tries=0;
    const pending=setInterval(()=>{if(bindNativeRemote()||++tries>=20)clearInterval(pending);},500);
  }
})();
