# 1006 — La ficha hecha a mano, con su fecha de cese

**Título llano:** La ficha del personal hecha a mano dice que lo es y puede llevar fecha de cese
**Para qué:** que el personal dado de alta a mano deje de salir como «en el centro» cuando ya no está, y que las fichas hechas a mano repetidas con Séneca dejen de estar escondidas.
**Partes:** La ficha hecha a mano, con su fecha de cese (esta) · Unir una ficha hecha a mano a otra persona (fila 1007) · Pasar a Administraciones desde la ficha (fila 1008)

## Lo que escribió Francisco

Aviso de soporte del 17-dic-2026 13:39, pantalla «Personas y empresas», idea 1005 (https://drive.google.com/file/d/134QYdlRWoicyaRGq0KMuGVj4rGRKLP1h/view?usp=drivesdk):

> Haciendo etiquetas para todo el personal actual del centro, hemos visto que había 2 etiquetas que se han presentado y no correspondían.
> Una es Blázquez Somorierra, Paula (Educación Física PES), y la otra DTMa EDU-SG RRHH.
> Según he podido investigar son dos "fichas" hechas a mano.
> En el caso de la profesora se da el caso que después importamos el personal antiguo y vino la profesora (con el nombre bien puesto Somosierra), que esa no sale, porque tiene fecha de cese anterior a este año, pero la que se creo a mano no tiene ni fecha de alta ni de cierre y por eso el sistema lo toma como activo.
> El otro caso es una administración que por error se ha creado como Personal y no se puede cambiar, o al menos eso es lo que yo entiendo.

## Lo que entendió Claude (acordado con Francisco el 17-dic-2026)

- Hoy una ficha del Personal dada de alta a mano está siempre «En el centro» (no tiene dónde poner un cese), y si su nombre coincide exactamente con una persona de Séneca, la app la esconde sin avisar.
- En «Personas y empresas», la cabecera de una ficha del Personal hecha a mano dice, además de lo de hoy, **«Dada de alta a mano»**.
- Si esa ficha tiene el mismo nombre que una persona de Séneca (la que hoy se esconde), **ya no se esconde**: sale en la lista y en las búsquedas con su cabecera diciendo también **«Repetida con Séneca»**. La de Séneca sigue saliendo como hoy.
- «Cambiar los datos» de una ficha del Personal hecha a mano tiene, al final, una casilla nueva **«Fecha de cese»**, con calendario; se puede dejar vacía.
- Con la fecha de cese vacía o por llegar, la persona está en el centro, como hoy. Con la fecha ya pasada, la cabecera dice **«Ya no está en el centro desde el <fecha>»**, no sale en las etiquetas del personal actual ni en nada que cuente o liste «el personal en el centro», y se la sigue encontrando para abrir o consultar sus asuntos, igual que al personal antiguo de Séneca.
- Una ficha hecha a mano sin asuntos se sigue borrando como hoy, con «Borrar».

## Casos

- Un conserje dado de alta a mano se jubila el 30-jun-2027: hasta ese día sale en el centro; desde el 1-jul-2027, «Ya no está en el centro desde el 30-jun-2027» y fuera de las etiquetas del personal actual.
- La ficha de Paula hecha a mano con la errata («Somorierra»): sigue en el centro mientras no se le ponga cese o se una a la de Séneca (fila 1007).
- «Ruiz Gómez, Ana» dada de alta a mano y después traída por Séneca con el mismo nombre: salen las dos; la hecha a mano dice «Dada de alta a mano · Repetida con Séneca».
- Una ficha hecha a mano repetida con Séneca no cuenta como persona en el centro dos veces: la repetida no cuenta en el contador del personal en el centro ni sale en las etiquetas del personal actual (la buena es la de Séneca).

## Pantalla de prueba

- Sin pantalla: boceto acordado en la conversación (cabecera con «Dada de alta a mano», «Repetida con Séneca» y «Ya no está en el centro desde el …»; casilla «Fecha de cese» en «Cambiar los datos»).

## Qué NO se hace en esta tarea

- Unir la ficha a otra persona (fila 1007) y pasarla a Administraciones (fila 1008).
- Que la app descubra sola fichas parecidas por el nombre («Somorierra» / «Somosierra»): no se hace, por decisión de diseño (uniría a personas distintas).
- Fecha de cese para Empresas, Otros o alumnado: solo Personal.

## Notas técnicas de Claude

- `js/datos.js`, `LISTAS.PERSONAL.cabecera`: añadir la columna `Fecha de cese` al final. `cargarLista` ya lee por título y conserva columnas; los `personal.csv` sin esa columna siguen valiendo. En `cargarLista` (o donde se monte la persona a mano), `fechaCese` = esa columna y `enElCentro = !U.yaPaso(fechaCese)` para PERSONAL (hoy fijo a `true`). `deSeneca: false` ya marca la ficha a mano.
- `js/datos-personal.js` (≈277-291): hoy la ficha a mano con nombre normalizado ya visto en Séneca se salta (`vistos`). Dejar de saltarla: entra en la lista con `repetidaConSeneca: true` y `enElCentro: false` (no cuenta ni sale en etiquetas). El contador `enElCentro++` debe contar solo las que tengan `enElCentro` de verdad.
- La casilla de fecha en «Cambiar los datos» (`js/tercero-cambiar-datos.js`, que pinta un campo por columna de `def.cabecera`): la columna `Fecha de cese` va como fecha con calendario, enganchada con `U.alTerminarFecha` si guarda sin botón (regla de `docs/CONTEXTO-CORTO.md` §6); se guarda en el formato de fecha que ya usa la app. Comprobar que el alta (`App.altaTercero`) no pide la fecha de cese o la deja vacía.
- Cabecera: `js/ficha-persona.js` línea ≈176 (`cabeceraSimple`): añadir «Dada de alta a mano» si `p.categoria === 'PERSONAL' && p.deSeneca === false`, «Repetida con Séneca» si `p.repetidaConSeneca`, y «Ya no está en el centro desde el <fecha>» cuando el motivo es su cese a mano (`App.motivoFuera` si encaja). Una repetida con Séneca sin cese no dice «Ya no está en el centro» (su `enElCentro: false` es solo para no contarla dos veces): su cabecera dice «Dada de alta a mano · Repetida con Séneca».
- Revisar los demás usos de `enElCentro` del personal (`js/asuntos-nuevo.js`, `js/asuntos-nuevo-campos.js`, `js/ajustes-centro.js`, `js/actividades-informe.js`, `js/etiquetas-pantalla.js`, `js/datos-resumen.js`, `js/ficha-tercero.js`) para que la ficha a mano con cese pasado se comporte como el personal antiguo de Séneca.
- `Datos.quitarDeLista` (`js/datos-listas.js` ≈114) quita la primera fila por nombre: con las repetidas ahora visibles, hacer que quite por nombre **y** documento cuando se le pase la persona (lo usa «Borrar»). La fila 1007 lo da por hecho.
- Demostración (`js/demo/`): añadir al personal a mano un caso con cese pasado, uno con cese futuro y uno repetido con Séneca (`docs/CASOS-DE-PRUEBA.md`).
- Novedades: una línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- En la demostración, «Personas y empresas» › Personal: una ficha hecha a mano dice «Dada de alta a mano» en su cabecera; una de Séneca no lo dice.
- «Cambiar los datos» de una ficha hecha a mano tiene «Fecha de cese» con calendario; poner una fecha pasada y guardar: la cabecera dice «Ya no está en el centro desde el <esa fecha>».
- Esa persona ya no sale en Etiquetas › Personal con todo el personal actual; sí sale al buscarla en «Nuevo asunto».
- Con una fecha futura: sigue «En el centro» y sale en Etiquetas.
- La ficha repetida con Séneca sale en la lista con «Repetida con Séneca» y no sale en las etiquetas del personal actual; la de Séneca sí sale (si está en el centro).
- Borrar una ficha hecha a mano sin asuntos que tiene el mismo nombre que otra: se borra esa y no la otra.

## Qué mirar al terminar

- Abrir la ficha hecha a mano de Paula: su cabecera dice «Dada de alta a mano».
- En Etiquetas, «todo el personal actual», no sale ninguna ficha con cese pasado.

## Revisión y respuestas durante el trabajo
