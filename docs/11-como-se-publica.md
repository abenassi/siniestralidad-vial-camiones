# Cómo está armado, cómo se prueba y cómo se publica

La parte técnica del repositorio. Quien pide cambios a través de Claude no necesita leer esto; las reglas de trabajo del agente están en `CLAUDE.md`.

## Direcciones

| | Dirección | Sale de |
|---|---|---|
| Portada | https://abenassi.github.io/siniestralidad-vial-camiones/ | `sitio/index.html` |
| Tablero 1 | https://abenassi.github.io/siniestralidad-vial-camiones/argentina/ | `1-victimas-argentina/ver-en-el-navegador.html` |
| Tablero 2 | https://abenassi.github.io/siniestralidad-vial-camiones/america/ | `2-comparacion-america/ver-en-el-navegador.html` |

Las direcciones `/argentina/` y `/america/` no dependen del nombre de las carpetas ni del título de los tableros: se definen en `herramientas/armar_sitio.py`. **No hay que cambiarlas**, porque son los links que la gente ya tiene. Si el repositorio cambiara de dueño o de nombre, cambiaría la parte `abenassi.github.io/siniestralidad-vial-camiones` y habría que actualizar `SITIO` y `REPO` en `pruebas/verificar-sitio.mjs` y `pruebas/esperar-publicacion.mjs`, además de los documentos.

## Estructura

```
1-victimas-argentina/
  tablero/                     código del tablero (index.html y cuatro scripts): lo que se edita
  datos/                       CSV que lee el tablero
  scripts/preparar_datos.py    baja la fuente original y regenera el CSV
  ver-en-el-navegador.html     el tablero en un solo archivo, con los datos adentro (se genera)
2-comparacion-america/         igual estructura
sitio/index.html               portada del sitio publicado
herramientas/
  comprobar.sh                 regenera, arma el sitio y corre todas las pruebas
  armar_version_independiente.py   genera los ver-en-el-navegador.html
  armar_sitio.py               arma _sitio/ (lo que se publica; no se versiona)
pruebas/                       pruebas en navegador con Playwright
.github/workflows/publicar.yml acción que prueba y publica en cada push a main
.claude/settings.json          permisos preaprobados para Claude Code
revision/                      scripts de la auditoría previa al traspaso (históricos)
docs/                          documentación
CLAUDE.md                      reglas de trabajo para agentes de Claude Code
```

`ver-en-el-navegador.html` también se puede abrir con doble clic desde una copia del repositorio, sin internet.

## Flujo de un cambio

Una sola rama, `main`, que es producción. Sin ramas ni pull requests.

1. Se edita `tablero/`, `datos/` o `sitio/`.
2. `bash herramientas/comprobar.sh` (obligatorio antes de subir).
3. Commit y `git push origin main`.
4. La acción `Probar y publicar` corre otra vez `comprobar.sh` en GitHub y, si pasa, publica `_sitio/` en GitHub Pages. Tarda entre uno y dos minutos.
5. `node pruebas/esperar-publicacion.mjs` espera a que el sitio muestre ese commit y lo revisa.

Para volver atrás: `git revert` del commit y los mismos pasos. Nunca `push --force`.

## Qué hace cada pieza

**`herramientas/armar_version_independiente.py`** junta `tablero/index.html`, los scripts, d3 y los CSV en un solo HTML y agrega las variables de estilo de la plataforma de Claude con valores propios (claro y oscuro) y un `dash` mínimo con las mismas funciones (ver `07-publicacion-en-claude.md`). El título de la pestaña del navegador sale de `titulo` en este archivo.

**`herramientas/armar_sitio.py`** arma `_sitio/`: copia la portada, copia cada tablero a `argentina/index.html` y `america/index.html` agregándole arriba el enlace «← Ver los dos tableros» y la descripción que se ve al compartir el link, y escribe `version.txt` con el commit.

**`herramientas/comprobar.sh`** encadena todo lo anterior a una subida: busca Python y Node, instala las dependencias de las pruebas si faltan o cambió `package-lock.json`, regenera, arma el sitio, corre `probar.sh` y `verificar-sitio.mjs`.

**`pruebas/probar.sh`** renderiza `tablero/index.html` de cada tablero en Chromium con un `dash` simulado, en tres vistas (1280 px, 400 px táctil y 400 px oscuro), corre un escenario por tablero (`escenario-tablero-*.mjs`: vistas rápidas, desplegables, clic en barras, tooltips, casos vacíos, y en el tablero 2 las 270 combinaciones de opciones) y deja capturas y un JSON por tablero en `pruebas/capturas/`. **`veredicto.mjs`** lee esos JSON y hace fallar la corrida si hay errores de JavaScript, dibujos guardados con contenido, textos con `NaN`/`undefined`/`null`, desbordes, textos pisados, un escenario que no terminó o un control que dejó de hacer lo esperado (la lista `esperado`: que una vista rápida filtre, que el tooltip aparezca, etc.). Las pruebas dibujan con una tipografía propia (Noto Sans, incluida como dependencia) para que los anchos den igual en Linux, Mac y Windows. Los problemas conocidos que no frenan están en la lista `CONOCIDOS` de ese archivo (hoy uno: números que se pisan en la matriz del tablero 1 a 400 px, ticket C6).

