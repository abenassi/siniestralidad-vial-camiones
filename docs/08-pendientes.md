# Pendientes

Escritos como tickets: cada uno tiene qué hacer, por qué, y cómo saber que está terminado. El orden dentro de cada grupo es la prioridad sugerida. Son los que quedaron abiertos; ninguno es urgente. Los que cambian cifras (casi todo el grupo B) necesitan el sí de quien los pide, como dice `CLAUDE.md`.

**El dueño del proyecto los sigue además en Trello:** https://trello.com/b/wN4f9HpG/siniestralidad-vial-y-camiones (privado). Cada ticket tiene su tarjeta con el mismo código. Quien no tenga acceso a Trello trabaja con este documento: al resolver un pendiente o encontrar uno nuevo, se actualiza acá.

## Resueltos

- **A2. Dónde viven los tableros** (26/11/2026): GitHub Pages. Direcciones en `11-como-se-publica.md`.
- **A4. Licencia** (27/11/2026): MIT para el código y los textos propios (`LICENSE`); los datos se rigen por los términos de cada fuente.
- **A9. Herramienta para continuar el proyecto** (28/11/2026): solo Claude Code, con plan pago de Claude. Se evaluó Jules de Google (gratis, 15 tareas por día, pero entrega cada cambio como rama o pull request y lee `AGENTS.md`) y se descartó; Codex Free no incluye su parte en la nube, Gemini CLI ya no tiene uso gratuito individual y el agente en la nube de Copilot es pago.
- **A5. Integración continua** (26/11/2026): la acción `Probar y publicar` corre las pruebas en cada subida a `main` y solo publica si pasan. De paso se corrigió que `pruebas/probar.sh` terminaba bien aunque encontrara errores.

## A. Cierre del traspaso

### A1. Decidir qué se hace con los artifacts de Claude
**Por qué.** Los tableros nacieron como artifacts privados de Claude (direcciones en `07`). Desde que se publican en GitHub Pages ya no se actualizan, y si alguien tiene ese link ve una versión vieja.
**Qué.** Lo decide el dueño del proyecto: borrarlos o dejarlos sin compartir.
**Listo cuando.** No queda ninguna versión vieja circulando.

### A3. Probar la descarga automática de los scripts de datos
**Por qué.** `preparar_datos.py` se verificó con los archivos ya descargados; la descarga dentro del script nunca se corrió. Las direcciones de la OMS llevan un parámetro de versión que cambia.
**Qué.** Correr ambos scripts en limpio. Arreglar lo que falle.
**Listo cuando.** Los dos regeneran CSV idénticos a los del repositorio (o las diferencias se explican por datos nuevos).

### A6. Probar la guía de primeros pasos con la persona real
**Por qué.** `10-primeros-pasos.md` se escribió sin poder probarla en una computadora con Windows o Mac de alguien no técnico.
**Qué.** Acompañar la primera instalación y corregir la guía con lo que falle.
**Listo cuando.** La persona hizo un cambio sola y lo vio publicado.

### A7. Probar si desde Claude Code en la web se puede subir directo a `main`
**Por qué.** En claude.ai/code no hay que instalar nada en la computadora, pero la documentación solo describe que sube a una rama aparte para abrir un pull request. Si pudiera subir directo a `main`, la guía de primeros pasos se reduciría a conectar GitHub.
**Listo cuando.** Está probado y, si funciona, `10-primeros-pasos.md` lo ofrece como camino principal.

### A8. Probar los escenarios sobre el sitio tal como se publica
**Por qué.** Los escenarios (clics, filtros, 270 combinaciones) corren con un `dash` simulado distinto del que trae la versión publicada, y los valores iniciales están duplicados en `pruebas/probar.sh` y `herramientas/armar_version_independiente.py`. Hoy coinciden, pero una diferencia futura no se notaría.
**Qué.** Un único archivo con el `dash` mínimo y los valores iniciales, usado por las pruebas y por la versión publicada; o correr los mismos escenarios contra `_sitio/`. Que el lector de CSV avise si descarta filas.
**Listo cuando.** Romper algo solo en la versión publicada hace fallar `comprobar.sh`.

