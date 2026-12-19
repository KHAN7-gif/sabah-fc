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
  function decorateFilters(){
    const filters=board.querySelector('.three-goal-filters');
    if(!filters)return true;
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
    requestAnimationFrame(fit);
  };
  new MutationObserver(mount).observe(app,{childList:true});
  window.addEventListener('resize',fit,{passive:true});
  mount();
})();
