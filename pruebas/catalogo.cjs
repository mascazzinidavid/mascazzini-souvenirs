const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const context=vm.createContext({window:{},console,favs:new Set(),esc:String,img:()=>''});
for(const name of ['catalogo-fotos-v1002','precios-publicos','medidas-v1025','comunion-v1028'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),context);
const src=fs.readFileSync('tienda-v1027.js','utf8');
const start=src.indexOf('function referenciaCaracter(');
assert(start>=0);
vm.runInContext(src.slice(start,src.indexOf('\n',src.indexOf('function card(p)',start))),context);
const d=vm.runInContext('DATA.products.filter(p=>p.active!==false)',context);
const images=vm.runInContext('IMAGES',context);
assert.equal(new Set(d.map(p=>p.sku)).size,d.length);
let count=0;
for(const p of d){
 const path=images[p.imageKey];assert(path,p.sku);
 const common=/^MS-C50-(?:[238]-1-(?:[A-Z]|ENYE)|[2348]-1-[0-9])$/.test(p.sku);
 if(common)assert.equal(path,(p.previousIllustration?'imagenes/mesa-1302/':'imagenes/mesa-1300/')+p.sku+'.svg');
 const label=context.referenciaCaracter(p);
 assert.equal(Boolean(label),common,p.sku);
 const html=context.card(p);
 assert(html.includes('data-add="'+p.sku+'"'));
 if(common){
  const ch=p.sku.split('-').pop().replace('ENYE','Ñ');
  assert(html.includes(' '+ch+'</strong>'),p.sku);
  assert(p.name.includes(' '+ch+' ·'),p.sku);
  count++;
 }
 if(process.argv.includes('--archivos'))assert(fs.statSync(path).size>0,path);
}
assert.equal(count,121);
console.log({activos:d.length,rutas:new Set(d.map(p=>images[p.imageKey])).size,referencias:count,sinPrecio:d.filter(p=>!p.retail).length});
const {quote}=require(process.cwd()+'/lanzamiento-v1155-core.js');
vm.runInContext(fs.readFileSync('descuentos-v1027.js','utf8'),context);
for(const n of [9999999,10000000,24999999,25000000]){
 const sku='TEST',p={sku,name:'Prueba',retail:n,...context.window.MS_DISCOUNTS.prices(n)};
 const calc=approved=>quote([{sku,qty:1}],[p],approved);
 assert.equal(calc(false).total,n);
 assert.equal(calc(true).total,Math.round(n*(n>=25000000?.75:n>=10000000?.9:1)));
}
const pending=d.filter(p=>p.retail==null);
for(const p of pending)assert.equal(quote([{sku:p.sku,qty:1}],d,true).missing,1);
console.log('Descuentos y consultas correctos');
const core=require(process.cwd()+'/lanzamiento-v1155-core.js');
const order=core.make({id:'MS-'+'0'.repeat(24),created:'2026-12-22T13:00:00Z',today:'2026-12-22',customer:{name:'Prueba',delivery:core.DELIVERY[0],payment:core.PAYMENT[0]},rows:['MS-C50-2-1-ENYE','MS-C50-4-1-0','MS-ART-L32'].map(sku=>({sku,qty:1})),products:d,approved:false});
const msg=core.message(order);
for(const token of ['MS-C50-2-1-ENYE','MS-C50-4-1-0','MS-ART-L32','A consultar','Subtotal conocido'])assert(msg.includes(token),token);
assert.equal(order.estimate.missing,1);
assert.equal(order.estimate.knownCents,order.lines[0].unit+order.lines[1].unit);
for(const file of ['tienda-v1027.js','premium-v900.js']){
 const s=fs.readFileSync(file,'utf8');
 assert(!s.includes("'compartir/'"));assert(s.includes('producto.html?sku='));
}
console.log('Solicitud mixta y rutas de producto correctas');
const alternatives=d.filter(p=>p.samplePhoto||p.frontPreview);
assert.equal(alternatives.length,35);
assert.equal(alternatives.filter(p=>p.samplePhoto).length,14);
const fronts=new Set();
for(const p of alternatives){
 const vector=p.frontPreview||images[p.imageKey],photo=p.samplePhoto||images[p.imageKey];
 assert(vector.startsWith('imagenes/lineas-1301/'));
 assert(!photo.endsWith('.svg'));
 assert.notEqual(p.sku,'MS-EGR-LLA-10');
 fronts.add(vector);
 if(process.argv.includes('--archivos')){
  assert(fs.statSync(photo).size>0);
  assert(fs.readFileSync(vector,'utf8').includes('<svg'));
 }
}
assert.equal(fronts.size,25);
console.log('35 fichas con 25 ilustraciones y fotos de muestra');
const nums=d.filter(p=>p.previousIllustration);
assert.equal(nums.length,30);
for(const model of [2,3,8])for(let value=0;value<10;value++){
 const sku='MS-C50-'+model+'-1-'+value;
 const p=nums.find(x=>x.sku===sku);
 assert(p&&p.vectorPreview&&!p.generatedReference,sku);
 assert.equal(p.previousIllustration,'imagenes/taller/num'+model+'-'+value+'.webp');
 if(process.argv.includes('--archivos')){
  assert(fs.statSync(p.previousIllustration).size>0);
  assert(fs.readFileSync(images[p.imageKey],'utf8').includes('<title>'+value+' · Modelo '+model+' · 12 cm</title>'));
 }
}
console.log('Tres series completas de números, con referencias anteriores');
Object.assign(context,{products:d,productPath:k=>'producto.html?sku='+k,pic:p=>images[p.imageKey],money:String});
vm.runInContext(src.slice(src.indexOf('function presentacion05('),src.indexOf('function datosTelefono05(')),context);
const paired=d.filter(p=>['Souvenirs','Centros de mesa'].includes(p.category));
assert.equal(paired.length,178);
assert.equal(new Set(paired.map(p=>p.imageKey)).size,89);
for(const p of paired){
 const pair=context.presentacion05(p);
 assert.equal(pair.length,2);
 assert.equal(pair[0].category,'Souvenirs');
 assert.equal(pair[1].category,'Centros de mesa');
 assert(pair[0].heightCm<pair[1].heightCm);
 const html=context.selector05(p,pair);
 for(const v of pair){
  assert(v.widthCm>0&&v.heightCm>0&&v.retail>0,v.sku);
  assert(html.includes('producto.html?sku='+v.sku+'"'+(p===v?' aria-current="page"':'')),v.sku);
  assert(html.includes(context.medida05(v))&&html.includes('<b>'+v.retail+'</b>'),v.sku);
 }
}
assert.equal(d.filter(p=>p.category==='Porta celulares').length,18);
console.log('89 pares de presentaciones y 18 portacelulares');
const bdays=d.filter(p=>p.birthdayReference);
assert.equal(bdays.length,82);
assert.equal(new Set(bdays.map(p=>images[p.imageKey])).size,41);
for(const p of bdays){
 const path=images[p.imageKey];
 assert.equal(path,'imagenes/cumple-1304/'+p.sku.slice(0,-2)+'.svg');
 assert(p.birthdayReference.endsWith('.webp')&&p.birthdayReference!==path);
 assert(context.presentacion05(p).every(v=>v.birthdayReference===p.birthdayReference));
 if(process.argv.includes('--archivos')){
  assert(fs.statSync(p.birthdayReference).size>0);
  assert(fs.readFileSync(path,'utf8').includes('<title>'+p.name+'</title>'),p.sku);
 }
}
console.log('41 diseños de cumpleaños, 82 fichas y sus referencias');
