# Historial

## Línea de tiempo

**24/11/2026, mediodía. Relevamiento y primera versión del tablero 1.**
Se buscaron los datos abiertos de la ANSV, se comprobó que no hay base descargable y se eligió la SAT‑MV. Se perfilaron las columnas, se armó el CSV por víctima y se publicó el tablero como artifact. Se probó solo con un DOM simulado (jsdom), sin navegador real.

**24/11/2026, tarde. Primera versión del tablero 2.**
Se evaluaron fuentes para comparar países y se eligió la base de mortalidad de la OMS. Se detectó el problema de los certificados sin dato y se inventó una «tasa ajustada». Se contrastó contra la SAT solo para 2022 y se publicó.

**24/11/2026, 17 a 18 h. Revisión completa.**
A pedido del dueño del proyecto, con agentes independientes:

| Revisor | Qué hizo |
|---|---|
| Interpretabilidad, tablero 1 | Leyó el tablero como el lector objetivo; 25 hallazgos |
| Interpretabilidad, tablero 2 | Probó las 12 combinaciones de opciones; 25 hallazgos |
| Auditoría de datos | Recalculó todo desde las fuentes crudas; revisó método, códigos y afirmaciones |
| Pruebas de interacción | Probó cada control en escritorio y celular; 180 combinaciones del tablero 2 |
| Verificación final | Sobre las versiones reescritas: recálculo independiente, lectura de textos y robustez |

Se armó un arnés con Chromium para renderizar los tableros a 1280 px, 400 px táctil y 400 px oscuro (hoy `pruebas/`). Se reescribieron las dos páginas, se corrigieron los datos y se volvió a publicar.

**26/11/2026. Traspaso.** Se armó este repositorio.

**26/11/2026, noche. Publicación en GitHub Pages y preparación para una persona no técnica.**

- Se publicaron los dos tableros y una portada en GitHub Pages, con una acción que regenera, prueba y publica en cada subida a `main`.
- `pruebas/probar.sh` no fallaba nunca, aunque encontrara errores: imprimía un JSON y terminaba bien. Se agregó `veredicto.mjs`, que decide, y `verificar-sitio.mjs`, que abre el sitio tal como se publica.
- Se reescribieron `CLAUDE.md` y el README para el nuevo modo de trabajo (una sola rama, el agente sube sin pedir permiso, prueba antes y verifica después) y se agregaron la guía de primeros pasos y los permisos preaprobados de Claude Code.
- Ninguna cifra cambió.

## Qué encontró la revisión

### Datos y método

| Hallazgo | Estado |
|---|---|
| Todos los números de la primera versión se reproducían, pero había dos problemas de método | — |
| Tablero 1: «la otra parte» era muchas veces el propio vehículo de la víctima | Corregido (ver `03`) |
| Tablero 2: la fórmula contaba dos veces el código V64 y repartía dos veces el V69 | Corregido |
| Tablero 2: se estimaba hasta con 90% de casos sin dato | Corregido: 75% y mínimo de 20 casos |
| Tablero 2: se contaban casos fuera de la vía pública | Corregido: solo tránsito |
| Tablero 2: «coincide casi exactamente con la SAT» solo valía para 2022 | Corregido: «entre 5% y 27% por debajo» |
| Tablero 2: la nota de cobertura decía que Honduras no reporta | Corregido |
| Tablero 1: «un 9% más» que la SAT (ANSV) | Corregido: 10% |
| Tablero 1: edad «desde» mayor que «hasta» daba cero sin aviso | Corregido |
| Tablero 2: V87.3–.5 deberían contar como choque con pesado u ómnibus | Pendiente |
| Tablero 2: V89.9 no es explícitamente de tránsito | Queda incluido y avisado en las notas |
| Tablero 2: promedio de 3 años para países chicos | Pendiente |
| Tablero 2: pasajeros de ómnibus no incluidos, a diferencia de la SAT | Avisado en las notas |
| La cifra de la ANSV (4.369) y las de NHTSA no se verificaron contra el original | Pendiente |

### Interpretabilidad

Resueltos: vocabulario; orden de la página; párrafo inicial que no decía si el resultado era bueno o malo; indicadores que daban 100% con las vistas de camión; filtros de vehículo que no se distinguían; falta de comparación con el total; combinaciones sin sentido en el tablero 2; conclusión que se invertía según la unidad; países con valor 0 que parecían «los más seguros»; colores contradictorios entre gráficos; 18 líneas sin nombre en la evolución; tabla técnica de validación en el cuerpo principal.

No implementados (ver `08-pendientes.md`): tasa por habitante por provincia; «% del total de ese año» en el gráfico anual; reemplazar el mapa de día y hora por barras cuando hay pocos casos; opciones de edad como «desde 15 años»; cifras dinámicas de excluidos en la pirámide; una ✕ por cada filtro activo.

### Interacción

Resueltos: tooltips que no aparecían con el dedo; filtros que ocupaban dos pantallas; desplegable que tapaba el control siguiente; vista rápida activa sin marcar; estado vacío con frases sin sentido; clic en una barra que colapsaba el gráfico a una fila; contraste de números en casilleros; etiquetas cortadas; controles de menos de 32 px; el aviso de la plataforma por desplegables guardados con texto.

No implementado: activar con teclado las barras que filtran.

## Cifras que cambiaron entre la primera versión y la revisada

| Cifra | Antes | Ahora | Por qué |
|---|---|---|---|
| Argentina, muertes con camiones u ómnibus por millón (2022) | 15,8 | 14,6 | Fórmula corregida y solo tránsito |
| Puesto de Argentina (2022) | 11 de 15 | 7 de 10 | Umbrales nuevos: salen 5 países |
| País típico de la región (2022) | 24,7 | 23,2 | Idem |
| Brasil / Colombia (2022) | 39,4 / 40,8 | 37,0 / 40,0 | Fórmula |
| EE. UU. estimado (2022) | 13,8 | 13,3 | Fórmula |
| Chile, México, Ecuador, Rep. Dominicana, Puerto Rico (2022) | 24,7 · 17,3 · 47,5 · 25,0 · 0 | sin estimar | Más de 75% sin dato |
| Muertes viales de Argentina según la OMS (2022) | 3.458 | 3.339 | Solo tránsito |
| Tablero 1, víctimas sin otro vehículo («Ninguno») | 4.120 | 8.957 | Regla de un solo vehículo |
| Tablero 1, contra un automóvil | 7.912 | 6.988 | Idem |

Las cifras principales del tablero 1 (32.210 víctimas, 19,2%, 590, 4.706) no cambiaron.

## Qué verificó la verificación final

- Tablero 1: 9 escenarios (sin filtros, las 4 vistas rápidas y 4 combinaciones), todos los cálculos, 0 diferencias contra pandas. La columna `vehiculo_contraparte` reconstruida desde la base cruda: 0 diferencias en 32.210 filas.
- Tablero 2: 216 combinaciones (3 medidas × 3 unidades × estimar sí/no × 3 calidades × 4 años), 0 diferencias. El script regeneró el CSV idéntico byte a byte.
- Robustez: 10 estados por tablero en 3 tamaños, sin errores de JS ni textos con `NaN`, `undefined`, `null` o `Infinity`, sin desplazamiento horizontal.

Los scripts de cada revisión están en `revision/`.
