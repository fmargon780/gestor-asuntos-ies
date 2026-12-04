# 838 — La ventana de elegir un campo, más clara

**Título llano:** La ventana de elegir un campo, más clara
**Para qué:** encontrar enseguida el campo que ya existe, entender qué es cada uno y no crear otro repetido para lo mismo.
**Partes:** primera de tres del tema «Los campos de las plantillas, fáciles de usar»: 1) la ventana de elegir un campo, más clara; 2) poner un campo en el Word con un clic; 3) el tipo y el asunto ven solos los datos de sus plantillas. Después, aparte, «Poner en orden los campos que ya hay» (fila 841).

## Lo que escribió Francisco
Aviso de soporte del 1-dic-2026 (fila 821), tal cual:

> El sistema de asignación y creación y/o uso de campos es un verdadero galimatías.
> Tenemos que hacer una mejora muy importante en la usabilidad de esto, porque si no, no conseguiremos agilizar el trabajo con las plantillas, que es a mi parecer el recurso más imporante de esta aplicación.

En el diseño, el 3-dic-2026:

> Ahora el gran problema. La cantidad de nombres de campos que hay y que habrá. ¿Hay algún sistema para que podamos localizar y comprender los que ya existen, evitando así posibles duplicados para lo mismo? Cuando creamos un nuevo campo o dato, el campo De qué trata es útil. Son suficientes los elementos actuales de ese campo?

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)
- **Una sola ventana** para elegir o crear un campo, desde cualquier sitio: la plantilla de Word, la de correo y Séneca, el tipo de asunto y el asunto. Es la ventana «Elegir un campo» de hoy, cambiada así. Sigue sin ser solo un buscador (decidido el 5-nov-2026, fila 528).
- **Grupos nuevos («De qué trata»)**, en este orden: De este tipo, Persona, Tutores, Asunto, Documento, Fechas, Centro, Firmantes y Del trámite.
  - **De este tipo:** los campos que ya usan las plantillas del tipo del asunto o de la plantilla. La ventana se abre siempre por este grupo. Sin tipo (una plantilla suelta), se abre por Persona.
  - **Asunto:** solo lo del propio asunto (número, tipo, año académico, descripción, plazo, quién lo pide, por qué vía, estado).
  - **Documento:** lo del documento (tipo, número, fecha, registro de Séneca y su fecha, quién lo recibe).
  - **Fechas:** fecha de hoy, en números y en letra, y «Lugar y fecha, en letra».
  - **Del trámite:** los datos propios de un trámite (los que creáis vosotros: importe de una tasa, hora de salida de una excursión…). Va por **materias**, cada una con su rótulo dentro del grupo. Las materias de partida: Actividades extraescolares, Certificados, Compras y facturas, Convivencia, Matrícula. Un campo de «Del trámite» sin materia sale bajo el rótulo «Sin materia».
- **Cada campo dice qué es:** una línea, «Qué es», debajo de su nombre en la ventana, junto a su ejemplo y su origen (como hoy).
- **El buscador** busca en todos los grupos a la vez, por el nombre, por «Qué es», por la materia y por la tabla y la columna de origen (como hoy). Sin distinguir tildes ni mayúsculas.
- **Crear desde la ventana.** Si lo escrito en el buscador no es el nombre de un campo que exista, la última línea de resultados dice «+ Crear «<lo escrito>»». Al pulsarla:
  1. **Si el nombre es una sola palabra genérica** (Importe, Fecha, Nombre, Número, Hora, Lugar, Motivo, Cantidad, Total, Dato, Día), sale «“<nombre>” de qué»: «Un nombre de una sola palabra sirve para muchas cosas. Di de qué es: «<nombre> de …».», con la casilla del nombre y «Seguir». No se sigue mientras siga siendo una sola palabra.
  2. **Si hay campos parecidos** (que comparten con el nombre alguna palabra de cuatro letras o más, sin contar «del», «para» y parecidas, en su nombre o en su «Qué es»), sale «¿Es alguno de estos?», con esos campos para pulsarlos y elegirlos, y el botón «No, es otro: crear «<nombre>»». También «← Volver».
  3. **El campo nuevo** pide: Nombre (ya escrito), **Qué es** (obligatorio: sin él, aviso ámbar «Escribe en una línea qué es: así otros lo encuentran y no lo repiten.»), la clase (Texto, Lista cerrada con sus opciones, Fecha, Importe en euros, Número), «De qué trata» (los grupos, sin «De este tipo»; de entrada, «Del trámite») y, si es «Del trámite», la materia. Debajo: «Se escribe en cada asunto. Queda en la lista para todas las plantillas.» Botón «Crear y poner» (o «Crear y añadir» donde se añade un dato). Si el nombre ya existe, aviso ámbar y no se crea.
