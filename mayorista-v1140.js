(()=>{'use strict';
const $=id=>document.getElementById(id),cfg=window.MS_CLOUD,admin=document.body.dataset.admin==='true';
if(!cfg?.apiKey||!cfg?.projectId){const panel=document.getElementById('login');panel.replaceChildren();let t=document.createElement('h1'),a=document.createElement('a'),info=document.createElement('p');t.textContent='Acceso temporalmente inactivo';info.textContent='Esta copia de prueba funciona sin conexión a cuentas. Podés armar una solicitud y consultar las condiciones por WhatsApp.';a.href='catalogo.html';a.textContent='Ir al catálogo';panel.append(t,info,a);return;}const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}, button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=()=>run(fn);return b};
const status=s=>{const f=$('registration-status');if(f)f.textContent=s;$('status').textContent=f?'':s}, money=c=>Number.isSafeInteger(c)&&c>=0?new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:2}).format(c/100):'A consultar';
const MIN_W=10000000,MIN_C=25000000,SESSION='ms-commercial-v1024';let session=null,profile=null,products=[],cart=new Map(),busy=false;const authURL='https://identitytoolkit.googleapis.com/v1/accounts:',root='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(cfg.projectId)+'/databases/(default)/documents/';
const key='key='+encodeURIComponent(cfg.apiKey),path=uid=>'comercios/'+encodeURIComponent(uid),orders=uid=>path(uid)+'/solicitudes';
async function request(url,options={}){const r=await fetch(url,{...options,cache:'no-store'});if(r.status===404)return null;let j=await r.json();if(!r.ok)throw Error(r.status===403?'Acceso denegado. Verificá la aprobación o las reglas de Firebase.':r.status===401?'Sesión vencida. Volvé a ingresar.':j.error?.message==='EMAIL_EXISTS'?'La cuenta ya existe. Ingresá con tu contraseña.':'No se pudo completar la operación. Revisá los datos o la conexión.');return j}
const hdr=()=>({'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.idToken}:{})});
async function auth(method,email,password){return request(authURL+method+'?'+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})})}
const decode=d=>Object.fromEntries(Object.entries(d?.fields||{}).map(([k,v])=>[k,v.stringValue??v.timestampValue??v.booleanValue??null]));const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{stringValue:String(v)}]));
async function get(p){const j=await request(root+p+'?'+key,{headers:hdr()});return j?{...decode(j),id:j.name.split('/').pop(),time:j.updateTime}:null}
async function list(p){let out=[],next='';do{let j=await request(root+p+'?'+key+'&pageSize=100'+(next?'&pageToken='+encodeURIComponent(next):''),{headers:hdr()});out.push(...(j?.documents||[]).map(d=>({...decode(d),id:d.name.split('/').pop(),time:d.updateTime})));next=j?.nextPageToken||''}while(next);return out}
async function write(p,data,time=null){let url=root+p+'?'+key+'&'+(time?'currentDocument.updateTime='+encodeURIComponent(time):'currentDocument.exists=false');if(time)for(const k of Object.keys(data))url+='&updateMask.fieldPaths='+encodeURIComponent(k);const j=await request(url,{method:'PATCH',headers:hdr(),body:JSON.stringify({fields:fields(data)})});if(!j)throw Error('No se guardó el registro.');return j}
async function run(fn){if(busy)return;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn()}catch(e){status(e.message)}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}}
function clear(){if(!admin)sessionStorage.removeItem(SESSION);session=null;profile=null;cart.clear();products=[];$('login').hidden=false;$('logout').hidden=true;$('app').hidden=true;$('work').replaceChildren();$('work').classList.remove('ms-company-registration');$('pass').value='';status('Sesión cerrada.')}
function ready(){ $('work').classList.remove('ms-company-registration'); $('login').hidden=true;$('app').hidden=false;$('logout').hidden=false;$('identity').textContent=session.email; }
function saveSession(){if(!admin)sessionStorage.setItem(SESSION,JSON.stringify({localId:session.localId,email:session.email,idToken:session.idToken,expires:Date.now()+Number(session.expiresIn||3600)*1000-30000}));}
async function loadProfile(){profile=await get(path(session.localId));ready();if(!profile){showRegistration(false);return}if(new URLSearchParams(location.search).get('pedidos')==='1'&&profile.estado==='Aprobado'){history.replaceState(null,'',location.pathname);await showHistory();return}await renderCustomer()}
function showRegistration(createAccount=true){
 const root=$('work');$('login').hidden=true;$('app').hidden=false;$('logout').hidden=true;
 root.classList.add('ms-company-registration');
 root.replaceChildren(el('h2',createAccount?'Registrá tu empresa':'Completá el registro de tu empresa'),
 el('p','Solicitá acceso a precios mayoristas y de Comunidad Mascazzini. Revisamos tu solicitud antes de habilitar los beneficios. No tiene costo.'));
 if(!createAccount&&session?.email)root.append(el('p','Cuenta: '+session.email,'muted'));
 const form=el('form'),inputs={};form.className='ms-reg-form';
 const section=title=>{const f=el('fieldset',null,'ms-reg-section'),g=el('div',null,'ms-reg-fields');f.append(el('legend',title),g);form.append(f);return g};
 const company=section('Tu comercio');
 function add(container,k,title,max,required,type='text',auto='',wide=false){
  const l=el('label',title),x=el('input');x.type=type;x.required=required;x.maxLength=max;if(auto)x.autocomplete=auto;
  if(wide)l.className='ms-reg-wide';l.append(x);container.append(l);inputs[k]=x;return x;
 }
 add(company,'comercio','Nombre de la empresa o comercio',120,true,'text','organization',true);
 const rubro=el('select'),rl=el('label','Rubro');rubro.required=true;rubro.setAttribute('aria-label','Rubro');
 rubro.append(new Option('Elegí tu actividad',''),...['Cotillón y fiestas','Organización de eventos','Repostería y candy bar','Regalería y decoración','Revendedor/a','Emprendimiento','Otro comercio'].map(v=>new Option(v,v)));
 rl.className='ms-reg-wide';rl.append(rubro);company.append(rl);inputs.rubro=rubro;
 add(company,'localidad','Localidad',100,true,'text','address-level2');
 add(company,'provincia','Provincia',100,true,'text','address-level1');
 const contact=section('Datos de contacto');
 add(contact,'contacto','Nombre y apellido',100,true,'text','name',true);
 add(contact,'telefono','WhatsApp',40,true,'tel','tel',true);
 const optional=el('details',null,'ms-reg-wide');optional.append(el('summary','Agregar Instagram o sitio web (opcional)'));contact.append(optional);add(optional,'red','Instagram o sitio web',180,false,'text','url',true);
 let email,pass;
 if(createAccount){
  const access=section('Creá tu acceso');
  email=el('input');email.type='email';email.required=true;email.maxLength=254;email.autocomplete='email';
  pass=el('input');pass.type='password';pass.minLength=8;pass.required=true;pass.autocomplete='new-password';
  for(const [title,x] of [['Correo electrónico',email],['Contraseña (mín. 8 caracteres)',pass]]){const l=el('label',title);l.className='ms-reg-wide';l.append(x);access.append(l)}
 }
 const consent=el('label',null,'check ms-reg-agree'),check=el('input');check.type='checkbox';check.required=true;
 const consentText=el('span','Autorizo el uso de mis datos para evaluar la solicitud y gestionar pedidos. ');
 const privacy=el('a','Política de privacidad');privacy.href='privacidad.html';privacy.target='_blank';privacy.rel='noopener noreferrer';consentText.append(privacy);consent.append(check,consentText);form.append(consent);
 const b=el('button','Enviar solicitud','primary ms-company-register-button');b.type='submit';const feedback=el('p');feedback.id='registration-status';feedback.setAttribute('role','status');form.append(b,feedback);
 form.onsubmit=event=>{event.preventDefault();if(!form.reportValidity())return;run(async()=>{
  let data={tipo:'Comercial',estado:'Pendiente',nivel:'Sin aprobar'};
  for(const k in inputs){data[k]=inputs[k].value.trim();if(inputs[k].required&&!data[k])throw Error('Completá todos los datos obligatorios.')}
  if(createAccount&&!session){
   try{session=await auth('signUp',email.value.trim(),pass.value)}
   catch(err){if(/cuenta ya existe/i.test(err.message))throw Error('Ese correo ya tiene una cuenta. Volvé al acceso e ingresá con tu contraseña para continuar.');throw err;}
   pass.value='';pass.required=false;pass.disabled=true;email.disabled=true;saveSession();
  }
  if(!session)throw Error('Ingresá a tu cuenta.');
  data.email=session.email;
  try{
   const existing=await get(path(session.localId));
   if(existing){await loadProfile();status('Tu cuenta comercial ya está registrada.');return}
   await write(path(session.localId),data);
  }catch(err){
   b.textContent='Reintentar solicitud';
   try{if(await get(path(session.localId))){await loadProfile();status('Tu solicitud ya está registrada.');return}}catch{}
   throw Error('Tu acceso fue creado, pero no pudimos registrar la empresa. No crees otra cuenta: reintentá o ingresá con el mismo correo. '+err.message);
  }
  await loadProfile();if(location.search)history.replaceState(null,'',location.pathname);status('¡Solicitud enviada! Ya podés consultar los tres precios en el catálogo.');
 })};
 const footer=el('div',null,'ms-reg-foot');footer.append(button('Ya tengo una cuenta · Volver al acceso',()=>{clear();if(location.search)history.replaceState(null,'',location.pathname)}));
 root.append(form,footer);status('');
}
async function loadProducts(){if(!admin){profile=await get(path(session.localId));if(profile?.estado!=='Aprobado'||!['Comercial','Mayorista','Revendedor'].includes(profile.nivel))throw Error('Tu cuenta no está habilitada.');}const cloud=await get('publico/catalogo');let changes=cloud?JSON.parse(cloud.contenido):{};products=DATA.products.map(p=>{let v=changes[p.sku]||{},out={...p,...v};return {...out,...window.MS_DISCOUNTS.prices(out.retail)}}).filter(p=>p.active!==false&&!p.replacedBy);}

