# Casos de prueba de la demostración grande

Fila 711 (19-nov-2026). Todo inventado, con semilla fija: salen siempre los mismos. Se ven con
`?demo=1&auto=1&grande=1` (sin `grande=1` la demostración es la pequeña de siempre). El juego grande **se suma** al pequeño: sus
casos (vencido, dormido, esperando a un tercero o a una Administración, reservado, recurrente, firmado y sellado, correo con adjunto,
Administración con varios departamentos, nombre de pila de más de 40 caracteres, hilo registrado…) siguen donde estaban (`docs/COPIA-DE-PRUEBAS.md`).

Tamaño (constante `Demo.grande.TAM` en `js/demo/datos-grande-personas.js`): 700 alumnos, 55 personas de personal, unos 50 asuntos abiertos y 400 cerrados en
tres cursos (el Archivo suma además los cursos de siempre de la demostración). Los asuntos grandes se montan en segundo plano: Inicio los va sumando durante unos segundos tras entrar. Se dejó por debajo de lo pensado (150 y 1.500) porque con ese tamaño la demostración tardaba más de 25 s en entrar.

**Las filas siguientes añaden aquí sus propios casos** (una línea cada uno) y a los datos, cuando su instrucción lo pida.

## Personas (RegAlum.csv)
| Caso | Cómo verlo |
|---|---|
| Homónimos | «Nuevo asunto» → buscar «Homónimo»: «Homónimo Primero, Antonio» sale dos veces, en unidades distintas |
| Hermanos | uno de cada veinticinco alumnos tiene un hermano en otra unidad con los mismos apellidos y tutor; buscar un apellido repetido |
| Apellidos compuestos | «de la Cruz del Río, Mª Carmen» y «del Valle y de la Peña, Íñigo» |
| ñ y tildes | «Muñoz Peña, Ñusta Núñez» |
| Nombre de pila larguísimo | «Caso Nombrelargo Dosapellidos, María Concepción Josefa Remedios Dolores Trinidad Soledad» |
| Alumno sin número escolar | «Sinnúmero Escolar, Aspirante» (columna «Nº Id. Escolar» vacía) |
| Cambia de grupo | «Cambiado de Grupo, Leo»: una fila con la unidad nueva y otra, en «Baja», con la anterior |
| Baja a mitad de curso | «Bajademediocurso Ruiz, Pilar» (estado «Baja») |
| Custodia dicha y compartida | «Custodia Compartida, Hugo» (dos tutores, custodia de la primera) |
| Custodia que no coincide | «Custodia Dudosa, Vera» (custodia «Abuela materna») |
| Tutores sin custodia dicha | «Sin Custodia Dicha, Noa» |
| Tutores con DNI, NIE y pasaporte | `tutores.csv`: «Tutor Con Dni, Pilar», «Tutor Con Nie, Mohamed», «Tutor Con Pasaporte, Olga» |

## Terceros
| Caso | Cómo verlo |
|---|---|
| Empresa con nombre comercial | «Grande Suministros del Sur, S.L.» (Gran Sur) y «…del Norte, S.L.» (Gran Norte) |
| NIF repetido | esas dos empresas comparten el NIF `B20000001` |

## Asuntos
La descripción «CASO …» solo se ve en «⋯» → «Cambiar el asunto»; el buscador de Inicio no busca por ella: localiza el asunto por su tercero.

