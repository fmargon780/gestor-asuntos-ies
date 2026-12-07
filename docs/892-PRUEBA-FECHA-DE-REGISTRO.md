# 892 — Que la prueba de la fecha de registro no falle en vísperas de festivo

**Título llano:** Que la prueba de la fecha de registro no falle en vísperas de festivo
**Para qué:** que la prueba `fecha-de-registro` dé el mismo resultado cualquier día del año.
Parte del tema «Tanda de arreglos de diciembre» (888). Tarea pequeña.

## Lo que se vio (fila 875)

> Arreglar la prueba `fecha-de-registro`: los pasos 6 («desde su registro» sin fecha y «desde que se hace») cuentan desde hoy y sale 2026-12-09 en vez de 2026-12-08.

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)

- La app hace bien: un plazo que termina en festivo (el 8 de diciembre) pasa al día siguiente hábil.
- La prueba calcula lo esperado con `Plazos.sumarPlazo(i, n, 'naturales', [], [])`, sin festivos. Por eso, el día
  en que «hoy + 3» cae en festivo o en fin de semana, espera una fecha y la app da otra. El 7-dic-2026 pasa; el
  5-dic-2026 falló.
- Se corrige la prueba para que calcule lo esperado igual que la app (con los mismos festivos y la misma regla del
  último día). Nada cambia para quien usa la app.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- No se toca cómo cuenta los plazos la app.

## Notas técnicas de Claude

- `pruebas/fecha-de-registro.mjs`, función `sumar` (línea ~131) y los pasos 6 que cuentan desde hoy (líneas ~137 y
  ~148). Mirar cómo calcula la app la fecha del hito (`Hitos`, `Plazos`) y llamar a lo mismo, con los festivos del
  centro de la demostración.
- Para comprobarlo de verdad, pasar la prueba con el reloj del navegador puesto en el 5-dic-2026 (Playwright
  `page.clock`) además de con el de hoy, y dejar ese caso dentro de la prueba.

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- `npm test -- fecha-de-registro` en verde, también con el reloj en el 5-dic-2026.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
