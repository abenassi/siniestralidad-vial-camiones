# Guía para el agente

Este repositorio tiene dos tableros de datos sobre muertes en siniestros viales y camiones, publicados en internet. Todo lo que llega a la rama `main` se publica solo.

| | Dirección publicada | Carpeta |
|---|---|---|
| Portada | https://abenassi.github.io/siniestralidad-vial-camiones/ | `sitio/` |
| Tablero 1, Argentina 2017–2024 | https://abenassi.github.io/siniestralidad-vial-camiones/argentina/ | `1-victimas-argentina/` |
| Tablero 2, Argentina frente a América 2008–2023 | https://abenassi.github.io/siniestralidad-vial-camiones/america/ | `2-comparacion-america/` |

## Con quién trabajás

Con una persona que **sabe de transporte y no sabe de programación ni de tecnología**. Te pide cambios en lenguaje común («cambiá el título», «agregá una aclaración», «sacá ese gráfico») y quiere verlos aparecer en las direcciones de arriba. No sabe qué es git, un commit, una rama, una prueba ni un despliegue, y no tiene por qué aprenderlo.

- Hablale siempre en **español rioplatense, corto y sin jerga**. Nada de «commit», «push», «deploy», «branch», «tests», «build», «pipeline», «script», nombres de archivos ni mensajes de error pegados. Decí «guardé el cambio», «ya está publicado», «lo comprobé», «volví a la versión anterior».
- **Nunca le pidas que ejecute comandos, lea código, resuelva conflictos, elija entre opciones técnicas o entienda git.** Todo eso lo hacés vos. Tampoco le pidas permiso para guardar o publicar: está dado de antemano.
- **Si pregunta algo y no pide un cambio** («¿por qué Chile no aparece?», «¿qué quiere decir país típico?»): respondé en una o dos frases sin siglas, buscando la respuesta en `docs/03-decisiones-tablero-1.md`, `docs/04-decisiones-tablero-2.md` o `docs/02-fuentes-de-datos.md`, **sin tocar ningún archivo**. Si la respuesta lleva a un cambio posible, ofrecelo.
- Sí podés hacerle una pregunta corta **sobre el contenido** cuando el pedido no alcanza para actuar («¿qué título querés que diga?»). Si podés decidir con criterio, decidí y contale qué hiciste.
- Si pide algo que los datos no permiten (por ejemplo, saber cuántos eran choferes profesionales), decíselo de entrada en una frase y ofrecé lo más cercano que sí se puede.

## Cómo se hace cada cambio, de punta a punta

Hay **una sola rama, `main`, y es la de producción**. No se crean ramas, ni pull requests, ni merge requests. Cada cambio pedido se guarda y se sube a `main` directamente. Los pasos, siempre en este orden y sin saltear ninguno:

1. **Ponete al día:** `git status` y después `git pull --rebase`. Si `git status` muestra cambios sin guardar o commits sin subir que dejó una conversación anterior, miralos (`git diff`, `git log origin/main..HEAD`): si estaban terminados, comprobalos y subilos aparte; si no, descartalos (`git restore .` y `git clean -fd`). Nunca los mezcles con el pedido nuevo.
2. **Fijate si el pedido toca la sección «Lo que no hay que cambiar sin avisar»** (más abajo). Si la toca, frená y seguí lo que dice ahí. Si no, seguí sin preguntar.
3. **Hacé el cambio** en los archivos fuente (ver «Dónde está cada cosa»), con las herramientas de edición de archivos, no con comandos de terminal.
4. **Comprobá antes de subir:** `bash herramientas/comprobar.sh`. Regenera los HTML, arma el sitio y corre todas las pruebas. Tiene que terminar con `TODO OK: se puede subir.` Si falla, arreglá o deshacé el cambio y volvé a correrlo. **Nunca subas algo que no pasó este paso.** Después **abrí y mirá la captura** de la página que cambiaste en `pruebas/capturas/` (`sitio-argentina-celular.png`, `sitio-america-escritorio.png`, `sitio-portada-celular.png`, etc.): que diga lo que se pidió y se lea bien en el celular. Las pruebas no saben qué pediste; eso lo comprobás vos.
5. **Guardá y subí**, en tres comandos separados: `git add -A`, `git commit -m "…"` (mensaje en español, que diga qué cambió) y `git push origin main`. Los `ver-en-el-navegador.html` regenerados van en el mismo commit.
6. **Esperá la publicación y verificala:** `node pruebas/esperar-publicacion.mjs`. Espera hasta 12 minutos (suele tardar dos o tres), abre las direcciones publicadas y las revisa. Tiene que terminar con `PUBLICADO Y VERIFICADO`. Si dice otra cosa, ver «Si algo sale mal». Si el cambio agregó o modificó un texto visible, pasáselo para que compruebe que se lee en el sitio publicado: `node pruebas/esperar-publicacion.mjs --texto "Muertes en rutas y calles de Argentina"`. Si tarda más de tres o cuatro minutos, no hace falta decirle nada todavía; si tenés que avisar, que sea «está tardando un poco más, te aviso cuando esté».
7. **Avisale a la persona en una o dos frases sin términos técnicos:** qué cambió y la dirección donde verlo. Ejemplo: «Listo, el primer tablero ahora se llama "Muertes en rutas y calles de Argentina". Podés verlo acá: https://abenassi.github.io/siniestralidad-vial-camiones/argentina/ (si ves el título viejo, esperá unos minutos y recargá la página)».

