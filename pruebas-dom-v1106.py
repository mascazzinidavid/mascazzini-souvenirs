"""Prueba aislada de DOM con almacenamiento y catálogo simulados."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844})
 page.set_content('<body data-route="bag"><main></main></body>')
 page.add_script_tag(content='let bag=[];const bySku=new Map([["A",{name:"Modelo A"}]]);let stored=null;const persist=(k,v)=>{stored=v;return true};const bagUI=()=>{};const openBag=()=>{};window.fetch=async()=>({ok:true,json:async()=>[{title:"Campaña de prueba",text:"Solo prueba",start:"2020-01-01",end:"2099-12-31",link:"comuniones.html"}]});')
 for f in ['motor-v1106.js','comercial-v1106.js']:page.add_script_tag(content=(base/f).read_text())
 page.evaluate("document.dispatchEvent(new Event('ms-store-ready'))")
 assert page.locator('#ms116-campaigns').inner_text().find('Campaña de prueba')>=0
 file={'name':'bolsa.json','mimeType':'application/json','buffer':json.dumps({'format':'mascazzini-bolsa-1','lines':[{'sku':'A','qty':3,'note':'Prueba'}]}).encode()}
 page.locator('#ms116-backup input[type=file]').set_input_files(file)
 page.get_by_text('Cancelar',exact=True).click();assert page.evaluate('bag.length')==0
 page.locator('#ms116-backup input[type=file]').set_input_files(file)
 page.get_by_text('Confirmar y reemplazar mi bolsa',exact=True).click();assert page.evaluate('bag[0].qty')==3;assert page.evaluate('stored[0].qty')==3
 assert 'Bolsa recuperada' in page.locator('#ms116-backup').inner_text()
 b.close()
print('5 comprobaciones DOM aisladas aprobadas; catálogo, almacenamiento y red simulados.')
