import os, sqlite3, json, secrets, hashlib, hmac, time, re, csv, io, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
ROOT=Path(__file__).resolve().parent
DB=Path(os.environ.get('MASCAZZINI_DB',str(ROOT/'data'/'store.sqlite3')))
CATS='Souvenirs|Centros de mesa|Portarretratos|Llaveros|Servilleteros|Cajas de té|Cajas decorativas|Bandejas|Porta celulares|Porta llaves|Portavelas|Organizadores|Porta joyas|Bomboneras|Maceteros|Letras y números|Toppers|Figuras decorativas|Espejos|Bases de MDF|Círculos de MDF|Productos en acrílico|Productos personalizados'.split('|')
COLS='Egresados|Cumpleaños infantiles|Cumpleaños de adultos|Primer añito|Bautismos|Comuniones|Confirmaciones|Baby shower|Quince años|Casamientos|Aniversarios|Día de la Madre|Día del Padre|Día del Maestro|Día del Amigo|Navidad|Año Nuevo|Eventos empresariales'.split('|')
STATES='Pedido recibido|Pendiente de confirmación|Pendiente de pago|Pago confirmado|Diseño pendiente|Diseño aprobado|Pendiente de fabricación|En fabricación|En armado|Control de calidad|Listo para entregar|Despachado|Entregado|Cancelado'.split('|')
DEFAULT={'wholesale':5000000,'reseller':15000000,'whatsapp':'','banner':'Fabricación propia · Santiago del Estero, Argentina','email':'','instagram':'','categories':CATS,'collections':COLS,'shipping':['A coordinar','Retiro a coordinar','Envío a cotizar'],'logo_url':'/static/logo-mascazzini.webp'}
SESS={}; LOCK=threading.Lock()
def conn():
 c=sqlite3.connect(DB, timeout=10); c.row_factory=sqlite3.Row; return c
def init():
 DB.parent.mkdir(parents=True,exist_ok=True)
 with conn() as c:
  c.executescript('''CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS products (sku TEXT PRIMARY KEY, data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created TEXT NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL); CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, created TEXT NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL); CREATE TABLE IF NOT EXISTS audit (created TEXT, action TEXT);''')
  for k,v in DEFAULT.items(): c.execute('INSERT OR IGNORE INTO settings VALUES (?,?)',(k,json.dumps(v,ensure_ascii=False)))
  if not os.environ.get('MASCAZZINI_SKIP_SEED') and not c.execute("SELECT 1 FROM settings WHERE key='catalog_seed_v02'").fetchone():
   for raw in json.loads((ROOT/'catalogo-inicial.json').read_text(encoding='utf-8')):
    p=validate_product(raw); c.execute('INSERT OR IGNORE INTO products VALUES (?,?)',(p['sku'],json.dumps(p,ensure_ascii=False)))
   c.execute("UPDATE settings SET value=? WHERE key='logo_url' AND value=?",(json.dumps('/static/logo-mascazzini.webp'),json.dumps('')))
   c.execute("INSERT INTO settings VALUES ('catalog_seed_v02','true')")
def now(): return datetime.now(timezone.utc).isoformat(timespec='seconds')
def settings(c): return {r['key']:json.loads(r['value']) for r in c.execute('SELECT * FROM settings')}
def products(c): return [json.loads(r['data']) for r in c.execute('SELECT data FROM products ORDER BY sku')]
def cents(x):
 try:
  d=Decimal(str(x)); n=int((d*100).quantize(Decimal('1'),rounding=ROUND_HALF_UP))
  if not d.is_finite() or n<0 or n>100000000000: raise ValueError()
  return n
 except (InvalidOperation,ValueError,OverflowError): raise ValueError('Precio inválido')
