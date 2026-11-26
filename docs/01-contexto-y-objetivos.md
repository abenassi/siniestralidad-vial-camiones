# Contexto y objetivos

## Lo que pidió el dueño del proyecto, en orden

1. **Buscar los datos abiertos de la Agencia Nacional de Seguridad Vial (ANSV)** de Argentina y ver si a partir de ahí se podía construir siniestralidad vial de **conductores profesionales** (camiones, taxis y demás), o al menos por tipo de vehículo. Quería saber qué aperturas tienen los datos para decidir qué cortes y filtros eran posibles.
2. **Un artifact para compartir con otra persona** que mostrara la siniestralidad vial, con todos los filtros que los datos permitieran, cada uno con el tipo de control más usual desde el punto de vista de la usabilidad, y con un link a los datos originales.
3. **Un segundo artifact** que comparara la siniestralidad de camiones de Argentina con otros países de América Latina o de América, idealmente para distintos años.
4. **Una revisión completa de ambos**, pensando en la interpretabilidad y la usabilidad para una persona no técnica que sabe de transporte, y en que fueran robustos.
5. **Que se pudieran entregar a otra persona** para que los siga desarrollando por su cuenta, de forma sencilla, incluso con una cuenta gratuita de Claude. (Ese pedido era de la etapa de los artifacts; hoy se continúa con Claude Code, que necesita un plan pago: ver `10-primeros-pasos.md`.)
6. **Traspasar todo a un agente de Claude Code** en un repositorio público de GitHub, con el archivo de datos adentro y esta documentación. De ahí en más, ese agente toma el control.
7. **Publicar los tableros en GitHub Pages** con despliegue automático, y **dejar el repositorio listo para que lo continúe una persona no técnica** que tiene Claude pero no sabe de programación: pide cambios en lenguaje común y los ve aparecer en las direcciones publicadas. Las reglas de ese modo de trabajo (una sola rama, sin pedir permiso, probar antes de subir, verificar después, volver atrás si lo pide) están en `CLAUDE.md`.

## Para quién son los tableros

Una persona **no técnica que sabe de transporte**: logística, camiones, flotas, rutas, seguridad vial en general. No sabe de estadística ni de programación. Abre el tablero desde un link, muchas veces en el celular, y nadie le explica nada.

Consecuencias prácticas:
- Sin jerga: nada de «mediana», «tasa ajustada», «contraparte», «imputado», «codificación» en la superficie.
- Cada gráfico se tiene que entender solo, con un título que diga qué se ve.
- Las advertencias sobre lo que los datos no permiten concluir van a la vista, no escondidas.
- Tiene que funcionar a 400 px de ancho y con el dedo.

## El interés de fondo

**Camiones y conductores profesionales.** El resto de la siniestralidad es contexto. Por eso el tablero 1 tiene vistas rápidas de camiones y el tablero 2 existe.

La pregunta original, «siniestralidad de conductores profesionales», no se puede responder directamente con datos abiertos: ninguna base registra ocupación ni tipo de licencia. Lo que se construyó es la mejor aproximación por tipo de vehículo. Esta limitación está dicha en ambos tableros y hay que mantenerla dicha.

## Cómo trabaja el dueño del proyecto

Esto describe a Agustín, el dueño. Quien pide cambios en el día a día puede ser otra persona, no técnica: cómo tratarla está en `CLAUDE.md`, «Con quién trabajás».

Cosas que dijo o que se vieron en la conversación y que conviene respetar:

- **Lo decidido termina en tickets concretos**, escritos para que un agente de Claude Code los pueda ejecutar. Los gestiona en Trello.
- **Quiere reflexionar sobre lo que sale bien o mal** para mejorar el flujo de trabajo. Por eso existe `09-lecciones.md`; conviene seguir alimentándolo.
- **Prefiere flujos que no dependan de tener su computadora prendida.** Para tareas que necesitan un navegador, mejor uno sin interfaz en un servidor que uno en su máquina.
- **Pidió explícitamente una revisión con agentes independientes** y que los tableros fueran «bien robustos y fáciles de comprender». La vara es alta en verificación.
- Escribe en español rioplatense y espera respuestas cortas que arranquen por la conclusión.

## Decisiones de alcance que tomó

- El repositorio es **público**.
- El archivo de datos del tablero 1 (5 MB) **se sube al repositorio**, en vez de regenerarse cada vez.
- Los dos tableros quedan como productos separados, cada uno con sus datos y su script.

## Preguntas que hizo y cómo se respondieron

- **¿Se puede compartir el link con alguien sin cuenta de Claude?** Según la ayuda de Claude, la mayoría de los artifacts compartidos con «cualquiera con el link» se abren sin cuenta. El cambio de quién puede verlo se hace desde la web o la app de escritorio, no desde el celular. No se probó con estos tableros.
- **¿Se puede entregar a otra persona para que lo siga con Claude?** No hay un botón documentado para copiar este tipo de tablero. La solución fue este repositorio y la versión de un solo archivo.
- **¿Los datos se discontinuaron?** No parece. Ver `02-fuentes-de-datos.md`.
- **¿Conviene hacerlo en Claude Code?** Para un tablero puntual alcanzaba con el chat. Para mantenerlo (actualización anual, más fuentes, pruebas, versiones) conviene un repositorio, que es lo que se hizo.
