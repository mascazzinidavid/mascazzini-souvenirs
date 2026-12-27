(()=>{'use strict';const M=MS1307,e=(tag,t,c)=>{let n=document.createElement(tag);if(t!=null)n.textContent=String(t);if(c)n.className=c;return n},b=(t,fn,c)=>{let x=e('button',t,c);x.type='button';x.onclick=fn;return x},label=(t,x)=>{let n=e('label',t);n.append(x);return n},money=n=>n==null?'A cotizar':Number(n).toLocaleString('es-AR',{style:'currency',currency:'ARS'}),norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),validSegment=s=>/^[A-Za-z0-9_-]{1,100}$/.test(s),path=(uid,id)=>{if(!validSegment(uid)||id!=null&&!validSegment(id))throw Error('Referencia inválida.');return 'comercios/'+uid+(id!=null?'/solicitudes/'+id:'')},fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{stringValue:String(v)}]));
function client(cfg,token){
 const db='projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)',base='https://firestore.googleapis.com/v1/'+db+'/documents',key='key='+encodeURIComponent(cfg.apiKey);
 async function request(url,opts={},allow404=false){
  const auth=token();if(!auth)throw Error('Volvé a iniciar sesión.');
  let r=await fetch(url,{...opts,headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(r.status===404&&allow404)return null;
  if(!r.ok)throw Error(r.status===403?'Firebase no permite esta operación comercial. Revisá los permisos sin abrir el acceso público.':r.status===401?'Sesión vencida. Volvé a ingresar.':[409,412,400].includes(r.status)?'El registro cambió o no pasó la validación. Actualizá y volvé a revisar.':'No se pudo sincronizar. Reintentá.');
  return r.json();
 }
 const decode=d=>({...Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,v.stringValue??null])),id:d.name.split('/').pop(),time:d.updateTime});
 async function list(p){let rows=[],next='',pages=0;do{let j=await request(base+'/'+p+'?'+key+'&pageSize=100'+(next?'&pageToken='+encodeURIComponent(next):''));rows.push(...(j.documents||[]).map(decode));next=j.nextPageToken||'';if(++pages>=30&&next)throw Error('Hay más registros de los que esta versión puede mostrar.');}while(next);return rows}
 async function get(p){let d=await request(base+'/'+p+'?'+key,{},true);if(!d)throw Error('No se encontró el registro comercial.');return decode(d)}
 async function update(p,data,time){if(!time)throw Error('Falta la versión del registro. Actualizá.');let url=base+'/'+p+'?'+key+'&currentDocument.updateTime='+encodeURIComponent(time);for(let k of Object.keys(data))url+='&updateMask.fieldPaths='+encodeURIComponent(k);return request(url,{method:'PATCH',body:JSON.stringify({fields:fields(data)})})}
 function write(p,data,time,mask){if(!time&&mask)throw Error('Falta la versión del registro.');return {update:{name:db+'/documents/'+p,fields:fields(data)},...(mask?{updateMask:{fieldPaths:Object.keys(data)}}:{}),currentDocument:time?{updateTime:time}:{exists:false}}}
 async function commit(orders,time,other=[]){const contenido=JSON.stringify(orders);if(new Blob([contenido]).size>850000)throw Error('El registro de pedidos alcanzó su límite. Exportá respaldo antes de ampliarlo.');let j=await request(base+':commit?'+key,{method:'POST',body:JSON.stringify({writes:[write('privado/pedidos',{contenido},time,false),...other]})});if(j.writeResults?.length!==1+other.length||!j.writeResults[0].updateTime)throw Error('No se pudo verificar el resultado de la escritura. Actualizá antes de reintentar.');return {data:orders,time:j.writeResults[0].updateTime}}
 return {listAccounts:()=>list('comercios'),listRequests:uid=>list(path(uid)+'/solicitudes'),account:uid=>get(path(uid)),request:(uid,id)=>get(path(uid,id)),updateAccount:(a,state)=>update(path(a.id),{estado:state,nivel:state==='Aprobado'?'Comercial':'Sin aprobar'},a.time),updateRequest:(a,r,state)=>update(path(a.id,r.id),{estado:state},r.time),requestWrite:(uid,id,state,time)=>write(path(uid,id),{estado:state},time,true),commit};
}
async function syncWrites(api,previous,next){
 M.protect(previous,next);const old=new Map(previous.map(p=>[p.id,p])),writes=[];
 for(const p of next){if(!p.trade)continue;const before=old.get(p.id),target=M.linkedState(p.estado),prior=before&&M.linkedState(before.estado);if(!target||target===prior)continue;
  const r=await api.request(p.trade.uid,p.trade.requestId);
  if(!before){if(!M.OPEN.includes(r.estado))throw Error('La solicitud comercial ya está cerrada. Actualizá la bandeja.');const a=await api.account(p.trade.uid);if(!M.isApproved(a))throw Error('La cuenta comercial ya no está aprobada.');}
  else if(r.estado!==prior&&r.estado!==target)throw Error('El estado comercial cambió en otro panel. Revisá el registro antes de actualizar.');
  writes.push(api.requestWrite(p.trade.uid,p.trade.requestId,target,r.time));
 }
 return writes;
}
const refOf=(a,r)=>{try{return M.tradeRef(a.id,r.id)}catch{return null}};let section='pedidos';
function render(root,{docs,products,api,status,go,save,confirmIntake,refreshOrders,active}){
 let mode=section,accounts=[],requests=[],loaded=false,partial='',busy=false,seq=0,page=0,scope='open',query='',selected=false;
 const panel=e('section',null,'ms-inbox'),stats=e('div',null,'ms-inbox-stats'),tabs=e('div',null,'ms-inbox-tabs'),banner=e('p',null,'ms-inbox-notice'),out=e('div'),controls=e('div',null,'ms-inbox-toolbar');
 const fresh=b('Actualizar bandeja',async()=>{if(busy||selected)return;if(await refreshOrders()){await load()}});
 banner.setAttribute('role','status');controls.append(fresh);panel.append(stats,tabs,controls,banner,out);root.append(panel);
 function still(){return panel.isConnected&&active()}
 function run(fn){if(busy)return;busy=true;panel.setAttribute('aria-busy','true');Promise.resolve().then(fn).catch(err=>{if(still())status(err.message)}).finally(()=>{busy=false;if(still())panel.removeAttribute('aria-busy')})}
 const normKey=p=>norm([p.cliente,p.id,p.quoteId,p.detalle,p.estado].join(' '));
 const day0=MS1106.today(),nextWeek=new Date(day0+'T12:00:00Z');nextWeek.setUTCDate(nextWeek.getUTCDate()+7);const day7=nextWeek.toISOString().slice(0,10);
 const openOrder=p=>!['Entregado','Cancelado'].includes(p.estado),hasDate=p=>/^\d{4}-\d{2}-\d{2}$/.test(p.fecha||'');
 const dueFilter=(p,scope)=>scope==='late'?openOrder(p)&&hasDate(p)&&p.fecha<day0:scope==='week'?openOrder(p)&&hasDate(p)&&p.fecha>=day0&&p.fecha<=day7:scope==='no-date'?openOrder(p)&&!hasDate(p):scope==='intake'?p.intake&&p.estado==='Recibido'&&!p.quoteItems?.length:scope==='all'||openOrder(p);

 function counts(){
  stats.replaceChildren();
  let open=docs.Pedidos.data.filter(p=>!['Entregado','Cancelado'].includes(p.estado)).length,pending=accounts.filter(a=>a.estado==='Pendiente').length,unlinked=requests.filter(({r,a})=>M.OPEN.includes(r.estado)&&!docs.Pedidos.data.some(p=>p.quoteId===refOf(a,r))).length;
  for(let [name,n,tab] of [['Pedidos abiertos',open,'pedidos'],['Solicitudes comerciales',loaded?unlinked:'—','comercial'],['Empresas por aprobar',loaded?pending:'—','empresas']]){let el=b('',()=>switchMode(tab));el.className='ms-inbox-stat';el.append(e('strong',n),e('span',name));stats.append(el)}
 }
 function switchMode(v){if(busy)return;selected=false;mode=section=v;page=0;scope='open';query='';draw();if(v==='importar')out.scrollIntoView({block:'nearest'})}
 function nav(){tabs.replaceChildren();for(let [id,name] of [['pedidos','Pedidos'],['comercial','Solicitudes de empresas'],['empresas','Cuentas comerciales'],['importar','Importar WhatsApp']]){let x=b(name,()=>switchMode(id));x.setAttribute('aria-pressed',String(mode===id));tabs.append(x)}}
 function filters(opts){const f=e('div',null,'ms-inbox-filters'),q=e('input');q.type='search';q.placeholder='Buscar nombre, código o estado';q.value=query; q.setAttribute('aria-label','Buscar en bandeja');let s=e('select');s.setAttribute('aria-label','Filtrar estado');for(let [v,t] of opts)s.append(new Option(t,v));s.value=scope;q.oninput=()=>{query=q.value;page=0;drawList()};s.onchange=()=>{scope=s.value;page=0;drawList()};f.append(q,s);out.append(f)}
 let list;
 function paginate(rows,card){list.replaceChildren();const count=rows.length,limit=20,pages=Math.max(1,Math.ceil(count/limit));page=Math.min(page,pages-1);list.append(e('p',count+' registros','muted'));if(!count){list.append(e('p','No hay registros con este filtro.'));return}for(let r of rows.slice(page*limit,(page+1)*limit))list.append(card(r));if(pages>1){const nav=e('div',null,'ms-inbox-actions'),prev=b('Anterior',()=>{page--;drawList()}),next=b('Siguiente',()=>{page++;drawList()});prev.disabled=page===0;next.disabled=page===pages-1;nav.append(prev,e('span',(page+1)+' / '+pages),next);list.append(nav)}}
 function card(title,state,source){let c=e('article',null,'ms-inbox-card'),top=e('div',null,'ms-inbox-card-head');top.append(e('strong',title),e('span',state,'ms-inbox-state'));c.append(top);if(source)c.append(e('small',source,'muted'));return c}
 function copyState(p){let ref=p.quoteId||p.id,text='Hola '+(p.cliente||'')+', tu pedido '+ref+' está '+String(p.estado||'en revisión').toLowerCase()+'.'+(p.fecha?' Fecha de entrega prevista: '+p.fecha+'.':'');navigator.clipboard.writeText(text).then(()=>status('Estado copiado; todavía no se envió ningún mensaje.')).catch(()=>status('No se pudo copiar el estado desde este navegador.'))}
 function orderCard(p){
  let c=card(p.cliente||'Sin nombre',p.estado||'Sin estado',p.trade?'Empresa · '+p.trade.requestId:p.intake?'WhatsApp · '+p.quoteId:'Pedido · '+(p.quoteId||p.id));
  c.append(e('p',p.detalle||'Sin detalle'),e('p',(p.total==null?'A cotizar':money(p.total))+' · '+(openOrder(p)&&hasDate(p)&&p.fecha<day0?'VENCIDO · ':openOrder(p)&&p.fecha===day0?'HOY · ':'')+(p.fecha?'Entrega '+p.fecha:'Sin fecha confirmada')));
  let a=e('div',null,'ms-inbox-actions');
  if(p.intake&&p.estado==='Recibido'&&!p.quoteItems?.length){a.append(b('Revisar y confirmar',()=>review(p.intake,p)),b('Cancelar solicitud',()=>{if(!busy&&confirm('¿Cancelar esta solicitud sin convertirla en pedido?'))save('Pedidos',docs.Pedidos.data.map(x=>x.id===p.id?{...x,estado:'Cancelado'}:x))}));}
  else {a.append(b('Ver operación diaria',()=>go('Operación diaria')),b('Copiar estado',()=>copyState(p)))}
  c.append(a);return c;
 }
 function tradeCard({a,r}){
  let linked=docs.Pedidos.data.find(p=>p.quoteId===refOf(a,r)),c=card(a.comercio||'Comercio',linked?linked.estado:r.estado,'Cuenta comercial · '+r.id);
  c.append(e('p',(r.fecha||'').slice(0,10)+(linked?' · Vinculado al pedido '+linked.id:'')));
  let intake;try{intake=M.decodeTrade(a,r);const by=new Map(products.map(p=>[p.sku,p]));let detail=e('details');detail.append(e('summary',intake.lines.length+' modelos · '+intake.lines.reduce((n,l)=>n+l.qty,0)+' unidades'));for(let l of intake.lines)detail.append(e('p',l.qty+' × '+(by.get(l.sku)?.name||l.sku)+' ('+l.sku+')'+(l.note?' · '+l.note:'')));c.append(detail)}catch(err){c.append(e('p','No se pudo validar la solicitud: '+err.message))}
  const actions=e('div',null,'ms-inbox-actions');
  if(linked)actions.append(b('Ver pedido',()=>{switchMode('pedidos');scope='all';query=linked.quoteId;draw()}))
  else if(M.OPEN.includes(r.estado)){
   if(intake&&M.isApproved(a))actions.append(b('Revisar y confirmar',()=>review(intake,null,{a,r}),'primary'));
   if(r.estado==='Recibida')actions.append(b('Marcar en revisión',()=>changeRequest(a,r,'En revisión')));
   if(r.estado!=='Confirmada')actions.append(b('Rechazar',()=>changeRequest(a,r,'Rechazada')));
  }
  c.append(actions);return c
 }
 function changeRequest(a,r,state){if(busy||!confirm('¿Cambiar el estado de la solicitud '+r.id+' a '+state+'?'))return;run(async()=>{await api.updateRequest(a,r,state);await load();status('Estado actualizado en la cuenta comercial.')})}
 function accountCard(a){let c=card(a.comercio||'Sin nombre',a.estado||'Sin estado','Cuenta comercial');c.append(e('p',[a.contacto,a.localidad,a.provincia,a.rubro].filter(Boolean).join(' · ')),e('p',[a.email,a.telefono].filter(Boolean).join(' · ')));let actions=e('div',null,'ms-inbox-actions');
  for(let [state,t] of [['Aprobado','Aprobar empresa'],['Rechazado','Rechazar / bloquear']])if(a.estado!==state)actions.append(b(t,()=>{if(busy||!confirm('¿'+t+' '+a.comercio+'?'))return;run(async()=>{await api.updateAccount(a,state);await load();status('Cuenta comercial actualizada.')})},state==='Aprobado'?'primary':''));
  actions.append(b('Ver solicitudes',()=>{switchMode('comercial');scope='all';query=a.comercio||a.id;draw()}));c.append(actions);return c}
 function drawList(){if(!list)return;const q=norm(query.trim());if(mode==='pedidos'){
  let rows=docs.Pedidos.data.filter(p=>dueFilter(p,scope)&&normKey(p).includes(q)).slice().sort((a,b)=>String(a.fecha||'9999').localeCompare(String(b.fecha||'9999')));paginate(rows,orderCard);
 }else if(mode==='comercial'){let rows=requests.filter(({a,r})=>norm([a.comercio,a.id,r.id,r.estado].join(' ')).includes(q)&&(scope==='all'||M.OPEN.includes(r.estado)&&!docs.Pedidos.data.some(p=>p.quoteId===refOf(a,r)))).sort((x,y)=>String(y.r.fecha).localeCompare(String(x.r.fecha)));paginate(rows,tradeCard)}
 else if(mode==='empresas')paginate(accounts.filter(a=>(scope==='all'||a.estado==='Pendiente')&&norm([a.comercio,a.email,a.contacto,a.id,a.estado].join(' ')).includes(q)),accountCard)}
 function draw(){counts();nav();if(selected)return;out.replaceChildren();if(mode==='importar'){importGuest();return}if(mode==='pedidos')filters([['open','Abiertos'],['late','Vencidos'],['week','Próximos 7 días'],['no-date','Sin fecha confirmada'],['intake','WhatsApp sin confirmar'],['all','Todos']]);else if(mode==='comercial')filters([['open','Pendientes de gestión'],['all','Todas']]);else filters([['open','Pendientes de aprobación'],['all','Todas']]);list=e('div',null,'ms-inbox-list');out.append(list);drawList()}
 function importGuest(){
  out.append(e('h3','Registrar consulta de WhatsApp'),e('p','Pegá el mensaje completo recibido con su código MS16 o cargá el JSON. No se confirma ningún pedido ni se registra un cobro.'));
  let file=e('input');file.type='file';file.accept='.json,application/json';let paste=e('textarea');paste.rows=4;paste.maxLength=500000;paste.placeholder='Mensaje o código MS16';let prev=e('div');let request=null;let n=e('input');n.maxLength=100;n.autocomplete='off';
  function parse(raw){request=MS1155.unpack(raw);prev.replaceChildren(e('strong',request.id),e('p',request.lines.length+' modelos · '+request.lines.reduce((t,l)=>t+l.qty,0)+' unidades'),label('Nombre del cliente verificado en WhatsApp',n));n.value=request.customer.name==='Verificar cliente y entrega en WhatsApp'?'':request.customer.name;prev.append(b('Registrar solicitud pendiente',()=>{try{let intake=M.guestIntake(request,n.value);let local=JSON.parse(localStorage.getItem('ms1109-local')||'{"quotes":[]}');if(local.quotes?.some(q=>q.id===intake.reference))throw Error('Ya existe un presupuesto local con esta referencia. Revisalo en Flujo de pedidos.');let p=M.pendingGuest(intake,crypto.randomUUID(),docs.Pedidos.data);if(confirm('¿Registrar la consulta para '+p.cliente+'? Quedará pendiente, sin cobro.')){section='pedidos';save('Pedidos',[...docs.Pedidos.data,p])}}catch(err){status(err.message)}},'primary'))}
  paste.oninput=()=>{prev.replaceChildren();request=null};
  file.onchange=async()=>{try{prev.replaceChildren();request=null;let f=file.files[0];if(!f)return;if(f.size>500000)throw Error('Archivo demasiado grande.');parse(await f.text())}catch(err){status(err.message)}finally{file.value=''}};
  out.append(label('Archivo de solicitud',file),label('Mensaje recibido',paste),b('Revisar mensaje',()=>{try{parse(paste.value)}catch(err){prev.replaceChildren();status(err.message)}}),prev)
 }
 function review(intake,p,trade){
  selected=true;out.replaceChildren(e('h3','Confirmar pedido · '+intake.reference),e('p',intake.customer.name+' · '+(intake.customer.delivery||'A coordinar')+(intake.customer.eventDate?' · Evento: '+intake.customer.eventDate:'')));
  if(intake.customer.locality)out.append(e('p','Destino: '+intake.customer.locality+' · CP '+intake.customer.postal));if(intake.customer.notes)out.append(e('p',intake.customer.notes));
  let name=e('input');name.maxLength=160;name.value=intake.customer.name;let date=e('input');date.type='date';date.min=MS1106.today();let tier=e('select');for(let v of ['retail','wholesale','reseller'])tier.append(new Option(MS1155.TIER[v],v));
  let approved=e('input');approved.type='checkbox';approved.checked=!!trade;approved.disabled=!!trade;try{tier.value=trade?M.tierFor(intake,products,true):'retail'}catch{tier.value='retail'}
  let quoteBox=e('div',null,'ms-inbox-quote'),ack=e('input');ack.type='checkbox';let q=null;
  function preview(){quoteBox.replaceChildren();q=null;try{q=M.quote(intake,products,MS1106.today(),tier.value,approved.checked);quoteBox.append(e('strong','Total de productos: '+money(q.total)));let d=e('details');d.append(e('summary','Ver líneas de cotización'));for(let l of q.items)d.append(e('p',l.qty+' × '+l.name+' · '+money(l.subtotal)));quoteBox.append(d)}catch(err){quoteBox.append(e('p',err.message))}}
  tier.onchange=approved.onchange=preview;
  let checks=e('div',null,'ms-inbox-review');checks.append(label('Cliente o comercio',name),label('Fecha de entrega confirmada',date),label('Nivel de precio',tier),label('Cuenta comercial verificada (si corresponde)',approved),quoteBox,label('Confirmé con el cliente precio, disponibilidad, entrega y observaciones. No se cobra automáticamente.',ack));
  out.append(checks,b('Volver',()=>{selected=false;draw()}),b('Crear pedido confirmado',()=>{if(busy||!q||!ack.checked||!name.value.trim()||!date.value){status('Completá nombre, fecha y confirmación de condiciones.');return}if(!confirm('¿Confirmar pedido por '+money(q.total)+'? No registra cobros ni inicia fabricación.'))return;run(async()=>{let ok=await confirmIntake({intake,existingId:p?.id,trade,name:name.value,date:date.value,tier:tier.value,approved:approved.checked,expected:M.signature(q)});if(!ok){selected=false;draw();}})},'primary'));preview()
 }
 async function load(){const turn=++seq;banner.textContent='Consultando empresas y solicitudes…';let a=[],r=[],failed=0;try{
  a=await api.listAccounts();if(!still()||turn!==seq)return;let i=0;const workers=Array.from({length:Math.min(5,a.length)},async()=>{while(i<a.length&&still()&&turn===seq){let account=a[i++];try{let rows=await api.listRequests(account.id);r.push(...rows.map(x=>({a:account,r:x})))}catch{failed++}}});await Promise.all(workers);
  if(!still()||turn!==seq)return;accounts=a;requests=r;loaded=true;partial=failed?failed+' comercios no se pudieron consultar. Los conteos de solicitudes son parciales.':'';banner.textContent=partial||'Actualizado '+new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+' · Alertas en el panel · Actualización cada 2 minutos mientras está abierto.';if(!selected&&mode!=='importar')draw();else counts();
 }catch(err){if(still()&&turn===seq){banner.textContent=err.message+' Los pedidos internos siguen disponibles.';loaded=false;counts();}}}
 draw();load();
 const timer=setInterval(async()=>{if(!still()){clearInterval(timer);return}if(!busy&&!selected&&mode!=='importar'&&accounts.length<=100&&document.visibilityState==='visible'){if(await refreshOrders())await load()}},120000);
}
window.MSInbox1307={client,syncWrites,render};
})();
