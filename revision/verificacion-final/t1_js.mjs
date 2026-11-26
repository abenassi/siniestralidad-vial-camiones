import fs from 'node:fs';
const scen = JSON.parse(fs.readFileSync('/home/claude/verif/t1_scen.json','utf8'));
export default async ({page, shot, name}) => {
  if (name !== 'desktop') return 'skip';
  const out = {};
  for (const [k, p] of Object.entries(scen)) {
    out[k] = await page.evaluate((p) => {
      dash.resetParams(); dash.setParams(p);
      const ids = ['resumen','referencia','por_anio','por_contraparte','matriz','hora_dia','edad_sexo','por_provincia','por_vehiculo_victima','por_via','por_tipo'];
      const r = {}; ids.forEach((i) => { r[i] = __compute(i); });
      r.lead = document.querySelector('#resumen-texto').innerText.replace(/\s+/g,' ');
      r.activos = document.querySelector('[data-draw="activos"]').innerText;
      r.kpis = document.querySelector('#indicadores').innerText.replace(/\s+/g,' ');
      return r;
    }, p);
  }
  fs.writeFileSync('/home/claude/verif/t1_js.json', JSON.stringify(out));
  return 'written';
};
