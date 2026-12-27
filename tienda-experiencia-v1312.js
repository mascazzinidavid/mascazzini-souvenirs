/* Customer journey: combined filters, relevant recommendations, repeat-order shortcut. */
(()=>{
'use strict';
const fields=[['q','search'],['categoria','category'],['ocasion','collection'],['material','material'],['orden','sort'],['precio','ms1120-price']];
function catalog(){
 const filterBox=document.querySelector('#catalogo .filterbox');if(!filterBox)return;
 const controls=()=>fields.map(([key,id])=>[key,$(id)?.value.trim()||'']);
 const signature=()=>JSON.stringify(controls());let last=signature();
 function persistFilters(){
  const next=signature();if(next===last)return;last=next;
  const url=new URL(ROUTE.favorites?'favoritos.html':'catalogo.html',location.href);
  for(const [name,value] of controls())if(value)url.searchParams.set(name,value);
  try{history.replaceState(history.state,'',url)}catch{}
 }
 const priorRender=render;render=function(){priorRender();persistFilters()};
 for(const id of ['category','collection','material','sort'])$(id).onchange=()=>render();
 $('clear').onclick=()=>{for(const [,id] of fields)if($(id))$(id).value='';onlyFav=ROUTE.favorites===true;render();};
 // Place existing chips outside the collapsed filters, so they can be removed even on mobile.
 const chips=document.querySelector('.ms-filter-chips'),details=filterBox.closest('details.ms125-filters');
 if(chips&&details&&details.contains(chips))details.after(chips);
 if(chips)chips.setAttribute('aria-label','Filtros activos');
 const head=document.querySelector('#catalogo .section-head');if(head)head.setAttribute('aria-label','Resultados del catálogo');
}
function recommendations(){
 const sku=new URLSearchParams(location.search).get('sku'),p=bySku.get(sku);
 const section=document.querySelector('.ms1120-related');if(!p||!section)return;
 const occasion=!!p.collection&&!['Regalos y decoración','General'].includes(p.collection);
 const score=x=>(x.imageKey&&x.imageKey===p.imageKey&&x.category!==p.category?100:0)+(occasion&&x.collection===p.collection?40:0)+(x.category===p.category?24:0)+(x.material===p.material?3:0)+(x.retail>0?1:0);
 const eligible=products.filter(x=>x.sku!==p.sku&&(x.category===p.category||occasion&&x.collection===p.collection||x.imageKey&&x.imageKey===p.imageKey&&x.category!==p.category));
 eligible.sort((a,b)=>score(b)-score(a)||a.sku.localeCompare(b.sku,'es',{numeric:true}));
 const usedImages=new Set(),chosen=[];
 // Offer one matching presentation, then different photos/models instead of duplicate variants.
 for(const x of eligible){const key=x.imageKey||x.sku;if(usedImages.has(key))continue;if(key===p.imageKey&&x.category===p.category)continue;chosen.push(x);usedImages.add(key);if(chosen.length===4)break;}
 if(!chosen.length){section.remove();return;}
 section.querySelector('h2').textContent='También te puede interesar';
 section.querySelector('p').textContent='Modelos relacionados por ocasión, tipo de producto o presentación.';
 section.querySelector('.grid').innerHTML=chosen.map(card).join('');
 document.querySelector('#product-page .related')?.remove();
}
function repeatShortcut(){
 const root=document.querySelector('#bag-page');if(!root)return;
 const row=document.createElement('div');row.className='ms1312-repeat';
 const a=document.createElement('a');a.href='seguimiento.html';a.textContent='Ver solicitudes anteriores y volver a pedir';a.className='btn outline';row.append(a);root.after(row);
}
document.addEventListener('ms-store-ready',()=>{
 if(typeof isCatalog==='undefined'||typeof products==='undefined')return;
 if(isCatalog)catalog();
 if(isProduct)recommendations();
 if(isBag)repeatShortcut();
},{once:true});
})();
