from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import mimetypes
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=5000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(3500)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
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
 page.goto('https://mascazzini.test/catalogo.html?precio=500&orden=price-high',wait_until='domcontentloaded',timeout=7000)
 page.locator('#ms1120-price').wait_for(state='attached',timeout=8500)
 assert page.locator('#ms1120-price').input_value()=='500'
 assert page.locator('#sort').input_value()=='price-high'
 assert page.locator('#products .product').count()>0
 assert page.evaluate('currentProducts().every(p=>p.retail<=50000&&p.retail!=null)')
 page.locator('#ms1120-price').select_option('quote')
 assert page.evaluate('currentProducts().every(p=>p.retail==null)')
 assert page.locator('#products .product').count()>0
 page.locator('#ms1120-price').select_option('500')
 page.get_by_role('button',name='Compartir esta búsqueda').click()
 assert 'precio=500' in page.get_by_role('textbox',name='Enlace a la búsqueda').input_value()
 page.locator('#products [data-view]').first.click()
 page.locator('.ms1120-related').wait_for(state='attached',timeout=8000)
 assert page.locator('.ms1120-related').count()==1
 assert not errors,errors
 b.close()
 print('9 comprobaciones de navegación con catálogo real y red simulada aprobadas')
