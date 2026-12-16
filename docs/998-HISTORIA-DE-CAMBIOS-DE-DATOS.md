# 998 — La historia de cambios de cada persona y el aviso de Séneca

**Título llano:** Que quede registrado cuando una persona cambia de nombre, apellidos o sexo
**Para qué:** que la app guarde la historia de los cambios de nombre, apellidos, razón social y sexo de cada persona, se dé cuenta sola cuando llegan de Séneca, mantenga juntos todos sus asuntos y deje buscarla también por su nombre anterior.
**Partes:** 1) Los documentos encuentran a la persona por su número (fila 997). 2) La historia de cambios de cada persona y el aviso de Séneca (esta fila). 3) Los cambios de antes y el documento que los justifica (fila 999).

## Lo que escribió Francisco

Aviso de soporte del 16-dic-2026, desde «Personas y empresas» (idea 993):

> ¿Qué podemos hacer para poder tener registrado los cambios de nombre, género, apellidos, etc?

Y en el debate, sobre quién lo ve: «si los administrativos, que usamos ahora la app y el equipo directivo, que la usarán en el futuro, no van a poder ver que un alumno ha cambiado de sexo, género o nombre y por tanto no vamos a poder tener la trazabilidad de estos cambios, ¿para qué estoy desarrollando esta idea?».

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)

**La historia.** Cada persona (alumnado, personal, tutores legales dados de alta a mano, solicitantes, empresas, administraciones y otros) puede tener una historia de cambios de sus datos de identidad: nombre, apellidos, razón social y sexo. Cada línea: fecha, qué dato, cómo era antes, cómo es ahora y de dónde vino («lo trajo Séneca» o «cambiado a mano por <quien>»). La historia empieza el día en que se publique esta fila; lo de antes es la fila 999.

**Cuándo se apunta sola una línea:**
- Cuando llega de Séneca (por el Centro de datos o subido a mano) un listado de alumnado o de personal en el que una persona que ya estaba, reconocida por su número (Nº de identificación escolar del alumno, documento del personal), trae otro nombre o apellidos, u otro sexo. La línea se apunta en ese momento, se pulse o no después el aviso.
- Cuando alguien cambia con «Cambiar los datos» el nombre o la razón social de una persona dada de alta a mano.
- Cuando alguien cambia la casilla Hombre/Mujer de una persona.
- **No cuenta como cambio** el que solo toca mayúsculas, tildes o espacios («Garcia» → «García»): ni línea, ni aviso, ni carpetas renombradas.
- Las altas y bajas de un listado no son cambios.

**El aviso en Inicio.** Por cada persona con un cambio traído de Séneca, en la línea de avisos de Inicio, en ámbar: «Han cambiado los datos de un alumno: Cordero Navas, Leo (Nº 1139877). Antes: Lucía, mujer.» («de una persona del personal» para el personal; en «Antes» solo lo que cambió). Sale en los dos ordenadores. Al pulsarlo, ventana:

    Cambian los datos de Cordero Navas, Leo
    ─ Qué ha cambiado:   nombre  Lucía → Leo
                         sexo    mujer → hombre
    ─ Carpetas que toman el nombre nuevo:
                         251020 A25-0412 ABSENTISMO Cordero Navas, Lucía 1139877
                         ARCHIVO › ALUMNADO › Cordero Navas, Lucía 1139877
    ─ El cambio ya queda apuntado en su ficha, pulses lo que pulses.
    [Adelante]   [Ahora no]

- «Adelante»: renombra esas carpetas como ya lo hace hoy «Cambiar los datos» (los asuntos abiertos, la carpeta de la persona en el ARCHIVO, juntándola con la del nombre nuevo si ya existe, y los demás sitios donde figura el nombre); los asuntos cerrados de dentro no se tocan. El aviso desaparece en los dos ordenadores. Aviso verde al terminar.
- «Ahora no»: cierra la ventana; el aviso sigue.
- Sin carpetas que cambien (la persona no tiene asuntos), la ventana lo dice («No tiene carpetas que cambien.») y «Adelante» solo quita el aviso.
- Si un asunto está ocupado en el otro ordenador, esa carpeta se salta como hoy («Cuando queden libres…»), y el aviso sigue con «faltan N carpetas» hasta que se pulse otra vez «Adelante».
- Mientras un ordenador está aplicando el cambio, en el otro la ventana enseña «Lo está aplicando Diego» (o quien sea) en lugar de los botones.
- **Más de diez cambios en un mismo listado:** un solo aviso, «Séneca parece haber cambiado su forma de escribir los nombres (34 personas)». Su ventana enseña la lista de las personas, cada una con lo que cambió y su «Adelante», y abajo «Aplicarlos todos». Nada se renombra sin pulsar.

