// Después de un push a main: espera (hasta 12 minutos) a que GitHub termine de publicar ese commit
// y después abre el sitio publicado y comprueba que se ve bien. Uso: node pruebas/esperar-publicacion.mjs
// Sale con error si la publicación falló, si no llegó a tiempo o si el sitio publicado tiene problemas.
import {execSync} from 'node:child_process';
import {SITIO, verificar} from './verificar-sitio.mjs';

const REPO = 'abenassi/siniestralidad-vial-camiones';
const git = (c) => execSync('git ' + c, {encoding: 'utf8'}).trim();
const sha = git('rev-parse HEAD');
try { git('fetch -q origin main'); } catch {}
if (git('rev-parse origin/main') !== sha) { console.log('PUBLICACIÓN: el último commit todavía no está subido a main (falta git push).'); process.exit(1); }

const limite = Date.now() + 12 * 60 * 1000;
let publicado = false, vuelta = 0;
while (Date.now() < limite) {
  try {
    const r = await fetch(SITIO + 'version.txt?v=' + Date.now(), {cache: 'no-store'});
    if (r.ok && (await r.text()).trim() === sha) { publicado = true; break; }
  } catch {}
  if (vuelta++ % 3 === 2) {
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/actions/runs?head_sha=${sha}`, {headers: {accept: 'application/vnd.github+json'}});
      const corrida = r.ok ? (await r.json()).workflow_runs?.[0] : null;
      if (corrida && corrida.status === 'completed' && corrida.conclusion !== 'success') {
        console.log(`PUBLICACIÓN: FALLÓ (${corrida.conclusion}). No se publicó nada nuevo: sigue en línea la versión anterior.`);
        console.log('Detalle: ' + corrida.html_url);
        process.exit(1);
      }
    } catch {}
  }
  await new Promise((ok) => setTimeout(ok, 10000));
}
if (!publicado) { console.log(`PUBLICACIÓN: pasaron 12 minutos y el sitio todavía no muestra este cambio. Revisar https://github.com/${REPO}/actions`); process.exit(1); }

const fallas = await verificar(SITIO, 'publicado');
if (fallas.length) { console.log('PUBLICADO, PERO CON PROBLEMAS (' + fallas.length + ')'); fallas.forEach((f) => console.log(' - ' + f)); process.exit(1); }
console.log('PUBLICADO Y VERIFICADO (' + sha.slice(0, 7) + ')');
console.log('  Portada:   ' + SITIO);
console.log('  Tablero 1: ' + SITIO + 'argentina/');
console.log('  Tablero 2: ' + SITIO + 'america/');
