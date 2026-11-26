# Diseño y usabilidad

Principios que salieron de dos revisiones de interpretabilidad y una de interacción, hechas pensando en el lector objetivo (no técnico, sabe de transporte, usa el celular).

## Orden de la página

1. Título y **un párrafo que dice el hallazgo con números**, armado con los datos.
2. Indicadores.
3. Recuadro «Para leer bien…» con los dos o tres límites que cambian la lectura.
4. Controles.
5. Gráficos.
6. Sección plegada «Cómo leer estos datos» con definiciones y fuentes.

**Por qué los indicadores van antes que los filtros.** En la primera versión, en el celular los filtros ocupaban casi dos pantallas (el primer número aparecía a 1.373 px). Ahora aparece a unos 600 px en el tablero 1.

**Por qué el recuadro de advertencias está a la vista.** Las advertencias clave estaban solo en la sección plegada del final y nadie las iba a leer.

## Redacción

- Español rioplatense con voseo: «elegí», «tocá», «probá».
- Frases que digan lo que pasó, no nombres de variables.
- Comillas angulares «así» para nombrar controles u opciones.
- Números con formato argentino: punto de miles, coma decimal (`d3.formatLocale`).

**Términos que se reemplazaron** y no hay que reintroducir en la superficie:

| No usar | Usar |
|---|---|
| imputado/a (en títulos), contraparte, vehículo de la otra parte | contra qué vehículo fue el siniestro; la otra persona que la policía anotó como imputada |
| vehículo profesional | vehículo de trabajo |
| rol de la víctima | la persona que murió era… |
| vehículo de la víctima | ¿en qué iba la persona que murió? |
| vehículos involucrados | ¿qué vehículos participaron del siniestro? |
| franja horaria | horario del siniestro |
| tipo de vía | tipo de camino |
| mediana | país típico de la región (y la explicación: la mitad está por encima y la mitad por debajo) |
| tasa ajustada / sin ajustar | estimado / solo casos anotados |
| calidad de la codificación | qué tan bien registra cada país |
| contraparte desconocida | no se anotó contra qué chocó la víctima |
| ocupantes de vehículos pesados | conductores y acompañantes de camión |
| vehículo pesado (solo) | camiones u ómnibus |
| Buena / Media / Baja | Bien / Regular / Mal |
| 0,64× veces la mediana | 37% menos |
| más oscuro = más víctimas | color más intenso = más víctimas (en modo oscuro lo «oscuro» es lo que tiene menos) |
| microdatos, SNIC, CIE‑10 | solo en la sección de notas |

«Siniestro» está bien para este público. No mezclarlo con «hecho».

## El párrafo inicial

Es una frase fija en el HTML con huecos (`data-draw`) y variantes enteras que se muestran u ocultan (`data-frase`) según el resultado. Los scripts no escriben frases.

Tablero 1, variantes: general · todas iban en un vehículo de trabajo · ninguna iba en uno · en ningún siniestro había uno · con filtro de vehículo de trabajo (cuántas iban en él) · sin resultados.

Tablero 2, variantes: menos / más / casi lo mismo que el país típico · solo el valor (cantidades, o menos de 3 países) · Argentina sin dato.

**Si se agrega una opción o un filtro, hay que releer el párrafo en cada combinación.** Fue la fuente de más frases rotas en las pruebas.

## Controles

| Tipo de dato | Control |
|---|---|
| Lista larga, varias a la vez (provincias, países, tipos) | Desplegable con casillas |
| Lista corta, varias a la vez (vehículos, rol) | Botones tipo «chip» |
| Una sola opción (sexo, horario, medida) | Chips de opción única |
| Rango (años, edad) | Dos listas, desde y hasta |
| Combinaciones frecuentes | Vistas rápidas, con la activa marcada |

- **Los desplegables empujan el contenido** en vez de flotar encima. Flotando, en el celular tapaban el control siguiente y un toque marcaba una opción por error.
- Se cierran al tocar afuera o con Escape; no se cierran al marcar una opción.
- Controles de al menos 32 px de alto para el dedo.
- Una línea «Estás viendo: …» describe los filtros activos con palabras, y el botón para quitarlos aparece solo si hay alguno.
- En el tablero 1, los filtros menos usados están plegados en «Más filtros», con un contador de los que están en uso.
- Las combinaciones sin sentido se deshabilitan en vez de mostrarse.

## Gráficos

- **Los valores van impresos** al lado de cada barra. No depender del tooltip: en el celular no hay puntero.
- **Tooltips:** con mouse siguen al puntero; con el dedo aparecen al tocar y se van al tocar afuera (`tip.bind` en `lib.js`). La primera versión los ocultaba con `pointerleave`, que en un toque llega enseguida, y no se veían nunca.
- Los márgenes se calculan midiendo las etiquetas reales (`measure`), con la misma clase de texto que se va a dibujar.
- Tamaño desde `clientWidth`; nada de anchos fijos.
- Texto sobre casilleros de color: blanco solo cuando la opacidad supera 0,88; si no, el color de texto normal. Con el umbral anterior había números con contraste 2,5:1.
- En el tablero 2, **Argentina siempre en rojo y en negrita**. El rojo no se usa para otra cosa.
- En el tablero 2, la evolución muestra Argentina contra el país típico y una franja con la mitad central de los países. Antes eran 18 líneas grises imposibles de identificar con el dedo. Si se eligen países, se dibujan uno por uno con su nombre al final de la línea.
- Las líneas se cortan donde falta un año, en vez de unir los extremos.

## Riesgos de mala lectura que se atendieron

| Riesgo | Qué se hizo |
|---|---|
| Creer que el camión «tuvo la culpa» | Se sacó «imputado» de los títulos; el subtítulo dice que no es una condena ni prueba de culpa |
| Creer que el 19% de los muertos eran choferes profesionales | Nombre nuevo del indicador y un segundo indicador de quiénes iban en el vehículo |
| Comparar provincias por cantidad | Subtítulo: son cantidades, no tasas |
| Leer la tasa por habitante como peligrosidad de los camiones | Recuadro fijo en el tablero 2 |
| Creer que EE. UU. está mejor que Argentina | Nota fija bajo el ranking con las cifras oficiales |
| Tomar el ranking como exacto | Barras claras para países que registran mal; lista de países sin datos suficientes; tarjeta «¿Se puede confiar en la estimación?» |
| Que la conclusión cambie según la unidad | La estimación es la opción por defecto; la otra está en avanzadas y con aviso |

## Accesibilidad

- Cada gráfico tiene `role="img"` y un `aria-label`.
- Chips y desplegables se alcanzan con Tab y muestran el foco.
- **Pendiente:** las barras que filtran al tocarlas no se pueden activar con teclado (el mismo filtro está disponible en los desplegables).