**`pruebas/verificar-sitio.mjs`** abre la portada y los dos tableros tal como se publican, en 1280 px y 400 px, y comprueba que cargan sin errores, con cifras en el párrafo inicial y en los indicadores, con cada gráfico visible dibujado (al menos tres marcas), sin pasarse del ancho y con los enlaces entre páginas. Sin argumentos revisa `_sitio/`; con una dirección revisa el sitio publicado. Con `--texto "…"` exige además que ese texto se lea en alguna página.

**`pruebas/esperar-publicacion.mjs`** espera hasta 12 minutos a que `version.txt` del sitio publicado sea el último commit o uno posterior que lo incluya (pasa cuando hay dos subidas seguidas), avisa si la acción de GitHub falló (una corrida cancelada porque llegó otra más nueva no cuenta como falla), y corre `verificar-sitio.mjs` contra el sitio publicado, también con `--texto`. Si la computadora tiene sesión de `gh`, la usa para consultar el estado sin el límite de pedidos anónimos.

**`.github/workflows/publicar.yml`** se dispara con cada push a `main` (y a mano desde la pestaña Actions). Tiene dos trabajos: `probar` instala Python, Node y Chromium, corre `comprobar.sh` y sube el sitio armado; `publicar` lo publica con `actions/deploy-pages` y solo corre si `probar` terminó bien. Van separados porque publicar en el mismo trabajo falló una vez (el sitio recién subido todavía no figuraba). Si un paso falla, no publica: la versión anterior sigue en línea, y las capturas quedan adjuntas a la corrida. GitHub Pages está configurado con origen «GitHub Actions» (Settings → Pages).

**`.claude/settings.json`** preaprueba los comandos habituales (comprobar, generar los HTML, `git add`, `commit`, `pull`, `revert`, `push origin main`, esperar la publicación) para que la persona no reciba pedidos de autorización que no puede evaluar, y bloquea `push --force` en sus variantes, `commit --amend` y `checkout -b` / `switch -c`. Los permisos se aplican comando por comando: por eso `CLAUDE.md` pide correrlos de a uno y tal como están escritos.

## Qué necesita una computadora para trabajar acá

Git, Node.js 20 o más nuevo y Python 3. La primera vez, `comprobar.sh` instala las dependencias de las pruebas (`npm ci` y Chromium de Playwright, unos 300 MB). Para regenerar datos desde las fuentes hacen falta además `pandas` y `openpyxl` (ver `02-fuentes-de-datos.md`).

## Límites conocidos de las pruebas

- Los escenarios con clics y combinaciones de filtros corren sobre `tablero/index.html` con el `dash` simulado de `render.mjs`; del sitio tal como se publica (con el `dash` de `armar_version_independiente.py`) solo se prueba la carga inicial. Los valores iniciales están duplicados en `probar.sh` y en `armar_version_independiente.py`. Ticket A8.
- El lector de CSV de la versión publicada descarta en silencio las filas con una cantidad de columnas distinta a la del encabezado.

## Permisos

- Para que un cambio se publique alcanza con poder subir a `main`: ser colaborador del repositorio (Settings → Collaborators). La acción publica con los permisos propios del repositorio; no hay claves que configurar.
- `main` no tiene protección de rama, a propósito: el flujo es subir directo. Lo que protege al sitio es que la acción no publica si las pruebas fallan.

## Problemas frecuentes

| Qué pasa | Qué hacer |
|---|---|
| `comprobar.sh` falla | Leer la lista que imprime; las capturas están en `pruebas/capturas/`. No subir. |
| El push se rechaza | Alguien subió antes: `git pull --rebase`, comprobar de nuevo y subir. |
| La acción falla en GitHub pero en la computadora pasaba | Ver la corrida en la pestaña Actions y bajar las capturas adjuntas. Suele ser una diferencia de tipografías que cambia un ancho. |
| En Windows un `.sh` falla con `\r` | Fines de línea: `.gitattributes` los fija en LF; volver a traer el repositorio. |
| El sitio muestra la versión vieja | GitHub Pages guarda copia unos 10 minutos: recargar. `esperar-publicacion.mjs` evita la copia agregando un parámetro a la dirección. |
