# Cómo funcionan y se publican dentro de Claude

**Desde el 26/11/2026 los tableros se publican en GitHub Pages**, no en Claude:

| | Dirección |
|---|---|
| Portada | https://abenassi.github.io/siniestralidad-vial-camiones/ |
| Tablero 1, Argentina | https://abenassi.github.io/siniestralidad-vial-camiones/argentina/ |
| Tablero 2, América | https://abenassi.github.io/siniestralidad-vial-camiones/america/ |

Cómo funciona esa publicación está en `11-como-se-publica.md`. Este documento queda como referencia de la plataforma donde nacieron los tableros (artifacts de tipo «Data» de claude.ai, tal como se la usó en noviembre de 2026), porque el código todavía sigue sus reglas: el objeto `dash`, un solo escritor por parte y las marcas de procedencia.

Los artifacts de Claude siguen existiendo con la versión del 26/11/2026 y **ya no se actualizan**: lo que cambie en el repositorio solo se ve en las direcciones de arriba. Qué hacer con ellos (dejarlos, borrarlos) es una decisión pendiente del dueño del proyecto.

## Dónde están los artifacts de Claude

| Tablero | Dirección | Identificador |
|---|---|---|
| 1, Argentina | https://claude.ai/artifact/JA5E5Hv5rqTWiSxxtCqLBk | `8aefa7b8-2424-4e57-b79b-1c869242e26b` |
| 2, América | https://claude.ai/artifact/1JMTFMBcCeMr67MTnyhXK7 | `026c3f98-34e4-416b-88af-94004026bdb2` |

Son privados del dueño del proyecto hasta que él los comparta. Quién puede verlos se cambia desde la web o la app de escritorio de Claude; no hay herramienta para hacerlo desde un agente.

## Cómo está armado un tablero en la plataforma

No es un archivo HTML suelto. Es un conjunto de documentos en la base de datos del artifact:

| Documento | Contenido |
|---|---|
| `dash/meta` | `{title, lang}` |
| `dash/params` | Valores iniciales de los filtros |
| `datasets/<id>` | De dónde salen los datos: `{title, description, link, source: {kind: "file", url, name, format}, updated, fixed}` |
| `files/index.html` | La página |
| `files/lib.js`, `calculos.js`, `controles.js`, `graficos.js` | Los scripts que la página carga con `<script src>` |

Los CSV se suben aparte como archivos adjuntos del artifact y la plataforma devuelve una dirección del tipo `/_blob/<id>`, que va en `source.url`.

**Correspondencia con el repositorio:** `tablero/*` ↔ `files/*`; `datos/*.csv` ↔ archivos adjuntos; los valores iniciales están en `herramientas/armar_version_independiente.py` y en `pruebas/probar.sh`.

| Tablero | Dataset | Archivo |
|---|---|---|
| 1 | `victimas` | `victimas_fatales_sat_2017_2024.csv` |
| 2 | `oms` | `oms_camiones_america.csv` |
| 2 | `referencias` | `referencias_nacionales.csv` |

Valores iniciales del tablero 1: `anio_desde: 2017, anio_hasta: 2024`, las listas `provincias, veh_hecho, veh_victima, rol, via, tipo, clima` vacías, y `sexo, edad_desde, edad_hasta, franja` en texto vacío.
Valores iniciales del tablero 2: `anio: 2022, metrica: "involucra", unidad: "tasa", estimar: "si", paises: [], calidad: "todas"`.

## El objeto `dash`

La plataforma monta la página dentro de `<div id="dash-root">` y le da d3 v7 y `dash`:

- `dash.data(id)` → `{status, data}`. `status` es `"ok"`, `"loading"`, `"error"`, etc. `data` son las filas del CSV (todas las celdas son texto; las vacías, `null`) o el resultado de un cálculo.
- `dash.calc(id, {inputs, fn, title, description})` declara un valor calculado. Se lee como un dataset. Se recalcula cuando cambian sus entradas, y cuando cambian los filtros si `fn` llama a `dash.params()`. Los lectores pueden ver el texto de `fn`.
- `dash.params()`, `dash.setParams({...})`, `dash.resetParams()`.
- `dash.draw(nombre, fn)` ejecuta `fn(el)` en cada `data-draw="nombre"` cuando cambian los datos, los filtros o el ancho.
- `dash.onData(fn)` corre antes de los dibujos; es donde se sincronizan controles y se muestran u ocultan frases.
- `dash.colors`: colores de serie, como cadenas `var(--…)` (se aplican como estilo; `d3.color()` no las entiende).

