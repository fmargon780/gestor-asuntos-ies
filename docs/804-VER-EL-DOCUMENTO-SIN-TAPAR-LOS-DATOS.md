# 804 — El documento abierto, en una columna central

**Título llano:** Ver un documento sin tapar los datos del asunto
**Para qué:** que al abrir un documento del asunto o de la tarea se sigan viendo las tareas y los datos del asunto.

## Lo que escribió Francisco
(Idea 774, 26-nov-2026, apartada del tema 691; tema 796.)

«Ahora cuando pulsamos un documento del asunto o la tarea se nos abre "dentro" de la app en la parte derecha de la vista. Esto hace que no podamos ver la información que hay en esa parte (incluye la sección Datos). Habría alguna forma de poder sortear esta dificultad?? (Que el documento se viera como un elemento emergente, cambiar la sección datos de lugar al abrir el documento, otra opción que se te ocurra (salte de la caja))»

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)
Francisco, a la propuesta: «Me parece bien».

- Hoy la vista del asunto tiene dos columnas iguales: las tareas a la izquierda y los bloques plegados a la derecha. Al abrir un documento, ocupa toda la columna derecha y tapa los bloques hasta pulsar «← Carpeta».
- **Con un documento abierto, la vista pasa a tres columnas:**
  - a la izquierda, las tareas (o el hito, en los asuntos con hitos), más estrechas;
  - en el centro, el documento, que es la columna más ancha;
  - a la derecha, los cinco bloques de siempre en una columna estrecha, con «Datos» abierto (los demás, como los tenía quien usa la app).
- Vale igual para el visor de PDF e imágenes y para el Word dentro de la app, y se abra desde una tarea, desde «Documentos de la carpeta» o desde el Registro.
- En «Documentos de la carpeta», la fila del documento abierto sale marcada. Pulsar otro documento lo cambia en la columna central, sin cerrar.
- El botón **«← Carpeta» desaparece**: en su lugar, **«Cerrar el documento»**. Al cerrarlo, la vista vuelve a las dos columnas de hoy.
- Un botón **«Solo el documento»** esconde las columnas de los lados y deja el documento a todo el ancho; pulsado otra vez (dice entonces **«Ver tareas y datos»**) vuelven las tres columnas. (Se llama así, y no «Ampliar», porque el visor ya tiene «+» para ampliar la letra.)
- **Pantalla estrecha** (como la del Chromebook): las tareas se pliegan en una tira fina vertical a la izquierda, con la palabra «Tareas». Al pulsarla se abre la columna de tareas por encima del documento, y se vuelve a plegar al pulsar otra vez la tira o fuera de ella. El documento y la columna de la derecha siguen a la vista.
- **Pantalla muy estrecha** (por debajo de la que ya hoy apila las columnas): además, la columna de la derecha se pliega igual, en una tira con la palabra «Datos».
- Lo que no cambia: «Fuera» (abrir en otra pestaña), «+», «−» y «Ancho» del visor siguen igual; fuera de la vista del asunto, el visor sigue siendo la columna de siempre.

## Pantalla de prueba
- Sin pantalla: lo que cambia es dónde se colocan piezas que ya existen, y se mira en la dirección de prueba con datos inventados antes de producción (es una fila grande).

## Qué NO se hace en esta tarea
- Nada de lo que se ve dentro del documento (zoom, firmas, registro).
- Cambiar qué bloques hay o su orden.

## Notas técnicas de Claude
- Hoy: `js/ficha-trabajo-visor.js` mete `#visor-lateral` (js/visor.js) y `#word-visor` (js/word-visor.js) en `#trabajo-der` y esconde `.ficha-plegables` (`css/ficha-tarjetas.css`, `.trabajo-der.con-documento`). Lo nuevo: una columna central propia dentro de `#trabajo-columnas` (por ejemplo `#trabajo-doc`) donde va el panel abierto; `#trabajo-der` deja de esconder los plegables. Con documento: rejilla de tres columnas (orientativo `minmax(260px,0.8fr) minmax(0,1.6fr) minmax(280px,0.8fr)`); el reparto final lo decide Claude Code para que en 1920 px las tres se lean bien.
- Al abrir con documento, `FichaTarjetas` abre «Datos» si estaba plegado, sin tocar lo que el usuario recordaba de los demás.
- Umbrales: tira «Tareas» por debajo de unos 1500 px de ancho útil; tira «Datos» por debajo de 1100 px (el corte que ya usa `css/ficha-tarjetas.css`). Medir la ventana de la ficha, no la pantalla.
- `#visor-volver` y el botón «← Carpeta» de `js/word-visor.js` pasan a decir «Cerrar el documento» (misma función `cerrar`). Repasar `data-ayuda-clave` y los textos de ayuda que nombran «← Carpeta», y `docs/VOCABULARIO.md` (fila de la vista del asunto: añadir «Cerrar el documento», «Solo el documento», «Ver tareas y datos», «Tareas» y «Datos» de las tiras; «← Carpeta» a palabras que no se usan).
- Marca del documento abierto en «Documentos de la carpeta»: una clase en su `.ficha-documento-fila`; se quita al cerrar o al cambiar de documento.
- `soltar()` (al imprimir y al rehacer la ficha) y el `MutationObserver` de `#pantalla-asunto` siguen funcionando con la columna nueva. Repintar los bloques no puede cerrar el documento ni tirar lo escrito (`U.conservandoLoEscrito`).
- Fichero nuevo si hace falta (por debajo de 400 líneas), apuntado en su `js/cargar-piezas-N.js`. Línea en `js/novedades.js`.
- Asuntos con hitos y asuntos sin hitos (`js/asunto-sin-hitos.js`): los dos pintan en `#ficha-guia`, a la izquierda; los dos van igual.