- **Crear un campo a partir de otros** ya no se ofrece en esta ventana. Al pie, solo el texto «Crear un campo a partir de otros: Ajustes › El centro › Campos». «+ Campo manual nuevo» del pie también desaparece: se crea escribiendo en el buscador.
- **«Los más usados en este tipo»** (las pastillas de arriba) desaparece: lo sustituye el grupo «De este tipo».
- **Ajustes › El centro › Campos** (la lista de todos los campos): enseña y deja cambiar el «Qué es», el grupo y la materia de cada campo. Las materias se crean, cambian de nombre y se quitan ahí mismo («Materias de «Del trámite»»); una materia con campos no se quita. Es el único sitio donde se crean materias. Su «+ Campo manual nuevo» pasa por los mismos pasos 1 a 3. «Crear a partir de otros» sigue ahí como hoy.
- Los campos que ya existen conservan su grupo hasta que se pongan en orden (fila 841); su «Qué es» sale vacío.

## Pantalla de prueba
- Aprobada el 3-dic-2026: `docs/pantallas/822.html` · https://claude.ai/artifact/W2UTFG2DTbAo1RBPfMnycn
- Es la misma para las filas 838, 839 y 840. Esta fila programa la ventana (todas las pestañas la usan) y Ajustes › Campos. Sus datos son inventados.

## Qué NO se hace en esta tarea
- Poner un campo en el Word pulsando en un sitio: fila 839.
- La lista de datos del tipo y del asunto: fila 840.
- Repartir en los grupos nuevos y escribir el «Qué es» de los campos que ya existen: fila 841.

## Notas técnicas de Claude
- Ventana: `js/campos-elegir.js` (la usan `huecos-buscador.js`, `campo-elegir-en-asunto.js`, `datos-de-la-tarea.js`, `guias-guion-editor.js`, `tarea-copiar-editor.js`). Lista y búsqueda: `js/campos-lista.js` (`GRUPOS`, `buscar`, `reunir`). Lista de Ajustes: `js/campos-lista-pantalla.js`. Creación manual: `js/campos-manual-nuevo.js`.
- `GRUPOS` pasa a los nueve de arriba. «De este tipo» no es un grupo guardado: se calcula con las plantillas del tipo (los textos que ya usa `masUsados`, y `DatosDePlantilla` para las de Word).
- `que` (texto) y `materia` (texto) son claves nuevas de cada campo propio y calculado en `campos.json`; las materias, en `campos.json` → `materias` (lista). Los campos que vienen en el código (huecos de `Plantillas.HUECOS`, Centro de datos, tablas) toman su `que`, su grupo y su materia de una tabla en el código, que rellena la fila 841; hasta entonces, sin `que` y con su grupo de hoy.
- Guardar `campos.json` siempre por su cola (`App.enFila('campos.json', …)`), conservando las claves que no se conocen.
- Los parecidos: función pura, con su prueba. El aviso de parecidos de `js/lista-nuevo.js` (fila 615) puede servir de base; no se copia.
- Cuidado con `CamposLista.GRUPO_LISTA` («De la lista del asunto», fila 722): sigue saliendo cuando el asunto tiene lista pegada.
- Datos de la demostración: añadir «Qué es» y materia a unos cuantos campos y dos o tres campos propios de «Del trámite» con materia (como en la pantalla de prueba).
- Línea en `js/novedades.js`. Ficheros nuevos por debajo de 400 líneas.

- **Lote A, con las filas 859 y 873** (Claude, 4-dic-2026): el panel de Ajustes › El centro › Campos se construye una
  sola vez para las dos filas (ver la nota en `docs/859-CAMBIAR-Y-UNIR-CAMPOS.md`).

## Cómo lo comprueba el segundo revisor
- En la demostración, abrir una plantilla de un tipo con plantillas › Retocar › señalar una palabra › «Cambiar por un campo variable…»: la ventana se abre por «De este tipo», con los campos que usa esa plantilla.
- A la izquierda salen, en este orden: De este tipo, Persona, Tutores, Asunto, Documento, Fechas, Centro, Firmantes, Del trámite.
- «Del trámite» enseña los campos bajo rótulos de materia.
- Cada línea enseña nombre, «Qué es» (si lo tiene), ejemplo y origen.
- Escribir en el buscador una palabra que solo está en el «Qué es» de un campo: el campo sale.
- Ya no están las pastillas «Los más usados en este tipo» ni los botones «+ Campo manual nuevo» y «+ Crear a partir de otros»; al pie, el texto que manda a Ajustes.
- Escribir «Importe» y pulsar «+ Crear «Importe»»: pide de qué es y no deja seguir con una sola palabra.
- Escribir un nombre que comparte una palabra con un campo que existe y pulsar «Crear»: sale «¿Es alguno de estos?» con ese campo; pulsarlo lo elige.
- «No, es otro» lleva al formulario; «Crear y poner» sin «Qué es» da el aviso ámbar y no crea.
- Con «Qué es» escrito, el campo se crea, queda puesto en la plantilla y sale en la ventana la vez siguiente, en su grupo y su materia.
- Ajustes › El centro › Campos: se puede cambiar el «Qué es», el grupo y la materia de un campo, y crear una materia nueva; una materia con campos no se puede quitar.
- En el editor de una plantilla de correo, «Insertar › Campo variable» abre la misma ventana.

## Qué mirar al terminar
- Crear un campo «Importe» desde una plantilla y ver que pide de qué es y enseña los parecidos.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
