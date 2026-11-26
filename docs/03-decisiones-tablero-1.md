# Tablero 1: muertes en siniestros viales en Argentina

Código en `1-victimas-argentina/tablero/`. Datos en `datos/victimas_fatales_sat_2017_2024.csv`, generados por `scripts/preparar_datos.py`.

## Unidad de análisis

Una fila por **víctima fatal**. «Siniestros» cuenta `id_hecho` distintos entre las filas filtradas: al filtrar por datos de la víctima (edad, sexo, en qué iba), cuenta los siniestros donde murió al menos una persona de ese grupo.

## Columnas del CSV y cómo se construyen

| Columna | Origen y regla |
|---|---|
| `id_hecho`, `anio`, `mes`, `provincia` | Directo de la base. «Tierra del Fuego, Antártida e Islas del Atlántico Sur» se acorta a «Tierra del Fuego» |
| `fecha`, `dia_semana`, `hora` | De `fecha_hecho` (día/mes/año) y `hora_hecho`. Día 1 = lunes |
| `tipo_via` | De `tipo_lugar`, unificando mayúsculas y variantes: Calle urbana, Ruta nacional, Ruta provincial, Autopista / autovía, Sin determinar |
| `tipo_siniestro` | De `modo_produccion_hecho_ampliada`, agrupado (ver abajo) |
| `clima` | De `clima_condicion`, agrupado |
| `sexo`, `edad`, `rol` | De la víctima. «No corresponde» y «Otro» pasan a «Sin determinar» |
| `vehiculo_victima` | De `victima_vehiculo_ampliado`, agrupado (ver abajo) |
| `vehiculo_contraparte` | Vehículos de los imputados del hecho, separados por `;` (ver la regla abajo) |
| `vehiculos_hecho` | Unión de los vehículos de todas las víctimas y todos los imputados del hecho, sin «Sin determinar» ni «A pie» |
| `vehiculo_profesional` | «Sí» si `vehiculos_hecho` incluye algún vehículo de trabajo |

**Agrupación de vehículos.** Tractor, maquinaria y acoplado → «Tractor o maquinaria». Ambulancia, grúa y autobomba → «Ambulancia, grúa o bomberos». Tracción a sangre, cuatriciclo, arenero y «Otro» → «Otro» (77 víctimas). «Sin vehículo» o «No corresponde» con clase peatón → «A pie (peatón)».

**Agrupación de tipo de siniestro.** Colisión vehículo‑vehículo, múltiple y con vehículo estacionado → «Choque entre vehículos». Vuelco‑despiste y derrape → «Vuelco / despiste». Colisión con persona → «Atropello de peatón». Con objeto → «Choque contra objeto fijo». Con animal o tracción a sangre → «Choque con animal o carro». «Otro» son 86 casos.

## Decisión 1: qué es «contra qué vehículo fue el siniestro»

Es el vehículo de la **persona imputada** en el hecho. La base no tiene otro dato sobre el segundo vehículo.

**El problema que se corrigió.** En la primera versión se mostraba tal cual, con el título «Vehículo de la otra parte (imputado/a)». La auditoría encontró que:
- De 8.392 hechos de un solo vehículo (vuelco, despiste, choque contra objeto, caída), el 53,9% tiene un imputado, que casi siempre es quien manejaba el mismo vehículo de la víctima.
- En 7.086 víctimas (22%) el vehículo propio figuraba entre las «contrapartes».
- La celda Automóvil × Automóvil incluía 731 vuelcos y 174 choques contra objeto: no había ningún otro auto.

**La regla actual** (función `depurar` de `preparar_datos.py`): en vuelcos, despistes, choques contra objeto, caídas y derrapes, se descartan de la lista el vehículo propio de la víctima y los «Sin determinar». Si no queda nada, el valor es «Ninguno (vuelco o choque solo)». En el resto de los siniestros, «Sin determinar» se muestra como «Sin dato».

**Efecto:** «Ninguno» pasó de 4.120 a 8.957 víctimas; «Sin dato/Sin determinar» de 8.033 a 4.781; Automóvil de 7.912 a 6.988. Se conservan 170 casos de un solo vehículo cuyo imputado tiene otro vehículo conocido.

**Lo que sigue sin resolverse.** En choques entre dos vehículos del mismo tipo no se puede distinguir si el imputado manejaba el otro vehículo o el de la víctima (por ejemplo, un acompañante muerto cuyo conductor es imputado). La auditoría estimó 2.863 acompañantes o pasajeros con un imputado de su mismo tipo de vehículo.

