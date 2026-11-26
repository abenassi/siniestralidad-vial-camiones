// Renderiza un tablero en Chromium con un "dash" simulado y saca capturas.
// Uso: node render.mjs <index.html> <defaults.json|inline> <outPrefix> <scenario.mjs|-> id=csv ...
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';

const [, , htmlPath, defaultsArg, outPrefix, scenarioPath, ...pairs] = process.argv;
const html = fs.readFileSync(htmlPath, 'utf8');
const defaults = JSON.parse(defaultsArg);
const d3src = fs.readFileSync(new URL('./node_modules/d3/dist/d3.min.js', import.meta.url), 'utf8');
const papa = fs.readFileSync(new URL('./node_modules/papaparse/papaparse.min.js', import.meta.url), 'utf8');
const csvs = Object.fromEntries(pairs.map((p) => { const [id, f] = p.split('='); return [id, fs.readFileSync(f, 'utf8')]; }));
// Tipografía incluida en las pruebas: así los anchos de los textos (y los chequeos de textos cortados o pisados)
// dan lo mismo en Linux, Mac y Windows.
const fuente = (peso) => fs.readFileSync(new URL(`./node_modules/@fontsource/noto-sans/files/noto-sans-latin-${peso}-normal.woff2`, import.meta.url)).toString('base64');
const FUENTES = [400, 600].map((p) => `@font-face{font-family:"Pruebas";font-weight:${p};src:url(data:font/woff2;base64,${fuente(p)}) format("woff2")}`).join('\n');
const body = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
const scripts = [...html.matchAll(/<script(?:\s+src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map((m) => (m[1] ? fs.readFileSync(path.join(path.dirname(htmlPath), m[1]), 'utf8') : m[2]));

const shell = (dark) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
${FUENTES}
:root{--color-fg:${dark ? '#eee' : '#1a1a18'};--color-fg-muted:${dark ? '#aaa' : '#6b6a65'};--color-bg:${dark ? '#1f1e1d' : '#fff'};--color-panel:${dark ? '#2a2927' : '#faf9f5'};--color-border-line:${dark ? '#444' : '#e3e1d9'};
--color-ok:#2a7;--color-warn:#c80;--color-bad:#c33;--font-anthropic-sans:"Pruebas",system-ui,sans-serif;--font-anthropic-serif:Georgia,serif;
--cds-font-size-caption:12px;--cds-font-size-body:14px;--cds-font-size-heading:16px;--cds-font-size-title:26px;--cds-font-weight-medium:600;
--cds-gap-xs:4px;--cds-gap-sm:8px;--cds-gap-md:12px;--cds-gap-lg:20px;--cds-gap-xl:28px;--cds-pad-xs:4px;--cds-pad-sm:8px;--cds-pad-md:12px;--cds-pad-lg:16px;--cds-pad-xl:24px;--cds-radius:8px;
--cds-chart-muted:#bbb;--cds-chart-status-critical:#c2452d;--cds-chart-grid:${dark ? '#3a3a3a' : '#ecebe6'};--cds-chart-axis:#bbb;--cds-chart-reference:#999;--cds-text-secondary:${dark ? '#aaa' : '#6b6a65'};
--cds-surface-popover:${dark ? '#333' : '#fff'};--cds-border:#ccc;--cds-shadow-popover:0 4px 16px rgba(0,0,0,.15);--c0:#3d6fb4;--c1:#d18a3a}
body{margin:0;background:var(--color-bg);font-family:"Pruebas",system-ui,sans-serif;font-size:14px}
#dash-root{padding:16px}
.dash-select{font:inherit;padding:6px 8px;border:1px solid var(--color-border-line);border-radius:8px;background-color:var(--color-bg);color:var(--color-fg)}
</style></head><body><div id="dash-root">${body}</div></body></html>`;

const shim = `(() => {
  const CSVS = ${JSON.stringify(csvs)};
  const DS = {};
  for (const [id, t] of Object.entries(CSVS)) DS[id] = Papa.parse(t, {header: true, skipEmptyLines: true}).data.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v === '' ? null : v])));
  const defaults = ${JSON.stringify(defaults)};
  let params = JSON.parse(JSON.stringify(defaults));
  const calcs = {}, draws = {}, onData = [], cache = {};
  window.__errors = [];
  window.__lint = [];
  function compute(id) { if (DS[id]) return DS[id]; if (!(id in cache)) { const c = calcs[id]; cache[id] = c.fn(...c.inputs.map(compute)); } return cache[id]; }
  let inDraw = false;
  function rerun() {
    for (const k of Object.keys(cache)) delete cache[k];
    onData.forEach((f) => { try { f(); } catch (e) { window.__errors.push('onData: ' + e.message); } });
    inDraw = true;
    for (const [n, fn] of Object.entries(draws)) document.querySelectorAll('[data-draw="' + n + '"]').forEach((el) => { try { fn(el); } catch (e) { window.__errors.push(n + ': ' + e.message + ' ' + (e.stack || '').split('\\n')[1]); } });
    inDraw = false;
  }
  window.dash = {
    colors: ['var(--c0)', 'var(--c1)'],
    params: () => JSON.parse(JSON.stringify(params)),
    setParams: (p) => { params = {...params, ...p}; rerun(); },
    resetParams: () => { params = JSON.parse(JSON.stringify(defaults)); rerun(); },
    calc: (id, o) => { calcs[id] = o; },
    data: (id) => { try { return {status: 'ok', data: compute(id)}; } catch (e) { window.__errors.push('calc ' + id + ': ' + e.message); return {status: 'error', data: []}; } },
    draw: (n, fn) => { if (typeof fn === 'function') draws[n] = fn; else if (!fn) rerun(); },
    onData: (fn) => onData.push(fn),
    setLink: () => {},
  };
  window.__compute = compute;
  window.__rerun = rerun;
  // lint de "un solo escritor": dibujos guardados con contenido distinto de —
  document.querySelectorAll('[data-draw]').forEach((el) => { const t = el.textContent.trim(); if (t && t !== '—') window.__lint.push('drawing not empty: ' + el.getAttribute('data-draw')); });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(rerun, 50); });
})();`;

const browser = await chromium.launch();
const results = {};
const scenario = scenarioPath && scenarioPath !== '-' ? (await import(path.resolve(scenarioPath))).default : null;
for (const [name, width, dark] of [['desktop', 1280, false], ['mobile', 400, false], ['mobile-dark', 400, true]]) {
  const page = await browser.newPage({viewport: {width, height: 900}, deviceScaleFactor: name === 'desktop' ? 1 : 2, hasTouch: name !== 'desktop'});
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.setContent(shell(dark));
  await page.addScriptTag({content: d3src});
  await page.addScriptTag({content: papa});
  await page.addScriptTag({content: shim});
  for (const s of scripts) await page.addScriptTag({content: s});
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.__rerun());
  await page.waitForTimeout(150);
  const shot = async (suffix, opts = {}) => { const f = `${outPrefix}-${name}${suffix ? '-' + suffix : ''}.png`; await page.screenshot({path: f, fullPage: true, ...opts}); return f; };
  await shot('');
  // desbordes horizontales
  const overflow = await page.evaluate(() => {
    const W = document.documentElement.clientWidth, out = [];
    if (document.documentElement.scrollWidth > W + 1) out.push('page scrolls horizontally: ' + document.documentElement.scrollWidth + ' > ' + W);
    document.querySelectorAll('#dash-root *').forEach((el) => { const r = el.getBoundingClientRect(); if (r.width && r.right > W + 2 && !el.closest('.sv-tw,.cm-tw,svg')) out.push((el.className && el.className.baseVal !== undefined ? 'svg' : el.tagName + '.' + el.className) + ' right=' + Math.round(r.right)); });
    // textos de SVG que se salen o se pisan
    document.querySelectorAll('#dash-root svg').forEach((svg) => {
      const sr = svg.getBoundingClientRect();
      const ts = [...svg.querySelectorAll('text')].map((t) => ({t: t.textContent, r: t.getBoundingClientRect()})).filter((x) => x.r.width);
      ts.forEach((x) => { if (x.r.right > Math.min(W, sr.right) + 3 || x.r.left < sr.left - 3) out.push('svg text clipped: "' + x.t + '" in ' + (svg.closest('[data-draw]') || svg).getAttribute('data-draw')); });
      let ov = 0;
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const a = ts[i].r, b = ts[j].r; const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ix > 3 && iy > 3) ov++; }
      if (ov) out.push(ov + ' overlapping text pairs in ' + (svg.closest('[data-draw]') || svg).getAttribute('data-draw'));
    });
    return out.slice(0, 40);
  });
  let scen = null;
  if (scenario) { try { scen = await scenario({page, shot, name}); } catch (e) { scen = 'SCENARIO ERROR ' + e.message; } }
  results[name] = {errors: errs, pageErrors: await page.evaluate(() => window.__errors), lint: await page.evaluate(() => window.__lint), overflow, scenario: scen};
  await page.close();
}
await browser.close();
console.log(JSON.stringify(results, null, 1));
