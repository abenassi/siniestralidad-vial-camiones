// Después de un push a main: espera (hasta 12 minutos) a que GitHub termine de publicar ese commit
// y después abre el sitio publicado y comprueba que se ve bien.
// Uso:  node pruebas/esperar-publicacion.mjs
//       node pruebas/esperar-publicacion.mjs --texto "Título nuevo"    además exige que ese texto se lea en el sitio publicado
// Sale con error si la publicación falló, si no llegó a tiempo o si el sitio publicado tiene problemas.
import {execSync} from 'node:child_process';
import {REPO, SITIO, leerArgumentos, verificar} from './verificar-sitio.mjs';

const git = (c) => execSync('git ' + c, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim();
const esAncestro = (a, b) => { try { git(`merge-base --is-ancestor ${a} ${b}`); return true; } catch { return false; } };
const {textos} = leerArgumentos(process.argv.slice(2));
const sha = git('rev-parse HEAD');
try { git('fetch -q origin main'); } catch {}
if (!esAncestro(sha, 'origin/main')) { console.log('PUBLICACIÓN: el último commit todavía no está subido a main (falta git push).'); process.exit(1); }

// Con la sesión de GitHub de la computadora (si hay) la consulta no choca con el límite de pedidos anónimos.
let token = process.env.GITHUB_TOKEN || '';
if (!token) { try { token = execSync('gh auth token', {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim(); } catch {} }
const cabeceras = {accept: 'application/vnd.github+json', ...(token ? {authorization: 'Bearer ' + token} : {})};

// ¿Qué commit muestra hoy el sitio? Sirve este o cualquiera posterior que lo incluya (dos cambios seguidos).
async function publicado() {
  try {
    const r = await fetch(SITIO + 'version.txt?v=' + Date.now(), {cache: 'no-store'});
    if (!r.ok) return false;
    const v = (await r.text()).trim();
    if (v === sha) return true;
    if (!/^[0-9a-f]{40}$/.test(v)) return false;
    try { git('fetch -q origin main'); } catch {}
    return esAncestro(sha, v);
  } catch { return false; }
}

const limite = Date.now() + 12 * 60 * 1000;
let listo = false, vuelta = 0, avisoApi = false;
while (Date.now() < limite) {
  if (await publicado()) { listo = true; break; }
  if (vuelta++ % 3 === 2) {
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/actions/runs?head_sha=${sha}`, {headers: cabeceras});
      if (!r.ok && !avisoApi) { avisoApi = true; console.log(`(No pude consultar el estado en GitHub: respuesta ${r.status}. Sigo esperando el sitio.)`); }
      const corridas = r.ok ? ((await r.json()).workflow_runs || []) : [];
      const enCurso = corridas.some((c) => c.status !== 'completed');
      const bien = corridas.some((c) => c.conclusion === 'success');
      const mal = corridas.find((c) => c.status === 'completed' && ['failure', 'timed_out', 'startup_failure'].includes(c.conclusion));
      // Una corrida cancelada no es una falla: pasa cuando llega otro cambio enseguida y GitHub publica directamente el más nuevo.
      if (mal && !enCurso && !bien) {
        console.log(`PUBLICACIÓN: FALLÓ (${mal.conclusion}). No se publicó nada nuevo: sigue en línea la versión anterior.`);
        console.log('Detalle: ' + mal.html_url);
        process.exit(1);
      }
    } catch {}
  }
  await new Promise((ok) => setTimeout(ok, 10000));
}
if (!listo) { console.log(`PUBLICACIÓN: pasaron 12 minutos y el sitio todavía no muestra este cambio. Revisar https://github.com/${REPO}/actions`); process.exit(1); }

const fallas = await verificar(SITIO, 'publicado', textos);
if (fallas.length) { console.log('PUBLICADO, PERO CON PROBLEMAS (' + fallas.length + ')'); fallas.forEach((f) => console.log(' - ' + f)); process.exit(1); }
console.log('PUBLICADO Y VERIFICADO (' + sha.slice(0, 7) + ')' + (textos.length ? ' · se leen los textos pedidos' : ''));
console.log('  Portada:   ' + SITIO);
console.log('  Tablero 1: ' + SITIO + 'argentina/');
console.log('  Tablero 2: ' + SITIO + 'america/');
