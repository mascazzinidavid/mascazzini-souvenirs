from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=5000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(2500)
 page.set_content('<main><section id="mspro-buy"></section><section id="mspro-combos"></section></main>')
 for f in ['catalogo-fotos-v1002.js','precios-publicos.js','medidas-v1025.js','comunion-v1028.js','motor-v1101.js','mascazzinito-pro-v1029.js']:
  page.add_script_tag(content=(base/f).read_text())
 page.add_script_tag(content="const products=DATA.products.filter(p=>p.active!==false),bySku=new Map(products.map(p=>[p.sku,p])),norm=s=>String(s).toLowerCase(),pic=p=>'',productPath=s=>'producto.html?sku='+s;let saved=[];function addBagBatch(lines){saved=lines;return true}")
 page.add_style_tag(content=(base/'pro-v1101.css').read_text()+(base/'pro-v1112.css').read_text())
 page.add_script_tag(content=(base/'compra-v1101.js').read_text().replace("location.pathname.split('/').pop()","'compra-pro.html'"))
 assert page.locator('#mspro-buy .mspro-card').count()==24
 first=page.locator('#mspro-buy .mspro-card strong').first.inner_text()
 page.locator('#mspro-buy input[type=number]').first.evaluate("e=>{e.value='2';e.dispatchEvent(new Event('input'))}")
 page.get_by_role('button',name='Siguiente',exact=True).evaluate('e=>e.click()')
 assert page.locator('#mspro-buy .mspro-card strong').first.inner_text()!=first
 assert '1 modelos · 2 unidades' in page.locator('.mspro-summary').inner_text()
 page.get_by_role('button',name='Anterior',exact=True).evaluate('e=>e.click()')
 assert page.locator('#mspro-buy input[type=number]').first.input_value()=='2'
 page.get_by_role('button',name='Agregar selección a mi lista').evaluate('e=>e.click()')
 assert page.evaluate('saved[0].qty')==2
 assert page.locator('#mspro-buy input[type=number]').first.input_value()=='0'
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 b.close()
print('7 comprobaciones aisladas de compra rápida aprobadas (DOM, catálogo real, bolsa simulada).')
