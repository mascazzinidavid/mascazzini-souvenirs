from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
s=(base/'tienda-v1027.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=5000)
 page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(2500)
 page.set_content('''<main id="inicio"><section id="catalogo"><div class="filterbox"><div class="filters"><input id="search"><select id="category"><option value="">Todos</option></select><select id="collection"><option value="">Todos</option></select><select id="material"><option value="">Todos</option></select><select id="sort"><option value="">Todos</option><option value="price-high">Mayor precio</option></select></div></div><span id="resultcount"></span><span id="filterstatus"></span><div id="categories"></div><div id="products"></div></section></main>''')
 for f in ['catalogo-fotos-v1002.js','precios-publicos.js','medidas-v1025.js','comunion-v1028.js']:page.add_script_tag(content=(base/f).read_text())
 page.add_script_tag(content="const $=id=>document.getElementById(id),isCatalog=true,isProduct=false,products=DATA.products.filter(p=>p.active!==false),bySku=new Map(products.map(p=>[p.sku,p])),norm=x=>String(x??'').toLowerCase(),esc=x=>String(x),favs=new Set();let onlyFav=false;function favUI(){};function card(p){return '<article class=product><button class=photo>'+p.sku+'</button></article>'};function matchNatural(){return true};")
 page.add_script_tag(content=s[s.index('function matchPrice1120'):s.index('function reset')]+s[s.index('function currentProducts'):s.index('function printCatalog')])
 page.add_style_tag(content=(base/'editorial-v1120.css').read_text())
 page.add_script_tag(content=(base/'experiencia-v1120.js').read_text())
 page.evaluate("document.dispatchEvent(new Event('ms-store-ready'))")
 assert page.locator('#ms1120-price').count()==1
 assert page.locator('#products .product').count()==24
 page.locator('#ms1120-price').select_option('500')
 assert page.evaluate('currentProducts().length>0&&currentProducts().every(p=>p.retail!=null&&p.retail<=50000)')
 assert int(page.locator('#resultcount').inner_text().split()[0])==page.evaluate('currentProducts().length')
 page.locator('#sort').select_option('price-high');page.evaluate('render()')
 assert page.evaluate('''()=>{const ps=[...document.querySelectorAll('#products .photo')].map(e=>bySku.get(e.textContent).retail);return ps.every((v,i)=>i===0||v<=ps[i-1])}''')
 page.locator('#ms1120-price').select_option('quote')
 assert page.evaluate('currentProducts().length>0&&currentProducts().every(p=>p.retail==null)')
 page.locator('#ms1120-price').select_option('')
 assert page.evaluate('currentProducts().length===products.length')
 b.close()
print('7 pruebas aisladas de interfaz del catálogo aprobadas')
