## Mapa rapido

- `index.html`, `styles.css`, `script.js`: storefront publico, catalogo, armado de pedido, carrito y salida a WhatsApp.
- `admin.html`, `admin.css`, `admin.js`: panel operativo para metricas, pedidos, reportes, estado de tienda y productos.
- `netlify/functions/*.js`: backend serverless para login admin, catalogo, pedidos, metricas, reportes y utilidades DB.
- `netlify/functions/_lib/*.js`: helpers compartidos de auth, DB, HTTP y catalogo.

## Decisiones de hardening aplicadas

- Admin desktop: se escaparon renders obvios de datos dinamicos para cortar XSS almacenado en tablas y vistas criticas.
- `db-health`: deja de ser publico; ahora exige bearer admin o `x-init-key` con `DB_INIT_KEY`.
- Checkout WhatsApp: si la ventana no abre, no se registra el pedido ni se vacia el carrito.
- Storefront: precios visibles unificados a `S/ x.xx`.
- Accesibilidad de overlays: drawer/sheet y panel flotante con semantica de dialogo.

## Riesgos que se mantienen fuera de esta pasada

- Hay varios renders con `innerHTML` en storefront/admin que hoy dependen de datos controlados o normalizados; conviene migrarlos gradualmente a nodos DOM si se sigue endureciendo.
- Esta pasada evita cambios de arquitectura y no reescribe flujos para no meter regresiones en produccion.