**Redacción.** «Imputado» suena a culpable. En la superficie se dice «la otra persona que la policía anotó como imputada» y se aclara que no es una condena ni prueba de culpa.

## Decisión 2: qué es un «vehículo de trabajo»

Camión, colectivo, micro de larga distancia, tractor o maquinaria, y ambulancia, grúa o bomberos. La lista está en `AR.TRABAJO` (`lib.js`) y en `PROF` (`preparar_datos.py`); **tienen que coincidir**.

- **No incluye camionetas**, porque la base no separa una pick‑up particular de un utilitario. Si se sumaran, el indicador pasaría de 19,2% a 34,7%.
- Antes se llamaba «vehículo profesional». Se cambió porque se leía como «el 19% de los muertos eran choferes profesionales».
- Es un **piso**: el 23% de las víctimas está en un hecho con algún imputado de vehículo desconocido.

## Decisión 3: dos indicadores distintos sobre vehículos de trabajo

- **«Con un vehículo de trabajo en el siniestro»** (`pct_vehiculo_trabajo`): cuenta a quienes iban en él y a los demás.
- **«Iban en un vehículo de trabajo»** (`pct_iban_en_vehiculo_trabajo`): solo sus ocupantes.

Reemplazó a «Eran conductores». Con el filtro de camión, el primero da 100% y no dice nada; el segundo muestra que la gran mayoría de las víctimas no iba en el camión.

## Decisión 4: los gráficos que filtran ignoran su propio filtro

Provincia, en qué iba la víctima, tipo de camino y tipo de siniestro se pueden tocar para filtrar. Cada uno se calcula con todos los filtros **menos el suyo** (`AR.filtrar(rows, p, omitir)`), y resalta lo elegido. Antes, al tocar una barra el gráfico quedaba con una sola fila al 100% y no se podía comparar ni sumar otra.

## Decisión 5: comparación con el total

Cuando hay filtros, cada porcentaje muestra debajo el valor «Sin filtros, mismos años» (cálculo `referencia`). Es lo que convierte un número en una conclusión: con camión, «en rutas» es 72% contra 56% del total.

## Otras reglas

- Franja horaria: de día es de 7 a 18:59; de noche, de 19 a 6:59.
- Si la edad «desde» es mayor que la «hasta», se invierten (igual que los años).
- «Tipo de camino» se muestra siempre en el mismo orden (rutas primero) para que al filtrar se note el cambio.
- La matriz «Quién muere contra quién» muestra hasta 8 vehículos de víctima y 9 del otro lado; en pantallas angostas, 6 y 5, y el resto va a «Otros».
- No hay tasas por habitante por provincia: está avisado en el subtítulo y es un pendiente.

## Cifras de referencia verificadas

Sin filtros, 2017–2024:

| Indicador | Valor |
|---|---|
| Víctimas / siniestros | 32.210 / 28.871 |
| Por año | 4.730 · 4.803 · 4.189 · 2.983 · 3.827 · 4.183 · 3.956 · 3.539 |
| En rutas y autopistas | 56,2% |
| Con un vehículo de trabajo en el siniestro | 19,2% (6.198 víctimas) |
| Conductores de camión fallecidos | 590 (722 contando a todos los ocupantes de camión) |
| Víctimas en siniestros con camión | 4.706, en 4.063 siniestros |
| Víctimas en siniestros con camión, colectivo o micro, por año | 1.048 · 982 · 772 · 470 · 624 · 700 · 690 · 677 |
| En qué iban | Moto 13.598 · Auto 8.357 · A pie 3.752 · Camioneta 2.339 · Bicicleta 1.285 · Camión 722 |

## Cifras fijas escritas en los textos de `index.html`

Hay que revisarlas a mano cuando cambien los datos:

- «706 víctimas de 2017 y 2018 sin fecha registrada»
- «falta el dato en 4 de cada 10 casos» (clima) y «41%»
- 3.956 víctimas en 2023; ANSV 4.369; «un 10% más»
- «el 19% pasaría a ser 35%» (camionetas)
- 590 conductores de camión; 4.706 víctimas; «dos de cada tres iban en moto, auto o a pie»
- «cerca de 1 de cada 7 víctimas» sin dato del otro vehículo
- 2.222 sin edad; 580 sin sexo
- «Descargados el 24/11/2026; el año 2025 todavía no estaba publicado»
- Los años 2017 y 2024 en títulos, listas y textos
