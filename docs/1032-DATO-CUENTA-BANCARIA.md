# 1032 — El dato «Cuenta bancaria (IBAN)»

**Título llano:** Comprobar que una cuenta bancaria está bien copiada al escribirla
**Para qué:** que una cifra equivocada se vea en el momento de escribir la cuenta en el asunto, y no cuando el banco devuelve el dinero.
**Partes (tema 1029):** 1) Comprobar que una cuenta bancaria está bien copiada al escribirla (fila 1032) · 2) Preparar el listado para pagar la ayuda de transporte (fila 1033) · 3) Apuntar la transferencia una sola vez para todos (fila 1034)

## Lo que escribió Francisco
Idea 1025: «Sería bueno que desde alguno de los tipos de asunto AITE se pudiera preparar el listado con toda la información de los beneficiarios (incluyendo el número de cuenta) para que Secretaria pueda hacer el pago.»
Durante el diseño (21-dic-2026): «se podría configurar también la comprobación de los digitos de control de la cuenta bancaria en el asunto particular».

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)
- Hay una clase de dato nueva, **«Cuenta bancaria (IBAN)»**, junto a «Importe en euros», «Número» y «Fecha», allí donde se elige la clase de un dato.
- Al escribirla en cualquier sitio de la app se comprueban el largo y los dígitos de control. Si no cuadran, avisa ahí mismo y no se guarda hasta corregirla, como hacen hoy el importe o la fecha:
  - «No es un IBAN completo»;
  - «Un IBAN español tiene 24 caracteres; este tiene N»;
  - «Cuenta mal copiada: no cuadran sus dígitos de control».
- Vale con espacios o sin ellos, en mayúsculas o minúsculas, y también una cuenta extranjera. Se ve siempre en grupos de cuatro: «ES00 0000 0000 0000 0000 0000».
- Al cambiarla, el Registro del asunto dice «Cuenta bancaria cambiada», sin las cifras.
- Dejarla vacía está permitido. La app no pregunta ni dice de quién es la cuenta.
- **«AITE - Cuenta bancaria» pasa a esta clase sola**, sin que nadie tenga que cambiarla. Una cuenta que ya estuviera escrita y mal no se borra: se enseña en ámbar para corregirla.

## Pantalla de prueba
- Aprobada el 21-dic-2026: `docs/pantallas/1029.html` · https://claude.ai/artifact/9yfn6C9uMz33TVas36h5w7 (la comprobación se ve en la tabla; aquí es la misma, en el asunto).

## Qué NO se hace en esta tarea
- La tabla, el PDF y la fecha de la transferencia: filas 1033 y 1034.
- Comprobar quién es el titular: el centro no lo sabe ni lo va a saber.

## Notas técnicas de Claude
- `js/campos-clases.js`: clase `iban` en `CLASES`, `esNueva`, `leer`, `mostrar`, `noEncaja`, `avisoDeAmbar`, `ayudaDeAmbar`, `convertir`, `htmlControl` y `engancharControl`. Ojo: `htmlControl` pone `inputmode="decimal"` a las clases nuevas (el IBAN lleva letras: no), `engancharControl` solo engancha importe y número, y el final de `avisoDeAmbar`/`ayudaDeAmbar` da por hecho que lo demás es una fecha o una cifra. El motivo exacto depende de lo escrito: hace falta una función pura `motivoIban(texto)` y pasar el texto a los avisos; también en todos los que hoy llaman a `avisoDeAmbar(clase)` o `ayudaDeAmbar(clase)`: `DatosDelAsunto.guardar`, `asuntos-editar.js`, `asuntos-nuevo-campos.js`, `campo-desde-el-asunto.js`, `campos-de-hito.js`, `cambiar-dato.js` y `ficha-bloques.js`. `encargos-claude.js` (~179) escribe datos sin validar: que pase por `CamposClases.leer`.
- **La cuenta no se cuela en otros sitios.** Para la clase `iban`: el Registro sin cifras (`cambiar-dato.js` ~167 escribe «de X a Y»; también `campos-unir-plan.js` ~57); fuera del buscador del archivo (`archivo-indice-construir.js` ~82) y de las tablas de `base/` (`base-filas.js` ~107); en «Exportar» sale solo si se marca su columna, nunca de entrada.
- La función pura de validar (la que ya está en la pantalla de prueba, `ibanMal`) la reutilizan las filas 1033 y 1034: no se programa dos veces. Se guarda sin espacios.
- Repasar quién enumera las clases a mano: `grep` de `'importe'` y `'numero'` en `js/` (`Campos.normalizarPropio`, `campos-crear-pasos.js`, `campos-cambiar-*.js`, `exportar-datos.js`: la cuenta sale siempre como texto, nunca como número ni sumada).
- El paso de «AITE - Cuenta bancaria» a la clase nueva: una sola vez por centro, al entrar, como `js/baja-matricula.js` (marca en `_GESTOR`; nunca con `SoloConsulta.activo()` ni con un guardado en marcha). Se busca el campo por su nombre; si no existe, se crea con esta clase.
- Demostración: el campo, con un asunto con la cuenta bien, otro sin ella y otro con una mal copiada guardada de antes. Cuentas inventadas con banco 9999.
- `docs/VOCABULARIO.md`, `js/novedades.js` y `docs/contexto/CAMPOS-Y-TIPOS.md` al día.

## Cómo lo comprueba el segundo revisor
- Al crear o cambiar un dato se puede elegir «Cuenta bancaria (IBAN)».
- En «Datos» de un asunto, una cuenta correcta se guarda y se ve en grupos de cuatro, escrita con espacios o sin ellos.
- Una cifra cambiada, una cuenta corta y un texto cualquiera dan cada uno su aviso y no se guardan; lo que había antes sigue.
- Una cuenta extranjera correcta (GB82 WEST 1234 5698 7654 32) vale. Vaciarla vale.
- Una cuenta mal guardada de antes sale en ámbar y no se pierde.
- Al cambiar una cuenta, el Registro lo dice sin enseñar cifras; buscar la cuenta en «Asuntos cerrados» no encuentra nada.
- El importe, el número y la fecha siguen igual que antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- Lo mira Claude en la app real: en «Datos» de un asunto «AITE - PAGO AL BENEFICIARIO», «AITE - Cuenta bancaria» avisa de una cuenta mal copiada (sin dejar guardado nada).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
