(()=>{'use strict';
function setup(){
const one=s=>document.querySelector(s);
if(one('#product-page .modal-info')&&typeof bySku!=='undefined'){
 const item=bySku.get(new URLSearchParams(location.search).get('sku'));
 if(item&&item.active!==false){
 const url=one('link[rel="canonical"]')?.href||location.href;
 const image=one('#product-page img')?.src;
 const name=item.name+' · '+item.category;
 document.title=name+' | Mascazzini Souvenirs';
 const meta=one('meta[property="og:title"]');if(meta)meta.content=document.title;
 const data={'@context':'https://schema.org','@type':'Product',name,sku:item.sku,url,category:item.category,brand:{'@type':'Brand',name:'Mascazzini Souvenirs'},description:one('meta[name="description"]')?.content};
 if(image&&/^https?:/.test(image)){data.image=image;const m=one('meta[property="og:image"]');if(m)m.content=image}
 if(item.retail>0)data.offers={'@type':'Offer',url,priceCurrency:'ARS',price:(item.retail/100).toFixed(2)};
 const tag=document.createElement('script');tag.type='application/ld+json';tag.textContent=JSON.stringify(data);document.head.append(tag);
 }
}
for(const id of ['bagopen','mobilebag']){let b=document.getElementById(id);if(b){b.setAttribute('aria-label','Abrir mi carrito');for(const t of b.childNodes)if(t.nodeType===3&&t.textContent.trim())t.textContent=id==='bagopen'?'Mi carrito ':'Carrito '}}
const menu=one('.ux-menu-links');if(menu){for(const [name,url] of [['Todos los productos','catalogo.html'],['Colecciones','colecciones.html'],['Mayoristas','mayoristas.html'],['Contacto','contacto.html'],['Consultar mi pedido','seguimiento.html']])if(!menu.querySelector('a[href="'+url+'"]')){let a=document.createElement('a');a.href=url;a.textContent=name;menu.append(a)}}
let filters=one('main #catalogo .filterbox');
if(filters&&!filters.closest('[hidden]')){
let d=document.createElement('details'),s=document.createElement('summary');d.className='ms125-filters';s.textContent='Filtrar y ordenar';filters.before(d);d.append(s,filters);for(let x of document.querySelectorAll('main .ms1120-share,main .ms-quick'))if(!d.contains(x))d.append(x);filters.classList.add('filters-expanded');let toggle=filters.querySelector('.filter-toggle-v10');if(toggle)toggle.hidden=true;
let search=one('#search');if(search){let label=search.closest('label');if(label&&label.querySelectorAll('input,select').length===1)label.classList.add('ms125-query')}
let top=one('.ux-search input');if(top&&search){top.value=search.value;top.form?.addEventListener('submit',ev=>{ev.preventDefault();
const suggestions=one('#ms-search-panel');
if(suggestions)suggestions.hidden=true;
top.setAttribute('aria-expanded','false');top.blur();
search.value=top.value.trim();search.dispatchEvent(new Event('input',{bubbles:true}));
clearTimeout(delay);render();d.scrollIntoView({block:'start'})});search.addEventListener('input',()=>top.value=search.value);document.addEventListener('click',()=>queueMicrotask(()=>{if(document.activeElement!==top)top.value=search.value}))}
}
const info=one('#product-page .modal-info');if(info){let details=info.querySelector('details.ux-specs'),intro=info.querySelector(':scope > p:not(.ux-size)');if(details&&intro&&intro.textContent.length>130)details.append(intro);let a=info.querySelector('[data-adddetail]');if(a)a.textContent='Agregar al carrito';let wa=info.querySelector('.ux-product-wa');if(wa)wa.textContent='Consultar modelo estándar';let note=one('#detailnote');if(note){let d=document.createElement('details');d.className='ms125-note';d.innerHTML='<summary>Agregar una observación</summary>';note.before(d);let l=one('label[for="detailnote"]');if(l)d.append(l);d.append(note)}}
let bagRoot=one('#bag-page');if(bagRoot){let tidy=()=>{let tools=bagRoot.querySelector('.buttons details'),save=bagRoot.querySelector('#ms3-savequote');if(save&&tools&&!tools.contains(save)){let parent=save.parentElement;tools.append(save);if(!parent.children.length)parent.remove()}let q=bagRoot.querySelector('.cart-summary');if(q&&!q.querySelector('details')){let extra=document.createElement('details');extra.innerHTML='<summary>Descuentos por volumen</summary>';for(const el of [...q.children])if(el.matches('.progress,.progress~p'))extra.append(el);if(extra.children.length>1)q.append(extra)}};tidy();new MutationObserver(tidy).observe(bagRoot,{childList:true,subtree:true})}
}
document.addEventListener('ms-store-ready',setup,{once:true})
})();
