/* Optional, provider-hosted standings. No scraping, API calls, or automatic reloads.
 * The MFL snapshot remains the default, available without the third-party service.
 * Provider reference: https://ninjascore.com/en-us/widgets/docs — league-table (255).
 */
(() => {
  'use strict';
  const origin = 'https://ninjascore.com';
  const app = document.getElementById('app');
  if (!app) return;
  let dialog, opener, frame;
  const bm = () => document.documentElement.lang.toLowerCase().startsWith('ms');
  const tr = (en, ms) => bm() ? ms : en;
  function close() { if (dialog?.open) dialog.close(); }
  function open(button) {
    if (dialog?.open) return;
    opener = button;
    dialog = document.createElement('dialog');
    dialog.className = 'live-standing-dialog';
    dialog.setAttribute('aria-labelledby', 'live-standing-title');
    const header = document.createElement('header');
    header.className = 'live-standing-header';
    const title = document.createElement('div');
    const h2 = document.createElement('h2');
    h2.id = 'live-standing-title';
    h2.textContent = tr('Live Standings','Kedudukan Langsung');
    const sub = document.createElement('small');
    sub.textContent = 'MALAYSIA SUPER LEAGUE · 2026/27 · NINJASCORE';
    title.append(h2, sub);
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'live-standing-back';
    back.textContent = tr('Back to MFL table','Kembali ke jadual MFL');
    back.addEventListener('click', close);
    header.append(title, back);
    const body = document.createElement('div');
    body.className = 'live-standing-body';
    const note = document.createElement('p');
    note.className = 'live-standing-note';
    note.textContent = tr('External standings, updated when opened. Club names may differ; the verified MFL table remains available.', 'Jadual luar dikemas kini apabila dibuka. Nama kelab mungkin berbeza; jadual MFL yang disemak kekal tersedia.');
    frame = document.createElement('iframe');
    frame.title = tr('NinjaScore Malaysia Super League standings','Kedudukan Liga Super Malaysia NinjaScore');
    frame.className = 'live-standing-frame';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    const params = new URLSearchParams({lang:bm()?'ms':'en',links:'0',theme:'dark'});
    // Published provider embed: do not extract or restyle its internal data.
    frame.src = origin + '/embed/league/255/standings?' + params + '#auto=1&density=compact';
    body.append(note, frame);
    dialog.append(header,body);
    document.body.append(dialog);
    const current = dialog;
    current.addEventListener('close', () => {
      current.remove(); dialog = null; frame = null;
      (opener?.isConnected ? opener : app.querySelector('[data-live-standing]'))?.focus({preventScroll:true});
      opener = null;
    }, {once:true});
    current.showModal();
    back.focus({preventScroll:true});
  }
  function mount() {
    const head = app.querySelector('.standing-panel:has(.standing-table) .standing-head');
    if (!head || head.querySelector('[data-live-standing]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'live-standing-launch';
    button.dataset.liveStanding = '';
    button.innerHTML = '<span class="live-standing-dot" aria-hidden="true"></span><span></span>';
    button.lastElementChild.textContent = tr('Live Standings','Kedudukan Langsung');
    button.setAttribute('aria-haspopup','dialog');
    button.addEventListener('click', () => open(button));
    head.append(button);
  }
  // A real user opening the dialog loads the iframe once; page rerenders never reload it.
  new MutationObserver(mount).observe(app,{childList:true,subtree:true});
  mount();
  // Official resize message only; no reading, scraping or storage of widget content.
  window.addEventListener('message', event => {
    if (!frame || event.origin !== origin || event.source !== frame.contentWindow) return;
    const d = event.data;
    if (d?.ns !== 'ninjascore-widget' || d.type !== 'height' || !Number.isFinite(d.height)) return;
    frame.style.height = Math.min(1400,Math.max(320,Math.ceil(d.height)))+'px';
  });
  window.addEventListener('keydown', e => {
    if (!dialog?.open || !['Escape','BrowserBack','GoBack'].includes(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    close();
  },true);
})();
