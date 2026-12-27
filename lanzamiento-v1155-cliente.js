(()=>{'use strict';const M=window.MS1155;if(!M)return;
const K='ms1155-request-history',e=(t,s,c)=>{let n=document.createElement(t);if(s!=null)n.textContent=s;if(c)n.className=c;return n},btn=(s,f,c='btn outline')=>{let n=e('button',s,c);n.type='button';n.onclick=f;return n},link=(s,h,c='btn outline')=>{let n=e('a',s,c);n.href=h;return n};const day=()=>{let a=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());let o=Object.fromEntries(a.map(x=>[x.type,x.value]));return o.year+'-'+o.month+'-'+o.day};const mkid=()=> 'MS-'+Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();const phone=()=>String(DATA.settings.whatsapp||'').replace(/\D/g,'');const waLink=message=>'https://wa.me/'+phone()+'?text='+encodeURIComponent(message);function download(r){let u=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=e('a');a.href=u;a.download=r.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}function safeRepeatLines(r){if(!Array.isArray(r?.repeat)||r.repeat.length<1||r.repeat.length>100)return [];return r.repeat.every(x=>x&&typeof x.sku==='string'&&x.sku.length<=100&&Number.isSafeInteger(x.qty)&&x.qty>=1&&x.qty<=10000)?r.repeat.map(x=>({sku:x.sku,qty:x.qty,review:x.review===true})):[]}
function read(){try{const raw=JSON.parse(localStorage.getItem(K)||'[]');return M.historyRows(raw).map(r=>({...r,repeat:safeRepeatLines(raw.find(x=>x?.id===r.id))}))}catch{return []}}
function remember(r){try{let rows=read();const record={...M.historyRecord(r),repeat:r.lines.map(x=>({sku:x.sku,qty:x.qty,review:!!x.note}))};localStorage.setItem(K,JSON.stringify([record,...rows.filter(x=>x.id!==r.id)].slice(0,30)));return true}catch{return false}}
function repeatLocal(r,status){try{
 const valid=r.repeat.filter(x=>bySku.has(x.sku)),missing=r.repeat.length-valid.length,review=valid.some(x=>x.review);
 if(!valid.length)throw Error('Los modelos ya no están disponibles en el catálogo.');
 // Recheck stored cart before writing; don't erase items added elsewhere.
 const current=JSON.parse(localStorage.getItem('ms-quote-v07')||'[]');
 const next=mergeBagLines(current,valid.map(x=>({sku:x.sku,qty:x.qty,note:''})),bySku);
 if(!confirm('¿Agregar '+valid.reduce((sum,x)=>sum+x.qty,0)+' unidades al carrito actual con precios vigentes?'+(missing?' '+missing+' renglones no están disponibles y no se agregarán.':'')+(review?' Las observaciones anteriores no se copian: revisá las personalizaciones con el taller.':'')))return;
 localStorage.setItem('ms-quote-v07',JSON.stringify(next));location.href='bolsa.html';
 }catch(err){status.textContent=err.message||'No se pudo repetir la solicitud.'}}
function label(t,input){let l=e('label',t);l.append(input);return l}function input(type,place=''){let n=e('input');n.type=type;n.placeholder=place;return n}function select(values){let n=e('select');values.forEach(v=>n.append(new Option(v,v)));return n}function notice(root,s){let n=e('p',s,'ms55-status');n.setAttribute('role','status');root.append(n);return n}function checkbox(t){let n=input('checkbox'),l=e('label',null,'ms55-check');l.append(n,e('span',t));return [n,l]}
function checkout(){
 const root=document.querySelector('#ms55-checkout');if(!root)return;root.replaceChildren();root.classList.add('ms-simple-checkout');
 if(!bag.length){root.append(e('h2','Tu carrito está vacío'),e('p','Agregá los productos que quieras cotizar.'),link('Explorar catálogo','catalogo.html','btn primary'));return;}
 const grid=e('div',null,'ms55-layout'),form=e('form',null,'ms55-card'),summary=e('aside',null,'ms55-card ms55-summary'),actions=e('section',null,'ms55-card ms55-result');actions.hidden=true;grid.append(form,summary);root.append(grid,actions);
 const names={},fields=e('div',null,'ms55-fields');form.append(e('h2','Datos para tu pedido'),e('p','No necesitás registrarte. El taller confirma el pedido por WhatsApp.'),fields);
 const add=(key,title,field,container=fields)=>{names[key]=field;container.append(label(title,field));return field};
 const name=add('name','Tu nombre o nombre del comercio',input('text','Ej. María o Cotillón Sol'));name.required=true;name.maxLength=100;name.autocomplete='name';
 const delivery=add('delivery','¿Cómo querés recibirlo?',select(M.DELIVERY));delivery.value=M.DELIVERY[2];delivery.setAttribute('aria-label','¿Cómo querés recibirlo?');
 const locality=add('locality','Localidad y provincia',input('text','Ej. La Banda, Santiago del Estero'));locality.maxLength=100;locality.autocomplete='address-level2';
 const postal=add('postal','Código postal',input('text','Ej. 4300'));postal.maxLength=12;postal.autocomplete='postal-code';
 const opt=e('details');opt.append(e('summary','Agregar fecha u observaciones (opcional)'));fields.append(opt);
 const date=add('eventDate','Fecha del evento (para planificar fabricación)',input('date'),opt);date.min=day();
 const notes=e('textarea');notes.rows=3;notes.maxLength=500;notes.placeholder='Ej. Necesito retirar el viernes';add('notes','Observaciones',notes,opt);
 const [keep,keepLabel]=checkbox('Guardar referencia y productos en este dispositivo');fields.append(keepLabel);keepLabel.title='Solo se guardan referencia, modelos y cantidades; no datos personales ni observaciones.';
 function syncDelivery(){const shipping=delivery.value===M.DELIVERY[1];for(const n of [locality,postal]){n.required=shipping;n.disabled=!shipping;n.parentElement.hidden=!shipping}}
 delivery.addEventListener('change',syncDelivery);syncDelivery();
 const submit=e('button','Continuar a WhatsApp','btn primary ms-simple-continue');submit.type='submit';
 const info=e('p','Sin cobro online. El taller confirma precio, disponibilidad y fecha de entrega según la carga de fabricación.','ms55-muted');
 const privacy=link('Privacidad de tus datos','privacidad.html','ms55-textlink');
 const direct=window.MS_TRADE_APPROVED&&window.MSCommercial1307?btn('Enviar solicitud comercial',sendDirect,'btn primary ms-simple-continue'):null;
 if(direct){submit.className='btn outline ms-simple-continue';form.append(direct);info.textContent='Enviá tu solicitud a la bandeja comercial o coordiná por WhatsApp. No se realiza ningún cobro. No envíes el mismo pedido por ambas vías.'}
 form.append(submit,info,privacy);const status=notice(form,'');let prepared=null,fingerprint='',stale=false,tradePrepared=null,tradeFingerprint='',tradeBusy=false,tradeSent=false;
 async function sendDirect(){
  if(!direct||stale||tradeBusy||tradeSent||!form.reportValidity())return;
  try{
   const snapshot=current(),q=quote();if(!q.missing&&q.base<DATA.settings.wholesale)throw Error('El pedido no alcanza el mínimo comercial. Podés continuar por WhatsApp.');
   const signature=JSON.stringify(snapshot);if(!tradePrepared||tradeFingerprint!==signature){tradePrepared=M.make({id:mkid(),created:new Date().toISOString(),today:day(),customer:snapshot.customer,rows:bag,products,approved:true,settings:DATA.settings});tradeFingerprint=signature;}
   tradeBusy=true;direct.disabled=submit.disabled=true;form.inert=true;form.setAttribute('aria-busy','true');status.textContent='Enviando solicitud comercial…';
   const ref=await MSCommercial1307.send(tradePrepared);tradeSent=true;actions.replaceChildren(e('h2','¡Solicitud recibida!'),e('div',ref,'ms55-code'),e('p','El taller la revisará. Consultá el estado desde tu cuenta; todavía no es una compra confirmada.'),link('Ver mis pedidos','portal-mayorista.html?pedidos=1','btn primary'),link('Volver al catálogo','catalogo.html'));actions.hidden=false;
   if(keep.checked)remember(tradePrepared);status.textContent='Solicitud enviada. No vuelvas a enviarla por WhatsApp.';actions.scrollIntoView({block:'nearest'});
  }catch(err){status.textContent=err.message||'No se pudo verificar la recepción. Reintentá con los mismos datos.'}
  finally{tradeBusy=false;form.inert=false;form.removeAttribute('aria-busy');direct.disabled=submit.disabled=stale||tradeSent;}}

 const quote=()=>M.quote(bag,products,window.MS_TRADE_APPROVED,DATA.settings);
 function display(){
  summary.replaceChildren(e('h2','Tu pedido'));
  try{
   const q=quote();
   summary.append(e('p',q.lines.length+' '+(q.lines.length===1?'modelo':'modelos')+' · '+q.units+' '+(q.units===1?'unidad':'unidades'),'ms55-count'));
   const full=q.missing===q.lines.length;
   summary.append(e('div',full?'A cotizar':M.money(q.total),'ms55-total'),e('p',full?'Productos a confirmar':q.missing?q.missing+' modelos a cotizar · subtotal parcial': 'Total estimado · '+M.TIER[q.tier],'ms55-muted'));
   if(q.tier!=='retail')summary.append(e('p','Precio comercial calculado según el mínimo del pedido.','ms55-muted'));
   const benefit=e('div');benefit.innerHTML=discounts1308(summarize(bag));if(benefit.childElementCount)summary.append(benefit);const detail=e('details'),ul=e('ul',null,'ms55-lines');detail.append(e('summary','Ver productos y cantidades'));
   for(const l of q.lines){const li=e('li'),left=e('div');left.append(e('strong',l.qty+' × '+l.name),e('small',l.sku+(l.unit===null?'':' · '+M.money(l.unit)+' c/u')),...(l.size?[e('small',l.size)]:[]),...(l.note?[e('small',l.note)]:[]));li.append(left,e('b',l.subtotal===null?'A consultar':M.money(l.subtotal)));ul.append(li)}
   detail.append(ul);summary.append(detail,link('Editar carrito','bolsa.html','ms55-edit'));submit.disabled=stale||tradeBusy||tradeSent;if(direct)direct.disabled=submit.disabled;
  }catch(err){summary.append(e('p',err.message),link('Revisar mi carrito','bolsa.html'));submit.disabled=true;if(direct)direct.disabled=true;}
 }
 function invalidate(){if(tradeSent)return;if(prepared){prepared=null;fingerprint='';actions.hidden=true;status.textContent='Los datos cambiaron. Volvé a continuar.'}}
 form.addEventListener('input',invalidate);form.addEventListener('change',invalidate);display();
 function current(){return {customer:{payment:'A coordinar',phone:'',...Object.fromEntries(Object.entries(names).map(([k,n])=>[k,n.value]))},bag:JSON.stringify(bag),quote:JSON.stringify(quote())}}
 function validPrepared(){try{if(stale||!prepared||JSON.stringify(current())!==fingerprint){invalidate();display();throw Error('El pedido cambió. Revisalo y volvé a continuar.')}return true}catch(err){status.textContent=err.message;return false}}
 form.onsubmit=ev=>{
  ev.preventDefault();if(stale||tradeBusy||tradeSent||!form.reportValidity())return;
  if(prepared&&validPrepared()){actions.querySelector('a.ms55-wa:not([aria-disabled=true])')?.click();return}
  try{
   const snapshot=current(),r=M.make({id:mkid(),created:new Date().toISOString(),today:day(),customer:snapshot.customer,rows:bag,products,approved:window.MS_TRADE_APPROVED,settings:DATA.settings}),message=M.message(r),short=encodeURIComponent(message).length>6000;
   prepared=r;fingerprint=JSON.stringify(snapshot);
   actions.replaceChildren(e('h2','Solicitud lista'),e('div',r.id,'ms55-code'),e('p','Todavía no está enviada. Revisá el mensaje en WhatsApp y tocá Enviar.'));
   const actionStatus=notice(actions,'');
   if(keep.checked&&!remember(r))actionStatus.textContent='No se pudo guardar la referencia local.';
   const wa=link('Abrir WhatsApp', '#','btn primary ms-simple-continue ms55-wa');
   const msg=short?'Hola Mascazzini, quiero cotizar la solicitud '+r.id+'. Adjunto el archivo JSON de los productos y datos. ¿Me confirman precio, entrega y disponibilidad?':message;
   const phoneValid=/^\d{10,15}$/.test(phone());let downloaded=false;
   if(phoneValid){wa.href=waLink(msg);wa.target='_blank';wa.rel='noopener noreferrer'}else{wa.setAttribute('aria-disabled','true');actionStatus.textContent='WhatsApp no está configurado. Podés descargar la solicitud.'}
   wa.onclick=event=>{if(!validPrepared()||!phoneValid||short&&!downloaded){event.preventDefault();if(short&&!downloaded)actionStatus.textContent='Descargá el archivo primero para adjuntarlo al mensaje.';return}actionStatus.textContent=short?'Adjuntá el archivo descargado antes de enviar.':'Enviá el mensaje en WhatsApp para completar la solicitud.'};
   const dl=btn('Descargar solicitud',()=>{if(validPrepared()){download(r);downloaded=true;actionStatus.textContent=short?'Archivo preparado. Abrí WhatsApp y adjuntalo al mensaje.':'Archivo preparado.';if(phoneValid)wa.removeAttribute('aria-disabled')}});
   if(short){wa.setAttribute('aria-disabled','true');actions.append(e('p','El pedido incluye muchos productos. Descargá el archivo y adjuntalo al WhatsApp.'),dl,wa)}
   else actions.append(wa);
   const more=e('details',null,'ms55-alternatives');more.append(e('summary','Ver mensaje y otras opciones'));
   const preview=e('pre',message);more.append(preview);
   if(!short)more.append(dl);
   more.append(btn('Copiar mensaje',async()=>{if(!validPrepared())return;try{await navigator.clipboard.writeText(message);actionStatus.textContent='Mensaje copiado.'}catch{actionStatus.textContent='Seleccioná el texto del mensaje para copiarlo.'}}),link('Consultar mi pedido','seguimiento.html'));
   actions.append(more);actions.hidden=false;status.textContent='';
   if(!short&&phoneValid)wa.click();
   actions.scrollIntoView({behavior:'auto',block:'nearest'});
  }catch(err){status.textContent=err.message;}
 };
 window.addEventListener('storage',ev=>{if(ev.key==='ms-quote-v07'||ev.key===null){stale=true;status.textContent='El carrito cambió en otra pestaña. Recargá antes de continuar.';submit.disabled=true;if(direct)direct.disabled=true;if(!tradeSent)actions.hidden=true;prepared=null;}});
 const target=document.getElementById('bagcount');if(target)new MutationObserver(()=>{invalidate();display()}).observe(target,{childList:true,subtree:true});
}
function tracking(){let root=document.querySelector('#ms55-tracking');if(!root)return;let code=input('text','MS-…');code.maxLength=27;code.autocapitalize='characters';let status=notice(root,'');let form=e('form',null,'ms55-inline');form.append(label('Código de referencia',code));let send=e('button','Consultar por WhatsApp','btn primary');send.type='submit';form.append(send);root.append(e('h2','Consultá tu pedido por WhatsApp'),e('p','El taller te informa el estado y la fecha de entrega. Si tenés el código del pedido, ingresalo acá.'),form);form.onsubmit=ev=>{ev.preventDefault();let id=code.value.trim().toUpperCase();if(!/^MS-[A-F0-9]{24}$/.test(id)){status.textContent='Ingresá una referencia válida generada en la solicitud.';return;}if(!/^\d{10,15}$/.test(phone())){status.textContent='WhatsApp no configurado.';return}window.open(waLink('Hola Mascazzini, ¿me pueden informar sobre mi solicitud '+id+'?'),'_blank','noopener,noreferrer');status.textContent='Consulta preparada. Enviá el mensaje para pedir información.';};let history=e('section',null,'ms55-history');root.append(link('Consultar sin código',waLink('Hola Mascazzini, quisiera saber cómo va mi pedido. Les paso mi nombre y el modelo.')),history);function draw(){history.replaceChildren(e('h3','Solicitudes guardadas en este dispositivo'),e('p','Referencias preparadas, no necesariamente enviadas ni confirmadas. Volvé a pedir con los precios vigentes.'));let rows=read();if(!rows.length){history.append(e('p','No hay referencias guardadas.'));return}for(let r of rows){let card=e('div',null,'ms55-history-row'),info=e('div');info.append(e('strong',r.id),e('small',`${r.today} · ${r.units} unidades · ${r.missing===r.models?'A cotizar':M.money(r.knownCents)}${r.missing&&r.missing!==r.models?' + cotización':''}`));card.append(info,btn('Consultar',()=>{code.value=r.id;code.focus()}));if(r.repeat.length)card.append(btn('Volver a pedir',()=>repeatLocal(r,status),'btn primary'));card.append(btn('Quitar',()=>{try{localStorage.setItem(K,JSON.stringify(read().filter(x=>x.id!==r.id)));draw()}catch{status.textContent='No se pudo quitar la referencia.'}}));history.append(card)}history.append(btn('Borrar historial',()=>{if(confirm('¿Borrar todas las referencias de este navegador?')){try{localStorage.removeItem(K);draw()}catch{status.textContent='No se pudo borrar el historial.'}}}));}draw();}
function advisor(){let root=document.querySelector('#ms55-advisor');if(!root)return;for(const id of ['asistente','ms113-guide']){let old=document.getElementById(id);if(old&&old!==root)old.hidden=true;}root.append(e('h2','Elegí según tu presupuesto'),e('p','Calculamos sobre precios minoristas publicados del catálogo. No estimamos costos de envío ni disponibilidad.'));let f=e('form',null,'ms55-fields'),occasion=select(['Todas las ocasiones',...new Set(products.map(p=>p.collection).filter(Boolean))]),category=select(['Todos los productos',...new Set(products.map(p=>p.category).filter(Boolean))]),qty=input('number'),budget=input('number'),query=input('search','Nombre, material o modelo');qty.value=50;qty.min=1;qty.max=10000;qty.step=1;qty.required=true;budget.value='';budget.min=1;budget.max=1000000000;budget.step='0.01';f.append(label('Ocasión',occasion),label('Producto',category),label('Cantidad',qty),label('Presupuesto ARS (opcional)',budget),label('Buscar detalle (opcional)',query));let b=e('button','Buscar opciones','btn primary');b.type='submit';f.append(b);let result=e('div',null,'ms55-advisor-result');f.addEventListener('input',()=>result.replaceChildren());result.setAttribute('aria-live','polite');root.append(f,result);f.onsubmit=ev=>{ev.preventDefault();result.replaceChildren();try{let selectedQty=qty.valueAsNumber;let r=M.recommend(products,{collection:occasion.selectedIndex?occasion.value:'',category:category.selectedIndex?category.value:'',qty:selectedQty,budget:budget.value?Math.round(budget.valueAsNumber*100):0,query:query.value});result.append(e('p',`${r.count} opciones dentro del presupuesto · ${r.pending} con precio a consultar`));if(!r.fits.length&&r.closest)result.append(e('p','La opción con menor precio conocido suma '+M.money(r.closest.total)+'.'));let cards=e('div',null,'ms55-advisor-grid');for(let {p,total} of [...r.fits,...r.pendingModels]){let c=e('article',null,'ms55-advisor-card'),im=e('img');im.src=pic(p);im.loading='lazy';im.alt=p.name;c.append(im,e('strong',p.name),e('small',p.sku),e('b',total===null?'Precio a consultar':M.money(total)),link('Ver modelo','producto.html?sku='+encodeURIComponent(p.sku)),btn('Agregar a mi carrito',()=>{if(addBag(p.sku,selectedQty))resultStatus.textContent='Agregado. Revisá tu carrito.';else resultStatus.textContent='No se pudo agregar la selección.'},'btn primary'));cards.append(c)}let resultStatus=notice(result,'');result.append(cards,link('Ver mi carrito','bolsa.html'));}catch(err){result.append(e('p',err.message));}};}
function mount(){if(typeof bag==='undefined'||typeof products==='undefined')return;checkout();tracking();advisor();}document.addEventListener('ms-store-ready',mount,{once:true});
})();

