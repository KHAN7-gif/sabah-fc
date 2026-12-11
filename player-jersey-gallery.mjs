// Additional jersey portraits are mockups, kept separate from the original player photo.
export const jerseyPortraits = {
 '7': [
  {src:'assets/players/7-blue.webp?v=actual-kit-20261211',en:'Blue · Mockup',bm:'Biru · Mockup'},
  {src:'assets/players/7-third.webp',en:'Third · Mockup',bm:'Ketiga · Mockup'}
 ]
};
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
  toggle.textContent=language==='bm'?(paused?'Main':'Jeda'):(paused?'Play':'Pause');
  toggle.setAttribute('aria-label',language==='bm'?(paused?'Main slaid automatik':'Jeda slaid automatik'):(paused?'Play automatic slideshow':'Pause automatic slideshow'));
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
