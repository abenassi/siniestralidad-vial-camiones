// Dibujos
(function () {
  const CM = window.CM;
  const O = () => CM.opciones(dash.params());
  const res = () => { const d = dash.data('resumen'); return d.status === 'ok' && d.data && d.data[0] ? d.data[0] : null; };
  const txt = (names, f) => names.forEach((n) => dash.draw(n, (el) => { el.textContent = f(); }));

  dash.draw('sw0', (el) => { el.style.background = dash.colors[0]; });
  dash.draw('sw1', (el) => { el.style.background = dash.colors[0]; el.style.opacity = '0.35'; });
  txt(['sum_paises'], () => { const l = O().paises; return !l.length ? 'Todos' : l.length <= 2 ? l.join(', ') : l.length + ' países'; });
  txt(['t_anio', 'k_anio', 'r_anio', 'q_anio', 'tb_anio'], () => String(O().anio));
  txt(['t_unidad'], () => CM.frase(O()));
  txt(['k_unidad'], () => CM.corta(O()));
  txt(['r_que'], () => CM.titulo(O()));
  const k = (names, f, fmt) => txt(names, () => { const r = res(); return r && r[f] != null ? fmt(r[f]) : '—'; });
  k(['t_valor', 'k_valor'], 'valor_argentina', (v) => CM.val(v, O().unidad));
  k(['t_mediana', 'k_mediana'], 'mediana', (v) => CM.val(v, O().unidad));
  k(['t_dif'], 'diferencia_pct', String);
  k(['t_n', 'k_n'], 'paises', String);
  k(['t_altos'], 'paises_mas_altos', String);
  k(['t_bajos'], 'paises_mas_bajos', String);
  k(['k_puesto'], 'puesto_argentina', String);
  const comparable = () => { const r = res(); return r && r.sentido && O().unidad !== 'n' && r.paises >= 3; };
  txt(['k_dif'], () => { const r = res(); return !comparable() ? '—' : r.sentido === 'igual' ? 'Casi igual' : r.diferencia_pct + '% ' + r.sentido; });
  txt(['k_dif_sub'], () => (O().unidad === 'n' ? 'las cantidades dependen del tamaño del país; no se comparan' : !comparable() ? 'hacen falta al menos 3 países con dato' : 'menos es mejor'));
  txt(['t_ref'], () => (O().paises.length ? 'la mediana de los países elegidos' : 'el país típico de la región'));
  txt(['k_ref'], () => (O().paises.length ? 'Mediana de los países elegidos' : 'País típico de la región'));

  dash.draw('r_excl', (el) => {
    const d = dash.data('anio_ref');
    const l = d.status === 'ok' ? d.data.filter((r) => r.valor == null).map((r) => r.pais).sort() : [];
    el.textContent = l.length ? 'Sin datos suficientes para estimar en ' + O().anio + ': ' + l.join(', ') + '.' : '';
  });

  dash.draw('g_rank', (el) => {
    const d = dash.data('ranking');
    if (!CM.msg(el, d)) return;
    const rows = d.data;
    el.replaceChildren();
    if (!rows.length) return CM.empty(el);
    const o = O();
    const W = Math.max(240, el.clientWidth || 320), bh = 20, gap = 7, H = rows.length * (bh + gap);
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Ranking de países: ' + CM.titulo(o));
    const lw = CM.measure(svg, rows.map((r) => r.pais), 'cm-ar') + 12;
    const vw = CM.measure(svg, rows.map((r) => CM.val(r.valor, o.unidad)), 'cm-val') + 12;
    const x = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.valor) || 1]).range([0, Math.max(16, W - lw - vw)]);
    const tip = CM.tip(el);
    const g = svg.selectAll('g.r').data(rows).join('g').attr('class', 'r').attr('transform', (r, i) => `translate(0,${i * (bh + gap)})`);
    g.append('text').attr('class', (r) => (r.pais === 'Argentina' ? 'cm-ar' : null)).attr('x', lw - 8).attr('y', bh / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.pais);
    g.append('rect').attr('x', lw).attr('height', bh).attr('rx', 3).attr('width', (r) => Math.max(1, x(r.valor)))
      .style('fill', (r) => (r.pais === 'Argentina' ? 'var(--cds-chart-status-critical)' : dash.colors[0]))
      .style('opacity', (r) => (o.metrica !== 'vial' && r.nivel <= 1 && r.pais !== 'Argentina' ? 0.35 : 1));
    g.append('text').attr('class', 'cm-val').attr('x', (r) => lw + Math.max(1, x(r.valor)) + 6).attr('y', bh / 2).attr('dy', '0.35em').text((r) => CM.val(r.valor, o.unidad));
    const hit = g.append('rect').attr('width', W).attr('y', -gap / 2).attr('height', bh + gap).style('fill', 'transparent');
    tip.bind(hit, (r) => [r.pais + ', ' + r.anio, CM.val(r.valor, o.unidad) + ' ' + CM.corta(o), 'Registro: ' + r.registro.toLowerCase() + ' (' + CM.f1(r.pct_sin_dato) + '% sin dato)']);
  });

  dash.draw('g_serie', (el) => {
    const de = dash.data('evolucion'), dd = dash.data('datos');
    if (!CM.msg(el, de) || !CM.msg(el, dd)) return;
    el.replaceChildren();
    const o = O();
    const porPais = o.paises.length > 0;
    const series = [];
    if (porPais) d3.group(dd.data.filter((r) => r.valor != null), (r) => r.pais).forEach((rs, pais) => series.push({nombre: pais, pts: rs.map((r) => ({a: r.anio, v: r.valor})).sort((x, y) => x.a - y.a)}));
    else {
      series.push({nombre: 'País típico', gris: true, pts: de.data.filter((r) => r.pais_tipico != null).map((r) => ({a: r.anio, v: r.pais_tipico}))});
      series.push({nombre: 'Argentina', pts: de.data.filter((r) => r.argentina != null).map((r) => ({a: r.anio, v: r.argentina}))});
    }
    const todos = series.flatMap((s) => s.pts.map((p) => p.v)).concat(porPais ? [] : de.data.map((r) => r.franja_hasta).filter((v) => v != null));
    if (!todos.length) return CM.empty(el);
    const W = Math.max(240, el.clientWidth || 320), H = 250;
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Evolución anual: ' + CM.titulo(o));
    const y = d3.scaleLinear().domain([0, d3.max(todos) || 1]).nice().range([H - 22, 12]);
    const ticks = y.ticks(4);
    const ml = CM.measure(svg, ticks.map((t) => CM.val(t, o.unidad))) + 10;
    const mr = CM.measure(svg, series.map((s) => s.nombre), 'cm-ar') + 12;
    const x = d3.scaleLinear().domain([2008, 2023]).range([ml, W - mr]);
    ticks.forEach((t) => {
      svg.append('line').attr('x1', ml).attr('x2', W - mr).attr('y1', y(t)).attr('y2', y(t)).style('stroke', 'var(--cds-chart-grid)');
      svg.append('text').attr('x', ml - 6).attr('y', y(t)).attr('dy', '0.35em').attr('text-anchor', 'end').text(CM.val(t, o.unidad));
    });
    for (let a = 2008; a <= 2023; a += W < 420 ? 5 : 3) svg.append('text').attr('x', x(a)).attr('y', H - 4).attr('text-anchor', 'middle').text(a);
    if (!porPais) {
      const f = de.data.filter((r) => r.franja_desde != null);
      svg.append('path').attr('d', d3.area().x((r) => x(r.anio)).y0((r) => y(r.franja_desde)).y1((r) => y(r.franja_hasta))(f)).style('fill', 'var(--cds-chart-muted)').style('opacity', 0.25);
    }
    svg.append('line').attr('x1', x(o.anio)).attr('x2', x(o.anio)).attr('y1', 12).attr('y2', H - 22).style('stroke', 'var(--cds-chart-reference)').style('stroke-dasharray', '3 3');
    // Corta la línea donde falta un año
    const line = d3.line().x((p) => x(p.a)).y((p) => y(p.v));
    const tramos = (pts) => { const out = []; let cur = []; pts.forEach((p, i) => { if (i && p.a - pts[i - 1].a > 1) { out.push(cur); cur = []; } cur.push(p); }); if (cur.length) out.push(cur); return out; };
    const color = (s, i) => (s.nombre === 'Argentina' ? 'var(--cds-chart-status-critical)' : s.gris ? 'var(--cds-text-secondary)' : dash.colors[i % dash.colors.length]);
    const tip = CM.tip(el);
    // Etiquetas al final de cada línea, separadas para que no se pisen
    const fin = series.filter((s) => s.pts.length).map((s, i) => ({s, i, y: y(s.pts[s.pts.length - 1].v), xe: x(s.pts[s.pts.length - 1].a)})).sort((a, b) => a.y - b.y);
    for (let j = 1; j < fin.length; j++) if (fin[j].y - fin[j - 1].y < 12) fin[j].y = fin[j - 1].y + 12;
    series.forEach((s, i) => {
      tramos(s.pts).forEach((t) => {
        svg.append('path').attr('d', line(t)).style('fill', 'none').style('stroke', color(s, i)).style('stroke-width', s.nombre === 'Argentina' ? 2.5 : 1.8).style('stroke-dasharray', s.gris ? '5 3' : null);
        if (t.length === 1) svg.append('circle').attr('cx', x(t[0].a)).attr('cy', y(t[0].v)).attr('r', 2.5).style('fill', color(s, i));
      });
    });
    fin.forEach((f) => svg.append('text').attr('class', f.s.nombre === 'Argentina' ? 'cm-ar' : null).attr('x', W - mr + 6).attr('y', f.y).attr('dy', '0.35em').style('fill', f.s.gris ? null : 'var(--color-fg)').text(f.s.nombre));
    // Una franja por año para ver los valores con el mouse o el dedo
    const anios = d3.range(2008, 2024);
    const g = svg.selectAll('rect.h').data(anios).join('rect').attr('class', 'h').attr('x', (a) => x(a) - (x(2009) - x(2008)) / 2).attr('width', x(2009) - x(2008)).attr('y', 0).attr('height', H).style('fill', 'transparent');
    tip.bind(g, (a) => [String(a)].concat(series.map((s) => { const p = s.pts.find((q) => q.a === a); return s.nombre + ': ' + (p ? CM.val(p.v, o.unidad) : 'sin dato'); })).concat(porPais ? [] : (() => { const r = de.data.find((q) => q.anio === a); return r && r.paises ? ['Países con dato: ' + r.paises] : []; })()));
  });

  dash.draw('g_calidad', (el) => {
    const d = dash.data('anio_ref');
    if (!CM.msg(el, d)) return;
    el.replaceChildren();
    const rows = d.data.slice().sort((a, b) => a.pct_sin_dato - b.pct_sin_dato);
    if (!rows.length) return CM.empty(el);
    const W = Math.max(240, el.clientWidth || 320), bh = 16, gap = 6, top = 16, H = top + rows.length * (bh + gap);
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Porcentaje de muertes viales sin dato, por país');
    const lw = CM.measure(svg, rows.map((r) => r.pais), 'cm-ar') + 12;
    const x = d3.scaleLinear().domain([0, 100]).range([0, W - lw - 48]);
    [35, 60, 75].forEach((t) => {
      svg.append('line').attr('x1', lw + x(t)).attr('x2', lw + x(t)).attr('y1', top - 2).attr('y2', H).style('stroke', 'var(--cds-chart-grid)');
      svg.append('text').attr('x', lw + x(t)).attr('y', 9).attr('text-anchor', 'middle').text(W < 420 ? t : t + '%');
    });
    const g = svg.selectAll('g.r').data(rows).join('g').attr('transform', (r, i) => `translate(0,${top + i * (bh + gap)})`);
    g.append('text').attr('class', (r) => (r.pais === 'Argentina' ? 'cm-ar' : null)).attr('x', lw - 8).attr('y', bh / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.pais);
    g.append('rect').attr('x', lw).attr('height', bh).attr('rx', 3).attr('width', (r) => Math.max(1, x(r.pct_sin_dato)))
      .style('fill', (r) => (r.pais === 'Argentina' ? 'var(--cds-chart-status-critical)' : dash.colors[0])).style('opacity', (r) => (r.pais === 'Argentina' ? 1 : r.nivel >= 2 ? 1 : r.nivel === 1 ? 0.35 : 0.15));
    g.append('text').attr('class', 'cm-val').attr('x', (r) => lw + Math.max(1, x(r.pct_sin_dato)) + 6).attr('y', bh / 2).attr('dy', '0.35em').text((r) => CM.f1(r.pct_sin_dato) + '%');
    const tip = CM.tip(el);
    tip.bind(g, (r) => [r.pais, CM.f1(r.pct_sin_dato) + '% de las muertes viales sin dato', 'Registro: ' + r.registro.toLowerCase()]);
  });

  const fila = (cells, key) => { const tr = document.createElement('tr'); if (key) tr.setAttribute('data-key', key); cells.forEach((t) => { const td = document.createElement('td'); td.textContent = t; tr.appendChild(td); }); return tr; };
  dash.draw('tb_contraste', (el) => {
    const d = dash.data('contraste');
    el.replaceChildren();
    if (d.status !== 'ok') return;
    d.data.forEach((r) => el.appendChild(fila([r.pais, String(r.anio), CM.val(r.tasa_oficial, 'tasa'), CM.val(r.tasa_anotada, 'tasa'), CM.val(r.tasa_estimada, 'tasa')], r.clave)));
  });
  const uno = (name, clave, campo) => dash.draw(name, (el) => {
    const d = dash.data('contraste');
    const r = d.status === 'ok' ? d.data.find((q) => q.clave === clave) : null;
    el.textContent = r && r[campo] != null ? CM.f1(r[campo]) : '—';
  });
  uno('c_ar_oms', 'Argentina-2022', 'tasa_estimada');
  uno('c_ar_nac', 'Argentina-2022', 'tasa_oficial');
  uno('c_us_oms', 'Estados Unidos-2022', 'tasa_estimada');
  uno('c_us_nac', 'Estados Unidos-2022', 'tasa_oficial');

  dash.draw('tb_datos', (el) => {
    const d = dash.data('anio_ref');
    el.replaceChildren();
    if (d.status !== 'ok') return;
    const u = O().unidad;
    d.data.forEach((r) => el.appendChild(fila([r.pais, CM.val(r.valor, u), CM.fmt(r.vial), CM.fmt(r.con_camion_u_omnibus_anotadas), CM.fmt(r.ocupantes_de_camion), CM.f1(r.pct_sin_dato) + '%', r.registro])));
  });
})();
