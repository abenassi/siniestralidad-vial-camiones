# Pendientes

Escritos como tickets: cada uno tiene qué hacer, por qué, y cómo saber que está terminado. El orden dentro de cada grupo es la prioridad sugerida. Ninguno fue pedido explícitamente por el dueño del proyecto todavía: son los que quedaron abiertos en la conversación. Conviene que él los priorice antes de empezar.

**El tablero de trabajo es Trello:** https://trello.com/b/wN4f9HpG/siniestralidad-vial-y-camiones (privado). Cada ticket de este documento tiene su tarjeta con el mismo código. Al 26/11/2026: A3 y A5 están en «To Do»; A1, A2 y A4 esperan a una persona en «Review / Needs Human Input»; los grupos B y C están en «Inbox» sin priorizar. Si este documento y Trello difieren, vale Trello.

## A. Cierre del traspaso

### A1. Abrir los dos artifacts publicados y confirmar el chequeo de la plataforma
**Por qué.** El chequeo propio de Claude solo corre con el tablero abierto, y nadie lo abrió después de la última publicación.
**Qué.** Lo hace una persona: abrir las dos direcciones de `07-publicacion-en-claude.md` y mirar que no aparezca ningún aviso de error.
**Listo cuando.** Los dos se ven completos en escritorio y celular.

### A2. Decidir dónde viven los tableros de ahora en más
**Por qué.** No se sabe si un agente de Claude Code puede republicar los artifacts. Si no puede, cada cambio hecho acá deja desactualizada la versión publicada.
**Qué.** Elegir entre las opciones de `07`: GitHub Pages con `ver-en-el-navegador.html`, republicar a mano desde claude.ai, o investigar la automatización.
**Listo cuando.** La decisión está escrita en `07` y, si es GitHub Pages, hay un link público funcionando y un paso que regenera los HTML al cambiar el código.

### A3. Probar la descarga automática de los scripts de datos
**Por qué.** `preparar_datos.py` se verificó con los archivos ya descargados; la descarga dentro del script nunca se corrió. Las direcciones de la OMS llevan un parámetro de versión que cambia.
**Qué.** Correr ambos scripts en limpio. Arreglar lo que falle.
**Listo cuando.** Los dos regeneran CSV idénticos a los del repositorio (o las diferencias se explican por datos nuevos).

### A4. Elegir una licencia
**Qué.** Agregar `LICENSE` para el código y aclarar en el README que los datos son de sus fuentes.

### A5. Integración continua
**Qué.** Una acción de GitHub que corra `pruebas/probar.sh` y verifique que `ver-en-el-navegador.html` está regenerado.
**Listo cuando.** Un cambio que rompe un tablero hace fallar la verificación.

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
