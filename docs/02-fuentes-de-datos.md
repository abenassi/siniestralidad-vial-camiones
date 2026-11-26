# Fuentes de datos

## Resumen

| Fuente | Se usa en | Qué aporta | Límite principal |
|---|---|---|---|
| SAT‑MV, Ministerio de Seguridad (Argentina) | Tablero 1; contraste del tablero 2 | Una fila por víctima y por imputado de cada siniestro fatal, 2017–2024 | Registro policial: da menos que la ANSV. Sin ocupación ni licencia |
| WHO Mortality Database (CIE‑10) | Tablero 2 | Muertes por causa, país y año con la misma clasificación | Muchos países no anotan contra qué chocó la víctima |
| Banco Mundial, SP.POP.TOTL | Tablero 2 | Población por país y año | — |
| NHTSA, Large Trucks | Contraste del tablero 2 | Cifra oficial de EE. UU. de muertes en siniestros con camiones grandes | Dos cifras copiadas a mano de un PDF |

## Lo que se encontró sobre la ANSV

La pregunta inicial era por los datos abiertos de la ANSV. Resultado:

- **La ANSV no publica una base descargable con un registro por víctima.** Su página de estadísticas y sus anuarios son informes en PDF.
- En el portal de datos de Transporte (`datos.transporte.gob.ar`) la organización ANSV existe pero **tiene cero datasets**.
- En `datos.gob.ar` no hay datasets de siniestralidad de la ANSV.
- Informes de la ANSV: https://www.argentina.gob.ar/seguridadvial/observatoriovialnacional/anuarios

Por eso se usó la base del Ministerio de Seguridad, que es la abierta más detallada a nivel nacional.

## SAT‑MV: Sistema de Alerta Temprana de Muertes Viales

- Ficha: https://datos.gob.ar/dataset/seguridad-muertes-viales-sistema-alerta-temprana-estadisticas-criminales-republica-argentina
- Archivos: `https://cloud-snic.minseg.gob.ar/Bases/SAT/MV/SAT-MV-BU.xlsx` y `.csv` (unos 25 MB)
- Manual: `https://cloud-snic.minseg.gob.ar/Bases/SAT/MV/Manual%20de%20usuario%20Base%20SAT-MV_2024.pdf`
- Pertenece al Sistema Nacional de Información Criminal (SNIC).

**Estructura.** 58.256 filas: 32.210 con `tipo_persona = "Víctima"` y 26.046 con `"Imputado"`, unidas por `id_hecho` (28.871 hechos). Ningún hecho tiene solo imputados. Columnas útiles: año, mes, fecha, hora, provincia, departamento, localidad, latitud y longitud, tipo de lugar, modo de producción del hecho, clima, estado del semáforo, y para víctima e imputado: sexo, tramo de edad, clase (conductor, acompañante, pasajero, peatón) y vehículo.

**Lo que no tiene.** Ocupación, tipo de licencia, uso del vehículo (particular o comercial), alcohol, cinturón o casco de forma utilizable. Taxis, remises y autos de aplicación figuran como «Automóvil».

**Calidad observada.**
- 706 víctimas sin fecha (599 de 2017 y 107 de 2018).
- Ninguna sin hora, pero hay acumulación en las 00:00 (335 casos contra 180 a la 01:00), probablemente un valor de relleno.
- Clima sin dato en el 40,9% de las víctimas.
- Edad sin dato en 2.222 víctimas; sexo sin dato en 580.
- El 27% de los imputados tiene vehículo «Sin determinar». El porcentaje varía por año (18,5% a 34,4%), lo que puede explicar parte de la variación del indicador de vehículos de trabajo entre años.
- 64 víctimas con clase «Peatón» tienen un vehículo cargado; quedan con ese vehículo, así que «Peatón» (3.816) no coincide exactamente con «A pie» (3.752).

**Calendario de publicación.** Cada año completo se publica hacia diciembre del año siguiente: 2024 se subió en diciembre de 2025. Al 24/11/2026 el archivo llegaba hasta 2024. El Ministerio publicó en junio de 2026 su informe con datos de 2025, así que lo esperable es que la base de 2025 aparezca hacia diciembre de 2026. No está discontinuada.

**Diferencia con la ANSV.** Para 2023 la SAT registra 3.956 víctimas y la ANSV informó 4.369 (10% más). La ANSV combina fuentes policiales, de salud y judiciales, y cuenta fallecimientos hasta 30 días después del siniestro. La cifra de la ANSV salió de una búsqueda web durante la conversación y **no fue verificada contra el documento original** por la auditoría. Como referencia adicional, las estadísticas vitales (OMS) dan 3.529 muertes viales para Argentina en 2023, menos que la SAT.