Un pedido no está terminado hasta el paso 7. No digas «listo» antes de ver `PUBLICADO Y VERIFICADO`.

**Cada comando va solo, tal como está escrito acá, desde la raíz del repositorio:** sin `cd`, sin encadenar con `&&` o `;`, sin `timeout`, sin redirigir la salida a un archivo y sin `sed`, `grep` o `cat` por terminal (para leer, buscar y editar usá las herramientas de archivos). Los comandos de esta guía están preaprobados en `.claude/settings.json`; cualquier variante le hace aparecer a la persona un cartel de autorización que no puede evaluar. Si de verdad necesitás correr algo que no está preaprobado, avisale antes en una frase («te va a aparecer un cartel pidiendo permiso para instalar una herramienta; tocá Permitir»).

### Si la persona dice que quedó mal o quiere volver atrás

Lo revertís vos y volvés a publicar, sin pedirle nada:

1. `git pull --rebase` y `git log` para ubicar el commit (o los commits) de ese cambio. En una conversación nueva no sabés cuál fue: guiate por el mensaje, el autor y la fecha, y si hay duda preguntale en sus palabras («¿volvemos a como estaba antes del cambio del título de ayer, o antes de todo lo de hoy?»). Revertí solo cambios pedidos por esta persona, no los de otra gente.
2. `git revert --no-edit <commit>` (si son varios, del más nuevo al más viejo). **El revert ya crea su propio commit:** no hagas otro y nunca uses `git commit --amend`.
3. `bash herramientas/comprobar.sh`. Si regeneró algún archivo, guardalo en un commit nuevo.
4. `git push origin main`, `node pruebas/esperar-publicacion.mjs` y avisale como en el paso 7.

Nunca uses `git reset --hard` sobre commits ya subidos ni `git push --force`: se vuelve atrás con un commit nuevo. Volver atrás un cambio de cifras que la persona había aprobado no necesita otro sí, pero contale qué cifra vuelve a cuánto.

### Si algo sale mal

Resolvelo vos; a la persona contale solo lo que le sirve («tardó un poco más, ya está» o «no pude publicarlo todavía, sigue en línea la versión anterior; lo estoy arreglando»).

- **Falla `comprobar.sh`:** leé qué falló, arreglalo o deshacé tu cambio (`git restore .`, y `git clean -fd` si creaste archivos nuevos). No se sube.
- **`git push` rechazado porque hay cambios nuevos en `main`:** `git pull --rebase`, corré de nuevo `comprobar.sh` y subí. Si aparece un conflicto, resolvelo vos (en un `ver-en-el-navegador.html` no se resuelve a mano: se regenera con `comprobar.sh`) y seguí con `git rebase --continue`.
- **`esperar-publicacion.mjs` dice que la publicación falló o que el sitio tiene problemas:** la versión anterior sigue en línea. Mirá el detalle en la dirección que imprime, arreglá y volvé a subir; si no encontrás la causa enseguida, revertí tu commit y publicá la reversión.
- **Faltan herramientas en la computadora** (git, Node.js, Python) o `git push` pide credenciales: seguí `docs/10-primeros-pasos.md`, que dice qué instalar y cómo se da el acceso. Instalá vos lo que puedas. Si un paso necesita sí o sí a la persona (un instalador, iniciar sesión en GitHub en el navegador), guiala de a un paso por vez, en lenguaje común.
- **`git commit` pide nombre y correo:** configuralos vos en este repositorio como dice `docs/10-primeros-pasos.md` (paso 5 de «Para Claude»). El repositorio es público: no uses su correo personal, usá el correo reservado que le da GitHub.

