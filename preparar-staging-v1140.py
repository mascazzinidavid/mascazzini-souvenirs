"""Crea una COPIA de prueba sin configuración Firebase real. No publica nada."""
from pathlib import Path
import argparse, shutil, re, json
p=argparse.ArgumentParser();p.add_argument('destino',type=Path);args=p.parse_args()
src=Path(__file__).resolve().parent;dst=args.destino.resolve()
if dst.exists() or dst==src or src in dst.parents: raise SystemExit('Elegí una carpeta nueva fuera del sitio original.')
shutil.copytree(src,dst)
(dst/'gestion-config.js').write_text("// Entorno de prueba sin conexión. Configurar exclusivamente un proyecto Firebase de prueba.\nwindow.MS_CLOUD = Object.freeze({projectId:'',apiKey:'',authDomain:'',adminUid:''});\n",encoding='utf-8')
(dst/'robots.txt').write_text('User-agent: *\nDisallow: /\n')
for f in dst.glob('*.html'):
 s=f.read_text();s=re.sub(r'<meta\b[^>]*name=[\"\']robots[\"\'][^>]*>', '',s,flags=re.I)
 s=re.sub(r'</head>', '<meta name="robots" content="noindex,nofollow"></head>',s,count=1,flags=re.I);f.write_text(s)
(dst/'sitemap.xml').unlink(missing_ok=True)
(dst/'version.json').write_text(json.dumps({'version':'11.4.0','estado':'staging-sin-firebase'},ensure_ascii=False))
print('Copia creada. Sin Firebase configurado. No abrir al público ni enviar pedidos por WhatsApp reales.')
