# Tablero 2: Argentina frente a América

Código en `2-comparacion-america/tablero/`. Datos en `datos/`, generados por `scripts/preparar_datos.py`.

## La idea

Las estadísticas viales nacionales no son comparables: cada país define «camión» y «siniestro con camión» a su manera. La base de mortalidad de la OMS clasifica las muertes de todos los países con los mismos códigos (CIE‑10), y esos códigos dicen en qué iba la víctima y contra qué chocó.

## Códigos CIE‑10

En la CIE‑10, las muertes por transporte terrestre son V01–V89. El segundo dígito dice en qué iba la víctima (V0 peatón, V1 ciclista, V2 motociclista, V4 ocupante de auto, V5 de camioneta, V6 de vehículo de transporte pesado, V7 de ómnibus). El tercero, contra qué chocó (4 = vehículo de transporte pesado **u ómnibus**; 5 = tren; 9 = otros y no especificados).

| Columna del CSV | Códigos | Qué es |
|---|---|---|
| `vial` (T) | V01–V89 de tránsito | Todas las muertes viales |
| `ocupante_pesado` (O) | V60–V69, sin V65 | Iban en un vehículo de transporte pesado |
| `choque_con_pesado` (H) | V04, V14, V24, V34, V44, V54, V74 | Murieron al chocar contra un vehículo pesado o un ómnibus |
| `sin_vehiculo` (Z) | V87, V89 | No consta en qué iba la víctima |
| `sin_contraparte` (U) | V09, V19, V29, V39, V49, V59, V79 | Consta en qué iba, pero no contra qué chocó |

**«Solo tránsito»** (función `es_transito` del script). Se excluyen: choques con tren (tercer dígito 5), ocupantes de tren o tranvía (V81, V82), V88, y los cuartos dígitos que la CIE‑10 marca como fuera de la vía pública: V01–V06 .0; V09 .0–.1; V10–V79 .0–.3; V80 .0–.2; V83–V86 .4–.9; V89 .0–.1.

**Cosas a saber de esta selección:**
- La CIE‑10 **no separa camión de ómnibus** cuando son el vehículo contra el que chocó la víctima. Por eso en la superficie se dice «camiones u ómnibus».
- Los **pasajeros de ómnibus** (V70–V79) no se cuentan, salvo los que chocaron contra un vehículo pesado (V74). La SAT argentina sí cuenta a los ocupantes de colectivos y micros: es una de las razones por las que las dos fuentes no dan igual.
- **V64** (ocupante de pesado que chocó contra otro pesado) cuenta una sola vez, como ocupante. La primera versión lo contaba dos veces.
- **V89.9** («accidente de vehículo no especificado») se incluye en `vial` y en `sin_vehiculo`, aunque no es explícitamente de tránsito. En 2022: 101 casos en Argentina, 361 en República Dominicana, 1.336 en Brasil. Es defendible, pero es una decisión.
- **V87.3, V87.4 y V87.5** especifican un choque con ómnibus o vehículo pesado sin decir en qué iba la víctima. Hoy van a `sin_vehiculo` y no suman como «con camión u ómnibus». En 2022 eran 127 casos en Brasil y 73 en EE. UU. Está en pendientes.

## La estimación

**El problema.** En muchos países el certificado dice que la persona murió en un siniestro, pero no en qué iba o contra qué chocó. Sin corregir, esos países parecen más seguros de lo que son. En 2022 el dato falta en el 21,5% de las muertes viales de Argentina, el 70% de las de Estados Unidos y el 87,7% de las de Chile.

**La fórmula** (bloque `base` de `calculos.js`):

```
N = T − Z − O                                    víctimas de otros vehículos, con vehículo conocido
estimado con camión u ómnibus = (O + H · N / (N − U)) · T / (T − Z)
estimado ocupantes de camión  = O · T / (T − Z)
```

En palabras: los casos sin contraparte (U) se reparten entre las víctimas de otros vehículos en la misma proporción que los que sí la tienen; después, los casos sin vehículo de la víctima (Z) se reparten en la misma proporción que todo el resto.

Supone que los casos sin dato se parecen a los que tienen dato. No es verificable con esta fuente.

**Cuándo no se estima:** si `(U + Z) / T > 0,75`, o si hay menos de 20 casos anotados en el año (`O + H` para la medida principal, `O` para ocupantes). Esos países aparecen listados como «sin datos suficientes».

**Calidad del registro,** según `(U + Z) / T`: Bien, menos de 35%. Regular, 35 a 60%. Mal, 60 a 75%. Más de 75%, no alcanza para estimar.

**Por qué esos umbrales.** La primera versión estimaba hasta con 90% de casos sin dato. Eso daba extrapolaciones absurdas: Ecuador 47,5 por millón a partir de 98 casos multiplicados por 8,6; Chile 24,7 con 87% sin dato; Puerto Rico 0 porque no usa esos códigos. Con 75% el factor máximo queda cerca de 4. Con 20 casos el intervalo de confianza del 95% ya es de ±44%.

## Resultados de 2022 (vista por defecto)

| País | Muertes viales | Con camión u ómnibus, anotadas | % sin dato | Por millón, anotadas | Por millón, estimado |
|---|---|---|---|---|---|
| Colombia | 8.654 | 1.266 | 43,0 | 24,5 | 40,0 |
| Brasil | 32.529 | 4.280 | 47,6 | 20,4 | 37,0 |
| Uruguay | 415 | 34 | 68,2 | 10,0 | 31,3 |
| Paraguay | 1.306 | 129 | 34,2 | 19,1 | 28,2 |
| Nicaragua | 842 | 48 | 74,3 | 7,1 | 25,8 |
| Cuba | 865 | 212 | 7,4 | 19,2 | 20,6 |
| **Argentina** | 3.339 | 527 | 21,5 | 11,6 | **14,6** |
| Panamá | 331 | 53 | 16,6 | 12,0 | 14,4 |
| Estados Unidos | 44.967 | 1.478 | 70,0 | 4,4 | 13,3 |
| Canadá | 1.826 | 179 | 46,4 | 4,6 | 8,3 |

