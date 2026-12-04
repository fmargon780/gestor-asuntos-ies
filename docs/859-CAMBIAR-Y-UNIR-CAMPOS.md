# 859 — Cambiar un campo y unir dos repetidos

**Título llano:** Cambiar un campo ya creado, y unir dos campos repetidos
**Para qué:** poder corregir un campo sin borrarlo y crearlo de nuevo, y juntar en uno los campos que están repetidos, sin perder plantillas ni valores.
**Partes:** primera de dos del tema «Arreglar los campos que ya hay»: 1) cambiar un campo y unir dos repetidos; 2) poner en orden los campos que ya hay.

## Lo que escribió Francisco
Aviso de soporte del 2-dic-2026 (fila 830), tal cual:

> Propongo poder editar los campos creados, ahora tenemos que eliminar uno y crear uno nuevo completamente.

Idea de la fila 841 (3-dic-2026): poner en orden los campos que ya hay, con su grupo nuevo, su materia, su «Qué es» y los repetidos unidos (por ejemplo «Datos solicitante plaza - Tutor contacto», dos veces; «Kilómetros reconocidos» y «AITE - Kms reconocidos»).

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
- **Dónde:** Ajustes › El centro › Campos, en el panel de la derecha de cada campo. Es el único sitio donde se cambia un campo.
- **Botón «Cambiar»** en el panel de un campo creado por el centro (los de «Campo manual» y los de «Crear a partir de otros»). Al pulsarlo, el panel pasa a casillas que se pueden cambiar:
  - Nombre, «Qué es», grupo y materia (los tres últimos, como en la fila 838).
  - Clase de dato (Texto, Lista cerrada, Fecha, Importe en euros, Número) y, si es lista, sus opciones, una por línea.
  - En un campo hecho a partir de otros: cómo se calcula, con el mismo editor con el que se creó.
  - Botones «Guardar los cambios» y «Cancelar».
- **Cambiar el nombre.** Antes de guardar sale «Se cambiará en N plantillas», con la lista de cada una (como «Se usa en»). Al guardar, la app cambia el nombre ella sola en todo lo que lo nombra: plantillas de Word, de correo y de Séneca, asunto y extracto, textos condicionales y «Solo si» de las guías. Los valores escritos en los asuntos se conservan. Los documentos ya hechos no se tocan. Valen las reglas de nombre de hoy: no puede repetir el de otro campo ni llevar llaves, dos puntos ni barras.
- **Cambiar una opción de una lista.** Cambiar el texto de una opción la cambia también en los asuntos que la tienen elegida y en los «Solo si» y textos condicionales que la nombran. Una opción solo se puede quitar si ningún asunto la tiene elegida; si alguno la tiene, sale «La tienen elegida N asuntos» y no se quita.
- **Cambiar la clase.** Antes de guardar, la app enseña los valores de los asuntos que no encajan en la clase nueva («“mañana” no es una fecha», en el asunto X). Se puede seguir: esos valores no se tocan y salen en amarillo en su asunto, en «Campos de este asunto», para corregirlos. Con todos encajando, no sale nada.
- **«Unir con otro campo…»**, en el mismo panel, para los repetidos. Se elige el otro campo en una casilla que se busca escribiendo, y después cuál de los dos se queda. Antes de unir, la app dice: en cuántas plantillas cambia el nombre, en cuántos asuntos pasa el valor y en cuántos estaban rellenos los dos. Al unir:
  - Las plantillas pasan a usar el que se queda.
  - En cada asunto, el valor del que desaparece pasa al que se queda si este está vacío. Si los dos tenían valor, se queda el del campo que sigue, y el otro queda apuntado en el registro del asunto («Al unir los campos, «X» tenía: …»).
  - Si son de clase distinta, vale la clase del que se queda, con la misma regla de los valores que no encajan. Si los dos son listas, las opciones que faltan se añaden al que se queda.
  - Los tipos de asunto que pedían el que desaparece pasan a pedir el que se queda.
  - El que desaparece ya no sale en ninguna lista.
- Los campos que trae la app (los del Centro de datos, la ficha, el centro, los firmantes) no tienen «Cambiar» ni «Unir»: solo se cambia su «Qué es», su grupo y su materia, como en la fila 838.
- «Quitar el campo» sigue igual: solo si no se usa en ningún sitio.

## Pantalla de prueba
- Sin pantalla: es el mismo panel de Ajustes, con sus datos en casillas para cambiarlos; lo de arriba es lo que se aprueba (Francisco, 4-dic-2026: «1»).

## Qué NO se hace en esta tarea
- Poner en orden todos los campos que ya hay (grupo, materia, «Qué es», qué repetidos se unen): fila 860.
- La ventana de elegir un campo y lo de Ajustes de la fila 838 («Qué es», grupos, materias): ya están en la fila 838.