**La ficha en «Personas y empresas».** Una tarjeta nueva, «Cambios de sus datos», al final de la ficha, solo si la persona tiene alguna línea. La más reciente arriba. Ejemplo:

    Cambios de sus datos
    17-dic-2026 · nombre: Lucía → Leo · sexo: mujer → hombre · lo trajo Séneca
    03-feb-2027 · razón social: Papelería Sur S.L. → Sur Oficina S.L. · cambiado a mano por Francisco

La ven todos los que usan hoy la app: Administración y equipo directivo, también en «solo consulta».

**La búsqueda.** El buscador de «Personas y empresas» encuentra a la persona también por cualquier nombre anterior de su historia; en ese caso, debajo de su nombre se lee «antes: Cordero Navas, Lucía».

**En todo lo demás manda el nombre actual**: documentos nuevos, etiquetas, listas, correos y carpetas (eso ya lo hace la app con los datos de Séneca).

## Casos (del paso 2 y del paso 3 del diseño)
- Lucía Cordero Navas, 3.º ESO, un asunto abierto de absentismo y dos cerrados del curso pasado: Séneca la trae como Leo, hombre. Aviso; «Adelante» renombra el asunto abierto y su carpeta del ARCHIVO; los dos cerrados (con número, sin nombre en su carpeta) siguen dentro; la ficha tiene la línea; buscar «Lucía Cordero» encuentra a Leo con «antes: …»; su siguiente documento sale con Leo y en masculino.
- Séneca solo corrige una tilde u orden de mayúsculas: nada (no es cambio).
- Asuntos cerrados antiguos, sin número, con el nombre viejo en su carpeta: se quedan como están dentro de la carpeta de la persona renombrada.
- Ya existe en el ARCHIVO la carpeta con el nombre nuevo (se cerró un asunto antes de pulsar el aviso): se juntan.
- Una empresa cambia de razón social y conserva su NIF: con «Cambiar los datos» queda la línea; la búsqueda la encuentra por la razón social anterior.
- Se cambia a mano la casilla Hombre/Mujer: queda la línea.
- Más de diez cambios de golpe: un solo aviso, nada se renombra sin pulsar.
- Los dos ordenadores: el aviso sale en los dos; si uno está aplicando, el otro ve «Lo está aplicando …».

## Pantalla de prueba
- Sin pantalla: Francisco aprobó el boceto del 16-dic-2026 (aviso de Inicio con su ventana, tarjeta «Cambios de sus datos» y la búsqueda).

## Qué NO se hace en esta tarea
- Los cambios de antes de la publicación, apuntar un cambio a mano y el documento que justifica un cambio (fila 999).
- Reconocer como la misma persona a quien pasa de NIE a DNI (idea 1000).
- Detectar cambios de los tutores legales que vienen en el listado del alumnado (idea 1001).
- Renombrar asuntos cerrados o documentos ya hechos: son la constancia de cómo se llamaba la persona entonces.
- Ocultar la historia a nadie: si un día la app se abre al profesorado, se decidirá entonces (regla de negocio de esta fecha).

