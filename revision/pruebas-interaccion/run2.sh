#!/bin/bash
cd /home/claude/test
node render.mjs ../page2/index.html '{"anio":2022,"metrica":"involucra","unidad":"ajustada","paises":[],"calidad":"todas"}' ../shots/qa/${2:-t2} qa/$1.mjs oms=../out/oms_camiones_america.csv referencias=../out/referencias_nacionales.csv
