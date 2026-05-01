# Deploy rapido y rollback

Guia corta para publicar hoy sin romper flujo ni identidad visual.

## 1) Deploy (pasos directos)

1. Confirmar que solo hay cambios en `ComidaRapida/`.
2. Ejecutar chequeo de sintaxis JS:
   - `node --check ComidaRapida/script.js`
3. Subir archivos del sitio (al host que uses):
   - `ComidaRapida/index.html`
   - `ComidaRapida/styles.css`
   - `ComidaRapida/script.js`
   - `ComidaRapida/assets/`
4. Invalidar cache/CDN si aplica.
5. Abrir URL publica en ventana privada y validar carga.

## 2) Verificacion 5 minutos post-deploy

Ejecutar este smoke test minimo apenas queda online:

1. Abrir home y verificar render visual correcto (desktop + mobile).
2. Seleccionar comida, agregar al carrito y ver total.
3. Seleccionar bebida con tamano/estado y agregar al carrito.
4. Probar regla de cremas ("Sin cremas" excluyente).
5. Enviar a WhatsApp y confirmar formato del mensaje.
6. Revisar consola del navegador (sin errores bloqueantes).

Si todo da OK, marcar deploy como estable.

## 3) Rollback rapido (si algo falla)

Objetivo: volver al estado estable anterior en menos de 10 minutos.

1. Identificar la ultima version estable (tag, release o backup del hosting).
2. Restaurar exactamente estos artefactos previos:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `assets/` (solo si cambio)
3. Invalidar cache/CDN nuevamente.
4. Repetir smoke test de 5 minutos.
5. Comunicar estado:
   - "Rollback aplicado"
   - hora
   - causa detectada
   - siguiente accion correctiva

## 4) Criterio de rollback inmediato

Aplicar rollback sin dudar si ocurre cualquiera de estos:

- No se puede agregar al carrito en flujo principal.
- WhatsApp no abre o sale mensaje corrupto.
- Regla de cremas o validacion de bebidas falla.
- Error JS bloqueante al cargar.
- Rotura visual severa en mobile o desktop.
