'use strict';
(() => {
  if(!document.documentElement.classList.contains('tv-mode')) return;
  const app=document.getElementById('app');
  if(!app) return;
  const rootSelector='.portal-page--tree-goals .stats-board';
  let board=null, page=0, pager=null, observer=null;
  const pageSize=()=>innerHeight>=900?6:innerHeight>=680?5:innerHeight>=495?4:innerHeight>=400?3:2;
  const isBM=()=>document.documentElement.lang.toLowerCase().startsWith('ms');
  const label=(en,bm)=>isBM()?bm:en;
  const rebuild=()=>{
    if(!board||!pager)return;
    const size=pageSize();
    const all=[...board.querySelectorAll('.stats-goal-row')];
    const filtered=all.filter(r=>!r.hidden);
    const pages=Math.max(1,Math.ceil(filtered.length/size));
    page=Math.min(Math.max(0,page),pages-1);
    const visible=new Set(filtered.slice(page*size,(page+1)*size));
    for(const row of all)row.toggleAttribute('data-tv-goal-other-page',!row.hidden&&!visible.has(row));
    pager.hidden=filtered.length===0;
    pager.querySelector('[data-tv-goal-page-count]').textContent=label('Page','Halaman')+' '+(page+1)+' / '+pages;
    for(const [direction,off] of [['prev',page===0],['next',page+1===pages]]){
      const b=pager.querySelector('[data-tv-goal-'+direction+']');
      b.textContent=direction==='prev'?'‹ '+label('Previous','Sebelum') : label('Next','Seterusnya')+' ›';
      b.setAttribute('aria-disabled',String(off));
    }
  };
  const move=step=>{page+=step;rebuild();};
  const competitions=[['league','Super League','Liga Super'],['fa','FA Cup','Piala FA'],['malaysia','Piala Malaysia','Piala Malaysia']];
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
    for(const [key,en,bm] of competitions){
      const b=document.createElement('button');b.type='button';b.textContent=label(en,bm);b.dataset.tvGoalLeague=key;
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
      half.querySelector(':scope > span').textContent=label('Time','Masa');
      half.querySelector('[data-goal-half=all]').textContent=label('All','Semua');
      half.querySelector('[data-goal-half=first]').textContent=label('1st Half','Separuh 1');
      half.querySelector('[data-goal-half=second]').textContent=label('2nd Half','Separuh 2');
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
    observer?.disconnect(); observer=null;
    board=next;page=0;pager=null;
    if(!board||!decorateFilters())return;
    const results=board.querySelector('.three-goal-results');
    if(!results)return;
    pager=document.createElement('div');pager.className='tv-goal-pager';pager.setAttribute('role','group');
    pager.setAttribute('aria-label',label('Goal list pages','Halaman senarai gol'));
    pager.innerHTML='<button type="button" data-tv-goal-prev></button><span data-tv-goal-page-count aria-live="polite" aria-atomic="true"></span><button type="button" data-tv-goal-next></button>';
    results.append(pager);
    const first=()=>{page=0;rebuild();};
    board.addEventListener('input',e=>{if(e.target.id==='threeGoalPlayer')first();});
    board.addEventListener('change',e=>{if(e.target.id==='threeGoalMatchday')first();});
    board.addEventListener('click',e=>{if(e.target.closest('[data-goal-half]'))first();});
    pager.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(b&&b.getAttribute('aria-disabled')!=='true')move(b.hasAttribute('data-tv-goal-prev')?-1:1);
    });
    pager.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      const step=e.key==='ArrowLeft'?-1:1;
      const b=pager.querySelector(step<0?'[data-tv-goal-prev]':'[data-tv-goal-next]');
      if(b.getAttribute('aria-disabled')==='true')return;
      e.preventDefault();e.stopPropagation();move(step);
    });
    observer=new MutationObserver(rebuild);
    observer.observe(board.querySelector('.stats-goal-list'),{subtree:true,attributes:true,attributeFilter:['hidden']});
    rebuild();
  };
  new MutationObserver(mount).observe(app,{childList:true});
  window.addEventListener('resize',rebuild,{passive:true});
  mount();
})();