## Notas técnicas de Claude
- Necesita la fila 997 (los documentos encuentran a la persona por su número; el sexo sigue al nombre).
- **Dónde se guarda:** `_GESTOR/cambios-de-datos.json`, siempre por `ColaGuardado`, fundiendo por `id`: `{ lineas: [{ id, clave: '<CATEGORIA>:<número>', categoria, fecha, cambios: [{ dato: 'nombre'|'razon'|'sexo', antes, despues }], origen: 'seneca'|'a-mano', quien, cuando }], pendientes: [{ id, clave, categoria, textoAntes, textoDespues, cambios, faltan, aplicando: { quien, desde } | null }] }`. La clave es la categoría y el número que no cambia (Nº escolar, documento, NIF); sin número, el nombre normalizado, que se mueve con el cambio (como `sexos.json` en la fila 997). Un `aplicando` de más de 15 minutos se da por caducado.
- **Detección:** en `TraerDatos.copiarUno` (`js/traer-datos.js`), para las clases ALUMNADO y PERSONAL, **antes** de `Carpetas.copiarFicheroEn` (que sustituye el fichero y después ya no se puede comparar): leer la lista actual con el mismo lector de `Datos` y la nueva desde el fichero que llega, emparejar por número y comparar `U.normalizar` del nombre y el sexo (columna «Sexo» de `RegAlum`; en personal, si el fichero la trae). Así vale para el Centro de datos (`CentroDeDatosReparto.entregar`) y para el «Traer datos» a mano. Sin lista anterior, no se compara nada. Un punto de enganche nuevo en `copiarUno`, no `U.envolver`. Fichero propio, por ejemplo `js/cambios-de-datos-detectar.js`.
- Una pendiente repetida (misma clave y mismo `textoDespues`, por ejemplo si los dos ordenadores reciben el mismo listado) no se duplica.
- **Aviso:** `AvisosLinea.registrar('cambio-datos-<clave>', texto, false, abrir)` por pendiente, o uno solo `'cambios-de-datos'` con más de diez de un mismo listado. Se recalcula al leer `cambios-de-datos.json` (al entrar y con el refresco periódico de `_GESTOR`).
- **Ventana y «Adelante»:** `TerceroRenombrar.preparar` y `aplicar` (`js/tercero-renombrar.js`) con `{ categoria, textoAntes, textoDespues }`, donde los textos son los de `App.textoTercero` con el nombre viejo y el nuevo; no volver a programar el renombrado. Antes, marcar `aplicando`; al terminar, quitar la pendiente o dejar `faltan` con los saltados. `SoloConsulta.activo()`: la ventana se ve, sin botones. Regla común de cuadros (`.capa > .cuadro`).
- **Cambios a mano:** en `App.cambiarDatosDelTercero` (`js/tercero-cambiar-datos.js`), si cambia el nombre o la razón social, línea `a-mano`; en `Genero.guardar` (`js/genero.js`), si cambia el sexo, línea `a-mano`. Quién: `Gestor.usuario()`.
- **Ficha:** tarjeta `cambios` en `js/ficha-persona.js` / `js/ficha-persona-reparto.js`, al final, para todas las categorías, solo con líneas.
- **Búsqueda:** el buscador de «Personas y empresas» (`js/archivo-personas.js`, hacia la línea 284, `Datos.buscar`) añade las personas cuya historia tiene un nombre anterior que encaja, sin repetir, con «antes: <nombre>» debajo.
- Ficheros nuevos por debajo de 400 líneas, en su `js/cargar-piezas-N.js`. Demostración (también la grande): un alumno con un cambio de nombre y sexo pendiente (con un asunto abierto y su carpeta del ARCHIVO), una empresa con un cambio de razón social apuntado a mano, y un listado de prueba con más de diez cambios; casos en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. `docs/VOCABULARIO.md`: «Cambios de sus datos». Poner al día `docs/contexto/PERSONAS.md`, `docs/contexto/QUE-ESTA-HECHO.md` y `docs/CONTEXTO-CORTO.md`.

## Cómo lo comprueba el segundo revisor
- En Inicio sale «Han cambiado los datos de un alumno: … Antes: …» con el alumno de la demostración.
- Al pulsarlo, la ventana enseña qué cambió, las carpetas que toman el nombre nuevo (el asunto abierto y la del ARCHIVO), la frase «El cambio ya queda apuntado en su ficha, pulses lo que pulses.» y los botones «Adelante» y «Ahora no».
- «Ahora no» cierra y el aviso sigue; la ficha ya tiene la línea.
- «Adelante»: el asunto abierto y la carpeta del ARCHIVO llevan el nombre nuevo, los asuntos cerrados siguen dentro, el aviso desaparece y sale el aviso verde.
- La ficha de la persona en «Personas y empresas» tiene la tarjeta «Cambios de sus datos» con la línea (fecha, nombre, sexo, «lo trajo Séneca»); una persona sin cambios no tiene la tarjeta.
- Buscar por el nombre anterior encuentra a la persona, con «antes: …» debajo.
- Cambiar con «Cambiar los datos» la razón social de una empresa deja una línea «cambiado a mano por …»; cambiar la casilla Hombre/Mujer, también.
- Un cambio solo de tildes o mayúsculas no da aviso ni línea.
- Con el listado de más de diez cambios: un solo aviso «Séneca parece haber cambiado su forma de escribir los nombres (N personas)», la lista con un «Adelante» por persona y «Aplicarlos todos»; nada renombrado sin pulsar.
- En «solo consulta», la ficha enseña la tarjeta y la ventana se abre sin botones.
- No lo puede ver: dos ordenadores a la vez («Lo está aplicando …»); queda en «no lo he podido ver» si no hay forma de simularlo con dos pestañas.

## Qué mirar al terminar
- La próxima vez que Séneca traiga un cambio de nombre o de sexo, el aviso de Inicio y la tarjeta «Cambios de sus datos» de esa persona.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
