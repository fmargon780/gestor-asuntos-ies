# 813 — Las actas de la mesa electoral

**Título llano:** Las actas de la mesa electoral, una por sector, desde la tarjeta «Candidaturas»
**Para qué:** que las actas de constitución de la mesa y de elección de representantes salgan solas
en cada convocatoria, con las candidaturas y los puestos ya puestos y la norma de ese año.
**Partes:** del tema «Documentos del centro tal como son»: 1) «Tablas y recuadros al convertir un
PDF en plantilla» (fila 812); 2) esta.

## Lo que escribió Francisco

Idea 685 (16-nov-2026): «Que en el tipo de asunto Elecciones al Consejo Escolar se añadan estas
plantillas para que el año que viene salgan solas.» Son las cuatro actas de constitución de la mesa
electoral y de elección de representantes (madres y padres, alumnado, profesorado y PAS). El
modelo, sin nombres de personas, y la norma de este año están en `docs/685-ACTAS-MESA-ELECTORAL.md`:
**léelo entero antes de empezar.**

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

- En la tarjeta «Candidaturas» del asunto de las elecciones, un botón **«Actas»** junto a
  «Papeletas».
- Abre una ventana con un bloque por sector (Alumnado, Madres y padres, Profesorado, PAS). En cada
  uno: **«Día»** y **«Hora»** de la votación, y **«Miembros de la mesa»**: se añaden escribiendo el
  nombre en una casilla que busca entre las personas que conoce la app (alumnado, tutores legales,
  personal); si no la encuentra, se puede dejar el nombre tal cual se escribió. Cada miembro se
  quita con su ✕.
- Arriba de los cuatro bloques, una casilla grande **«Norma de esta convocatoria»**: el texto del
  punto 7 del acta. En un asunto nuevo sale vacía, con esta ayuda debajo: **«Copia aquí lo que dice
  la resolución de esta convocatoria sobre la custodia de las actas. Cambia cada dos años.»** Sin
  ella escrita, «Hacer las actas» está apagado, con «Falta la norma de esta convocatoria.» al pasar
  el ratón.
- Lo escrito en la ventana se guarda en el asunto: al volver a abrirla sale como se dejó.
- Abajo, **«Hacer las actas»**: un Word por sector, guardado en el asunto con el tipo de documento
  ACTA. Un sector sin día, sin hora o sin miembros se hace igual, con esas partes en blanco para
  escribir a mano, y la ventana lo avisa en ámbar antes: **«Al acta de <sector> le falta: <lo que
  falte>. Saldrá en blanco.»**
- Lo que pone la app en cada acta: el curso y el centro; el director, de los cargos del centro; día,
  hora y miembros de la mesa; las candidaturas **admitidas** del sector por apellidos (en madres y
  padres, con la asociación que la presentó); la tabla «Candidatura · Nº de votos» con una fila por
  candidatura y los votos en blanco; tantas líneas en blanco de elegidos como puestos (la misma
  cuenta que las papeletas: por unidades, y uno menos en madres y padres si la AMPA ha designado
  representante); y la norma escrita en la ventana.
- Votos, horas de apertura y cierre, resultados y reclamaciones salen en blanco: se rellenan en la
  mesa.
- Las cuatro actas son **plantillas del centro** del tipo ELECCIONES CONSEJO ESCOLAR, una por
  sector, que se pueden retocar o descargar en Word como las demás.

## Pantalla de prueba

- No se pidió. Lo que verá la usuaria es lo escrito arriba.

## Qué NO se hace en esta tarea

- Rellenar los votos o los elegidos desde la app.
- Tareas de la guía de las elecciones: las actas salen del botón, no de una tarea.

## Notas técnicas de Claude

- Cuatro plantillas nuevas en `plantillas/` (`acta-mesa-alumnado.md`, `acta-mesa-familias.md`,
  `acta-mesa-profesorado.md`, `acta-mesa-pas.md`), hechas con `scripts/hacer-plantillas.mjs`, con el
  texto de `docs/685-ACTAS-MESA-ELECTORAL.md` y las diferencias por sector que dice. `tipo:
  ELECCIONES CONSEJO ESCOLAR`, `tipoDocumento: ACTA`, firmas como dice el modelo (bloque sin
  bordes que no se parte entre páginas). Entran con «Cargar plantillas» como las demás del centro.
