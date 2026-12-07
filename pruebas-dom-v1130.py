from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=5000)
 page=b.new_page();page.set_default_timeout(2500)
 page.set_content('<main id="root"></main><p id="status"></p>')
 for f in ['motor-v1105.js','motor-v1106.js','motor-v1107.js','motor-v1108.js','motor-v1109.js','motor-v1110.js','motor-v1113.js','motor-v1130.js','gestion-v1130-flujo.js']:
  page.add_script_tag(content=(base/f).read_text())
 page.evaluate('''()=>{const t=MS1106.today();const products=[{sku:'X',name:'Souvenir',retail:45000}];const quote={...MS1110.quote([{...products[0],qty:50}],t,t),id:'q1'};Object.defineProperty(window,'localStorage',{value:{getItem:()=>JSON.stringify({quotes:[quote],qc:{}})}});window.d={Pedidos:{data:[]},Producción:{data:[]}};window.draw=()=>{const root=document.querySelector('#root');root.replaceChildren();MSAdmin1130.render(root,d,products,(k,v)=>{d[k].data=v;draw()},m=>document.querySelector('#status').textContent=m)};window.confirm=()=>true;if(!crypto.randomUUID){let i=0;Object.defineProperty(crypto,"randomUUID",{value:()=>"test-"+(++i)})}draw();}''')
 page.get_by_label('Presupuesto vigente sin pedido').select_option('q1');page.get_by_label('Cliente o comercio').fill('Cliente prueba');page.get_by_label('Fecha de entrega confirmada').fill(page.evaluate('MS1106.today()'));page.get_by_role('button',name='Crear pedido confirmado').click()
 assert page.evaluate('d.Pedidos.data.length')==1
 assert page.evaluate('d.Pedidos.data[0].total')==22500
 assert page.locator('select option').count()==1
 page.get_by_role('button',name='Generar órdenes por SKU').click()
 assert page.evaluate('d.Producción.data.length')==1
 assert page.evaluate('d.Producción.data[0].cantidad')==50
 assert page.get_by_role('button',name='Generar órdenes por SKU').count()==0
 b.close()
print('6 comprobaciones aisladas de flujo aprobadas (sin Firebase)')
