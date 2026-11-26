import {svgCheck, badText, lead} from './lib.mjs';
export default async ({page, shot, name}) => {
  const R = {};
  const mobile = name !== 'desktop';
  const ev = (f, a) => page.evaluate(f, a);
  const wait = () => page.waitForTimeout(100);
  const state = () => ev(() => ({p: dash.params(), checked: [...document.querySelectorAll('.sv-filters input:checked')].map(i => i.name + '=' + i.value), activos: document.querySelector('[data-draw=activos]').textContent, kpi: [...document.querySelectorAll('.sv-kpi .sv-num')].map(e => e.textContent), lead: document.querySelector('#resumen-texto').innerText.replace(/\s+/g,' ').slice(0, 90), bad: (document.querySelector('#dash-root').innerText.match(/NaN|undefined|Infinity|null/g) || [])}));
  // presets
  R.presets = {};
  for (const id of ['prof', 'camion', 'chofer_camion', 'pasajeros', 'todo']) {
    await page.click(`[data-preset=${id}]`); await wait();
    const s = await state();
    const btn = await ev((id) => { const b = document.querySelector(`[data-preset=${id}]`); const cs = getComputedStyle(b); const all = [...document.querySelectorAll('[data-preset]')].map(x => getComputedStyle(x).backgroundColor + '|' + x.getAttribute('aria-pressed') + '|' + x.className); return {all, pressed: b.getAttribute('aria-pressed')}; }, id);
    R.presets[id] = {checked: s.checked, activos: s.activos, kpi: s.kpi, lead: s.lead, allBtnStyles: [...new Set(btn.all)].length, pressed: btn.pressed, bad: s.bad};
    if (id === 'chofer_camion') await shot('preset-chofer');
  }
  // preset keeps years?
  await page.selectOption('select[name=anio_desde]', '2020');
  await page.click('[data-preset=camion]'); await wait();
  R.presetKeepsYears = (await state()).p.anio_desde;
  // preset after other filters
  await page.click('[data-reset]'); await wait();
  await page.selectOption('select[name=edad_desde]', '20-24');
  await page.click('[data-preset=prof]'); await wait();
  R.presetClearsEdad = (await state()).p.edad_desde;
  await page.click('[data-reset]'); await wait();
  // chips & radios
  await page.locator('input[name=veh_hecho][value="Camión"]').check({force: true}); await wait();
  await page.locator('input[name=veh_hecho][value="Tren"]').check({force: true}); await wait();
  await page.locator('input[name=rol][value="Conductor"]').check({force: true}); await wait();
  await page.locator('input[name=sexo][value="Femenino"]').check({force: true});await wait();
  await page.locator('input[name=franja][value="noche"]').check({force: true});await wait();
  R.chips = await state();
  await shot('chips');
  // click real chip label
  const chipSpan = page.locator('.sv-chip span', {hasText: 'Varones'});
  if (mobile) { const b = await chipSpan.boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); } else await chipSpan.click();
  await wait(); R.tapVarones = (await state()).p.sexo;
  // edad
  await page.click('[data-reset]'); await wait();
  await page.selectOption('select[name=edad_desde]', '60-64'); await wait(); R.edadSoloDesde = await state();
  await page.selectOption('select[name=edad_hasta]', '20-24'); await wait(); R.edadInvertida = await state();
  await shot('edad-invertida');
  await page.selectOption('select[name=edad_desde]', ''); await wait(); R.edadSoloHasta = {p: (await state()).p, kpi: (await state()).kpi};
  await page.click('[data-reset]'); await wait();
  // reset full
  await page.selectOption('select[name=anio_desde]', '2021'); await page.locator('input[name=veh_hecho][value="Camión"]').check({force: true}); await wait();
  await page.click('[data-reset]'); await wait();
  R.resetState = await ev(() => JSON.stringify(dash.params()));
  R.resetChecked = (await state()).checked;
  // empty state
  await ev(() => dash.setParams({provincias: ['Tierra del Fuego'], veh_victima: ['Tren']})); await wait();
  const s = await state();
  R.empty = {kpi: s.kpi, lead: await ev(lead), activos: s.activos, bad: s.bad, charts: await ev(() => [...document.querySelectorAll('[data-draw^=g_]')].map(e => e.getAttribute('data-draw') + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 80))), kvs: await ev(() => document.querySelector('#kpi-siniestros').innerText.replace(/\s+/g, ' '))};
  R.empty.svgIssues = await ev(svgCheck);
  await shot('empty');
  await page.click('[data-reset]'); await wait();
  // near-empty: 1 victim
  await ev(() => dash.setParams({provincias: ['Tierra del Fuego'], veh_victima: ['Camión'], anio_desde: 2017, anio_hasta: 2017, sexo: 'Femenino'})); await wait();
  R.tiny = {kpi: (await state()).kpi, lead: await ev(lead), issues: await ev(svgCheck), bad: (await state()).bad};
  await shot('tiny');
  await page.click('[data-reset]'); await wait();
  // bar clicks
  R.bars = {};
  for (const [draw, param, idx] of [['g_prov', 'provincias', 1], ['g_vveh', 'veh_victima', 0], ['g_via', 'via', 1], ['g_tipo', 'tipo', 2], ['g_contra', null, 0]]) {
    const hit = () => page.locator(`[data-draw=${draw}] g.r rect:last-child`).nth(idx);
    const clickAt = async () => { const b = await hit().boundingBox(); if (mobile) await page.touchscreen.tap(b.x + 30, b.y + b.height/2); else await page.mouse.click(b.x + 30, b.y + b.height/2); await wait(); };
    await clickAt();
    const a = await state();
    const sel1 = await ev((draw) => [...document.querySelectorAll(`[data-draw=${draw}] g.r`)].map(g => g.querySelector('rect').style.opacity), draw);
    const sum = await ev(() => [...document.querySelectorAll('details.sv-ms summary')].map(s => s.textContent));
    await clickAt();
    const b2 = await state();
    R.bars[draw] = {afterClick: param ? a.p[param] : 'n/a', checkedBox: a.checked.filter(c => c.startsWith(param + '=')), opac: sel1.slice(0, 5), summaries: sum, afterSecond: param ? b2.p[param] : 'n/a'};
    if (draw === 'g_prov') { await clickAt(); await shot('bar-selected'); await clickAt(); }
  }
  // select bar for category then change filter so the category vanishes
  await ev(() => dash.setParams({veh_victima: ['Tren'], provincias: ['Tierra del Fuego']})); await wait();
  await ev(() => dash.setParams({provincias: ['Buenos Aires']})); await wait();
  R.selectedButInvisible = await ev(() => ({veh: dash.params().veh_victima, bars: [...document.querySelectorAll('[data-draw=g_vveh] svg text')].map(t => t.textContent).slice(0, 6).join('|'), kpi: document.querySelector('#kpi-victimas .sv-num').textContent}));
  await page.click('[data-reset]'); await wait();
  // all desktop/mobile svg issues in a few filter states
  R.issues = {};
  const states = {base: {}, cabaTren: {provincias: ['Ciudad Autónoma de Buenos Aires']}, camion: {veh_hecho: ['Camión']}, noche: {franja: 'noche', sexo: 'Femenino'}, y2020: {anio_desde: 2020, anio_hasta: 2020}, tdf: {provincias: ['Tierra del Fuego']}};
  for (const [k, v] of Object.entries(states)) { await ev((v) => dash.resetParams() || dash.setParams(v), v); await wait(); R.issues[k] = await ev(svgCheck); if (mobile) await shot('state-' + k); }
  R.errors = await ev(() => window.__errors);
  return R;
};
