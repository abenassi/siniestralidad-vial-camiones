export default async ({page, shot, name}) => {
  const R = {};
  const ev = (f, a) => page.evaluate(f, a);
  const wait = () => page.waitForTimeout(100);
  // keyboard walk
  await page.evaluate(() => document.activeElement.blur());
  const seq = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    seq.push(await ev(() => { const e = document.activeElement; const cs = getComputedStyle(e); const sp = e.nextElementSibling && e.type ? getComputedStyle(e.nextElementSibling) : null; let vis = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) ? 'outline' : null; if (!vis && sp && (sp.outlineStyle !== 'none' && parseFloat(sp.outlineWidth) > 0)) vis = 'chip-span-outline'; if (!vis && e.matches(':focus-visible')) vis = 'focus-visible-but-no-outline?'; return {el: e.tagName + (e.name ? '[' + e.name + '=' + (e.value) + ']' : '') + (e.tagName === 'BUTTON' ? ':' + e.textContent.slice(0, 15) : '') + (e.tagName==='SUMMARY' ? ':' + e.textContent.slice(0,10):''), vis, fv: e.matches(':focus-visible')}; }));
  }
  R.tabOrder = seq.map(s => s.el + ' -> ' + s.vis).join('\n');
  // Space/Enter on summary toggles; Space on focused checkbox
  await ev(() => document.querySelector('details.sv-ms summary').focus());
  await page.keyboard.press('Enter'); await wait();
  R.enterOpens = await ev(() => document.querySelector('details.sv-ms').open);
  await page.keyboard.press('Tab'); await page.keyboard.press('Space'); await wait();
  R.spaceChecks = await ev(() => dash.params().provincias);
  await page.keyboard.press('Escape'); await wait();
  R.escCloses = await ev(() => !document.querySelector('details.sv-ms').open);
  R.focusAfterEsc = await ev(() => document.activeElement.tagName);
  // Tab out of open details: does it stay open?
  await ev(() => document.querySelector('details.sv-ms summary').focus()); await page.keyboard.press('Enter');
  for (let i = 0; i < 30; i++) await page.keyboard.press('Tab');
  R.openAfterTabbingOut = await ev(() => document.querySelector('details.sv-ms').open);
  await page.click('[data-reset]'); await wait();
  // Charts keyboard: bars clickable by keyboard?
  R.barsFocusable = await ev(() => document.querySelectorAll('[data-draw=g_prov] svg [tabindex], [data-draw=g_prov] svg [role=button]').length);
  // dark contrast emulation (desktop): override vars
  await ev(() => { const s = document.documentElement.style; s.setProperty('--color-fg', '#eee'); s.setProperty('--color-fg-muted', '#aaa'); s.setProperty('--color-bg', '#1f1e1d'); s.setProperty('--color-panel', '#2a2927'); s.setProperty('--color-border-line', '#444'); s.setProperty('--cds-chart-grid', '#3a3a3a'); document.body.style.background = '#1f1e1d'; });
  await wait(); await ev(() => dash.setParams({})); await wait();
  const lum = (c) => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  const cr = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + .05) / (Math.min(A, B) + .05); };
  async function heatContrast(label) {
    const cells = await ev(() => { const out = []; document.querySelectorAll('[data-draw=g_matriz] svg').forEach((svg) => { const rects = [...svg.querySelectorAll('rect')], texts = [...svg.querySelectorAll('text.sv-cell-t')]; const panel = getComputedStyle(document.querySelector('.sv-card')).backgroundColor; texts.forEach((t) => { const tb = t.getBoundingClientRect(); const r = rects.find((r) => { const b = r.getBoundingClientRect(); return Math.abs(b.x + b.width / 2 - (tb.x + tb.width / 2)) < 3 && Math.abs(b.y + b.height / 2 - (tb.y + tb.height / 2)) < 6; }); if (r) out.push({txt: t.textContent, tfill: getComputedStyle(t).fill, rfill: getComputedStyle(r).fill, op: getComputedStyle(r).fillOpacity, panel}); }); }); return out; });
    const p = (s) => s.match(/[\d.]+/g).map(Number);
    let worst = 99, worstCell = null; const bad = [];
    for (const c of cells) { const f = p(c.rfill), t = p(c.tfill), pn = p(c.panel), o = Number(c.op); const bg = [0, 1, 2].map(i => f[i] * o + pn[i] * (1 - o)); const k = cr(t.slice(0, 3), bg); if (k < worst) { worst = k; worstCell = c; } if (k < 4.5) bad.push(+k.toFixed(2)); }
    return {n: cells.length, worst: +worst.toFixed(2), worstCell, below4_5: bad.length};
  }
  R.heatDark = await heatContrast('dark');
  await shot('dark-desktop-emul');
  await page.screenshot({path: '../shots/qa/t1-' + name + '-dark-heat.png', clip: await ev(() => { const b = document.querySelector('#matriz').getBoundingClientRect(); return {x: b.x, y: b.y + scrollY, width: b.width, height: b.height}; }), fullPage: true });
  // chips selected contrast in dark
  await ev(() => dash.setParams({veh_hecho: ['Camión'], sexo: 'Masculino'})); await wait();
  R.chipChecked = await ev(() => { const s = document.querySelector('.sv-chip input:checked+span'); const cs = getComputedStyle(s); return {bg: cs.backgroundColor, fg: cs.color}; });
  R.chipUnchecked = await ev(() => { const s = document.querySelector('.sv-chip input:not(:checked)+span'); const cs = getComputedStyle(s); return {bg: cs.backgroundColor, fg: cs.color, border: cs.borderColor}; });
  R.mutedOnPanel = cr([170, 170, 170], [42, 41, 39]);
  // light-mode heat contrast: reset vars
  await ev(() => { const s = document.documentElement.style; ['--color-fg','--color-fg-muted','--color-bg','--color-panel','--color-border-line','--cds-chart-grid'].forEach(k => s.removeProperty(k)); document.body.style.background=''; dash.resetParams(); });
  await wait();
  R.heatLight = await heatContrast('light');
  R.errors = await ev(() => window.__errors);
  return R;
};
