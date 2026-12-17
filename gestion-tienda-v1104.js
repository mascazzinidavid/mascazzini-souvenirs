(async()=>{
 const cfg=window.MS_CLOUD||{};
 if(cfg.projectId&&cfg.apiKey){try{
 const res=await fetch('https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)/documents/publico/catalogo?key='+encodeURIComponent(cfg.apiKey),{cache:'no-store',signal:AbortSignal.timeout(4500)});
 if(res.ok){const doc=await res.json();const changes=JSON.parse(doc.fields?.contenido?.stringValue||'{}');for(const p of DATA.products){const v=changes[p.sku];if(!v||typeof v!=='object')continue;if(Object.hasOwn(v,'retail'))p.retail=Number.isSafeInteger(v.retail)&&v.retail>0&&v.retail<=1e10?v.retail:null;if(typeof v.active==='boolean')p.active=v.active;if(typeof v.name==='string'&&v.name.trim()&&v.name.length<=120)p.name=v.name;}}
 else throw Error('No se pudo sincronizar');
 }catch(e){for(const p of DATA.products)p.retail=null;console.warn('Precios en consulta.');const n=document.createElement('p');n.textContent='No pudimos actualizar los precios. Podés pedir una cotización por WhatsApp.';n.setAttribute('role','status');n.style.cssText='padding:8px 16px;text-align:center;background:#fff5cd;color:#513b00;font-size:13px';document.querySelector('main')?.prepend(n);}}
 DATA.settings.wholesale=10000000;DATA.settings.reseller=25000000;
 window.MS_TRADE_APPROVED=false;
 try{const saved=JSON.parse(sessionStorage.getItem('ms-commercial-v1024')||'null');if(cfg.projectId&&cfg.apiKey&&saved&&saved.expires>Date.now()&&saved.localId&&saved.idToken){const r=await fetch('https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)/documents/comercios/'+encodeURIComponent(saved.localId)+'?key='+encodeURIComponent(cfg.apiKey),{headers:{Authorization:'Bearer '+saved.idToken},cache:'no-store',signal:AbortSignal.timeout(4500)});if(r.ok){const f=(await r.json()).fields;window.MS_TRADE_APPROVED=f?.estado?.stringValue==='Aprobado'&&['Comercial','Mayorista','Revendedor'].includes(f?.nivel?.stringValue)}else if(r.status===401)sessionStorage.removeItem('ms-commercial-v1024');}}catch(e){console.warn('No se pudo verificar la cuenta comercial.');}
 for(const p of DATA.products){p.wholesale=null;p.reseller=null;}
 if(window.MS_TRADE_APPROVED){for(const p of DATA.products)Object.assign(p,window.MS_DISCOUNTS.prices(p.retail));}

 const scripts=JSON.parse(document.getElementById('ms-store-scripts').textContent);
 for(const src of scripts){let l=document.createElement('link');l.rel='preload';l.as='script';l.href=src+(src.includes('?')?'&':'?')+'build=1163';document.head.append(l)}
 for(const src of scripts){await new Promise(resolve=>{const s=document.createElement('script');s.src=src+(src.includes("?")?"&":"?")+"build=1163";s.async=false;s.onload=resolve;s.onerror=()=>{console.error('Error de carga:',src);let n=document.createElement('p');n.setAttribute('role','alert');n.textContent='No se pudo cargar una función de la tienda. Recargá la página antes de enviar un pedido.';document.querySelector('main')?.prepend(n);resolve() };document.body.append(s)});}
 document.dispatchEvent(new Event('ms-store-ready'));if(window.MS_TRADE_APPROVED){const n=document.createElement('div');n.style.cssText='padding:10px 16px;text-align:center;background:#fff3ce;color:#532a10';n.textContent='Cuenta comercial aprobada · Mayorista 10% menos desde $100.000 · Comunidad Mascazzini 25% menos desde $250.000 · ';const a=document.createElement('a');a.href='portal-mayorista.html';a.textContent='Mi cuenta';n.append(a);const b=document.createElement('button');b.type='button';b.textContent='Cerrar sesión';b.style.marginLeft='12px';b.onclick=()=>{sessionStorage.removeItem('ms-commercial-v1024');location.reload()};n.append(b);document.querySelector('main')?.prepend(n);}

})();