## Reglas de la plataforma que condicionan el código

- **Un escritor por parte.** La página empieza con `<meta name="dash-one-writer">`. Los textos fijos están en el HTML para que una persona pueda editarlos a mano desde la plataforma. Un script que escribe fuera de un `data-draw` es una falta. Un `data-draw` se guarda vacío o con «—»: la primera versión guardó desplegables con el texto «Todas» y el chequeo de la plataforma lo marcó como falla.
- **Marcas de procedencia.** Cada número visible lleva `data-source` y `data-field` (y `data-row` o `data-where` si sale de una fila), para que el lector pueda ver de dónde sale.
- Los estilos van en clases propias (`sv-…`, `cm-…`): un selector de etiqueta suelta afectaría a toda la plataforma.
- Solo estas variables de estilo están garantizadas: `--color-fg`, `--color-fg-muted`, `--color-bg`, `--color-panel`, `--color-border-line`, `--color-ok`, `--color-warn`, `--color-bad`, `--font-anthropic-sans`, `--font-anthropic-serif`, `--cds-font-size-{caption,body,heading,title}`, `--cds-font-weight-medium`, `--cds-gap-*`, `--cds-pad-*`, `--cds-radius`, `--cds-chart-{muted,status-critical,grid,axis,reference}`, `--cds-text-secondary`, `--cds-surface-popover`, `--cds-border`, `--cds-shadow-popover`. Siguen el tema claro u oscuro del lector.
- Se descartan en silencio: `<script src>` que no sea a un archivo propio, scripts `type="module"`, atributos `on…=`, `<iframe>`. No hay `position: fixed` útil. No se puede pedir datos a otros sitios.
- Todo el que pueda abrir el tablero puede leer los CSV completos. No es problema acá porque son datos públicos.

## El chequeo de la plataforma

Cuando alguien tiene el tablero abierto, la plataforma escribe en `data/users/<id>/check` si la página pasó o falló, y en `runs` los detalles. **Solo corre con el tablero abierto.** Después de la última publicación nadie lo abrió, así que la versión final no tiene ese chequeo. El último registrado (16:13 del 24/11) es de la primera versión y marca la falla de los desplegables, ya corregida.

## Cómo se publicó

Desde una conversación de claude.ai con las herramientas de artifacts:

1. Crear el artifact a partir del tipo «Data».
2. Subir los CSV como archivos adjuntos.
3. Escribir los documentos (`dash/meta`, `dash/params`, `datasets/*`, `files/*`).

Dos limitaciones prácticas:
- **Cada escritura admite unos 64 KB.** La primera versión del tablero 1 era un solo HTML de 54 KB; al crecer hubo que partirla en `index.html` y cuatro scripts. Esa es la razón de la estructura actual.
- **El contenido se manda dentro de la llamada, no desde un archivo en disco.** Publicar implica reenviar el texto completo de cada archivo. Después de cada escritura se comparó el tamaño guardado con el local para confirmar que eran idénticos.

## Publicar desde este repositorio

**Decidido el 26/11/2026: hosting estático en GitHub Pages**, con una acción que prueba y publica en cada subida a `main` (ver `11-como-se-publica.md`). Las otras opciones que se evaluaron, republicar los artifacts a mano desde una conversación de claude.ai o automatizarlo con algún conector, quedaron descartadas: nunca se supo si un agente de Claude Code podía escribir artifacts.

## La versión independiente

`herramientas/armar_version_independiente.py` junta `tablero/index.html`, los scripts, d3 y los CSV en un solo HTML, y agrega:
- Las variables de estilo de la plataforma con valores propios (claro y oscuro).
- Un `dash` mínimo (unas 40 líneas) con las mismas funciones: lee los CSV, guarda los filtros, memoriza los cálculos y redibuja.

Diferencias con la plataforma: no tiene panel de fuentes ni marcas de procedencia interactivas, usa una paleta de 8 colores propia, y los estados de carga no existen (los datos ya están adentro).

`pruebas/render.mjs` usa un `dash` simulado parecido para correr la página en Chromium. Si cambia la API que usa el código, hay que actualizar los dos.

Para publicarla, `herramientas/armar_sitio.py` la copia a `_sitio/argentina/` y `_sitio/america/` y le agrega el enlace a la portada.
