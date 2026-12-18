# Reglas de negocio · Nuevo asunto, personas y tipos

Cubre: la pantalla «Nuevo asunto», las altas y cambios de personas y solicitantes, los tipos de
asunto y sus clases de tercero, y unir o desactivar tipos. Índice: `docs/REGLAS-NEGOCIO.md`. Lo
sustituido: `HISTORIA.md`.

## Nuevo asunto

- En «Nuevo asunto» quedan **fijos solo la fecha de inicio, el tipo y el tercero**. Año académico, descripción corta, fecha límite, quién lo pide y por qué vía son campos de la lista única, y cada tipo elige si los pide al crear (12-nov-2026, tema 602).
- Disposición: fecha, tipo y tercero **en una sola fila**, cada uno en su recuadro, la fecha estrecha a la izquierda, con una línea o relieve que los separa. Las clases de tercero, en botones pequeños (12-nov-2026, tema 602).
- Los tipos salen **sin rótulos de departamento** y **sin desplegable de unidad** (ya existe el asunto para un grupo de personas) (12-nov-2026, tema 602).
- Al elegir un tipo o una persona, el cursor salta solo al **siguiente hueco que falte** (persona, tipo, datos del asunto, «Crear el asunto»), en los dos caminos, y ese hueco se ilumina un instante. Nunca se mueve mientras se escribe (29-oct-2026, tema 486).
- **No hay pastilla «Todas»:** sin ninguna pulsada salen las clases permitidas; una pastilla se fija pulsándola y se suelta pulsándola otra vez (30-oct-2026, tema 492).

## Personas

