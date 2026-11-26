# Lecciones del proceso

Qué salió bien y mal, para repetir lo primero y evitar lo segundo. Conviene sumar entradas cada vez que algo salga bien o mal.

## Lo que salió mal

**Se publicó sin verificación independiente.** Las primeras versiones se probaron solo con un DOM simulado y con cálculos hechos por quien las escribió. Tenían dos errores de método (la «otra parte» que era el propio vehículo; la fórmula que contaba dos veces un código) y varias frases que no eran ciertas. Todos los números «cerraban», porque el error estaba en la definición y no en la cuenta.
→ Antes de publicar una cifra, alguien que no la escribió tiene que recalcularla desde la fuente cruda **y** cuestionar la definición.

**Se validó con un solo punto.** La estimación del tablero 2 se contrastó con la SAT solo para 2022, donde por casualidad coincidía, y se escribió «coincide casi exactamente».
→ Un contraste tiene que cubrir todos los años y más de un país antes de convertirse en una frase.

**Se probó sin navegador real ni pantalla táctil.** Los tooltips no aparecían nunca en el celular, y los filtros ocupaban dos pantallas. Nada de eso se ve en un DOM simulado.
→ Probar en un navegador real a 400 px con eventos táctiles, y mirar las capturas.

**No se leyó la página como el lector.** El vocabulario venía de la base de datos («imputado», «contraparte») y de la estadística («mediana», «ajustada»).
→ Una revisión de lectura hecha por alguien que asume el papel del lector, sin mirar el código.

**Extrapolar sin límite.** Estimar con 90% de datos faltantes produjo valores absurdos que parecían hallazgos.
→ Toda estimación necesita una regla escrita de cuándo no se hace.

**Las cifras fijas en los textos envejecen.** Al cambiar el método quedaron frases con números viejos.
→ Están listadas en `03` y `04`. Revisarlas en cada cambio de datos, o pasarlas a valores calculados.

**Herramientas que el entorno no tenía.** No había credenciales válidas de GitHub en el entorno donde se armó el repositorio, y la publicación de artifacts obliga a reenviar cada archivo entero.
→ Verificar al principio qué se puede hacer desde cada entorno, antes de planificar el traspaso.

**Las pruebas no podían fallar.** `probar.sh` imprimía los problemas en un JSON y terminaba siempre bien; dependía de que alguien leyera la salida. Se descubrió al armar el despliegue automático.
→ Una prueba que no puede terminar en error no protege nada. Al heredar un arnés, romper algo a propósito y ver que avisa.

## Lo que salió bien

**Revisores independientes con papeles distintos.** Lectura, datos, interacción y verificación final encontraron problemas diferentes, casi sin superponerse. El auditor de datos encontró los errores de método; el de interacción, los tooltips; los de lectura, el vocabulario.

**Un verificador final que no vio el trabajo previo.** Encontró cuatro errores chicos que habían sobrevivido a la reescritura.

**El arnés de pruebas con capturas.** Renderizar a tres tamaños y revisar textos y desbordes en cada cambio permitió reescribir las dos páginas sin romperlas.

**Decir los límites antes que los resultados.** La pregunta original (conductores profesionales) no se podía responder. Decirlo de entrada y ofrecer la mejor aproximación evitó construir algo engañoso.

**Guardar el CSV procesado.** La descarga de la fuente falló varias veces; tener el archivo listo hizo que el resto no dependiera de eso.

**Separar la versión independiente.** `ver-en-el-navegador.html` hizo posible el traspaso sin depender de Claude.

## Para el flujo de trabajo del dueño del proyecto

- Un tablero puntual se puede hacer en el chat. En cuanto hay que mantenerlo (datos que se actualizan, más de una fuente, pruebas), conviene un repositorio desde el principio: el traspaso habría sido más corto.
- Pedir la revisión independiente antes de la primera publicación, no después.
- Lo decidido tiene que terminar en tickets: ver `08-pendientes.md`.