async function renderCustomer(){
 const root=$('work');root.classList.remove('ms-company-registration');root.replaceChildren(el('h2',profile.comercio),el('p','Estado: '+profile.estado+(profile.estado==='Aprobado'?' · Cuenta comercial':''),'muted'));
 if(profile.estado!=='Aprobado'||!['Comercial','Mayorista','Revendedor'].includes(profile.nivel)){
  const pending=el('div',null,'ms-company-pending');
  pending.append(el('strong',profile.estado==='Pendiente'?'¡Tu solicitud está registrada!':'Tu cuenta no está habilitada'),el('p',profile.estado==='Pendiente'?'El equipo revisará tu solicitud. Ya podés ver los tres precios de cada producto; los descuentos se aplicarán al aprobar tu cuenta. Mientras tanto podés comprar como cliente minorista.':'Consultanos por WhatsApp si necesitás ayuda.'));
  const catalog=el('a',profile.estado==='Pendiente'?'Ver catálogo con los 3 precios':'Ver catálogo','ms-company-shop');catalog.href='catalogo.html';root.append(pending,button('Actualizar estado',loadProfile),catalog);return;
 }
 const catalog=el('a','Comprar en el catálogo','ms-company-shop');catalog.href='catalogo.html';
 root.append(el('p','Mayorista: 10% desde $100.000 · Revendedor: 25% desde $250.000. Los mínimos se calculan sobre el precio minorista de referencia.'));
 const actions=el('div',null,'ms1315-actions');actions.append(catalog,button('Compra rápida',()=>{location.href='compra-pro.html'}),button('Mis pedidos y seguimiento',showHistory),button('Recursos comerciales',renderResources),button('Actualizar estado',loadProfile));root.append(actions);
 const dashboard=el('section',null,'ms1315-panel');dashboard.append(el('h3','Resumen de tu negocio'),el('p','Consultando tus pedidos y precios actuales…'));root.append(dashboard);
 try{await loadProducts();const records=await list(orders(session.localId));if(dashboard.isConnected)tradeDashboard(dashboard,records)}catch(err){if(dashboard.isConnected)dashboard.replaceChildren(el('h3','Resumen de tu negocio'),el('p',err.message),button('Reintentar',loadProfile))}

}
function tradeDashboard(root,records){
 const M=window.MSCommercial1315;root.replaceChildren(el('h3','Resumen de tu negocio'));
 const metric=(label,value)=>{let n=el('div',null,'ms1315-metric');n.append(el('span',label),el('strong',value));return n},stats=el('div',null,'ms1315-metrics');
 stats.append(metric('Solicitudes abiertas',records.filter(x=>['Recibida','En revisión','Confirmada'].includes(x.estado)).length),metric('Pedidos entregados',records.filter(x=>x.estado==='Entregada').length),metric('Solicitudes registradas',records.length));root.append(stats);
 let current=[];try{current=JSON.parse(localStorage.getItem('ms-quote-v07')||'[]')}catch{}
 const progress=M.cartProgress(current,products),goal=progress.subtotal>=MIN_W?MIN_C:MIN_W;
 const block=el('section',null,'ms1315-panel'),bar=el('progress');bar.className='ms1315-progress';bar.max=goal;bar.value=Math.min(goal,progress.subtotal);bar.setAttribute('aria-label','Progreso hacia el mínimo comercial');
 block.append(el('h3','Tu próximo descuento'),el('p','Carrito actual: '+money(progress.subtotal)+(progress.missing?' + '+progress.missing+' referencias a cotizar o no disponibles':'')),bar,el('p',progress.missing?'El descuento debe verificarse con el taller.':progress.subtotal>=MIN_C?'Alcanzaste el mínimo de revendedor (25%).':progress.subtotal>=MIN_W?'Alcanzaste mayorista (10%). Faltan '+money(MIN_C-progress.subtotal)+' para revendedor.':'Faltan '+money(MIN_W-progress.subtotal)+' para mayorista (10%).'));
 const bag=el('a','Ver mi carrito','ms-company-shop');bag.href='bolsa.html';block.append(bag);root.append(block);
 const rep=el('section',null,'ms1315-panel'),rows=M.replenish(records,products);rep.append(el('h3','Reposición sugerida'),el('p',rows.length?'Elegí cantidades de los modelos que ya recibiste. Se sugiere la última cantidad entregada; no se repiten observaciones ni personalizaciones.':'Todavía no hay pedidos marcados como entregados. Las sugerencias aparecerán cuando tengas compras previas.'));
 if(rows.length){
  const grid=el('div',null,'ms1315-replenish'),selected=new Map();
  for(const x of rows){let row=el('div',null,'ms1315-replenish-row'),img=el('img'),desc=el('div'),n=el('input'),label=el('label','Cantidad');
   img.src=IMAGES[x.p.imageKey]||'';img.alt=x.p.name;img.loading='lazy';let a=el('a',x.p.name);a.href='producto.html?sku='+encodeURIComponent(x.p.sku);desc.append(a,el('p',x.p.sku+' · '+x.orders+' pedido'+(x.orders===1?'':'s')+' entregado'+(x.orders===1?'':'s'),'muted'),el('small','Última cantidad: '+x.lastQty+' · Minorista '+money(x.p.retail)));
   n.type='number';n.min='0';n.max='10000';n.step='1';n.value='0';n.setAttribute('aria-label','Cantidad para reponer '+x.p.name);n.oninput=()=>{if(Number.isInteger(n.valueAsNumber)&&n.valueAsNumber>=0&&n.valueAsNumber<=10000){if(n.valueAsNumber)selected.set(x.p.sku,n.valueAsNumber);else selected.delete(x.p.sku)}else selected.delete(x.p.sku);counter.textContent=selected.size+' modelos seleccionados'};label.append(n);row.append(img,desc,label);grid.append(row)}
  const counter=el('p','0 modelos seleccionados');counter.setAttribute('role','status');
  rep.append(grid,counter,button('Agregar reposición al carrito',async()=>{if(!selected.size)throw Error('Seleccioná al menos una cantidad.');await loadProducts();repeatToBag({contenido:JSON.stringify([...selected].map(([sku,cantidad])=>({sku,cantidad})))})},'primary'));
 }root.append(rep)
}
async function renderResources(){await loadProducts();const root=$('work');root.replaceChildren(el('h2','Comunidad Mascazzini · Recursos'),el('p','Cuenta comercial aprobada. El descuento efectivo depende del mínimo de cada pedido.'),button('Volver a mi cuenta',loadProfile));const card=el('section',null,'mspro-credential');card.append(el('strong','MASCAZZINI SOUVENIRS'),el('h3',profile.comercio),el('p','Cuenta comercial aprobada'),el('p','Mayorista: 10% desde $100.000 · Comunidad Mascazzini: 25% desde $250.000'),el('small','Credencial informativa, no sustituye la verificación de cuenta.'));root.append(card);const csvCell=v=>'"'+String(v??'').replace(/^(?:[\s\uFEFF]*[=+@-]|[\t\r\n])/,"'$&").replace(/"/g,'""')+'"';const category=el('select');category.append(new Option('Todas las categorías',''));for(const c of [...new Set(products.map(p=>p.category))].sort((a,b)=>a.localeCompare(b,'es')))category.append(new Option(c,c));const catLabel=el('label','Categoría del catálogo');catLabel.append(category);root.append(catLabel);function saveCsv(priced){const rows=[priced?['SKU','Modelo','Categoría','Medida','Minorista ARS','Mayorista ARS','Comunidad ARS']:['SKU','Modelo','Categoría','Medida']];for(const p of products.filter(p=>!category.value||p.category===category.value)){const row=[p.sku,p.name,p.category,p.size];if(priced)row.push(...[p.retail,p.wholesale,p.reseller].map(v=>v==null?'A consultar':(v/100).toFixed(2).replace('.',',')));rows.push(row)}const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=priced?'mascazzini-lista-comercial.csv':'mascazzini-catalogo-sin-precios.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}root.append(button('Catálogo sin precios (CSV)',()=>saveCsv(false)),button('Lista comercial (CSV)',()=>saveCsv(true)),el('p','Archivos con los modelos activos y los precios actuales al momento de descargar. Los valores sin definir quedan a consultar.','muted'));}

