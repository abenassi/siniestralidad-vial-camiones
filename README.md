# Siniestralidad vial y camiones

Dos tableros con datos públicos sobre muertes en siniestros viales, con foco en camiones y otros vehículos de trabajo. Están publicados en internet y se pueden abrir desde el celular.

| | Qué muestra | Dónde verlo |
|---|---|---|
| **Tablero 1** | Muertes en siniestros viales en Argentina, 2017–2024. Se puede elegir provincia, vehículo, tipo de camino y más. | https://abenassi.github.io/siniestralidad-vial-camiones/argentina/ |
| **Tablero 2** | Muertes en siniestros con camiones u ómnibus: Argentina frente a otros 19 países de América, 2008–2023. | https://abenassi.github.io/siniestralidad-vial-camiones/america/ |

La portada, con los dos juntos: https://abenassi.github.io/siniestralidad-vial-camiones/

## Cómo pedir un cambio

No hace falta saber de programación. Los cambios se le piden a Claude, con tus palabras, y Claude se ocupa de todo lo demás.

1. Abrí la aplicación de Claude en tu computadora, entrá a la pestaña **Code** y abrí la carpeta del proyecto. Si es la primera vez, seguí antes la [guía de primeros pasos](docs/10-primeros-pasos.md). El chat común de Claude no sirve para esto: tiene que ser la pestaña Code.
2. Escribí lo que querés, como se lo pedirías a una persona.
3. Claude hace el cambio, comprueba que nada se haya roto, lo publica y te avisa en unos minutos con la dirección donde verlo.

Ejemplos de pedidos:

- «Cambiá el título del primer tablero por "Muertes en rutas y calles de Argentina"».
- «En el tablero de América, explicá con una frase más simple qué quiere decir "país típico de la región"».
- «En el celular, el gráfico de provincias se ve muy apretado. ¿Lo podés mejorar?».
- «El párrafo de arriba del tablero de Argentina es muy largo. Hacelo más corto sin perder los números».
- «No me gustó cómo quedó, volvé a como estaba antes».

Cosas que conviene saber:

- **Cada cambio se ve enseguida en internet**, para todos los que tengan el link. No hay una versión de prueba aparte. Claude lo comprueba antes de publicarlo y, si algo sale mal, lo vuelve atrás en unos minutos.
- **Si algo no te gusta, se vuelve atrás.** Decile «volvé a como estaba» y lo deshace.
- **Claude no te va a pedir permiso para publicar**, salvo en un caso: si tu pedido cambia cómo se calculan las cifras o saca una advertencia sobre los límites de los datos. Ahí primero te explica qué número cambiaría, de cuánto a cuánto, y espera tu sí.
- **Si después de un cambio ves la versión vieja**, esperá unos minutos y recargá la página (en el celular, cerrala y volvela a abrir).
- **No sabés qué pedir:** preguntale «¿qué se puede mejorar?» y te propone opciones de la lista de pendientes.

## Lo que dicen los datos (noviembre de 2026)

- En Argentina se registraron 32.210 víctimas fatales en 28.871 siniestros entre 2017 y 2024.
- En el 19,2% de las víctimas, en el siniestro había un camión, un colectivo u otro vehículo de trabajo.
- Murieron 590 conductores de camión. En siniestros donde había un camión murieron 4.706 personas; dos de cada tres iban en moto, auto o a pie.
- En 2022 Argentina tuvo 14,6 muertes en siniestros con camiones u ómnibus por millón de habitantes, un 37% menos que el país típico de la región (23,2). Colombia y Brasil la duplican con holgura.

Las cifras tienen límites importantes, explicados dentro de cada tablero: ninguna fuente anota si quien manejaba era chofer profesional, son cantidades y no riesgo por kilómetro, y la comparación entre países es una estimación.

## De dónde salen los datos

- [Registro policial de muertes viales, Ministerio de Seguridad de la Nación](https://datos.gob.ar/dataset/seguridad-muertes-viales-sistema-alerta-temprana-estadisticas-criminales-republica-argentina)
- [Certificados de defunción reunidos por la Organización Mundial de la Salud](https://www.who.int/data/data-collection-tools/who-mortality-database)
- [Población, Banco Mundial](https://data.worldbank.org/indicator/SP.POP.TOTL)
- [Estadística oficial de Estados Unidos sobre camiones, 2022](https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/813588)

El código y los textos de este proyecto se pueden usar, copiar y modificar libremente, con la [licencia MIT](LICENSE). Los datos de las carpetas `datos/` pertenecen a sus fuentes y se rigen por sus términos. La copia de d3 incluida en `herramientas/` tiene su propia licencia (ISC).

## Para quien quiera lo técnico

- [docs/11-como-se-publica.md](docs/11-como-se-publica.md): cómo está armado el repositorio, cómo se prueba y cómo se publica.
- [docs/00-indice.md](docs/00-indice.md): el resto de la documentación (fuentes, decisiones de método, diseño, historial y pendientes).
- [CLAUDE.md](CLAUDE.md): las reglas que sigue Claude al trabajar acá.
