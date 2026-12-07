from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
 page=b.new_page(viewport={'width':390,'height':844}); page.set_default_timeout(3000)
 page.set_content('<main></main>',timeout=6000)
 page.evaluate("Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]||null},setItem(k,v){this.data[k]=String(v)}}})")
 for f in ['motor-v1105.js','motor-v1106.js','motor-v1107.js','motor-v1108.js','gestion-v1108-modulos.js']:page.add_script_tag(content=(base/f).read_text())
 page.add_style_tag(content=(base/'pro-v1108.css').read_text())
 page.evaluate('MSAdmin1108.workshop(document.querySelector("main"))')
 assert 'Total estimado' in page.locator('.ms118-result').first.inner_text()
 page.get_by_label('Unidades',exact=True).fill('0'); assert 'Revisá' in page.locator('.ms118-result').first.inner_text()
 page.get_by_label('Horas del nuevo trabajo').fill('4'); assert 'No alcanza' in page.locator('.ms118-result').last.inner_text()
 page.evaluate('document.querySelector("main").replaceChildren(); MSAdmin1108.records(document.querySelector("main"))')
 page.get_by_label('Tarea de mantenimiento').fill('Revisión'); page.get_by_text('Registrar mantenimiento',exact=True).click(); assert page.get_by_text('Revisión',exact=True).count()==1
 page.get_by_label('Proveedor (nombre comercial)').fill('Proveedor A'); page.get_by_text('Registrar cotización',exact=True).click(); assert page.get_by_text('Proveedor A',exact=True).count()==1
 assert page.evaluate('JSON.parse(localStorage.getItem("ms1108-taller-local")).suppliers.length')==1
 page.evaluate('document.querySelector("main").replaceChildren(); MSAdmin1108.commercial(document.querySelector("main"),{Pedidos:{data:[]}},[{sku:"X",name:"Modelo A",size:"10 cm",material:"MDF",thickness:"3 mm"}])')
 page.get_by_label('Producto',exact=True).select_option('X'); assert page.get_by_text('Medidas: 10 cm',exact=True).count()==1; assert page.get_by_role('button',name='Imprimir / guardar PDF').is_enabled()
 b.close()
print('8 comprobaciones de interfaz aislada aprobadas con datos ficticios y almacenamiento simulado.')
