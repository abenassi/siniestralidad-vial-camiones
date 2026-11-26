import {svgCheck, badText, lead} from './lib.mjs';
import fs from 'node:fs';
export default async ({page, shot, name}) => {
  const R = {};
  const ev = (f, a) => page.evaluate(f, a);
  const full = name === 'desktop';
  const years = full ? [2008, 2016, 2019, 2022, 2023] : [2022];
  const rows = [];
  const sample = (s) => s;
  for (const metrica of ['involucra', 'ocupante', 'vial']) for (const unidad of ['ajustada', 'tasa', 'pct', 'n']) for (const calidad of ['todas', 'media', 'buena']) for (const anio of years) {
    await ev((p) => dash.setParams(p), {metrica, unidad, calidad, anio, paises: []});
    const r = await ev(() => ({lead: document.querySelector('#resumen-texto').innerText.replace(/\s+/g, ' '), kpis: [...document.querySelectorAll('.cm-kpis .cm-card')].map(e => e.innerText.replace(/\s+/g, ' ')), bad: (document.querySelector('#dash-root').innerText.match(/NaN|undefined|Infinity|null|\[object/g) || []), charts: [...document.querySelectorAll('[data-draw=g_rank],[data-draw=g_serie],[data-draw=g_calidad]')].map(e => e.getAttribute('data-draw') + ':' + (e.querySelector('svg') ? 'svg' : e.innerText.slice(0, 50))), errs: window.__errors.length}));
    const iss = await ev(svgCheck);
    rows.push({metrica, unidad, calidad, anio, ...r, iss});
  }
  fs.writeFileSync('/tmp/t2a-' + name + '.json', JSON.stringify(rows));
  R.n = rows.length;
  R.bad = rows.filter(r => r.bad.length).map(r => [r.metrica, r.unidad, r.calidad, r.anio, r.bad.join(',')]).slice(0, 10);
  R.errs = rows.filter(r => r.errs).length;
  R.issues = rows.filter(r => r.iss.length).length;
  R.sampleIssues = [...new Set(rows.flatMap(r => r.iss.map(i => i.replace(/\d+ overlaps/, 'N overlaps'))))].slice(0, 15);
  return R;
};
