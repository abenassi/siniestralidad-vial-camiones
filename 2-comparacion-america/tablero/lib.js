// Utilidades compartidas
(function () {
  const loc = d3.formatLocale({decimal: ',', thousands: '.', grouping: [3], currency: ['$', '']});
  const CM = {fmt: loc.format(',d'), f1: loc.format(',.1f')};
  // La unidad «% de las muertes viales» no tiene sentido cuando se cuentan todas las muertes viales
  CM.opciones = function (p) {
    const metrica = ['involucra', 'ocupante', 'vial'].includes(p.metrica) ? p.metrica : 'involucra';
    let unidad = ['tasa', 'pct', 'n'].includes(p.unidad) ? p.unidad : 'tasa';
    if (metrica === 'vial' && unidad === 'pct') unidad = 'tasa';
    return {metrica, unidad, estimar: p.estimar !== 'no' && metrica !== 'vial', anio: Number(p.anio) || 2022, paises: Array.isArray(p.paises) ? p.paises : [], calidad: p.calidad};
  };
  CM.val = (v, u) => (v == null ? '—' : u === 'n' ? CM.fmt(v) : u === 'pct' ? CM.f1(v) + '%' : CM.f1(v));
  const QUE = {
    involucra: 'muertes en siniestros con camiones u ómnibus',
    ocupante: 'conductores y acompañantes de camión fallecidos',
    vial: 'muertes en siniestros viales de todo tipo',
  };
  CM.frase = function (o) {
    if (o.unidad === 'pct') return o.metrica === 'ocupante' ? 'de las muertes viales fueron conductores o acompañantes de camión' : 'de las muertes viales fueron en siniestros con camiones u ómnibus';
    return QUE[o.metrica] + (o.unidad === 'tasa' ? ' por cada millón de habitantes' : '');
  };
  CM.titulo = function (o) {
    const s = o.unidad === 'pct' ? (o.metrica === 'ocupante' ? 'Conductores y acompañantes de camión, como % de las muertes viales' : 'Muertes en siniestros con camiones u ómnibus, como % de las muertes viales') : QUE[o.metrica].charAt(0).toUpperCase() + QUE[o.metrica].slice(1) + (o.unidad === 'tasa' ? ', por millón de habitantes' : ', en cantidad');
    return s + (o.metrica === 'vial' ? '' : o.estimar ? ' (estimado)' : ' (solo casos anotados)');
  };
  CM.corta = (o) => (o.unidad === 'pct' ? 'de las muertes viales' : o.unidad === 'n' ? 'muertes' : 'por millón de habitantes') + (o.metrica === 'vial' ? '' : o.estimar ? ' (estimado)' : ' (solo casos anotados)');

  CM.msg = function (el, d) {
    if (d.status === 'ok') return true;
    el.replaceChildren();
    const p = document.createElement('div');
    p.className = 'cm-msg';
    p.textContent = d.status === 'error' ? 'No se pudieron cargar los datos.' : 'Cargando…';
    el.appendChild(p);
    return false;
  };
  CM.empty = function (el, t) {
    el.replaceChildren();
    const p = document.createElement('div');
    p.className = 'cm-msg';
    p.textContent = t || 'No hay países con datos para esta selección.';
    el.appendChild(p);
  };
  CM.tip = function (el) {
    const t = document.createElement('div');
    t.className = 'cm-tip';
    t.hidden = true;
    el.appendChild(t);
    const show = (ev, lines) => {
      t.replaceChildren(...lines.map((l, i) => { const d = document.createElement('div'); d.textContent = l; if (!i) d.style.fontWeight = '600'; return d; }));
      t.hidden = false;
      const r = el.getBoundingClientRect();
      let x = ev.clientX - r.left + 12, y = ev.clientY - r.top + 12;
      if (x + t.offsetWidth > r.width) x = Math.max(0, ev.clientX - r.left - t.offsetWidth - 12);
      if (y + t.offsetHeight > r.height) y = Math.max(0, ev.clientY - r.top - t.offsetHeight - 12);
      t.style.left = x + 'px'; t.style.top = y + 'px';
    };
    return {
      bind(sel, linesFn) {
        sel.on('pointermove', (ev, d) => { if (ev.pointerType === 'mouse') show(ev, linesFn(d, ev)); })
          .on('pointerleave', (ev) => { if (ev.pointerType === 'mouse') t.hidden = true; })
          .on('pointerdown', (ev, d) => { if (ev.pointerType !== 'mouse') show(ev, linesFn(d, ev)); });
      },
    };
  };
  document.addEventListener('pointerdown', (ev) => {
    document.querySelectorAll('.cm-chart').forEach((c) => { if (!c.contains(ev.target)) c.querySelectorAll('.cm-tip').forEach((t) => { t.hidden = true; }); });
  }, true);
  CM.measure = function (svg, labels, cls) {
    const g = svg.append('g');
    let w = 0;
    labels.forEach((s) => { w = Math.max(w, g.append('text').attr('class', cls || null).text(s).node().getComputedTextLength()); });
    g.remove();
    return w;
  };
  CM.mediana = function (vals) {
    const v = vals.slice().sort((a, b) => a - b);
    return v.length ? (v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2) : null;
  };
  window.CM = CM;
})();
