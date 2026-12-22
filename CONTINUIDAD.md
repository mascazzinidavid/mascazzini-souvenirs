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
- Validar físicamente encastres 2,95 mm, tipografías, estabilidad y rendimientos. Revisar también los despieces Kids. Consultar el recuento actualizado de medidas del bloque 03 y confirmar 62 precios del catálogo. No cargar estimaciones como precios finales.
- Revisar documento público de Firestore desde Gestión antes de sincronizar, sin sobrescribir datos. Comprobar caché y despliegue en Render tras autorizar la publicación. La referencia de producción sigue en main.

## Bloque 03 · Galería de taller

Se agregaron 25 SVG para 35 fichas. Los 14 llaveros MS-EGR-LLA-01 a 09 y 11 a 15 usan el diseño como imagen principal y mantienen la foto anterior opcional. El 10 conserva el año 2025. Las medidas de los 14 surgen de los DXF de Llaveros_2026_36_modelos_DXF_SVG.zip. Quedan 24 fichas con medidas a confirmar y 153 imágenes principales por debajo de 400 px en su lado mayor. Las fotos originales siguen disponibles.

Mis 15 (01 a 09 y 13, en tamaños S y C) y el colgante 16 conservan su foto principal. El frente opcional ilustra el motivo. Sus proporciones pueden diferir de la foto. Se utilizó Mis15_11Modelos_Vectorizados_ConBases.zip y REY16 de Navidad_Cortes_MDF3mm_Parte1.zip. El aro tiene diámetro de 90 mm, altura con ojal de 96,5 mm. Revisar escala, bases y calados antes de fabricar. No cortar desde los SVG de la web.

Se probó el visor de pantalla completa con ampliación, cierre y cambio de vista en Chromium local a 390 y 1280 px. Se revisaron 6 fichas por tamaño, incluida una caja de té con vistas propias. Pruebas de carrito y solicitud anteriores repetidas. Producción sin cambios. Próxima prioridad, originales de los otros colgantes y souvenirs, validación de medidas pendientes y precios del bloque 02.

## Bloque 04 · Números de mesa

Los dígitos 0 a 9 de los modelos 2, 3 y 8 usan 30 vistas SVG de los contornos de taller. La referencia anterior se conserva en el selector, identificada como ilustración. Las tipografías adaptadas son Lora, Nunito y Liberation Serif. No se cambiaron precios ni códigos. Quedan 123 imágenes principales de menos de 400 píxeles en el lado mayor, 24 medidas por confirmar y 62 productos a consultar.

Se revisaron las 30 rutas, la carga de las referencias anteriores y la integridad del catálogo con node pruebas/catalogo.cjs --archivos. Prueba local del selector y el visor en 12 productos a 390 y 1280 px. El paquete Mascazzini-Numeros-30.zip incluye una plancha 550 × 850 mm con 30 frentes y 30 bases, mapa, individuales y prueba de ranuras. Separación mínima geométrica de 2 mm. Prototipos sin validar físicamente. Verificar escala, prueba de encastre y tipografías antes de producir. No modificar precios de la web con estimaciones.

Siguiente bloque sugerido: localizar imágenes fieles para los souvenirs todavía pendientes y contrastar las medidas de los 18 porta celulares con los archivos originales. Mantener la revisión separada de main hasta la publicación acordada.

## Bloque 05 · Tamaños y portacelulares

Comparador de 89 pares en 178 fichas con alto, ancho, precio minorista y enlace a la otra presentación. Las tarjetas agrupadas muestran ambas medidas. Los 18 portacelulares tienen galería y opciones de celular y funda. Los datos opcionales se incluyen en la consulta de WhatsApp y en la observación del carrito. Se mantuvieron las medidas pendientes. El ZIP de ocho imágenes coincide con PC-001 a PC-008 pero no contiene planos. Los tres respaldos de Kit_Egresados_2026_para_RDWorks.zip no coinciden con las dos fotos Promo. No tomar el borrador 16 × 8,5 cm como medida confirmada.

Pruebas locales de todas las parejas y los precios con node pruebas/catalogo.cjs --archivos. Pruebas de cambio de ficha, texto de WhatsApp sin envío y navegación de catálogo en 340, 390 y 1280 px. Se comprobó la carga de 18 miniaturas y la recuperación de los datos opcionales en el carrito. Mascazzini-Control-05.html es un comparador privado con datos de la base local. Sin cambios de precios ni producción. Pendientes las 123 imágenes principales de baja resolución, 24 medidas y 62 precios. Próximo paso sugerido, revisar disponibilidad de originales o preparar prototipos de souvenirs para validar antes de sustituir fotos.

## Bloque 06 · Cumpleaños

Se incorporaron 41 ilustraciones de taller en 82 fichas de 18, 20, 30, 40, 50, 70 y 80 años. El selector conserva la referencia anterior. Se mantuvieron códigos, medidas comerciales y precios. Los cinco modelos de 18 se adaptaron de Mis18_5Modelos_MDF3mm.zip. El 18-02 lleva AÑOS marcado sobre una placa integrada. Los demás son prototipos reinterpretados. Los archivos privados Mascazzini-Control-06.html y Mascazzini-Cumpleanos-82.zip contienen el comparador y las piezas individuales en 9 y 18 cm, respectivamente, con prueba de encastre.

Se verificaron 82 archivos por geometría, medidas y alineación de las dos espigas con sus ranuras. Falta prueba física. En Chromium local se probaron ocho fichas a 390 y 1280 px. Se verificaron las 82 rutas con node pruebas/catalogo.cjs --archivos. Quedan 84 imágenes principales de menos de 400 px en su lado mayor, 24 medidas a confirmar y 62 precios pendientes. Revisar prototipos antes de publicar. Siguiente grupo sugerido, colgantes navideños y primer añito.
