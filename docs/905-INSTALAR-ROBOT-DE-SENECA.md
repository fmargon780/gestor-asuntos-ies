# 905 — Instalar el Robot de Séneca en un ordenador

**Es un paso de Francisco** (`docs/METODO-COMUN.md` 9). Se hace con Claude, una cosa cada vez, **sentado en el ordenador donde se usa Séneca** (el Windows del instituto). Se repite en cada ordenador nuevo.

**Si el ordenador ya tiene el robot de antes (versión 1.0.0), lo que hace falta es SUSTITUIRLO** (fila 953, 14-dic-2026): con la versión 1 la app avisa «El robot de este ordenador es antiguo.» y «Registrar» hace lo de siempre. Se sustituye así: se baja el ZIP (paso 1), se extrae (paso 2), se **cambia el contenido de la carpeta `Robot de Seneca` por el de la `extension-seneca` nueva** (la carpeta se llama igual y está en el mismo sitio) y en `chrome://extensions` se pulsa «Recargar» (la flecha circular) en «Robot de Séneca (Gestor de asuntos)». Debe salir la versión **2.2.0** (fila 965: añade llevar Séneca a una pantalla; la app sigue sirviendo con la 2.1.0 pero «Abrir en Séneca» pide la 2.2.0). Después, sin tocar nada más, abrir Séneca y el Gestor en ese Chrome y mirar `docs/953-ROBOT-RECORRIDO-ENTERO.md`, «Qué mirar al terminar».

**Qué es:** la carpeta `extension-seneca/` de este repositorio (fila 903). Chrome no la instala desde una tienda: se «carga descomprimida», y la carpeta tiene que quedarse siempre en el mismo sitio.

## Duda antes de empezar (no comprobada)
El Chrome del instituto puede tener el «Modo de desarrollador» bloqueado por la Junta. La nota de la fila 903 dice que ese ordenador deja instalar la extensión de NeXo, pero no cómo se instaló. Si en el paso 4 no aparece el interruptor, se para y se lo cuenta a Claude: habría que pensar otro camino.

## Pasos
1. En ese ordenador, abrir en Chrome: https://github.com/fmargon780/gestor-asuntos-ies/archive/refs/heads/main.zip (baja el repositorio entero; pesa algo, es normal).
2. En Descargas, clic derecho en el ZIP › «Extraer todo». Dentro, la carpeta `extension-seneca`.
3. Mover `extension-seneca` a Documentos y llamarla `Robot de Seneca` (que no se borre ni se mueva después).
4. En Chrome, escribir en la barra de direcciones `chrome://extensions` y activar «Modo de desarrollador» (arriba a la derecha).
5. Pulsar «Cargar descomprimida» y elegir la carpeta de Documentos.
6. Debe salir «Robot de Séneca (Gestor de asuntos)» versión 2.2.0 (o la última), activada y sin errores.
7. Chrome puede avisar al abrirse de «extensiones en modo desarrollador»: se cierra el aviso, no se desactiva.

## Cómo lo comprueba Claude
Con Séneca (con la sesión iniciada) y el Gestor (https://gestor-asuntos-ies.github.io) abiertos en ese Chrome, «Registrar» de un papel debe ir solo al libro que toca, abrir el asiento nuevo y rellenarlo, sin pulsar «Aceptar»; la persona repasa y pulsa «Aceptar», y el robot adjunta el PDF y trae el sellado (`docs/953-ROBOT-RECORRIDO-ENTERO.md`). Lo del primer registro de verdad está en `docs/COMPROBAR-A-MANO.md`.

## Al terminar
Fila 905 a HECHA, quitando antes la marca «en conversación desde» (`metodo/DESPUES.md`).
