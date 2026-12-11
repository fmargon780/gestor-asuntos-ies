# 825 — Cómo prepara Claude cada guía (lo aprendido con COMPRA)

Escrito el 5-dic-2026 después de la guía de COMPRA, a petición de Francisco («analiza cómo se ha hecho hasta ahora y
mira qué puedes mejorar, aunque haya que montar otros desarrollos»). Lo lee Claude antes de preparar cada uno de los
tipos que quedan de la fila 825.

## Qué salió mal con COMPRA

1. **La guía vieja ya decía lo que Francisco tuvo que corregir.** Sus hitos tenían las dos ramas (factura en PDF con
   firma digital, factura en papel con sello y firma a mano) y la pregunta de la esquina del sello. Claude la leyó por
   encima. Hicieron falta dos vueltas.
2. **Claude no miró qué sabe hacer la app antes de proponer.** El recorrido «Nos llega y lo devolvemos resuelto»
   (fila 802) marcaba sola la firma de Dirección; Claude lo encontró en la tercera versión, cuando Francisco pidió revisar.
3. **Se fijaron cosas que nadie sabía** (quién firma el pedido). En un centro nuevo para Francisco, la guía tiene que
   quedar abierta: lo variable se elige en cada asunto (la ventana «¿Quién lo firma?» de la fila 803) o va en «Cómo se hace».
4. **Claude no pudo ver la propuesta en pantalla.** La app real pide elegir carpetas con el selector del sistema.

## Cómo se prepara cada guía desde ahora (orden fijo)

1. Leer **entera** la guía vieja del centro (`guias.json` del Drive, no solo `repaso-guias.json`): hitos, tareas,
   preguntas con sus opciones, «explicacion», recetas (`sentido`, `plantilla`, `tipoDocumento`).
2. Leer las plantillas de ese tipo (`plantillas.json`: correos con su `adjuntar`, Word con su `tipoDocumento` y firmante)
   y los recorridos de esos tipos de documento (`recorridos-tipos.json`). Un tipo de documento que usan muchos trámites
   (COMUNICACION) no se toca: se crea uno propio.
3. Mirar las guías ya pasadas que se parecen (por ejemplo, EXPULSIÓN AULA CONVIVENCIA para EXPULSIÓN DEL CENTRO).
4. Repasar qué sabe hacer la app hoy: los tres recorridos (lo hacemos, nos llega, nos llega y lo devolvemos), «Después
   se espera a», `naceEsperando`, «¿Quién lo firma?», la firma que se detecta sola, el aviso de factura repetida…
5. La norma, si el trámite la tiene.
6. Solo entonces, la propuesta. A Francisco se le pregunta solo lo que no está en ningún sitio, de una en una y con un caso.
7. Antes de subirla, comprobar que los nombres casan con lo que hay (tipos de documento, plantillas, datos) y que un
   recorrido que ya existe no se pisa (la propuesta no lo cambia: lo deja como está).

## Desarrollos que harían falta (apuntados en la cola)

- Idea 882: que una propuesta de guía lleve también **plantillas** (dar de alta las de la biblioteca y cambiar a qué tipo
  de documento adjunta un correo). Hoy solo lleva tareas, datos y tipos de documento.
- Idea 883: **ver la propuesta en la demostración** antes de ponerla, para que Claude (y el revisor) la vea en pantalla.
- Paso de Francisco: **compartir con Claude `asuntos.json`** (como ya están `tipos.json`, `guias.json`,
  `plantillas.json`…), para ver asuntos reales de cada tipo y preguntar menos.
- Idea 879, ampliada: la esquina del sello es la de arriba a la derecha en el registro de entrada y la de arriba a la
  izquierda en el de salida (lo decía la guía vieja de EXPULSIÓN DEL CENTRO).

## Lo visto en `asuntos.json` (compartido el 5-dic-2026)

- **No sirve para contar asuntos abiertos** (corregido el 11-dic-2026). Lo abierto es lo que tiene carpeta en la carpeta de abiertos (Inicio › «Todos los abiertos»): ese día eran 6, y `asuntos.json` tenía 49 fichas, casi todas de asuntos ya archivados antes de que la ficha viajara con su carpeta (las movería «Poner en orden las fichas del ARCHIVO», en Mantenimiento). Para saber qué tipos se usan más hace falta `indice-archivo.json`, que no está compartido con Claude.
- Hay un tipo **PEDIDO** aparte de COMPRA: Diego abrió uno el 2-dic-2026 (Lyreco) con su documento PEDIDO. La guía de COMPRA
  también cubre el pedido. Pendiente de decidir con Francisco si PEDIDO sigue aparte.
- Hay un tipo **SANCION** (2 asuntos de Diego, 14-oct-2026, «A. Convivencia»): COMUNICACION registrada de salida. Se
  parece a EXPULSIÓN AULA CONVIVENCIA y a EXPULSIÓN DEL CENTRO. Pendiente de hablar.
- La guía de EXPULSIÓN DEL CENTRO usa un tipo de documento propio, NOTIFICACIÓN SANCIÓN, porque COMUNICACION se dejó
  sin recorrido a propósito (fila 787) y ponérselo cambiaría todos los trámites que lo usan.
