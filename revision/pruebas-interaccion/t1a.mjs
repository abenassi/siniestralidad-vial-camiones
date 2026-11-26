import {svgCheck, badText, lead, small} from './lib.mjs';
export default async ({page, shot, name}) => {
  const R = {};
  const mobile = name !== 'desktop';
  const ev = (f, a) => page.evaluate(f, a);
  const P = () => ev(() => dash.params());
  const wait = () => page.waitForTimeout(120);
  // dimensions
  R.pageH = await ev(() => document.documentElement.scrollHeight);
  R.filtersBlock = await ev(() => { const f = document.querySelector('#filtros').getBoundingClientRect(), k = document.querySelector('#kpi-victimas').getBoundingClientRect(); return {filtH: Math.round(f.height), firstKpiTop: Math.round(k.top + scrollY), screens800: +((k.top + scrollY) / 800).toFixed(2)}; });
  if (mobile) R.small = await ev(small);
  // Selects
  await page.selectOption('select[name=anio_desde]', '2022'); await wait();
  R.desde2022 = {p: (await P()).anio_desde, lead: await ev(lead), activos: await ev(() => document.querySelector('[data-draw=activos]').textContent)};
  await page.selectOption('select[name=anio_hasta]', '2019'); await wait();
  R.desde2022_hasta2019 = {lead: await ev(lead), kpi: await ev(() => document.querySelector('#kpi-victimas').innerText.replace(/\s+/g,' ')), bars: await ev(() => [...document.querySelectorAll('[data-draw=g_anio] svg text')].map(t=>t.textContent).join(',')), activos: await ev(() => document.querySelector('[data-draw=activos]').textContent), selects: await ev(() => [document.querySelector('[name=anio_desde]').value, document.querySelector('[name=anio_hasta]').value])};
  await shot('desde-gt-hasta');
  await page.click('[data-reset]'); await wait();
  // multi-select details behavior
  const det = page.locator('details.sv-ms').first();
  await det.locator('summary').click(); await wait();
  R.provOpen = await ev(() => { const d = document.querySelector('details.sv-ms'); const pop = d.querySelector('.sv-pop'), r = pop.getBoundingClientRect(); return {open: d.open, popRect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], vw: innerWidth, vh: innerHeight, scrollH: pop.scrollHeight, clientH: pop.clientHeight, covered: (() => { const e = document.elementFromPoint(r.left + 20, r.top + 20); return e && !pop.contains(e) ? e.tagName + '.' + e.className : null; })()}; });
  await shot('prov-open');
  // check first 3 options
  const opts = det.locator('input[type=checkbox]');
  await opts.nth(0).check(); await wait();
  R.afterCheck1 = await ev(() => ({open: document.querySelector('details.sv-ms').open, sum: document.querySelector('details.sv-ms summary').textContent, scrollTop: document.querySelector('.sv-pop').scrollTop}));
  // scroll pop then check one
  await ev(() => { document.querySelector('.sv-pop').scrollTop = 200; });
  const st0 = await ev(() => document.querySelector('.sv-pop').scrollTop);
  await opts.nth(20).check(); await wait();
  R.afterCheckScrolled = await ev(() => ({open: document.querySelector('details.sv-ms').open, sum: document.querySelector('details.sv-ms summary').textContent, scrollTop: document.querySelector('.sv-pop').scrollTop, pre: null})); R.afterCheckScrolled.pre = st0;
  await opts.nth(2).check(); await wait();
  R.sum3 = await ev(() => document.querySelector('details.sv-ms summary').textContent);
  R.paramsProv = (await P()).provincias;
  await shot('prov-3checked');
  // tap outside
  if (mobile) await page.touchscreen.tap(200, 5); else await page.mouse.click(640, 5);
  await wait();
  R.closedAfterOutside = await ev(() => !document.querySelector('details.sv-ms').open);
  // open two at once?
  await page.locator('details.sv-ms').nth(1).locator('summary').click(); await wait();
  R.popCoversNextSummary = await ev(() => { const pop = document.querySelectorAll('details.sv-ms')[1].querySelector('.sv-pop').getBoundingClientRect(); return [2,3,4].map(i => { const s = document.querySelectorAll('details.sv-ms')[i].querySelector('summary').getBoundingClientRect(); const e = document.elementFromPoint(s.left + s.width/2, s.top + s.height/2); return {i, coveredBy: e && e.closest('summary') ? null : (e && (e.className || e.tagName))}; }); });
  await shot('vveh-open');
  await ev(() => document.querySelectorAll('details.sv-ms').forEach(d => d.open = false));
  await page.locator('details.sv-ms').nth(2).locator('summary').click(); await wait();
  R.twoOpen = await ev(() => [...document.querySelectorAll('details.sv-ms')].filter(d => d.open).length);
  await shot('two-open');
  // click inside a different details closes the first
  await page.keyboard.press('Escape'); await wait();
  R.escClosed = await ev(() => [...document.querySelectorAll('details.sv-ms')].filter(d => d.open).length);
  await ev(() => document.querySelectorAll('details.sv-ms').forEach(d => d.open = false));
  // pop overflow for each details at current viewport
  R.pops = [];
  for (let i = 0; i < 5; i++) {
    const d = page.locator('details.sv-ms').nth(i);
    await d.locator('summary').click(); await wait();
    R.pops.push(await ev((i) => { const d = document.querySelectorAll('details.sv-ms')[i], pop = d.querySelector('.sv-pop'), r = pop.getBoundingClientRect(), s = d.querySelector('summary').getBoundingClientRect(); const lastFilterBottom = document.querySelector('.sv-bar').getBoundingClientRect(); return {i, summaryW: Math.round(s.width), popL: Math.round(r.left), popR: Math.round(r.right), vw: innerWidth, popH: Math.round(r.height), popBottomDocY: Math.round(r.bottom + scrollY), filtersCardBottom: Math.round(document.querySelector('#filtros').getBoundingClientRect().bottom + scrollY), overflowsCard: r.bottom > document.querySelector('#filtros').getBoundingClientRect().bottom, overlapsNextSibling: !!(() => { const e = document.elementFromPoint(r.left + r.width / 2, r.bottom - 3); return e && !pop.contains(e) ? 1 : 0; })()}; }, i));
    await shot('pop' + i);
    await ev(() => document.querySelectorAll('details.sv-ms').forEach(d => d.open = false));
  }
  // long summary text
  await ev(() => dash.setParams({provincias: ['Ciudad Autónoma de Buenos Aires']})); await wait();
  R.longSummary = await ev(() => { const s = document.querySelector('details.sv-ms summary'); return {t: s.textContent, trunc: s.scrollWidth > s.clientWidth}; });
  await page.click('[data-reset]'); await wait();
  // reopen while filter changes via bar click redraw: does open details survive a chart click?
  await ev(() => document.querySelectorAll('details.sv-ms').forEach(d => d.open = false));
  await page.locator('details.sv-ms').nth(2).locator('summary').click();
  await ev(() => dash.setParams({sexo: 'Femenino'})); await wait();
  R.openSurvivesSetParams = await ev(() => document.querySelectorAll('details.sv-ms[open]').length);
  await page.click('[data-reset]'); await wait();
  R.errors = await ev(() => window.__errors);
  return R;
};