| Caso | Cómo verlo |
|---|---|
| Muchos del mismo tercero | ocho «CERTIFICADO» abiertos de «Homónimo Primero, Antonio» |
| Uno con 50 documentos | asunto de «de la Cruz del Río, Mª Carmen» con la descripción «CASO 50 DOCUMENTOS» |
| Uno del curso anterior | descripción «CASO CURSO ANTERIOR», de «Muñoz Peña, Ñusta Núñez», todavía abierto |
| Uno vencido | descripción «CASO VENCIDO», de «Custodia Dudosa, Vera», abierto hace más de un año |
| Grupo con datos de la lista (fila 722) | asunto «GRUPO 2ºB»: la columna «Número de título» (`{campo:Número de título}`) tiene un valor para cada una (T-26-101…) menos Vera Gallardo, que sale vacía; sin pantalla de prueba |
| Expulsión al aula de convivencia, con su nota (fila 723) | solo con `?demo=1&auto=1&aula=1`: el tipo «EXPULSIÓN AULA CONVICENCIA» pasa a «Sin hitos» con su lista de tres tareas; «Soto Lara, Daniel» es un asunto de antes, con sus hitos; «Rubio Vega, Marina» nace con la lista, con «Primer día» (23-nov-2026) y «Días lectivos» (3) ya puestos; «Lara Pardo, Hugo» nace con los dos datos vacíos |
| Crear varios desde el aviso del aula de convivencia (fila 724) | con `?demo=1&auto=1&aula=1`, «Nuevo asunto» con el tipo «EXPULSIÓN AULA CONVICENCIA» → «Crear varios desde una lista». Aviso 1: «Navarro Gil, Lucía (2º B) 3 días, del 18 al 20 de noviembre.» + «Enviado el 14/11/2026 …». Aviso 2: «Ortega Paz , Darío (2º B) 4 días, del martes 3 al viernes 6 de noviembre.» y «Pardo Luna, Nerea (2º B) 3 días, del martes 3 al viernes 5 de noviembre.» (la segunda línea no cuadra: el 5 de noviembre de 2026 es jueves) + «Enviado el 27/10/2026 …». Todo inventado |
| Material de oficina (fila 750) | «Material» › «Catálogo»: siete categorías (Papel, Sobres, Escritura, Tóner y tinta, Archivo, Pequeño material y Cartulina) y catorce artículos, con «Cartulina A3 Azul Satinado 180 g» y «Cartulina A4 Azul Mate 180 g» como dos; «Lo que falta»: cuatro líneas apuntadas por Diego y Francisco y el destino «Dpto. de Lengua» (`js/demo/datos-material.js`) · «Pedir lo marcado» (fila 752): con las cuatro líneas marcadas hay tres proveedores con precio (Copistería Central, Papelería La Esquina y Suministros Escolares Dobla); el artículo de sobres no tiene precio de Esquina (casilla «sin precio») y Dobla está cerca del tope de 15.000 € · «Pedido y factura» (fila 754): tres asuntos COMPRA ya con pedido, sin documento: dos de Suministros Escolares Dobla (hace 12 y 5 días, para juntar en una factura) y uno de Papelería La Esquina (`Demo.material.pedidos`) · Devoluciones (fila 755): en cualquiera de esos pedidos, escribir «1» en «Devuelto» de una línea hace salir «Factura rectificativa (abono de lo devuelto: … sin IVA)»; para ver el abono conforme con el pedido de papel A4 a 2,15 €: base −2,15, IVA −0,45, total −2,60 (o los mismos importes en positivo) · «Suministros Dobla Norte, S.L.», sin correo, para ver que «Pedir precios de lo marcado…» no deja marcarlo (fila 753) · fila 801: «Papel A4 80 g Reciclado» ya no se compra y tiene precio, «Cartulina A4 Rojo Mate 180 g» no se usa en ningún sitio (se puede borrar) y «Fundas» es una categoría vacía (se puede borrar) |
| Devolución de libros en dos tipos (fila 779) | `pruebas/tipos-nombre.mjs`, apartado 3b: la plantilla «Devolución de libros de gratuidad» colgada de TRASLADO con el nombre de antes pasa a ANULACIÓN MATRÍCULA con el nombre nuevo, TRAS. MATR. VIVA recibe la suya, pulsar otra vez no añade nada y cargadas por tipo no se llevan la plantilla de uno a otro |
| Llamadas sin asunto (fila 843) | en Inicio, «Ha llegado: 3 llamadas por clasificar»: dos recibidas (la madre de Aguilar Ponce, Pablo; la madre de Klein Soto, Ana, ya «corregida») y una a «Copistería Central» que no contestó; en «Llamadas sueltas (2)», un comercial y la Inspección. «Quién ha llamado»: «aguilar» (tutora con sus hijos), «fuentes» («La familia de Fuentes Calvo, Rubén»), «bonilla» (Personal), «copisteria» (Empresa) |
| «Solo si» por enseñanza (fila 781) | `pruebas/guia-como-lista-de-tareas.mjs`, apartado 8b: «Solo si el alumno es de E.S.O.» con alumno de 3º ESO (sale), de 1º Bachillerato (no sale) y sin unidad («Falta: Enseñanza del alumno»); la Diversificación cuenta como E.S.O. |
| Envío por la Ventanilla (fila 782) | `pruebas/tarea-de-papel.mjs`, apartado 25b: un tipo «Otro centro u organismo» por «Ventanilla Electrónica»; con el documento firmado y sin registro, «Enviado» sin hacer; al llegar el registro de salida, «Registrado» y «Enviado» hechos y la tarea hecha |
| Copiar tras una tarea de papel (fila 783) | `pruebas/guia-como-lista-de-tareas.mjs`, apartados 3 y 11: la guía de un tipo «sin hitos» con «Hacer el oficio» (papel OFICIO COPIA, que se registra) seguida de «Copiar a Ausencias»; antes del registro no se copia, tras el registro aparece el fichero en la carpeta y la tarea queda hecha |
| Relación del grupo para firmar (fila 806) | solo con `?demo=1&auto=1&relacion=1`: asunto «GRUPO Huelga de alumnado», con ocho personas: alumnado de 1º A, 1º Bach A, 2º B (dos), 2º Bach B y 3º A, y dos sin unidad (una del personal, «Bonilla Cascado, Manuel», y un alumno que no está en el listado, «Sinlistado Pérez, Aitor»). «Generar documento ▾» › «Otra plantilla…» › «Relación del grupo para firmar» saca un Word de seis páginas (cinco unidades y «Sin unidad»); `pruebas/relacion-grupo.mjs` |
| «Añadir uno ya hecho…» (fila 786) | `pruebas/tarea-de-papel.mjs`, apartados 8, 8b y 32: el menú de «Generar documento ▾» de una tarea de papel que hacemos lleva «Añadir uno ya hecho…» detrás de «Otra plantilla…», abre la ventana de añadir con el tipo puesto; con una sola plantilla también es menú |
| Mucha gente y mucho archivo | Inicio con decenas de asuntos; «Archivo» con tres cursos |
| «Después se espera a» (fila 785) | `pruebas/espera-despues.mjs`: el editor de la guía (desplegable y marca ⏳); una tarea sin papel que espera al marcarla y se hace con «Ya ha llegado»; una nota enviada que espera en vez de quedar hecha; «Recibir…» que espera al hacerse la de encima; `pruebas/aula-convivencia.mjs`, apartados 17b y 18, para la expulsión al aula |

