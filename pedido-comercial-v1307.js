(()=>{'use strict';
async function send(request){
 const cfg=window.MS_CLOUD||{},s=JSON.parse(sessionStorage.getItem('ms-commercial-v1024')||'null');
 if(!s||s.expires<=Date.now()||!s.idToken||!/^[A-Za-z0-9_-]{1,100}$/.test(s.localId)||!cfg.projectId||!cfg.apiKey)throw Error('Volvé a ingresar a tu cuenta comercial.');
 const root='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)/documents/comercios/'+s.localId,key='key='+encodeURIComponent(cfg.apiKey),headers={Authorization:'Bearer '+s.idToken,'Content-Type':'application/json'};
 const read=async(url)=>fetch(url,{headers,cache:'no-store',signal:AbortSignal.timeout(10000)});
 let p=await read(root+'?'+key);if(!p.ok)throw Error('No se pudo verificar tu cuenta comercial. Ingresá nuevamente.');const f=(await p.json()).fields;
 if(f?.estado?.stringValue!=='Aprobado'||!['Comercial','Mayorista','Revendedor'].includes(f?.nivel?.stringValue))throw Error('Tu cuenta comercial todavía no está aprobada.');
 const r=MS1155.parse(request);
 const items=r.lines.map((l,i)=>({sku:l.sku,cantidad:l.qty,...(l.note?{note:l.note}:{}),...(i===0?{customer:r.customer,today:r.today}:{})}));
 const contenido=JSON.stringify(items);if(contenido.length>30000)throw Error('La solicitud comercial es demasiado extensa. Usá la opción de WhatsApp con archivo.');
 const url=root+'/solicitudes/'+encodeURIComponent(r.id)+'?'+key;
 async function already(){try{let res=await read(url);return res.ok&&(await res.json()).fields?.contenido?.stringValue===contenido}catch{return false}}
 try{
  let res=await fetch(url+'&currentDocument.exists=false',{method:'PATCH',headers,cache:'no-store',signal:AbortSignal.timeout(12000),body:JSON.stringify({fields:{contenido:{stringValue:contenido},estado:{stringValue:'Recibida'},fecha:{stringValue:request.created}}})});
  if(res.ok){const d=await res.json();if(d.fields?.contenido?.stringValue===contenido)return r.id}
  if(await already())return r.id;
  throw Error(res.status===403?'Firebase no permitió enviar la solicitud. Verificá tu cuenta; no se confirmó ningún pedido.':'No se pudo confirmar la recepción. Reintentá con el mismo pedido o revisá Mis pedidos antes de usar WhatsApp.');
 }catch(err){if(await already())return r.id;throw err}
}
window.MSCommercial1307={send};
})();
