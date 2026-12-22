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
 const common=['letras-pie.webp','candy-letras.webp','nombre.webp','cinco.webp'].includes(path.split('/').pop());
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
assert.equal(count,91);
console.log({activos:d.length,rutas:new Set(d.map(p=>images[p.imageKey])).size,referencias:count,sinPrecio:d.filter(p=>!p.retail).length});