## Documentos
| Caso | Cómo verlo |
|---|---|
| «Nos llega y lo devolvemos resuelto» (fila 802) | con `?demo=1&auto=1`: asunto «Lara Vidal, Nuria» (ANULACIÓN MATRÍCULA): la solicitud llega con una firma y su registro de entrada, y «Firmado» no sale; asunto «Moya Ríos, Álvaro»: la solicitud con dos firmas y un PDF suelto con los dos sellos (ENTRADA y SALIDA): al elegir el documento se anota el de salida y «Registrado de salida» se marca solo. Pruebas: `pruebas/nos-llega-y-lo-devolvemos.mjs` |
| Elegir quién firma un papel (fila 803) | con `?demo=1&auto=1`: en un asunto «lista de tareas», una tarea de papel con un OFICIO («Secretaría, con visto bueno de Dirección») ya generado: «Poner a la firma» → «¿Quién lo firma?» con el visto bueno marcado; elegir «Dirección» → «A la firma de Dirección» y una sola firma lo da por firmado; dejarlo como estaba → «Secretaría y Dirección» y hacen falta dos. Prueba: `pruebas/elegir-quien-firma.mjs` |
| PDF sin Word con tabla y recuadro con líneas (fila 812) | asunto «Aguilar Ponce, Pablo» → Documentos → «RELACION» → ⋮ → «Convertir en plantilla»: tabla de 4 × 3 con la última fila unida y un recuadro (con `?demo=1&auto=1`) |
| Cambiar un dato ya escrito y volver a generar la nota (fila 837) | con `?demo=1&auto=1&aula=1`: asunto «Rubio Vega» (EXPULSIÓN AULA CONVIVENCIA) → Campos de este asunto → «Días lectivos» → «Cambiar»: la ventana trae el valor de ahora; al guardar, el aviso verde trae «Volver a generar «…»» |

