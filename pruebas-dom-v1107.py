from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844}); page.set_content('<main id="work"></main>')
 for f in ['motor-v1105.js','motor-v1106.js','motor-v1107.js','qr-v1107.js','gestion-v1107-modulos.js']:page.add_script_tag(content=(base/f).read_text())
 page.add_style_tag(content=(base/'pro-v1107.css').read_text())
 page.evaluate('''()=>{window.saved=null;window.docs={Pedidos:{data:[{id:'P',clienteId:'C',cliente:'Ana',detalle:'Souvenir',estado:'Entregado',total:100,cobros:[{tipo:'Cobro',importe:100,fecha:'2026-01-01'}]}]},Clientes:{data:[{id:'C',nombre:'Ana'}]},Inventario:{data:[{id:'I',material:'Sobrante MDF',cantidad:2,sobrante:{w:100,h:200,t:3}}]}};window.save=(k,v)=>{window.saved={k,v}};window.st=s=>{window.err=s};MSAdmin1107.commercial(document.querySelector('main'),docs,save,st)}''')
 assert page.get_by_text('Primera compra',exact=False).count()==1
 page.get_by_label('Pedido',exact=True).select_option('P');page.get_by_label('Estado',exact=True).select_option('Resuelto');page.get_by_label('Nota privada').fill('Listo');page.get_by_text('Guardar seguimiento',exact=True).click();assert page.evaluate('saved.v[0].posventa.nota')=='Listo'
 page.evaluate("document.querySelector('main').replaceChildren();MSAdmin1107.workshop(document.querySelector('main'),docs,save,st)")
 page.get_by_label('Pieza requerida: ancho con margen').fill('200');page.get_by_label('Alto con margen').fill('100');assert page.get_by_text('Sobrante MDF',exact=True).count()==1
 page.get_by_label('Alto con margen').fill('101');assert page.get_by_text('No hay sobrantes compatibles registrados.').count()==1
 assert '10.400' in page.get_by_text('Precio de lista sugerido:',exact=False).inner_text()
 page.evaluate("document.querySelector('main').replaceChildren();MSAdmin1107.resources(document.querySelector('main'),[{sku:Object.keys(MSQR1107)[0],name:'Modelo A',active:true}])")
 page.get_by_label('Producto',exact=True).select_option(index=1);assert page.locator('.ms117-label img').count()==1;assert page.get_by_role('button',name='Imprimir / guardar PDF').is_enabled()
 assert page.get_by_text('Día del Maestro y primavera').count()==1
 b.close()
print('8 verificaciones aisladas de interfaz aprobadas con registros simulados.')
