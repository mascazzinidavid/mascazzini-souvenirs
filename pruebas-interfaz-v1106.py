"""Navegación simulada con archivos locales; no contacta Firebase ni la tienda pública."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,json
from urllib.parse import urlsplit,unquote
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  u=urlsplit(r.request.url)
  if u.hostname!='mascazzini.test':
   return r.fulfill(status=404,body='{}',content_type='application/json',headers={'access-control-allow-origin':'*'})
  file=(base/unquote(u.path.lstrip('/') or 'index.html')).resolve()
  if base not in file.parents or not file.is_file():return r.fulfill(status=404,body='missing')
  if file.name=='campanas.json':return r.fulfill(status=200,content_type='application/json',body=json.dumps([{'title':'Campaña de prueba','text':'Solo prueba','start':'2020-01-01','end':'2099-12-31','link':'comuniones.html'}]))
  return r.fulfill(status=200,body=file.read_bytes(),content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream')
 page.route('**/*',route)
 page.goto('https://mascazzini.test/bolsa.html',wait_until='domcontentloaded')
 page.locator('#ms116-backup').wait_for(timeout=30000)
 page.locator('#ms116-campaigns').wait_for(timeout=10000)
 assert 'Campaña de prueba' in page.locator('#ms116-campaigns').inner_text()
 sku=page.evaluate('products[0].sku')
 page.locator('#ms116-backup input[type=file]').set_input_files({'name':'bolsa.json','mimeType':'application/json','buffer':json.dumps({'format':'mascazzini-bolsa-1','lines':[{'sku':sku,'qty':3,'note':'Prueba'}]}).encode()})
 page.get_by_text('Confirmar y reemplazar mi bolsa',exact=True).click()
 assert page.evaluate('bag[0].qty')==3
 assert page.evaluate('JSON.parse(localStorage.getItem("ms-quote-v07"))[0].qty')==3
 assert 'Bolsa recuperada' in page.locator('#ms116-backup').inner_text()
 page.reload(wait_until='domcontentloaded');page.locator('#ms116-backup').wait_for(timeout=30000)
 assert page.evaluate('bag[0].qty')==3
 assert not errors,errors
 b.close()
print('5 comprobaciones de navegación simulada: campaña, importación, guardado, recarga, errores JS.')
