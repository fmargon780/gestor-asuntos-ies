# 902 — Hueco para el sello, sin pulsar nada

**Título llano:** Que la app deje sola el sitio del sello de registro
**Para qué:** que el sello de Séneca no vuelva a caer encima del texto, sin tener que acordarse de pulsar «Ajustar tamaño».
**Partes:** tema «Registrar en Séneca con menos trabajo»: (1) esta; (2) el robot de Séneca (fila 903).

## Lo que escribió Francisco
Fila 879 (5-dic-2026, al diseñar la guía de COMPRA): «Avisar, al abrir un PDF para registrarlo, de que el texto ocupa la esquina donde Séneca pone el sello (arriba a la derecha en el registro de entrada; arriba a la izquierda en el de salida) y ofrecer «Ajustar tamaño» (o hacerlo solo, a elegir); vale para todo tipo de asunto con registro de entrada».
7-dic-2026: «¿Por qué no automatizar el proceso de ajuste del tamaño para el sellado?». «No es lo mismo los documentos que nos llegan que los que emitimos. Los que nos llegan normalmente no necesitan la firma de nadie del centro, a no ser que dicha firma se use como conformidad (las facturas). En los de salida es habitual que vayan firmados por alguien del equipo directivo y el registro sería posterior». «Séneca ajusta el tamaño de los documentos para la firma en la parte inferior, no para el sellado del registro».

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)
- **Una sola regla:** la primera vez que el PDF de un papel va a una firma o a un registro (lo que ocurra antes), la app mira si hay algo en el sitio del sello y, si lo hay, hace el hueco ella sola. Después ya no lo vuelve a tocar.
- Por eso se mira en dos momentos: al pulsar «Poner a la firma» y al pulsar «Registrar» (en la tarea del papel y en «Registrar» del documento). Si al registrar el PDF ya trae firma electrónica, no se toca.
- **El sitio del sello:** arriba a la derecha si toca registro de entrada; arriba a la izquierda si toca de salida; lo dice el recorrido del tipo de documento. Si el recorrido lleva los dos registros («nos llega y lo devolvemos resuelto»), los dos lados. Alto: la medida «Hueco para el sello de registro» de Ajustes, la que ya usa «Ajustar tamaño».
- **Solo arriba.** Abajo no se hace nada solo: la bandeja de firmas de Séneca ya deja sitio para la firma. «Ajustar tamaño» sigue como está, con su hueco de abajo, para quien lo quiera a mano.
- Si hace el hueco: aviso verde «He hecho hueco para el sello» y el original sin tocar va a versiones previas.
- Si el sitio está libre: nada, ni aviso.
- Si el PDF lleva firma electrónica y el sitio está ocupado: no se toca y sale aviso ámbar «El texto pisa el sitio del sello, pero el PDF lleva firma electrónica y no se puede cambiar». El registro sigue igual.
- Si el hueco no cabe en la hoja: aviso ámbar con el mismo motivo que hoy da «Ajustar tamaño», y se sigue sin tocar.
- Nada de esto impide poner a la firma ni registrar: si falla, aviso ámbar y el paso sigue.
- Word y otros ficheros: nada (solo PDF).

## Pantalla de prueba
- Sin pantalla: lo nuevo son dos avisos, descritos arriba.

## Qué NO se hace en esta tarea
- La firma de un profesor después del registro de salida, como acuse de recibo (fila 904, IDEA).
- El robot que rellena el asiento de Séneca (fila 903).

## Notas técnicas de Claude
- Detectar «algo escrito»: la misma comprobación de píxeles que `todoLibre` de `js/preparar-documento.js`, limitada al rectángulo del lado que toca (mitad derecha o izquierda de la hoja, de arriba hasta la medida de Ajustes, `App.MARGENES_PDF_POR_DEFECTO`/Ajustes `arribaCm`). Sacarla a una función que usen las dos sin copiar código. Página a página, con su `/Rotate`.
- Hacer el hueco: `PdfMargenes.conHueco(bytes, arribaCm, 0)`. Firma: `PdfMargenes.pareceFirmado`. Error `HuecoNoCabe`: aviso ámbar.
- Momentos: `TareaPapel.ponerAFirma` (`js/tarea-papel.js`) antes de apuntar la espera; `registrar` de `js/tarea-papel-pintar.js` antes de copiar la ruta; «Registrar» de `js/ficha-documentos-fila.js` y de `js/hitos-documento-menu.js`. El PDF del papel se busca como ya hace `registrar` (por su número).
- «Primera vez»: apuntar en el documento del papel (`papelDocDe`) que ya se miró (`selloMirado`), para no volver a tocarlo; un PDF con firma nunca se toca aunque no esté apuntado.
- El original a versiones previas con `VersionesPrevias.mover`, como hace `js/registro.js`. Escribir pasa por `SoloConsulta.activo()`.
- Fichero nuevo `js/hueco-sello-solo.js` (menos de 400 líneas), apuntado en su `js/cargar-piezas-N.js`. Línea en `js/novedades.js`.
- Demo: añadir a los datos de la demo un PDF con texto arriba a la derecha, otro arriba a la izquierda, uno firmado con texto arriba y uno con el sitio libre (`docs/CASOS-DE-PRUEBA.md`).

## Cómo lo comprueba el segundo revisor
1. Papel de salida con PDF que tiene texto arriba a la izquierda: «Poner a la firma» → aviso verde «He hecho hueco para el sello»; el PDF queda con la franja de arriba libre y el original en versiones previas.
2. Ese mismo papel, al pulsar después «Registrar»: no vuelve a tocarlo ni avisa.
3. Papel que llega (registro de entrada) con texto arriba a la derecha: «Registrar» → hueco hecho y aviso verde; se sigue copiando la ruta como siempre.
4. PDF con texto solo arriba a la izquierda en un registro de entrada: no se toca y no hay aviso.
5. PDF con el sitio libre: ni se toca ni hay aviso, en los dos momentos.
6. PDF con firma electrónica y texto en el sitio: aviso ámbar con su frase, el fichero no cambia ni un byte y el paso sigue.
7. «Registrar» desde el documento (ficha y mesa del hito): mismo comportamiento que 3.
8. Un Word no recibe nada.
9. «Ajustar tamaño» sigue igual (sus pruebas pasan sin cambios).
10. En solo consulta no se escribe nada.

## Qué mirar al terminar
- En la demo, poner a la firma un papel de salida con membrete arriba a la izquierda y ver el aviso verde y la franja libre.
- Registrar un papel que llega con texto arriba a la derecha y ver lo mismo.
- [SOLO FRANCISCO] Con un papel real, subirlo a Séneca y ver que el sello cae en el hueco.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 7-dic-2026, revisor (1.ª vuelta): **APROBADA**. Puntos 1 a 6 y 8, 9 y 3 fijas: coincide. Punto 7: coincide en la ficha; la mesa del hito no la pudo ver (sin tarea «Registrar» en el asunto de prueba): lo cubre `pruebas/hueco-sello-solo.mjs`, punto 24. Punto 10 (solo consulta): no lo he podido ver por la pantalla (no hay modo de activarlo); lo cubre la prueba, punto 18. Con OFICIO sin estar en la lista de tipos de la demo salía un aviso rojo ajeno y el cuadro no abría: arreglado en los datos de demo.
- Hecho: «Registrar» desde la ventana de Documentos (`js/documentos.js`) no se toca (la instrucción nombra solo ficha y mesa del hito, y las tareas de papel).
- Aparte (no es de esta fila): en la columna «Le toca a» de Inicio sale «Interesado», palabra de «No usar» en `docs/VOCABULARIO.md`.
