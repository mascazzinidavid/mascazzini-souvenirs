(function(g){'use strict';
const OPEN=['Recibida','En revisión','Confirmada'],TRADE_STATES=['Recibida','En revisión','Confirmada','Rechazada','Entregada'];
const text=(v,max,required=false)=>{if(typeof v!=='string'||v.length>max||required&&!v.trim()||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v))throw Error('Dato inválido en la solicitud.');return v.trim()};
const segment=v=>{v=text(v,100,true);if(!/^[A-Za-z0-9_-]+$/.test(v))throw Error('Referencia inválida.');return v};
function tradeRef(uid,id){return 'COM-'+segment(uid)+'-'+segment(id)}
function decodeTrade(account,request){
 const uid=segment(account.id),id=segment(request.id);if(!TRADE_STATES.includes(request.estado))throw Error('Estado comercial desconocido.');
 let src=JSON.parse(request.contenido);if(!Array.isArray(src)||!src.length||src.length>100)throw Error('Productos de la solicitud inválidos.');
 const lines=src.map(x=>({sku:x.sku,qty:x.cantidad,note:x.note||''}));let clean=g.MS1155.rawLines(lines);
 let delivery=null;
 if(src[0]?.customer){const date=src[0].today||String(request.fecha||'').slice(0,10);delivery=g.MS1155.contact(src[0].customer,date)}
 return {source:'Comercial',reference:tradeRef(uid,id),uid,requestId:id,time:request.time,from:request.estado,customer:delivery||{name:account.comercio,delivery:'A coordinar',notes:''},lines:clean,requestedTier:'auto',date:String(request.fecha||'').slice(0,10)};
}
function guestIntake(r,name){
 r=g.MS1155.parse(r);name=text(name,100,true);
 if(name==='Verificar cliente y entrega en WhatsApp')throw Error('Ingresá el nombre real del cliente.');
 return {source:'WhatsApp',reference:r.id,date:r.today,requestedTier:r.requestedTier,customer:{...r.customer,name},lines:r.lines}
}
function pendingGuest(intake,id,orders){
 if(intake.source!=='WhatsApp'||orders.some(p=>p.quoteId===intake.reference))throw Error('La referencia ya existe en la bandeja.');
 const detail=intake.lines.map(l=>l.qty+' × '+l.sku+(l.note?' · '+l.note:'')).join('; ').slice(0,500);
 return {id:text(id,100,true),quoteId:intake.reference,cliente:intake.customer.name,detalle:detail,estado:'Recibido',fecha:'',total:null,intake,cobros:[]};
}
function tierFor(intake,products,approved){
 const by=new Map(products.map(p=>[p.sku,p]));let base=0;
 for(let l of intake.lines){let p=by.get(l.sku);if(!p||p.active===false||!Number.isSafeInteger(p.retail)||p.retail<=0)throw Error('Revisá disponibilidad o precio de '+l.sku+' antes de confirmar.');base+=p.retail*l.qty;if(!Number.isSafeInteger(base)||base>1e14)throw Error('Total fuera de rango.')}
 return approved?(base>=25000000?'reseller':base>=10000000?'wholesale':'retail'):'retail'
}
function quote(intake,products,today,tier,approved){
 if(tier!=='retail'&&!approved)throw Error('Verificá la aprobación comercial.');
 const by=new Map(products.map(p=>[p.sku,p])),lines=intake.lines.map(l=>{let p=by.get(l.sku);if(!p||p.active===false||!Number.isSafeInteger(p.retail)||p.retail<=0)throw Error('Falta precio o disponibilidad para '+l.sku+'.');return {sku:p.sku,name:p.name,retail:p.retail,qty:l.qty,note:l.note||''}});
 return {...g.MS1110.quote(lines,today,today,tier),id:text(intake.reference,100,true)}
}
function linkedState(state){return state==='Entregado'?'Entregada':state==='Cancelado'?'Rechazada':['Confirmado','En fabricación','Listo'].includes(state)?'Confirmada':null}
function isApproved(a){return a?.estado==='Aprobado'&&['Comercial','Mayorista','Revendedor'].includes(a.nivel)}
function protect(previous,next){
 const by=new Map(next.map(p=>[p.id,p]));
 for(const p of previous){
  const n=by.get(p.id);
  if(p.trade&&(!n||JSON.stringify(n.trade)!==JSON.stringify(p.trade)||n.quoteId!==p.quoteId||!linkedState(n.estado)))throw Error('Conservá la referencia comercial vinculada.');
  if(p.intake&&p.estado==='Recibido'&&!p.quoteItems?.length&&n&&n.estado!=='Recibido'&&n.estado!=='Cancelado')throw Error('Confirmá la solicitud desde Bandeja de pedidos: primero verificá el precio y la fecha.');
 }
}
function signature(q){return JSON.stringify([q.tier,q.listTotal,q.total,q.items])}
const api={OPEN,TRADE_STATES,tradeRef,decodeTrade,guestIntake,pendingGuest,tierFor,quote,linkedState,isApproved,protect,signature};g.MS1307=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
