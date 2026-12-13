(() => {
  "use strict";
  const app = document.querySelector("#app");
  const side = () => [...app.querySelectorAll("header>nav>button")];
  const main = () => app.querySelector(":scope>main");
  let requested = null;
  let restoreAbout = false;
  try {
    restoreAbout = sessionStorage.getItem('sabah-tv-refresh-about') === '1';
    sessionStorage.removeItem('sabah-tv-refresh-about');
  } catch {}
  function enhanceAbout() {
    const content = app.querySelector('.portal-page--about');
    if (!content || content.querySelector('.tv-about')) return;
    const card = document.createElement('section');
    card.className = 'tv-about';
    card.setAttribute('aria-label','TV settings');
    card.innerHTML = '<h2>TV Settings</h2><p><strong>Auto-refresh</strong> · Every 5 minutes while open</p><button type="button">Refresh Now</button><p class="tv-version"><strong>v0.2.0</strong> · 16:9 TV layout and remote sidebar<br><span>v0.1.0 · Initial TV preview</span></p>';
    card.querySelector('button').addEventListener('click', () => {
      try { sessionStorage.setItem('sabah-tv-refresh-about','1'); } catch {}
      location.reload();
    });
    const heading = content.querySelector('.portal-page-heading');
    if (heading) heading.after(card); else content.prepend(card);
  }
  let firstRender = true;
  let previous;
  const visible = el => el.getClientRects().length > 0 && !el.closest("[hidden],[inert]");
  const controls = () => [...(main()?.querySelectorAll('button:not(:disabled),a[href],summary,[role="button"][tabindex="0"]') || [])].filter(visible);
  function decorate() {
    const nav = side();
    if (!nav.length || previous === nav[0]) return;
    previous = nav[0];
    enhanceAbout();
    if (restoreAbout) {
      restoreAbout = false;
      nav.find(b => b.dataset.page === 'about')?.click();
      return;
    }
    nav[0].parentElement.setAttribute("aria-label","TV navigation");
    for (const button of nav) {
      const icon = [...app.querySelectorAll(".header-menu button")].find(b => b.dataset.page === button.dataset.page)?.querySelector("svg");
      if (icon) button.prepend(icon.cloneNode(true));
    }
    if (requested || firstRender) {
      const choice = nav.find(b => b.dataset.page === requested) || nav.find(b => b.classList.contains("active")) || nav[0];
      choice.focus({preventScroll:true});
      if (requested) main()?.scrollTo(0,0);
      requested = null;
      firstRender = false;
    }
  }
  new MutationObserver(decorate).observe(app, {childList:true});
  decorate();
  document.addEventListener("click", e => {
    const btn = e.target.closest("#app>header>nav>button[data-page]");
    if (btn) requested = btn.dataset.page;
  }, true);
  window.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowDown","ArrowUp","ArrowLeft","ArrowRight"].includes(e.key)) return;
    if (app.querySelector('[aria-modal="true"],dialog[open]') || document.activeElement?.matches("input,select,textarea")) return;
    const choices = side();
    const focused = document.activeElement;
    const idx = choices.indexOf(focused);
    if (idx >= 0) {
      let target;
      if (e.key === "ArrowUp") target = choices[Math.max(0,idx-1)];
      if (e.key === "ArrowDown") target = choices[Math.min(choices.length-1,idx+1)];
      if (e.key === "ArrowRight") target = controls()[0];
      if (target) target.focus();
      if (target || e.key === "ArrowLeft") e.preventDefault();
    } else if (main()?.contains(focused)) {
      if (e.key === "ArrowLeft") {
        const index = controls().indexOf(focused);
        if (index > 0 && focused.getBoundingClientRect().left - controls()[index-1].getBoundingClientRect().left > 24
          && Math.abs(focused.getBoundingClientRect().top - controls()[index-1].getBoundingClientRect().top) < 40) return;
        (choices.find(b => b.classList.contains("active")) || choices[0])?.focus({preventScroll:true});
        e.preventDefault();
      }
    } else if (focused === document.body) {
      (choices.find(b => b.classList.contains("active")) || choices[0])?.focus({preventScroll:true});
      e.preventDefault();
    }
  });
})();
