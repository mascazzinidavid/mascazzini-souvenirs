# Mascazzini Souvenirs — versión privada 0.1

Primera implementación funcional local. No es un servicio alojado, ni está publicada. No requiere dependencias de Python externas ni servicios pagos. La base SQLite se crea automáticamente al iniciar. No contiene productos, fotografías, clientes ni pedidos ficticios.

## Inicio rápido
1. Instalá Python 3.10 o superior si todavía no lo tenés (python.org). Descomprimí el ZIP en una carpeta privada de tu computadora.
2. En Windows, ejecutá `iniciar-windows.bat` (si no funciona, abrí una terminal en la carpeta y ejecutá `python iniciar.py`); en macOS/Linux, `python3 iniciar.py`.
3. Elegí una contraseña de 12 caracteres o más. El servidor se limita a 127.0.0.1 y se abre la tienda en el navegador. Mantené la consola abierta.
4. Tienda: http://127.0.0.1:8000/ — Administración: http://127.0.0.1:8000/admin.
5. Para detenerlo, Ctrl+C en la consola. En cada inicio podés volver a elegir la contraseña. No la compartas.

## Configurar y operar
- Administración > Configuración: ingresá el WhatsApp oficial en formato internacional (Argentina móvil: 549 + código de área y número sin 0 ni 15), correo, URL del logotipo, banner, categorías, colecciones y modalidades de entrega. Los mínimos iniciales son $50.000 y $150.000 ARS.
- Administración > Productos: creá un SKU único por variante, completá las medidas, precios y disponibilidad. El campo imagen admite URL HTTPS o una ruta /static/nombre.jpg; para usar una foto local copiá el archivo a la carpeta static. No hay carga de archivos desde el panel todavía. Desmarcá «Visible en tienda» para ocultar un producto. Para cajas de 4, 6 y 9 divisiones, creá un SKU distinto para cada modelo de tapa y tamaño.
- Importá CSV UTF-8 con los encabezados de plantilla-productos.csv, importes en ARS sin separador de miles y punto decimal. `active` y `custom` aceptan true/false. Un SKU existente se actualiza. Conservá una copia previa de tus datos. Exportación CSV del catálogo privado disponible: no compartir con clientes porque contiene costos.
- Pedidos: recibí pedidos, revisá sus detalles y actualizá estado. No se cobra ni se reserva stock automáticamente; verificá el stock al confirmar. El cliente recibe un número y clave privada para seguimiento. El mensaje de WhatsApp aparece si configuraste el número; el cliente debe pulsar enviar. No hay notificación automática.
- Solicitudes: recibí consultas de mayoristas, revendedores y personalizaciones. No existe aún flujo de aprobación ni archivos adjuntos.
- Producción y costos: registrá unidades/plancha, minutos/unidad y costo unitario por SKU. La calculadora usa techo(cantidad/rendimiento) y costo unitario × cantidad. El margen es (precio − costo)/precio, no recargo sobre costo. No incluye optimización geométrica ni cálculo desglosado de insumos.

## Regla comercial implementada
Se usa el subtotal a precio minorista, antes de descuentos, para determinar el nivel. Menos de $50.000 minorista, desde $50.000 inclusive mayorista, desde $150.000 inclusive revendedor. El nivel aplica a todos los artículos. Precios faltantes retroceden al nivel menos favorable disponible. Se valida precio minorista ≥ mayorista ≥ revendedor. Los importes se guardan en centavos enteros. El servidor recalcula las cantidades y precios; no confía en importes enviados desde el navegador. No se implementaron cupones ni acumulación de promociones. La interpretación del mínimo como subtotal minorista es una decisión de esta versión, pendiente de aprobación comercial.

## Datos, seguridad y respaldos
- Base: data/store.sqlite3 (se crea en la primera ejecución). Detené el servidor y copiá esa carpeta a un respaldo privado. Para restaurar, detené el servidor, conservá copia del archivo actual y sustituí por el respaldo. No borres la base accidentalmente.
- Sesiones administrativas en memoria con caducidad; cookie HttpOnly/SameSite, contraseña comprobada con scrypt, límite básico de intentos, protección CSRF y CSP. Datos técnicos y costos excluidos del API público. El seguimiento requiere clave secreta no enumerable.
- Esta es una base local de desarrollo, no una auditoría de seguridad. NO exponer el servidor a internet, abrir puertos ni publicar sin migración y revisión. Para producción: servidor WSGI/ASGI o equivalente, HTTPS y cookie Secure, identidad persistente con roles, recuperación, base administrada, copias automáticas, límites de abuso, privacidad de datos, auditoría completa, revisión legal argentina, políticas aprobadas, gestión de secretos, observabilidad y pruebas de carga.
- No se registró dominio ni contrató alojamiento. Los costos de dominio, alojamiento, pagos, almacenamiento y logística dependen del proveedor elegido; no están contratados ni cotizados.

