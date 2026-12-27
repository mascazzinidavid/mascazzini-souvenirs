/* Single guided event planner for Eventos and Compra rápida. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n},money=n=>n==null?'A consultar':new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS'}).format(n/100),button=(text,fn,cls='btn outline')=>{let b=el('button',text,cls);b.type='button';b.onclick=fn;return b},label=(text,n)=>{let l=el('label',text);l.append(n);return l},link=(text,url,cls='btn outline')=>{let a=el('a',text,cls);a.href=url;return a},numeric=(n,min,max)=>{let x=el('input');x.type='number';x.value=n;x.min=min;x.max=max;x.step=1;x.required=true;return x};
function render(root){
 const M=window.MSCommercial1315;if(!M||typeof products==='undefined')return;root.replaceChildren();root.classList.add('ms1315-planner');
 const title=el('h2','Armá tu evento en tres pasos'),intro=el('p','Elegí la ocasión, calculá cantidades y compará propuestas con los precios vigentes. La disponibilidad y el plazo se confirman por WhatsApp.');
 const form=el('form'),occ=el('select'),guests=numeric(50,1,10000),tables=numeric(5,0,1000),reserve=el('select'),budget=el('input'),matching=el('input'),top=el('input');
 const collections=[...new Set(products.filter(p=>p.category==='Souvenirs').map(p=>p.collection))];
 occ.append(new Option('Elegí la ocasión',''));occ.required=true;for(const c of collections)occ.append(new Option(c,c));
 for(const v of [0,5,10,15,20,30])reserve.append(new Option(v+'%'+(v===0?' · sin extra':''),v));
 reserve.value='5';budget.type='text';budget.inputMode='decimal';budget.placeholder='Ej. 50.000';matching.type=top.type='checkbox';matching.checked=true;
 const block=(n,h)=>{let s=el('section',null,'ms1315-step'),head=el('div',null,'ms1315-step-head');head.append(el('span',n),el('h3',h));s.append(head);return s};
 const one=block('1','Ocasión'),two=block('2','Cantidades'),three=block('3','Presupuesto y preferencias');
 one.append(label('Tipo de evento',occ));let presets=el('div',null,'ms1315-actions');
 const setPreset=(g,t)=>{guests.value=g;tables.value=t;reset()};
 for(const [g,t] of [[25,3],[50,5],[100,10]])presets.append(button(g+' invitados',()=>setPreset(g,t)));
 const counts=el('p',null,'ms1315-summary');counts.setAttribute('aria-live','polite');let grid=el('div',null,'ms1315-form-grid');grid.append(label('Invitados',guests),label('Mesas (0 si no querés centros)',tables),label('Souvenirs adicionales',reserve));two.append(presets,grid,counts);
 const ml=label('Mismo diseño de souvenir y centro de mesa',matching),tl=label('Agregar un topper de la ocasión',top);ml.className=tl.className='ms1315-check';three.append(label('Presupuesto máximo (ARS, opcional)',budget),ml,tl,el('small','Comparamos con el precio minorista; los descuentos comerciales se recalculan sobre el carrito completo.'));
 const submit=el('button','Buscar propuestas','btn primary');submit.type='submit';form.append(one,two,three,submit);const out=el('section',null,'ms1315-results');out.setAttribute('aria-live','polite');
 root.append(title,intro,form,out);function reset(){out.replaceChildren();let g=guests.valueAsNumber,t=tables.valueAsNumber,r=Number(reserve.value);let available=products.some(p=>p.sku===M.topperSku(occ.value));top.disabled=!available;if(!available)top.checked=false;tl.hidden=!available;matching.disabled=t===0;counts.textContent=Number.isInteger(g)&&g>=1&&Number.isInteger(t)&&t>=0?Math.ceil(g*(100+r)/100)+' souvenirs · '+t+' centros de mesa'+(top.checked?' · 1 topper':''):'Ingresá cantidades válidas.'}
 for(const n of [occ,guests,tables,reserve,budget,matching,top])n.addEventListener('input',reset);reset();
 form.onsubmit=ev=>{ev.preventDefault();out.replaceChildren();try{
  const raw=budget.value.trim(),limit=raw?MascazzinitoPro.parseBudget(raw):null;if(raw&&(limit===null||limit===0))throw Error('Ingresá un presupuesto mayor a cero, en pesos.');
  const r=M.plan(products,{occasion:occ.value,guests:guests.valueAsNumber,tables:tables.valueAsNumber,reserve:Number(reserve.value),budget:limit,matching:matching.checked,topper:top.checked});
  out.append(el('h3','Propuestas para '+occ.value),el('p',r.souvenirs+' souvenirs · '+r.centers+' centros'+(r.topper?' · 1 topper':'')+'. '+r.within+' combinaciones con precio completo'+(limit!==null?' dentro del presupuesto.':'.')));
  const rows=r.options.length?r.options:r.cheapest?[r.cheapest]:[];
  if(!r.options.length&&r.cheapest&&limit!==null)out.append(el('p','No hay una combinación con precio completo dentro de ese presupuesto. Te mostramos la más económica: supera tu límite por '+money(r.cheapest.total-limit)+'.','ms1315-warn'));
  if(!rows.length&&!r.pending.length)out.append(el('p','No hay modelos compatibles. Si elegiste el mismo diseño, probá desmarcar esa opción o reducir las categorías.'));
  if(r.unknown)out.append(el('p',r.unknown+' combinaciones tienen precios a confirmar: no se consideran dentro del presupuesto.'));
  const list=el('div',null,'ms1315-proposals');
  function card(v,i,pending){
   let a=el('article',null,'ms1315-proposal'),heading=el('h4',pending?'Propuesta a cotizar':i===0?'Menor total conocido':'Alternativa '+(i+1)),items=el('div',null,'ms1315-items');
   for(const l of v.lines){let item=el('a',null,'ms1315-item'),im=el('img');im.src=pic(l.p);im.alt=l.p.name;im.loading='lazy';item.href=productPath(l.p.sku);item.append(im,el('strong',l.qty+' × '+l.p.name),el('small',l.p.category+' · '+(l.p.size||'Medida a confirmar')),el('small',l.p.retail>0?money(l.p.retail)+' c/u':'A consultar'));items.append(item)}
   a.append(heading,items,el('strong',pending?'Subtotal conocido: '+money(v.subtotal)+' + cotización':'Total minorista: '+money(v.total),'ms1315-total'));
   let q=M.price(v.lines,window.MS_TRADE_APPROVED);if(q.rate)a.append(el('p','Si el pedido alcanza el mínimo comercial: '+money(q.total)+' ('+q.rate+'% de descuento).'));
   if(limit!==null&&!pending&&v.total<=limit)a.append(el('small','Dentro del presupuesto · Restan '+money(limit-v.total)));
   const actions=el('div',null,'ms1315-actions'),add=button('Agregar propuesta al carrito',()=>{if(addBagBatch(v.lines.map(l=>({sku:l.p.sku,qty:l.qty})))){add.disabled=true;add.textContent='Propuesta agregada';status.textContent='¡Agregaste la propuesta! Revisá el total en tu carrito.'}else status.textContent='No se pudo agregar. Revisá la capacidad y las cantidades del carrito.'},'btn primary'),status=el('p');status.setAttribute('role','status');actions.append(add,link('Ver carrito','bolsa.html'));a.append(actions,status);return a
  }
  rows.forEach((v,i)=>list.append(card(v,i,false)));r.pending.slice(0,3).forEach((v,i)=>list.append(card(v,i,true)));out.append(list);
 }catch(err){out.append(el('p',err.message,'ms1315-warn'))}};
}
document.addEventListener('ms-store-ready',()=>{const n=$('ms1315-event')||$('mspro-combos');if(n)render(n)},{once:true});
})();
