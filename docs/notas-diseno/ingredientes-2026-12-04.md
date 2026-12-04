# Ingredientes comunes de la cola pendiente (4-dic-2026)

Repaso de Claude, a petición de Francisco («cocinar por lotes»: lo que varias filas necesitan se hace
una vez y después cada fila lo usa). Método: `fmargon780/metodo-apps`, `docs/83-lotes.md`.
Se leyeron las notas técnicas de las 25 filas PENDIENTE.

## Ingredientes que salen

### 1. Aplicar un paquete de cambios a un tipo de asunto
- **Lo necesitan:** 807, 808, 809, 844 (al entrar, una vez) y 858 (con un botón). La 806 pone una
  plantilla al entrar, igual.
- **Lo que hoy escribe cada instrucción por su cuenta:** marca de hecho en `_GESTOR`, `ColaGuardado`,
  `SoloConsulta.activo()`, fusionar sin pisar, mirar si falta la fila previa y volver a mirar al
  entrar, buscar las tareas por su texto y no tocar si alguien las cambió, decirlo en el registro;
  añadir tareas a la guía (`texto`, `papel`, `soloSi`, `comoSeHace`, `esperaA`), crear datos, tipos
  de documento con su recorrido y plantillas.
- **La pieza:** una función que recibe un paquete (un JSON con guía, datos, tipos de documento,
  recorridos y plantillas) y lo aplica a un tipo con esas reglas. Parte de `js/molde-nuevo-aplicar.js`
  (fila 787), que ya aplica guías con ese formato.
- **Después:** cada una de las cinco filas es su paquete (un fichero en `datos-biblioteca/`) y, la
  858, su botón.

### 2. Una tabla con las personas del asunto en un Word
- **Lo necesitan:** 806 (relación del grupo para firmar) y 864 B (listado del alumnado absentista).
- Las dos son un hueco `{{TABLA …}}` sobre los relacionados del asunto, con unidad y Nº escolar
  buscados como ya hace la app; la 806 añade una tabla por unidad con salto de página.
- **La pieza:** el hueco de tabla de las personas del asunto en `js/tablas-datos.js` y
  `js/docx-tabla.js`, con columnas a elegir y el corte por unidad como opción.

### 3. Escribir dentro de un párrafo del Word sin romper el formato
- **Lo necesitan:** 839 (poner un campo en un punto sin texto señalado) y 859 (cambiar el nombre de
  un campo en el Word, también cuando la marca está partida en varios trozos de formato).
- **La pieza:** leer un párrafo como texto seguido sabiendo a qué trozo de formato va cada letra, y
  escribir o sustituir en una posición sin romperlo. Funciones puras, con su prueba. Junto a
  `js/docx-sustituir.js`.

## Lo que no es ingrediente
- 838, 840, 859 y 860 comparten los datos de los campos: lo resuelven los lotes A (838 y 859) y B (839
  y 840), en ese orden.
- 845 y 869 tocan la misma entrada del índice del archivo: basta con que no vayan a la vez.
- 762, 814, 815, 832, 843, 846, 867, 868, 870 y 708: cada una va sola; no comparten piezas.
