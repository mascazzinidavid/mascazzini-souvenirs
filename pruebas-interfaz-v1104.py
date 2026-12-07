"""Pruebas DOM/CSS aisladas, sin navegar ni contactar Firebase. Requiere Playwright y Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
base=Path(__file__).resolve().parent
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':360,'height':720},reduced_motion='reduce')
    page.set_content('<html><body><header><a href="#">Inicio</a></header><main id="contenido"><input id="search" type="search"><select id="category"><option>Souvenirs</option></select><label>Nombre<input id="name"></label><a id="externo" target="_blank" href="https://example.com">Enlace</a><div class="ms113-grid"><div class="ms113-card"><button>Comprar</button></div></div></main></body></html>')
    page.add_style_tag(content=(base/'calidad-v1104.css').read_text())
    page.add_script_tag(content=(base/'calidad-v1104.js').read_text())
    assert page.locator('#search').get_attribute('aria-label')=='Buscar productos'
    assert page.locator('#category').get_attribute('aria-label')=='Categoría de producto'
    assert page.locator('#name').get_attribute('aria-label') is None
    assert set(page.locator('#externo').get_attribute('rel').split())=={'noopener','noreferrer'}
    page.keyboard.press('Tab');assert page.locator('.ms114-skip').evaluate('(e)=>e===document.activeElement')
    page.keyboard.press('Enter');assert page.locator('main').evaluate('(e)=>e===document.activeElement')
    assert page.locator('#search').evaluate('(e)=>parseInt(getComputedStyle(e).minHeight)')>=44
    assert page.locator('#search').evaluate('(e)=>getComputedStyle(e).fontSize')=='16px'
    page.evaluate("document.querySelector('main').insertAdjacentHTML('beforeend','<input id=budget>')")
    page.wait_for_function("document.querySelector('#budget').getAttribute('aria-label')==='Presupuesto'")
    assert page.locator('.ms113-card button').evaluate('(e)=>parseFloat(getComputedStyle(e).transitionDuration)')<=.001
    b.close()
print('10 comprobaciones aisladas de interfaz aprobadas: etiquetas, enlaces, teclado, móvil y movimiento reducido.')