## B. Datos

### B1. Incorporar 2025 al tablero 1
**Por qué.** La base de 2025 se espera hacia diciembre de 2026.
**Qué.** Seguir los pasos de «Cómo actualizar» en `02`. Antes, sacar los años de las listas fijas de `index.html` para que salgan de los datos.
**Listo cuando.** El tablero muestra 2017–2025, las cifras fijas de los textos están revisadas y las pruebas pasan.

### B2. Verificar las cifras externas citadas
**Por qué.** La de la ANSV (4.369 muertes en 2023) y las de NHTSA (5.821 y 5.936) se tomaron de búsquedas web y no se contrastaron con el documento original.
**Listo cuando.** Cada una tiene en `02` el documento y la página de donde sale, o está corregida.

### B3. Tasas por habitante y por parque en el tablero 1
**Por qué.** El ranking de provincias por cantidad ordena por tamaño, no por riesgo. Fue el pedido más repetido de la revisión.
**Qué.** Sumar población por provincia y año (INDEC) y, si se consigue, parque automotor por tipo. Agregar la opción «por cada 100.000 habitantes».
**Listo cuando.** El gráfico de provincias permite cambiar entre cantidad y tasa, y la nota explica la fuente.

### B4. Contar V87.3–V87.5 como choque con camión u ómnibus
**Por qué.** Hoy van a «sin dato» aunque el código dice contra qué fue el choque. En 2022: 127 casos en Brasil, 73 en EE. UU.
**Qué.** Cambiar el script y la fórmula; documentar el efecto país por país.
**Listo cuando.** `04` tiene la tabla de antes y después, y el contraste con la SAT y NHTSA no empeora.

### B5. Promedios de tres años para países chicos
**Por qué.** Uruguay, Panamá, Nicaragua y Costa Rica saltan mucho de un año a otro por tener pocos casos.
**Listo cuando.** Hay una opción o un tratamiento por defecto, explicado en una frase para el lector.

### B6. Fuentes nacionales para más contrastes
**Qué.** Buscar cifras oficiales de muertes en siniestros con camiones en Brasil, Colombia, Chile y México, y sumarlas a `referencias_nacionales.csv`.
**Por qué.** Hoy la estimación solo se contrasta con dos países.

### B7. Convertir los anuarios de la ANSV a datos
**Por qué.** La ANSV tiene la cifra más completa pero solo en PDF. Permitiría mostrar la diferencia con la SAT año por año y por provincia.

### B8. Mejores denominadores para la comparación
**Qué.** Explorar camiones registrados o carga transportada por país. Es difícil: casi nadie lo publica de forma comparable. Empezar por Argentina, EE. UU., Brasil y México.

## C. Tableros

### C1. Activar con teclado las barras que filtran
Única falta de accesibilidad conocida. El filtro equivalente ya existe en los desplegables.

### C6. En el celular se pisan números en la matriz «iba en / contra» (tablero 1)
A 400 px de ancho las pruebas detectan 3 pares de textos superpuestos en ese gráfico (`g_matriz`). Hoy es un problema conocido que no frena la publicación (lista `CONOCIDOS` de `pruebas/veredicto.mjs`). Listo cuando `comprobar.sh` pasa sin esa excepción.

### C2. Mapa por provincia o departamento
La base tiene latitud y longitud. Un mapa de rutas con más muertes en siniestros con camión es probablemente lo más útil para alguien de transporte.

### C3. Mejoras chicas que quedaron de la revisión
- «% del total de ese año» en el gráfico anual cuando hay filtros.
- Reemplazar el mapa de día y hora por barras cuando hay pocos casos.
- Opciones de edad como «desde 15 años».
- Cifras de excluidos en la pirámide de edad calculadas con el filtro actual.
- Una ✕ por cada filtro activo en «Estás viendo».

### C4. Pasajeros de ómnibus en el tablero 2
Evaluar una medida que incluya V70–V79, para acercarse a lo que cuenta la SAT.

### C5. Países chicos del Caribe
Jamaica, Trinidad y Tobago, Guyana y Belice tienen datos. Decidir si entran, con el promedio de B5.