## Arquitectura
Python 3.10+ (biblioteca estándar), SQLite, HTML semántico, CSS responsive, JS sin dependencias. API JSON separada para catálogo, cálculo, pedidos, seguimiento, solicitudes y administración. No se necesitan Node ni frameworks para ejecutar esta versión. El código y datos pueden migrarse a un stack de producción. Las categorías y colecciones iniciales salen del brief; los destacados son las primeras ocho categorías.

## Estado de las etapas
- Etapa 1: estructura visual responsive, navegación, búsqueda, filtros por material/categoría/colección, fichas por SKU, estados vacíos, favoritos locales. Pendientes logo, fotografías y productos reales; variantes agrupadas, novedades, reseñas, SEO de publicación y políticas.
- Etapa 2: carrito persistente local, cálculo de tres precios, registro de pedidos, seguimiento con clave, enlace WhatsApp configurable, administración y SQLite. Pendientes pago online, cupones, reserva de stock, facturación, autenticación de clientes y envío de notificaciones.
- Etapa 3: sección mayorista y formularios de alta; pendientes aprobación, área privada de revendedores y listas exclusivas descargables.
- Etapa 4: stock registrado por SKU, rendimiento/costo básico, gestión de pedidos y solicitudes. Pendientes inventario con movimientos, materias primas, planificación avanzada, CRM, costos desglosados, presupuestos y aprobación de diseños.
- Etapas 5–6: pendientes PDF, QR, analítica, SEO completo, logística, PWA, IA, integraciones y automatización. No se presentan como activas.

## Pruebas ejecutadas
`python test_store.py` usa una base aislada y productos ficticios que se eliminan al terminar. Pasaron: catálogo vacío, sesión, rechazo de contraseña incorrecta, protección CSRF, privacidad de costos, límites de 49.000/50.000/149.000/150.000, cantidades inválidas, precios invertidos, cálculo con importe manipulado, alta de pedidos, seguimiento por clave, estado actualizado, solicitud comercial, stock agrupado y cierre de sesión. La sintaxis Python y JavaScript pasó las verificaciones estáticas.
El navegador de ejecución bloqueó el acceso a localhost por política del entorno. No se completó prueba de extremo a extremo del navegador ni auditoría WCAG, rendimiento o seguridad. Al instalar, probar registro/edición de un producto real, carrito, pedido y administración desde escritorio; luego realizar pruebas móviles en un entorno privado de staging antes de publicar.

## Antes de publicar
Cargar información oficial; validar las reglas comerciales; aprobar condiciones de compra, privacidad y devoluciones; decidir dominio y hosting; preparar HTTPS, roles y pagos; revisar privacidad y seguridad; ejecutar pruebas de todos los perfiles. Mantener noindex hasta aprobar la publicación. El símbolo M. del sitio es provisional y no sustituye el logo original.

## Actualización V0.2 — Catálogo inicial
- Incluye 42 diseños extraídos mediante recorte de las siete láminas entregadas, y 83 fichas preliminares (42 centros de mesa y 41 souvenirs). El modelo Bautismo 4 se mantiene únicamente como centro de mesa, según su lámina.
- Medidas de referencia: souvenir 10 × 5 cm (alto × ancho), centro de mesa 20 × 15 cm (alto × ancho). Confirmar cada variante; el catálogo indica 20 cm para Bautismo 4 sin especificar ancho.
- Los SKU son códigos internos nuevos. Precios, stock, espesor, personalización y plazos no confirmados. Los productos sin precio se pueden consultar mediante formulario pero no comprar; el servidor rechaza su incorporación a pedidos.
- Los diseños se cargan automáticamente una sola vez al iniciar una base de datos; no se sobrescriben SKU existentes. Los originales están en `catalogos-originales/` y las imágenes recortadas en `static/`. El logo original se conserva y se utiliza un recorte en el encabezado.
- El CSV `catalogo-inicial.csv` permite revisar y editar los registros; una importación manual sobreescribe los SKU coincidentes. No importar sobre precios ya actualizados sin revisar.
- La vista HTML independiente es solo de consulta: no envía pedidos ni solicitudes. La plataforma requiere iniciar el servidor. No publicada.
- Pruebas: comprobaciones de integración de V0.1 nuevamente satisfactorias, sintaxis JS y carga inicial de 83 fichas sin precio. Pendiente prueba visual completa en navegador.

## V0.3 — Catálogo organizado
Cada presentación tiene su tarjeta y ficha individual. Secciones por tipo de producto y ocasión, con botones de filtrado rápido. 42 imágenes de modelos, 83 fichas (41 souvenirs y 42 centros de mesa). Las imágenes son las mismas referencias del catálogo en ambas presentaciones, no fotografías separadas por tamaño. Precios y disponibilidad pendientes de confirmación.