- Las personas de **Alumnado y Personal** se dan de alta y se cambian con dos casillas, **«Apellidos» y «Nombre»**; la app pone la coma. Lo guardado sigue siendo «Apellidos, Nombre» en una línea. Empresas, Otros y Administraciones siguen con su casilla (29-oct-2026, tema 486).
- **Quién tiene la custodia se ve junto al tutor** en toda la app, sacado de la columna «Custodia» del listado de Séneca; la ven también los directivos. Elegirla a mano en el asunto queda solo para cuando Séneca no la dice (10-nov-2026, fila 578).
- **Al dar de alta o cambiar un solicitante, la app comprueba los datos:** no deja guardar un DNI o NIE con la letra mal (otro documento, como un pasaporte, solo avisa), ni un Nº de identificación escolar o un DNI que ya son de otro alumno o solicitante, y ofrece «Es esa persona: elegirla». La fecha de nacimiento va con calendario y avisa, sin impedir, del curso que le toca por edad (4-dic-2026, tema 851).
- **«Curso solicitado» se elige de una lista** con los cursos como los escribe Séneca; **«Curso de alta» no se ve** (es el año del alta y lo pone la app) (4-dic-2026, tema 851).
- **«Plaza para el curso» dice solo el año académico, no el procedimiento de admisión:** el curso actual («este curso») o el siguiente («curso siguiente»); de marzo a agosto hay que elegirlo, porque los dos conviven (4-dic-2026, tema 851, fila 868). Desde el 16-dic-2026 (fila 995) ningún botón dice «ordinario» ni «extraordinario»; Francisco: «Una cosa es qué año académico corresponde y otra el procedimiento de admisión». **También se puede elegir uno de los diez cursos anteriores** («Un curso anterior»), para registrar solicitantes históricos (16-dic-2026, fila 994; Francisco: «debería dejarme también elegir cursos pasados»).
- **Cada persona guarda la historia de sus datos de identidad** (nombre, apellidos, razón social, sexo y, desde el 16-dic-2026, documento; también los tutores legales): fecha, cómo era antes, cómo es ahora y de dónde vino. La ven Administración y el equipo directivo, porque su fin es la trazabilidad; si un día la app se abre al profesorado, no la verá (16-dic-2026, idea 993; Francisco: «no vamos a poder tener la trazabilidad de estos cambios, ¿para qué estoy desarrollando esta idea?»).
- **Un cambio solo de mayúsculas, tildes o espacios no es un cambio de la persona** (16-dic-2026, idea 993).
- **Los cambios de un tutor legal se apuntan siempre, pero solo avisan en Inicio si tiene carpetas** (un asunto abierto o su carpeta en el ARCHIVO): en un listado hay cientos de tutores y casi ninguno es parte de un asunto (16-dic-2026, tema 1002).
- **Quien cambia de documento (de NIE a DNI) sigue siendo la misma persona:** sus carpetas toman el número nuevo y su historia la sigue. La app une sola solo al tutor sin carpetas que conserva hijo, puesto y nombre; en los demás casos pregunta «¿Es la misma persona?», y también se puede unir a mano con «Es la misma persona que…». Unir personas por un parecido no lo decide nunca la app sola cuando hay carpetas que mover (16-dic-2026, tema 1002; Francisco eligió «1», que el alumno guarde también la línea de su cambio de documento).
- **En todo lo demás manda el nombre actual**; los asuntos cerrados y los documentos ya hechos no se renombran: son la constancia de cómo se llamaba entonces (16-dic-2026, idea 993).
- **Los cambios anteriores a la mejora se recuperan** buscando las carpetas con el número de la persona y otro nombre, y a mano desde su ficha, con el documento que los justifica (16-dic-2026, idea 993: «Tenemos algunos casos»).
- **Una ficha del Personal dada de alta a mano lo dice en su cabecera y puede llevar «Fecha de cese»**: con la fecha pasada ya no está en el centro ni sale en las etiquetas del personal actual. La que tiene el mismo nombre que una persona de Séneca ya no se esconde: sale como «Repetida con Séneca» (17-dic-2026, idea 1005).
- **Una ficha del Personal hecha a mano se une a otra con «Es la misma persona que…»**: sus asuntos y carpetas pasan a la elegida, no se borra (queda «unida», con su teléfono y correo visibles en la buena), deja una línea en la historia de cambios y no avisa en Inicio; nada se mueve si algo choca o está abierto en otro ordenador. **Y se pasa a Administraciones desde su ficha**, a una que ya existe (con su departamento) o a una nueva (17-dic-2026, idea 1005; Francisco eligió la opción 1 en cada paso). **Al unir o pasar, la carpeta vieja del ARCHIVO desaparece** (también desde Mantenimiento); si no se puede, o aún tiene algo dentro, se avisa en ámbar con su nombre, y la ficha buena se abre en cuanto los asuntos están movidos (18-dic-2026, tema 1013).

## Tipos de asunto

- Un tipo de asunto admite **una o varias clases de tercero**, marcadas en sus Ajustes (no se duplica el tipo por clase). Al crear un asunto, el tercero se elige **solo entre las clases permitidas** del tipo (30-oct-2026, tema 492).
- En «Cambiar el asunto», el aviso ámbar de tercero de otra clase sale solo si la clase del tercero no es **ninguna** de las permitidas del tipo (10-nov-2026, tema 502).
- Al cambiar el nombre de un tipo que tiene nombre corto, el mismo cuadro deja cambiar o vaciar el nombre corto, y las carpetas abiertas de ese tipo pasan a llevar el que le toque; si no tiene nombre corto, no se le ofrece ponerle uno ahí (10-nov-2026, tema 490).
- Al desactivar un tipo que se repite solo, **la app solo avisa** (6-nov-2026, tema 540).
- **La pantalla «Tipos y su uso» es temporal**, solo para la limpieza de tipos: se quita al terminar (6-nov-2026, tema 540).
- **Los tipos de asunto repetidos se unen:** PETICIÓN INFORME en INFORME ALUMNADO, DATOS PERSONAL INTERINO en «Alta y actualización de datos» e INFORME UNGENCIAS en INFORME URGENCIAS. **Al unir, el tipo que se queda admite también las clases de tercero del que desaparece.** Se hace con el botón de la fila 787 (29-nov-2026, tema 795).
