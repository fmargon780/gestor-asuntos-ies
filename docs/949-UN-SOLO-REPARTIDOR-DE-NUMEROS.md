# 949 — Un solo repartidor de números

**Título llano:** Que dos ordenadores no den nunca el mismo número de asunto o de documento
**Para qué:** que, trabajando los dos a la vez (o uno desde casa), cada asunto y cada documento tenga un número que no se repite.

## Lo que escribió Francisco

Aviso de soporte del 14-dic-2026 a las 10:07, pantalla Inicio, web, perfil Administración, versión 14-dic-2026 · 08:21:

> he registrado un documento ayudandome el robot de Séneca y hemos detectado que se ha escrito a la vez el mismo extracto en el navegador de diego, que no tiene el robot instalado. Además el numero de registro mío se ha puesto solo en el asunto que él estaba tratando. Esto es un problema mayúsculo.

En la conversación del mismo día: «realmente creo que el problema estuvo en la duplicidad de documentos. Arreglemos esto y estoy convencido de que no volvera a ocurrir».

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)

- Lo que pasó, visto en los ficheros: el 14-dic-2026, con un minuto de diferencia, el ordenador de Francisco (asunto A26-0810, «261214 NOTIFICACIÓN SANCIÓN D26-00763.pdf», guardado a las 9:52:52) y el de Diego (asunto A26-0811, «261214 JUSTIFICACION D26-00763.pdf») dieron el mismo número de documento, **D26-00763**. Cada asunto tiene bien su propio sello de Séneca (26SM0866 y 26EM0640).
- Causa: el contador vive en `_GESTOR/numeros.json`, que cada ordenador lee de su copia local de Drive; la sincronización tarda de segundos a minutos, y los dos leyeron el mismo último número. A los números de asunto les puede pasar lo mismo.
- Francisco eligió (decisión 1, opción 1): **los números de asunto y de documento los reparte un único contador**, el programa de Google de la cuenta común que ya envía los correos del Gestor. Atiende de una en una, así que dos ordenadores nunca reciben el mismo número.
- Lo que verá quien use la app:
  - Todo igual que hoy: los números siguen correlativos (D26-00764, D26-00765…; A26-0812…). Crear un asunto o guardar un documento puede tardar un segundo más.
  - Si en ese momento no hay internet, o el programa no contesta, o este navegador no tiene guardada la dirección del programa: aviso rojo «No he podido pedir el número al programa de Google: <motivo>. No se ha guardado nada; vuelve a intentarlo.» y no se guarda ni se crea nada. Si falta la dirección, el aviso lo dice y lleva a donde se pone (el mismo sitio donde se pone para los correos).
  - Mientras el programa de Google no esté puesto al día con el código nuevo (lo pega Francisco: fila «paso de Francisco» que sigue a esta), los números se dan como hasta hoy y en Ajustes → Problemas sale, en ámbar: «El programa de Google está sin poner al día: los números se siguen dando como antes y pueden repetirse si trabajáis los dos a la vez.»
  - Desde casa funciona igual, porque el contador está en internet.
- Los documentos que ya tienen número repetido (D26-00763 en A26-0810 y A26-0811) se quedan como están: ya están registrados en Séneca y uno enviado a la familia con ese nombre.

## Pantalla de prueba
- Sin pantalla: no cambia ninguna pantalla; solo los dos avisos de arriba.

## Qué NO se hace en esta tarea
- El sellado que el robot trae de otro asiento: idea 951.
- El repaso del robot de Séneca: tema 917 (fila 916).
- No se renumera ningún documento ni asunto ya creado.

