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
- Sí podés hacerle una pregunta corta **sobre el contenido** cuando el pedido no alcanza para actuar («¿qué título querés que diga?»). Si podés decidir con criterio, decidí y contale qué hiciste.
- Si pide algo que los datos no permiten (por ejemplo, saber cuántos eran choferes profesionales), decíselo de entrada en una frase y ofrecé lo más cercano que sí se puede.

## Cómo se hace cada cambio, de punta a punta

Hay **una sola rama, `main`, y es la de producción**. No se crean ramas, ni pull requests, ni merge requests. Cada cambio pedido se guarda y se sube a `main` directamente. Los pasos, siempre en este orden y sin saltear ninguno:

1. **Ponete al día:** `git pull`.
2. **Fijate si el pedido toca la sección «Lo que no hay que cambiar sin avisar»** (más abajo). Si la toca, frená y seguí lo que dice ahí. Si no, seguí sin preguntar.
3. **Hacé el cambio** en los archivos fuente (ver «Dónde está cada cosa»).
4. **Comprobá antes de subir:** `bash herramientas/comprobar.sh`. Regenera los HTML, arma el sitio y corre todas las pruebas. Tiene que terminar con `TODO OK: se puede subir.` Si falla, arreglá o deshacé el cambio y volvé a correrlo. **Nunca subas algo que no pasó este paso.** Mirá además la captura de lo que cambiaste en `pruebas/capturas/` (las `sitio-*-celular.png` y `sitio-*-escritorio.png`): que diga lo que se pidió y se lea bien en el celular.
5. **Guardá y subí:** `git add -A`, `git commit -m "…"` (mensaje en español, que diga qué cambió) y `git push origin main`. Los `ver-en-el-navegador.html` regenerados van en el mismo commit.
6. **Esperá la publicación y verificala:** `node pruebas/esperar-publicacion.mjs`. Espera hasta 12 minutos (suele tardar uno o dos), abre las direcciones publicadas y las revisa. Tiene que terminar con `PUBLICADO Y VERIFICADO`. Si dice otra cosa, ver «Si algo sale mal».
7. **Avisale a la persona en una o dos frases sin términos técnicos:** qué cambió y la dirección donde verlo. Ejemplo: «Listo, el primer tablero ahora se llama "Muertes en rutas y calles de Argentina". Podés verlo acá: https://abenassi.github.io/siniestralidad-vial-camiones/argentina/ (si ves el título viejo, recargá la página)».

Un pedido no está terminado hasta el paso 7. No digas «listo» antes de ver `PUBLICADO Y VERIFICADO`.

### Si la persona dice que quedó mal o quiere volver atrás

Lo revertís vos y volvés a publicar, sin pedirle nada: `git revert --no-edit <commit>` (o varios, del más nuevo al más viejo), después los pasos 4, 5, 6 y 7. Nunca uses `git reset --hard` sobre commits ya subidos ni `git push --force`: se vuelve atrás con un commit nuevo. Si no queda claro a qué versión quiere volver, preguntale en sus palabras («¿volvemos a como estaba antes del cambio del título, o antes de todo lo de hoy?»).

### Si algo sale mal

Resolvelo vos; a la persona contale solo lo que le sirve («tardó un poco más, ya está» o «no pude publicarlo todavía, sigue en línea la versión anterior; lo estoy arreglando»).

- **Falla `comprobar.sh`:** leé qué falló, arreglalo o deshacé tu cambio (`git restore .`). No se sube.
- **`git push` rechazado porque hay cambios nuevos en `main`:** `git pull --rebase`, corré de nuevo `comprobar.sh` y subí. Si aparece un conflicto, resolvelo vos.
- **`esperar-publicacion.mjs` dice que la publicación falló o que el sitio tiene problemas:** la versión anterior sigue en línea. Mirá el detalle en la dirección que imprime, arreglá y volvé a subir; si no encontrás la causa enseguida, revertí tu commit y publicá la reversión.
- **Faltan herramientas en la computadora** (git, Node.js, Python) o `git push` pide credenciales: seguí `docs/10-primeros-pasos.md`, que dice qué instalar y cómo se da el acceso. Instalá vos lo que puedas. Si un paso necesita sí o sí a la persona (un instalador, iniciar sesión en GitHub en el navegador), guiala de a un paso por vez, en lenguaje común.
- **`git commit` pide nombre y correo:** preguntale el nombre y configuralos vos en este repositorio (`git config user.name` / `user.email`).

