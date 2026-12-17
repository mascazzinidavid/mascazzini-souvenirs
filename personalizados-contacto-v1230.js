(()=>{'use strict';const C=window.MS_CUSTOM;if(!C)return;
 const get=sku=>typeof DATA!=='undefined'?DATA.products.find(p=>p.sku===sku):null;
 function fix(a){
 if(!(a instanceof HTMLAnchorElement))return;const href=a.getAttribute('href')||'',sku=a.dataset.msCustomSku;let m=href.match(/^(?:\.\/)?(?:personalizar|souvenirs-personalizados)\.html(?:\?sku=([^&#]+))?(?:#.*)?$/i);
 if(!sku&&!m&&!/^#personalizador(?:-nuevo)?$|^#personalizados$/.test(href))return;
 let p=null;try{p=sku?get(sku):m?.[1]?get(decodeURIComponent(m[1])):null}catch{}
 let qty=p?Number(document.getElementById('detailqty')?.value):undefined;
 a.href=C.href(p,qty);a.target='_blank';a.rel='noopener noreferrer';
 let label=sku&&p?'Consultar personalizado por WhatsApp · '+C.money(C.cents(p))+' c/u':/^(personalizar|personalizador|personalizar un diseño|personalizar un modelo|personalizar este modelo|creá tu diseño|probar una vista previa)$/i.test(a.textContent.trim())?'Personalizados por WhatsApp':null;
 if(label&&a.textContent!==label)a.textContent=label;
 }
 function scan(root){if(root?.matches?.('a[href]'))fix(root);root?.querySelectorAll?.('a[href]').forEach(fix)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>scan(document));else scan(document);
 document.addEventListener('ms-store-ready',()=>scan(document));document.addEventListener('input',e=>{if(e.target.id==='detailqty')document.querySelectorAll('[data-ms-custom-sku]').forEach(fix)});
 new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)scan(n)}).observe(document.documentElement,{childList:true,subtree:true});
 const sku=new URLSearchParams(location.search).get('sku');if(sku&&/personalizar\.html$/.test(location.pathname))document.addEventListener('ms-store-ready',()=>{let p=get(sku);if(p)for(let a of document.querySelectorAll('[data-legacy-custom]')){a.href=C.href(p);a.textContent='Consultar '+p.name+' por WhatsApp'}});
})();