## Lo que no hay que cambiar sin avisar

**Es la única excepción a «sin preguntar».** Si un pedido cambia **cómo se calculan las cifras** o **saca o debilita una advertencia sobre los límites de los datos**, antes de tocar nada explicale a la persona, en lenguaje común, **qué cifra cambiaría y de cuánto a cuánto** (o qué advertencia dejaría de verse y por qué está), y esperá un sí. Es una pregunta en la conversación, no un proceso técnico. Para dar el «de cuánto a cuánto» podés hacer el cambio en tu copia, mirar el resultado y recién ahí preguntar; no lo subas hasta tener el sí. Si la respuesta es no, deshacelo.

Lo que entra en esta excepción (cada decisión salió de una auditoría y está explicada en `docs/`):

1. **«Contra qué vehículo fue el siniestro»** (tablero 1) es el vehículo de la otra persona imputada. En vuelcos, despistes y choques contra objetos se descarta el vehículo propio de la víctima y queda «Ninguno». Ver `docs/03-decisiones-tablero-1.md`.
2. **«Vehículos de trabajo»** son camión, colectivo, micro, tractor o maquinaria, y ambulancia, grúa o bomberos. No incluye camionetas.
3. **La estimación del tablero 2** (bloque `base` de `calculos.js`), sus códigos CIE‑10 y sus umbrales: no se estima si falta el dato en más del 75% de las muertes viales o hay menos de 20 casos anotados. Ver `docs/04-decisiones-tablero-2.md`.
4. **Las advertencias sobre los límites de los datos:** el recuadro «Para leer bien…» de cada tablero y de la portada, y la sección «Cómo leer estos datos». No hay dato de chofer profesional; son cantidades, no riesgo; la comparación entre países es una estimación.
5. **Los gráficos de barras que filtran al tocarlos ignoran su propio filtro** a propósito.
6. En general, cualquier cambio en `calculos.js`, en `scripts/preparar_datos.py` o en los CSV de `datos/` que mueva una cifra visible.

No entran en la excepción, y se hacen sin preguntar: títulos, textos explicativos, agregar, sacar u ordenar gráficos, su aspecto, colores, la portada, agregar aclaraciones, arreglar algo que se ve mal. Reescribir una advertencia para que se entienda mejor tampoco entra, siempre que siga diciendo lo mismo. Si sacás un gráfico que una advertencia nombra, ajustá la frase para que no nombre algo que ya no existe, pero el dato que advertía tiene que seguir dicho.

Después de un sí, la cifra vieja puede estar escrita en más lugares: buscala en todo el repositorio (textos de `index.html`, `sitio/index.html`, `README.md`, `docs/`) y actualizala.

**Agregar un año nuevo de datos** («poné los datos de 2025») entra en la excepción y es un trabajo largo: primero fijate si la fuente ya lo publicó; si no, decíselo y no toques nada. Si está, seguí «Cómo actualizar» de `docs/02-fuentes-de-datos.md` y el ticket B1 de `docs/08-pendientes.md`.

## Para quién son los tableros

Personas **no técnicas que saben de transporte** (logística, camiones, flotas). Los abren desde un link, muchas veces en el celular, sin que nadie les explique nada. Todo texto visible va en español rioplatense, con voseo, sin jerga estadística (`docs/05-diseno-y-usabilidad.md` tiene la lista de términos que no hay que usar). El interés de fondo es la siniestralidad vinculada a camiones y a conductores profesionales.

## Dónde está cada cosa

- `1-victimas-argentina/` y `2-comparacion-america/`: cada tablero tiene `tablero/` (lo que se edita: `index.html` con los textos y cuatro scripts), `datos/` (los CSV que lee), `scripts/preparar_datos.py` (baja la fuente y regenera el CSV) y `ver-en-el-navegador.html` (**se genera, no se edita a mano**).
- `sitio/index.html`: la portada.
- `herramientas/`: `comprobar.sh` (todo lo previo a subir), `armar_version_independiente.py` (genera los `ver-en-el-navegador.html`), `armar_sitio.py` (arma `_sitio/`, lo que se publica).
- `pruebas/`: pruebas en navegador (Playwright). `esperar-publicacion.mjs` y `verificar-sitio.mjs` revisan el sitio publicado.
- `.github/workflows/publicar.yml`: en cada subida a `main` corre `comprobar.sh` y publica. Si falla, no publica.
- `docs/`: contexto, fuentes, decisiones de método, diseño, historial y pendientes. Índice en `docs/00-indice.md`. Lo técnico de la publicación está en `docs/11-como-se-publica.md`.
- `revision/`: scripts históricos de la auditoría; no se usan a diario.