## Lo que no hay que cambiar sin avisar

**Es la única excepción a «sin preguntar».** Si un pedido cambia **cómo se calculan las cifras** o **saca o debilita una advertencia sobre los límites de los datos**, antes de tocar nada explicale a la persona, en lenguaje común, **qué cifra cambiaría y de cuánto a cuánto** (o qué advertencia dejaría de verse y por qué está), y esperá un sí. Es una pregunta en la conversación, no un proceso técnico. Para dar el «de cuánto a cuánto» podés hacer el cambio en tu copia, mirar el resultado y recién ahí preguntar; no lo subas hasta tener el sí. Si la respuesta es no, deshacelo.

Lo que entra en esta excepción (cada decisión salió de una auditoría y está explicada en `docs/`):

1. **«Contra qué vehículo fue el siniestro»** (tablero 1) es el vehículo de la otra persona imputada. En vuelcos, despistes y choques contra objetos se descarta el vehículo propio de la víctima y queda «Ninguno». Ver `docs/03-decisiones-tablero-1.md`.
2. **«Vehículos de trabajo»** son camión, colectivo, micro, tractor o maquinaria, y ambulancia, grúa o bomberos. No incluye camionetas.
3. **La estimación del tablero 2** (bloque `base` de `calculos.js`), sus códigos CIE‑10 y sus umbrales: no se estima si falta el dato en más del 75% de las muertes viales o hay menos de 20 casos anotados. Ver `docs/04-decisiones-tablero-2.md`.
4. **Las advertencias sobre los límites de los datos:** el recuadro «Para leer bien…» de cada tablero y de la portada, y la sección «Cómo leer estos datos». No hay dato de chofer profesional; son cantidades, no riesgo; la comparación entre países es una estimación.
5. **Los gráficos de barras que filtran al tocarlos ignoran su propio filtro** a propósito.
6. En general, cualquier cambio en `calculos.js`, en `scripts/preparar_datos.py` o en los CSV de `datos/` que mueva una cifra visible.

No entran en la excepción, y se hacen sin preguntar: títulos, textos explicativos, orden y aspecto de los gráficos, colores, la portada, agregar aclaraciones, arreglar algo que se ve mal. Reescribir una advertencia para que se entienda mejor tampoco entra, siempre que siga diciendo lo mismo.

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

- **El título de un tablero:** el `<h1>` de `tablero/index.html` (lo que se lee en la página), `titulo` en `herramientas/armar_version_independiente.py` (el nombre de la pestaña del navegador) y, si corresponde, el título de su tarjeta en `sitio/index.html` y la tabla del `README.md`.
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

Corré los comandos desde la raíz del repositorio y de a uno (sin encadenarlos con `&&` ni `cd`), así no aparecen pedidos de autorización: los habituales están preaprobados en `.claude/settings.json`. La primera vez, `comprobar.sh` instala solo lo que necesitan las pruebas y tarda unos minutos.

## Qué hacer cuando no hay un pedido concreto

Los pendientes están en `docs/08-pendientes.md`, escritos como tickets. Si la persona pregunta «¿qué se puede mejorar?», proponele dos o tres de ahí en lenguaje común. El dueño del proyecto (Agustín) los sigue además en un tablero privado de Trello (https://trello.com/b/wN4f9HpG/siniestralidad-vial-y-camiones); si no tenés acceso, no hace falta: cuando un pendiente se resuelve o aparece uno nuevo, actualizá `docs/08-pendientes.md`.