## Notas técnicas de Claude
- Necesita la fila 838 (grupos nuevos, `que`, `materia`, `materias` en `campos.json`).
- Pantalla: `js/campos-lista-pantalla.js` (176 líneas; lo nuevo, en ficheros aparte por debajo de 400). Editor de calculados: `CamposCalculadosEditor.abrir(caja, { existente })` ya admite uno existente. Validación del nombre: `CamposManualNuevo.validar` (sin contar el propio campo).
- Los valores del asunto se guardan por clave estable (`propio:<id>`, `calculado:<id>`, `Campos.claveDeCampo`): cambiar el nombre no los toca. Las plantillas nombran el campo por su nombre: `{campo:Nombre}` (`CamposLista.marcaDeCampo`); los textos condicionales y los «Solo si» buscan los campos de lista por su nombre (`TextoCondicional.listasPorNombre`, `js/solo-si.js`).
- Dónde hay que cambiar el nombre: plantillas de correo y de documento (`texto`, `asunto`), el `.docx` de cada plantilla de Word (en el XML, también cuando la marca está partida en varias carreras), `textoPorTipoDocumento`, el asunto general y el extracto, los `soloSi` de guías y tipos, los textos condicionales y `ficha.camposPropiosDelAsunto` de los asuntos abiertos. `CamposListaDatos` ya reúne los textos de las plantillas para «Se usa en»: usar lo mismo para contar y listar.
- Una función pura que, dado un texto y un nombre viejo y uno nuevo, cambia la marca (sin distinguir tildes ni mayúsculas, como `usosDe`), con su prueba; otra para el XML del Word, con su prueba (marca entera, marca partida en carreras, varias en un párrafo).
- Guardar `campos.json` siempre por su cola (`App.enFila('campos.json', …)` / `Campos.guardarPropios`), conservando las claves que no se conocen. Las fichas de los asuntos, por `ColaGuardado` y `App.anotarLista` donde toque; los asuntos cerrados no se tocan.
- Si una plantilla de Word no se puede escribir (sin permiso, fichero abierto), no se deja a medias: se cambia lo demás, y sale en ámbar qué plantillas faltan, con «Reintentar» (`U.accesorio`).
- Demostración: dos campos repetidos con valor en varios asuntos (uno con los dos rellenos), un campo de lista con una opción elegida en un asunto y un campo de texto con un valor que no es fecha, para que el revisor pueda probar todo.
- Línea en `js/novedades.js`.

- **Lote A, con las filas 838 y 873** (Claude, 4-dic-2026): el panel de la derecha de Ajustes › El centro › Campos
  se construye una sola vez. En los campos de la app, el «Qué es», el grupo y la materia de la fila 838; en
  los creados por el centro, «Cambiar» con todo lo de arriba. No hay dos sitios para cambiar el «Qué es».
- Para la fila 860: la función de unir admite que el que se queda sea un campo de la app (horario de
  atención, firmante, cargo del firmante). En la pantalla, «Unir con otro campo…» sigue solo en los campos
  del centro, como dice arriba.

- **Pieza común (fila 873, 4-dic-2026):** cambiar la marca del campo en el XML del Word, también partida en varias carreras, lo hace la pieza de la fila 873 (va en el lote A con esta fila).

## Cómo lo comprueba el segundo revisor
- En la demostración, Ajustes › El centro › Campos: un campo creado por el centro tiene «Cambiar»; uno del Centro de datos, no.
- «Cambiar» enseña nombre, «Qué es», grupo, materia, clase y, si es lista, sus opciones.
- Cambiar el nombre de un campo que usan plantillas: antes de guardar sale «Se cambiará en N plantillas» con su lista; al guardar, una plantilla de correo de esa lista ya lleva el nombre nuevo, y un asunto que tenía valor lo sigue teniendo.
- Generar en un asunto un documento con una plantilla de Word que usaba el campo: sale el valor, con el nombre nuevo.
- Poner a un campo el nombre de otro que ya existe: aviso ámbar y no se guarda.
- Cambiar el texto de una opción de lista: el asunto que la tenía elegida enseña el texto nuevo.
- Intentar quitar una opción elegida en algún asunto: sale «La tienen elegida N asuntos» y no se quita.
- Cambiar un campo de texto a fecha: sale la lista de valores que no encajan; al seguir, en ese asunto el valor sale en amarillo.
- Un campo hecho a partir de otros: «Cambiar» abre el editor con su receta, y se puede guardar cambiada.
- «Unir con otro campo…» con los dos repetidos: sale el resumen (plantillas, asuntos, rellenos los dos); al unir, el que desaparece ya no está en la lista, las plantillas usan el que queda, el asunto que solo tenía el desaparecido tiene ahora su valor en el que queda, y el que tenía los dos guarda en su registro el valor que se ha apartado.
- «Quitar el campo» sigue saliendo solo en los que no se usan.

## Qué mirar al terminar
- Cambiar el nombre de un campo y ver que una plantilla que lo usa lleva el nombre nuevo.
- Unir dos campos repetidos y ver que un asunto conserva su valor.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
