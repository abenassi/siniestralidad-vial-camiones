# Siniestralidad vial y camiones

Dos tableros de datos abiertos sobre muertes en siniestros viales, con foco en camiones y vehículos de trabajo.

| | Tablero 1 | Tablero 2 |
|---|---|---|
| Qué muestra | Muertes en siniestros viales en Argentina, 2017–2024, con filtros por vehículo, provincia, tipo de camino y más | Muertes en siniestros con camiones u ómnibus: Argentina frente a 19 países de América, 2008–2023 |
| Fuente | Registro policial de muertes viales (SAT‑MV), Ministerio de Seguridad de la Nación | Certificados de defunción reunidos por la OMS y población del Banco Mundial |
| Carpeta | `1-victimas-argentina/` | `2-comparacion-america/` |

## Verlos

Descargá el repositorio y abrí con doble clic `ver-en-el-navegador.html` dentro de cada carpeta. Es el tablero completo en un solo archivo, con los datos adentro; funciona sin internet.

## Lo que dicen los datos (noviembre de 2026)

- En Argentina se registraron 32.210 víctimas fatales en 28.871 siniestros entre 2017 y 2024.
- En el 19,2% de las víctimas, en el siniestro había un camión, un colectivo u otro vehículo de trabajo.
- Murieron 590 conductores de camión. En siniestros donde había un camión murieron 4.706 personas; dos de cada tres iban en moto, auto o a pie.
- En 2022 Argentina tuvo 14,6 muertes en siniestros con camiones u ómnibus por millón de habitantes, un 37% menos que el país típico de la región (23,2). Colombia y Brasil la duplican con holgura.

Las cifras tienen límites importantes, explicados dentro de cada tablero y en `docs/`: no hay dato de chofer profesional, son cantidades y no riesgo por kilómetro, y la comparación entre países es una estimación.

## Estructura

```
1-victimas-argentina/
  tablero/                     código del tablero (index.html y cuatro scripts)
  datos/                       CSV que lee el tablero
  scripts/preparar_datos.py    baja la fuente original y regenera el CSV
  ver-en-el-navegador.html     el tablero en un solo archivo (se genera)
2-comparacion-america/         igual estructura
herramientas/                  genera los ver-en-el-navegador.html
pruebas/                       pruebas en navegador con Playwright
revision/                      scripts de la auditoría previa al traspaso
docs/                          contexto, fuentes, decisiones, historial y pendientes
CLAUDE.md                      guía para agentes de Claude Code
```

## Trabajar en el repositorio

```bash
python herramientas/armar_version_independiente.py   # después de tocar tablero/ o datos/
cd pruebas && npm install && npm run instalar-navegador && npm run probar
```

Para actualizar los datos, ver `docs/02-fuentes-de-datos.md`. Para entender por qué cada cosa es como es, empezar por `docs/00-indice.md`.

## Fuentes

- [SAT Muertes Viales, datos.gob.ar](https://datos.gob.ar/dataset/seguridad-muertes-viales-sistema-alerta-temprana-estadisticas-criminales-republica-argentina)
- [WHO Mortality Database](https://www.who.int/data/data-collection-tools/who-mortality-database)
- [Banco Mundial, población total](https://data.worldbank.org/indicator/SP.POP.TOTL)
- [NHTSA, Traffic Safety Facts: Large Trucks 2022](https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/813588)

Los datos pertenecen a sus fuentes. El repositorio todavía no tiene una licencia definida para el código (ver `docs/08-pendientes.md`).
