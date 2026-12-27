(async()=>{
 const scripts=JSON.parse(document.getElementById('ms-store-scripts').textContent);
 const revised=new Set(['tienda-v1027.js','compra-v1101.js','comercio-v300-v1027.js','inicio-commerce-v1147.js','lanzamiento-v1155-cliente.js','tienda-experiencia-v1312.js','modern-v200.js','motor-v1101.js','mascazzinito-pro-v1029.js']);
 scripts.push('tienda-experiencia-v1312.js');
 const guided=/\/(eventos|compra-pro)\.html$/.test(location.pathname);
 if(guided){scripts.push('motor-comercial-v1315.js','planificador-v1315.js');revised.add('motor-comercial-v1315.js');revised.add('planificador-v1315.js');const css=document.createElement('link');css.rel='stylesheet';css.href='comercial-v1315.css?v=1315';document.head.append(css)}
 
 const scriptURL=src=>src+(src.includes('?')?'&':'?')+'build='+(revised.has(src.split('?')[0])?'1315':'1190');
 if(!document.querySelector('link[href^="tienda-v1308.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='tienda-v1308.css?v=1308';document.head.append(css);}

 const extraCSS=document.createElement('link');extraCSS.rel='stylesheet';extraCSS.href='tienda-v1312.css?v=1314';document.head.append(extraCSS);
 for(const src of scripts){let l=document.createElement('link');l.rel='preload';l.as='script';l.href=scriptURL(src);document.head.append(l)}

 const cfg=window.MS_CLOUD||{};
 async function catalog(){if(cfg.projectId&&cfg.apiKey){try{
 const url='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)/documents/publico/catalogo?key='+encodeURIComponent(cfg.apiKey);
 const fetchCatalog=()=>fetch(url,{cache:'no-store',signal:AbortSignal.timeout(4200)});
 const res=await fetchCatalog();
 if(res.ok){const doc=await res.json();const changes=JSON.parse(doc.fields?.contenido?.stringValue||'{}');
 if(!changes||typeof changes!=='object'||Array.isArray(changes))throw Error('Formato');
 window.MS_CATALOG_STATUS={source:'cloud',updated:doc.updateTime};
 for(const p of DATA.products){const v=changes[p.sku];if(!v||typeof v!=='object')continue;if(Object.hasOwn(v,'retail'))p.retail=Number.isSafeInteger(v.retail)&&v.retail>0&&v.retail<=1e10?v.retail:null;if(typeof v.active==='boolean')p.active=v.active;if(typeof v.name==='string'&&v.name.trim()&&v.name.length<=120)p.name=v.name;
 if(p.sizeDraft&&typeof v.size==='string'&&v.size.trim()&&v.size.length<=110){
 p.size=v.size.trim();p.description=(p.description||'').replace(/medidas? a confirmar/gi,p.size);
 }
 }}
 else throw Object.assign(Error('Catálogo'),{status:res.status});
 }catch(e){window.MS_CATALOG_STATUS={source:'base',reason:e.status||e.name};console.warn('Catálogo local',e.status||e.name);
 const n=document.createElement('p');n.textContent='Precios de referencia del catálogo. Confirmá el importe y la disponibilidad por WhatsApp.';n.setAttribute('role','status');n.className='ms-price-note';n.textContent='Precios de referencia · Confirmamos disponibilidad y total por WhatsApp.';document.querySelector('main')?.prepend(n);}}}
 DATA.settings.wholesale=10000000;DATA.settings.reseller=25000000;
 window.MS_TRADE_APPROVED=false;window.MS_TRADE_VISIBLE=false;
 async function account(){try{
  const saved=JSON.parse(sessionStorage.getItem('ms-commercial-v1024')||'null');
  if(!cfg.projectId||!cfg.apiKey||!saved||saved.expires<=Date.now()||!saved.localId||!saved.idToken)return;
  const url='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)/documents/comercios/'+encodeURIComponent(saved.localId)+'?key='+encodeURIComponent(cfg.apiKey);
  const r=await fetch(url,{headers:{Authorization:'Bearer '+saved.idToken},cache:'no-store',signal:AbortSignal.timeout(4500)});
  if(r.ok){const f=(await r.json()).fields,state=f?.estado?.stringValue;window.MS_TRADE_APPROVED=state==='Aprobado'&&['Comercial','Mayorista','Revendedor'].includes(f?.nivel?.stringValue);window.MS_TRADE_VISIBLE=window.MS_TRADE_APPROVED||state==='Pendiente';}
  else if(r.status===401)sessionStorage.removeItem('ms-commercial-v1024');
 }catch(e){console.warn('No se pudo verificar la cuenta comercial.');}}
 // Load catalog and commercial account concurrently; never grant eligibility from local storage.
 await Promise.all([catalog(),account()]);
 for(const p of DATA.products)if(p.replacedBy)p.active=false;
 // Preserve legacy product links without adding the retired paint variants to new orders.
 if(location.pathname.endsWith('/producto.html')){
  const url=new URL(location.href),legacy=DATA.products.find(p=>p.sku===url.searchParams.get('sku')&&p.replacedBy);
  if(legacy){url.searchParams.set('sku',legacy.replacedBy);url.searchParams.set('actualizado','kit');history.replaceState(history.state,'',url);}
 }
 for(const p of DATA.products){p.wholesale=null;p.reseller=null;if(window.MS_TRADE_VISIBLE)Object.assign(p,window.MS_DISCOUNTS.prices(p.retail));}

 await Promise.all(scripts.map(src=>new Promise(resolve=>{const s=document.createElement('script');s.src=scriptURL(src);s.async=false;s.onload=resolve;s.onerror=()=>{console.error('Error de carga:',src);let n=document.createElement('p');n.setAttribute('role','alert');n.textContent='No se pudo cargar una función de la tienda. Recargá la página antes de enviar un pedido.';document.querySelector('main')?.prepend(n);resolve() };document.body.append(s)})));
 document.dispatchEvent(new Event('ms-store-ready'));
 if(window.MS_TRADE_VISIBLE){const n=document.createElement('aside');n.className='ms1308-account-note';n.setAttribute('role','status');
 const text=document.createElement('span');text.textContent=window.MS_TRADE_APPROVED?'Precios por unidad · Mayorista −10% desde $100.000 · Revendedor −25% desde $250.000.':'Cuenta en revisión · Ya podés consultar los 3 precios. Los descuentos se habilitan al aprobar tu cuenta.';
 const a=document.createElement('a');a.href='portal-mayorista.html';a.textContent='Mi cuenta';
 const b=document.createElement('button');b.type='button';b.textContent='Cerrar sesión';b.onclick=()=>{sessionStorage.removeItem('ms-commercial-v1024');location.reload()};n.append(text,a,b);
 document.querySelector('main')?.prepend(n);
 }
})();
