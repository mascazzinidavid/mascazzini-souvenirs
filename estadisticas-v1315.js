/* Private dashboard: read existing Firestore records via authenticated inbox client. No tracking or writes. */
(()=>{
'use strict';
const el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n},btn=(text,fn)=>{let n=el('button',text);n.type='button';n.onclick=fn;return n},label=(s,n)=>{let l=el('label',s);l.append(n);return l},metric=(k,v)=>{let n=el('div',null,'ms1315-metric');n.append(el('span',k),el('strong',v));return n};
function render(root,{docs,products,api,active,refresh}){
 const box=el('section',null,'ms1315-panel'),info=el('p','Analiza solicitudes registradas por empresas y las importadas desde WhatsApp. No cuenta visitas, carritos ni pagos. Los estados de cada solicitud son los registrados hoy.'),toolbar=el('div',null,'ms1315-form-grid'),from=el('input'),to=el('input'),mode=el('select'),out=el('div'),cloudInfo=el('p');
 from.type=to.type='date';let today=MS1106.today();from.value=today.slice(0,7)+'-01';to.value=today;from.max=to.max=today;
 mode.append(new Option('Este mes','month'),new Option('Últimos 90 días','90'),new Option('Todo el historial','all'),new Option('Fechas personalizadas','custom'));toolbar.append(label('Período de recepción',mode),label('Desde',from),label('Hasta',to));cloudInfo.setAttribute('role','status');
 let accounts=[],rows=[],partial=0,loaded=false,busy=false;
 const setPeriod=()=>{let v=mode.value;if(v==='month'){from.value=today.slice(0,7)+'-01';to.value=today}if(v==='90'){from.value=MSGestion1310.shift(today,-89);to.value=today}if(v==='all'){from.value=to.value=''}from.disabled=to.disabled=v!=='custom';draw()};
 mode.onchange=setPeriod;from.onchange=to.onchange=()=>draw();
 const reload=btn('Actualizar datos',async()=>{if(busy)return;if(await refresh())return;await load()});
 box.append(el('h3','Demanda y conversión de solicitudes'),info,toolbar,reload,cloudInfo,out);root.append(box);
 function draw(){
  out.replaceChildren();if(mode.value==='custom'&&(!from.value||!to.value||from.value>to.value||to.value>today)){out.append(el('p','Seleccioná un intervalo de fechas válido.','ms1315-warn'));return}
  let a;try{a=MSCommercial1315.analytics(docs.Pedidos.data,rows,{from:from.value,to:to.value})}catch(err){out.append(el('p',err.message));return}
  const m=el('div',null,'ms1315-metrics');for(const [k,v] of [['Solicitudes registradas',a.requests],['Confirmadas o posteriores',a.accepted],['Entregadas',a.delivered],['Pendientes de confirmación',a.open],['Rechazadas / canceladas',a.rejected],['Tasa de confirmación registrada',a.requests?Math.round(a.accepted/a.requests*100)+'%':'Sin solicitudes']])m.append(metric(k,v));out.append(m);
  if(a.undated||a.withoutLines||a.manual)out.append(el('p',a.undated+' solicitudes sin fecha válida (solo se incluyen en todo el historial) · '+a.withoutLines+' solicitudes del período sin detalle válido · '+a.manual+' pedidos internos sin solicitud vinculada (no incluidos en la tasa).','muted'));
  const channel=el('div',null,'ms1315-metrics');for(const [k,v] of Object.entries(a.channels))channel.append(metric(k,v));out.append(el('h3','Solicitudes por canal'),channel);
  if(loaded){let stats=el('div',null,'ms1315-metrics');for(const [k,v] of [['Empresas registradas',accounts.length],['Aprobadas',accounts.filter(x=>x.estado==='Aprobado').length],['Pendientes',accounts.filter(x=>x.estado==='Pendiente').length]])stats.append(metric(k,v));out.append(el('h3','Estado actual de las cuentas'),stats)}
  out.append(el('h3','Productos más solicitados'),el('p','Unidades pedidas en solicitudes registradas, no unidades vendidas.','muted'));
  let by=new Map(products.map(p=>[p.sku,p])),rank=el('div',null,'ms1315-rank');
  if(!a.top.length)rank.append(el('p','Todavía no hay detalle de productos en este período.'));
  for(const p of a.top){let row=el('div',null,'ms1315-rank-row'),bar=el('progress');bar.className='ms1315-progress';bar.max=a.top[0].qty;bar.value=p.qty;bar.setAttribute('aria-label',p.qty+' unidades solicitadas');row.append(el('span',(by.get(p.sku)?.name||p.sku)+' · '+p.sku),el('strong',p.qty.toLocaleString('es-AR')+' u. · '+p.requests+' solicitudes'),bar);rank.append(row)}out.append(rank);
 }
 async function load(){if(busy||!box.isConnected||!active())return;busy=true;reload.disabled=true;cloudInfo.textContent='Consultando solicitudes comerciales…';let a=[],r=[],failed=0;try{a=await api.listAccounts();if(!box.isConnected||!active())return;let i=0;await Promise.all(Array.from({length:Math.min(5,a.length)},async()=>{while(i<a.length&&active()&&box.isConnected){let account=a[i++];try{let x=await api.listRequests(account.id);r.push(...x.map(y=>({a:account,r:y})))}catch{failed++}}}));if(!box.isConnected||!active())return;accounts=a;rows=r;loaded=true;partial=failed;cloudInfo.textContent=failed?'Datos parciales: '+failed+' cuentas no se pudieron consultar. No interpretar la tasa como completa.':'Solicitudes comerciales actualizadas desde Firebase.';}catch(err){if(!box.isConnected||!active())return;accounts=[];rows=[];loaded=false;cloudInfo.textContent='No se pudieron consultar las cuentas. Los indicadores son parciales y muestran solo los registros internos disponibles.';}finally{busy=false;if(box.isConnected&&active()){reload.disabled=false;draw()}}}
 setPeriod();load();
}
window.MSStats1315={render};
})();
