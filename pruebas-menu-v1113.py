from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(2000)
 page.set_content('<header><button id="logout">Cerrar sesión</button></header><main><form id="loginform"></form><p id="loginstatus"></p><nav id="tabs"></nav><section id="work"></section><p id="status"></p></main>')
 page.evaluate("Object.defineProperty(window, 'localStorage', {value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
 for f in ['catalogo-fotos-v1002.js','precios-publicos.js','medidas-v1025.js','comunion-v1028.js','motor-v1105.js','motor-v1106.js','motor-v1107.js','motor-v1108.js','motor-v1109.js','motor-v1110.js','motor-v1113.js','gestion-v1113-modulos.js','gestion-v1113.js']:page.add_script_tag(content=(base/f).read_text())
 for f in ['gestion.css','pro-v1110.css','pro-v1111.css','pro-v1113.css']:page.add_style_tag(content=(base/f).read_text())
 assert page.locator('#tabs button').count()==30
 page.get_by_role('button',name='Prioridades diarias',exact=True).click()
 assert page.get_by_text('No se detectaron alertas',exact=False).is_visible() or page.get_by_text('Registros locales no legibles',exact=False).is_visible()
 page.get_by_role('button',name='Respaldo central',exact=True).click()
 assert page.get_by_role('button',name='Descargar respaldo local').is_visible()
 assert page.get_by_role('button',name='Restaurar módulos seleccionados').is_disabled()
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 b.close()
print('5 comprobaciones aisladas aprobadas')
