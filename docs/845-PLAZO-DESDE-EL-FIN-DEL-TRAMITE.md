# 845 — El plazo de conservación cuenta desde el fin del trámite

**Título llano:** El plazo para conservar un asunto cerrado empieza cuando termina el trámite
**Para qué:** que los años de conservación cuenten desde el fin real del trámite, como hacen las
tablas de la Junta, y que la app no deje eliminar un asunto sin la autorización que pide la ley.

## Lo que escribió Francisco

Idea 675 (15-nov-2026): «no creo que sea algo oficial el día en que un administrativo de un
instituto quiera dar a un botón de cierre en una app que ha montado para él mismo y su compañero.
Así que la fecha de fin de la tramitación debe ser otra.»

Tema 688: «Plazo de conservación de los asuntos cerrados. Para qué: que el plazo para conservar un
asunto cuente desde el fin real del trámite y no desde el día en que se cierra en la app.»

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)

**Lo que dice la norma** (estudiado el 3-dic-2026):
- Las tablas de valoración de la Comisión Andaluza de Valoración de Documentos cuentan los años
  «desde el final de la tramitación administrativa» (por ejemplo, la tabla 5).
- No se puede eliminar ningún documento público sin tabla de valoración aprobada para su serie y,
  con tabla, solo tras una propuesta de eliminación autorizada por la Comisión (Ley 7/2011, de 3 de
  noviembre, art. 18; Orden de 7 de julio de 2000).
- En la lista de series con tabla aprobada de la Junta (Cuadro de Clasificación Funcional, anexo I,
  dic-2024) no aparecen admisión, matrícula, títulos, disciplina ni accidentes del alumnado.

**Lo que verá y hará quien use la app:**

1. **«Fin del trámite» en cada asunto cerrado.** Al pulsar «Cerrar el asunto», la app apunta sola
   el «Fin del trámite»: el día más reciente de entre estos, en los documentos del asunto:
   - el día en que se envió un papel (lo apuntado en «Enviado»);
   - la fecha de registro de un documento;
   - la fecha de un documento.
   Si el asunto no tiene ningún documento con fecha, el día del cierre.
2. En la ficha del asunto cerrado, junto a «Cerrado el …», sale «Fin del trámite: dd/mm/aaaa»,
   con un botón de lápiz para corregirlo (cuadro con un campo de fecha y «Guardar»). Corregido a
   mano, queda así aunque cambien los documentos, y la ficha dice «(corregido)».
3. Al reabrir un asunto y volver a cerrarlo, el «Fin del trámite» se calcula de nuevo, salvo que
   estuviera corregido a mano.
4. **Los asuntos ya cerrados** reciben su «Fin del trámite» calculado igual, a partir de sus
   documentos, sin que nadie pulse nada. Sin documentos con fecha, el de su cierre (y si tampoco
   lo hay, la fecha del nombre de la carpeta, marcada «aprox.», como hoy).
5. **En los Ajustes de cada tipo de asunto**, el dato pasa a decir: «Conservar ___ años desde el
   fin del trámite» y, al lado, «Tabla de valoración: ___» (un código corto, por ejemplo «TV 23»).
   La nota de debajo dice: «Sin tabla de valoración aprobada, los asuntos de este tipo no se pueden
   eliminar y no avisa nunca.» Se queda el enlace a las tablas de la Junta.
6. **Solo avisan los tipos con años y con tabla.** Un tipo con años y sin tabla no avisa nunca.
7. **El aviso de Ajustes › Problemas** («N asuntos han cumplido su plazo de conservación») lista
   cada asunto con su tipo, su «Fin del trámite», su tabla y el plazo cumplido. Lleva la frase:
   «Para eliminarlos hace falta la autorización de la Comisión Andaluza de Valoración de
   Documentos.»
8. **Desaparece «Mandar a la papelera»** de ese aviso.
9. **Botón nuevo «Eliminar con autorización…»** (con uno o varios elegidos): un cuadro pide el día
   de la autorización y su número o referencia (los dos obligatorios). Al aceptar, los manda a la
   papelera como hacía antes el botón quitado, y apunta en cada ficha la autorización (día y
   referencia). En la papelera, esos asuntos dicen «Eliminación autorizada el dd/mm/aaaa · <ref>».
10. **«Conservar más tiempo…»** se queda como está.
11. El aviso ámbar al entrar («N asuntos del ARCHIVO han cumplido su plazo…») sigue, contando solo
    los de tipos con tabla.

## Pantalla de prueba

- No se pidió: son una fecha, un dato del tipo y un aviso; lo que se verá está arriba.

## Qué NO se hace en esta tarea

- Preparar desde la app la lista de asuntos para pedir la autorización a la Comisión (Francisco lo
  dejó fuera: solo si un día la piden).
- Rellenar las tablas de cada tipo: lo hace Francisco en Ajustes cuando las tenga.
- No cambia nada de cerrar el asunto ni de la carpeta ARCHIVO.

## Notas técnicas de Claude

