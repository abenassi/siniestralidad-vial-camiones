export async function audit(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth, out = [];
    if (document.documentElement.scrollWidth > W + 1) out.push('HSCROLL ' + document.documentElement.scrollWidth);
    const txt = document.querySelector('#dash-root').innerText;
    const m = txt.match(/.{0,40}(NaN|undefined|null|Infinity).{0,20}/g); if (m) out.push('BADTEXT ' + m.join(' ## '));
    document.querySelectorAll('#dash-root svg').forEach((svg) => {
      const sr = svg.getBoundingClientRect();
      const host = (svg.closest('[data-draw]') || svg).getAttribute('data-draw');
      const ts = [...svg.querySelectorAll('text')].map((t) => ({t: t.textContent, r: t.getBoundingClientRect()})).filter((x) => x.r.width);
      ts.forEach((x) => { if (x.r.right > Math.min(W, sr.right) + 3 || x.r.left < Math.max(0, sr.left) - 3) out.push('CLIP "' + x.t + '" in ' + host); });
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const a = ts[i].r, b = ts[j].r; const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ix > 2 && iy > 2) out.push('OVERLAP "' + ts[i].t + '" / "' + ts[j].t + '" in ' + host); }
    });
    // texto de celdas vs fondo
    const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const parse = (s) => { const m = s.match(/[\d.]+/g).map(Number); return m.slice(0, 3); };
    const panelBg = parse(getComputedStyle(document.querySelector('.sv-card,.cm-card')).backgroundColor);
    let worst = 99, wtxt = '';
    document.querySelectorAll('g.c').forEach((g) => {
      const t = g.querySelector('text'), r = g.querySelector('rect'); if (!t) return;
      const fill = parse(getComputedStyle(r).fill), op = Number(getComputedStyle(r).fillOpacity);
      const bg = fill.map((v, i) => v * op + panelBg[i] * (1 - op));
      const fg = parse(getComputedStyle(t).fill);
      const L1 = lum(bg), L2 = lum(fg); const cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      if (cr < worst) { worst = cr; wtxt = t.textContent + ' op=' + op.toFixed(2) + ' fg=' + fg + ' bg=' + bg.map(Math.round); }
    });
    if (worst < 99) out.push('MINCONTRAST ' + worst.toFixed(2) + ' ' + wtxt);
    return out;
  });
}
