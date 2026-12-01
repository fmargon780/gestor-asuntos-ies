# 819 — El logo del centro no aparece en la plantilla

**Título llano:** Que la plantilla enseñe el membrete y avise si no tiene sitio para él
**Para qué:** que lo que se ve en «Ver» sea lo que sale al generar, y que ninguna plantilla se quede sin membrete sin avisar.

## Lo que escribió Francisco
Aviso de soporte (30-nov-2026 13:59, pantalla Herramientas, versión 30-nov-2026 · 13:46):

> En las opciones de esta plantilla he marcado que saliera con el logo del centro. Pero no aparece. ¿Por qué?

Captura: una carta de matrícula («Asunto: Matrícula», «Estimada Sra.: …»), vista en grande, sin membrete arriba y sin el texto `{{MEMBRETE}}`.
Aviso completo: https://drive.google.com/file/d/1kT4TiQu8yJ6sDFodNrmA0VCoxVGelERz/view?usp=drivesdk

## Lo que entendió Claude (acordado con Francisco el 30-nov-2026)
Causa, vista en el código:
- «Ver» en Plantillas (pestaña Word) abre el fichero tal cual (`js/plantillas-pantalla.js`, `ver`): nunca pone el membrete, con o sin logo.
- El membrete solo entra donde el Word tiene el párrafo `{{MEMBRETE}}` (`js/docx-imagen.js`). La plantilla de la captura no lo tiene: tampoco lo llevará al generar.

Lo que verá y hará quien use la app:
- **«Ver» de una plantilla Word** enseña el documento con el membrete puesto (con el logo si la plantilla tiene marcado «Con el logo del centro»; sin él, la derecha en blanco) y con el pie del centro, igual que al generar. Los huecos de datos siguen sin rellenar, como hoy.
- Si el Word **no tiene sitio para el membrete**, «Ver» lo enseña como hoy y arriba del visor sale una línea: «Este Word no tiene sitio para el membrete: no saldrá al generar.»
- En la ventana de la plantilla (la de «Cambiar»), junto a «Con el logo del centro», si el Word no tiene sitio para el membrete sale: «Este Word no tiene sitio para el membrete: no saldrá al generar.» y un botón **«Poner el membrete»**.
- «Poner el membrete» hace en el fichero de la plantilla lo mismo que «Convertir en plantilla» con su casilla «Poner el membrete de la app»: pone el sitio del membrete arriba del todo y quita la cabecera antigua del Word. Antes de tocarlo, manda una copia del Word anterior a la papelera. Al terminar, aviso verde «Membrete puesto en la plantilla.» y la línea y el botón desaparecen.
- Con el Word sí preparado, no sale ninguna línea ni botón nuevo.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Nada en las plantillas de correo.
- No se tocan las plantillas una a una de forma automática: solo con el botón.

## Notas técnicas de Claude
- «Ver»: leer el fichero y pasarlo por `PlantillasDocumento._interno.ponerMembrete(buffer, p)` antes de `WordVisor.abrir({ blob, nombre, soloVer: true })`. Si `ponerMembrete` falla, se enseña el fichero tal cual (como hoy).
- Saber si tiene sitio: el texto de `word/document.xml` o de un `word/header*.xml` contiene `{{MEMBRETE}}` (misma comprobación que `tieneHueco` de `js/docx-pie.js` o la de `js/convertir-en-plantilla.js`, línea del `tieneMembrete`). Sacarlo como función reutilizable (por ejemplo, `Docx.tieneHueco`) si no existe ya.
- «Poner el membrete»: `DocxSustituir.aplicar(buffer, { cambios: [], quitarParrafos: [], sinCabecera: true, membrete: true })`, copia anterior con `Papelera` (como `PlantillasFichero.sustituir`), escribir con `PlantillasDocumento._interno.guardarBlobEnCarpeta`. Respetar `SoloConsulta.activo()` (botón desactivado).
- La comprobación del sitio en la ventana no debe retrasar abrirla: se pinta al llegar.
- Código nuevo en un fichero aparte (`js/plantilla-sitio-membrete.js` o similar), apuntado en su `js/cargar-piezas-N.js`; tope de 400 líneas.
- En la demo: que haya al menos una plantilla Word sin `{{MEMBRETE}}` y una con él, con el logo marcado y un logo guardado, para que el revisor pueda verlo.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. El revisor local de `CLAUDE.md` pasa estos puntos en `?demo=1&auto=1`:
- Herramientas › Plantillas › Word: «Ver» de una plantilla con sitio enseña el membrete arriba, con el logo si está marcado.
- La misma con «Con el logo del centro» desmarcado: membrete sin logo (derecha en blanco).
- «Ver» de una plantilla sin sitio: línea de aviso arriba del visor.
- «Cambiar» de una plantilla sin sitio: línea y botón «Poner el membrete»; al pulsarlo, aviso verde, la línea y el botón desaparecen, y «Ver» ya enseña el membrete.
- «Cambiar» de una plantilla con sitio: sin línea ni botón.
- Generar un documento con la plantilla arreglada: sale el membrete con el logo.

## Qué mirar al terminar
- En la app real, «Ver» de la carta de matrícula: el aviso de que no tiene sitio.
- En su «Cambiar», pulsar «Poner el membrete» y volver a «Ver»: membrete con el logo.

## Revisión y respuestas durante el trabajo
- Revisor local (agente aparte, `?demo=1&auto=1`): APROBADA. Coincide: «Ver» con sitio enseña membrete con logo; sin logo, derecha en blanco; «Ver» sin sitio, línea ámbar; «Cambiar» sin sitio, línea y botón «Poner el membrete» (aviso verde, desaparecen, «Ver» ya lo enseña); «Cambiar» con sitio, nada; generar con la plantilla arreglada, sale el membrete con logo. Consola limpia.
- No lo he podido ver: la publicación en la web real (la red de la sesión bloquea las direcciones); y en la app real, el aviso y el botón con la carta de matrícula de verdad.
- Para ver el logo en la demo hay que añadir `&membrete=1` a la dirección (con logo guardado siempre, `grupo-generar` fallaba por tiempos).
