# Mascazzini · conexión IA opcional V1.1.0

Este servicio es independiente del sitio estático. No está desplegado y no contiene claves. La web funciona con su guía local sin este servicio.

1. Crear un servicio web Python en Render (no un Static Site), con un repositorio separado que contenga estos archivos. Revisar antes los costos y el plan. No subir archivos de gestión privada ni claves.
2. Build command: `pip install -r requirements.txt`. Start command: `gunicorn --workers 1 --threads 4 --timeout 35 --bind 0.0.0.0:$PORT app:application`.
3. Configurar variables de entorno del servicio: `OPENAI_API_KEY` (secreto), `OPENAI_MODEL` (modelo disponible que admita salida estructurada mediante Responses API), `STORE_ORIGIN=https://mascazzinisouvenirs.onrender.com`, `DAILY_REQUEST_LIMIT=30`, `HOURLY_IP_LIMIT=8`. Mantener `ENABLE_AI=no` hasta aprobar gastos. Configurar alertas y límites de uso de la cuenta API; los presupuestos/alertas del proveedor no necesariamente son un corte estricto.
4. Con autorización, poner `ENABLE_AI=yes`. Comprobar `/health`. Probar el endpoint `/chat` desde la tienda. No poner claves en GitHub ni en el navegador.
5. En el paquete público editar `mascazzini-config.js` para que `window.MASCAZZINI_AI_ENDPOINT` sea `https://TU-SERVICIO.onrender.com/chat` (usar dominio real). Subir el archivo y actualizar Render. La interfaz informa que la consulta se procesa mediante IA. Si falla, vuelve a la guía local.
6. Actualizar `catalogo-publico.json` cada vez que cambien precios, productos o condiciones. El archivo contiene los datos de contacto actualizados y los 180 productos de V1.1.0, no costos internos ni datos personales. No habilitar la IA si la información está desactualizada.

## Seguridad y límites
El servicio valida origen y tamaño de peticiones, códigos SKU, estructura de salida, limita consultas globales y por IP y no registra conversaciones en el código. El límite de memoria se reinicia al reiniciar el proceso y no es un límite monetario; CORS no autentica clientes ni evita abuso directo. Antes de producción pública con API paga, implementar control duradero de cuota y protección antiabuso (p. ej. CAPTCHA y rate limiting en proxy), revisar costos y privacidad. El proveedor de IA puede procesar las consultas; no enviar datos personales. No se simulan pedidos, pagos ni stock. La IA puede equivocarse, confirmar datos comerciales antes de vender. Los límites están pensados para una prueba pequeña, no para tráfico nacional.
