(function(g){'use strict';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)},integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const short=(s,n=180)=>{const v=String(s??'').trim();assert(v.length<=n,'Texto demasiado largo.');return v};
function variants(p){if(/^MS-NAV-ARB-\d{2}$/.test(p.sku))return ['20 cm','30 cm','40 cm','50 cm','60 cm'];if(/^MS-NAV-PES-\d{2}$/.test(p.sku))return ['20 cm','30 cm','40 cm'];return ['']}
const key=(sku,size='')=>sku+'|'+size;
const kit=p=>/^MS-ART-L3[2-8]$/.test(p.sku);
function cents(v){if(v===null||v===undefined||String(v).trim()==='')return null;const s=String(v).trim().replace(',','.');assert(/^\d+(?:\.\d{1,2})?$/.test(s),'Ingresá dinero en pesos con hasta dos decimales.');const n=Math.round(Number(s)*100);assert(integer(n,0,1e10),'Importe fuera de rango.');return n}
function natural(v,min=0,max=1000000){if(v===null||v===undefined||String(v).trim()==='')return null;const s=String(v).trim();assert(/^\d+$/.test(s),'Ingresá una cantidad entera.');const n=Number(s);assert(integer(n,min,max),'Cantidad fuera de rango.');return n}
function recipe(p,{size='',yieldPerSheet=null,sheetCents=null,extraCents=null,source='',verified=false}){
 assert(p&&typeof p.sku==='string'&&variants(p).includes(size),'SKU o variante no válida.');
 assert(yieldPerSheet===null||integer(yieldPerSheet,1,100000),'Rendimiento inválido.');
 assert(sheetCents===null||integer(sheetCents,1,1e10),'Costo por plancha inválido.');
 assert(extraCents===null||integer(extraCents,0,1e10),'Costo de insumos inválido.');
 const out={v:1,sku:p.sku,size,yieldPerSheet,sheetCents,extraCents,source:short(source),verified:verified===true};
 if(out.verified){assert(out.source,'Indicá de dónde sale el rendimiento y la verificación.');assert(calculate(p,out),'Completá el rendimiento, costo de plancha y todos los insumos. Los kits requieren costo de pinturas y pincel.')}
 return out;
}
function calculate(p,r){if(!r||!integer(r.yieldPerSheet,1,100000)||!integer(r.sheetCents,1,1e10)||!integer(r.extraCents,0,1e10)||kit(p)&&r.extraCents===0)return null;
 const num=(r.sheetCents+r.extraCents*r.yieldPerSheet)*4,den=r.yieldPerSheet*5000;
 assert(Number.isSafeInteger(num)&&Number.isSafeInteger(den),'Importe demasiado alto.');
 const retail=Math.ceil(num/den)*5000;assert(integer(retail,1,1e10),'El precio de referencia supera el límite.');
 return {mdfCents:Math.ceil(r.sheetCents/r.yieldPerSheet),materialCents:Math.ceil(r.sheetCents/r.yieldPerSheet)+r.extraCents,retail,wholesale:Math.round(retail*.90),reseller:Math.round(retail*.75)};
}
function managedCosts(rows){return rows.filter(x=>x.taller1309?.v===1)}
function findRecipe(rows,p,size=''){const matches=managedCosts(rows).filter(x=>key(x.taller1309.sku,x.taller1309.size)===key(p.sku,size));assert(matches.length<=1,'Hay fichas duplicadas para este modelo. Revisá los registros.');return matches[0]||null}
function upsertCost(rows,p,r,id){const prior=findRecipe(rows,p,r.size),clean=recipe(p,r),calc=calculate(p,clean),next={...prior,id:prior?.id||id,producto:p.sku+(r.size?' · '+r.size:''),material:clean.yieldPerSheet&&clean.sheetCents?Math.ceil(clean.sheetCents/clean.yieldPerSheet)/100:null,mano:null,otros:clean.extraCents===null?null:clean.extraCents/100,venta:null,taller1309:clean};delete next.rentabilidad;
 return [...rows.filter(x=>x.id!==next.id),next]}
function publishable(products,rows){const out=[];for(const p of products){if(p.active===false||p.retail>0||variants(p).length!==1)continue;const row=findRecipe(rows,p),r=row?.taller1309;if(!r?.verified)continue;try{const validated=recipe(p,r),c=calculate(p,validated);if(c)out.push({p,r:validated,c})}catch{}}
 return out}
function parseCSV(raw){assert(typeof raw==='string'&&raw.length<=250000,'El archivo supera el tamaño admitido.');const header=raw.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0];const delim=header.includes(';')?';':',';const lines=[];let row=[],field='',quoted=false,closed=false;for(let i=0;i<raw.length;i++){let ch=raw[i];if(i===0&&ch==='\uFEFF')continue;if(quoted){if(ch==='"'&&raw[i+1]==='"'){field+='"';i++}else if(ch==='"'){quoted=false;closed=true}else field+=ch;continue}if(ch==='"'&&!field&&!closed){quoted=true;continue;}if(ch===delim||ch==='\n'||ch==='\r'){row.push(field);field='';closed=false;if(ch!==delim){if(ch==='\r'&&raw[i+1]==='\n')i++;if(row.some(x=>x.trim()))lines.push(row);row=[];}continue;}assert(!closed,'Formato CSV inválido después de comillas.');field+=ch}assert(!quoted,'Comillas sin cerrar.');row.push(field);if(row.some(x=>x.trim()))lines.push(row);
 const cols=['sku','medida_variante','unidades_por_plancha','costo_plancha_ars','otros_materiales_ars','fuente'];assert(lines.length>0&&JSON.stringify(lines.shift())===JSON.stringify(cols),'Usá la plantilla de costeo (CSV con coma o punto y coma).');assert(lines.length<=800,'Demasiadas filas.');return lines.map((r,i)=>{assert(r.length===cols.length,'Fila '+(i+2)+' incompleta.');return Object.fromEntries(cols.map((k,j)=>[k,r[j].trim()]))})}
