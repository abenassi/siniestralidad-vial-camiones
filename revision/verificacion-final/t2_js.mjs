import fs from 'node:fs';
export default async ({page, shot, name}) => {
  if (name !== 'desktop') return 'skip';
  const out = await page.evaluate(() => {
    const o = {}; const leads = {};
    for (const m of ['involucra','ocupante','vial']) for (const u of ['tasa','pct','n']) for (const e of ['si','no']) for (const c of ['todas','media','buena']) for (const a of [2022,2016,2023,2010]) {
      dash.resetParams(); dash.setParams({metrica:m, unidad:u, estimar:e, calidad:c, anio:a, paises:[]});
      const k = [m,u,e,c,a].join('/');
      o[k] = {rank: __compute('ranking').map((r) => [r.pais, r.valor]), resumen: __compute('resumen')[0],
        ev: __compute('evolucion').map((r) => [r.anio, r.argentina, r.pais_tipico, r.franja_desde, r.franja_hasta, r.paises])};
      leads[k] = document.querySelector('#resumen-texto').innerText.replace(/\s+/g,' ').trim() + ' || KPI: ' + document.querySelector('#indicadores').innerText.replace(/\s+/g,' ') + ' || RANK: ' + document.querySelector('#ranking .cm-sub').innerText.replace(/\s+/g,' ') + ' || EXCL: ' + document.querySelector('[data-draw="r_excl"]').innerText + ' || EEUU visible: ' + !document.querySelector('#nota-eeuu').hidden + ' || aviso: ' + !document.querySelector('#aviso-sin-estimar').hidden;
    }
    o._contraste = __compute('contraste').map((r) => [r.pais, r.anio, r.tasa_oficial, r.tasa_anotada, r.tasa_estimada]);
    o._leads = leads;
    o._conf = document.querySelector('#confianza').innerText.replace(/\s+/g,' ');
    return o;
  });
  fs.writeFileSync('/home/claude/verif/t2_js.json', JSON.stringify(out));
  return 'written';
};
