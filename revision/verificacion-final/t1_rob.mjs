import {audit} from '/home/claude/verif/common.mjs';
export default async ({page, shot, name}) => {
  const out = {};
  const states = {
    ini: {},
    camion: {veh_hecho: ['Camión']},
    chofer: {veh_victima: ['Camión'], rol: ['Conductor']},
    pasaj: {veh_hecho: ['Colectivo', 'Micro larga distancia']},
    prof: {veh_hecho: ['Camión','Colectivo','Micro larga distancia','Tractor o maquinaria','Ambulancia, grúa o bomberos']},
    tdf: {provincias: ['Tierra del Fuego'], anio_desde: 2024, anio_hasta: 2024},
    vacio: {provincias: ['Tierra del Fuego'], veh_victima: ['Tren']},
    unaprov: {provincias: ['Catamarca'], sexo: 'Femenino', franja: 'noche'},
    inv: {anio_desde: 2023, anio_hasta: 2018, edad_desde: '60-64', edad_hasta: '20-24'},
    muchos: {provincias: ['Buenos Aires','Córdoba','Santa Fe','Mendoza'], veh_victima: ['Motocicleta','Bicicleta','Ambulancia, grúa o bomberos'], via: ['Ruta nacional','Calle urbana','Sin determinar'], tipo:['Choque con animal o carro','Caída del ocupante','Choque contra objeto fijo'], clima:['Nieve / granizo','Lluvia / llovizna','Otra']},
  };
  for (const [k, p] of Object.entries(states)) {
    await page.evaluate((p) => { dash.resetParams(); dash.setParams(p); }, p);
    await page.waitForTimeout(50);
    out[k] = {issues: await audit(page), lead: (await page.locator('#resumen-texto').innerText()).replace(/\s+/g,' '), activos: await page.locator('[data-draw="activos"]').innerText(), reset: await page.locator('[data-reset]').isVisible()};
    if (['vacio','muchos','tdf','chofer'].includes(k)) await shot(k);
  }
  await page.evaluate(() => dash.resetParams());
  // dark contrast / tooltip tap on hora & bars
  const tips = {};
  for (const sel of ['g_anio', 'g_hora', 'g_edad', 'g_contra', 'g_matriz']) {
    const loc = page.locator(`[data-draw="${sel}"] svg`); await loc.scrollIntoViewIfNeeded();
    const bb = await loc.boundingBox();
    const x = bb.x + bb.width * 0.6, y = bb.y + bb.height * 0.5;
    if (name === 'desktop') await page.mouse.move(x, y); else await page.touchscreen.tap(x, y);
    await page.waitForTimeout(50);
    const tip = page.locator(`[data-draw="${sel}"] .sv-tip`);
    tips[sel] = (await tip.isVisible()) ? (await tip.innerText()).replace(/\n/g,' / ') : 'NOTIP';
    // tip dentro del viewport
    if (await tip.isVisible()) { const tb = await tip.boundingBox(); const vw = page.viewportSize().width; if (tb.x < 0 || tb.x + tb.width > vw) tips[sel] += ' [SALE DE PANTALLA ' + Math.round(tb.x) + '..' + Math.round(tb.x + tb.width) + ']'; }
  }
  out.tips = tips;
  // tap en barra de provincia (clic = filtrar) 
  // desplegables: abrir provincia y ver si tapa otros controles / se sale
  await page.locator('#filtros').scrollIntoViewIfNeeded();
  await page.click('details.sv-ms >> nth=0 >> summary');
  out.popInfo = await page.evaluate(() => {
    const pop = document.querySelector('details.sv-ms[open] .sv-pop'); const r = pop.getBoundingClientRect();
    const st = getComputedStyle(pop);
    return {position: st.position, top: Math.round(r.top), bottom: Math.round(r.bottom), right: Math.round(r.right), vw: innerWidth};
  });
  await shot('pop');
  await page.mouse.click(5, 5); out.closedOnOutside = !(await page.locator('details.sv-ms >> nth=0').getAttribute('open'));
  // abrir mas filtros
  await page.click('#mas-filtros > summary'); await shot('mas');
  out.errs = await page.evaluate(() => window.__errors);
  return out;
};
