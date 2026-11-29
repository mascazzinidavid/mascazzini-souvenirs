(async()=>{
 const cfg=window.MS_CLOUD||{};
 if(cfg.projectId&&cfg.apiKey){try{
 const res=await fetch('https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)/documents/publico/catalogo?key='+encodeURIComponent(cfg.apiKey),{cache:'no-store',signal:AbortSignal.timeout(4500)});
 if(res.ok){const doc=await res.json();const changes=JSON.parse(doc.fields?.contenido?.stringValue||'{}');for(const p of DATA.products){const v=changes[p.sku];if(!v||typeof v!=='object')continue;for(const k of ['retail','wholesale','reseller'])if(Object.hasOwn(v,k)&&(v[k]===null||(Number.isSafeInteger(v[k])&&v[k]>=0)))p[k]=v[k];if(typeof v.active==='boolean')p.active=v.active;if(typeof v.name==='string'&&v.name.trim()&&v.name.length<=120)p.name=v.name;}}
 else if(res.status!==404)throw Error('No se pudo sincronizar');
 }catch(e){console.warn('Catálogo: se conservan los datos locales.',e);const n=document.createElement('p');n.textContent='No pudimos verificar los precios online. Confirmalos antes de realizar tu pedido.';n.setAttribute('role','status');n.style.cssText='padding:8px 16px;text-align:center;background:#fff5cd;color:#513b00;font-size:13px';document.querySelector('main')?.prepend(n);}}
 const scripts=JSON.parse(document.getElementById('ms-store-scripts').textContent);
 for(const src of scripts){await new Promise(resolve=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=resolve;s.onerror=()=>{console.error('Error de carga:',src);resolve()};document.body.append(s)});}
 document.dispatchEvent(new Event('ms-store-ready'));
})();
