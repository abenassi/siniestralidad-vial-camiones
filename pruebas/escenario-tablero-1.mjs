export default async ({page, shot, name}) => {
  const out = {};
  const lead = async () => (await page.locator('#resumen-texto').innerText()).replace(/\s+/g, ' ');
  const kp = async () => (await page.locator('#indicadores').innerText()).replace(/\s+/g, ' ');
  out.ini = await lead();
  await page.click('[data-preset="camion"]'); out.camion = await lead(); out.camionK = await kp();
  out.activos = await page.locator('[data-draw="activos"]').innerText();
  out.pressed = await page.locator('[data-preset="camion"]').getAttribute('aria-pressed');
  await shot('camion');
  await page.click('[data-preset="chofer_camion"]'); out.chofer = await lead();
  await page.click('[data-preset="chofer_camion"]'); out.des = await lead();
  // desplegable
  await page.click('details.sv-ms >> nth=0 >> summary'); await page.check('input[name="provincias"][value="Córdoba"]');
  out.sum = await page.locator('[data-draw="sum_provincias"]').innerText();
  out.openAfter = await page.locator('details.sv-ms >> nth=0').getAttribute('open');
  await shot('pop');
  await page.keyboard.press('Escape');
  // clic en barra de vehículo
  const bar = page.locator('[data-draw="g_vveh"] g.r rect[style*="transparent"]').nth(1);
  await bar.click(); out.barra = await page.locator('[data-draw="activos"]').innerText();
  out.barrasTrasClic = await page.locator('[data-draw="g_vveh"] g.r').count();
  await shot('barra');
  await page.click('[data-reset]');
  // tooltip con dedo o mouse en matriz
  const cell = page.locator('[data-draw="g_matriz"] g.c').nth(2); await cell.scrollIntoViewIfNeeded();
  const bb = await cell.boundingBox();
  if (name === 'desktop') await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  else await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2);
  out.tip = await page.locator('[data-draw="g_matriz"] .sv-tip').innerText().catch(() => 'NO TIP');
  out.tipVisible = await page.locator('[data-draw="g_matriz"] .sv-tip').isVisible();
  // vacío
  await page.evaluate(() => dash.setParams({provincias: ['Tierra del Fuego'], veh_victima: ['Tren']}));
  out.vacio = await lead(); out.vacioK = await kp(); await shot('vacio');
  // edad invertida
  await page.evaluate(() => { dash.resetParams(); dash.setParams({edad_desde: '60-64', edad_hasta: '20-24'}); });
  out.edadInv = await lead();
  await page.evaluate(() => dash.resetParams());
  out.errs = await page.evaluate(() => window.__errors);
  out.filtrosAlto = await page.evaluate(() => Math.round(document.querySelector('#filtros').getBoundingClientRect().height));
  out.primerKpiY = await page.evaluate(() => Math.round(document.querySelector('#indicadores').getBoundingClientRect().top + scrollY));
  return out;
};
