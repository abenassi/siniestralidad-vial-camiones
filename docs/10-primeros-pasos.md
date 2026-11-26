# Primeros pasos

Para quien va a continuar este proyecto pidiéndole cambios a Claude y **nunca usó Claude Code ni GitHub**. Se hace una sola vez y lleva entre media hora y una hora. Después, cada cambio es abrir Claude y escribir lo que querés.

La primera parte es para vos. Desde el título «Para Claude: cómo preparar la computadora» hasta el final, no hace falta que leas: es para Claude.

## Lo que necesitás tener

1. **Una computadora** con Windows o Mac (desde el celular no se puede).
2. **Una cuenta paga de Claude** (si ya pagás un plan, sirve). Con el plan gratuito no se puede. Los pedidos que hagas cuentan dentro del uso de tu plan, igual que cuando chateás; no se paga nada aparte.
3. **Una cuenta de GitHub.** Es gratis: se crea en https://github.com/signup con tu correo. GitHub es el lugar de internet donde está guardado el proyecto. Sus pantallas están en inglés; los botones que vas a tocar son los que nombra esta guía.
4. **Que Agustín te dé acceso al proyecto.** Pasale tu nombre de usuario de GitHub (el que elegiste al crear la cuenta; lo ves tocando tu foto, arriba a la derecha). Te va a llegar un correo de GitHub con una invitación: abrilo y tocá «Accept invitation». Sin esto vas a poder ver todo pero tus cambios no se van a publicar.

## Preparar la computadora (una sola vez)

1. **Instalá la aplicación de Claude** desde https://claude.com/download y entrá con tu cuenta.
2. **Creá una carpeta vacía** donde quieras, por ejemplo «Tableros» dentro de Documentos.
3. En la aplicación, andá a la pestaña **Code** (no es el chat de siempre: los pedidos de este proyecto solo funcionan ahí). Debajo del cuadro para escribir, elegí trabajar en tu computadora (**Local**) y con **Open folder…** seleccioná la carpeta que creaste. Si te pregunta si confiás en la carpeta, decí que sí.
4. **Copiá y pegá este mensaje**, tal cual (al pasar por el recuadro gris aparece un botón para copiarlo):

```
Quiero trabajar en el proyecto https://github.com/abenassi/siniestralidad-vial-camiones. No sé de programación. Prepará esta computadora siguiendo la sección «Para Claude» de docs/10-primeros-pasos.md de ese proyecto: instalá lo que haga falta, traé el proyecto a esta carpeta y avisame cuando esté todo listo. Si necesitás que yo haga algo, explicámelo de a un paso por vez.
```

5. Claude va a instalar unos programas que necesita. Durante esta preparación te va a pedir permiso varias veces, y puede que la computadora te pida tu contraseña (la misma con la que la prendés): es normal, aceptá. Si algo te parece raro, preguntale a Claude «¿para qué es esto?» antes de aceptar. En un momento te va a mostrar un código y a abrir una página de GitHub para que inicies sesión y lo escribas: así la computadora queda autorizada a publicar tus cambios.
6. Cuando Claude te diga que está todo listo, **cerrá esa conversación**. Desde ahora, para trabajar, en la pestaña Code abrí la carpeta **siniestralidad-vial-camiones**, que Claude creó adentro de la tuya (por ejemplo: Documentos › Tableros › siniestralidad-vial-camiones). Si te pregunta si confiás en la carpeta, decí que sí.

## Probar que funciona

Con la carpeta del proyecto abierta, escribile a Claude:

```
¿Está todo listo para que te pida cambios? Comprobalo sin cambiar nada.
```

Si responde que sí, ya podés pedir tu primer cambio. En el [README](../README.md) hay ejemplos.

## De ahí en más

