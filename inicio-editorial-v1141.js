/* Home visual revision 1141. Read-only hydration of the same catalog and favorites. */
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
const grid=home.querySelector('.ed-featured');if(grid&&![...grid.children].some(c=>!c.hidden)){const note=document.createElement('p');note.textContent='Explorá todos los modelos disponibles en el catálogo.';grid.after(note);}
const input=document.querySelector('.ux-search input');if(input)input.placeholder='Buscá un producto, ocasión o modelo…';
// Legacy support nodes remain in the DOM for existing scripts. Do not hide notices or commercial status.
for(const el of document.querySelectorAll('main > .ms-hero, main > .ms-start, main > .ux-types, main > .ms-picks, main > #colecciones, main > .ms-services, main > .benefits'))el.hidden=true;
})();
