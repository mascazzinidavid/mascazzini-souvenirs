from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(2500)
 page.set_content('<main></main>',timeout=5000)
 page.evaluate("Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]||null},setItem(k,v){this.data[k]=String(v)}}}); if(!crypto.randomUUID)Object.defineProperty(crypto,'randomUUID',{value:()=> 'demo-quote-01'})")
 for f in ['motor-v1105.js','motor-v1106.js','motor-v1107.js','motor-v1108.js','motor-v1109.js','gestion-v1109-modulos.js']:page.add_script_tag(content=(base/f).read_text())
 page.add_style_tag(content=(base/'gestion.css').read_text());page.add_style_tag(content=(base/'premium-v1109.css').read_text())
 page.evaluate('MSAdmin1109.quotes(document.querySelector("main"),[{sku:"X",name:"Modelo A",retail:450}])')
 page.get_by_label('Producto con precio').select_option('X');page.get_by_label('Cantidad',exact=True).fill('50');page.get_by_role('button',name='Agregar al presupuesto').click()
 assert '22.500' in page.locator('.ms119-msg').last.inner_text()
 page.get_by_role('button',name='Guardar presupuesto').click();assert page.get_by_text('Presupuesto guardado en este navegador.').count()==1
 assert page.evaluate('JSON.parse(localStorage.getItem("ms1109-local")).quotes[0].total')==22500
 page.evaluate('document.querySelector("main").replaceChildren();MSAdmin1109.workshop(document.querySelector("main"),{"Producción":{data:[{id:"demo",pedido:"Lote A",cantidad:50,estado:"En fabricación"}]}})')
 assert page.get_by_text('Control pendiente: 5 verificaciones.').count()==1
 for i in range(5):page.get_by_role('checkbox').nth(i).check()
 assert page.get_by_text('Control completo (registro local).').count()==1
 assert page.evaluate('JSON.parse(localStorage.getItem("ms1109-local")).qc.demo.length')==5
 page.evaluate('document.querySelector("main").replaceChildren();MSAdmin1109.executive(document.querySelector("main"),{Pedidos:{data:[]}})')
 assert page.locator('meter').count()==12
 assert 'Total neto anual' in page.locator('.ms119-msg').inner_text()
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 b.close()
print('9 comprobaciones aisladas de interfaz aprobadas en Chromium (datos ficticios).')