## Cómo lo comprueba el segundo revisor
- En `?demo=1&auto=1`, abrir un asunto y un PDF de «Documentos de la carpeta»: salen tres columnas (tareas, documento en el centro, bloques a la derecha con «Datos» abierto).
- Abrir un documento desde una tarea y desde el Registro: lo mismo.
- Abrir un Word dentro de la app: lo mismo.
- En «Documentos de la carpeta», la fila del abierto está marcada; pulsar otro lo cambia en el centro sin cerrar, y la marca pasa al nuevo.
- No queda ningún botón «← Carpeta»; «Cerrar el documento» vuelve a las dos columnas.
- «Solo el documento» deja el documento a todo el ancho; el botón pasa a decir «Ver tareas y datos» y lo deshace.
- Con la ventana a 1366 px de ancho: las tareas son una tira «Tareas»; al pulsarla se abren encima y se pliegan otra vez.
- Con la ventana a 1000 px: también la columna derecha es una tira «Datos».
- Fuera de un asunto (otra pantalla con documento abierto), el visor es la columna de siempre.
- Lo mismo en un asunto sin hitos (lista de tareas).

## Qué mirar al terminar
- En el instituto, con el monitor ancho: abrir un documento de un asunto real y comprobar que se leen a la vez las tareas, el documento y los datos.
- En el Chromebook: la tira «Tareas».

## Revisión y respuestas durante el trabajo
- (29-nov-2026, Claude Code) Segundo revisor, primera vuelta: RECHAZADA. Dos puntos: (a) un PDF y un Word abiertos a la vez se apilaban en el centro → corregido: abrir uno cierra el otro (con prueba); (b) el adjunto de una nota de directivo del Registro se abre en el lector lateral aparte (`Lector`), que esta fila no toca (la instrucción habla del visor de PDF e imágenes y del Word) → se deja como está y se dice aquí; si Francisco lo quiere también en el centro, es una fila nueva.
- Segunda vuelta (revisor nuevo): APROBADA. Puntos 1, 3, 5, 6, 7, 8, 9 y 10: coincide. Punto 4: coincide con PDF y Word (una imagen no la ha visto: no hay imágenes en la demostración). Punto 2: coincide desde una tarea; desde el bloque «Registro» no lo he podido ver (la demostración no trae documentos que abran el visor desde ahí).
- Lo que la app hace y el texto no pide, visto por los revisores y sin tocar: la barra lateral de la izquierda se encoge sola con un PDF (ya lo hacía) y con un Word se queda ancha, y entonces la columna derecha sale estrecha (el correo del tutor se parte en «Datos»); a 1000 px la cabecera del asunto solapa «← Volver» con la etiqueta del tipo (ya era así con dos columnas apiladas).
- **Revisor aparte en local, 3-dic-2026.** Primera vez: RECHAZADA (en «Datos» el teléfono y el correo salían partidos letra a letra en la columna estrecha; la tira «Tareas» no se plegaba al pulsar dentro de «Datos»). Arreglado solo eso (`css/ficha-tarjetas.css`: una columna de grupos y el valor no se parte; `js/ficha-trabajo-visor.js`: solo cuenta como «dentro» el panel abierto) con dos comprobaciones nuevas en `pruebas/documento-en-columna-central.mjs` (fallan sin el arreglo). Revisor nuevo desde cero: **APROBADA**.
  - Coincide: tres columnas con «Datos» legible (PDF y Word) · documento desde una tarea · fila marcada y cambio sin cerrar · sin «← Carpeta», «Cerrar el documento» · «Solo el documento» a 1920, 1536 y 1366 px · tira «Tareas» (también se pliega al pulsar en «Datos») · tira «Datos» a 1000 px · fuera de un asunto, columna de siempre · asunto sin hitos.
  - No lo he podido ver: el documento abierto desde «Registro» (en la copia sus apuntes son solo texto) y un PDF o Word en un asunto sin hitos (solo hay .txt).
  - Lo que hace la app y el texto no pide: con un PDF abierto el menú de la izquierda se pliega a iconos y con un Word no; la hoja del Word queda recortada en el borde derecho de la columna central y su nombre sale truncado en la cabecera; «Datos» se queda abierto al cerrar el documento. «← Vol» tapado a 1000 px también ocurre sin documento (no es de esta fila).
