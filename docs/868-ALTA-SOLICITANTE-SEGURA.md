# 868 — Alta de solicitante más segura

**Título llano:** Alta de solicitante más segura
**Para qué:** que al dar de alta a quien pide plaza no se cuelen erratas en el DNI, personas repetidas ni cursos escritos cada vez de una forma, y que la app avise del curso que le toca por su edad.

## Lo que escribió Francisco

Aviso de soporte del 2-dic-2026 (idea 827), pantalla «Nuevo asunto», tal cual:

> En el formulario de alta de un solicitante de plaza (adjunto imagen), habrá que añadir una serie de aspectos en algunos de sus campos.
> 1º) Comprobación de DNI correcto
> 2º) Comprobación de que el Número de identificación escolar no pertenece a un alumno de la base de datos.
> 3º) Que el campo de fecha de nacimiento sea de formato fecha y que nos de un aviso de que ha que curso iría en condiciones normales.
> 4º) Que el campo Curso al que va se llame Curso solicitado y sea un desplegable que nos permita elegir el curso exacto para evitar diferencias tipográficas.

Captura: la ventana «Dar de alta un solicitante» de hoy (Apellidos, Nombre, Documento de identidad, Nº Id. Escolar, Fecha de nacimiento, Teléfono de contacto, Correo de contacto, Curso de alta).

En el debate (4-dic-2026) preguntó: «¿Como diferenciamos el alumno que pide la plaza a partir de marzo que lo hace para el curso actual (anexo IX procedimiento extraordinario) del que lo pide también en marzo para el curso siguiente (procedimiento ordinario)?»

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)

Vale en las dos ventanas que usan esos datos: «Dar de alta un solicitante» y «Cambiar los datos» de un solicitante.

- **«Curso de alta» ya no sale en la ventana.** No era el curso que pide: es el año académico en que se da de alta, y sirve para apartar a los solicitantes de años pasados. Lo pone siempre la app, como hasta hoy cuando se dejaba vacío.
- **Casilla nueva «Plaza para el curso»**, con dos botones: el año académico actual con «(extraordinario)» detrás y el siguiente con «(ordinario)»; por ejemplo «2026-2027 (extraordinario)» y «2027-2028 (ordinario)».
  - De septiembre a febrero sale marcado el actual, y se puede cambiar.
  - De marzo a agosto no sale ninguno marcado y no se puede guardar sin elegir uno («Elige para qué curso pide plaza»).
- **Casilla nueva «Curso solicitado»**, que se elige de una lista; no se puede escribir a mano. La lista son los cursos escritos igual que en Séneca, sacados del alumnado matriculado (así entran las modalidades de Bachillerato tal como las tiene el centro). Si no hay alumnado matriculado cargado, la lista es: 1º, 2º, 3º y 4º de E.S.O. y 1º y 2º de Bachillerato. Se puede dejar sin elegir.
- **Fecha de nacimiento con calendario.** Con la fecha y «Plaza para el curso» puestos, debajo sale en gris el curso que le toca por edad, por ejemplo: «Nacido en 2014: en 2027-2028 le toca 2º de E.S.O.». Si el curso solicitado no es ese, el aviso sale en ámbar («No es el que le toca por edad: puede ser que repita o que adelante»). Nunca impide guardar.
- **DNI o NIE con la letra mal:** aviso rojo bajo la casilla («La letra no corresponde a este número») y no deja guardar. Si lo escrito no tiene forma de DNI ni de NIE: aviso ámbar («No parece un DNI ni un NIE; si es un pasaporte u otro documento, puedes guardarlo») y deja guardar. Vacío, sin aviso.
- **Nº de identificación escolar repetido:** si ya es de otro alumno (matriculado o antiguo) o de otro solicitante, aviso rojo con su nombre y su curso o «solicitante», y no deja guardar. Junto al aviso, el botón «Es esa persona: elegirla», que cierra la ventana y deja elegida a esa persona (como pulsarla en el buscador).
- **DNI repetido** (añadido no pedido, aceptado por Francisco: «1»): igual que el Nº de identificación escolar, con el mismo aviso y el mismo botón.
- En «Cambiar los datos», la propia persona no cuenta como repetida.
- **Los solicitantes que ya existen y tienen escrito un curso en «Curso de alta»** (algo que no es un año académico, como «1º ESO»): la app pasa ese texto a «Curso solicitado» tal cual y pone en «Curso de alta» el año actual, una sola vez y sin preguntar. Así no se apartan como si fueran de otro año. Si ese texto no está en la lista, al abrir «Cambiar los datos» sale elegido igualmente, con «(escrito a mano)» detrás, hasta que se elija otro.

