# Reglas del negocio del Gestor de Asuntos

Decisiones de Francisco ya tomadas, para que ninguna conversación nueva las contradiga. Desde el
4-dic-2026 están partidas por zonas (fila 85 de `fmargon780/metodo-apps`): al diseñar se lee este
índice y, entera, la zona del tema. Cada zona guarda solo la regla que vale hoy, una por línea y con
su fecha. Una regla nueva va a su zona y sustituye a la que cambie; lo sustituido, tal cual, al final
de `docs/reglas-negocio/HISTORIA.md`. Una regla que toca dos zonas se escribe en una y la otra
remite a ella. Tope: este índice, 8 KB; cada zona, 20 KB.

**Prueba de diseño (del 5-dic-2026 al 3-ene-2027, decidida por Francisco el 5-dic-2026).** Hasta esa fecha, toda
idea o tema de esta app se diseña como dice `revisiones/PRUEBA-DISENO.md` de `fmargon780/metodo-apps`:
léelo antes de tu primer mensaje de diseño. Lo grande, por sus cuatro pasos; lo pequeño y lo mediano,
por su versión corta. Pasado el 3-ene-2027 esta nota no vale.

## Reglas para toda la app

- **Un asunto es un solo hecho:** se hace un asunto por cada expulsión, «y esta es la norma general» (5-nov-2026, tema 518).
- **Nombres claros:** que no haya conceptos ambiguos ni repetidos en las distintas zonas de la app; una palabra, un solo significado. El qué va sin sitio ni vía (14-nov-2026, fila 659).
- **Lo que se elige entre muchos** (plantilla, sitio, qué se hace) va en casillas que se buscan escribiendo, no en desplegables (14-nov-2026, fila 660).
- **Las pruebas se hacen solo con datos inventados**; Claude no ve nunca datos reales (19-nov-2026, tema 470).
- Hacia dónde va la app: «Hacia dónde va» de `docs/MAPA.md`.

## Las zonas

| Zona | Fichero | Qué cubre |
|---|---|---|
| Guías | `docs/reglas-negocio/guias.md` | Editor de la guía, «Solo si», lista común de tareas e hitos, fases, pasar los tipos al molde nuevo, la guía escrita desde el asunto, el mapa |
| Tareas del asunto | `docs/reglas-negocio/tareas-del-asunto.md` | Molde nuevo (lista de tareas), hitos y tareas de los asuntos con hitos, esperas, «hecho», «Por liquidar», acciones de las tareas |
| Documentos y papeles | `docs/reglas-negocio/documentos.md` | Recorrido del papel, tipos de documento, subir, generar, firmados, registro de Séneca, borrar |
| Plantillas y campos | `docs/reglas-negocio/plantillas-y-campos.md` | Plantillas, textos condicionales, lista de campos, persona del asunto, el Word en la app, masculino o femenino, cambiar datos del asunto |
| Correo y Séneca | `docs/reglas-negocio/correo-y-seneca.md` | A quién va un correo, plantillas de correo y formato, asunto y extracto, Gmail y su script |
| Lo que llega | `docs/reglas-negocio/lo-que-llega.md` | «Ha llegado», «Por clasificar», reconocer a qué asunto va, Ventanilla, facturas repetidas |
| Nuevo asunto, personas y tipos | `docs/reglas-negocio/nuevo-asunto-personas-tipos.md` | Pantalla «Nuevo asunto», altas de personas y solicitantes, custodia, tipos de asunto y clases de tercero, unir tipos |
| Vista del asunto | `docs/reglas-negocio/vista-del-asunto.md` | Cabecera y bloques, franja «Importante», ver un documento, llamadas de teléfono, peticiones de palabra |
| Cerrar y carpetas | `docs/reglas-negocio/cerrar-y-carpetas.md` | Cerrar un asunto, plazo de conservación, eliminar, nombres de carpeta, Google Drive |
| Trámites del centro | `docs/reglas-negocio/tramites.md` | Documentos para un grupo, libros de texto, Consejo Escolar, bajas y anulaciones, aula de convivencia, compras, ayuda de transporte, informes |
| Inicio, tablón y etiquetas | `docs/reglas-negocio/inicio-tablon-etiquetas.md` | Tablón, llamadas y peticiones de palabra sin asunto, etiquetas, nombre fijo de cada usuario |
| La app por dentro | `docs/reglas-negocio/la-app-por-dentro.md` | Dirección de la app, abrir rápido y refrescar, Chromebook, pruebas, tamaño de ficheros, Centro de mando |
| Historia | `docs/reglas-negocio/HISTORIA.md` | El fichero entero de antes del 4-dic-2026 y lo que se vaya sustituyendo. No se lee al diseñar |
