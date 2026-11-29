/* Home only. All catalog data, prices, favorite and navigation logic are unchanged. */
(()=>{'use strict';
if(ROUTE.kind!=='home')return;
const root=document.querySelector('main');
const svg=(path)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const icons={bag:svg('<path d="M5 8h14l1 13H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2"/>'),pen:svg('<path d="m4 16 12-12 4 4L8 20H4v-4Zm10-10 4 4"/>'),factory:svg('<path d="M3 21V10l6-4v5l6-4v5h6v9H3Zm14-9V3h3v9M7 16h2m3 0h2m3 0h2"/>'),truck:svg('<path d="M2 5h13v12H2V5Zm13 5h4l3 4v3h-7M4 17a2 2 0 1 0 4 0m9 0a2 2 0 1 0 4 0"/>'),chat:svg('<path d="M21 11a9 9 0 0 1-13 8l-5 2 2-5A9 9 0 1 1 21 11Z"/><path d="M8 7c-2 2 2 8 6 9l2-2-3-2-1 1-2-2 1-1-2-3Z"/>'),cap:svg('<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5c4 3 8 3 12 0v-5m4-2v7"/>')};
const p=sku=>bySku.get(sku), picture=(sku,l='lazy')=>p(sku)?img(p(sku),l):'';
const categoryCards=[['Souvenirs','MS-BAU-ELE-02-S'],['Centros de mesa','MS-15-01-C'],['Portarretratos','MS-EGR-POR-01'],['Llaveros','MS-EGR-LLA-04'],['Portavelas','PV-015-03'],['Cajas de té','MS-CTE-06'],['Bandejas','MS-BAN-05'],['Servilleteros','MS-SER-06'],['Navidad','MS-NAV-ARB-04']];
const tile=([label,sku])=>`<a class="hp-cat" href="${esc(categoryPath(label))}">${picture(sku)}<strong>${esc(label)}</strong></a>`;
const price=p=>p.retail==null?'Precio a consultar':new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS'}).format(p.retail/100);
const featured=['MS-BAU-ELE-01-S','MS-COM-01-C','MS-CTE-04'].map(p).filter(Boolean).map(x=>`<article class="hp-product"><a class="hp-photo" href="${esc(productPath(x.sku))}">${img(x)}</a><button type="button" class="hp-fav" data-fav="${esc(x.sku)}" aria-pressed="${favs.has(x.sku)}" aria-label="Favorito: ${esc(x.name)}">${favs.has(x.sku)?'♥':'♡'}</button><a class="hp-prodinfo" href="${esc(productPath(x.sku))}"><strong>${esc(x.name)}</strong><span>${esc(price(x))}</span><i aria-hidden="true">›</i></a></article>`).join('');
const section=document.createElement('div');section.className='hp-home';section.innerHTML=`
<section class="hp-hero" aria-label="Presentación"><div class="hp-herotext"><h1>Productos de fibrofácil hechos para tus momentos especiales</h1><p>Diseños en MDF para souvenirs, eventos, decoración y más.</p><div class="hp-actions"><a class="hp-button hp-primary" href="catalogo.html">${icons.bag} Ver catálogo <span>›</span></a><a class="hp-button hp-outline" href="personalizar.html">${icons.pen} Personalizar <span>›</span></a></div></div><a class="hp-heroimage" href="${productPath('MS-BAU-ELE-06-S')}" aria-label="Ver modelo de bautismo">${picture('MS-BAU-ELE-06-S','eager')}</a></section>
<div class="hp-wrap"><div class="hp-benefits"><div>${icons.factory}<span>Fabricación<br>propia</span></div><a href="personalizar.html">${icons.pen}<span>Personalizados<br>a tu medida</span></a><a href="contacto.html">${icons.truck}<span>Envíos<br>a coordinar</span></a><a href="https://wa.me/5493855184583" target="_blank" rel="noopener noreferrer">${icons.chat}<span>Atención por<br>WhatsApp</span></a></div>
<section class="hp-section"><div class="hp-heading"><h2>Categorías</h2><a href="catalogo.html">Ver todas ›</a></div><div class="hp-categories">${categoryCards.map(tile).join('')}</div><a class="hp-egresados" href="egresados.html">${picture('MS-EGR-CEN-01')}<div><h3>Egresados</h3><p>Recuerdos únicos para fin de curso y graduaciones.</p></div><span aria-hidden="true">›</span></a></section>
<section class="hp-section"><div class="hp-heading"><h2>Destacados</h2><a href="catalogo.html">Ver todos ›</a></div><div class="hp-featured">${featured}</div></section>
<a class="hp-banner" href="personalizar.html">${picture('MS-BAU-ELE-02-S')}<div><h3>Diseños personalizados</h3><p>Contanos tu idea y la hacemos en MDF.</p></div><span class="hp-button hp-primary">${icons.pen} Solicitar diseño ›</span></a>
<section class="hp-secondary"><a href="colecciones.html">Ver todas las ocasiones <span>›</span></a><a href="mayoristas.html">Venta por mayor y revendedores <span>›</span></a></section></div>`;
// Keep original initialized elements available for the existing scripts, but out of the visual home.
const previous=document.getElementById('inicio-premium-estatico');
if(previous){const version=previous.querySelector('.hp-version');if(version)section.append(version);previous.replaceWith(section);}else root.prepend(section);
for(const child of [...root.children])if(child!==section)child.hidden=true;document.body.classList.add('hp-premium');
const logo=document.querySelector('.mast #logo');if(logo)logo.src='logo-horizontal-v1006.png';const foot=document.getElementById('footerlogo');if(foot)foot.src='logo-horizontal-v1006.png';
const search=document.querySelector('.ux-search input');if(search)search.placeholder='¿Qué estás buscando en fibrofácil?';
})();
