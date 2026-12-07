# 891 — Que vuelva a pasar la prueba del molde nuevo

**Título llano:** Que vuelva a pasar la prueba del molde nuevo
**Para qué:** que la prueba `molde-nuevo` salga en verde, sin cambiar nada de la app.
Parte del tema «Tanda de arreglos de diciembre» (888). Tarea pequeña.

## Lo que se vio (fila 874)

> Arreglar la prueba `molde-nuevo`: el paso 5a («los cuatro tipos de documento nuevos están y «INFORME» ya no») falla en `main` sin ningún cambio encima.

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)

- No falla la app. La fila 859 añadió a la copia de pruebas una plantilla inventada («Informe de kilómetros»,
  `js/demo/datos-cambiar-campos.js`) con el tipo de documento «INFORME». Como algo sigue usándolo, el molde nuevo
  hace bien en no quitar ese tipo, y el paso 5a ve que sigue.
- Se cambia el tipo de documento de esa plantilla inventada a otro que ya exista y no se borre en el molde
  nuevo (por ejemplo «CERTIFICADO» u «OFICIO»). Nada cambia para quien usa la app.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- No se toca el molde nuevo (`js/molde-nuevo*.js`) ni `docs/787-DATOS.json`.
- No se cambia lo que comprueba la prueba: «INFORME» tiene que desaparecer cuando nada lo usa.

## Notas técnicas de Claude

- `js/demo/datos-cambiar-campos.js`, línea con `tipoDocumento: 'INFORME'`: otro tipo que exista en la demostración.
  Comprobar que la prueba de la fila 859 (`npm test -- cambiar-campos` o la que lleve esos datos) sigue en verde.
- Comprobado por Claude el 7-dic-2026: `npm test -- molde-nuevo` falla solo en 5a, con `[true,true]`.

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- `npm test -- molde-nuevo` y la prueba de la fila 859, en verde.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
