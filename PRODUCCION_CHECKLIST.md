# Produccion hoy - Perro Loco

Checklist operativo para lanzar hoy sin romper el flujo comercial actual.

## 1) Pre-lanzamiento (30-45 min)

- [ ] Abrir `index.html` en mobile y desktop y confirmar que carga catalogo, builder y carrito.
- [ ] Validar regla de cremas: si marcas `Sin cremas`, se desmarcan las demas; si marcas otra crema, se desmarca `Sin cremas`.
- [ ] Probar 1 comida y 1 bebida (tamano + estado) y confirmar `Agregar al carrito`.
- [ ] Probar `Vaciar carrito` y confirmar estado vacio sin errores.
- [ ] Probar `Pedir por WhatsApp` con carrito valido y confirmar mensaje con total + metodo de pago.
- [ ] Confirmar bloqueo anti-doble-tap en `Agregar al carrito` y `Pedir por WhatsApp`.
- [ ] Confirmar que no hay errores de sintaxis: `node --check ComidaRapida/script.js`.

## 2) Smoke test de lanzamiento (primeros 10 min)

- [ ] Abrir URL final con `?admin=1` en una pestana privada para monitorear metricas.
- [ ] Ejecutar flujo completo real: visita -> seleccionar producto -> add-to-cart -> click WhatsApp.
- [ ] Verificar en panel admin que suben:
  - `Visitas de sesion`
  - `Productos seleccionados`
  - `Add-to-cart exitosos`
  - `Clicks a WhatsApp`
- [ ] Validar conversion local basica: `whatsapp_click / session_visit`.
- [ ] Exportar JSON desde panel admin y guardar snapshot inicial del dia.

## 3) Monitoreo primera hora (cada 15 min)

- [ ] Revisar conversion local y tendencia de embudo.
- [ ] Si hay muchas selecciones y pocos add-to-cart, revisar friccion en formulario (cantidad, cremas, tamano bebida).
- [ ] Si hay add-to-cart y pocos clicks WhatsApp, revisar copy de cierre o bloqueos de popup.
- [ ] Exportar JSON al minuto 30 y 60 para comparativa.

## 4) Criterios de alerta rapida

- Conversion local < 3% sostenida por 30 min.
- Errores frecuentes al enviar a WhatsApp (popup bloqueado recurrente).
- Carrito con datos invalidos detectados en toasts.

## 5) Respuesta inmediata

- Si se bloquea popup de WhatsApp: usar fallback en misma pestana (ya implementado).
- Si hay datos incompletos en carrito: limpiar carrito, recrear pedido y volver a intentar.
- Si metricas se contaminaron por pruebas: usar `Reset` en panel admin y reiniciar medicion.
