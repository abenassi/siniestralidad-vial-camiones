# Scripts de la revisión

Registro histórico de la revisión del 24/11/2026 (ver `docs/06-historial.md`). No forman parte de las pruebas habituales, que están en `pruebas/`.

- `auditoria-datos/`: recálculo desde las fuentes crudas y análisis del método.
- `pruebas-interaccion/`: pruebas de cada control en escritorio y celular.
- `verificacion-final/`: recálculo independiente sobre las versiones reescritas.

**No corren tal cual.** Tienen rutas del entorno donde se escribieron (`/home/claude/...`) y dependen de archivos crudos que no están en el repositorio (la base SAT completa y los archivos de la OMS). Sirven para ver qué se verificó y cómo, y como punto de partida si se quiere repetir la auditoría: hay que ajustar las rutas y bajar las fuentes con los scripts `preparar_datos.py`.