**Descarga.** Durante la conversación la descarga del archivo falló un par de veces y hubo que reintentar. Por eso el CSV procesado está en el repositorio. `preparar_datos.py` se probó con el archivo ya descargado; la descarga automática dentro del script no se corrió.

## WHO Mortality Database

- Página: https://www.who.int/data/data-collection-tools/who-mortality-database
- Archivos crudos usados: `Morticd10_part3` a `part6` (años desde 2008) y `country_codes`. Versión de febrero de 2026.
- Las direcciones de los archivos incluyen un parámetro de versión que cambia. El script usa la dirección sin ese parámetro; **no se probó que descargue así**. Si falla, se bajan a mano y se pasa la carpeta como argumento.

**Estructura.** Una fila por país, año, lista, causa (código CIE‑10 de 4 caracteres), sexo y grupos de edad. Para los 20 países usados: solo la lista 104; las filas de sexo 1, 2 y 9 son disjuntas (no hay fila de total); sin subdivisiones; sin mezcla de códigos de 3 y 4 caracteres dentro de V01–V89.

**Por qué esta fuente.** Es la única que clasifica las muertes de todos los países con el mismo sistema. Las estadísticas viales nacionales definen «camión» y «siniestro con camión» de maneras distintas.

**Cobertura** de los 20 países incluidos: 20 países en 2008–2016, 18 en 2021 y 2022, 14 en 2023. Venezuela llega a 2016 y El Salvador a 2018. Huecos: Puerto Rico 2018–2020, Panamá 2020, Uruguay 2011. En 2023 faltan Nicaragua, Paraguay, Perú y República Dominicana.

**Países de América con datos que quedaron afuera:** Honduras (2008–2013), Jamaica (2009–2021), Trinidad y Tobago (2008–2020), Guyana (2008–2020), Belice (2008–2022), Bahamas (2008–2016), Barbados (2008–2013), Surinam (2008–2014) y territorios chicos. Bolivia y Haití no informan.

**Población.** El archivo de población de la propia OMS no cubre los años recientes de varios países (para Argentina llegaba hasta 1996), así que se usa el Banco Mundial.

## Otras fuentes exploradas y no usadas

- **OISEVI** (Observatorio Iberoamericano de Seguridad Vial): publica informes en PDF con fallecidos en vehículos pesados de mercancías por país. Sirve para contrastar; no es una base descargable.
- **INEGI, México (ATUS)**: registra tipo de vehículo involucrado con microdatos, pero **no incluye los accidentes en carreteras federales**, justo donde circulan los camiones.
- **Chile (CONASET), Colombia (ANSV/ONSV), Brasil (RENAEST)**: tienen observatorios; no se verificó si publican el detalle necesario. Ver pendientes.
- **Denominadores mejores** (camiones registrados, kilómetros recorridos, toneladas‑kilómetro): casi ningún país de la región los publica de forma comparable. México publica parque por clase.
- El dueño del proyecto tiene un conector propio de datos argentinos (patentamientos, censo, etc.) que podría aportar denominadores para Argentina: parque automotor por tipo y población por provincia.

## Cómo actualizar

**Tablero 1, cuando salga un año nuevo:**
1. `python 1-victimas-argentina/scripts/preparar_datos.py`
2. Sumar el año a las dos listas de años de `tablero/index.html` y cambiar los `2024` por defecto en `lib.js`, `calculos.js`, `controles.js` y `graficos.js` (buscar `2024`).
3. Renombrar o no el CSV: hoy se llama `..._2017_2024.csv` y ese nombre está en `preparar_datos.py`, en `herramientas/armar_version_independiente.py`, en `pruebas/probar.sh` y en el script del tablero 2.
4. Revisar las cifras fijas de los textos (lista en `03-decisiones-tablero-1.md`).
5. Regenerar `referencias_nacionales.csv` corriendo el script del tablero 2, porque el contraste usa la SAT.

**Tablero 2, cuando la OMS actualice:**
1. `python 2-comparacion-america/scripts/preparar_datos.py`
2. Si aparece 2024 con suficientes países, sumar el año a la lista de `index.html`, al rango `2008–2023` de `calculos.js` y `graficos.js`, y al filtro de años del script.
3. Actualizar a mano las cifras de NHTSA al final del script si hay un año nuevo.
4. Revisar las cifras fijas de los textos (lista en `04-decisiones-tablero-2.md`).
