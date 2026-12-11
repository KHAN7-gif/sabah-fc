// Additional jersey portraits are mockups, kept separate from the original player photo.
export const jerseyPortraits = {
 '7': [
  {src:'assets/players/7-blue.webp?v=actual-kit-20261211',en:'Blue · Mockup',bm:'Biru · Mockup'},
  {src:'assets/players/7-third.webp?v=two-stripe-collar-20261211',en:'Third · Mockup',bm:'Ketiga · Mockup'}
 ]
};
for(const number of [1,22,31,36]){
 jerseyPortraits[String(number)]=[
  {src:`assets/players/${number}-purple.webp`,placeholder:number===36,keeper:true,color:'#8b38ad',en:'Purple · Mockup',bm:'Ungu · Mockup'},
  {src:number===22?'assets/players/22-sky.webp':`assets/players/${number}-keeper-kits.webp`,part:number===22?undefined:0,placeholder:number===36,keeper:true,color:'#cbe9f4',en:'Light blue · Mockup',bm:'Biru muda · Mockup'}
 ];
}
export function keeperKitPlaceholder(cls,color='#1d9f58',label='Photo pending'){
 const safeLabel=label.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 return `<svg class="player-photo ${cls}" data-keeper-placeholder viewBox="0 0 300 400" role="img" aria-label="${safeLabel}"><path d="M100 75 65 87 20 160 65 188 85 160v170q65 20 130 0V160l20 28 45-28-45-73-35-12q-50 40-100 0Z" fill="${color}" stroke="#eaf1ff" stroke-width="3"/><path d="m100 75 50 32 50-32M22 157l44 29m169 0 43-29" fill="none" stroke="#fff" stroke-width="7"/><path d="m100 75 50 32 50-32" fill="none" stroke="#112b58" stroke-width="2"/><circle cx="190" cy="142" r="17" fill="#173864" stroke="white" stroke-width="2"/><text x="190" y="146" text-anchor="middle" font-size="10" fill="white">SFC</text><ellipse cx="150" cy="215" rx="57" ry="25" fill="#b89a4d"/><text x="150" y="224" text-anchor="middle" font-size="29" fill="white" font-style="italic">SAWIT</text><text x="150" y="375" text-anchor="middle" font-size="14" fill="#d8e7fa">${safeLabel}</text></svg>`;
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
