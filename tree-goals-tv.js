'use strict';
(() => {
  if(!document.documentElement.classList.contains('tv-mode')) return;
  const app=document.getElementById('app');
  if(!app) return;
  const rootSelector='.portal-page--tree-goals .stats-board';
  let board=null,list=null;
  const isBM=()=>document.documentElement.lang.toLowerCase().startsWith('ms');
  const label=(en,bm)=>isBM()?bm:en;
  const fit=()=>{
    if(!list||!list.isConnected)return;
    const bounds=list.getBoundingClientRect();
    const mainBottom=list.closest('main')?.getBoundingClientRect().bottom ?? innerHeight;
    list.style.maxHeight=Math.max(60,Math.floor(Math.min(innerHeight,mainBottom)-bounds.top-22))+'px';
  };
  const competitions=[['all','All','Semua'],['league','Super League','Liga Super'],['fa','FA Cup','Piala FA'],['malaysia','Piala Malaysia','Piala Malaysia']];
  const competitionLogos={league:'liga-super',fa:'piala-fa',malaysia:'piala-malaysia'};
  function timeIcon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('tv-goal-time-icon');
    const accent=key==='all'?'M12 7v5l3 2':key==='first'?'M12 4a8 8 0 0 0 0 16z':'M12 4a8 8 0 0 1 0 16z';
    svg.innerHTML='<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="'+accent+'" '+(key==='all'?'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"':'fill="currentColor"')+'/>';
    return svg;
  }
  let pendingLeagueFocus='';
  function decorateFilters(){
    const filters=board.querySelector('.three-goal-filters');
    const select=filters?.querySelector('#threeGoalLeague');
    if(!select)return true;
    if(!competitions.some(([key])=>key===select.value)){
      select.value='league';
      select.dispatchEvent(new Event('change',{bubbles:true}));
      return false;
    }
    select.closest('label').hidden=true;
    const matchday=filters.querySelector('#threeGoalMatchday');
    if(matchday){
      matchday.closest('label').hidden=true;
      if(matchday.value!=='all'){matchday.value='all';matchday.dispatchEvent(new Event('change',{bubbles:true}));}
    }
    const player=filters.querySelector('#threeGoalPlayer');
    if(player){
      player.closest('label').hidden=true;
      if(player.value){player.value='';player.dispatchEvent(new Event('input',{bubbles:true}));}
    }
    const block=document.createElement('div');block.className='tv-goal-league-block';
    const caption=document.createElement('span');caption.textContent=label('Competition','Pertandingan');
    const group=document.createElement('div');group.className='tv-goal-league-tabs';group.setAttribute('role','group');
    group.setAttribute('aria-label',caption.textContent);
    group.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||!e.target.matches('[data-tv-goal-league]'))return;
      const next=e.key==='ArrowRight'?e.target.nextElementSibling:e.target.previousElementSibling;
      if(!next)return;
      e.preventDefault();e.stopPropagation();next.focus({preventScroll:true});
    });
    for(const [key,en,bm] of competitions){
      const b=document.createElement('button');b.type='button';b.dataset.tvGoalLeague=key;
      if(key==='all'){
        b.setAttribute('aria-label',label('All competitions','Semua pertandingan'));
        const ico=document.createElementNS('http://www.w3.org/2000/svg','svg');
        ico.setAttribute('viewBox','0 0 24 24');ico.setAttribute('aria-hidden','true');ico.classList.add('tv-goal-time-icon');
        ico.innerHTML='<path d="M8 4h8v6a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 1h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
        b.append(ico);
      }else{
        const img=document.createElement('img');img.className='tv-goal-competition-logo';
        img.src='assets/competition-svg/'+competitionLogos[key]+'.svg';img.alt='';
        b.append(img);
      }
      const title=document.createElement('span');title.textContent=label(en,bm);b.append(title);
      b.setAttribute('aria-pressed',String(select.value===key));
      b.addEventListener('click',()=>{
        if(select.value===key)return;
        pendingLeagueFocus=key;
        select.value=key;
        select.dispatchEvent(new Event('change',{bubbles:true}));
      });
      group.append(b);
    }
    block.append(caption,group);filters.prepend(block);
    const half=filters.querySelector('.three-goal-half');
    if(half){
      const timeLabel=label('Time','Masa');
      half.querySelector(':scope > span').textContent=timeLabel;
      half.setAttribute('role','group');
      half.setAttribute('aria-label',timeLabel);
      for(const [key,en,bm] of [['all','All','Semua'],['first','1st Half','Separuh 1'],['second','2nd Half','Separuh 2']]){
        const button=half.querySelector('[data-goal-half='+key+']');
        const title=document.createElement('span');title.textContent=label(en,bm);button.replaceChildren(timeIcon(key),title);
        if(key==='all')button.setAttribute('aria-label',label('All time','Semua masa'));
      }
      block.after(half);
    }
    if(pendingLeagueFocus){
      group.querySelector('[data-tv-goal-league="'+pendingLeagueFocus+'"]')?.focus({preventScroll:true});
      pendingLeagueFocus='';
    }
    return true;
  }
  const mount=()=>{
    const next=app.querySelector(rootSelector);
    if(next===board)return;
    board=next;list=null;
    if(!board||!decorateFilters())return;
    list=board.querySelector('.stats-goal-list');
    if(!list)return;
    list.tabIndex=0;
    list.setAttribute('data-tv-scroll-region','');
    list.setAttribute('aria-label',label('Goal list. Use up and down to scroll.','Senarai gol. Guna atas dan bawah untuk skrol.'));
    list.addEventListener('keydown',e=>{
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
      if(e.key==='ArrowUp'&&list.scrollTop<=1){list.scrollTop=0;return;}
      const row=list.querySelector('.stats-goal-row:not([hidden])');
      const step=Math.round((row?.getBoundingClientRect().height||50)+8);
      e.preventDefault();e.stopPropagation();
      list.scrollTop+=(e.key==='ArrowDown'?1:-1)*step;
    });
    board.addEventListener('click',e=>{
      if(e.target.closest('button[data-goal-half]'))list.scrollTop=0;
    });
    requestAnimationFrame(fit);
  };
  new MutationObserver(mount).observe(app,{childList:true});
  window.addEventListener('resize',fit,{passive:true});
  mount();
})();
