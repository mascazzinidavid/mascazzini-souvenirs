# Mascazzini Souvenirs · 22 de diciembre de 2026

La versión maestra es main en GitHub, vinculada a Render. Base de este bloque 12.9.9, commit d1ff5fbfbba06bbebd8f23a79c808b7e73e0eb97. Conservar el historial de Git. Evitar restaurar la versión 11.6.3 sobre esta base.

## Bloque 01 · Revisión en revision/catalogo-1299-bloque-01
Se aclaró qué carácter se pide en tarjetas y detalle de 81 letras (modelos 2, 3 y 8) y 10 números (modelo 4). Siguen compartiendo cuatro imágenes. Se conservan precios y códigos. Sin publicación en main.

Desde la raíz ejecutar `node pruebas/catalogo.cjs` y, en una copia completa, `node pruebas/catalogo.cjs --archivos`. La primera prueba pasó para 681 códigos activos locales, 430 rutas de imagen y 62 precios a consultar. No comprueba las descargas, el diseño móvil ni las modificaciones de Firestore. En Mascazzini-Figuras-v2.zip se verificaron los 24 DXF individuales MS-ART-L01 a L24, un contorno exterior cerrado y dimensiones compatibles con las fichas (redondeo a 1 mm). Falta prueba física.

## Siguiente bloque
1. Comprobar que las 430 rutas respondan y se decodifiquen. Comparar catálogo y Firestore. Revisar fotos contra diseños en MDF crudo, empezando por MS-ART-L01 a L24 y los 91 caracteres. Usar referencias individuales cuando existan.
2. Probar tarjetas y fichas en celular, incluyendo Ñ y 0. Antes de integrar, revisar caché de tienda-v1027.js y comparar con main actualizado.
3. Validar despieces Kids, medidas y precios. Mantener los siete kits sin precio hasta verificar pinturas y pincel. Revisar categorías, carrito, WhatsApp y descuentos.
4. Guardar cada bloque con cambios, pruebas, pendientes y estado de publicación. No publicar datos internos de costos en la raíz pública.