## Todavía sin caso (se añadirán cuando una fila los necesite)
Un asunto con 30 tareas · un asunto cerrado y reabierto · documentos Word en cantidad · tipo desactivado, plantilla sin uso, campo de lista vacío con «Solo si» y
plazos en festivo o en el cambio de curso · los listados de Séneca en Latin-1 con `;` y fechas `dd/mm/aaaa` (los de la demostración se escriben en UTF-8).

- (fila 824) Con `?demo=1&auto=1&aula=1`, el tipo EXPULSIÓN AULA CONVICENCIA trae cambios por repasar de cada clase (`js/demo/datos-cambios.js`): una tarea añadida igual en dos asuntos, una frase cambiada, una tarea borrada, un dato añadido y una plantilla usada.

- (fila 864) Con `?demo=1&auto=1&absentismo=1`: tres alumnos inventados en el RegAlum (`js/demo/datos-absentismo.js`): Ruiz Moreno, Elena (1º B, dos tutores con teléfono), Vega Lozano, Paula (1º B, un solo tutor) y Castillo Pardo, Mario (2º A, dos tutores y ningún teléfono); el organismo «Servicios Sociales Municipales» y un asunto de ALUMNADO ABSENTISTA con los meses puestos y cuatro tareas (la primera esperando a Jefatura). Para el listado: «+ Añadir varios» › «Pegar una lista» con esos tres nombres y «Lorente Casas, Álvaro» (no está en el centro) y, en «Generar documento ▾ › Otra plantilla…», «Oficio de remisión de alumnado absentista».

- (fila 807) Con `?demo=1&auto=1&bajapeticion=1` (`js/demo/datos-baja-peticion.js`): el tipo «BAJA» de antes con el asunto de Delgado Prieto, Iker (con sus tres hitos), los tipos de documento SOLICITUD-RESOLUCIÓN (con el recorrido de la fila 802), ANEXO y CERTIFICADO y la marca de la fila 802; al acabar de montar, la pasada de la fila 592 y la del paquete `baja-a-peticion`, y tres asuntos nuevos de «Baja de matrícula»: Aguilar Ponce, Marina (1º de ESO, a petición), Fuentes Calvo, Rubén (1º de Bachillerato, a petición) y Castro Reina, Noa (2º de ESO, traslado al extranjero). Prueba: `pruebas/baja-a-peticion.mjs`.

