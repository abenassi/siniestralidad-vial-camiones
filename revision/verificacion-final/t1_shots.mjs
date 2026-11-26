export default async ({page, shot, name}) => {
  const P = '/home/claude/shots/verif/t1s-' + name + '-';
  const snap = async (sel, tag) => { const l = page.locator(sel); await l.scrollIntoViewIfNeeded(); await l.screenshot({path: P + tag + '.png'}); };
  await snap('#encabezado', 'head'); await snap('#vistas', 'vistas'); await snap('#indicadores', 'kpis');
  await snap('#matriz', 'matriz'); await snap('#horario', 'hora'); await snap('#edad-sexo', 'edad'); await snap('#contraparte', 'contra');
  await page.evaluate(() => dash.setParams({veh_hecho: ['Colectivo', 'Micro larga distancia']}));
  await snap('#matriz', 'matriz-pasaj'); await snap('#encabezado', 'head-pasaj'); await snap('#filtros-activos','activos-pasaj');
  await page.evaluate(() => { dash.resetParams(); dash.setParams({provincias: ['Tierra del Fuego'], veh_victima: ['Tren']}); });
  await snap('#indicadores', 'kpis-vacio'); await snap('#matriz', 'matriz-vacio'); await snap('#evolucion', 'anio-vacio');
  await page.evaluate(() => { dash.resetParams(); dash.setParams({veh_victima: ['Camión'], rol: ['Conductor']}); });
  await snap('#indicadores', 'kpis-chofer'); await snap('#vehiculo-victima','vveh-chofer');
  return 'ok';
};