function importDrafts(raw,products,costs,idFor){let next=[...costs],seen=new Set(),added=0,skipped=0;const by=new Map(products.map(p=>[p.sku,p]));for(const d of parseCSV(raw)){const p=by.get(d.sku);assert(p,'Código no reconocido: '+short(d.sku,100));const id=key(p.sku,d.medida_variante);assert(!seen.has(id),'Fila repetida: '+id);seen.add(id);const r=recipe(p,{size:d.medida_variante,yieldPerSheet:natural(d.unidades_por_plancha,1,100000),sheetCents:cents(d.costo_plancha_ars),extraCents:cents(d.otros_materiales_ars),source:d.fuente,verified:false});if(findRecipe(next,p,r.size)){skipped++;continue}next=upsertCost(next,p,r,idFor(added++));}return {next,added,skipped}}
// Save only explicitly selected rows; validated prices still require a separate publication.
function batchCosts(products,costs,entries,idFor){
 assert(Array.isArray(entries)&&entries.length>0&&entries.length<=150,'Seleccioná entre 1 y 150 fichas.');
 const by=new Map(products.filter(p=>p.active!==false&&!(p.retail>0)).map(p=>[p.sku,p])),seen=new Set();let next=[...costs],verified=0;
 for(const x of entries){const p=by.get(x.sku);assert(p,'El modelo ya no está pendiente: '+short(x.sku,100));const k=key(p.sku,x.size);assert(!seen.has(k),'Ficha repetida: '+k);seen.add(k);
  const old=findRecipe(costs,p,x.size);assert(!old?.taller1309?.verified&&!old?.conversion1311,'La ficha '+k+' ya fue verificada o tiene un costeo completo; editála individualmente.');
  const r=recipe(p,{size:x.size,yieldPerSheet:natural(x.yield,1,100000),sheetCents:cents(x.sheet),extraCents:cents(x.extra),source:x.source,verified:x.verified===true});
  assert(r.yieldPerSheet!==null,'Falta rendimiento en '+k);assert(r.sheetCents!==null,'Falta costo de plancha en '+k);
  next=upsertCost(next,p,r,idFor());if(r.verified)verified++;
 }
 return {next,count:entries.length,verified};
}
function stockCreate({kind,name,sku='',amount,min,id,movementId,date}){assert(['plancha','producto'].includes(kind)&&integer(amount,0,1000000)&&integer(min,0,1000000),'Stock inválido.');name=short(name,120);assert(name,'Completá el nombre.');if(kind==='producto')assert(sku,'Elegí un producto.');return {id,material:name,unidad:kind==='plancha'?'planchas':'unidades',cantidad:amount,minimo:min,stock1309:{v:1,kind,sku:kind==='producto'?sku:'',moves:[{id:movementId,date,delta:amount,before:0,after:amount,note:'Conteo inicial'}]}}}
function stockMove(row,{mode,amount,note,id,date}){assert(row?.stock1309?.v===1&&integer(row.cantidad,0,1000000),'Stock no gestionado por esta herramienta.');assert(['entrada','salida','ajuste'].includes(mode)&&integer(amount,mode==='ajuste'?0:1,1000000),'Movimiento inválido.');note=short(note,160);assert(note,'Ingresá el motivo.');const before=row.cantidad,after=mode==='entrada'?before+amount:mode==='salida'?before-amount:amount;assert(integer(after,0,1000000),'No hay suficiente stock o el valor supera el límite.');assert(after!==before,'No hay cambio de stock.');const moves=row.stock1309.moves;assert(Array.isArray(moves)&&!moves.some(x=>x.id===id),'Movimiento repetido o historial inválido.');return {...row,cantidad:after,stock1309:{...row.stock1309,moves:[...moves,{id,date,delta:after-before,before,after,note}]}}}
function eligibleJob(job,orders,p,r){const parent=orders.find(x=>x.id===job?.orderId);assert(job&&job.estado==='Pendiente'&&!job.taller1309&&parent&&['Confirmado','En fabricación'].includes(parent.estado),'La orden o el pedido no están pendientes/confirmados.');assert(p&&p.sku===job.sku&&variants(p).length===1&&r?.verified&&r.sku===p.sku&&r.size===''&&calculate(p,recipe(p,r)),'Falta una ficha verificada para el SKU exacto y tamaño único.');assert(!/PERSONALIZADO/i.test(job.notas||''),'Trabajo personalizado: requiere planificación específica.');assert(integer(job.cantidad,1,100000),'Cantidad de fabricación inválida.');return Math.ceil(job.cantidad/r.yieldPerSheet)}
function startJob({job,orders,p,r,stock,amount,id,date}){const suggested=eligibleJob(job,orders,p,r);assert(stock?.stock1309?.kind==='plancha','Elegí un stock de planchas.');assert(integer(amount,1,100000),'Cantidad de planchas retirada inválida.');const nextStock=stockMove(stock,{mode:'salida',amount,note:'Retiro para orden '+job.id,id,date});return {stock:nextStock,job:{...job,estado:'En fabricación',taller1309:{v:1,stockId:stock.id,stockMoveId:id,plannedSheets:suggested,actualSheets:amount,yieldPerSheet:r.yieldPerSheet,started:date}}}}
const api={variants,key,kit,cents,natural,recipe,calculate,managedCosts,findRecipe,upsertCost,publishable,parseCSV,importDrafts,batchCosts,stockCreate,stockMove,eligibleJob,startJob};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MSTaller1309=api;
})(typeof window!=='undefined'?window:globalThis);
