"""Arma la carpeta _sitio/ con lo que se publica en internet (GitHub Pages).

Uso:  python herramientas/armar_sitio.py     (después de armar_version_independiente.py)

  _sitio/index.html            portada (sale de sitio/index.html)
  _sitio/argentina/index.html  tablero 1 (1-victimas-argentina/ver-en-el-navegador.html)
  _sitio/america/index.html    tablero 2 (2-comparacion-america/ver-en-el-navegador.html)
  _sitio/version.txt           commit publicado; lo usa pruebas/esperar-publicacion.mjs

A cada tablero le agrega arriba un enlace para volver a la portada y la descripción que se ve
al compartir el link. Las direcciones (argentina/ y america/) son las que la gente ya tiene: no cambiarlas.
"""
import os
import shutil
import subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "_sitio"
TABLEROS = {
    "argentina": ("1-victimas-argentina", "Muertes en siniestros viales en Argentina, con filtros por provincia, vehículo, tipo de camino y más."),
    "america": ("2-comparacion-america", "Muertes en siniestros con camiones u ómnibus: Argentina frente a otros países de América."),
}
VOLVER = (
    '<p style="max-width:1280px;margin:0 auto;padding:12px 16px 0;font-family:system-ui,-apple-system,\'Segoe UI\',sans-serif;font-size:14px">'
    '<a href="../" style="color:var(--color-fg-muted)">← Ver los dos tableros</a></p>\n'
)

if SALIDA.exists():
    shutil.rmtree(SALIDA)
SALIDA.mkdir()
shutil.copy(RAIZ / "sitio" / "index.html", SALIDA / "index.html")
(SALIDA / ".nojekyll").write_text("")

for direccion, (carpeta, descripcion) in TABLEROS.items():
    html = (RAIZ / carpeta / "ver-en-el-navegador.html").read_text(encoding="utf-8")
    marca_cabecera, marca_cuerpo = "</title>", '<body><div id="dash-root">'
    assert html.count(marca_cabecera) >= 1 and html.count(marca_cuerpo) == 1, f"{carpeta}: no encuentro dónde insertar"
    metas = f'</title>\n<meta name="description" content="{descripcion}">\n<meta property="og:description" content="{descripcion}">'
    html = html.replace(marca_cabecera, metas, 1).replace(marca_cuerpo, "<body>" + VOLVER + '<div id="dash-root">', 1)
    (SALIDA / direccion).mkdir()
    (SALIDA / direccion / "index.html").write_text(html, encoding="utf-8", newline="\n")

version = os.environ.get("GITHUB_SHA") or subprocess.run(
    ["git", "rev-parse", "HEAD"], cwd=RAIZ, capture_output=True, text=True).stdout.strip()
(SALIDA / "version.txt").write_text(version + "\n")
print("Sitio armado en", SALIDA, "· versión", version[:7])
