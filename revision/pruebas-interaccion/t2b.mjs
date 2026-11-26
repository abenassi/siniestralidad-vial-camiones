import {svgCheck, lead, small} from './lib.mjs';
export default async ({page, shot, name}) => {
  const R = {};
  const mobile = name !== 'desktop';
  const ev = (f, a) => page.evaluate(f, a);
  const wait = () => page.waitForTimeout(100);
  const set = async (p) => { await ev((p) => dash.setParams(p), p); await wait(); };
  const txt = () => ev(() => ({lead: document.querySelector('#resumen-texto').innerText.replace(/\s+/g, ' '), kpi: [...document.querySelectorAll('.cm-kpis .cm-card')].map(e => e.innerText.replace(/\s+/g, ' ')), rank: document.querySelector('[data-draw=g_rank]').innerText.replace(/\s+/g, ' ').slice(0, 100), serie: document.querySelector('[data-draw=g_serie]').innerText.replace(/\s+/g, ' ').slice(0, 100), cal: document.querySelector('[data-draw=g_calidad]').innerText.replace(/\s+/g, ' ').slice(0, 80), tbody: document.querySelector('[data-draw=tb_datos]').children.length, bad: (document.querySelector('#dash-root').innerText.match(/NaN|undefined|Infinity|null/g) || [])}));
  R.pageH = await ev(() => document.documentElement.scrollHeight);
  R.ctrlH = await ev(() => { const c = document.querySelector('#controles').getBoundingClientRect(), k = document.querySelector('#kpi-arg').getBoundingClientRect(); return {ctrl: Math.round(c.height), firstKpiTop: Math.round(k.top + scrollY)}; });
  if (mobile) R.small = (await ev(small)).filter(x => !/^LABEL|cm-opt/.test(x.t + x.cls) && x.cls !== 'cm-opt');
  // Argentina excluded
  await set({paises: ['Brasil', 'Chile']});
  R.noArg = await txt(); await shot('no-arg');
  R.noArgIssues = await ev(svgCheck);
  // 1 country and 2 countries
  await set({paises: ['Argentina']}); R.one = await txt(); R.oneIssues = await ev(svgCheck); await shot('one');
  await set({paises: ['Argentina', 'Brasil']}); R.two = await txt(); await shot('two');
  await set({paises: ['Brasil']}); R.oneNotArg = await txt(); await shot('one-brasil');
  // country with no data in 2023 + buena
  await set({paises: ['Venezuela'], anio: 2023}); R.venez2023 = await txt(); await shot('venez2023');
  await set({paises: ['El Salvador'], anio: 2022, calidad: 'buena'}); R.es = await txt();
  // zero values: ocupante n, small countries
  await set({paises: [], metrica: 'ocupante', unidad: 'n', anio: 2022, calidad: 'todas'});
  R.zero = await ev(() => { const rows = [...document.querySelectorAll('[data-draw=g_rank] g.r')].map(g => g.textContent); return rows.filter(t => /\b0$/.test(t) || /\b0,0$/.test(t)); });
  await shot('ocupante-n'); R.ocupN_issues = await ev(svgCheck);
  await set({metrica: 'vial', unidad: 'n'}); await shot('vial-n'); R.vialN = await ev(svgCheck);
  R.vialNaxis = await ev(() => { const svg = document.querySelector('[data-draw=g_serie] svg'); const sr = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter(t => t.getBoundingClientRect().right < sr.left + 60).map(t => t.textContent + '@' + Math.round(t.getBoundingClientRect().left - sr.left)); });
  await set({metrica: 'vial', unidad: 'pct'}); await shot('vial-pct'); R.vialPct = await txt();
  await set({metrica: 'involucra', unidad: 'pct'}); R.pctAxis = await ev(() => [...document.querySelectorAll('[data-draw=g_serie] svg text')].slice(0, 6).map(t => t.textContent));
  await set({metrica: 'involucra', unidad: 'ajustada', anio: 2022}); 
  // Evolution chart: Argentina label position
  R.argLabel = await ev(() => { const svg = document.querySelector('[data-draw=g_serie] svg'); const sr = svg.getBoundingClientRect(); const t = [...svg.querySelectorAll('text.cm-ar')][0]; const r = t.getBoundingClientRect(); const others = [...svg.querySelectorAll('text')].filter(x => x !== t); const ov = others.filter(o => { const b = o.getBoundingClientRect(); return Math.min(b.right, r.right) - Math.max(b.left, r.left) > 2 && Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) > 2; }).map(o => o.textContent); return {right: Math.round(r.right - sr.left), svgW: Math.round(sr.width), ov}; });
  // Evolution: line identification via touch/tap
  const paths = page.locator('[data-draw=g_serie] svg path').filter({}).all ? null : null;
  const hit = await ev(() => { const ps = [...document.querySelectorAll('[data-draw=g_serie] svg path')].filter(p => p.style.stroke === 'transparent'); return {n: ps.length}; });
  R.serieHitPaths = hit;
  // tap on a line point in the middle: find a non-Argentina path point
  const pos = await ev(() => { const ps = [...document.querySelectorAll('[data-draw=g_serie] svg path')].filter(p => p.style.stroke === 'transparent'); const p = ps[3]; const L = p.getTotalLength(); const pt = p.getPointAtLength(L * 0.5); const m = p.getScreenCTM(); return {x: m.a * pt.x + m.e, y: m.d * pt.y + m.f}; });
  await page.evaluate(() => document.querySelector('[data-draw=g_serie]').scrollIntoView({block: 'center'})); await wait();
  const pos2 = await ev(() => { const ps = [...document.querySelectorAll('[data-draw=g_serie] svg path')].filter(p => p.style.stroke === 'transparent'); const p = ps[3]; const L = p.getTotalLength(); const pt = p.getPointAtLength(L * 0.5); const m = p.getScreenCTM(); return {x: m.a * pt.x + m.e, y: m.d * pt.y + m.f}; });
  if (mobile) await page.touchscreen.tap(pos2.x, pos2.y); else await page.mouse.move(pos2.x, pos2.y);
  await wait();
  R.lineTap = await ev(() => [...document.querySelectorAll('.cm-tip')].filter(t => !t.hidden).map(t => t.innerText.replace(/\n/g, ' / ')));
  R.lineTapHighlight = await ev(() => [...document.querySelectorAll('[data-draw=g_serie] svg path')].filter(p => p.style.stroke !== 'transparent').filter(p => p.style.opacity === '1').length);
  await shot('line-tap');
  // dispatch pointer sequence emulating touch for lines
  R.touchSeq = await ev(() => { const ps = [...document.querySelectorAll('[data-draw=g_serie] svg path')].filter(p => p.style.stroke === 'transparent'); const p = ps[3]; const b = p.getBoundingClientRect(); const o = {bubbles: true, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, pointerType: 'touch', pointerId: 5, isPrimary: true}; p.dispatchEvent(new PointerEvent('pointerdown', o)); p.dispatchEvent(new PointerEvent('pointermove', o)); const tip = () => [...document.querySelectorAll('.cm-tip')].filter(t => !t.hidden).length; const a = tip(); p.dispatchEvent(new PointerEvent('pointerup', o)); p.dispatchEvent(new PointerEvent('pointerleave', o)); return {afterDown: a, afterLeave: tip()}; });
  // Rank tooltips
  R.rankTips = [];
  for (const which of ['first', 'last']) {
    const all = page.locator('[data-draw=g_rank] svg g.r > rect:last-child'); const n = await all.count();
    const loc = which === 'first' ? all.first() : all.nth(n - 1);
    await loc.scrollIntoViewIfNeeded(); await wait(); const b = await loc.boundingBox();
    const x = which === 'last' ? b.x + b.width - 4 : b.x + b.width - 4, y = b.y + b.height / 2;
    if (mobile) await page.touchscreen.tap(x, y); else await page.mouse.move(x, y);
    await wait();
    R.rankTips.push(await ev(() => [...document.querySelectorAll('.cm-tip')].filter(t => !t.hidden).map(t => { const c = t.parentElement.getBoundingClientRect(), r = t.getBoundingClientRect(); return {txt: t.innerText.replace(/\n/g, ' / '), inside: r.left >= c.left - 1 && r.right <= c.right + 1}; })));
  }
  // Tables: horizontal scroll
  R.tables = await ev(() => [...document.querySelectorAll('.cm-tw')].map(w => ({sw: w.scrollWidth, cw: w.clientWidth, scrolls: w.scrollWidth > w.clientWidth, pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth, firstRow: w.querySelector('tbody tr') && w.querySelector('tbody tr').innerText.replace(/\t/g, ' | ').slice(0, 100)})));
  await page.evaluate(() => document.querySelector('#contraste').scrollIntoView()); await wait();
  R.contraste = await ev(() => [...document.querySelectorAll('[data-draw=tb_contraste] tr')].map(tr => tr.innerText.replace(/\t/g, ' | ')));
  await shot('tables');
  // country dropdown
  await page.click('[data-reset]'); await wait();
  await page.locator('details.cm-ms summary').scrollIntoViewIfNeeded();
  await page.locator('details.cm-ms summary').click(); await wait();
  R.dd = await ev(() => { const d = document.querySelector('details.cm-ms'), pop = d.querySelector('.cm-pop'), r = pop.getBoundingClientRect(); return {l: Math.round(r.left), r: Math.round(r.right), vw: innerWidth, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, card: (() => { const c = document.querySelector('#controles').getBoundingClientRect(); return {bottom: Math.round(c.bottom), pastCard: r.bottom > c.bottom}; })(), sH: pop.scrollHeight, cH: pop.clientHeight}; });
  await shot('dd-open');
  const o = page.locator('details.cm-ms input[type=checkbox]');
  await o.nth(0).check(); await o.nth(3).check(); await ev(() => { document.querySelector('.cm-pop').scrollTop = 150; });
  await o.nth(15).check(); await wait();
  R.ddAfter = await ev(() => ({open: document.querySelector('details.cm-ms').open, st: document.querySelector('.cm-pop').scrollTop, sum: document.querySelector('details.cm-ms summary').textContent, p: dash.params().paises}));
  if (mobile) await page.touchscreen.tap(200, 5); else await page.mouse.click(640, 5);
  await wait(); R.ddClosed = await ev(() => !document.querySelector('details.cm-ms').open);
  // clicking on chart area closes?
  await page.locator('details.cm-ms summary').click(); await wait();
  await page.locator('#ranking h2').click(); await wait(); R.ddClosedByCard = await ev(() => !document.querySelector('details.cm-ms').open);
  // reset
  await page.click('[data-reset]'); await wait();
  R.reset = await ev(() => ({p: JSON.stringify(dash.params()), checked: [...document.querySelectorAll('#controles input:checked')].map(i => i.name + '=' + i.value), sel: document.querySelector('[name=anio]').value, sum: document.querySelector('details.cm-ms summary').textContent}));
  // keyboard / contrast / chips
  R.chipChecked = await ev(() => { const s = document.querySelector('.cm-chip input:checked+span'); const cs = getComputedStyle(s); return {bg: cs.backgroundColor, fg: cs.color}; });
  R.btn = await ev(() => { const b = document.querySelector('.cm-btn'); const r = b.getBoundingClientRect(); return {h: Math.round(r.height)}; });
  R.finalIssues = await ev(svgCheck);
  await shot('final');
  R.errors = await ev(() => window.__errors);
  return R;
};
