# 965 — Llevar a la página donde se hace la tarea

**Título llano:** Que una tarea lleve con un botón a la pantalla de Séneca o a la página de internet donde se hace
**Para qué:** que quien no conoce el trámite, como una persona interina, llegue a la pantalla de Séneca o a la página donde se hace la tarea sin tener que buscarla en los menús.
**Partes (tema 946):** 1) Avisar por correo desde una tarea (fila 963) · 2) Abrir el asunto que viene después, ya unido (fila 964) · 3) Llevar a la página donde se hace la tarea (fila 965) · 4) Las tareas de un asunto de grupo, persona a persona (fila 966)

## Lo que escribió Francisco
Tema 946 (reflexión del 13-dic-2026): «… que una tarea de la guía pueda también abrir una página de Séneca o de la web …».
Idea 932 (prevista por Claude el 11-dic-2026 a petición de Francisco): «Ayuda nueva "Abrir un sitio": un botón que lleva a la pantalla de Séneca o a la página que se diga.» El 13-dic-2026 Francisco decidió abordarla sin esperar a un caso real.

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
- **No es una acción:** cualquier tarea de la guía puede llevar, además de su acción, **«Dónde se hace»**. Así, «Anular la matrícula en Séneca» sigue con «Grabar o cambiar datos» (botón «Grabado») y además lleva a la pantalla.
- En la guía (con «Guía» encendido), bajo cada tarea, la línea **«Dónde se hace: Ninguno · Una pantalla de Séneca · Una página de internet»**. Con Séneca, una casilla **«Ruta»** donde se escriben los nombres del menú tal como salen en Séneca, separados por «›». Con internet, una casilla **«Dirección»**. Ninguno es lo que traen todas las tareas.
- En el asunto, junto a la frase de la tarea, un botón pequeño **«Abrir en Séneca»** o **«Abrir la página»** (también en las tareas hechas, para consultar).
- «Abrir en Séneca»: el robot de Séneca pasa su pestaña al frente y pulsa los menús de la ruta uno tras otro, y deja Séneca en esa pantalla. No rellena ni pulsa nada más.
- «Abrir la página»: abre la dirección en una pestaña nueva.
- **Abrir no marca la tarea**: la marca su acción, o la casilla.
- Séneca sin abrir o sin sesión: la línea de la tarea dice **«Abre Séneca y entra; después vuelve a pulsar»**, y no se recorre nada.
- Ordenador sin el robot instalado: el botón abre la página de entrada de Séneca en una pestaña nueva y enseña la ruta escrita bajo la tarea, para seguirla a mano.
- Un nombre de la ruta que no está en el menú (Séneca lo cambió o está mal escrito): el robot se para ahí, deja Séneca en ese punto y la app dice **en qué paso de la ruta se ha parado**, como hoy al registrar. La ruta se corrige en la guía.
- Si el robot está registrando en ese momento, el botón espera a que acabe y lo dice en una línea.

## Casos (del tema 946)
- Caso a cámara lenta: anulación de matrícula; Diego (no hace anulaciones a menudo) pulsa «Abrir en Séneca» en «Anular la matrícula en Séneca y quitarle la unidad»; el robot le deja en la pantalla; anula; vuelve y pulsa «Grabado».
- Séneca sin sesión; ordenador sin robot (el Chromebook de casa); menú renombrado o ruta mal escrita; página de internet que ya no existe (se ve el error del propio sitio; la app no lo sabe antes); robot registrando: como arriba.
- Duda para la primera prueba real (la comprueba Claude con el robot en el Séneca real): dos menús con el mismo nombre en sitios distintos; la ruta completa debería distinguirlos.

## Pantalla de prueba
- No se pidió: bocetos en texto aprobados el 14-dic-2026 (boceto 1, la línea «Dónde se hace» en la guía; boceto 2, el botón «Abrir en Séneca» junto a la tarea).

## Qué NO se hace en esta tarea
- Que el robot haga algo en la pantalla (rellenar, grabar, anular): no se pidió.
- Grabar la ruta recorriendo Séneca a mano: se escribe.
- Enlaces directos a pantallas de Séneca: no se cuenta con ellos (no comprobado que existan).

## Notas técnicas de Claude
- Leer antes `docs/953-ROBOT-RECORRIDO-ENTERO.md`, `docs/917-SENECA-VISTO.md`, `docs/905-INSTALAR-ROBOT-DE-SENECA.md` y `extension-seneca/LEEME.md`.
- **Toca `extension-seneca/`:** un trabajo nuevo del robot, `ir` (`{ ruta: [nombres] }`), que reutiliza cómo `seneca.js` busca y pulsa un paso del menú por su `aria-label` o su texto (fase `abrir`, líneas ~85 a 90) y avisa con `RS.decir` del paso donde se para. Sube la versión de la extensión (hoy 2.1.0) y apunta en la nota de la fila que hay que sustituir la carpeta (`docs/905`); el paso de Francisco ya está en la fila 956.
- En la app: `RobotSeneca.hayExtension()` / `consultar()` (`js/robot-seneca.js`) dicen si hay robot, si hay Séneca con sesión (el latido) y si hay un registro a medias.
- La tarea guarda `abrir: { tipo: 'seneca'|'web', ruta: [..] | url }`, **fuera de `ayuda`** (que ya usa `donde` para «¿Dónde queda el papel?» de Archivar), en la guía y copiada al asunto; se edita en `js/ayudas-tarea-editor.js` o en un fichero nuevo junto a él. La página de internet: solo `http` o `https`; abrir con `noopener`.
- Ojo con las palabras: en los asuntos con hitos, «Dónde se hace» es el sitio y la zona (`js/sitios.js`, fila 659). Aquí es lo mismo con más detalle (la pantalla exacta), así que se mantiene el nombre; no tocar el de los hitos.
- Ficheros nuevos por debajo de 400 líneas. Demostración y `docs/CASOS-DE-PRUEBA.md`: una tarea con ruta de Séneca y otra con página; la extensión simulada de las filas 910 y 953 para probar el recorrido y la parada. Línea en `js/novedades.js`. Poner al día `docs/contexto/`.

## Cómo lo comprueba el segundo revisor
- Con «Guía» encendido, bajo cada tarea sale «Dónde se hace» con sus tres respuestas; Séneca pide «Ruta» y la página pide «Dirección».
- En el asunto, la tarea con ruta enseña «Abrir en Séneca»; la de página, «Abrir la página»; abrir no marca la tarea.
- «Abrir la página» abre la dirección en una pestaña nueva.
- Con la extensión simulada y Séneca abierto, «Abrir en Séneca» manda la ruta al robot; con un nombre que no existe, la app dice en qué paso se ha parado.
- Sin Séneca abierto: «Abre Séneca y entra; después vuelve a pulsar».
- Sin robot: se abre la entrada de Séneca y la ruta sale escrita bajo la tarea.
- Una tarea sin «Dónde se hace», como antes; los asuntos con hitos, como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En el instituto, con el robot nuevo instalado (fila 956), escribir la ruta de una tarea de Séneca y pulsar «Abrir en Séneca», con Claude mirando por el Chrome de Francisco.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
