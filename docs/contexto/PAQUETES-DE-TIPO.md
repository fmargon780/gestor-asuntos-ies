# Paquetes de tipo: poner al día un tipo de asunto con un JSON (fila 871)

Una sola pieza, `PaqueteDeTipo` (`js/paquete-de-tipo.js`, cálculo puro en `js/paquete-de-tipo-calculo.js`), aplica un
**paquete** a un tipo de asunto del centro. La usan las filas 807, 808, 809, 844 y 858: ninguna programa su propia pasada.
No se engancha sola a «al entrar»: la fila que la usa decide cuándo llamarla (`PaqueteDeTipo.aplicarDe('<nombre>')`).

## Cómo se llama

- `PaqueteDeTipo.aplicar(paquete, { forzar })` o `PaqueteDeTipo.aplicarDe(nombre, { forzar })` (lee `datos-biblioteca/<nombre>.json`
  con `App.leerFicheroDeLaApp`).
- Devuelve `{ estado, hecho: [frases], saltado: [frases] }`. `estado`: `hecho` · `ya` (marca puesta) · `espera` (falta lo previo)
  · `sin-tipo` (el centro no lo tiene; no se crea) · `consulta` · `ocupado` (guardado en marcha). Solo `hecho` pone la marca.

## Reglas, las mismas para todos

Una sola vez por centro (marca `paquete-<id>.json` en `_GESTOR`, con `version`) · todo por la cola de cada fichero · nada con
solo consulta · fusiona y no pisa · los asuntos abiertos no cambian (la guía se guarda con `sinLlevar`) · lo hecho y lo saltado,
en el resultado. Si algo falla a medias no hay marca y la próxima pasada sigue (todo es idempotente).

## La forma del paquete (todo es opcional salvo `id` y `tipo`)

```json
{
  "version": 1,
  "id": "ejemplo",
  "tipo": "Baja de matrícula",
  "necesita": { "marcas": ["baja-matricula.json"] },
  "marcas": { "sinHitos": true, "activar": true },
  "campos": [ { "nombre": "Motivo de la baja", "clase": "lista", "valores": ["Traslado"], "obligatorio": false, "sinPedirAlCrear": true } ],
  "valores": [ { "campo": "Motivo de la baja", "anadir": ["Fallecimiento"] } ],
  "tiposDocumento": [ { "nombre": "ACTA", "recorrido": { "entra": false, "firma": "Dirección", "registro": true, "envia": false } } ],
  "plantillas": { "indice": "BAJA MATRICULA", "pasan": [ { "nombre": "Resolución", "deTipo": "BAJA" } ] },
  "guia": [
    { "accion": "anadir", "detras": "Registrar la solicitud", "tarea": { "texto": "Avisar a Jefatura", "papel": "Secretaría", "soloSi": { "campo": "Motivo de la baja", "valores": ["Fallecimiento"] }, "comoSeHace": "…", "esperaA": "Familia" } },
    { "accion": "cambiar", "texto": "Registrar la solicitud", "soloSi": null, "comoSeHace": "Texto nuevo", "antes": { "comoSeHace": "Texto de antes" } },
    { "accion": "quitar", "texto": "Tarea que sobra" }
  ]
}
```

- `tipo`: nombre **exacto** (`t.tipo`), no nombre corto ni alias.
- `necesita.marcas`: ficheros de `_GESTOR` que deben existir (la marca de otra pasada). Si falta alguno: `espera`, nada se escribe.
- `guia`: sobre la lista de tareas del tipo (la guía «sin hitos»). Las tareas se buscan por su texto (sin mayúsculas ni tildes).
  `anadir` va detrás de `detras` (al final si no se dice; si `detras` no está, se salta); si ya está, se salta.
  `cambiar` toca `soloSi` (`null` lo quita) y `comoSeHace`: solo si lo que hay es lo de `antes[campo]`, o está vacío si no hay `antes`;
  si alguien lo cambió a mano, se salta y se dice. `quitar` se salta si no está. Las tareas llevan la forma de `docs/787-DATOS.json`.
- `valores`: añade valores a un dato de lista (propio) que ya existe o que el mismo paquete crea.
- `tiposDocumento`: crea los que faltan; el `recorrido` solo se pone si el tipo no tiene ya uno.
- `plantillas.indice`: da de alta las de la biblioteca (`plantillas/*.md`) de ese índice, sin duplicar. `pasan`: pasa al tipo la
  plantilla de ese nombre que estaba en `deTipo`.
- `marcas`: `sinHitos` pone el tipo en «Sin hitos»; `activar` quita «desactivado».

## Añadidos de la fila 864

