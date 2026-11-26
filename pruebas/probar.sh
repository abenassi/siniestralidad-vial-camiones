#!/usr/bin/env bash
# Renderiza los dos tableros en Chromium (1280 px, 400 px táctil y 400 px oscuro), corre los escenarios
# y guarda capturas en pruebas/capturas/. Deja un JSON por tablero en capturas/resultado-t*.json (errores de JS,
# textos cortados o superpuestos, y lo que devuelve cada escenario) y termina con error si algo falló
# (lo decide veredicto.mjs).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p capturas
T1=../1-victimas-argentina
T2=../2-comparacion-america
INI1='{"anio_desde":2017,"anio_hasta":2024,"provincias":[],"veh_hecho":[],"veh_victima":[],"rol":[],"via":[],"tipo":[],"clima":[],"sexo":"","edad_desde":"","edad_hasta":"","franja":""}'
INI2='{"anio":2022,"metrica":"involucra","unidad":"tasa","estimar":"si","paises":[],"calidad":"todas"}'
echo "== Tablero 1"
node render.mjs $T1/tablero/index.html "$INI1" capturas/t1 escenario-tablero-1.mjs victimas=$T1/datos/victimas_fatales_sat_2017_2024.csv > capturas/resultado-t1.json
echo "== Tablero 2"
node render.mjs $T2/tablero/index.html "$INI2" capturas/t2 escenario-tablero-2.mjs oms=$T2/datos/oms_camiones_america.csv referencias=$T2/datos/referencias_nacionales.csv > capturas/resultado-t2.json
node veredicto.mjs capturas/resultado-t1.json capturas/resultado-t2.json
