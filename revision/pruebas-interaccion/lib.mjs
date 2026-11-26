export const svgCheck = () => {
  const W = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > W + 1) out.push('PAGE scrolls horizontally ' + document.documentElement.scrollWidth + '>' + W);
  document.querySelectorAll('#dash-root svg').forEach((svg) => {
    const sr = svg.getBoundingClientRect(), dn = (svg.closest('[data-draw]') || svg).getAttribute('data-draw');
    const ts = [...svg.querySelectorAll('text')].map((t) => ({t: t.textContent, r: t.getBoundingClientRect()})).filter((x) => x.r.width);
    ts.forEach((x) => { if (x.r.right > Math.min(W, sr.right) + 3 || x.r.left < sr.left - 3) out.push('clipped "' + x.t + '" in ' + dn); });
    let ov = [];
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const a = ts[i].r, b = ts[j].r; const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ix > 3 && iy > 3) ov.push(ts[i].t + '/' + ts[j].t); }
    if (ov.length) out.push(ov.length + ' overlaps in ' + dn + ': ' + ov.slice(0, 3).join(', '));
  });
  document.querySelectorAll('.sv-tip,.cm-tip').forEach((t) => { if (!t.hidden) { const c = t.parentElement.getBoundingClientRect(), r = t.getBoundingClientRect(); if (r.right > c.right + 1 || r.left < c.left - 1 || r.bottom > c.bottom + 1) out.push('tip outside card: ' + t.textContent); } });
  return out;
};
export const badText = () => {
  const bad = [];
  document.querySelectorAll('#dash-root').forEach((root) => {
    const txt = root.innerText;
    const m = txt.match(/NaN|undefined|Infinity|null|\[object/g); if (m) bad.push(...m);
  });
  return bad;
};
export const lead = () => document.querySelector('#resumen-texto').innerText.replace(/\s+/g, ' ');
export const small = () => [...document.querySelectorAll('#dash-root button, #dash-root select, #dash-root summary, #dash-root .sv-chip span, #dash-root .cm-chip span, #dash-root .sv-opt, #dash-root .cm-opt, #dash-root a')].map((e) => { const r = e.getBoundingClientRect(); return {t: (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30), cls: e.className || e.tagName, h: Math.round(r.height), w: Math.round(r.width)}; }).filter((x) => x.h && x.h < 32);