## Pantalla de prueba

- No se pidió: son avisos y dos casillas nuevas en una ventana que ya existe (Francisco: «Sin pantalla de prueba»).

## Qué NO se hace en esta tarea

- No cambia cómo se apartan los solicitantes de años pasados (`solicitantes-anteriores.csv`).
- No se comprueba el DNI de otras clases de tercero (personal, tutores legales, empresas).
- No se cambia nada del alumnado que viene de Séneca.

## Notas técnicas de Claude

- La ventana es `App.cuadroDeTercero` (`js/tercero-cuadro.js`), que usan el alta (`App.altaTercero`, `js/asuntos-nuevo-alta.js`) y «Cambiar los datos» (`js/tercero-cambiar-datos.js`). Lo nuevo va en un fichero aparte (p. ej. `js/alta-solicitante-comprobar.js`, apuntado en su lista `js/cargar-piezas-N.js`), enganchado por un punto previsto en el cuadro solo cuando la categoría es ALUMNADO; sin envolver. `js/tercero-cuadro.js` ya está cerca del tope de 400 líneas.
- `Datos.LISTAS.ALUMNADO.cabecera` (`js/datos.js`) gana dos columnas al final: `Plaza para el curso` y `Curso solicitado`. `cargarLista` ya lee por la cabecera del propio CSV, así que los ficheros viejos sin esas columnas se leen igual. Mirar si el Centro de datos o BD Alumnado leen `solicitantes.csv` por posición de columna; si es así, decirlo en la nota y no romperlo (columnas nuevas al final).
- «Curso de alta» se sigue guardando (`anadirALista` ya lo pone); en el cuadro no se pinta.
- Paso de lo viejo: un valor de «Curso de alta» que no casa con `^\d{4}-\d{4}$` va a «Curso solicitado» y «Curso de alta» = `U.cursoActual()`. Al cargar la lista, por `BasePonerAlDia`/la cola de guardado que toque, una vez; respetar `SoloConsulta.activo()`.
- «Plaza para el curso»: guarda el año académico (`2026-2027`). Actual = `U.cursoActual()`; el siguiente, el de después. Marzo a agosto se mira con la fecha de hoy.
- Curso por edad: si el curso empieza el año Y, 1º de E.S.O. = nacidos en Y−12, 2º = Y−13, 3º = Y−14, 4º = Y−15, 1º de Bachillerato = Y−16, 2º = Y−17. Nacidos después de Y−12: «aún le toca Primaria». Antes de Y−17: «por edad ya habría terminado 2º de Bachillerato». Para comparar con el curso solicitado vale el número y la enseñanza (E.S.O. o Bachillerato), sin la modalidad.
- Lista de cursos: los valores distintos de `curso` del alumnado matriculado (`js/datos-alumnado.js`), ordenados por enseñanza y número. Casilla que se busca escribiendo si pasan de 12 (`LECCIONES`: lo que se elige entre muchos).
- Letra del DNI: `TRWAGMYFPDXBNJZSQVHLCKE`, resto de dividir entre 23. NIE: X=0, Y=1, Z=2 delante. Normalizar antes (mayúsculas, sin espacios, puntos ni guiones; DNI de 7 cifras con un cero delante). Si ya hay una función que lo hace en la app (buscar `TRWAGMYFPDXBNJZSQVHLCKE`), usarla.
- Repetidos: comparar normalizado contra toda la lista ALUMNADO (`Datos.cargar(App.E.datos, 'ALUMNADO')`, que junta matriculados, antiguos y solicitantes): Nº de identificación escolar contra el suyo y el DNI contra el documento de cada uno. «Es esa persona: elegirla» hace lo mismo que el botón de `App.avisoPersonaEnOtraLista` (`App.fijarTercero` + `App.irAlSiguienteHueco`); desde «Cambiar los datos» solo cierra sin guardar.
- El freno de «Guardar» se hace como el de Apellidos y Nombre del mismo cuadro (oyente en captura sobre `#cuadro-aceptar`, quitado al cerrar).
- Demo: añadir a los datos inventados un solicitante con un curso escrito en «Curso de alta» y un alumno cuyo Nº Id. Escolar y DNI se puedan repetir; y apuntar los casos en `docs/CASOS-DE-PRUEBA.md`.
- Novedades: una línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

