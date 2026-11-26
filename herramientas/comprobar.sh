#!/usr/bin/env bash
# Todo lo que hay que correr antes de subir un cambio, en un solo comando:
#   1. regenera los ver-en-el-navegador.html      2. arma el sitio en _sitio/
#   3. corre las pruebas de los tableros          4. abre el sitio armado y comprueba que carga con datos
# Termina con error si algo falla. La acción de GitHub corre este mismo script antes de publicar.
# Uso: bash herramientas/comprobar.sh
set -euo pipefail
cd "$(dirname "$0")/.."
PY=python; command -v python >/dev/null 2>&1 || PY=python3
if [ ! -d pruebas/node_modules/playwright ]; then
  echo "== Instalando lo necesario para las pruebas (solo la primera vez, tarda unos minutos)"
  (cd pruebas && npm ci && npx playwright install chromium)
fi
echo "== Regenerando los HTML"
$PY herramientas/armar_version_independiente.py
$PY herramientas/armar_sitio.py
echo "== Pruebas de los tableros"
bash pruebas/probar.sh
echo "== Sitio armado"
node pruebas/verificar-sitio.mjs
echo "TODO OK: se puede subir."
