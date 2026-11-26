# Documentación

Todo el contexto de la conversación en la que se construyeron los tableros, pasado a documentos. Está escrito para que un agente o una persona que no estuvo ahí pueda continuar sin perder decisiones.

| Documento | Para qué sirve |
|---|---|
| [01-contexto-y-objetivos.md](01-contexto-y-objetivos.md) | Qué pidió el dueño del proyecto, para quién son los tableros y cómo le gusta trabajar |
| [02-fuentes-de-datos.md](02-fuentes-de-datos.md) | Qué fuentes se exploraron, cuáles se usan, cuáles se descartaron y cómo actualizar |
| [03-decisiones-tablero-1.md](03-decisiones-tablero-1.md) | Método, definiciones y cifras del tablero de Argentina |
| [04-decisiones-tablero-2.md](04-decisiones-tablero-2.md) | Método, fórmula de la estimación, códigos y cifras del tablero comparativo |
| [05-diseno-y-usabilidad.md](05-diseno-y-usabilidad.md) | Principios de diseño y redacción, y por qué cada parte es como es |
| [06-historial.md](06-historial.md) | Qué se hizo, qué encontró cada revisión y qué cifras cambiaron |
| [07-publicacion-en-claude.md](07-publicacion-en-claude.md) | Cómo funcionan los tableros dentro de Claude y cómo se publican |
| [08-pendientes.md](08-pendientes.md) | Tareas abiertas, escritas como tickets |
| [09-lecciones.md](09-lecciones.md) | Qué salió bien y mal en el proceso, para no repetirlo |
| [10-primeros-pasos.md](10-primeros-pasos.md) | Guía para una persona no técnica que arranca de cero: qué instalar y cómo obtener acceso |
| [11-como-se-publica.md](11-como-se-publica.md) | Lo técnico: estructura, pruebas, publicación en GitHub Pages y permisos |

Orden sugerido para un agente que recién llega: `CLAUDE.md` (reglas de trabajo), 01, después 03 o 04 según el tablero que vaya a tocar, y 08 para elegir tarea. El resto es consulta. Para un cambio chico de texto o de aspecto alcanza con `CLAUDE.md`.

## Estado (26/11/2026)

- Los dos tableros están publicados en GitHub Pages y se actualizan solos con cada subida a `main`. Direcciones en `11-como-se-publica.md` y en el README.
- El repositorio está preparado para que lo continúe una persona no técnica a través de Claude Code: reglas en `CLAUDE.md`, guía en `10-primeros-pasos.md`.
- Todas las cifras fueron recalculadas por un verificador independiente antes del traspaso y coincidieron.
- Los artifacts privados de Claude donde nacieron los tableros (`07-publicacion-en-claude.md`) quedaron con la versión del 26/11 y ya no se actualizan.
