from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(2500)
 page.set_content('<main></main>',timeout=5000)
 page.evaluate("Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]||null},setItem(k,v){this.data[k]=String(v)}}}); let seq=0; if(!crypto.randomUUID)Object.defineProperty(crypto,'randomUUID',{value:()=> 'demo-'+(++seq)})")
 for f in ['motor-v1105.js','motor-v1106.js','motor-v1107.js','motor-v1108.js','motor-v1109.js','motor-v1110.js','gestion-v1110-modulos.js','gestion-v1110-presupuestos.js']:page.add_script_tag(content=(base/f).read_text())
 for f in ['gestion.css','premium-v1109.css','pro-v1110.css']:page.add_style_tag(content=(base/f).read_text())
 page.evaluate('MSAdmin1110Quotes.quotes(document.querySelector("main"),[{sku:"X",name:"Modelo A",retail:45000}])')
 page.get_by_label('Producto con precio').select_option('X');page.get_by_label('Cantidad',exact=True).fill('50');page.get_by_role('button',name='Agregar al presupuesto').click()
 assert '22.500' in page.locator('.ms119-msg').last.inner_text()
 page.get_by_label('Nivel comercial (sujeto a aprobación)').select_option('wholesale');page.get_by_role('button',name='Guardar presupuesto').click();assert page.get_by_text('El subtotal de lista no alcanza el mínimo comercial.').count()==1
 page.get_by_label('Nivel comercial (sujeto a aprobación)').select_option('retail');page.get_by_role('button',name='Guardar presupuesto').click();assert page.evaluate('JSON.parse(localStorage.getItem("ms1109-local")).quotes[0].total')==22500
 page.evaluate('document.querySelector("main").replaceChildren();MSAdmin1110.operations(document.querySelector("main"),{Pedidos:{data:[]}})')
 page.get_by_label('Nueva sucursal o centro de costo').fill('Norte');page.get_by_role('button',name='Agregar sucursal').click();assert page.get_by_text('Sucursal agregada.').count()==1
 page.get_by_label('Sucursal del gasto').select_option(label='Norte');page.get_by_label('Importe ARS').fill('15000');page.get_by_label('Concepto').fill('Alquiler de prueba');page.get_by_role('button',name='Guardar gasto').click();assert page.get_by_text('Gasto guardado localmente.').count()==1
 assert page.evaluate('JSON.parse(localStorage.getItem("ms1110-operations")).expenses[0].amount')==15000
 assert page.get_by_text('Gastos registrados:').count()==1
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 page.evaluate('document.querySelector("main").replaceChildren();MSAdmin1110.notifications(document.querySelector("main"),{Inventario:{data:[{cantidad:1,minimo:2}]}},()=>{})')
 assert page.get_by_text('1 · Insumos bajo mínimo').count()==1
 b.close()
print('9 comprobaciones DOM aisladas aprobadas (datos ficticios).')
