"""Pruebas de integración con datos ficticios exclusivamente en una BD temporal."""
import os, tempfile, subprocess, sys, time, json, urllib.request, urllib.error, http.cookiejar, socket, pathlib
from contextlib import closing
ROOT=pathlib.Path(__file__).resolve().parent
with closing(socket.socket()) as s: s.bind(('127.0.0.1',0)); port=s.getsockname()[1]
with tempfile.TemporaryDirectory() as tmp:
 env=os.environ|{'MASCAZZINI_SKIP_SEED':'1','MASCAZZINI_DB':str(pathlib.Path(tmp)/'test.sqlite3'),'MASCAZZINI_ADMIN_PASSWORD':'test-password-only-not-for-production','PORT':str(port)}
 proc=subprocess.Popen([sys.executable,str(ROOT/'server.py')],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  base=f'http://127.0.0.1:{port}'; anon=urllib.request.build_opener(); admin=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar())); csrf=''
  def call(path,body=None,client=anon,expected=200,token=None):
   req=urllib.request.Request(base+'/api/'+path,data=None if body is None else json.dumps(body).encode(),headers={'Content-Type':'application/json',**({'X-CSRF-Token':token} if token else {})})
   try: r=client.open(req,timeout=4); status=r.status; d=json.load(r)
   except urllib.error.HTTPError as r: status=r.code; d=json.load(r)
   assert status==expected,(path,status,d);return d
  for _ in range(50):
   try: call('catalog');break
   except OSError: time.sleep(.1)
  assert call('catalog')['products']==[]
  call('admin/data',expected=401); call('admin/login',{'password':'wrong'},client=admin,expected=401)
  csrf=call('admin/login',{'password':env['MASCAZZINI_ADMIN_PASSWORD']},client=admin)['csrf']
  sample={'sku':'TEST_ONLY','name':'Producto ficticio de prueba','category':'Souvenirs','retail':1000,'wholesale':900,'reseller':800,'cost':400,'technical':'privado','yield':48,'active':True,'custom':True,'availability':'Bajo pedido'}
  call('admin/product',sample,client=admin,expected=403);call('admin/product',sample,client=admin,token=csrf)
  pub=call('catalog')['products'][0]; assert not {'cost','technical','yield','minutes'}.intersection(pub)
  for n,tier,total in [(49,'retail',4900000),(50,'wholesale',4500000),(149,'wholesale',13410000),(150,'reseller',12000000)]:
   r=call('quote',{'items':[{'sku':'TEST_ONLY','qty':n,'unit':1}]});assert r['tier']==tier and r['total']==total,(r,n);assert r['saving']==r['base']-r['total']
  call('quote',{'items':[{'sku':'TEST_ONLY','qty':0}]},expected=400)
  call('admin/product',sample|{'retail':100,'wholesale':900},client=admin,token=csrf,expected=400)
  o=call('order',{'items':[{'sku':'TEST_ONLY','qty':50,'personalization':'Prueba'}],'name':'TEST','phone':'000000','city':'TEST','delivery':'A coordinar'},expected=201)
  call('track',{'id':o['id'],'token':'wrong'},expected=404);assert call('track',{'id':o['id'],'token':o['tracking_token']})['status']=='Pedido recibido'
  call('admin/order',{'id':o['id'],'status':'En fabricación'},client=admin,token=csrf); assert call('track',{'id':o['id'],'token':o['tracking_token']})['status']=='En fabricación'
  call('request',{'kind':'revendedor','name':'TEST','phone':'000'},expected=201)
  assert len(call('admin/data',client=admin)['requests'])==1
  call('admin/product',sample|{'availability':'En stock','stock':3},client=admin,token=csrf)
  call('quote',{'items':[{'sku':'TEST_ONLY','qty':2},{'sku':'TEST_ONLY','qty':2}]},expected=400)
  call('admin/logout',{},client=admin,token=csrf);call('admin/data',client=admin,expected=401)
  print('OK: catálogo vacío, autenticación, CSRF, privacidad, 4 límites comerciales, validación, registro, seguimiento, solicitudes, stock agrupado y cierre de sesión.')
 finally: proc.terminate();proc.wait(timeout=5)
