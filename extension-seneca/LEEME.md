# Robot de Séneca (extensión de Chrome del Gestor de asuntos)

Filas 903 y 953 (`docs/903-ROBOT-DE-SENECA.md`, `docs/953-ROBOT-RECORRIDO-ENTERO.md`). Sin IA: ficheros de guion fijo, versión 2.

- `puente.js`: va en la página del Gestor (`https://gestor-asuntos-ies.github.io` y `localhost`). Pasa los mensajes entre la app y la extensión y dice si hay Séneca abierto y si hay un registro a medias.
- `seneca-base.js` y `seneca.js`: van en Séneca. **Recorrido entero:** va solo al libro que toca (Comunicaciones › Registro electrónico › Libro de entrada o de salida), pulsa «Nuevo» y rellena las casillas que le manda la app (por su `id`, en su orden). **Nunca pulsa «Aceptar»**, ni «Aceptar e ir a nuevo asiento», ni el botón redondo: guardar es de la persona, y el robot espera sin límite de tiempo. Si la persona sale del asiento sin guardar, el registro se cancela solo. Al guardar, adjunta el PDF, vuelve a la lista del libro y trae el sellado **del asiento recién guardado** (por su número de registro); si no lo encuentra, no trae nada.
- `captura.js`: va en el mundo de la propia página de Séneca (`"world": "MAIN"`) solo para oír la respuesta `application/pdf` que Séneca pide al pulsar «Ver documentación» y avisar a `seneca.js`. No cambia nada de lo que Séneca recibe ni baja nada al disco.
- Hablan por `chrome.storage.local` (la «mesa»), así que no hace falta ningún proceso de fondo. Las reglas de qué va en cada casilla viven en la app (`js/robot-seneca.js`): el robot solo sabe moverse por Séneca, así que cambiarlas no obliga a reinstalarlo.

Instalación o sustitución (una vez por ordenador, `docs/905-INSTALAR-ROBOT-DE-SENECA.md`): Chrome › `chrome://extensions` › «Modo de desarrollador» › «Cargar descomprimida» › esta carpeta; si ya hay una versión antigua, se cambia el contenido de su carpeta y se pulsa «Recargar».

Probado con una copia local de Séneca (`pruebas/apoyo/seneca-falso/`, hecha con `docs/917-SENECA-VISTO.md`), también con la extensión cargada de verdad en Chromium (`pruebas/robot-seneca-extension-real.mjs`). **No visto en el Séneca de verdad:** la pantalla justo después de «Adjuntar», dónde sale el número de registro tras guardar, y cómo abre «Ver documentación» el visor (el robot oye la petición del PDF y, si no, lee un visor `blob:`). Si algo no se encuentra, el robot lo dice en la app con el paso en que se ha parado y la persona sigue a mano.
