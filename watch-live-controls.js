/* Watch links stay external. Match status does not control the remote action. */
(() => {
  'use strict';
  const isTv = document.documentElement.classList.contains('tv-mode') ||
    /SabahFCTV|Android TV|\b(?:AFT[A-Z0-9]*|GoogleTV)\b/i.test(navigator.userAgent || '');
  if (!isTv) return;
  const control = '[data-watch-live][href]';
  const urlFor = target => {
    const link = target?.closest?.(control);
    if (!link || link.closest('[hidden],[inert]') || link.getAttribute('aria-disabled') === 'true') return '';
    try {
      const u = new URL(link.href);
      return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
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
    if (!remote || typeof remote.activate !== 'function' || remote.watchLiveBound) return;
    const original = remote.activate;
    remote.activate = function (...args) {
      const url = urlFor(document.activeElement) || urlFor(document.querySelector('.tv-focused'));
      return url ? 'external:' + url : original.apply(this, args);
    };
    remote.watchLiveBound = true;
  }
  document.addEventListener('focusin', bindNativeRemote);
  window.addEventListener('load', bindNativeRemote);
  bindNativeRemote();
})();
