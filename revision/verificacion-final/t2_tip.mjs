export default async ({page, shot, name}) => {
  const out = {};
  for (const [sel, inner] of [['g_calidad', 'g rect'], ['g_serie', 'rect.h'], ['g_rank', 'g.r rect']]) {
    const loc = page.locator(`[data-draw="${sel}"] ${inner}`).nth(sel === 'g_serie' ? 13 : 2); await loc.scrollIntoViewIfNeeded();
    const bb = await loc.boundingBox(); const x = bb.x + Math.min(bb.width / 2, 20), y = bb.y + bb.height / 2;
    if (name === 'desktop') await page.mouse.move(x, y); else await page.touchscreen.tap(x, y);
    await page.waitForTimeout(50);
    const tip = page.locator(`[data-draw="${sel}"] .cm-tip`);
    out[sel] = (await tip.isVisible()) ? (await tip.innerText()).replace(/\n/g, ' / ') : 'NOTIP';
    if (await tip.isVisible()) { const tb = await tip.boundingBox(); out[sel] += ' x=' + Math.round(tb.x) + '..' + Math.round(tb.x + tb.width); }
    // tocar afuera cierra
    if (name !== 'desktop') { await page.touchscreen.tap(5, 300); out[sel + '_closed'] = !(await tip.isVisible()); }
  }
  // tap sobre barra de provincia T1 n/a
  await page.evaluate(() => dash.setParams({paises: ['Argentina','Brasil','Canadá','Chile','Colombia','Cuba','Estados Unidos','Paraguay']}));
  const l = page.locator('#evolucion'); await l.scrollIntoViewIfNeeded(); await l.screenshot({path: '/home/claude/shots/verif/t2t-' + name + '-ev8.png'});
  return out;
};
