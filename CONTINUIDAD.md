# Mascazzini Souvenirs · 22 de diciembre de 2026

La versión maestra es main en GitHub, vinculada a Render. Base de este bloque 12.9.9, commit d1ff5fbfbba06bbebd8f23a79c808b7e73e0eb97. Conservar el historial de Git. Evitar restaurar la versión 11.6.3 sobre esta base.

## Bloque 01 · Revisión en revision/catalogo-1299-bloque-01
Se aclaró qué carácter se pide en tarjetas y detalle de 81 letras (modelos 2, 3 y 8) y 10 números (modelo 4). Siguen compartiendo cuatro imágenes. Se conservan precios y códigos. Sin publicación en main.

Desde la raíz ejecutar `node pruebas/catalogo.cjs` y, en una copia completa, `node pruebas/catalogo.cjs --archivos`. La primera prueba pasó para 681 códigos activos locales, 430 rutas de imagen y 62 precios a consultar. No comprueba las descargas, el diseño móvil ni las modificaciones de Firestore. En Mascazzini-Figuras-v2.zip se verificaron los 24 DXF individuales MS-ART-L01 a L24, un contorno exterior cerrado y dimensiones compatibles con las fichas (redondeo a 1 mm). Falta prueba física.

## Bloque 02 · 22 de diciembre de 2026

En la tienda pública se descargaron y decodificaron las 430 imágenes principales. Todas eran distintas por contenido. 167 tenían menos de 400 px en su lado mayor. Se revisaron miniaturas de las 430 y se contrastaron 24 figuras con sus DXF. No se probaron físicamente. El documento público de Firestore devolvió NOT_FOUND. La tienda usa su base local.

En esta rama se reemplazaron 4 referencias por 91 vistas SVG individuales vinculadas a los DXF de Mascazzini-Mesa-91.zip, con 517 rutas para 681 SKU. Los SVG son vistas de prototipos y no fotografías. Se precisaron 9 nombres navideños. Se corrigieron las rutas de compartir, copiar y WhatsApp con producto.html?sku= tras comprobar dos 404 en compartir/. En Chromium local a 390 px se probaron Ñ y 0, descarga de póster, compartir simulado, copia y carrito. Subtotal $750. Sin enviar pedidos. Las pruebas de descuentos contemplan usuario común y aprobado.

## Próximos pasos

- Ejecutar desde la raíz node pruebas/catalogo.cjs --archivos. Validar fotos de baja resolución contra originales. Prioridad a souvenirs, números, colgantes y llaveros.
- Validar físicamente encastres 2,95 mm, tipografías, estabilidad y rendimientos. Revisar también los despieces Kids. Confirmar 38 medidas pendientes y 62 precios del catálogo. No cargar estimaciones como precios finales.
- Revisar documento público de Firestore desde Gestión antes de sincronizar, sin sobrescribir datos. Comprobar caché y despliegue en Render tras autorizar la publicación. La referencia de producción sigue en main.