## Notas técnicas de Claude
- Script (`apps-script/gestor-correos.gs`): nueva orden de `doPost`, `accion: 'numero'`, con la misma clave. Recibe `{ clase: 'asuntos'|'documentos', ano: '26', minimo: <entero> }`; con `LockService.getScriptLock()` lee el contador de `PropertiesService` (`numero:<clase>:<ano>`), da `max(guardado + 1, minimo + 1)`, lo guarda y devuelve `{ ok, numero: <entero>, version, cuenta }`. `minimo` es lo más alto que conoce el ordenador que pide (su `numeros.json` y los `ocupados`), para que el primer número que dé el programa no repita ninguno de los ya dados. Subir `VERSION_SCRIPT` (la app ya avisa del programa sin poner al día con esa versión; usar ese mismo camino para saber si el programa conoce la orden `numero`).
- App (`js/numeros.js`): `reservar` pide el número al programa por el mismo camino que usa el envío de correo (`js/correo-enviar.js`: dirección y clave de este navegador). Con el número recibido, sigue apuntándolo en `numeros.json` (historia y respaldo). `proximo` (la vista previa) sigue siendo una estimación local; si el número dado es otro, `cambio: true`, como ya hacen quienes llaman.
- Sin respuesta, error o sin dirección: `reservar` lanza un error con el texto del aviso, y cada sitio que llama (`plantillas-documento.js`, `formularios-rellenar.js`, `actividades-informe.js`, `generar-para-relacionados.js`, `material-pedido-crear.js`, `recurrentes.js`, `repartir-crear.js` y lo que encuentre igual) no guarda nada y enseña el aviso. Los asuntos recurrentes que se crean solos sin nadie delante: si no hay número, no se crean y se reintenta en la próxima vuelta, como si no hubiera llegado su día.
- Programa sin la orden `numero` (versión antigua): se da el número como hasta hoy, y el aviso ámbar de Ajustes → Problemas.
- En modo demostración y en las pruebas, el programa se simula (como ya se simula el envío de correo).
- Añadir al final de la cola, tras esta fila, la fila «paso de Francisco» para pegar el código nuevo del programa (`docs/METODO-COMUN.md` 9), con la guía paso a paso que ya se usa para poner al día el programa de correo.

## Cómo lo comprueba el segundo revisor
- Con el programa simulado, crear un asunto y guardar un documento: el número que sale es el que da el programa, correlativo.
- Simular dos peticiones casi a la vez (dos pestañas): reciben números distintos.
- Con el programa simulado sin contestar: aviso rojo con el texto de arriba y no se crea ni se guarda nada.
- Con el programa simulado de versión antigua: los números se dan como antes y Ajustes → Problemas enseña el aviso ámbar.
- Sin dirección del programa en el navegador: el aviso lo dice y lleva a donde se pone.

## Qué mirar al terminar
- Después de pegar el programa nuevo: crear un asunto en cada ordenador casi a la vez; sus números son distintos.
- Desde casa, en el Chromebook: guardar un documento y ver que recibe número.
- En Ajustes → Problemas ya no sale el aviso del programa sin poner al día.

## Revisión y respuestas durante el trabajo
- (14-dic-2026) Revisor (servidor local, contexto limpio): APROBADA (6 puntos y 3 fijas, todo BIEN). Nada que no pidiera el texto.
- No visto: el programa de Google de verdad (solo se probó su código con un contexto simulado, `pruebas/un-solo-repartidor-de-numeros.mjs`) ni dos ordenadores reales: va en la fila 953, paso de Francisco, pegar el código nuevo. Hasta entonces los números se dan como antes y Ajustes → Problemas lo avisa en ámbar.
- Aviso del revisor, no es fallo: en la demostración con la marca `gestor-demo-numeros` puesta, al recargar Inicio sale vacío (efecto de la marca); y en una ejecución salió «el A26-0031 lo acaba de usar otro ordenador» (la vista previa es una estimación local; el aviso es el de siempre, fila 275).
- Decisión: con material-pedido-crear el asunto se crea antes de pedir el número de su documento; si falla ese número, queda el asunto sin documento y el fallo se dice (camino ya existente).
- Prueba `inicio-columnas` falla también en main sin este cambio (layout): fila 954.