function renderOrder(){let root=$('work');root.replaceChildren(el('h2','Armar pedido comercial'),button('Volver a mi cuenta',loadProfile));const q=el('input');q.type='search';q.placeholder='Buscar producto, código o categoría';q.setAttribute('aria-label','Buscar productos');let results=el('div'),summary=el('section',null,'product');root.append(q,summary,results);let min=MIN_W;
function totals(){let retail=0,wholesale=0,reseller=0,unknownR=false,unknownW=false,unknownC=false;for(const [sku,qty] of cart){let p=products.find(x=>x.sku===sku);if(!p)continue;if(!Number.isSafeInteger(p.retail))unknownR=true;else retail+=p.retail*qty;if(!Number.isSafeInteger(p.wholesale))unknownW=true;else wholesale+=p.wholesale*qty;if(!Number.isSafeInteger(p.reseller))unknownC=true;else reseller+=p.reseller*qty}return{retail,wholesale,reseller,unknownR,unknownW,unknownC}}
function refresh(){let t=totals(),tier=t.retail>=MIN_C?'Comunidad Mascazzini':t.retail>=MIN_W?'Mayorista':'Sin mínimo alcanzado';summary.replaceChildren(el('h3','Tu pedido · '+cart.size+' modelos'),el('p','Valor minorista de referencia: '+money(t.retail)+(t.unknownR?' + productos a cotizar':'')),el('p','Total mayorista: '+money(t.wholesale)+(t.unknownW?' + productos a cotizar':'')),el('p','Total Comunidad Mascazzini: '+money(t.reseller)+(t.unknownC?' + productos a cotizar':'')),el('p','Nivel orientativo: '+tier+(t.unknownR?' · pendiente de verificar':''),'muted'),el('p',t.retail>=MIN_C?'Alcanzaste el mínimo de Comunidad Mascazzini.':t.retail>=MIN_W?'Faltan '+money(MIN_C-t.retail)+' para Comunidad Mascazzini.':'Faltan '+money(MIN_W-t.retail)+' para Mayorista.','muted'));for(const [sku,qty] of cart){let p=products.find(x=>x.sku===sku);if(!p){let line=el('div',null,'row');line.append(el('span',sku+' · No disponible; quitá este modelo.'),button('Quitar',()=>{cart.delete(sku);refresh();draw()}));summary.append(line);continue}let line=el('div',null,'row');line.append(el('span',`${qty} × ${p.name} (${sku})`),button('Quitar',()=>{cart.delete(sku);refresh();draw()}));summary.append(line)}summary.append(button('Enviar solicitud',async()=>{if(!cart.size)throw Error('Agregá productos.');const before=MS1140.snapshot(cart,products);await loadProducts();let after;try{after=MS1140.snapshot(cart,products)}catch(e){renderOrder();throw e}if(before!==after){renderOrder();throw Error('Cambió el catálogo o los precios. Revisá tu selección antes de confirmar.')}let t=totals();if(t.retail<min&&!t.unknownR)throw Error('El pedido no alcanza el mínimo mayorista de $100.000.');if(!confirm('¿Enviar la solicitud? El taller confirmará precios, disponibilidad y mínimo antes de aceptar.'))return;let items=[...cart].map(([sku,cantidad])=>({sku,cantidad}));await write(orders(session.localId)+'/'+crypto.randomUUID(),{contenido:JSON.stringify(items),estado:'Recibida',fecha:new Date().toISOString()});cart.clear();await showHistory();status('Solicitud recibida. Todavía no es una compra confirmada.')},'primary'))}
function draw(){results.replaceChildren();let term=q.value.toLowerCase().trim();let found=products.filter(p=>`${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(term));results.append(el('p',`${found.length} resultados`,'muted'));for(let p of found.slice(0,80)){let row=el('div',null,'product row'),desc=el('div'),im=el('img');let src=typeof IMAGES!=='undefined'?IMAGES[p.imageKey]:null;if(src){im.src=src;im.alt=p.name;im.loading='lazy';im.className='trade-thumb';row.append(im)}desc.append(el('strong',p.name),el('p',p.sku+' · '+(p.size||''),'muted'),el('p','Minorista: '+money(p.retail)),el('p','Mayorista: '+money(p.wholesale)),el('p','Comunidad Mascazzini: '+money(p.reseller)));let n=el('input');n.type='number';n.min='0';n.max='10000';n.step='1';n.value=cart.get(p.sku)||0;n.className='trade-qty';n.setAttribute('aria-label','Cantidad de '+p.name);n.onchange=()=>{let v=Number(n.value);if(!Number.isInteger(v)||v<0||v>10000||(!cart.has(p.sku)&&v>0&&cart.size>=100)){n.value=cart.get(p.sku)||0;status('Cantidad inválida o máximo de 100 modelos.');return}if(v)cart.set(p.sku,v);else cart.delete(p.sku);refresh()};row.append(desc,n);results.append(row)}if(found.length>80)results.append(el('p','Filtrá por nombre o categoría para ver otros productos.','muted'))}q.oninput=draw;refresh();draw()}
function itemsOf(x){try{let a=JSON.parse(x.contenido);return Array.isArray(a)?a.filter(i=>typeof i.sku==='string'&&Number.isInteger(i.cantidad)&&i.cantidad>0&&i.cantidad<=10000):[]}catch{return[]}}
function renderItems(node,x){for(const i of itemsOf(x)){let p=products.find(p=>p.sku===i.sku);node.append(el('p',i.cantidad+' × '+(p?.name||i.sku)+' · '+i.sku+(typeof i.note==='string'&&i.note?' · '+i.note:''),'muted'))}}
function repeatToBag(x){const rows=itemsOf(x), by=new Map(products.map(p=>[p.sku,p]));let current=JSON.parse(localStorage.getItem('ms-quote-v07')||'[]');if(!Array.isArray(current))throw Error('El carrito guardado no es válido. Revisalo antes de repetir un pedido.');let clean=current.map(l=>({...l})),missing=0,added=0;
 for(let r of rows){if(!by.has(r.sku)){missing++;continue}let note=typeof r.note==='string'?r.note.slice(0,300):'',l=clean.find(a=>a.sku===r.sku&&(a.note||'')===note);if(l){if(!Number.isInteger(l.qty)||l.qty+r.cantidad>10000)throw Error('La cantidad supera el límite por modelo. Revisá tu carrito.');l.qty+=r.cantidad}else clean.push({sku:r.sku,qty:r.cantidad,note});added++}
 if(!added)throw Error('Los modelos ya no están disponibles.');if(clean.length>100)throw Error('El carrito supera los 100 renglones.');if(!confirm('¿Agregar '+added+' modelos al carrito actual?'+(missing?' '+missing+' no están disponibles y no se agregarán.':'')))return;localStorage.setItem('ms-quote-v07',JSON.stringify(clean));location.href='bolsa.html';
}
async function showHistory(){
 await loadProducts();const records=await list(orders(session.localId)),root=$('work');root.replaceChildren(el('h2','Mis pedidos y seguimiento'),el('p','Consultá el estado registrado por el taller. La confirmación de una solicitud no implica un pago automático.'),button('Volver a mi cuenta',loadProfile),button('Actualizar estados',showHistory));
 if(!records.length)root.append(el('p','Todavía no hay solicitudes.'));
 const descriptions={'Recibida':'Tu solicitud llegó al taller.','En revisión':'Estamos revisando productos, disponibilidad y entrega.','Confirmada':'El taller confirmó tu pedido. Consultanos por los detalles de fabricación.','Rechazada':'La solicitud no está activa. Consultá al taller si necesitás ayuda.','Entregada':'El taller marcó tu pedido como entregado.'};
 for(const x of records.sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')))){let c=el('div',null,'product');c.append(el('strong',x.estado+' · '+String(x.fecha||'').slice(0,10)),el('p',descriptions[x.estado]||'Consultá al taller.'),el('p','Referencia: '+x.id,'muted'));renderItems(c,x);c.append(button('Repetir en mi carrito',async()=>{await loadProducts();repeatToBag(x)},'primary'));root.append(c)}
}
async function showAdmin(){let accounts=await list('comercios');ready();const root=$('work');root.replaceChildren(el('h2','Cuentas comerciales'),el('p',accounts.length+' solicitudes registradas'),button('Actualizar',showAdmin));for(const a of accounts){let c=el('div',null,'product');c.append(el('h3',a.comercio),el('p',`${a.contacto} · ${a.localidad}${a.provincia?", "+a.provincia:""} · ${a.telefono} · ${a.email} · ${a.rubro||"Rubro no informado"}${a.red?" · "+a.red:""}`),el('p',`Solicita: ${a.tipo} · Estado: ${a.estado} · Nivel: ${a.nivel}`,'muted'));for(const [text,estado,nivel] of [['Aprobar cuenta comercial','Aprobado','Comercial'],['Bloquear / rechazar','Rechazado','Sin aprobar']])c.append(button(text,async()=>{if(!confirm(text+' a '+a.comercio+'?'))return;await write(path(a.id),{estado,nivel},a.time);await showAdmin();status('Cuenta actualizada.')}));c.append(button('Ver solicitudes',async()=>{let reqs=await list(orders(a.id));await loadProducts();root.replaceChildren(el('h2','Solicitudes de '+a.comercio),button('Volver a cuentas',showAdmin));for(const x of reqs){let card=el('div',null,'product');card.append(el('strong',x.estado+' · '+x.fecha.slice(0,10)),el('p','Referencia: '+x.id,'muted'));renderItems(card,x);for(let estado of ['En revisión','Confirmada','Rechazada','Entregada'])card.append(button(estado,async()=>{await write(orders(a.id)+'/'+x.id,{estado},x.time);await showAdmin();status('Estado actualizado.')}));root.append(card)}if(!reqs.length)root.append(el('p','Sin solicitudes.'))}));root.append(c)}}
$('loginform').onsubmit=e=>{e.preventDefault();run(async()=>{let email=$('email').value.trim(),pass=$('pass').value;try{session=await auth('signInWithPassword',email,pass);if(admin){if(session.localId!==cfg.adminUid){clear();throw Error('Cuenta no autorizada.')}await showAdmin()}else{if(session.localId===cfg.adminUid){clear();throw Error('Usá el acceso de administración.')}saveSession();await loadProfile()}status('')}finally{$('pass').value=''}})};
if(!admin){$('signup').onclick=()=>{session=null;sessionStorage.removeItem(SESSION);showRegistration(true)};$('reset').onclick=()=>run(async()=>{let email=$('email').value.trim();if(!email||!$('email').checkValidity())throw Error('Ingresá tu correo electrónico.');await request(authURL+'sendOobCode?'+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'PASSWORD_RESET',email})});status('Si la cuenta existe, revisá tu correo para recuperar la contraseña.')})}
$('logout').onclick=clear;
if(!admin){
 let resumed=false;
 try{let old=JSON.parse(sessionStorage.getItem(SESSION)||'null');if(old&&old.expires>Date.now()){session=old;resumed=true;run(loadProfile)}else sessionStorage.removeItem(SESSION)}catch{sessionStorage.removeItem(SESSION)}
 if(!resumed&&new URLSearchParams(location.search).get('registro')==='1')showRegistration(true);
}
})();