def clean(x,n=200): return str(x or '').strip()[:n]
def public(p): return {k:v for k,v in p.items() if k not in {'cost','yield','minutes','technical','private_files'}}
def validate_product(p):
 sku=clean(p.get('sku'),60); name=clean(p.get('name'))
 if not re.fullmatch(r'[A-Za-z0-9_-]{1,60}',sku) or not name: raise ValueError('SKU (letras, números, guiones) y nombre obligatorios')
 out={k:clean(p.get(k), 3000 if k in ['description','technical'] else 500) for k in ['name','category','collection','material','thickness','size','model','description','image','technical','lead','availability']}; out['sku']=sku
 for k in ['retail','wholesale','reseller','cost']:
  out[k]=None if p.get(k) in ('',None) else cents(p[k])
 if out['retail'] is not None:
  w=out['wholesale'] if out['wholesale'] is not None else out['retail']; r=out['reseller'] if out['reseller'] is not None else w
  if not 0<=r<=w<=out['retail'] or out['retail']<=0: raise ValueError('Los precios deben cumplir minorista ≥ mayorista ≥ revendedor; minorista positivo')
 out['active']=p.get('active') in [True,'true','1',1,'sí','si']; out['custom']=p.get('custom') in [True,'true','1',1,'sí','si']
 for k in ['stock','yield','minutes']:
  v=p.get(k); out[k]=None if v in ('',None) else int(v)
  if out[k] is not None and not 0<=out[k]<=10000000: raise ValueError('Cantidad inválida')
 if out['image'] and not out['image'].startswith(('https://','/static/')): raise ValueError('La imagen debe usar HTTPS o /static/')
 if out['retail'] is None and (out['wholesale'] is not None or out['reseller'] is not None): raise ValueError('Cargá primero el precio minorista')
 return out
def quote(c, lines):
 if not isinstance(lines,list) or not lines or len(lines)>200: raise ValueError('Carrito vacío o inválido')
 s=settings(c); catalog={p['sku']:p for p in products(c) if p['active']}; items=[]; grouped={}
 for l in lines:
  sku=clean(l.get('sku'),60); qty=l.get('qty'); p=catalog.get(sku)
  if not p or p['retail'] is None: raise ValueError('Producto no disponible: '+sku)
  if type(qty)!=int or not 1<=qty<=10000: raise ValueError('Cantidad inválida')
  grouped[sku]=grouped.get(sku,0)+qty
  if p.get('availability')=='Agotado' or (p.get('availability')=='En stock' and (p['stock'] is None or grouped[sku]>p['stock'])): raise ValueError('Stock insuficiente: '+p['name'])
  items.append({'sku':sku,'name':p['name'],'model':p['model'],'qty':qty,'personalization':clean(l.get('personalization'),500) if p['custom'] else '', 'retail':p['retail'],'wholesale':p['wholesale'],'reseller':p['reseller']})
 base=sum(i['retail']*i['qty'] for i in items); tier='reseller' if base>=s['reseller'] else 'wholesale' if base>=s['wholesale'] else 'retail'
 for i in items:
  u=i[tier]; u=i['wholesale'] if tier=='reseller' and u is None else u; u=i['retail'] if u is None else u
  i['unit']=u; i['subtotal']=u*i['qty']
 total=sum(i['subtotal'] for i in items)
 return {'items':items,'base':base,'tier':tier,'total':total,'saving':base-total,'next':max(0,(s['wholesale'] if tier=='retail' else s['reseller'])-base),'wholesale':s['wholesale'],'reseller':s['reseller']}