- Ficheros: `js/conservacion.js` (cálculo, fila del tipo, tarjeta), `js/problemas-textos.js`
  (textos y botones de la tarjeta), `js/asuntos-archivar.js` (al cerrar), `js/archivo-indice-construir.js`
  (entrada del índice), la pieza de la ficha que enseña «Cerrado el …», `js/papelera.js`
  (`mandarArchivado` con la autorización). `js/conservacion.js` tiene 250 líneas: lo nuevo, en
  `js/conservacion-fin-tramite.js` (cálculo puro y cuadro de corregir), apuntado en su lista
  `js/cargar-piezas-N.js`.
- Dato en la ficha: `finTramite` (AAAA-MM-DD) y `finTramiteAMano: true` si se corrigió. En el tipo:
  `tablaValoracion` (texto corto). En la ficha eliminada: `eliminacionAutorizada: { dia, ref, quien }`.
- Cálculo (función pura, con prueba): máximo de `documentos[n].enviado.cuando`,
  `documentos[n].registros[].fecha` y `documentos[n].fecha` (las tres en AAAA-MM-DD; normalizar si
  alguna viene en otro formato); sin ninguna, `cerradoEl` (10 primeros caracteres); sin él, la del
  nombre (aproximada). Fechas posteriores al cierre no cuentan (las corrige la persona a mano).
- `plazoDe` usa `finTramite` en lugar de `archivadoEl`; si una entrada del índice no lo trae, se
  calcula de la ficha. El índice guarda `finTramite` como guarda hoy `archivadoEl`, sin subir su
  versión. Los ya cerrados se ponen al día con una pasada de fondo única por ordenador (mira
  `SoloConsulta.activo()`, escribe por `ColaGuardado` / `FichaArchivo`, sin tocar nada con un
  guardado en marcha).
- `cumplidos` deja fuera los tipos sin `tablaValoracion`.
- Línea en `js/novedades.js`. Casos en la demostración grande: un tipo con años y tabla con un
  asunto cumplido (fin del trámite anterior al cierre), uno con años y sin tabla, y un asunto sin
  documentos con fecha.
- Prueba nueva `pruebas/plazo-fin-tramite.mjs`; poner al día `pruebas/plazo-de-conservacion.mjs`.
- Al terminar: `docs/PLAZO-DE-CONSERVACION.md` (sustituir lo de «después de archivar» y la
  papelera), `docs/contexto/ASUNTOS-ARCHIVO.md`, `docs/VOCABULARIO.md` («Fin del trámite»).

## Cómo lo comprueba el segundo revisor

- Cerrar un asunto de la demostración con documentos enviados o registrados: la ficha dice «Fin
  del trámite» con el día del último envío o registro, no el de hoy.
- Cerrar uno sin documentos con fecha: «Fin del trámite» es el día del cierre.
- Corregir el «Fin del trámite» con el lápiz: sale la fecha nueva y «(corregido)»; reabrir y
  volver a cerrar: sigue la corregida.
- Reabrir y volver a cerrar uno sin corregir: se calcula de nuevo.
- Ajustes de un tipo: «Conservar ___ años desde el fin del trámite», «Tabla de valoración» y la
  nota nueva.
- Ajustes › Problemas: sale la tarjeta solo con asuntos de tipos con tabla; cada línea con tipo,
  fin del trámite, tabla y plazo; la frase de la autorización; no hay «Mandar a la papelera».
- Un tipo con años y sin tabla: sus asuntos no salen nunca.
- «Eliminar con autorización…» sin día o sin referencia: no deja aceptar. Con los dos: el asunto
  va a la papelera y allí dice «Eliminación autorizada el …».
- «Conservar más tiempo…» sigue funcionando.

## Qué mirar al terminar

- Claude (con Chrome, en la demostración): todo lo del revisor.
- Francisco, en la app real: abrir tres o cuatro asuntos cerrados y mirar que su «Fin del
  trámite» es el día en que de verdad terminó cada trámite. `[solo en: la app real]`

## Revisión y respuestas durante el trabajo

- (6-dic-2026) Segundo revisor en local (`?demo=1&auto=1&plazo=1`, datos de `js/demo/datos-plazo-conservacion.js`): APROBADA a la primera, 11 puntos y 3 fijas, 0 MAL. Visto: fin del trámite con envío/registro, sin documentos, lápiz y «(corregido)» que sobrevive a reabrir y cerrar, recálculo en el no corregido, pasada de fondo en los cuatro de prueba, ajustes del tipo, tarjeta de Problemas (solo tipos con tabla, sin «Mandar a la papelera»), «Eliminar con autorización…» (día y referencia obligatorios; la papelera lo dice), «Conservar más tiempo…» y poner tabla a un tipo.
- Decisión de la sesión: «Cerrado el … · Fin del trámite: …» va en una línea bajo la cabecera de la ficha del asunto cerrado (la fila «Datos» está plegada y no había «Cerrado el» en ninguna parte).
- Aviso del revisor, no reproducido: una vez la tarjeta de Problemas no salió tras muchos cierres y reaperturas (parece recarga de la copia).
- Pruebas: `plazo-fin-tramite` nueva; `plazo-de-conservacion` puesta al día; tanda de lo tocado en verde (`ficha-carpeta-vigilar` pasó al segundo intento). Demo solo con `&plazo=1` (si no, rompe `problemas`).
