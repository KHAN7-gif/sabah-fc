// Additional jersey portraits are mockups, kept separate from the original player photo.
export const jerseyPortraits = {
 '7': [
  {src:'assets/players/7-blue.webp?v=actual-kit-20261211',en:'Blue · Mockup',bm:'Biru · Mockup'},
  {src:'assets/players/7-third.webp?v=two-stripe-collar-20261211',en:'Third · Mockup',bm:'Ketiga · Mockup'}
 ]
};
for(const number of [1,22,31,36]){
 jerseyPortraits[String(number)]=[
  {src:`assets/players/${number}-purple.webp?v=${number===36?'20261211-liwisleo-layered-sponsors':'20261211-juan-game'}`,keeper:true,color:'#8b38ad',en:'Purple · Mockup',bm:'Ungu · Mockup'},
  {src:[22,36].includes(number)?`assets/players/${number}-sky.webp?v=${number===36?'20261211-liwisleo-layered-sponsors':'20261211-juan-game'}`:`assets/players/${number}-keeper-kits.webp`,part:[22,36].includes(number)?undefined:0,keeper:true,color:'#cbe9f4',en:'Light blue · Mockup',bm:'Biru muda · Mockup'}
 ];
}
// Each paired asset holds blue on the left and third kit on the right.
for(const number of [2,3,5,8,9,10,13,14,17,18,20,21,23,28,33,34,70,72,76,88]){
 jerseyPortraits[String(number)]=[
  {src:`assets/players/${number}-kits.webp`,part:0,en:'Blue · Mockup',bm:'Biru · Mockup'},
  {src:`assets/players/${number}-kits.webp`,part:1,en:'Third · Mockup',bm:'Ketiga · Mockup'}
 ];
}
export function jerseyIcon(index,kit={}){
 const shape='M9 3 6 4 2 9l4 3 2-2v11h12V10l2 2 4-3-4-5-3-1c0 3-6 3-6 0Z';
 const color=kit.color||['#ef334e','#159bdf','#f3f5fa'][index]||'#f3f5fa';
 return `<svg viewBox="0 0 28 24" aria-hidden="true" focusable="false"><path d="${shape}" fill="${color}" stroke="#d8e7fa" stroke-width="1.2" stroke-linejoin="round"/>${index===2&&!kit.keeper?'<path d="M9 6v14" stroke="#ed334e" stroke-width="3"/><path d="M19 6v14" stroke="#138ed0" stroke-width="3"/>':''}<path d="M11 4q3 3 6 0" fill="none" stroke="white" stroke-width="1"/><circle cx="18" cy="9" r="1.3" fill="white"/></svg>`;
}
export function mountJerseyGallery(root,{language='en',interval=5000}={}){
 const slides=[...root.querySelectorAll('[data-jersey-slide]')];
 if(slides.length<2)return ()=>{};
 const controller=new AbortController(),options={signal:controller.signal};
 const buttons=[...root.querySelectorAll('[data-jersey-select]')],toggle=root.querySelector('[data-jersey-toggle]');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,paused=motion.matches,hover=false,focused=false;
 const update=()=>{
  slides.forEach((slide,i)=>{slide.hidden=i!==current});
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
  toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(paused?'<path d="m8 5 11 7-11 7Z" fill="currentColor"/>':'<path d="M7 5v14M17 5v14" stroke="currentColor" stroke-width="4"/>')+'</svg>';
  toggle.dataset.paused=String(paused);
  toggle.setAttribute('aria-label',language==='bm'?(paused?'Main slaid automatik':'Jeda slaid automatik'):(paused?'Play automatic slideshow':'Pause automatic slideshow'));
  toggle.title=toggle.getAttribute('aria-label');
 };
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{current=i;paused=true;update()},options));
 toggle.addEventListener('click',()=>{paused=!paused;update()},options);
 root.addEventListener('mouseenter',()=>hover=true,options);
 root.addEventListener('mouseleave',()=>hover=false,options);
 root.addEventListener('focusin',()=>focused=true,options);
 root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))focused=false},options);
 motion.addEventListener('change',e=>{if(e.matches){paused=true;update()}},options);
 const timer=setInterval(()=>{
  if(paused||hover||focused||document.hidden)return;
  current=(current+1)%slides.length;update();
 },interval);
 update();
 return ()=>{clearInterval(timer);controller.abort()};
}
