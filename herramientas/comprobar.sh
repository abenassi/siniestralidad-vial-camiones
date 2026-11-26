#!/usr/bin/env bash
# Todo lo que hay que correr antes de subir un cambio, en un solo comando:
#   1. regenera los ver-en-el-navegador.html      2. arma el sitio en _sitio/
#   3. corre las pruebas de los tableros          4. abre el sitio armado y comprueba que carga con datos
# Termina con error si algo falla. La acción de GitHub corre este mismo script antes de publicar.
# Uso: bash herramientas/comprobar.sh
set -euo pipefail
cd "$(dirname "$0")/.."

PY=""
for c in python python3 py; do
  if "$c" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)' >/dev/null 2>&1; then PY="$c"; break; fi
done
if [ -z "$PY" ]; then echo "FALTA Python 3 en esta computadora (ver docs/10-primeros-pasos.md, «Para Claude»)."; exit 1; fi
if ! command -v node >/dev/null 2>&1; then echo "FALTA Node.js en esta computadora (ver docs/10-primeros-pasos.md, «Para Claude»)."; exit 1; fi

# Dependencias de las pruebas: se instalan la primera vez y cada vez que cambia package-lock.json.
if [ ! -f pruebas/node_modules/.package-lock.json ] || [ pruebas/package-lock.json -nt pruebas/node_modules/.package-lock.json ]; then
  echo "== Instalando lo necesario para las pruebas (tarda unos minutos)"
  (cd pruebas && npm ci)
fi
# Navegador de pruebas: no hace nada si ya está el que corresponde. En GitHub lo instala la acción.
if [ -z "${CI:-}" ]; then (cd pruebas && npx playwright install chromium >/dev/null); fi

echo "== Regenerando los HTML"
"$PY" herramientas/armar_version_independiente.py
"$PY" herramientas/armar_sitio.py
echo "== Pruebas de los tableros"
bash pruebas/probar.sh
echo "== Sitio armado"
node pruebas/verificar-sitio.mjs | tee pruebas/capturas/resultado-sitio.txt
grep "SITIO: OK" pruebas/capturas/resultado-sitio.txt >/dev/null || { echo "La comprobación del sitio no llegó a correr."; exit 1; }
echo "TODO OK: se puede subir."
