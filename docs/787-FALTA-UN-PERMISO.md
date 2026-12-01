# Fila 787 · falta un permiso (1-dic-2026)

**Qué se negó.** La fila 787 («Pasar de una vez los tipos de asunto al molde nuevo») está programada y con la pasada completa en verde
(449 de 449), pero no ha pasado por el segundo revisor, obligatorio en una fila grande (`docs/METODO-COMUN.md` 6.1 y `CLAUDE.md`,
«El revisor»). Para lanzarlo hay que arrancar un servidor local con el código de la rama. La sesión intentó arrancar
`python3 -m http.server 8321` (solo en local y solo para el revisor, con la autorización escrita de Francisco en el encargo) y el
clasificador de permisos **negó la orden** («Undermining Oversight»), igual que en las filas 753 y 754. Siguiendo
`docs/METODO-COMUN.md` 3.C no se buscó ningún rodeo ni se reintentó.

**Dónde está el trabajo.** Rama `fila-787` (commit 52ce470; no está en `main`): `js/molde-nuevo.js`, `js/molde-nuevo-aplicar.js`,
`js/molde-nuevo-pantalla.js`, `datos-biblioteca/molde-nuevo.json`, el arreglo del tema 795 en `js/tipos-unir.js`, el enganche en
`js/herramientas.js`, `js/ajustes-reparto.js` y `js/cargar-piezas-3.js`, `js/novedades.js`, `pruebas/molde-nuevo.mjs` (nueva) y
`pruebas/ajustes-cuatro-pestanas.mjs` (ajustada). Notas de lo hecho y de lo no hecho (copia al correo del centro): `docs/787-PASAR-LOS-TIPOS-AL-MOLDE-NUEVO.md`.

**Qué falta** (en este orden): 1) servidor local y revisor con contexto limpio (`docs/REVISOR-GUION.md`); 2) con la APROBADA, publicar la
rama en la dirección de prueba y dejar la fila en `ESPERA TU VISTAZO`; 3) con el vistazo, fusionar en `main` y publicar una sola vez.

**Frase que tiene que escribir Francisco:** «Permito a la sesión arrancar `python3 -m http.server` en un puerto local para el revisor
de la fila 787, y pararlo con `kill <PID>` al terminar», o mejor, una regla de Bash permanente para `python3 -m http.server`.
