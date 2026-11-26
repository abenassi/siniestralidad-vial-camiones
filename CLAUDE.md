# Contexto para el agente

Este repositorio tiene dos tableros de datos sobre siniestralidad vial y camiones. Se construyeron en una conversación de Claude (claude.ai) entre el 24 y el 26 de noviembre de 2026 y se traspasaron acá para seguir desarrollándolos. **Antes de cambiar algo, leé `docs/00-indice.md`**: ahí está todo el contexto, las decisiones y los pendientes.

## Qué hay

- `1-victimas-argentina/`: muertes en siniestros viales en Argentina, 2017–2024, con filtros. Fuente: registro policial SAT‑MV (Ministerio de Seguridad).
- `2-comparacion-america/`: muertes en siniestros con camiones u ómnibus, Argentina frente a 19 países de América, 2008–2023. Fuente: certificados de defunción reunidos por la OMS.
- `herramientas/`: genera la versión de cada tablero en un solo HTML (`ver-en-el-navegador.html`).
- `pruebas/`: pruebas en navegador (Playwright). `revision/`: scripts de la auditoría que se hizo antes del traspaso.
- `docs/`: contexto, fuentes, decisiones de método, diseño, historial y pendientes.

Cada tablero tiene `tablero/` (código), `datos/` (CSV que lee) y `scripts/preparar_datos.py` (baja la fuente y regenera el CSV).

## Para quién son

Personas **no técnicas que saben de transporte** (logística, camiones, flotas). Los abren desde un link, muchas veces en el celular, sin que nadie les explique nada. Todo texto visible va en español rioplatense, con voseo, sin jerga estadística. El interés de fondo del dueño del proyecto es la siniestralidad vinculada a camiones y a conductores profesionales.

## Comandos

```bash
# Regenerar las versiones de un solo archivo después de tocar tablero/ o datos/
python herramientas/armar_version_independiente.py

# Pruebas en navegador (la primera vez: npm install && npm run instalar-navegador)
cd pruebas && npm run probar

# Regenerar datos desde las fuentes
pip install pandas openpyxl
python 1-victimas-argentina/scripts/preparar_datos.py
python 2-comparacion-america/scripts/preparar_datos.py
```

## Reglas del código

- Los tableros se escribieron para el tipo de artifact «Data» de Claude, que provee el objeto `dash` y d3 v7. `docs/07-publicacion-en-claude.md` explica esa API y cómo se publica. `ver-en-el-navegador.html` trae una versión mínima de `dash` para correr sin Claude.
- **Un solo escritor por parte:** los textos fijos van en `index.html`. Los scripts solo escriben dentro de elementos con `data-draw` (guardados vacíos o con «—»). Fuera de un dibujo, un script solo puede cambiar `class`, `style`, `hidden`, `disabled`, `checked`, `value` o `aria-*`.
- Cada número visible sale de un `dash.calc` y está marcado con `data-source` y `data-field`.
- Tiene que leerse bien a 400 px de ancho. Los valores importantes van impresos; los tooltips aparecen al tocar.
- Nada de `innerHTML` con valores de datos: se usa `textContent`.

## Lo que no hay que cambiar sin avisar

Estas decisiones salieron de una auditoría y están explicadas en `docs/`. Si un cambio las toca, explicá el efecto y dá el valor anterior y el nuevo de las cifras afectadas.

1. **«Contra qué vehículo fue el siniestro»** (tablero 1) es el vehículo de la otra persona imputada. En vuelcos, despistes y choques contra objetos se descarta el vehículo propio de la víctima y queda «Ninguno». Ver `docs/03-decisiones-tablero-1.md`.
2. **«Vehículos de trabajo»** son camión, colectivo, micro, tractor o maquinaria, y ambulancia, grúa o bomberos. No incluye camionetas.
3. **La estimación del tablero 2** (bloque `base` de `calculos.js`), sus códigos CIE‑10 y sus umbrales: no se estima si falta el dato en más del 75% de las muertes viales o hay menos de 20 casos anotados. Ver `docs/04-decisiones-tablero-2.md`.
4. **Las advertencias sobre los límites de los datos** (recuadro «Para leer bien…» y sección «Cómo leer estos datos»). No hay dato de chofer profesional; son cantidades, no riesgo.
5. **Los gráficos de barras que filtran al tocarlos ignoran su propio filtro** a propósito.

## Antes de dar algo por terminado

1. Corré `pruebas/probar.sh`: sin errores de JS, sin `NaN`/`undefined`/`null` en textos, sin desbordes.
2. Si cambiaste un cálculo o los datos, recalculá por separado (pandas) al menos los indicadores principales y comparalos con la página. La primera versión de estos tableros se publicó sin esa verificación y tenía dos errores de método.
3. Regenerá `ver-en-el-navegador.html` y revisá a mano las cifras fijas citadas en los textos de `index.html` (listadas en `docs/03` y `docs/04`).
4. Leé el párrafo inicial de cada tablero con dos o tres combinaciones de filtros: tiene que seguir siendo una frase correcta.

## Tareas

Los tickets se gestionan en Trello: https://trello.com/b/wN4f9HpG/siniestralidad-vial-y-camiones (columnas Inbox, Developing Requirement, To Do, In Progress, Review / Needs Human Input, Done). Tomá trabajo de «To Do»; lo que necesite una decisión o una revisión humana va a «Review / Needs Human Input» con un comentario que diga qué se necesita. `docs/08-pendientes.md` tiene los mismos tickets con su código (A1, B3…). Lo que se decida en una conversación tiene que terminar en un ticket concreto.
