from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import mimetypes
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=4000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(2500)
 errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  u=urlparse(r.request.url)
  if u.hostname!='mascazzini.test':
   if u.hostname=='firestore.googleapis.com':r.fulfill(status=404,content_type='application/json',body='{}',headers={'Access-Control-Allow-Origin':'*'})
   else:r.abort()
   return
  f=(base/u.path.lstrip('/')).resolve()
  if f.is_file() and f.is_relative_to(base):r.fulfill(status=200,content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream',body=f.read_bytes())
  else:r.fulfill(status=404,body='Not found')
 page.route('**/*',route)
 page.goto('https://mascazzini.test/compra-pro.html',wait_until='domcontentloaded',timeout=6000)
 page.locator('#mspro-buy .mspro-card').first.wait_for(timeout=7000)
 assert page.locator('#mspro-buy .mspro-card').count()==24
 first=page.locator('#mspro-buy .mspro-card strong').first.inner_text()
 page.locator('#mspro-buy input[type=number]').first.fill('2')
 page.get_by_role('button',name='Siguiente',exact=True).click()
 assert page.locator('#mspro-buy .mspro-card strong').first.inner_text()!=first
 assert '1 modelos · 2 unidades' in page.locator('.mspro-summary').inner_text()
 page.get_by_role('button',name='Anterior',exact=True).click()
 assert page.locator('#mspro-buy input[type=number]').first.input_value()=='2'
 page.get_by_role('button',name='Agregar selección a mi lista').click()
 assert page.evaluate("JSON.parse(localStorage.getItem('ms-quote-v07'))[0].qty") == 2
 page.goto('https://mascazzini.test/bolsa.html',wait_until='domcontentloaded',timeout=6000)
 page.locator('.cartline').first.wait_for(timeout=7000)
 assert page.locator('.cartline input').first.input_value()=='2'
 assert not errors,errors
 b.close()
print('Flujo compra rápida → bolsa con catálogo real y red simulada: 7 comprobaciones aprobadas.')
