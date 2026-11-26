export default async ({page, shot, name}) => {
  const out = {};
  const lead = async () => (await page.locator('#resumen-texto').innerText()).replace(/\s+/g, ' ');
  const kp = async () => (await page.locator('#indicadores').innerText()).replace(/\s+/g, ' ');
  out.ini = await lead(); out.iniK = await kp();
  out.rank = await page.evaluate(() => __compute('ranking').map((r) => r.pais + ' ' + r.valor).join(' | '));
  out.excl = await page.locator('[data-draw="r_excl"]').innerText();
  const bad = new Set(); const frases = {};
  for (const metrica of ['involucra', 'ocupante', 'vial']) for (const unidad of ['tasa', 'pct', 'n']) for (const estimar of ['si', 'no']) for (const calidad of ['todas', 'media', 'buena']) for (const anio of [2008, 2016, 2020, 2022, 2023]) {
    await page.evaluate((p) => dash.setParams(p), {metrica, unidad, estimar, calidad, anio, paises: []});
    const t = await page.locator('#dash-root').innerText();
    if (/NaN|undefined|null|Infinity/.test(t)) bad.add([metrica, unidad, estimar, calidad, anio].join('/'));
    if (calidad === 'todas' && anio === 2022) frases[[metrica, unidad, estimar].join('/')] = await lead();
  }
  out.bad = [...bad]; out.frases = frases;
  await page.evaluate(() => dash.resetParams());
  await page.evaluate(() => dash.setParams({paises: ['Brasil', 'Chile']})); out.sinArg = await lead(); out.sinArgK = await kp(); await shot('sinarg');
  await page.evaluate(() => dash.setParams({paises: ['Argentina', 'Brasil', 'Colombia', 'Estados Unidos']})); out.cuatro = await lead(); await shot('cuatro');
  await page.evaluate(() => dash.setParams({paises: ['Argentina']})); out.uno = await lead();
  await page.evaluate(() => dash.resetParams());
  await page.evaluate(() => dash.setParams({estimar: 'no'})); out.noEst = await lead(); out.avisoVisible = await page.locator('#aviso-sin-estimar').isVisible(); await shot('noest');
  await page.evaluate(() => dash.resetParams());
  // radio vial deshabilita pct
  await page.locator('input[name="unidad"][value="pct"]').check({force: true});
  await page.locator('input[name="metrica"][value="vial"]').check({force: true});
  out.vial = await lead(); out.pctDisabled = await page.locator('input[name="unidad"][value="pct"]').isDisabled();
  await page.evaluate(() => dash.resetParams());
  const hit = page.locator('[data-draw="g_serie"] rect.h').nth(10); await hit.scrollIntoViewIfNeeded();
  const bb = await hit.boundingBox();
  if (name === 'desktop') await page.mouse.move(bb.x + bb.width / 2, bb.y + 60); else await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + 60);
  out.tip = await page.locator('[data-draw="g_serie"] .cm-tip').innerText().catch(() => 'NO TIP');
  out.errs = await page.evaluate(() => window.__errors);
  out.primerKpiY = await page.evaluate(() => Math.round(document.querySelector('#indicadores').getBoundingClientRect().top + scrollY));
  return out;
};
