# Setup profesional: Netlify DB + admin panel

## 1) Instalar dependencias

```bash
cd ComidaRapida
npm install
```

## 2) Variables de entorno (Netlify UI o CLI)

Defini estas variables en tu sitio de Netlify:

- `NETLIFY_DATABASE_URL` (ya la tenes)
- `ADMIN_USERNAME` (ej: `admin`)
- `ADMIN_PASSWORD_HASH` (SHA-256 en hex)
- `ADMIN_JWT_SECRET` (string largo y aleatorio)
- `ABANDONMENT_WINDOW_MINUTES` (opcional, default 30)
- `DB_INIT_KEY` (opcional, recomendado para proteger `db-init`)

### Generar hash SHA-256 de la clave admin

```bash
node -e "console.log(require('node:crypto').createHash('sha256').update('TU_PASSWORD_ADMIN').digest('hex'))"
```

Copias ese output en `ADMIN_PASSWORD_HASH`.

## 3) Inicializar tablas e indices

Despues del deploy, ejecuta un POST al endpoint:

```bash
curl -X POST "https://TU-SITIO.netlify.app/.netlify/functions/db-init" -H "x-init-key: TU_DB_INIT_KEY"
```

Si no usas `DB_INIT_KEY`, podes inicializar usando un token admin valido en `Authorization: Bearer ...`.

## 4) Verificacion local

```bash
npm run check
```

## 5) Diagnostico rapido de conexion DB

Si queres validar rapidamente que la Function puede conectarse a la DB en Netlify:

```bash
curl "https://TU-SITIO.netlify.app/.netlify/functions/db-health"
```

- Respuesta esperada en OK: `{"ok":true,"db":"...","user":"...","server_time":"..."}`
- Si falla conexion/config: status `500` con `{"ok":false,"error":"DB health check failed"}`

## 6) Flujo funcional esperado

- Tienda principal (`/`) sigue igual visualmente.
- Catalogo de productos se intenta cargar desde DB (`catalog-products`) y, si falla, vuelve al catalogo estatico del frontend.
- Estado de tienda se lee desde `store-settings` para bloquear add-to-cart/checkout cuando este cerrada.
- Se trackean eventos server-side: `visit`, `product_select`, `add_to_cart`, `checkout_click`.
- En checkout se crea registro en `orders` con status de intento WhatsApp (`attempted` o `popup_blocked`).
- Admin panel: `/admin.html`.
- Login en `/.netlify/functions/admin-login`.
- Metricas en `/.netlify/functions/admin-metrics`.
- Pedidos recientes en `/.netlify/functions/admin-orders`.
- CRUD productos admin en `/.netlify/functions/admin-products` (GET/POST/DELETE).
- Estado abierto/cerrado admin en `/.netlify/functions/admin-store-settings` (GET/PUT).

## 7) Inicializacion y uso de productos/tienda

Despues de correr `db-init`, se crean automaticamente:

- `products`
- `store_settings` (fila `id=1`)

Luego:

1. Entrar a `/admin.html` y loguearte.
2. En **Estado de la tienda**: activar/desactivar `Tienda abierta` y guardar mensaje de cierre.
3. En **Productos**: agregar productos con categoria/tipo/precio/descripcion.
   - `type=drink` soporta `sizes`.
   - `type=food` soporta `ingredients` (usados como adicionales en el builder).
4. En la tabla de productos: eliminar productos con el boton `Eliminar`.

## 8) Importante sobre WhatsApp

Este stack guarda el intento de envio y la URL generada, pero **no puede confirmar entrega real ni lectura** en WhatsApp sin integrar API oficial de Meta/WhatsApp Business + webhooks.
