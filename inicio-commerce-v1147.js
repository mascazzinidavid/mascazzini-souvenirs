/* Home visual revision 1147. Read-only hydration of the same catalog and favorites. */
(()=>{'use strict';
if(typeof ROUTE==='undefined'||ROUTE.kind!=='home')return;
const home=document.querySelector('.ed-home');if(!home)return;
const fmt=new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:2});
for(const card of home.querySelectorAll('[data-home-feature]')){
 const sku=card.dataset.homeFeature,p=bySku.get(sku);
 if(!p){card.hidden=true;continue;}
 const image=card.querySelector('img'),src=pic(p);if(src&&image.getAttribute('src')!==src){image.src=src;image.removeAttribute('width');image.removeAttribute('height');}image.alt=p.name;
 card.querySelector('.hp-prodinfo strong').textContent=p.name;
 card.querySelector('.hp-prodinfo span').textContent=Number.isSafeInteger(p.retail)&&p.retail>0?fmt.format(p.retail/100):'Precio a consultar';
 const fav=card.querySelector('[data-fav]');fav.setAttribute('aria-label','Favorito: '+p.name);fav.setAttribute('aria-pressed',String(favs.has(sku)));fav.textContent=favs.has(sku)?'♥':'♡';fav.hidden=false;
}
for(const grid of home.querySelectorAll('.ed-featured'))if(![...grid.children].some(c=>!c.hidden)){const note=document.createElement('p');note.textContent='Explorá todos los modelos disponibles en el catálogo.';grid.after(note);}
const input=document.querySelector('.ux-search input');if(input)input.placeholder='Buscá un producto, ocasión o modelo…';
// Legacy support nodes remain in the DOM for existing scripts. Do not hide notices or commercial status.
for(const el of document.querySelectorAll('main > .ms-hero, main > .ms-start, main > .ux-types, main > .ms-picks, main > #colecciones, main > .ms-services, main > .benefits'))el.hidden=true;
})();

/* Carousel: edit the data-trend-slide sections in index.html to change campaigns. */
(()=>{'use strict';
 const root=document.querySelector('[data-trends-carousel]');if(!root||root.dataset.ready)return;
 const slides=[...root.querySelectorAll('[data-trend-slide]')], controls=root.querySelector('.sig-carousel-controls');
 if(slides.length<2||!controls)return;root.dataset.ready='true';
 const dots=controls.querySelector('.sig-carousel-dots'), count=controls.querySelector('.sig-carousel-count'), toggle=controls.querySelector('[data-trend-toggle]'), status=controls.querySelector('[data-trend-status]'), track=root.querySelector('.sig-carousel-track');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');let current=0,timer=null,paused=motion.matches,hover=false,focused=false;
 const pad=n=>String(n).padStart(2,'0');
 const buttons=slides.map((slide,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Mostrar '+slide.dataset.trendName);b.addEventListener('click',()=>{show(i,true);schedule()});dots.append(b);return b});
 function show(i,announce=false){current=(i+slides.length)%slides.length;slides.forEach((s,j)=>{s.hidden=j!==current;s.setAttribute('aria-label',`${j+1} de ${slides.length}: ${s.dataset.trendName}`);buttons[j].setAttribute('aria-current',String(j===current))});count.textContent=pad(current+1)+' / '+pad(slides.length);if(announce)status.textContent=slides[current].dataset.trendName;}
 function schedule(){clearTimeout(timer);timer=null;track.setAttribute('aria-live','off');if(!paused&&!hover&&!focused&&!document.hidden)timer=setTimeout(()=>{show(current+1);schedule()},6500);}
 function sync(){toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',paused?'Reproducir carrusel':'Pausar carrusel');schedule()}
 controls.querySelector('[data-trend-prev]').addEventListener('click',()=>{show(current-1,true);schedule()});controls.querySelector('[data-trend-next]').addEventListener('click',()=>{show(current+1,true);schedule()});toggle.addEventListener('click',()=>{paused=!paused;sync()});
 root.addEventListener('mouseenter',()=>{hover=true;schedule()});root.addEventListener('mouseleave',()=>{hover=false;schedule()});root.addEventListener('focusin',()=>{focused=true;schedule()});root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget)){focused=false;schedule()}});
 document.addEventListener('visibilitychange',schedule);motion.addEventListener('change',e=>{paused=e.matches;sync()});
 show(0);controls.hidden=false;sync();
})();