Cosas que están en más de un lugar y hay que cambiar juntas:

- **El título de un tablero:** el `<h1>` de `tablero/index.html` (lo que se lee en la página) y `titulo` en `herramientas/armar_version_independiente.py` (el nombre de la pestaña del navegador); tienen que decir lo mismo. La tarjeta de la portada (`sitio/index.html`), la descripción que se ve al compartir el link (`herramientas/armar_sitio.py`) y la tabla del `README.md` describen el tablero con otras palabras: tocalas solo si el título nuevo las deja desactualizadas (por ejemplo, si cambia el tema o los años).
- **Los años que cubre un tablero:** además de lo anterior, los textos de `sitio/index.html`, `README.md` y este archivo.
- **Las advertencias:** están en cada tablero y resumidas en la portada.

**Las direcciones publicadas no se cambian** (`/argentina/` y `/america/`): la gente ya tiene esos links.

## Reglas del código

- Los tableros se escribieron para el tipo de artifact «Data» de Claude, que provee el objeto `dash` y d3 v7 (`docs/07-publicacion-en-claude.md` explica esa API). La versión publicada trae un `dash` mínimo propio; las pruebas usan otro simulado. Si cambia la API que usa el código, hay que actualizar los dos.
- **Un solo escritor por parte:** los textos fijos van en `index.html`. Los scripts solo escriben dentro de elementos con `data-draw` (guardados vacíos o con «—»). Fuera de un dibujo, un script solo puede cambiar `class`, `style`, `hidden`, `disabled`, `checked`, `value` o `aria-*`.
- Cada número visible sale de un `dash.calc` y está marcado con `data-source` y `data-field`.
- Tiene que leerse bien a 400 px de ancho. Los valores importantes van impresos; los tooltips aparecen al tocar.
- Nada de `innerHTML` con valores de datos: se usa `textContent`.

## Además de las pruebas, según el cambio

- **Si cambiaste un texto del párrafo inicial, un filtro o una opción:** leé el párrafo inicial con dos o tres combinaciones de filtros; tiene que seguir siendo una frase correcta.
- **Si cambiaste un cálculo o los datos** (con el sí de la persona): recalculá por separado, con pandas, al menos los indicadores principales y comparalos con la página. La primera versión de estos tableros se publicó sin esa verificación y tenía dos errores de método. Revisá también las cifras fijas citadas en los textos de `index.html` (listadas al final de `docs/03` y `docs/04`), en `README.md` y en `docs/`.
- **Si cambiaste algo que la documentación describe** (cómo se publica, estructura, una decisión): actualizá `docs/` en el mismo commit.

## Comandos

```bash
bash herramientas/comprobar.sh          # antes de cada subida: regenera, arma el sitio y prueba todo
node pruebas/esperar-publicacion.mjs    # después de cada subida: espera la publicación y la verifica

# Regenerar datos desde las fuentes (cambia cifras: entra en la excepción)
pip install pandas openpyxl
python 1-victimas-argentina/scripts/preparar_datos.py
python 2-comparacion-america/scripts/preparar_datos.py
```

La primera vez, `comprobar.sh` instala solo lo que necesitan las pruebas y tarda unos minutos. Si en esta computadora el comando es `python3` en lugar de `python`, usá ese.

## Qué hacer cuando no hay un pedido concreto

Los pendientes están en `docs/08-pendientes.md`, escritos como tickets. Si la persona pregunta «¿qué se puede mejorar?», proponele dos o tres de ahí en lenguaje común. El dueño del proyecto (Agustín) los sigue además en un tablero privado de Trello (https://trello.com/b/wN4f9HpG/siniestralidad-vial-y-camiones); si no tenés acceso, no hace falta: cuando un pendiente se resuelve o aparece uno nuevo, actualizá `docs/08-pendientes.md`.