Argentina: puesto 7 de 10, 37% por debajo de la mediana (23,2). Sin estimar en 2022: Puerto Rico, México, República Dominicana, Chile, Ecuador, Perú, Costa Rica y Guatemala.

Uruguay y Nicaragua entran, pero con pocos casos y mucho dato faltante: son frágiles y cambian mucho de un año a otro.

**En porcentaje de las muertes viales** (estimado), Argentina tiene 19,9% contra una mediana de 20,3%: casi igual. Es coherente con lo anterior: Argentina tiene relativamente pocas muertes viales por habitante.

## Contraste con cifras oficiales

Muertes por millón de habitantes:

| País | Año | Cifra oficial | OMS, solo anotadas | OMS, estimado | Diferencia |
|---|---|---|---|---|---|
| Argentina (SAT) | 2017 | 23,7 | 13,1 | 21,0 | −11% |
| Argentina | 2018 | 22,0 | 12,0 | 16,4 | −25% |
| Argentina | 2019 | 17,2 | 10,5 | 14,7 | −15% |
| Argentina | 2020 | 10,4 | 6,1 | 8,7 | −16% |
| Argentina | 2021 | 13,8 | 9,2 | 12,6 | −9% |
| Argentina | 2022 | 15,4 | 11,6 | 14,6 | −5% |
| Argentina | 2023 | 15,2 | 11,1 | 13,9 | −9% |
| EE. UU. (NHTSA) | 2021 | 17,5 | 4,4 | 12,8 | −27% |
| EE. UU. | 2022 | 17,8 | 4,4 | 13,3 | −25% |

- La cifra de Argentina es la SAT: víctimas en siniestros con camión, colectivo o micro, incluidos sus pasajeros.
- La de EE. UU. es NHTSA: muertes en siniestros con camiones de más de 4,5 toneladas (5.821 en 2021 y 5.936 en 2022), sin ómnibus.
- **Conclusión:** la estimación queda entre 5% y 27% por debajo de las cifras oficiales. Sirve para ordenar países a grandes rasgos, no para diferencias finas. La primera versión decía que «coincide casi exactamente» con la SAT; solo era cierto para 2022 y por compensación de dos efectos.
- **Riesgo de mala lectura:** en el ranking, EE. UU. (13,3) queda debajo de Argentina (14,6), pero según las cifras oficiales es al revés (17,8 contra 15,4). Hay una nota fija bajo el ranking que lo dice.

## Opciones del tablero y sus reglas

- **Qué muertes se cuentan:** con camión u ómnibus (todas las víctimas) · conductores y acompañantes de camión · todas las muertes viales.
- **Cómo se mide:** por millón de habitantes · % de las muertes viales · cantidad.
- **Avanzadas:** qué países incluir según calidad del registro, y estimar o contar solo los casos anotados.

Reglas (función `CM.opciones` de `lib.js` y `sync` de `controles.js`):
- Con «todas las muertes viales», el porcentaje no tiene sentido (daría 100%) y se deshabilita; la estimación tampoco aplica.
- Con «cantidad» no se compara contra la mediana, porque depende del tamaño del país.
- Con menos de 3 países con dato tampoco se compara.
- Si hay países elegidos, la mediana es la de esos países y el texto dice «la mediana de los países elegidos» en vez de «el país típico de la región».
- Si Argentina no está o no tiene dato, el párrafo inicial cambia a una frase que lo dice.
- Con «contar solo los casos anotados» aparece un aviso: así Argentina sube en el ranking porque registra mejor, no porque esté peor.

**Por qué la estimación es la opción por defecto y la otra está en «avanzadas».** En la primera versión las dos estaban a la par, y la conclusión se invertía según cuál se eligiera: Argentina salía 11.ª de 15 con ajuste, 6.ª de 18 sin ajuste y 3.ª en porcentaje, sin ninguna explicación.

## Lo que este tablero no puede decir

- **No mide qué tan peligrosos son los camiones.** Es por habitante. Un país que mueve más carga por ruta tiene más muertes aunque sus camiones no sean más peligrosos. Los mejores denominadores (kilómetros, toneladas‑kilómetro, camiones registrados) no existen de forma comparable para la región.
- No separa camión de ómnibus como vehículo contra el que se chocó.
- No dice nada de choferes profesionales: «ocupantes de vehículo pesado» incluye a cualquiera que fuera adentro.

## Cifras fijas escritas en los textos de `index.html`

- Nota de EE. UU. bajo el ranking: «17,8 muertes por millón en 2022» y «15,4 según su registro policial»
- «entre 5% y 27% por debajo de las cifras oficiales»
- «2022 es el año más reciente con casi todos los países»; «2022 tiene 18 de los 20 países; 2023, solo 14»
- «Venezuela tiene datos hasta 2016 y El Salvador hasta 2018»; «Honduras dejó de hacerlo en 2013»
- Umbrales: 35%, 60%, 75%, «3 de cada 4 casos», «menos de 20 casos»
- «versión de febrero de 2026» de los archivos de la OMS
- «20 países de América, 2008–2023»
