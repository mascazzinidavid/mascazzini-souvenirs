(()=>{'use strict';
const dlg=document.querySelector('.ux-menu-dialog');if(!dlg||dlg.classList.contains('ms-menu-premium'))return;
// Canonical navigation: independent of older category lists or cached data.
const entries=[['Souvenirs','souvenirs'],['Centros de mesa','centros-de-mesa'],['Navidad','navidad'],['Egresados','egresados'],['Bandejas','bandejas'],['Bomboneras','bomboneras'],['Cajas de té','cajas-de-te'],['Cajas infantiles','cajas-infantiles'],['Llaveros','llaveros'],['Maceteros','maceteros'],['Porta celulares','porta-celulares'],['Portarretratos','portarretratos'],['Portavelas','portavelas'],['Servilleteros','servilleteros']];
const grid=dlg.querySelector('.ux-menu-links');if(grid){grid.replaceChildren(...entries.map(([label,slug])=>{const a=document.createElement('a');a.href=slug+'.html';a.textContent=label;return a;}));}
dlg.dataset.menuVersion='1008';
const icons={
'Souvenirs':'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C5 8 4 2 8 3c2 0 4 5 4 5s2-5 4-5c4-1 3 5-4 5"/>',
'Centros de mesa':'<path d="M3 12h18c-1 4-4 6-9 6s-8-2-9-6Zm9 6v3m-4 0h8M12 12V5m0 4C6 9 5 4 5 4c5 0 7 3 7 5Zm0 0c6 0 7-5 7-5-5 0-7 3-7 5Z"/>',
'Egresados':'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5c4 3 8 3 12 0v-5m4-2v7"/>',
'Navidad':'<path d="m12 2 5 7h-3l6 6h-4l5 5H3l5-5H4l6-6H7l5-7Zm0 18v2"/>',
'Bandejas':'<path d="m5 7-3 10h20L19 7H5Zm2 3h10l1 4H6l1-4Z"/>',
'Bomboneras':'<path d="M4 8h16l-2 13H6L4 8Zm-1 0h18M6 5c2-3 10-3 12 0M12 13c-3-4-6 1 0 5 6-4 3-9 0-5Z"/>',
'Cajas de té':'<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9Zm14 1h2a3 3 0 0 1 0 6h-2M2 22h20M8 6c-3-2 3-3 0-5m5 5c-3-2 3-3 0-5"/>',
'Cajas infantiles':'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M8 8V5h8v3m-4 7 1.5 2 2.5.5-1.7 1.5"/>',
'Colgantes navideños':'<circle cx="12" cy="14" r="8"/><path d="M10 6V3h4v3M12 3V1M5 11q3 3 7 0t7 0M5 17q3-3 7 0t7 0"/>',
'Llaveros':'<circle cx="15" cy="7" r="5"/><path d="m11 11-8 8v3h4v-3h3v-3l3-3"/>',
'Maceteros':'<path d="M5 13h14l-2 9H7l-2-9Zm7 0V5m0 6C5 11 4 4 4 4c6 0 8 4 8 7Zm0-2c0-5 5-7 8-7 0 5-3 7-8 7Z"/>',
'Pesebres':'<path d="m2 11 10-8 10 8M4 10v11h16V10M12 2v4m-2-2h4M7 21v-5l3-3 3 3v5m2 0v-5h3v5"/>',
'Porta celulares':'<rect x="7" y="2" width="11" height="17" rx="2" transform="rotate(10 12 10)"/><path d="M9 19H4v3h16l-2-3M11 5h3"/>',
'Portarretratos':'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m4 18 6-6 4 4 3-3 4 5"/>',
'Portavelas':'<path d="M6 21h12M8 21V10h8v11M12 10V8c-4-1-2-5 0-7 3 3 4 6 0 7"/>',
'Servilleteros':'<path d="M3 20h18v2H3zm1 0v-7c0-2 2-3 4-2 0-3 2-5 4-5s4 2 4 5c2-1 4 0 4 2v7M8 17h8"/>',
'Todas las ocasiones':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18m-13 4h2m4 0h2m-8 4h2m4 0h2"/>',
'Venta por mayor':'<path d="m12 2 5 3v6l-5 3-5-3V5l5-3Zm0 6 5-3M7 5l5 3v6M2 14l5-3 5 3v6l-5 3-5-3v-6Zm0 0 5 3 5-3M7 17v6m10-12 5 3v6l-5 3-5-3m0-6 5 3 5-3m-5 3v6"/>',
'Revendedores':'<path d="m3 7 4-4 5 3 4-2 5 5-6 10-4 1-8-8V7Zm4 5 4-4 4 3m-3 5 3 3m-7-4 4 5"/>',
'Personalizar un diseño':'<path d="m14 5 5 5M4 20l4-1L21 6l-3-3L5 16l-1 4Z"/>',
'Planificar un evento':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18m-9 2 1 3 3 .5-2 2 1 3-3-2-3 2 1-3-2-2 3-.5 1-3Z"/>',
'Mis favoritos':'<path d="M20 5a5 5 0 0 0-8 2 5 5 0 0 0-8-2C-1 10 6 17 12 21c6-4 13-11 8-16Z"/>',
'Información de pedidos':'<rect x="5" y="3" width="14" height="19" rx="2"/><path d="M9 3V1h6v2M9 9h6M9 13h6M9 17h4"/>',
'Nosotros':'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
'Contacto':'<path d="M3 12a9 9 0 0 1 18 0v5h-4v-7h4M3 10h4v7H3v-7Zm18 7c0 3-3 4-8 4"/>',
'WhatsApp':'<path d="M3 21l2-5a9 9 0 1 1 4 4l-6 1Zm5-13c0 4 4 8 8 8l1-2-3-2-1 1-3-3 1-1-2-3-1 2Z"/>',
'Productos':'<path d="M4 8h16l1 13H3L4 8Zm4 0V6a4 4 0 0 1 8 0v2"/>',
'Servicios y contacto':'<path d="M3 12a9 9 0 0 1 18 0v5h-4v-7h4M3 10h4v7H3v-7Zm18 7c0 3-3 4-8 4"/>'};
function icon(label){let s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.65');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.innerHTML=icons[label]||icons.Contacto;return s;}
const head=dlg.querySelector('.ux-menu-head'),title=head.querySelector('h2'),close=head.querySelector('button');title.id='ms-menu-title';dlg.setAttribute('aria-labelledby',title.id);dlg.classList.add('ms-menu-premium');const brand=document.createElement('img');brand.className='ms-menu-logo';brand.src='imagenes/opt-v1104/efc535aafd0b2dca879cb323.png';brand.alt='Mascazzini Souvenirs';head.prepend(brand);close.textContent='';let x=icon('Contacto');x.innerHTML='<path d="m6 6 12 12M18 6 6 18"/>';close.append(x);
const body=document.createElement('div');body.className='ms-menu-scroll';for(const el of [...dlg.children])if(el!==head)body.append(el);dlg.append(body);
for(const h of body.querySelectorAll('h3')){let t=h.textContent;h.prepend(icon(t));}
const path=location.pathname.split('/').pop();for(const a of body.querySelectorAll('a')){let t=a.textContent;let span=document.createElement('span');span.textContent=t;let wrap=document.createElement('span');wrap.className='ms-menu-icon';wrap.append(icon(t.startsWith('WhatsApp')?'WhatsApp':t));a.replaceChildren(wrap,span);if(a.getAttribute('href')===path)a.setAttribute('aria-current','page');}
const strip=document.createElement('div');strip.className='ms-menu-end';strip.setAttribute('aria-hidden','true');dlg.append(strip);
})();