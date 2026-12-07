# Robot de Séneca (extensión de Chrome del Gestor de asuntos)

Fila 903 (`docs/903-ROBOT-DE-SENECA.md`). Sin IA: tres ficheros de guion fijo.

- `puente.js`: va en la página del Gestor (`https://gestor-asuntos-ies.github.io` y `localhost`). Pasa los mensajes entre la app y la extensión.
- `seneca.js`: va en Séneca (todos los marcos). Abre el asiento nuevo, lo rellena, **nunca pulsa «Aceptar»**; cuando la persona guarda y el clip se enciende, adjunta el PDF y trae el sellado.
- Hablan por `chrome.storage.local` (la «mesa»), así que no hace falta ningún proceso de fondo.

Instalación (una vez por ordenador, la fila 905 guía a Francisco): Chrome › `chrome://extensions` › «Modo de desarrollador» › «Cargar descomprimida» › esta carpeta.

Lo que no se ha visto en el Séneca de verdad (se probó con una copia local, `pruebas/apoyo/seneca-falso/`): los nombres exactos de las etiquetas del Libro de entrada, el botón de «Nuevo asiento» y cómo se descarga el PDF sellado. Si algo no se encuentra, el robot lo dice en la app y la persona sigue a mano.
