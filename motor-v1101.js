/* Pure, deterministic helpers — monetary amounts in cents. */
(function(g){'use strict';
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function quote(lines,approved=false){let subtotal=0,missing=0;for(const l of lines){if(!integer(l.qty,1,10000))throw Error('Cantidad inválida');if(!integer(l.retail,1,1e12)){missing++;continue}subtotal+=l.retail*l.qty;if(!Number.isSafeInteger(subtotal))throw Error('Importe demasiado alto')};const rate=approved&&!missing?(subtotal>=25000000?25:subtotal>=10000000?10:0):0;const total=missing?null:lines.reduce((s,l)=>s+Math.round(l.retail*(100-rate)/100)*l.qty,0);return {subtotal,missing,rate,total,saving:total===null?null:subtotal-total};}
function layout({w,h,sw=550,sh=850,gap=2,margin=5}){if(![w,h,sw,sh,gap,margin].every(Number.isFinite)||Math.min(w,h,sw,sh)<=0||gap<0||margin<0||sw<=margin*2||sh<=margin*2||w<1||h<1||sw>3000||sh>3000)return null;const W=sw-2*margin,H=sh-2*margin;let best={count:0,rects:[],w:sw,h:sh};const cap=50000;function tryRows(a,b,c,d){let n1=Math.floor((W+gap)/(a+gap)),n2=Math.floor((W+gap)/(c+gap));for(let r=0;r<=Math.floor((H+gap)/(b+gap));r++){let r2=Math.max(0,Math.floor((H+gap-r*(b+gap))/(d+gap)));let count=r*n1+r2*n2;if(count<=best.count||count>cap)continue;let rects=[];for(let i=0;i<r;i++)for(let j=0;j<n1;j++)rects.push([margin+j*(a+gap),margin+i*(b+gap),a,b]);for(let i=0;i<r2;i++)for(let j=0;j<n2;j++)rects.push([margin+j*(c+gap),margin+(r*(b+gap))+i*(d+gap),c,d]);best={count,rects,w:sw,h:sh}}}tryRows(w,h,h,w);tryRows(h,w,w,h);return best;}
function eventCounts(guests,tables,extra=0){if(!integer(guests,1,10000)||!integer(tables,0,10000)||!integer(extra,0,30))return null;return {souvenirs:Math.ceil(guests*(100+extra)/100),centers:tables};}
function orderList(raw,products){
 if(typeof raw!=='string'||raw.length>20000)throw Error('La lista es demasiado extensa.');
 const by=new Map(products.filter(p=>p.active!==false).map(p=>[p.sku.toUpperCase(),p])),group=new Map(),errors=[];
 const lines=raw.replace(/^\uFEFF/,'').split(/\r?\n/);if(lines.length>201)throw Error('Máximo 200 líneas por lista.');
 for(let i=0;i<lines.length;i++){const line=lines[i].trim();if(!line||/^(sku|c[oó]digo)[;,“,"\t ]+cantidad$/i.test(line))continue;
  const m=line.match(/^([A-Za-z0-9_-]{1,100})[;,\t ]+(\d{1,6})$/);if(!m){errors.push('Línea '+(i+1)+': usá código y cantidad entera.');continue}
  const p=by.get(m[1].toUpperCase()),qty=Number(m[2]);if(!p){errors.push('Línea '+(i+1)+': modelo no disponible ('+m[1]+').');continue}
  const sum=(group.get(p.sku)||0)+qty;if(!integer(qty,1,10000)||!integer(sum,1,10000)){errors.push('Línea '+(i+1)+': máximo 10.000 unidades por modelo.');continue}
  group.set(p.sku,sum);
 }
 if(errors.length) return {lines:[],errors};if(!group.size)return {lines:[],errors:['Ingresá al menos un código y cantidad.']};if(group.size>100)return {lines:[],errors:['Máximo 100 modelos por solicitud.']};
 return {lines:[...group].map(([sku,qty])=>({sku,qty})),errors:[]};
}
const api={quote,layout,eventCounts,orderList};if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MS1101=api;
})(typeof window!=='undefined'?window:globalThis);