def audit(c,a): c.execute('INSERT INTO audit VALUES (?,?)',(now(),a))
def admin_hash(password): return hashlib.scrypt(password.encode(),salt=b'Mascazzini-local-admin-v1',n=16384,r=8,p=1).hex()
ADMIN=os.environ.get('MASCAZZINI_ADMIN_PASSWORD',''); ADMIN_HASH=admin_hash(ADMIN) if ADMIN else ''; LOGIN_ATTEMPTS={}
class Handler(BaseHTTPRequestHandler):
 def send_data(self,obj,status=200,headers=None):
  b=json.dumps(obj,ensure_ascii=False).encode(); self.reply(b,'application/json; charset=utf-8',status,headers)
 def reply(self,b,typ,status=200,headers=None):
  self.send_response(status); self.send_header('Content-Type',typ); self.send_header('Content-Length',str(len(b))); self.send_header('Cache-Control','no-store'); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('X-Frame-Options','DENY'); self.send_header('Referrer-Policy','no-referrer'); self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  for k,v in (headers or {}).items(): self.send_header(k,v)
  self.end_headers(); self.wfile.write(b)
 def session(self):
  token=next((x.strip()[5:] for x in self.headers.get('Cookie','').split(';') if x.strip().startswith('msid=')),None)
  with LOCK:
   s=SESS.get(token)
   if s and s['expires']>time.time(): return token,s
  return None,None
 def body(self):
  n=int(self.headers.get('Content-Length','0')); 
  if n<0 or n>2_000_000: raise ValueError('Solicitud demasiado grande')
  if not self.headers.get('Content-Type','').startswith('application/json'): raise ValueError('Formato inválido')
  data=json.loads(self.rfile.read(n));
  if not isinstance(data,dict): raise ValueError('Formato inválido')
  return data
 def do_GET(self): self.route('GET')
 def do_POST(self): self.route('POST')
 def route(self,method):
  path=urlparse(self.path).path
  try:
   if method=='GET' and not path.startswith('/api/'):
    name={'/':'index.html','/admin':'admin.html'}.get(path,path.removeprefix('/static/') if path.startswith('/static/') else '')
    if not name or '/' in name or '\\' in name or name.startswith('.'): return self.send_data({'error':'No encontrado'},404)
    f=ROOT/'static'/name
    if not f.is_file(): return self.send_data({'error':'No encontrado'},404)
    typ={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'}.get(f.suffix,'application/octet-stream')
    return self.reply(f.read_bytes(),typ)
   if method=='POST':
    origin=self.headers.get('Origin'); host=self.headers.get('Host','');
    if origin and origin not in ('http://'+host,'https://'+host): return self.send_data({'error':'Origen no autorizado'},403)
    d=self.body()
   else: d={}
   token,sess=self.session()
   if path=='/api/admin/login' and method=='POST':
    if not ADMIN_HASH: return self.send_data({'error':'Configurá MASCAZZINI_ADMIN_PASSWORD al iniciar el servidor'},503)
    ip=self.client_address[0]; t=time.time()
    with LOCK:
     attempts=[a for a in LOGIN_ATTEMPTS.get(ip,[]) if t-a<300]; LOGIN_ATTEMPTS[ip]=attempts
     if len(attempts)>=8: return self.send_data({'error':'Demasiados intentos. Reintentá más tarde.'},429)
     attempts.append(t)
    if not hmac.compare_digest(admin_hash(clean(d.get('password'),300)),ADMIN_HASH): return self.send_data({'error':'Acceso inválido'},401)
    tok=secrets.token_urlsafe(32); csrf=secrets.token_urlsafe(32)
    with LOCK: SESS[tok]={'csrf':csrf,'expires':time.time()+8*3600}
    return self.send_data({'csrf':csrf},headers={'Set-Cookie':'msid='+tok+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'})
   if path.startswith('/api/admin/'):
    if not sess: return self.send_data({'error':'Iniciá sesión'},401)
    if method=='POST' and not hmac.compare_digest(self.headers.get('X-CSRF-Token',''),sess['csrf']): return self.send_data({'error':'CSRF inválido'},403)
   with conn() as c:
    if path=='/api/catalog' and method=='GET': return self.send_data({'settings':settings(c),'products':[public(p) for p in products(c) if p['active']]})
    if path=='/api/quote' and method=='POST': return self.send_data(quote(c,d.get('items')))
    if path=='/api/order' and method=='POST':
     c.execute('BEGIN IMMEDIATE'); q=quote(c,d.get('items')); customer={k:clean(d.get(k),500) for k in ['name','phone','email','province','city','postal','delivery','notes']}
     if not customer['name'] or not customer['phone'] or not customer['city']: raise ValueError('Completá nombre, teléfono y localidad')
     if customer['delivery'] not in settings(c)['shipping']: raise ValueError('Entrega inválida')
     oid='MS-'+secrets.token_hex(5).upper(); data={'customer':customer,'quote':q,'payment':'A coordinar','tracking_token':secrets.token_urlsafe(24)}
     c.execute('INSERT INTO orders VALUES (?,?,?,?)',(oid,now(),json.dumps(data,ensure_ascii=False),'Pedido recibido'))
     # Orders are requests; stock is not reserved until a manual confirmation workflow is implemented.
     return self.send_data({'id':oid,**data},201)
    if path=='/api/track' and method=='POST':
     row=c.execute('SELECT * FROM orders WHERE id=?',(clean(d.get('id'),30).upper(),)).fetchone()
     if not row or not hmac.compare_digest(json.loads(row['data'])['tracking_token'],clean(d.get('token'),100)): return self.send_data({'error':'Pedido o clave de seguimiento inválidos'},404)
     return self.send_data({'id':row['id'],'status':row['status'],'created':row['created']})
    if path=='/api/request' and method=='POST':
     data={k:clean(d.get(k),2000) for k in ['kind','name','phone','email','city','province','business','product','qty','material','size','date','notes']}
     if data['kind'] not in ['personalizado','revendedor','mayorista'] or not data['name'] or not data['phone']: raise ValueError('Completá nombre y teléfono')
     rid='SOL-'+secrets.token_hex(5).upper(); c.execute('INSERT INTO requests VALUES (?,?,?,?)',(rid,now(),json.dumps(data,ensure_ascii=False),'Solicitud recibida')); return self.send_data({'id':rid},201)
    if path=='/api/admin/data' and method=='GET':
     return self.send_data({'csrf':sess['csrf'],'settings':settings(c),'products':products(c),'orders':[dict(r)|{'data':json.loads(r['data'])} for r in c.execute('SELECT * FROM orders ORDER BY created DESC')],'requests':[dict(r)|{'data':json.loads(r['data'])} for r in c.execute('SELECT * FROM requests ORDER BY created DESC')],'states':STATES})
    if path=='/api/admin/product' and method=='POST':
     p=validate_product(d); c.execute('INSERT INTO products VALUES (?,?) ON CONFLICT(sku) DO UPDATE SET data=excluded.data',(p['sku'],json.dumps(p,ensure_ascii=False))); audit(c,'producto '+p['sku']); return self.send_data({'ok':True})
    if path=='/api/admin/delete' and method=='POST':
     c.execute('DELETE FROM products WHERE sku=?',(clean(d.get('sku'),60),)); audit(c,'eliminar producto'); return self.send_data({'ok':True})
    if path=='/api/admin/import' and method=='POST':
     rows=list(csv.DictReader(io.StringIO(clean(d.get('csv'),1000000).lstrip('\ufeff')))); ps=[validate_product(r) for r in rows]
     for p in ps: c.execute('INSERT INTO products VALUES (?,?) ON CONFLICT(sku) DO UPDATE SET data=excluded.data',(p['sku'],json.dumps(p,ensure_ascii=False)))
     audit(c,'importar '+str(len(ps))); return self.send_data({'count':len(ps)})
    if path=='/api/admin/settings' and method=='POST':
     a,b=cents(d.get('wholesale')),cents(d.get('reseller')); phone=clean(d.get('whatsapp'),25)
     if not 0<a<b or (phone and not re.fullmatch(r'[1-9][0-9]{7,14}',phone)): raise ValueError('Mínimos o WhatsApp inválidos (código país sin +)')
     st={'wholesale':a,'reseller':b,'whatsapp':phone,'banner':clean(d.get('banner')),'email':clean(d.get('email')),'instagram':clean(d.get('instagram')),'logo_url':clean(d.get('logo_url'),500)}
     if st['logo_url'] and not st['logo_url'].startswith(('https://','/static/')): raise ValueError('URL de logo inválida')
     for k in ['categories','collections','shipping']:
      st[k]=list(dict.fromkeys(clean(v,100) for v in d.get(k,[]) if clean(v,100)))[:150]
     if not st['shipping']: raise ValueError('Agregá una opción de entrega')
     for k,v in st.items(): c.execute('UPDATE settings SET value=? WHERE key=?',(json.dumps(v,ensure_ascii=False),k))
     audit(c,'configuración'); return self.send_data({'ok':True})
    if path=='/api/admin/order' and method=='POST':
     status=d.get('status');
     if status not in STATES: raise ValueError('Estado inválido')
     c.execute('UPDATE orders SET status=? WHERE id=?',(status,clean(d.get('id'),30))); audit(c,'estado pedido'); return self.send_data({'ok':True})
    if path=='/api/admin/logout' and method=='POST':
     with LOCK: SESS.pop(token,None)
     return self.send_data({'ok':True},headers={'Set-Cookie':'msid=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict'})
   return self.send_data({'error':'No encontrado'},404)
  except (ValueError,TypeError,KeyError,AttributeError) as e: return self.send_data({'error':str(e)[:300]},400)
  except Exception as e:
   print('Error interno:',type(e).__name__); return self.send_data({'error':'Error interno'},500)
if __name__=='__main__':
 init(); port=int(os.environ.get('PORT','8000')); print(f'Mascazzini Souvenirs: http://127.0.0.1:{port} | Administración: /admin'); ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