En `?demo=1&auto=1`, «Nuevo asunto» › ALUMNADO › «+ Dar de alta un solicitante»:
- La ventana no tiene «Curso de alta» y tiene «Plaza para el curso» y «Curso solicitado».
- «Plaza para el curso» enseña el curso actual con «(extraordinario)» y el siguiente con «(ordinario)»; según el mes de hoy, sale uno marcado (septiembre a febrero) o ninguno (marzo a agosto, y entonces no deja guardar sin elegir).
- «Curso solicitado» es una lista que no deja escribir texto suelto, con los cursos de la demo.
- La fecha de nacimiento abre un calendario; con 2014 y «Plaza» del curso que empieza en 2026, el aviso dice 1º de E.S.O.; al cambiar la plaza al curso siguiente, dice 2º de E.S.O.
- Con un curso solicitado distinto del de su edad, el aviso sale en ámbar y se puede guardar.
- DNI `12345678A`: aviso rojo y no guarda; `12345678Z`: sin aviso; `AB123456`: aviso ámbar y guarda.
- Un Nº Id. Escolar de un alumno de la demo: aviso rojo con su nombre y no guarda; «Es esa persona: elegirla» deja elegido a ese alumno en «Nuevo asunto».
- El DNI de un alumno de la demo: el mismo aviso y el mismo botón.
- «Cambiar los datos» de un solicitante: salen las mismas casillas; guardar sin tocar nada no avisa de que él mismo está repetido.
- El solicitante de la demo con un curso escrito en «Curso de alta» lo tiene ahora en «Curso solicitado» (con «(escrito a mano)» si no está en la lista) y no ha pasado a los de años anteriores.

## Qué mirar al terminar

- Claude, en la dirección de prueba: todo lo de arriba.
- Francisco, en la app real [solo en: la app real]: que la lista de «Curso solicitado» sale con los nombres de vuestro Séneca.
- Francisco, en la app real: que los solicitantes que ya tenían un curso escrito lo conservan en «Curso solicitado».

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- Revisor (6-dic-2026): APROBADA, los 10 puntos y las tres fijas en BIEN. Lo de marzo a agosto (ninguna plaza marcada, no guarda sin elegir) lo vio con el reloj simulado al 15-may-2027; no vio el mensaje «Elige para qué curso pide plaza», solo que no cierra.
- Cambios sobre el texto: los cursos se guardan como `26-27` (formato de la app) y se enseñan `2026-2027`; el paso de lo viejo usa `NN-NN` en vez de `AAAA-AAAA`; la fecha se guarda como `dd/mm/aaaa`, como Séneca; «Curso solicitado» es un desplegable normal (se busca tecleando), sin buscador propio.
- No lo he podido ver: la lista real de cursos de vuestro Séneca y los solicitantes reales con curso escrito (solo en la app real).
