#!/bin/bash
# usage: run1.sh scenario [outprefix]
cd /home/claude/test
node render.mjs ../page/index.html '{"anio_desde":2017,"anio_hasta":2024,"provincias":[],"veh_hecho":[],"veh_victima":[],"rol":[],"via":[],"tipo":[],"clima":[],"sexo":"","edad_desde":"","edad_hasta":"","franja":""}' ../shots/qa/${2:-t1} qa/$1.mjs victimas=../out/victimas_fatales_sat_2017_2024.csv