- Abrís la aplicación de Claude, pestaña Code, carpeta del proyecto, y escribís lo que querés.
- Claude lo hace, lo comprueba, lo publica y te pasa la dirección para verlo. Suele tardar unos minutos. No cierres la computadora hasta que te diga que está publicado; si se cortó, volvé a abrir y preguntale «¿quedó publicado lo último?».
- Lo que se publica lo ve enseguida cualquiera que tenga el link, y tu nombre de usuario de GitHub queda anotado como autora o autor del cambio.
- Si no te gusta, le decís «volvé a como estaba».
- Si Claude te pide algo que no entendés, decíselo: «no entiendo, explicámelo más simple» o «hacelo vos».
- Si aparece un cartel que pide permiso y no entendés qué es, no toques nada y escribile «¿qué es este cartel?».
- Para trabajar desde otra computadora hay que repetir esta guía en esa computadora.
- Si algo se traba y no se destraba, escribile a Agustín.

Las direcciones donde se ven los cambios:

- https://abenassi.github.io/siniestralidad-vial-camiones/
- https://abenassi.github.io/siniestralidad-vial-camiones/argentina/
- https://abenassi.github.io/siniestralidad-vial-camiones/america/

---

## Para Claude: cómo preparar la computadora

Esta sección la sigue el agente cuando la persona pega el mensaje de arriba. La persona no es técnica: hacé todo vos, hablale en español rioplatense sin jerga y, si un paso la necesita (un instalador, una contraseña, iniciar sesión en el navegador), guiala de a un paso por vez.

Objetivo: que en esta computadora `bash herramientas/comprobar.sh` termine en `TODO OK` y que `git push origin main` funcione sin pedir nada.

1. **Fijate qué hay instalado:** `git --version`, `node --version` (hace falta 20 o más), `python --version` o `python3 --version`, `gh --version`.
2. **Instalá lo que falte.**
   - Además, para cuando haya que recalcular cifras: `pip install pandas openpyxl` (o `python3 -m pip install pandas openpyxl`).
   - Windows: `winget install --id Git.Git -e`, `winget install --id OpenJS.NodeJS.LTS -e`, `winget install --id Python.Python.3.13 -e`, `winget install --id GitHub.cli -e`. Después de instalar puede hacer falta abrir una conversación nueva para que los comandos aparezcan.
   - Mac: `xcode-select --install` trae Git y Python 3 (abre una ventana que la persona tiene que aceptar; tarda varios minutos). Node.js: el instalador de https://nodejs.org/. GitHub CLI: el instalador `.pkg` de https://github.com/cli/cli/releases/latest. Si la computadora ya tiene Homebrew, `brew install node gh` es más directo.
3. **Autorizá la computadora en GitHub:** `gh auth login --hostname github.com --git-protocol https --web`. Muestra un código y abre el navegador: decile a la persona que inicie sesión con su cuenta de GitHub y escriba ese código. Después `gh auth setup-git`.
4. **Traé el proyecto:** `git clone https://github.com/abenassi/siniestralidad-vial-camiones.git` dentro de la carpeta actual.
5. **Configurá la firma de los cambios** dentro del proyecto. El repositorio es público, así que **no uses su correo personal**: `gh api user` devuelve `id` y `login`; usá `git config user.name "<login>"` y `git config user.email "<id>+<login>@users.noreply.github.com"`. Después `git config pull.rebase true`.
6. **Comprobá el acceso:** `gh api repos/abenassi/siniestralidad-vial-camiones --jq .permissions.push` tiene que dar `true`. Si da `false`, la persona todavía no aceptó la invitación o Agustín no la envió: explicáselo en esas palabras y frená ahí.
7. **Comprobá que las pruebas corren:** `bash herramientas/comprobar.sh` dentro del proyecto. La primera vez descarga un navegador de pruebas (unos 300 MB). Tiene que terminar en `TODO OK: se puede subir.`
8. **Avisale** que está todo listo y que, de ahora en más, abra la carpeta `siniestralidad-vial-camiones` (ahí se cargan solas las reglas de `CLAUDE.md` y los permisos preaprobados). No hagas ningún cambio de prueba en el sitio.

Cuando la persona pregunta si está todo listo (sección «Probar que funciona»): corré los pasos 6 y 7 y `git status`, y respondé en una frase.

Esta guía se escribió sin poder probarla en una computadora de una persona real. Si algún paso no funciona como dice, resolvelo y corregí este documento en el mismo cambio.
