from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(2000)
 page.set_content('<header><button id="logout">Cerrar sesión</button></header><main><form id="loginform"></form><p id="loginstatus"></p><nav id="tabs"></nav><section id="work"></section><p id="status"></p></main>')
 for f in ['catalogo-fotos-v1002.js','precios-publicos.js','medidas-v1025.js','comunion-v1028.js','motor-v1106.js','gestion-v1111.js']:page.add_script_tag(content=(base/f).read_text())
 for f in ['gestion.css','pro-v1110.css','pro-v1111.css']:page.add_style_tag(content=(base/f).read_text())
 assert page.locator('.ms1111-group').count()==5
 assert page.locator('#tabs button').count()==28
 search=page.get_by_role('searchbox');search.evaluate("e=>{e.value='produccion';e.dispatchEvent(new Event('input',{bubbles:true}))}");assert page.get_by_role('button',name='Producción',exact=True).is_visible()
 assert page.locator('.ms1111-group:visible').count()==1
 search.evaluate("e=>{e.value='gestion';e.dispatchEvent(new Event('input',{bubbles:true}))}");assert page.get_by_role('button',name='Asesor de gestión').is_visible()
 search.evaluate("e=>{e.value='';e.dispatchEvent(new Event('input',{bubbles:true}))}");assert page.locator('.ms1111-group:visible').count()==5
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 b.close()
print('7 comprobaciones aisladas del menú administrativo actualizado aprobadas.')
