import {svgCheck} from './lib.mjs';
export default async ({page, shot, name}) => {
  const R = {};
  const mobile = name !== 'desktop';
  const ev = (f, a) => page.evaluate(f, a);
  const wait = () => page.waitForTimeout(100);
  const pt = async (loc, dx = 30) => { await loc.scrollIntoViewIfNeeded(); await wait(); const b = await loc.boundingBox(); return {x: b.x + Math.min(dx, b.width / 2), y: b.y + b.height / 2, b}; };
  const act = async (p) => { if (mobile) await page.touchscreen.tap(p.x, p.y); else { await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.up(); } await wait(); };
  R.bars = {};
  for (const [draw, param, idx] of [['g_prov', 'provincias', 1], ['g_vveh', 'veh_victima', 0], ['g_via', 'via', 1], ['g_tipo', 'tipo', 2]]) {
    const loc = page.locator(`[data-draw=${draw}] g.r > rect:last-child`).nth(idx);
    let p = await pt(loc); await act(p);
    const a = await ev(([param, draw]) => ({v: dash.params()[param], checked: [...document.querySelectorAll(`input[name=${param}]:checked`)].map(i => i.value), op: [...document.querySelectorAll(`[data-draw=${draw}] g.r`)].map(g => g.querySelector('rect').style.opacity).slice(0, 4), sums: [...document.querySelectorAll('details.sv-ms summary')].map(s => s.textContent), tipVisible: [...document.querySelectorAll('.sv-tip')].filter(t => !t.hidden).map(t => t.textContent)}), [param, draw]);
    if (draw === 'g_prov') await shot('bar1');
    p = await pt(page.locator(`[data-draw=${draw}] g.r > rect:last-child`).first()); await act(p);
    const b = await ev((param) => dash.params()[param], param);
    R.bars[draw] = {afterClick: a, afterSecond: b};
  }
  await page.click('[data-reset]'); await wait();
  // Tooltips
  R.tips = {};
  const tipInfo = () => ev(() => [...document.querySelectorAll('.sv-tip')].filter(t => !t.hidden).map(t => { const c = t.parentElement.getBoundingClientRect(), r = t.getBoundingClientRect(); return {txt: t.innerText.replace(/\n/g, ' / '), inside: r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= c.top - 1 && r.bottom <= c.bottom + 1, r: [Math.round(r.left), Math.round(r.right)], c: [Math.round(c.left), Math.round(c.right)]}; }));
  const targets = {g_anio: 'g > rect:last-child', g_prov: 'g.r > rect:last-child', g_vveh: 'g.r > rect:last-child', g_contra: 'g.r > rect:last-child', g_matriz: 'rect', g_hora: 'rect', g_edad: 'rect:last-of-type', g_via: 'g.r > rect:last-child', g_tipo: 'g.r > rect:last-child'};
  for (const [draw, sel] of Object.entries(targets)) {
    const all = page.locator(`[data-draw=${draw}] svg ${sel}`);
    const n = await all.count(); R.tips[draw+'-count']=n; R.tips[draw+'-params']=await ev(()=>JSON.stringify(dash.params()).slice(0,200));
    // pick near right edge element for overflow; also the first
    for (const which of ['first', 'last']) {
      const loc = which === 'first' ? all.first() : all.nth(n - 1);
      try { await loc.scrollIntoViewIfNeeded({timeout: 3000}); } catch (e) { R.tips[draw+'-'+which+'-ERR'] = 'cannot locate n='+n; continue; } await wait();
      const b = await loc.boundingBox();
      const x = which === 'last' ? b.x + b.width - 4 : b.x + 4, y = b.y + b.height / 2;
      if (mobile) await page.touchscreen.tap(x, y); else await page.mouse.move(x, y);
      await page.waitForTimeout(80);
      const t = await tipInfo();
      R.tips[draw + '-' + which] = t;
      if (which === 'last' && mobile) {
        // tap elsewhere: blank area of page
        await page.touchscreen.tap(5, Math.max(5, y - 100)); await wait();
        R.tips[draw + '-after-tap-elsewhere'] = await tipInfo();
      }
      if (!mobile) { await page.mouse.move(2, 2); await wait(); }
    }
  }
  // a tap with touch: does a long-press/hold show it? Use dispatch of pointer events to emulate touch pointer sequence
  const loc = page.locator('[data-draw=g_anio] svg g.b > rect:last-child').nth(3);
  await loc.scrollIntoViewIfNeeded();
  const seq = await ev(() => { const r = document.querySelectorAll('[data-draw=g_anio] svg g.b > rect:last-child')[3]; const b = r.getBoundingClientRect(); const o = {bubbles: true, clientX: b.x + 5, clientY: b.y + 50, pointerType: 'touch', pointerId: 7, isPrimary: true}; const log = []; r.addEventListener('pointermove', () => log.push('move')); const tip = () => !document.querySelector('[data-draw=g_anio] .sv-tip').hidden; r.dispatchEvent(new PointerEvent('pointerdown', o)); r.dispatchEvent(new PointerEvent('pointermove', o)); const afterMove = tip(); r.dispatchEvent(new PointerEvent('pointerup', o)); r.dispatchEvent(new PointerEvent('pointerleave', o)); return {afterMove, afterLeave: tip()}; });
  R.touchSeq = seq;
  // chart-level svg check after bar select (opacity)
  await page.click('[data-reset]'); await wait();
  R.errors = await ev(() => window.__errors);
  return R;
};
