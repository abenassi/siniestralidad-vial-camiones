import {audit} from '/home/claude/verif/common.mjs';
export default async ({page, shot, name}) => {
  const out = {};
  const P = '/home/claude/shots/verif/t2s-' + name + '-';
  const snap = async (sel, tag) => { const l = page.locator(sel); await l.scrollIntoViewIfNeeded(); await l.screenshot({path: P + tag + '.png'}); };
  const states = {
    ini: {},
    noest: {estimar: 'no'},
    ocup_n: {metrica: 'ocupante', unidad: 'n'},
    vial: {metrica: 'vial'},
    a2008_pct: {anio: 2008, unidad: 'pct'},
    paises4: {paises: ['Argentina', 'Brasil', 'Colombia', 'Estados Unidos', 'Canadá', 'Cuba', 'Panamá']},
    sinarg: {paises: ['Brasil', 'Chile']},
    buena23: {calidad: 'buena', anio: 2023, metrica: 'ocupante'},
    vacio: {paises: ['Guatemala'], metrica: 'ocupante'},
    soloar: {paises: ['Argentina']},
  };
  for (const [k, p] of Object.entries(states)) {
    await page.evaluate((p) => { dash.resetParams(); dash.setParams(p); }, p);
    await page.waitForTimeout(50);
    out[k] = {issues: await audit(page), lead: (await page.locator('#resumen-texto').innerText()).replace(/\s+/g,' '), kpi: (await page.locator('#indicadores').innerText()).replace(/\s+/g,' '), evsub: (await page.locator('#evolucion .cm-sub').innerText()), reset: await page.locator('[data-reset]').isVisible(), excl: await page.locator('[data-draw="r_excl"]').innerText()};
    if (name !== 'desktop' || ['ini','paises4','vacio'].includes(k)) { await snap('#ranking', 'rank-' + k); await snap('#evolucion', 'ev-' + k); }
  }
  await page.evaluate(() => dash.resetParams());
  await snap('#encabezado', 'head'); await snap('#indicadores', 'kpis'); await snap('#calidad', 'calidad'); await snap('#tabla','tabla'); await snap('#confianza','conf'); await snap('#controles','ctrl');
  const tips = {};
  for (const sel of ['g_rank', 'g_serie', 'g_calidad']) {
    const loc = page.locator(`[data-draw="${sel}"] svg`); await loc.scrollIntoViewIfNeeded();
    const bb = await loc.boundingBox(); const x = bb.x + bb.width * 0.85, y = bb.y + bb.height * 0.3;
    if (name === 'desktop') await page.mouse.move(x, y); else await page.touchscreen.tap(x, y);
    await page.waitForTimeout(50);
    const tip = page.locator(`[data-draw="${sel}"] .cm-tip`);
    tips[sel] = (await tip.isVisible()) ? (await tip.innerText()).replace(/\n/g, ' / ') : 'NOTIP';
    if (await tip.isVisible()) { const tb = await tip.boundingBox(); const vw = page.viewportSize().width; if (tb.x < 0 || tb.x + tb.width > vw) tips[sel] += ' [SALE ' + Math.round(tb.x) + '..' + Math.round(tb.x + tb.width) + ']'; }
  }
  out.tips = tips;
  await page.locator('#controles').scrollIntoViewIfNeeded();
  await page.click('details.cm-ms > summary');
  await snap('#controles', 'pop');
  out.pop = await page.evaluate(() => { const p = document.querySelector('details.cm-ms[open] .cm-pop'); const r = p.getBoundingClientRect(); return {pos: getComputedStyle(p).position, top: r.top|0, bottom: r.bottom|0, right: r.right|0}; });
  await page.mouse.click(3, 3);
  out.closed = !(await page.locator('details.cm-ms').getAttribute('open'));
  out.tablaScroll = await page.evaluate(() => { const t = document.querySelector('#tabla .cm-tw'); return [t.scrollWidth, t.clientWidth]; });
  out.errs = await page.evaluate(() => window.__errors);
  return out;
};