- Las partes que cambian van en párrafos propios con marcas de la ventana (por ejemplo
  `{{ACTA_MIEMBROS}}`, `{{ACTA_CANDIDATURAS}}`, `{{ACTA_VOTOS}}`, `{{ACTA_ELEGIDOS}}`,
  `{{ACTA_NORMA}}`, `{{ACTA_DIA}}`, `{{ACTA_HORA}}`); la tabla de votos con `Docx.ponerTabla`
  (`js/docx-tabla.js`). El director, con la marca que ya usan las plantillas para Dirección.
- Pieza nueva `js/candidaturas-actas.js` (menos de 400 líneas), gemela de
  `js/candidaturas-papeletas.js`: usa su `crucesDe`, su lectura de unidades y lo que guarda de la
  AMPA designada (exponerlo si no lo está). El botón se añade en `js/candidaturas-ficha.js`.
- Lo de la ventana se guarda en la ficha del asunto (por ejemplo `actasMesa: { norma, sectores:
  { <sector>: { dia, hora, miembros: [{ nombre, clave? }] } } }`), con `App.anotarLista` o el
  guardado de la ficha que ya usa `js/candidaturas.js`; nunca `Copias.guardar` directo.
- El buscador de personas, el de la app (el que usa «Una persona del asunto» o los destinatarios),
  admitiendo texto libre.
- Nombres de documento por las reglas de siempre (`AAMMDD ACTA D26-…`).
- Demostración: el asunto de elecciones de la demo ya tiene candidaturas; que sirva para probar.
- Novedades: «En las elecciones al Consejo Escolar, «Actas» saca el acta de la mesa de cada
  sector.»

## Cómo lo comprueba el segundo revisor

- «Actas» sale junto a «Papeletas» y abre la ventana con los cuatro sectores y la norma.
- Sin norma, «Hacer las actas» está apagado con su texto.
- Lo escrito se conserva al cerrar y volver a abrir.
- Salen cuatro Word, tipo ACTA, en el asunto; cada uno con solo las admitidas de su sector, la tabla
  de votos con una fila por candidatura, y las líneas de elegidos que dice la regla (también con la
  AMPA designada).
- Un sector sin miembros sale con el aviso ámbar y el hueco en blanco.
- Las cuatro plantillas salen en Herramientas → Plantillas del tipo ELECCIONES CONSEJO ESCOLAR.

## Qué mirar al terminar

- (Claude, con Chrome, en la demostración) Hacer las actas del asunto de elecciones y abrir las de
  madres y padres y PAS.
- (Francisco) Comparar una de ellas con el acta que hizo el 16-nov-2026.

## Revisión y respuestas durante el trabajo


- (1-dic-2026) Decisiones técnicas: los datos de cada acta (día, hora, miembros, norma) se guardan en la lista `actasMesa` de la ficha del asunto, también al cancelar la ventana. La AMPA designada se toma de lo que se marcó al sacar las papeletas (sin casilla nueva en esta ventana). El curso sale como `{{DATO ACTA CURSO}}` (el del centro) porque el asunto de elecciones no lleva «Año académico». Las plantillas no usan «elegidos/as» ni «Presidente/a» para que el motor no pregunte el sexo de la persona del asunto. El bloque de firmas lleva «no partir la fila» (`scripts/hacer-plantillas.mjs`); solo se regeneraron las cuatro actas.

- (1-dic-2026) Revisión: la primera vez, RECHAZADA por un solo punto (las firmas del acta quedaban en dos tablas y podían partirse entre páginas); se juntaron en una sola fila que no se parte y un revisor nuevo desde cero la APROBÓ (también con actas de hasta ocho páginas). Coincide todo lo demás. No lo he podido ver: el caso de 12 unidades o más (5, 5, 8, 1), porque el centro de la demostración tiene 7 unidades; lo cubre la cuenta de `CandidaturasPapeletas.crucesDe`, ya probada en las papeletas. Sobra: «Hacer las actas» abre sola la última acta en el visor. Día y hora ahora se guardan también al escribir.
