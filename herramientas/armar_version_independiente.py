"""Arma una versión de cada tablero en un solo archivo HTML que se abre con doble clic en cualquier navegador.

Uso:  python herramientas/armar_version_independiente.py
Genera  1-victimas-argentina/ver-en-el-navegador.html  y  2-comparacion-america/ver-en-el-navegador.html

Dentro de Claude, los tableros usan un objeto `dash` que provee la plataforma (datos, filtros y redibujo).
Acá se reemplaza por una versión mínima con las mismas funciones, así el mismo código corre sin Claude.
"""
import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TABLEROS = {
    "1-victimas-argentina": {
        "titulo": "Muertes en siniestros viales en Argentina, 2017–2024",
        "datos": {"victimas": "victimas_fatales_sat_2017_2024.csv"},
        "inicial": {"anio_desde": 2017, "anio_hasta": 2024, "provincias": [], "veh_hecho": [], "veh_victima": [], "rol": [],
                    "via": [], "tipo": [], "clima": [], "sexo": "", "edad_desde": "", "edad_hasta": "", "franja": ""},
    },
    "2-comparacion-america": {
        "titulo": "Siniestralidad con camiones: Argentina frente a América",
        "datos": {"oms": "oms_camiones_america.csv", "referencias": "referencias_nacionales.csv"},
        "inicial": {"anio": 2022, "metrica": "involucra", "unidad": "tasa", "estimar": "si", "paises": [], "calidad": "todas"},
    },
}

ESTILO = """
:root{--color-fg:#1a1a18;--color-fg-muted:#6b6a65;--color-bg:#fff;--color-panel:#faf9f5;--color-border-line:#e3e1d9;
--color-ok:#2a7a4b;--color-warn:#c98a1a;--color-bad:#c2452d;--font-anthropic-sans:system-ui,-apple-system,"Segoe UI",sans-serif;--font-anthropic-serif:Georgia,serif;
--cds-font-size-caption:12.5px;--cds-font-size-body:14.5px;--cds-font-size-heading:16px;--cds-font-size-title:26px;--cds-font-weight-medium:600;
--cds-gap-xs:4px;--cds-gap-sm:8px;--cds-gap-md:12px;--cds-gap-lg:20px;--cds-gap-xl:28px;--cds-pad-xs:4px;--cds-pad-sm:8px;--cds-pad-md:12px;--cds-pad-lg:16px;--cds-pad-xl:24px;--cds-radius:8px;
--cds-chart-muted:#b9b7ae;--cds-chart-status-critical:#c2452d;--cds-chart-grid:#ecebe6;--cds-chart-axis:#b9b7ae;--cds-chart-reference:#8f8d85;--cds-text-secondary:#6b6a65;
--cds-surface-popover:#fff;--cds-border:#d5d3ca;--cds-shadow-popover:0 4px 16px rgba(0,0,0,.15)}
@media (prefers-color-scheme: dark){:root{--color-fg:#eeece6;--color-fg-muted:#a8a69d;--color-bg:#1f1e1d;--color-panel:#292826;--color-border-line:#43413d;--cds-chart-grid:#3a3936;--cds-text-secondary:#a8a69d;--cds-surface-popover:#33322f;--cds-border:#55534e}}
body{margin:0;background:var(--color-bg);font-family:var(--font-anthropic-sans);font-size:14.5px}
#dash-root{padding:16px;max-width:1280px;margin:0 auto}
.dash-select{font:inherit;padding:6px 8px;border:1px solid var(--color-border-line);border-radius:8px;background-color:var(--color-bg);color:var(--color-fg)}
"""

DASH = r"""
(function () {
  function leerCSV(t) {
    const filas = []; let f = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { f.push(c); c = ''; }
      else if (ch === '\n') { f.push(c); filas.push(f); f = []; c = ''; }
      else if (ch !== '\r') c += ch;
    }
    if (c !== '' || f.length) { f.push(c); filas.push(f); }
    const cols = filas.shift();
    return filas.filter((r) => r.length === cols.length).map((r) => Object.fromEntries(cols.map((k, i) => [k, r[i] === '' ? null : r[i]])));
  }
  const DS = {};
  for (const [id, t] of Object.entries(window.__CSV)) DS[id] = leerCSV(t);
  const inicial = window.__INICIAL;
  let params = JSON.parse(JSON.stringify(inicial));
  const calcs = {}, draws = {}, onData = [], cache = {};
  function compute(id) { if (DS[id]) return DS[id]; if (!(id in cache)) { const c = calcs[id]; cache[id] = c.fn(...c.inputs.map(compute)); } return cache[id]; }
  function redibujar(solo) {
    if (!solo) { for (const k of Object.keys(cache)) delete cache[k]; onData.forEach((f) => f()); }
    for (const [n, fn] of Object.entries(draws)) if (!solo || solo === n) document.querySelectorAll('[data-draw="' + n + '"]').forEach((el) => fn(el));
  }
  window.dash = {
    colors: ['#3d6fb4', '#d18a3a', '#4c9a6a', '#8a63b8', '#b8647a', '#5aa3b0', '#9a8a3c', '#6c7a89'],
    params: () => JSON.parse(JSON.stringify(params)),
    setParams: (p) => { params = {...params, ...p}; redibujar(); },
    resetParams: () => { params = JSON.parse(JSON.stringify(inicial)); redibujar(); },
    calc: (id, o) => { calcs[id] = o; },
    data: (id) => ({status: 'ok', data: compute(id)}),
    draw: (n, fn) => { if (typeof fn === 'function') draws[n] = fn; else redibujar(n); },
    onData: (fn) => onData.push(fn),
    setLink: () => {}, refresh: () => redibujar(),
  };
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => redibujar(), 80); });
  window.__iniciar = () => redibujar();
})();
"""


def js(texto):
    return texto.replace("</script", "<\\/script")


d3 = (RAIZ / "herramientas" / "d3.min.js").read_text(encoding="utf-8")
for carpeta, cfg in TABLEROS.items():
    base = RAIZ / carpeta
    html = (base / "tablero" / "index.html").read_text(encoding="utf-8")
    fuentes = re.findall(r'<script src="([^"]+)"></script>', html)
    cuerpo = re.sub(r'<script src="[^"]+"></script>\n?', "", html)
    csv = {k: (base / "datos" / v).read_text(encoding="utf-8") for k, v in cfg["datos"].items()}
    partes = [
        '<!doctype html>\n<html lang="es-AR"><head><meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        f'<title>{cfg["titulo"]}</title>\n<style>{ESTILO}</style></head>\n<body><div id="dash-root">\n{cuerpo}</div>',
        f"<script>{js(d3)}</script>",
        f"<script>window.__CSV = {js(json.dumps(csv, ensure_ascii=False))}; window.__INICIAL = {json.dumps(cfg['inicial'], ensure_ascii=False)};</script>",
        f"<script>{DASH}</script>",
    ]
    for f in fuentes:
        partes.append(f"<script>\n{js((base / 'tablero' / f).read_text(encoding='utf-8'))}</script>")
    partes.append("<script>window.__iniciar();</script>\n</body></html>\n")
    salida = base / "ver-en-el-navegador.html"
    salida.write_text("\n".join(partes), encoding="utf-8", newline="\n")
    print(salida, round(salida.stat().st_size / 1e6, 1), "MB")
