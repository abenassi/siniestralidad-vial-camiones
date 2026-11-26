// Abre el sitio (la portada y los dos tableros) en Chromium, en ancho de escritorio y de celular,
// y comprueba que cargan completos y con datos. Sale con error si algo falla.
// Uso:  node verificar-sitio.mjs                 revisa la carpeta ../_sitio (la sirve en un puerto local)
//       node verificar-sitio.mjs https://...     revisa esa dirección (el sitio publicado)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

export const SITIO = 'https://abenassi.github.io/siniestralidad-vial-camiones/';
const aqui = path.dirname(fileURLToPath(import.meta.url));

export async function verificar(base, etiqueta) {
  let servidor = null;
  if (!/^https?:/.test(base)) {
    const raiz = path.resolve(base);
    servidor = http.createServer((req, res) => {
      let p = path.join(raiz, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(raiz)) { res.writeHead(403).end(); return; }
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
      if (!fs.existsSync(p)) { res.writeHead(404).end('no existe'); return; }
      res.writeHead(200, {'content-type': p.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8'}).end(fs.readFileSync(p));
    });
    await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
    base = `http://127.0.0.1:${servidor.address().port}/`;
  }
  if (!base.endsWith('/')) base += '/';
  fs.mkdirSync(path.join(aqui, 'capturas'), {recursive: true});
  const fallas = [];
  const navegador = await chromium.launch();
  try {
    for (const [vista, ancho] of [['escritorio', 1280], ['celular', 400]]) {
      for (const pagina of ['', 'argentina/', 'america/']) {
        const donde = `${pagina || 'portada'} (${vista})`;
        const falla = (t) => fallas.push(`${donde}: ${t}`);
        const page = await navegador.newPage({viewport: {width: ancho, height: 900}, hasTouch: vista === 'celular'});
        const errores = [];
        page.on('pageerror', (e) => errores.push(String(e)));
        page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
        const resp = await page.goto(base + pagina + '?v=' + Date.now(), {waitUntil: 'load', timeout: 90000});
        if (!resp || !resp.ok()) { falla('no carga (respuesta ' + (resp && resp.status()) + ')'); await page.close(); continue; }
        await page.waitForTimeout(600);
        errores.forEach((e) => falla('error de JavaScript: ' + e));
        const d = await page.evaluate(() => ({
          texto: document.body.innerText,
          desborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          graficos: document.querySelectorAll('svg').length,
          parrafo: (document.querySelector('#resumen-texto') || {}).innerText || '',
          indicadores: (document.querySelector('#indicadores') || {}).innerText || '',
          vacios: [...document.querySelectorAll('[data-draw^="g_"]')].filter((el) => el.offsetParent && !el.querySelector('svg') && !el.textContent.trim()).map((el) => el.getAttribute('data-draw')),
          enlaces: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
        }));
        if (/NaN|undefined|null|Infinity/.test(d.texto)) falla('hay un texto roto (NaN, undefined o null)');
        if (d.desborde > 1) falla(`la página se pasa del ancho de la pantalla por ${d.desborde} px`);
        if (pagina) {
          if (!/\d/.test(d.parrafo)) falla('el párrafo inicial no tiene cifras');
          if ((d.indicadores.match(/\d/g) || []).length < 4) falla('los indicadores no tienen cifras');
          if (d.graficos < 3) falla(`se dibujaron solo ${d.graficos} gráficos`);
          if (d.vacios.length) falla('gráficos vacíos: ' + d.vacios.join(', '));
          if (!d.enlaces.includes('../')) falla('falta el enlace para volver a la portada');
        } else {
          for (const h of ['argentina/', 'america/']) if (!d.enlaces.includes(h)) falla('falta el enlace a ' + h);
        }
        await page.screenshot({path: path.join(aqui, 'capturas', `${etiqueta}-${pagina.replace('/', '') || 'portada'}-${vista}.png`), fullPage: true});
        await page.close();
      }
    }
  } finally {
    await navegador.close();
    if (servidor) servidor.close();
  }
  return fallas;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const base = process.argv[2] || path.join(aqui, '..', '_sitio');
  const fallas = await verificar(base, /^https?:/.test(base) ? 'publicado' : 'sitio');
  if (fallas.length) { console.log('SITIO: FALLÓ (' + fallas.length + ')'); fallas.forEach((f) => console.log(' - ' + f)); process.exit(1); }
  console.log('SITIO: OK (portada y los dos tableros, en escritorio y celular) · ' + base);
}
