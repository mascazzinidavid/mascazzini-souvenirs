/* Shared, deterministic business calculations. Money is integer ARS cents. */
(function(g){'use strict';
const known=p=>Number.isSafeInteger(p?.retail)&&p.retail>0,validQty=n=>Number.isInteger(n)&&n>=1&&n<=10000;
const active=p=>p.active!==false&&!p.replacedBy;
function sum(a,b){let n=a+b;if(!Number.isSafeInteger(n))throw Error('Importe o cantidad fuera de rango.');return n}
const price=(lines,approved=false)=>{
 let subtotal=0,missing=0;
 for(let l of lines){if(!validQty(l.qty))throw Error('Cantidad inválida.');if(!known(l.p)){missing++;continue}subtotal=sum(subtotal,l.p.retail*l.qty)}
 const rate=approved&&!missing?(subtotal>=25000000?25:subtotal>=10000000?10:0):0;
 return {subtotal,missing,rate,total:missing?null:lines.reduce((n,l)=>sum(n,Math.round(l.p.retail*(100-rate)/100)*l.qty),0)}
};
function topperSku(occasion){
 if(occasion==='Quince años')return 'MS-TOP-L02';
 if(occasion==='Primer añito')return 'MS-TOP-L06';
 if(occasion==='Comuniones')return 'MS-TOP-L04';
 if(occasion==='Bautismos')return 'MS-TOP-L03';
 if(occasion==='Egresados')return 'MS-TOP-L08';
 if(/^Mis \d+ años$/.test(occasion))return 'MS-TOP-L01';
 return '';
}
function plan(products,{occasion,guests,tables,reserve=0,budget=null,matching=true,topper=false}){
 if(!occasion||!validQty(guests)||!Number.isInteger(tables)||tables<0||tables>1000||!Number.isInteger(reserve)||reserve<0||reserve>30||budget!==null&&(!Number.isSafeInteger(budget)||budget<=0))throw Error('Revisá ocasión, cantidades y presupuesto.');
 let souvenirs=Math.ceil(guests*(100+reserve)/100);if(!validQty(souvenirs))throw Error('La cantidad de souvenirs supera las 10.000 unidades.');
 const pool=products.filter(p=>active(p)&&p.collection===occasion),sou=pool.filter(p=>p.category==='Souvenirs'),cen=tables?pool.filter(p=>p.category==='Centros de mesa'):[null];
 const top=topper?products.find(p=>active(p)&&p.sku===topperSku(occasion)):null;
 if(topper&&!top)throw Error('No hay topper de esta ocasión disponible. Desmarcá esa opción.');
 let knownPlans=[],pending=[],unknown=0;
 for(let s of sou)for(let c of cen){
  if(c&&matching&&(!s.imageKey||s.imageKey!==c.imageKey))continue;
  const lines=[{p:s,qty:souvenirs},...(c?[{p:c,qty:tables}]:[]),...(top?[{p:top,qty:1}]:[])];
  const q=price(lines),row={lines,...q};
  if(q.missing){unknown++;if(pending.length<4)pending.push(row)}else knownPlans.push(row);
 }
 knownPlans.sort((a,b)=>a.total-b.total||a.lines[0].p.sku.localeCompare(b.lines[0].p.sku));
 const fits=knownPlans.filter(v=>budget===null||v.total<=budget);
 // Favor different souvenir designs, and then fill remaining slots.
 const seen=new Set(),unique=[];for(const row of fits){let k=row.lines[0].p.imageKey||row.lines[0].p.sku;if(!seen.has(k)){seen.add(k);unique.push(row)}}
 const display=[...unique.slice(0,6)];for(const row of fits){if(display.length>=6)break;if(!display.includes(row))display.push(row)}
 return {souvenirs,centers:tables,topper:top?1:0,options:display,pending,unknown,within:fits.length,cheapest:knownPlans[0]||null};
}
function cartProgress(lines,products){
 const by=new Map(products.filter(active).map(p=>[p.sku,p]));let missing=0,subtotal=0,qty=0;
 if(!Array.isArray(lines))return {subtotal:0,missing:0,qty:0};
 for(const l of lines){if(!l||!validQty(l.qty))continue;qty=sum(qty,l.qty);let p=by.get(l.sku);if(!known(p)){missing++;continue}subtotal=sum(subtotal,p.retail*l.qty)}
 return {subtotal,missing,qty,rate:missing?0:subtotal>=25000000?25:subtotal>=10000000?10:0};
}
const dateOnly=s=>{if(typeof s!=='string')return '';let v=s.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return '';let d=new Date(v+'T12:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v?v:''};
function requestDate(value){
 if(typeof value!=='string')return '';
 if(value.length===10)return dateOnly(value);
 const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
 const get=k=>parts.find(p=>p.type===k)?.value;return dateOnly(get('year')+'-'+get('month')+'-'+get('day'));
}
function cleanLines(rows){if(!Array.isArray(rows)||!rows.length||rows.length>100)return null;let out=[];for(const r of rows){const qty=r?.qty??r?.cantidad,sku=r?.sku;if(typeof sku!=='string'||!sku||sku.length>120||!validQty(qty))return null;out.push({sku,qty})}return out}
function unpack(record){try{return cleanLines(JSON.parse(record.contenido))}catch{return null}}
function replenish(history,products,limit=12){
 const by=new Map(products.filter(active).map(p=>[p.sku,p])),map=new Map();
 for(const r of history.filter(x=>x.estado==='Entregada').slice().sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')))){
  let lines=unpack(r);if(!lines)continue;const per=new Map();for(const l of lines)if(by.has(l.sku))per.set(l.sku,sum(per.get(l.sku)||0,l.qty));
  for(const [sku,qty] of per){let row=map.get(sku);if(!row){row={p:by.get(sku),lastQty:Math.min(qty,10000),lastDate:requestDate(r.fecha),orders:0,totalQty:0};map.set(sku,row)}row.orders++;row.totalQty=sum(row.totalQty,qty)}
 }
 return [...map.values()].sort((a,b)=>b.orders-a.orders||b.totalQty-a.totalQty||a.p.sku.localeCompare(b.p.sku)).slice(0,limit)
}
const confirmed=s=>['Confirmado','En fabricación','Listo','Entregado','Confirmada','Entregada'].includes(s);
const delivered=s=>['Entregado','Entregada'].includes(s),closed=s=>['Cancelado','Rechazada'].includes(s);
// Only dated, recorded requests. Do not interpret scheduled delivery dates as receipt dates.
function analytics(orders,trade,{from='',to=''}={}){
 const byKey=new Map();let manual=0;
 const add=(key,r)=>{if(byKey.has(key)){let old=byKey.get(key);if(old.date)r.date=old.date;if(!r.lines)r.lines=old.lines}byKey.set(key,r)};
 for(const {a,r} of trade){if(!a?.id||!r?.id)continue;add('COM-'+a.id+'-'+r.id,{source:'Empresas',date:requestDate(r.fecha),state:r.estado,lines:unpack(r)})}
 for(const p of orders){
  if(!p?.intake&&!p?.trade){manual++;continue}
  const key=p.trade?.uid&&p.trade?.requestId?'COM-'+p.trade.uid+'-'+p.trade.requestId:p.quoteId||p.intake?.reference||'pedido-'+p.id;
  add(key,{source:p.trade||p.intake?.source==='Comercial'?'Empresas':'WhatsApp importado',date:requestDate(p.intake?.date),state:p.estado,lines:cleanLines(p.intake?.lines)||cleanLines(p.quoteItems)});
 }
 const out={requests:0,accepted:0,delivered:0,rejected:0,open:0,withoutLines:0,undated:0,manual,channels:{Empresas:0,'WhatsApp importado':0},top:[]},counts=new Map();
 for(const r of byKey.values()){
  if(!r.date){out.undated++;if(from||to)continue}
  if(from&&r.date<from||to&&r.date>to)continue;
  out.requests++;out.channels[r.source]++;if(confirmed(r.state))out.accepted++;else if(closed(r.state))out.rejected++;else out.open++;
  if(delivered(r.state))out.delivered++;
  if(!r.lines){out.withoutLines++;continue}
  const seen=new Set();for(const l of r.lines){let n=counts.get(l.sku)||{sku:l.sku,qty:0,requests:0};n.qty=sum(n.qty,l.qty);if(!seen.has(l.sku)){n.requests++;seen.add(l.sku)}counts.set(l.sku,n)}
 }
 out.top=[...counts.values()].sort((a,b)=>b.qty-a.qty||b.requests-a.requests||a.sku.localeCompare(b.sku)).slice(0,15);
 return out
}
const api={plan,price,topperSku,cartProgress,replenish,analytics,requestDate};g.MSCommercial1315=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
