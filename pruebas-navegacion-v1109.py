from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,unquote
import mimetypes
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
 page=b.new_page(viewport={'width':390,'height':844},service_workers='block');page.set_default_timeout(3000)
 def serve(route):
  u=urlsplit(route.request.url)
  if u.hostname!='mascazzini.test':return route.abort()
  f=(base/unquote(u.path.lstrip('/') or 'index.html')).resolve()
  if not f.is_relative_to(base) or not f.is_file():return route.fulfill(status=404,body='Not found')
  return route.fulfill(status=200,body=f.read_bytes(),content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
 page.route('**/*',serve);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for f in ['index.html','catalogo.html','comuniones.html','asistente.html','gestion.html']:
  page.goto('https://mascazzini.test/'+f,wait_until='domcontentloaded',timeout=7000)
  if f!='gestion.html':page.locator('nav.ms119-nav').first.wait_for(state='visible')
  else:page.locator('#login').wait_for(state='visible')
  print(f, 'ancho',page.evaluate('document.documentElement.scrollWidth'), 'errores',errors,flush=True)
  if f=='index.html':page.screenshot(path='/tmp/ms1109-home.png',timeout=5000)
 b.close()
