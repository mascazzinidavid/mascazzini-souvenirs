(()=>{'use strict';
const labels={search:'Buscar productos',category:'Categoría de producto',collection:'Ocasión o colección',material:'Material',sort:'Ordenar productos',occasion:'Ocasión',qty:'Cantidad',quantity:'Cantidad',budget:'Presupuesto',model:'Modelo',size:'Medida'};
function labelControls(root){const elements=[];if(root.matches?.('input,select,textarea'))elements.push(root);elements.push(...(root.querySelectorAll?.('input,select,textarea')||[]));for(const e of elements){if(e.type==='hidden'||e.hasAttribute('aria-label')||e.hasAttribute('aria-labelledby')||e.labels?.length)continue;const label=labels[e.id]||e.getAttribute('placeholder')||e.getAttribute('title');if(label?.trim())e.setAttribute('aria-label',label.trim());}}
function secureLinks(root){const links=[];if(root.matches?.('a[target="_blank"]'))links.push(root);links.push(...(root.querySelectorAll?.('a[target="_blank"]')||[]));for(const a of links){a.relList.add('noopener','noreferrer');}}
function prepare(root){labelControls(root);secureLinks(root)}
function init(){const main=document.querySelector('main');if(main&&!document.querySelector('.ms114-skip')){if(!main.id)main.id='ms114-main';if(!main.hasAttribute('tabindex'))main.tabIndex=-1;let a=document.createElement('a');a.className='ms114-skip';a.href='#'+main.id;a.textContent='Ir al contenido principal';a.addEventListener('click',ev=>{ev.preventDefault();main.focus();main.scrollIntoView({block:'start'});});document.body.prepend(a);}
 prepare(document);let observer=new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)prepare(n);});observer.observe(document.body,{childList:true,subtree:true});
 // One neutral fallback; never substitute a different product photo.
 document.addEventListener('error',ev=>{let im=ev.target;if(!(im instanceof HTMLImageElement)||im.dataset.ms114Fallback||!im.getAttribute('src')||im.closest('[data-no-image-fallback]'))return;const raw=im.getAttribute('src');if(!/^(?:\.\/)?imagenes\//.test(raw))return;im.dataset.ms114Fallback='1';im.alt=(im.alt?im.alt+' — ':'')+'Imagen no disponible';im.src='imagenes/opt-v1104/no-disponible.svg';},true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
