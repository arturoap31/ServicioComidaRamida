# Servicio de Comida Rápida - Perro Loco
[![Ask DeepWiki](https://devin.ai/assets/askdeepwiki.png)](https://deepwiki.com/arturoap31/ServicioComidaRamida)

Este repositorio contiene el código fuente de una aplicación web completa para un negocio de comida rápida, optimizada para la toma de pedidos a través de WhatsApp. La solución incluye un storefront para clientes y un panel de administración integral para la gestión del negocio.

La aplicación está construida con JavaScript vanilla tanto en el frontend como en el backend, utilizando un stack serverless sobre Netlify.

## Arquitectura

El proyecto se divide en dos componentes principales que se comunican a través de una API de funciones serverless:

*   **Storefront (`index.html`, `script.js`):** La interfaz pública para los clientes. Permite a los usuarios explorar el catálogo de productos, personalizar sus pedidos (agregando cremas, adicionales, etc.), gestionar su carrito de compras y finalmente generar un mensaje de pedido pre-formateado para enviar por WhatsApp.

*   **Panel de Administración (`admin.html`, `admin.js`):** Un panel operativo protegido por contraseña para la gestión del negocio. Ofrece métricas en tiempo real, seguimiento de pedidos, reportes de ventas, gestión de productos (CRUD) y control del estado de la tienda (abierta/cerrada).

*   **Backend (`netlify/functions/*.js`):** Un conjunto de funciones serverless de Netlify que actúan como la API. Gestionan la autenticación del administrador, el acceso a la base de datos para productos y pedidos, el cálculo de métricas y la lógica de negocio.

## Características Principales

### Storefront para Clientes
- **Catálogo Dinámico:** Los productos se cargan desde la base de datos, reflejando el menú actual.
- **Constructor de Pedidos Interactivo:** Permite personalizar comidas con cremas y adicionales, y seleccionar tamaño y estado para las bebidas.
- **Carrito de Compras:** Funcionalidad completa para agregar, modificar cantidad y eliminar productos del pedido.
- **Checkout por WhatsApp:** Genera un mensaje de WhatsApp detallado con el pedido completo, el total y la información de pago, listo para ser enviado.
- **Estado de la Tienda en Tiempo Real:** Muestra una notificación si la tienda está cerrada y deshabilita la toma de pedidos.

### Panel de Administración
- **Autenticación Segura:** Acceso protegido por usuario y contraseña con autenticación basada en JWT.
- **Dashboard de Métricas:** Visualización de métricas de conversión clave: visitas, selecciones de productos, "agregar al carrito" y clics a WhatsApp.
- **Gestión de Pedidos en Vivo:** Un stream en tiempo real actualiza la lista de pedidos entrantes. Permite ver detalles y actualizar el estado de cada pedido (e.g., `nuevo`, `en preparación`, `entregado`).
- **Gestión de Productos (CRUD):** Creación, edición y eliminación de productos del menú directamente desde el panel.
- **Control de Estado de la Tienda:** Permite abrir o cerrar la tienda y configurar un mensaje personalizado para cuando está cerrada.
- **Reportes de Ventas:** Analítica sobre pedidos registrados, incluyendo ventas por día y los productos más vendidos.
- **Generación de Facturas:** Crea una vista imprimible de la factura para cualquier pedido registrado.

## Tech Stack
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Netlify Functions (Node.js, Serverless)
- **Base de Datos:** PostgreSQL (a través de la integración de Netlify DB con Neon)
- **Autenticación:** JSON Web Tokens (JWT) para el panel de administración
- **Alojamiento y Despliegue:** Netlify

## Puesta en Marcha

Para desplegar y ejecutar tu propia instancia de este proyecto, sigue estos pasos:

### 1. Prerrequisitos
- Cuenta de Netlify
- Git y Node.js instalados localmente
- Netlify CLI (`npm install netlify-cli -g`)

### 2. Instalación
1.  Clona el repositorio:
    ```bash
    git clone https://github.com/arturoap31/ServicioComidaRamida.git
    cd ServicioComidaRamida
    ```

2.  Instala las dependencias:
    ```bash
    npm install
    ```

### 3. Configuración de Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto (basado en `.env.example`) o configura estas variables directamente en la UI de tu sitio de Netlify:

-   `NETLIFY_DATABASE_URL`: La URL de conexión a tu base de datos PostgreSQL de Neon.
-   `ADMIN_USERNAME`: El nombre de usuario para el panel de administración.
-   `ADMIN_PASSWORD_HASH`: El hash SHA-256 de la contraseña del administrador. Puedes generarlo con:
    ```bash
    node -e "console.log(require('node:crypto').createHash('sha256').update('TU_PASSWORD_AQUI').digest('hex'))"
    ```
-   `ADMIN_JWT_SECRET`: Una cadena larga y aleatoria para firmar los tokens JWT.
-   `DB_INIT_KEY`: (Opcional, pero recomendado) Una clave secreta para proteger el endpoint de inicialización de la base de datos.
-   `ABANDONMENT_WINDOW_MINUTES`: (Opcional) El tiempo en minutos para considerar una sesión como abandonada (default: 30).

### 4. Despliegue e Inicialización
1.  Despliega el sitio en Netlify. Puedes hacerlo usando `netlify link` y `netlify deploy --prod` o conectando tu repositorio Git en la UI de Netlify.

2.  Una vez desplegado, inicializa el esquema de la base de datos ejecutando una petición POST al siguiente endpoint desde tu terminal:
    ```bash
    curl -X POST "https://TU-SITIO.netlify.app/.netlify/functions/db-init" \
         -H "x-init-key: TU_DB_INIT_KEY"
    ```
    (Reemplaza `TU-SITIO` y `TU_DB_INIT_KEY` con tus valores).

3.  ¡Listo! Accede a tu sitio y navega a `/admin.html` para empezar a gestionar tu tienda.