- (fila 808) Con `?demo=1&auto=1&anulaciontraslado=1` (`js/demo/datos-anulacion-traslado.js`): «ANULACIÓN MATRÍCULA» y «TRAS. MATR. VIVA» «Sin hitos», con la guía de antes de la fila (la de la 787 con la 802 ya aplicada), las marcas de las filas 802 y 787 y los tipos de documento que usan; al acabar de montar, la pasada de la fila 808 (dos paquetes: `anulacion-matricula` y `traslado-autorizacion`) y cuatro asuntos nuevos: Fuentes Calvo, Rubén (1º de Bachillerato, anulación «A petición del alumno»), Gallardo Reyes, Vera (1º de Bachillerato, anulación «De oficio»), Herrera Lozano, Diego (2º de Bachillerato, traslado: sale la autorización) y Aguilar Ponce, Marina (1º de ESO, traslado: no sale). Prueba: `pruebas/anulacion-traslado.mjs`.
- (fila 844) Con `?demo=1&auto=1&bajafallecimiento=1` (lo de la fila 807 más `js/demo/datos-baja-peticion.js`, que además pasa el paquete `baja-fallecimiento`): dos asuntos nuevos de «Baja de matrícula» con motivo «Fallecimiento», Herrera Lozano, Diego (protocolo de absentismo «Sí») e Ibarra Nieto, Sara (protocolo «No»); los tres de la 807 siguen con sus siete tareas. Prueba: `pruebas/baja-fallecimiento.mjs`.
- (fila 809) Con `?demo=1&auto=1&cambiocentro=1` (`js/demo/datos-cambio-centro.js`): el tipo «Expediente de cambio de centro docente» como estaba antes de la fila (desactivado, con tres hitos y el asunto abierto de Gallardo Reyes, Vera); al acabar de montar, la pasada del paquete `cambio-centro` y dos asuntos nuevos, Castro Reina, Noa y Delgado Prieto, Iker, con sus once tareas bajo «Inicio», «Instrucción» y «Resolución». Prueba: `pruebas/cambio-centro.mjs`.
- (fila 858) Con `?demo=1&auto=1` (`js/demo/datos-guia-propuesta.js` y `datos-biblioteca/guias-propuestas-demo.json`): dos tipos de ALUMNADO con una «Guía propuesta por Claude»: «CERTIFICADO DE CONVIVENCIA» (sin guía; su propuesta trae dos rótulos, papeles, un «Solo si» sobre un dato nuevo «Cómo se entrega», el tipo de documento nuevo «SOLICITUD DEL CERTIFICADO» con su recorrido y un recorrido nuevo para «JUSTIFICANTE DE ENTREGA») y «AUSENCIA JUSTIFICADA» (con dos hitos, sin «Sin hitos»; su propuesta la sustituye por tres tareas). Ajustes › Tipos de asunto: la tarjeta lo dice; «Cambiar la guía» del tipo enseña la franja. En demostración no se lee `guias-propuestas.json`. Prueba: `pruebas/guia-propuesta.mjs`.
- (fila 867) Con `?demo=1&auto=1`: el asunto «Esteban Roca, Iván» (SEGURO ESCOLAR) trae tres notas del diario, dos fijadas arriba («Importante»: «Pide que se le envíe el documento a otro correo…» y «Llamó la madre…») y una sin fijar («Falta confirmar el teléfono de contacto»); los demás asuntos no tienen franja. Prueba: `pruebas/notas-fijadas.mjs`.
- (fila 868) Con `?demo=1&auto=1` (`js/demo/datos-ficheros.js`): un solicitante «Aspirante Escrito, Paula» con «Curso de alta» = «1º ESO» (no es un año académico: la app lo pasa a «Curso solicitado» y no la aparta), Nº de identificación escolar 3000001 y DNI 12345678Z (letra buena). El alumno «Aguilar Ponce, Marina» (Nº 2100001) sirve para probar el aviso de Nº repetido.
- (fila 814) Con `?demo=1&auto=1` (`js/demo/datos-nombres-unidos.js`): en `usuarios.json`, «Marta Ruiz» con «marta ruiz» ya unido a ella y «Marta R.» sin unir (Ajustes › El centro › «Quién usa la aplicación»: «También: marta ruiz» bajo «Marta Ruiz» y «Marta R.» sin nada); una nota privada del tablón escrita con «marta ruiz»; y «Secretario de prueba» con «Secretario prueba» unido y un encargo hecho con ese nombre sobre un asunto de Matrícula (el Secretario lo ve por el encargo). Entrar como `Demo.entrarComo('Marta Ruiz')` ve la nota; «Marta R.» → «⋮» → «Es la misma persona que…» → «Marta Ruiz» lo une, «Separar Marta R.» lo deshace.
