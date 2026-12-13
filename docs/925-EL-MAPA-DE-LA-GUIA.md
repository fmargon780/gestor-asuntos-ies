# 925 — El mapa de la guía

**Título llano:** Ver el mapa de la guía mientras se escribe
**Para qué:** que con varias variantes en un trámite se vea de un vistazo qué camino sigue cada caso.
**Partes (tema 921):** 1) El interruptor «Guía» en el asunto (fila 922) · 2) La tarea con su ayuda (fila 923) · 3) «Cuándo se hace» desde el asunto, con buscador de datos (fila 924) · 4) El mapa de la guía (fila 925) · 5) Retirar la guía propuesta por Claude (fila 926)

## Lo que escribió Francisco
«Para configurar es más sencillo, para visualizar no. Ya hemos construido mapas de los hitos y tareas, ¿no podríamos plantearnos crear algo más visual aquí? ¿Que a medida que se vayan configurando las tareas se vaya viendo su mapa?»
(Todo lo que dijo, en `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`.)

## Lo que entendió Claude (acordado con Francisco el 11-dic-2026)
- Con «Guía» encendido, a la derecha de la lista, en el sitio de los cinco bloques (que vuelven al apagarlo), sale **«Mapa de la guía de <TIPO>»**, con la línea «Se dibuja solo con lo que hay a la izquierda. Pulsa una caja para ir a su tarea.»
- Las tareas de «Siempre» van en una columna, de arriba abajo, unidas por una raya. Donde hay tareas seguidas con «Solo si» sobre un mismo dato, el dibujo se abre en un recuadro con el nombre del dato y **una columna por cada valor**, con el valor encima; después vuelve a una columna. Una tarea que vale para dos valores contiguos ocupa el ancho de las dos columnas.
- Cada caja lleva la frase y, debajo, en pequeño, el resumen de su ayuda o «solo texto». Borde continuo: tiene ayuda (o papel). Borde de rayas: solo texto. Resaltada: le toca a este asunto. En gris: no le toca. En amarillo: depende de un dato sin rellenar. En verde con «✓»: hecha. La leyenda va debajo.
- El mapa se vuelve a dibujar al momento con cada cambio de la lista. Pulsar una caja marca su tarea en la lista y la trae a la vista.
- Las tareas «solo aquí» no salen en el mapa.
- Si una tarea depende de dos datos, va en la columna del primero y la segunda condición se escribe dentro de su caja.
- Si la pantalla es estrecha, el mapa va debajo de la lista.
- El mismo mapa sale en la pantalla grande de la guía, sin camino resaltado, y **allí desaparece «Ver la guía para»**. El mapa de las guías con hitos («Ver mapa») no cambia.

## Pantalla de prueba
- Aprobada el 11-dic-2026: `docs/pantallas/921.html` · https://claude.ai/artifact/DbSrt4h6Po3iPMBUyjeBPc
- De la pantalla, esta fila hace el recuadro del mapa entero.

## Casos
- Casos 1 y 8 del tema.
- Guía sin ninguna condición: una sola columna.
- Una tarea «Solo si» con los dos valores marcados entre dos columnas: una caja a todo el ancho del recuadro.

## Qué NO se hace en esta tarea
- Arrastrar cajas en el mapa o escribir en él: el mapa es solo para ver y para ir a la tarea.
- El mapa de los asuntos con hitos.

## Notas técnicas de Claude
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md` entero y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- Lo nuevo se añade, no sustituye: un asunto con hitos, y un asunto de lista de tareas con el interruptor apagado, se ven y funcionan como hoy. Las tareas con papel y recorrido siguen igual.
- Cambios quirúrgicos; ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`; una sola tanda de pruebas al final. Colores, letras y botones, los de la app: la pantalla de prueba solo dice qué hay y dónde va.
- Depende de las filas 922 y 924 (y enseña el resumen de la ayuda de la 923, de la que también depende).
- Función pura que convierte la guía (y, si se le pasa, el asunto) en el HTML del mapa, en un fichero nuevo; mirar cómo lo hizo `js/guias-mapa.js` con HTML y CSS, sin librerías, y que funcione en la copia sin internet. La de la pantalla de prueba (`mapa()` en `docs/pantallas/921.html`) sirve de guía.
- Quitar «Ver la guía para» de `js/guia-sin-hitos-mapa.js` (el recorrido bajo el papel se queda) y poner el mapa en `js/guia-sin-hitos.js`.
- Decidir si una tarea sale: la misma regla del asunto (`js/solo-si.js`), con las `ademas`.
- Demostración y `docs/CASOS-DE-PRUEBA.md`: añadir lo necesario para ver cada caso. Línea en `js/novedades.js`. Poner al día el hijo de `docs/contexto/` que toque.

## Cómo lo comprueba el segundo revisor
- Con «Guía» encendido sale el mapa a la derecha y los cinco bloques no; al apagarlo, vuelven.
- Una guía con dos casos se dibuja con una columna por valor y vuelve a una columna.
- Cada caja enseña frase y ayuda; rayas si es solo texto; gris, amarillo, verde y resaltado según el asunto.
- Cambiar una frase, una condición o el orden cambia el mapa al momento.
- Pulsar una caja marca su tarea en la lista.
- En la pantalla grande sale el mapa y ya no «Ver la guía para».
- En una ventana estrecha el mapa baja debajo de la lista.
- Un asunto con hitos, y uno de lista de tareas con «Guía» apagado, están como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- Con `?demo=1&auto=1&aula=1`, encender «Guía» en «Gil Ortega, Rocío» (CERT. MATRICULA CASOS) y cambiar su «Clase de certificado».

## Revisión y respuestas durante el trabajo
- (12-dic-2026) Revisor APROBADA a la primera, en local: los 8 puntos y el 9 (nada de más) BIEN. No probó entrar por Ajustes › Tipos de asunto (sí por «⋯» › «Cambiar la guía…»). En la pantalla grande el mapa queda debajo del formulario de la tarea.
- Dato de la demostración: «Clase de certificado» (no «Qué certificado pide»).
