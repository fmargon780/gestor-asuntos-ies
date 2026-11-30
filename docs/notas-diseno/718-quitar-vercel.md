# 718 — ¿Sigue haciendo falta Vercel para el Gestor?

Apuntado el 30-nov-2026, a petición de Francisco, para revisarlo cuando acaben sus días de prueba de la dirección de GitHub (`https://gestor-asuntos-ies.github.io`). No es una fila de la cola: es solo el recordatorio de qué mirar. Lo que salga se decide con él antes de escribir nada en la cola (`METODO.md` 2.5).

## Lo que se vio el 30-nov-2026 (mirado en la cuenta de Vercel)

- El dominio `fmargon.com` **se queda**: lo usan otras apps (`cd.fmargon.com`, `bd.fmargon.com`, `normativa.fmargon.com`, `oposicion.fmargon.com`). Está comprado hasta septiembre de 2027, con renovación automática.
- La cuenta de Vercel **se queda**: tiene 15 proyectos de otras apps.
- Solo se plantea retirar el proyecto `gestor-de-asuntos`, que tiene tres direcciones: `asuntos.fmargon.com`, `pruebas.fmargon.com` (sin uso: ya no hay rama `pruebas`) y `gestor-de-asuntos.vercel.app`. La red del instituto bloquea `asuntos.fmargon.com` y `vercel.app`.

## Qué se publica hoy, y dónde

1. Producción en Vercel (`create_deployment`), una vez por fila con código.
2. La dirección de GitHub (`publicar-github.yml`), a mano tras lo anterior.
3. La dirección de prueba de GitHub Pages (`pruebas-pages.yml`), solo en filas grandes.

Quitar Vercel quita el paso 1 y lo que va con él: la espera, la comprobación en Vercel y el límite de 100 publicaciones al día.

## Qué hay que mirar antes de retirarlo

- Que Francisco y Diego hayan pasado con el botón «Pasar a la dirección nueva» (parte 2 del tema 718) y que Francisco lo diga (parte 3).
- Cambiar el flujo de publicación: que `publicar-github.yml` salga solo de `main`, sin depender de Vercel, y que la hora de la versión se siga poniendo (`scripts/version-al-publicar.mjs`).
- Cambiar la regla «una fila es HECHA solo con las dos cosas» (`docs/CONTEXTO-CORTO.md` 6 y `CLAUDE.md`): el commit en `main` y la dirección de GitHub con la misma versión.
- Mirar si la copia sin internet, el script de correo (Apps Script) o el botón de soporte usan alguna dirección de `fmargon.com` o `vercel.app`.
- Quitar `pruebas.fmargon.com` del proyecto cuando se quiera; no afecta a nadie.

## Cómo se retiraría, sin perder nada

1. `asuntos.fmargon.com` pasa a decir «La app se ha mudado» con el enlace a la nueva (parte 3).
2. Un tiempo prudente así, por si alguien entra por la dirección vieja.
3. Después, pausar el proyecto `gestor-de-asuntos` en Vercel (reversible). Borrarlo, solo si Francisco lo pide.
