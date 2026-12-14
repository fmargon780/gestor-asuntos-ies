# 954 — La clase de documento de cada libro de Séneca

**Título llano:** Que cada tipo de documento tenga su clase de Séneca para el Libro de entrada y otra para el de salida
**Para qué:** que el robot rellene bien la clase de documento en los dos libros; hoy solo conoce las clases de salida y en entrada nunca acierta.
**Partes:** tema «El robot de Séneca con los casos reales»: (1) el robot hace el recorrido entero (fila 953); (2) esta; (3) el remitente o destinatario, el modo y el extracto (fila 955).

## Lo que escribió Francisco
11-dic-2026: «en «Tipo de documento» no se rellena el documento correcto».

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
- Séneca tiene una lista de clases distinta en cada libro (19 en entrada, 15 en salida; `docs/917-SENECA-VISTO.md`).
- **En el recorrido de cada tipo de documento** (Ajustes › El centro › Tipos de documento › ⋮ › «Recorrido»), donde hoy hay una lista «Clase en Séneca», habrá una casilla por libro, **de las que se buscan escribiendo**:
  - «Clase en el Libro de entrada», junto a «Se registra de entrada»;
  - «Clase en el Libro de salida», junto a «Se registra de salida».
  Solo sale la del libro que ese tipo usa: la de entrada si el papel nos llega, la de salida si lo hacemos nosotros, y las dos si nos llega y lo devolvemos resuelto.
- **Lo ya elegido se conserva** como clase del Libro de salida.
- **Para el Libro de entrada, la aplicación propone sola** la clase que se llama igual que el tipo, o igual salvo el plural (FACTURA › «Facturas», SOLICITUD › «Solicitud», RECIBÍ › «Recibí»). Sale ya puesta en la casilla y se puede cambiar. Si ninguna se llama así, la casilla queda vacía. Nunca se inventa.
- **Al registrar un tipo sin clase para ese libro**, la casilla del asiento queda vacía y sale un aviso ámbar: «El tipo FACTURA no tiene clase para el Libro de entrada. Elígela en su recorrido.» (con el nombre del tipo y del libro que toquen).

## Pantalla de prueba
- Sin pantalla: boceto aprobado por Francisco el 14-dic-2026:

      Registro en Séneca
      [x] Se registra de entrada     Clase en el Libro de entrada: [ Facturas            ]
      [x] Se registra de salida      Clase en el Libro de salida:  [ escribe para buscar ]

## Casos
- FACTURA (nos llega): solo la casilla de entrada, con «Facturas» ya propuesta.
- NOTIFICACIÓN con «Notificaciones» elegida antes de este cambio: la conserva en la casilla de salida.
- SOLICITUD-RESOLUCIÓN (nos llega y lo devolvemos): las dos casillas.
- Un tipo cuyo nombre no coincide con ninguna clase: casilla vacía y, al registrar, el aviso ámbar.
- Un documento sin tipo reconocible o sin recorrido guardado: clase vacía y el mismo aviso, con el texto que corresponda.

## Qué NO se hace en esta tarea
- Leer las listas de clases del propio Séneca: van fijas en la aplicación, con los textos vistos el 14-dic-2026.
- Cambiar nada más del recorrido.

## Notas técnicas de Claude
- **Necesita la fila 953** (el protocolo nuevo; esta fila no toca `extension-seneca/`).
- `_GESTOR/recorridos-tipos.json`: claves nuevas `claseSenecaEntrada` y `claseSenecaSalida`; la `claseSeneca` de antes se lee como `claseSenecaSalida` y se conservan las claves que no se conocen. Las dos listas, fijas en `js/recorrido-tipo.js` (texto, no el número de Séneca), copiadas de `docs/917-SENECA-VISTO.md`.
- La casilla que se busca escribiendo: la que ya usa la aplicación en otros sitios (regla de negocio del 14-nov-2026, fila 660); no un desplegable.
- La propuesta por nombre se calcula al abrir el recorrido y al registrar (sin guardarla hasta que alguien guarde el recorrido): comparar sin tildes ni mayúsculas y aceptando una «s» o «es» final.
- `js/robot-seneca.js`: la clase sale de la clave del libro que toca. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
1. En el recorrido de un tipo «Nos llega» que se registra sale solo «Clase en el Libro de entrada», con las 19 clases al buscar; en uno «Lo hacemos nosotros», solo la de salida, con las 15; en «Nos llega y lo devolvemos resuelto», las dos.
2. Las casillas se buscan escribiendo; no son desplegables.
3. Un tipo que tenía clase elegida la conserva en la de salida.
4. FACTURA abre con «Facturas» propuesta en la de entrada; un tipo sin parecido, vacía.
5. Guardar y reabrir conserva lo elegido.
6. «Registrar» de una factura rellena «Facturas» en la copia de Séneca; de un tipo sin clase, la deja vacía y sale el aviso ámbar con el nombre del tipo y del libro.

## Qué mirar al terminar
- Claude, en la aplicación real: el recorrido de FACTURA y el de un tipo de salida enseñan sus casillas.
- Claude, en el Séneca de Francisco: «Registrar» de una factura pone «Facturas»; se sale sin guardar.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
