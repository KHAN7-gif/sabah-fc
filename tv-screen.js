(() => {
  "use strict";
  const app = document.querySelector("#app");
  const featureSelector='.portal-page--home .tv-collection-shelf>.tv-collection-tile';
  const featureMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let featureHover=null,featureBox=null;
  function resetFeatureHover(){
    if(!featureHover)return;
    featureHover.classList.remove('tv-feature-pointer');
    for(const key of ['--feature-rx','--feature-ry','--feature-x','--feature-y'])featureHover.style.removeProperty(key);
    featureHover=null;featureBox=null;
  }
  app.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse')return;
    const card=event.target.closest?.(featureSelector);
    if(!card){resetFeatureHover();return;}
    if(card!==featureHover){
      resetFeatureHover();featureHover=card;featureBox=card.getBoundingClientRect();
      card.classList.add('tv-feature-pointer');
    }
    if(featureMotion.matches||!featureBox.width||!featureBox.height)return;
    const clamp=n=>Math.max(-1,Math.min(1,n));
    const x=clamp((event.clientX-featureBox.left)/featureBox.width*2-1);
    const y=clamp((event.clientY-featureBox.top)/featureBox.height*2-1);
    card.style.setProperty('--feature-rx',(-y*4).toFixed(2)+'deg');
    card.style.setProperty('--feature-ry',(x*4).toFixed(2)+'deg');
    card.style.setProperty('--feature-x',(x*4).toFixed(2)+'px');
    card.style.setProperty('--feature-y',(y*4).toFixed(2)+'px');
  },{passive:true});
  app.addEventListener('pointerout',event=>{
    if(featureHover&&(event.target===featureHover||featureHover.contains(event.target))&&!featureHover.contains(event.relatedTarget))resetFeatureHover();
  },{passive:true});
  window.addEventListener('blur',resetFeatureHover);
  window.addEventListener('scroll',resetFeatureHover,{capture:true,passive:true});

  const side = () => [...app.querySelectorAll("header>nav>button")];
  const main = () => app.querySelector(":scope>main");
  let requested = null;
  let restoreAbout = false;
  try {
    restoreAbout = sessionStorage.getItem('sabah-tv-refresh-about') === '1';
    sessionStorage.removeItem('sabah-tv-refresh-about');
  } catch {}
  function mountSabahPlayBrand() {
    if(!app.querySelector('.portal-page--home')||app.querySelector('.tv-sabah-play-brand'))return;
    const mark=document.createElement('div');
    mark.className='tv-sabah-play-brand';
    mark.innerHTML='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.5 21 12 7 20.5z" fill="currentColor"/></svg><div><strong>Sabah Play</strong><small>Unofficial Fan App</small></div>';
    app.append(mark);
  }
  function enhanceAbout() {
    const content = app.querySelector('.portal-page--about');
    if (!content || content.querySelector('.tv-about')) return;
    const card = document.createElement('section');
    card.className = 'tv-about';
    card.setAttribute('aria-label','TV settings');
    card.innerHTML = '<h2>Sabah Play</h2><p class="tv-about-unofficial">Unofficial Fan App</p><h3>TV Settings</h3><p><strong>Auto-refresh</strong> · Every 5 minutes while open</p><button type="button">Refresh Now</button><p class="tv-version"><strong>Stable APK: v0.4.1</strong> · Sabah Play<br><span>Refresh Now updates the TV content, not the installed APK.</span></p><div class="tv-release-notes" aria-label="Release notes"><h3>What’s New</h3><p><strong>Web &amp; TV</strong> · 19 Dec 2026</p><ul><li><strong>Match data:</strong> Sabah player minutes for JDT–Sabah and the updated Super League table.</li><li><strong>Stats in All:</strong> each player’s latest goals, assists, G+A, cards and playing minutes with the opponent’s crest when recorded.</li><li><strong>Goalkeepers:</strong> rankings use verified goals conceded per 90 minutes. Player profiles keep clean sheets, goals conceded and minutes.</li><li><strong>TV focus:</strong> Home cards lift slightly when selected. Matches, Stats and other pages use a simple focus highlight.</li><li><strong>Matches:</strong> live fixtures have a red frame; the LIVE marker opens Match Centre. Finished Piala FA cards keep red frames; the final slide keeps the MFL trophy background and its Highlights links to the final only.</li><li><strong>Startup:</strong> rhino logo and a three-second loading screen. If Home is still not ready after 12 seconds, choose Cuba Lagi.</li></ul><p><strong>TV display</strong> · 18 Dec 2026</p><ul><li><strong>Startup Screen:</strong> white rhino logo, lowercase tv and a three-second loader. If the app takes longer, Cuba Lagi lets you retry.</li><li><strong>Matches:</strong> competition SVG badges on the larger Upcoming and Past cards. Finished Piala FA cards have red frames; compact Home cards stay simple.</li><li><strong>Piala FA:</strong> MFL trophy photo on a red podium, with Highlights playing the final video only.</li></ul><h3>Version History</h3><ul><li><strong>v0.4.2</strong> · Sabah FC Play launcher name, red-and-navy rhino icon and Unofficial Sabah FC Fan label in About.</li><li><strong>v0.4.1</strong> · Simpler Play icon without a frame.</li><li><strong>v0.4.0</strong> · Sabah Play name and TV launcher branding.</li><li><strong>v0.3.0</strong> · TV Autoplay preview.</li><li><strong>v0.2.0</strong> · 16:9 TV layout and floating navigation.</li><li><strong>v0.1.0</strong> · Initial TV preview.</li></ul></div>';
    card.querySelector('button').addEventListener('click', () => {
      try { sessionStorage.setItem('sabah-tv-refresh-about','1'); } catch {}
      location.reload();
    });
    const heading = content.querySelector('.portal-page-heading');
    const layout=document.createElement('div'), left=document.createElement('div'), historyPanel=document.createElement('section');
    layout.className='tv-about-layout';
    left.className='tv-about-left';
    historyPanel.className='tv-about tv-about-history';
    historyPanel.setAttribute('aria-label','Version history and release notes');
    historyPanel.append(card.querySelector('.tv-release-notes'));
    left.append(card);
    const photoCredits=document.createElement('section');
    photoCredits.className='tv-about tv-about-photo-credits';
    photoCredits.setAttribute('aria-labelledby','tv-about-credits-title');
    photoCredits.innerHTML="<h3 id=\"tv-about-credits-title\">Photo Credits</h3><ul><li><strong>Featured photos:</strong> Sabah FC · Matches, Players, Stats and Goals</li><li><strong>Stadium Likas:</strong> Sabah FC · Table background</li><li><strong>Hall of Fame / Honours:</strong> BERNAMA · Sabah FC Challenge Cup photo</li><li><strong>Hero Slider:</strong> Liga Super, Piala FA, Shopee Cup and AFC Elite trophy illustrations · supplied references</li><li><strong>Competition logos:</strong> AFC Champions League Elite · Asian Football Confederation; Shopee Cup · ASEAN Football Federation; Piala FA · Malaysian Football League (references via Wikipedia); Liga Super logo reference via <a href=\"https://football-logos.cc/malaysia/malaysia-super-league/\">Football Logos</a></li><li><strong>Club logos:</strong> Club and league sources, including Amateur Football League and ASEAN United FC</li></ul><p><a href=\"assets/competition-svg/competition-reference-sources.txt\">Competition logo sources</a></p>";
    const panels=[...content.querySelectorAll(':scope>.panel,:scope>.about-admin-access')];
    for(const panel of panels)left.append(panel);
    const aboutPanel=panels.find(panel=>panel.querySelector('h2')?.textContent.trim()==='About Sabah FC Fan Portal');
    if(aboutPanel)aboutPanel.after(photoCredits);else left.append(photoCredits);
    layout.append(left,historyPanel);
    if(heading)heading.after(layout);else content.prepend(layout);
  }
  const root = document.documentElement;
  let open = false, previous, returnFocus, first = true;
  let trigger, shade, currentMenuPage = 'home';
  const shown = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible' && !e.closest('[inert],[hidden]');
  const matchCompetition = () => main()?.querySelector('button[data-tv-match-competition]');
  const firstMatchCard = () => main()?.querySelector('.tv-matches-grid .tv-match-shelf button.tv-match-tile:not(:disabled)');
  const competitionArt={"league":"assets/competition-svg/liga-super-reference.webp","fa":"assets/competition-svg/piala-fa-reference.webp","malaysia":"assets/competition-svg/piala-malaysia.svg","shopee":"assets/competition-svg/shopee-cup-reference.webp","acle":"assets/competition-svg/afc-elite-trophy-reference.webp"};
  function competitionItemArt(control,option,summary=false){
    const source=competitionArt[option?.value];
    if(source){
      const icon=document.createElement('img');icon.className='tv-match-comp-logo'+(option.value==='acle'?' tv-match-comp-logo--acle':'');icon.src=source;icon.alt='';icon.decoding='async';icon.referrerPolicy='no-referrer';icon.addEventListener('error',()=>icon.remove(),{once:true});control.append(icon);
    }
    const title=document.createElement('span');title.textContent=(option?.textContent||'All')+(summary?' ▾':'');control.append(title);
  }
  function mountMatchCompetition(){
    const select=main()?.querySelector('.tv-jdt-controls--matches select[data-jdt-competition], select[data-tv-sabah-match-competition], select[data-tv-shared-competition]');
    if(!select||select.hidden)return;
    const wrap=document.createElement('span'),button=document.createElement('button'),list=document.createElement('span');
    wrap.className='tv-match-comp-picker';button.type='button';if(select.dataset.tvSharedCompetition)button.dataset.tvFilterTrigger=select.dataset.tvSharedCompetition;else button.dataset.tvMatchCompetition='';button.setAttribute('aria-expanded','false');
    competitionItemArt(button,select.selectedOptions[0],true);button.setAttribute('aria-label',(select.parentElement?.firstChild?.textContent?.trim()||'Competition')+': '+button.textContent);
    list.className='tv-match-comp-options';list.hidden=true;
    const show=(open,focus=true)=>{list.hidden=!open;button.setAttribute('aria-expanded',String(open));if(focus)(open?list.querySelector('[aria-pressed="true"]'):button)?.focus({preventScroll:true});};
    for(const option of select.options){const item=document.createElement('button');item.type='button';competitionItemArt(item,option);item.setAttribute('aria-pressed',String(option.selected));item.onclick=()=>{show(false);if(select.value!==option.value){select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));}};list.append(item);}
    button.onclick=()=>show(list.hidden);
    wrap.addEventListener('focusout',e=>{if(!list.hidden&&e.relatedTarget&&!wrap.contains(e.relatedTarget))show(false,false);});
    if(select.dataset.tvSharedCompetition==='standing')button.addEventListener('keydown',e=>{
      if(!list.hidden||!['ArrowDown','ArrowUp'].includes(e.key))return;
      const scroll=main();
      if(scroll?.scrollHeight>scroll.clientHeight+2){scroll.scrollBy({top:(e.key==='ArrowDown'?1:-1)*Math.max(42,Math.round(scroll.clientHeight*.14)),behavior:'auto'});e.preventDefault();e.stopPropagation();}
    });
    list.addEventListener('keydown',e=>{
      const all=[...list.querySelectorAll('button')],i=all.indexOf(document.activeElement);
      if(e.key==='Escape'||e.key==='BrowserBack'||e.key==='GoBack'||e.key==='ArrowLeft'){show(false);e.preventDefault();e.stopPropagation();return;}
      if(!['ArrowUp','ArrowDown'].includes(e.key))return;
      all[Math.min(all.length-1,Math.max(0,i+(e.key==='ArrowDown'?1:-1)))]?.focus({preventScroll:true});
      e.preventDefault();e.stopPropagation();
    });
    wrap.append(button,list);select.hidden=true;select.after(wrap);
  }
  const controls = () => [...(main()?.querySelectorAll('button:not(:disabled),a[href],summary,[role="button"][tabindex="0"],[data-tv-scroll-region][tabindex="0"]') || [])].filter(shown);
  const active = () => side().find(b => b.classList.contains('active')) || side().find(b => b.dataset.page === currentMenuPage) || side()[0];
  const focusContent = () => (controls()[0] || trigger)?.focus({preventScroll:true});
  function focusContentDown(){
    const next=controls()[0];
    if(next){
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      return;
    }
    const area=main();
    if(area){
      area.tabIndex=-1;
      area.focus({preventScroll:true});
      area.scrollTop+=Math.round(area.clientHeight*.7);
    }
  }
  function setMenu(next, focus = true, useHistory = true) {
    const panel = app.querySelector(':scope>header');
    if (!panel || !trigger || !shade) return;
    if(useHistory && next!==open && history.state?.sabahTvRoute){
      if(next){
        if(!history.state.sabahTvMenu){try{history.pushState({...history.state,sabahTvMenu:true},'');}catch{}}
      }else if(history.state.sabahTvMenu){history.back();return;}
    }
    if(next && !open) returnFocus = document.activeElement;
    open = next;
    root.classList.toggle('tv-menu-open',open);
    app.querySelector(':scope>main')?.toggleAttribute('inert',open);
    trigger.setAttribute('aria-expanded',String(open));
    shade.hidden = !open;
    panel.toggleAttribute('inert',!open);
    panel.setAttribute('aria-hidden',String(!open));
    if(!focus) return;
    if(open) active()?.focus({preventScroll:true});
    else if(returnFocus?.isConnected && shown(returnFocus)) returnFocus.focus({preventScroll:true});
    else focusContent();
  }
  function buildToggle() {
    trigger=document.createElement('button');
    trigger.type='button';
    trigger.className='tv-menu-toggle';
    const selected = active();
    currentMenuPage = selected?.dataset.page || currentMenuPage;
    const jdtRoster=main()?.querySelector('.tv-jdt-roster,.tv-jdt-player-detail');
    const labelNav=jdtRoster?(side().find(b=>b.dataset.page==='players')||selected):selected;
    const currentLabel=jdtRoster?'Players':labelNav?.textContent.trim()||'Home';
    trigger.setAttribute('aria-label','Open TV menu · '+currentLabel);
    trigger.setAttribute('aria-controls','tv-floating-nav');
    trigger.title='Menu (←)';
    trigger.innerHTML='<svg class="tv-chip-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span class="tv-chip-pill"><span class="tv-chip-icon" aria-hidden="true"></span><span class="tv-chip-name"></span></span>';
    const crest=labelNav?.querySelector('svg');
    if(crest)trigger.querySelector('.tv-chip-icon').append(crest.cloneNode(true));
    trigger.querySelector('.tv-chip-name').textContent=currentLabel;
    trigger.addEventListener('click',()=>setMenu(true));
    shade=document.createElement('div');
    shade.className='tv-menu-shade';
    shade.setAttribute('aria-hidden','true');
    shade.hidden=true;
    shade.addEventListener('click',()=>setMenu(false));
    app.append(trigger,shade);
  }
  let carouselPaused=false, carouselTimer;
  function mountCarousel(){
    clearTimeout(carouselTimer);
    const carousel=app.querySelector('.tv-feature-carousel');
    if(!carousel)return;
    const slides=[...carousel.querySelectorAll('[data-tv-slide]')];
    const dots=[...carousel.querySelectorAll('[data-tv-slide-select]')];
    const pause=carousel.querySelector('[data-tv-carousel-pause]');
    if(slides.length<2)return;
    let index=0;
    function show(i){
      index=(i+slides.length)%slides.length;
      slides.forEach((slide,n)=>{slide.hidden=n!==index;});
      dots.forEach((dot,n)=>{if(n===index)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');});
    }
    function setPauseLabel(){
      if(!pause)return;
      const label=carouselPaused?'Play automatic slides':'Pause automatic slides';
      pause.setAttribute('aria-label',label);
      pause.title=label;
      pause.querySelector('span').textContent=carouselPaused?'▶':'Ⅱ';
    }
    function schedule(){
      clearTimeout(carouselTimer);
      if(carouselPaused)return;
      carouselTimer=setTimeout(()=>{
        if(!carousel.isConnected)return;
        const box=carousel.getBoundingClientRect(),viewport=main()?.getBoundingClientRect();
        const visible=viewport&&Math.min(box.bottom,viewport.bottom)-Math.max(box.top,viewport.top)>box.height/2;
        if(!document.hidden&&!open&&visible&&!document.querySelector('.tv-highlight-dialog[open]')&&!carousel.contains(document.activeElement))show(index+1);
        schedule();
      },7000);
    }
    dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);schedule();}));
    pause?.addEventListener('click',()=>{carouselPaused=!carouselPaused;setPauseLabel();if(!carouselPaused)app.querySelector('.tv-menu-toggle')?.focus({preventScroll:true});schedule();});
    setPauseLabel();
    schedule();
  }
  let collectionObserver;
  function mountFeaturedPeek(){
    collectionObserver?.disconnect();
    collectionObserver=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
      for(const {target} of entries)target.dispatchEvent(new Event('tv-shelf-resize'));
    }):null;
    const strips=app.querySelectorAll('.portal-page--home .tv-collection-shelf,.portal-page--home .tv-match-shelf,.portal-page--home .tv-club-shelf,.tv-position-strip,.tv-stats-strip');
    for(const strip of strips){
      const shelf=strip.closest('.tv-shelf');
      const heading=shelf?.querySelector('h2');
      if(!heading)continue;
      const featured=strip.classList.contains('tv-collection-shelf');
      if(!featured&&!strip.classList.contains('tv-position-strip')&&!strip.classList.contains('tv-stats-strip')&&!strip.classList.contains('tv-club-shelf')&&!['Upcoming Matches','Past Matches'].includes(heading.textContent.trim()))continue;
      shelf.classList.add('tv-shelf-has-next');
      if(featured)shelf.classList.add('tv-featured-peek');
      const cue=document.createElement('span');
      cue.className='tv-featured-next-cue';
      cue.setAttribute('aria-hidden','true');
      cue.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
      heading.appendChild(cue);
      if(strip.classList.contains('tv-stats-strip')){
        const count=document.createElement('span');count.className='tv-stats-count';count.textContent='1 / '+strip.children.length;heading.insertBefore(count,cue);
        strip.addEventListener('focusin',e=>{
          const i=[...strip.children].indexOf(e.target);
          if(i>=0)count.textContent=(i+1)+' / '+strip.children.length;
        });
      }
      let ticking=false;
      const update=()=>{
        const atEnd=strip.scrollWidth-strip.clientWidth-strip.scrollLeft<=2;
        if(cue.hidden!==atEnd)cue.hidden=atEnd;
      };
      const schedule=()=>{
        if(ticking)return;
        ticking=true;
        requestAnimationFrame(()=>{ticking=false;if(strip.isConnected)update();});
      };
      strip.addEventListener('scroll',schedule,{passive:true});
      strip.addEventListener('tv-shelf-resize',schedule);
      collectionObserver?.observe(strip);
      update();
    }
  }
  let featuredHeightObserver;
  let syncFeaturedHeight=()=>{};
  window.addEventListener('resize',()=>syncFeaturedHeight(),{passive:true});
  function matchFeaturedHeight(){
    featuredHeightObserver?.disconnect();
    syncFeaturedHeight=()=>{};
    const strip=app.querySelector('.portal-page--home .tv-collection-shelf');
    const player=app.querySelector('.portal-page--home .tv-featured-player-grid>.tv-player-tile');
    if(!strip||!player)return;
    syncFeaturedHeight=()=>{
      if(!strip.isConnected||!player.isConnected)return;
      const height=player.getBoundingClientRect().height;
      if(height>0)strip.style.setProperty('--tv-featured-matched-height',Math.round(height*100)/100+'px');
    };
    syncFeaturedHeight();
    if(typeof ResizeObserver==='function'){
      featuredHeightObserver=new ResizeObserver(syncFeaturedHeight);
      featuredHeightObserver.observe(player);
    }
  }
  function decorate() {
    const nav=side();
    if(!nav.length || previous===nav[0])return;
    previous=nav[0];
    enhanceAbout();
    mountMatchCompetition();
    mountCarousel();
    mountFeaturedPeek();
    matchFeaturedHeight();
    mountSabahPlayBrand();
    nav[0].parentElement.id='tv-floating-nav';
    nav[0].parentElement.setAttribute('aria-label','TV navigation');
    for(const button of nav){
      const icon=[...app.querySelectorAll('.header-menu button')].find(b=>b.dataset.page===button.dataset.page)?.querySelector('svg');
      if(icon)button.prepend(icon.cloneNode(true));
    }
    buildToggle();
    root.classList.add('tv-float-ready');
    setMenu(open,false,false);
    if(restoreAbout){
      restoreAbout=false;
      nav.find(b=>b.dataset.page==='about')?.click();
      return;
    }
    if(requested){
      requested=null;
      main()?.scrollTo(0,0);
      focusContent();
    } else if(open)active()?.focus({preventScroll:true});
    else if(first)trigger.focus({preventScroll:true});
    first=false;
  }
  new MutationObserver(decorate).observe(app,{childList:true});
  decorate();
  window.addEventListener('popstate',e=>{const shown=!!e.state?.sabahTvMenu;if(open!==shown)setMenu(shown,true,false);});
  document.addEventListener('click',e=>{
    const btn=e.target.closest('#app>header>nav>button[data-page]');
    if(btn){
      if(history.state?.sabahTvMenu&&history.state.sabahTvRoute?.page===btn.dataset.page){
        e.preventDefault();e.stopImmediatePropagation();setMenu(false);return;
      }
      requested=btn.dataset.page;
      setMenu(false,false,false);
    }
  },true);
  function showRosterPosition(panel,focusNew){
    const roster=panel?.closest('.tv-position-pages');
    if(!roster)return;
    roster.querySelectorAll('[data-tv-position-page]').forEach(page=>{page.hidden=page!==panel;});
    panel.querySelector('.tv-position-strip')?.dispatchEvent(new Event('tv-shelf-resize'));
    if(focusNew){
      const tile=panel.querySelector('[data-player-number],[data-jdt-player],.tv-position-empty');
      tile?.focus({preventScroll:true});
      main()?.scrollTo({top:0,behavior:'instant'});
      tile?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
  }
  app.addEventListener('tv-position-reveal',e=>showRosterPosition(e.target,false));
  function rosterDirection(f,key){
    const panel=f?.closest('[data-tv-position-page]');
    if(!panel)return false;
    if(key==='ArrowUp'||key==='ArrowDown'){
      const next=key==='ArrowUp'?panel.previousElementSibling:panel.nextElementSibling;
      if(next)showRosterPosition(next,true);
      else if(key==='ArrowUp')trigger?.focus({preventScroll:true});
      return true;
    }
    const next=key==='ArrowLeft'?f.previousElementSibling:f.nextElementSibling;
    if(next?.matches('.tv-player-tile')){
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
    return true;
  }
  let lastRosterWheel=0;
  app.addEventListener('wheel',e=>{
    const panel=e.target.closest('[data-tv-position-page]');
    if(open||!panel||Math.abs(e.deltaY)<12||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
    e.preventDefault();
    if(performance.now()-lastRosterWheel<300)return;
    const next=e.deltaY>0?panel.nextElementSibling:panel.previousElementSibling;
    if(next){lastRosterWheel=performance.now();showRosterPosition(next,true);}
  },{passive:false});
  function chooseDirectional(focused,key){
    const a=focused.getBoundingClientRect();
    const ax=(a.left+a.right)/2, ay=(a.top+a.bottom)/2;
    const horizontal=key==='ArrowLeft'||key==='ArrowRight';
    const sign=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
    let winner,cost=Infinity;
    for(const el of controls()){
      if(el===focused)continue;
      const b=el.getBoundingClientRect(), bx=(b.left+b.right)/2, by=(b.top+b.bottom)/2;
      const along=(horizontal?bx-ax:by-ay)*sign, across=Math.abs(horizontal?by-ay:bx-ax);
      if(along<=8)continue;
      if(horizontal&&(a.bottom<b.top-8||b.bottom<a.top-8))continue;
      const score=along+2.8*across;
      if(score<cost){winner=el;cost=score;}
    }
    return winner;
  }
  function focusMatchGrid(focused,key){
    const shelf=focused.closest('.tv-matches-grid .tv-match-shelf');
    if(!shelf||!focused.matches('button.tv-match-tile'))return false;
    const cards=[...shelf.querySelectorAll(':scope > button.tv-match-tile:not(:disabled)')];
    const index=cards.indexOf(focused);
    if(index<0)return false;
    // The Matches layout is a CSS grid; avoid measuring every card on each D-pad press.
    const columns=getComputedStyle(shelf).gridTemplateColumns.trim().split(/\s+/).length;
    if(columns<1)return false;
    const col=index%columns;
    let target;
    switch(key){
      case 'ArrowLeft': if(col===0)return false;target=cards[index-1];break;
      case 'ArrowRight': if(col===columns-1)return true;target=cards[index+1];break;
      case 'ArrowUp': target=cards[index-columns];break;
      case 'ArrowDown': target=cards[index+columns];break;
    }
    if(!target)return key==='ArrowRight';
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    return true;
  }
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(open&&(e.key==='Escape'||e.key==='BrowserBack'||e.key==='GoBack')){
      setMenu(false);e.preventDefault();return;
    }
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;
    const f=document.activeElement;
    if(!open&&(app.querySelector('[aria-modal="true"],dialog[open]')||f?.matches('input,select,textarea')))return;
    if(open){
      const links=side(), i=Math.max(0,links.indexOf(f));
      if(e.key==='ArrowDown')links[Math.min(links.length-1,i+1)]?.focus();
      if(e.key==='ArrowUp')links[Math.max(0,i-1)]?.focus();
      if(e.key==='ArrowRight'){if(history.state?.sabahTvMenu){setMenu(false);}else{setMenu(false,false);focusContent();}}
      e.preventDefault();
    }else if(f===trigger||f===document.body){
      if(e.key==='ArrowLeft'){setMenu(true);e.preventDefault();}
      if(e.key==='ArrowDown'){focusContentDown();e.preventDefault();}
      if(e.key==='ArrowRight'){focusContent();e.preventDefault();}
    }else if(f===main()){
      if(e.key==='ArrowLeft'){setMenu(true);e.preventDefault();}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        f.scrollTop+=(e.key==='ArrowDown'?1:-1)*Math.round(f.clientHeight*.7);
        e.preventDefault();
      }
    }else if(main()?.contains(f)){
      const competition=matchCompetition(),firstCard=firstMatchCard();
      if(competition&&e.key==='ArrowDown'&&f===competition&&firstCard){
        firstCard.focus({preventScroll:true});firstCard.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});e.preventDefault();return;
      }
      if(competition&&e.key==='ArrowUp'&&f===firstCard){
        competition.focus({preventScroll:true});competition.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});e.preventDefault();return;
      }
      if(focusMatchGrid(f,e.key)){e.preventDefault();return;}
      if(rosterDirection(f,e.key)){e.preventDefault();return;}
      const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight';
      const row=f.closest('.tv-stats-strip,.tv-stats-comp');
      if(horizontal&&row){
        const all=[...row.querySelectorAll('button:not(:disabled)')],i=all.indexOf(f);
        const target=all[i+(e.key==='ArrowLeft'?-1:1)];
        if(target&&i>=0){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});e.preventDefault();return;}
        if(e.key==='ArrowRight'){e.preventDefault();return;}
      }
      const next=chooseDirectional(f,e.key);
      if(next){
        const shelfStrip=f.closest('.tv-shelf-has-next>.tv-shelf-cards');
        const withinShelf=(e.key==='ArrowLeft'||e.key==='ArrowRight')&&shelfStrip?.contains(next);
        next.focus({preventScroll:true});
        next.scrollIntoView(withinShelf?{block:'nearest',inline:'nearest',behavior:'instant'}:{block:'nearest',inline:'nearest'});
        e.preventDefault();
      }
      else if(e.key==='ArrowLeft'){setMenu(true);e.preventDefault();}
    }
  });
})();
