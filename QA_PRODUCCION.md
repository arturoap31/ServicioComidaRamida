# QA pre-produccion y post-deploy

Usar este checklist antes de publicar y repetirlo en los primeros 5-10 minutos luego del deploy.

## Instrucciones rapidas

- Entorno: probar en movil real (Android/iOS) y desktop (Chrome/Edge).
- Red: 4G o "Fast 3G" y Wi-Fi normal.
- Evidencia: screenshot o grabacion corta por caso.
- Estado permitido: `OK` o `FAIL`.

## Checklist critico

### 1) Flujo de conversion (seleccionar -> carrito -> WhatsApp)

**Pasos**
1. Abrir la pagina limpia (sin cache).
2. Elegir categoria con productos.
3. Seleccionar producto de comida.
4. Completar cantidad, cremas y opcionales.
5. Agregar al carrito.
6. Ir al carrito y tocar "Enviar por WhatsApp".

**Resultado esperado**
- El producto entra al carrito sin errores.
- Se abre WhatsApp Web/App con mensaje armado, total y metodo de pago.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 2) Reglas de cremas (incluye "Sin cremas")

**Pasos**
1. Seleccionar producto comida.
2. Marcar "Sin cremas".
3. Verificar que se desmarquen otras cremas.
4. Marcar una crema distinta luego de "Sin cremas".

**Resultado esperado**
- "Sin cremas" es excluyente.
- Al elegir otra crema, "Sin cremas" se desmarca automaticamente.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 3) Bebidas (tamano + estado obligatorio)

**Pasos**
1. Seleccionar bebida.
2. Intentar agregar sin tamano/estado.
3. Completar ambos campos y agregar.

**Resultado esperado**
- Sin datos completos aparece validacion y no agrega.
- Con datos completos agrega correctamente.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 4) Carrito (sumar, restar, eliminar, vaciar)

**Pasos**
1. Agregar al menos 2 items distintos.
2. Subir y bajar cantidad.
3. Eliminar un item.
4. Usar "Vaciar carrito".

**Resultado esperado**
- Totales y contador se recalculan bien.
- No quedan items fantasma ni totales negativos.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 5) Mobile/desktop y paneles

**Pasos**
1. Probar en desktop ancho (>1080px).
2. Probar en mobile (<1080px).
3. Abrir/cerrar drawer de carrito y builder sheet.
4. Rotar pantalla en movil.

**Resultado esperado**
- No se superponen paneles incorrectamente.
- Drawer/sheet abren y cierran sin trabas.
- Al rotar no se rompe el layout.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 6) Teclado movil y foco

**Pasos**
1. En movil, abrir builder y enfocar cantidad/notas.
2. Abrir teclado virtual.
3. Escribir y cambiar entre campos.

**Resultado esperado**
- El campo enfocado queda visible.
- No queda contenido tapado por teclado.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 7) Popups y bloqueos de acciones repetidas

**Pasos**
1. Presionar rapido varias veces "Agregar al carrito".
2. Presionar rapido varias veces "Enviar por WhatsApp".
3. Con bloqueador de popups activo, intentar checkout.

**Resultado esperado**
- No duplica acciones por spam de clicks.
- Si popup bloqueado, aparece aviso claro.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 8) Errores visibles y recuperacion

**Pasos**
1. Intentar agregar con datos invalidos (cantidad 0, bebida incompleta, comida sin cremas).
2. Corregir y volver a intentar.

**Resultado esperado**
- Las validaciones frenan solo la accion invalida.
- Al corregir, el flujo sigue normal.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

### 9) Rendimiento basico

**Pasos**
1. Cargar la pagina en movil con red 4G.
2. Navegar categorias, seleccionar productos y abrir carrito.
3. Revisar que no haya congelamientos perceptibles.

**Resultado esperado**
- Interaccion fluida sin bloqueos notorios.
- Sin errores en consola durante flujo principal.

**Estado**: OK/FAIL  
**Evidencia**: enlace o archivo

## Registro rapido post-deploy (5 minutos)

- URL produccion:  
- Fecha/hora:  
- Responsable:  
- Resultado global: OK/FAIL  
- Incidencias detectadas:  