- `anadir` admite `antesDe: "<texto de otra tarea>"` (la tarea va justo delante de esa; si no está, se salta; con `detras`, manda `detras`).
- En la tarea, `naceEsperando: true` junto con `esperaA`: al nacer un asunto «sin hitos» con esa guía, la tarea ya espera a ese responsable (`AsuntoSinHitosGuia.darTareas` pone la espera con el día de volver de `TareaPapel.diaPropuesto()`). `GuiaEsperaA.limpiar` lo quita si la tarea deja de esperar a alguien. Ejemplo: `datos-biblioteca/alumnado-absentista.json`, aplicado por `js/absentismo-tipo.js` una vez al entrar (la primera pasada que usa la pieza).

## Añadidos de la fila 807

- `lista`: las tareas de la guía de un tipo que todavía **no tiene lista de tareas** (un tipo con hitos que pasa a «Sin hitos», como «Baja de matrícula»). Se escribe antes que las operaciones de `guia`, con la forma de las tareas de `docs/787-DATOS.json`; los pasos de hitos de antes se quedan guardados sin usarse (como en la fila 787) y los asuntos abiertos no cambian. Si el tipo ya tiene una lista con tareas, no se toca y se dice en `saltado` (`PaqueteDeTipoCalculo.listaNueva`).
- `plantillas.tipoDocumento`: `[{ nombre, de, a }]`, cambia el tipo de documento de una plantilla ya cargada en el centro, solo si es del tipo de asunto y su tipo de documento es `de` (si es `a` no hace nada; si es otro, lo cambió alguien y no se toca). `PaqueteDeTipoCalculo.tipoDocumentoDePlantillas`.
- Ejemplo: `datos-biblioteca/baja-a-peticion.json`, aplicado por `js/baja-a-peticion.js` una vez al entrar; `necesita.marcas` espera a `baja-matricula.json` (fila 592) y `solicitud-resolucion.json` (fila 802, que a su vez espera al botón de la 787).

## Fila 808

- Un paquete es para **un** tipo: la fila 808 usa dos, `anulacion-matricula.json` (ANULACIÓN MATRÍCULA, con `cambiar`, dos `anadir` encadenados con `detras` y un `quitar`) y `traslado-autorizacion.json` (TRAS. MATR. VIVA, un `anadir` con `antesDe`), aplicados seguidos por `js/anulacion-traslado.js`. Sin `lista`: los dos tipos ya tenían lista de tareas (fila 787). `necesita.marcas` espera a `solicitud-resolucion.json` (fila 802) y a `molde-nuevo.json` (fila 787).
## Añadidos de la fila 844

- El `soloSi` de una tarea que se añade (`anadir`) puede llevar `ademas` (otras condiciones a la vez, `js/solo-si.js`); `MoldeNuevoAplicar._tareaDe` lo copia. En `cambiar`, el `soloSi` nuevo ya se copiaba tal cual.
- Ejemplo: `datos-biblioteca/baja-fallecimiento.json`, aplicado por `js/baja-fallecimiento.js` una vez al entrar (8 s después, tras la pasada de la 807); `necesita.marcas` espera a `paquete-baja-a-peticion.json`. Solo `valores`, `plantillas.indice` y `guia` (cuatro `cambiar` y dos `anadir`).

## Añadidos de la fila 809

- Un rótulo de la guía (fila 706) va en `lista` (y en `anadir`) como `{ "texto": "Inicio", "rotulo": true }`: `MoldeNuevoAplicar._tareaDe` lo copia como rótulo y no como tarea.
- `plantillas.alDia`: `[{ nombre, fichero, huellas: [...], alLado: { nombre, fichero } }]`, para un Word que cambia y que ya está en el centro (`PaqueteDeTipo` › `ponerAlDiaPlantillas`, con `PaqueteDeTipoCalculo.huella` y `.alDiaDePlantilla`). La huella es la de la pasada del aula de convivencia (largo y suma FNV-1a de los bytes). Si el Word del centro es el de ahora, nada; si su huella está en `huellas` (uno de los de antes de la app), se sustituye por el de ahora; si es otra (alguien lo cambió), no se toca, la versión nueva se añade al lado con el nombre y el fichero de `alLado` y sale un aviso ámbar. Se llama después de dar de alta las del índice, así que en un centro sin la plantilla no hace nada.
- Ejemplo: `datos-biblioteca/cambio-centro.json`, aplicado por `js/cambio-centro.js` una vez al entrar (9,5 s después, tras las pasadas de la 807 y la 844); `necesita.marcas` espera a `molde-nuevo.json` (fila 787). Lleva `lista` con tres rótulos y once tareas, `marcas` con `sinHitos` y `activar`, cinco datos, cuatro tipos de documento con recorrido y ACUERDO (que lo recibe si no lo tenía).
