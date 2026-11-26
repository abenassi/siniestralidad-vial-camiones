// Utilidades compartidas: formato argentino, filtro, tooltip y gráficos
(function () {
  const loc = d3.formatLocale({decimal: ',', thousands: '.', grouping: [3], currency: ['$', '']});
  const fmt = loc.format(',d');
  const f1 = loc.format(',.1f');
  const pct = (v) => f1(v) + '%';
  const AR = {
    fmt, f1, pct,
    TRABAJO: ['Camión', 'Colectivo', 'Micro larga distancia', 'Tractor o maquinaria', 'Ambulancia, grúa o bomberos'],
    EDADES: ['4 o menos', '5-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-39', '40-44', '45-49', '50-54', '55-59', '60-64', '65-69', '70-74', '75-79', '80-84', '85-89', '90 y más'],
    DIAS: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    VIAS: ['Ruta nacional', 'Ruta provincial', 'Autopista / autovía', 'Calle urbana', 'Sin determinar'],
    CORTO: {'Ninguno (vuelco o choque solo)': 'Ninguno', 'Micro larga distancia': 'Micro larga dist.', 'Ciudad Autónoma de Buenos Aires': 'CABA', 'Ambulancia, grúa o bomberos': 'Ambulancia / grúa', 'Tractor o maquinaria': 'Tractor / maquinaria', 'Choque con animal o carro': 'Animal o carro', 'Choque contra objeto fijo': 'Contra objeto fijo', 'Choque entre vehículos': 'Entre vehículos', 'Sin determinar': 'Sin dato', 'A pie (peatón)': 'A pie'},
  };
  AR.corto = (s) => AR.CORTO[s] || s;
  const lista = (v) => (Array.isArray(v) ? v : []);

  // El filtro de la página. "omitir" deja afuera un filtro (lo usan los gráficos donde se elige ese mismo dato).
  AR.filtrar = function (rows, p, omitir) {
    const usar = (k) => (k === omitir ? [] : lista(p[k]));
    const en = (v, l) => !l.length || l.includes(v);
    const y0 = Number(p.anio_desde) || 2017, y1 = Number(p.anio_hasta) || 2024;
    const a0 = Math.min(y0, y1), a1 = Math.max(y0, y1);
    const prov = usar('provincias'), vh = usar('veh_hecho'), vv = usar('veh_victima'), rol = usar('rol'), via = usar('via'), tipo = usar('tipo'), clima = usar('clima');
    let e0 = p.edad_desde ? AR.EDADES.indexOf(p.edad_desde) : -1, e1 = p.edad_hasta ? AR.EDADES.indexOf(p.edad_hasta) : -1;
    if (e0 >= 0 && e1 >= 0 && e0 > e1) [e0, e1] = [e1, e0];
    return rows.filter((r) => {
      const a = Number(r.anio);
      if (a < a0 || a > a1) return false;
      if (!en(r.provincia, prov) || !en(r.vehiculo_victima, vv) || !en(r.rol, rol) || !en(r.tipo_via, via) || !en(r.tipo_siniestro, tipo) || !en(r.clima, clima)) return false;
      if (vh.length) { const vs = String(r.vehiculos_hecho || '').split(';'); if (!vh.some((v) => vs.includes(v))) return false; }
      if (p.sexo && r.sexo !== p.sexo) return false;
      if (e0 >= 0 || e1 >= 0) {
        const i = AR.EDADES.indexOf(r.edad);
        if (i < 0 || (e0 >= 0 && i < e0) || (e1 >= 0 && i > e1)) return false;
      }
      if (p.franja) {
        const h = r.hora === null || r.hora === '' ? NaN : Number(r.hora);
        if (Number.isNaN(h)) return false;
        if ((p.franja === 'dia') !== (h >= 7 && h < 19)) return false;
      }
      return true;
    });
  };
  AR.contar = function (rows, campo) {
    const m = new Map();
    rows.forEach((r) => { const k = r[campo] == null || r[campo] === '' ? 'Sin determinar' : r[campo]; m.set(k, (m.get(k) || 0) + 1); });
    const n = rows.length || 1;
    return [...m].map(([k, v]) => ({categoria: k, victimas: v, pct: Math.round((v / n) * 1000) / 10})).sort((a, b) => b.victimas - a.victimas);
  };
  AR.hayFiltros = function (p) {
    return ['provincias', 'veh_hecho', 'veh_victima', 'rol', 'via', 'tipo', 'clima'].some((k) => lista(p[k]).length) || !!p.sexo || !!p.franja || !!p.edad_desde || !!p.edad_hasta;
  };

  AR.status = function (el, d) {
    if (d.status === 'ok') return true;
    el.replaceChildren();
    const p = document.createElement('div');
    p.className = 'sv-msg';
    p.textContent = d.status === 'error' ? 'No se pudieron cargar los datos.' : 'Cargando…';
    el.appendChild(p);
    return false;
  };
  AR.empty = function (el) {
    el.replaceChildren();
    const p = document.createElement('div');
    p.className = 'sv-msg';
    p.textContent = 'No hay víctimas con estos filtros.';
    el.appendChild(p);
  };

  // Tooltip: con mouse sigue al puntero; con el dedo aparece al tocar y se va al tocar afuera.
  AR.tip = function (el) {
    const t = document.createElement('div');
    t.className = 'sv-tip';
    t.hidden = true;
    el.appendChild(t);
    const show = (ev, lines) => {
      t.replaceChildren(...lines.map((l, i) => { const d = document.createElement('div'); d.textContent = l; if (i === 0) d.style.fontWeight = '600'; return d; }));
      t.hidden = false;
      const r = el.getBoundingClientRect();
      let x = ev.clientX - r.left + 12, y = ev.clientY - r.top + 12;
      const w = t.offsetWidth, h = t.offsetHeight;
      if (x + w > r.width) x = Math.max(0, ev.clientX - r.left - w - 12);
      if (y + h > r.height) y = Math.max(0, ev.clientY - r.top - h - 12);
      t.style.left = x + 'px'; t.style.top = y + 'px';
    };
    return {
      bind(sel, linesFn) {
        sel.on('pointermove', (ev, d) => { if (ev.pointerType === 'mouse') show(ev, linesFn(d)); })
          .on('pointerleave', (ev) => { if (ev.pointerType === 'mouse') t.hidden = true; })
          .on('pointerdown', (ev, d) => { if (ev.pointerType !== 'mouse') show(ev, linesFn(d)); });
      },
    };
  };
  document.addEventListener('pointerdown', (ev) => {
    document.querySelectorAll('.sv-chart').forEach((c) => { if (!c.contains(ev.target)) c.querySelectorAll('.sv-tip').forEach((t) => { t.hidden = true; }); });
  }, true);

  function measure(svg, labels, cls) {
    const g = svg.append('g');
    let w = 0;
    labels.forEach((s) => { const t = g.append('text').attr('class', cls || null).text(s); w = Math.max(w, t.node().getComputedTextLength()); });
    g.remove();
    return w;
  }

  // Barras horizontales. rows: [{k, v, pct?}]
  AR.hbar = function (el, rows, o) {
    el.replaceChildren();
    if (!rows.length) return AR.empty(el);
    const W = Math.max(240, el.clientWidth || 320);
    const bh = 20, gap = 7, H = rows.length * (bh + gap);
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', o.aria);
    const labels = rows.map((r) => AR.corto(r.k));
    const lw = measure(svg, labels) + 12;
    const vals = rows.map((r) => fmt(r.v) + (r.pct != null ? ' · ' + pct(r.pct) : ''));
    const vw = measure(svg, vals, 'sv-val') + 12;
    const x = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.v) || 1]).range([0, Math.max(16, W - lw - vw)]);
    const tip = AR.tip(el);
    const sel = o.selected || [];
    const g = svg.selectAll('g.r').data(rows).join('g').attr('class', 'r').attr('transform', (d, i) => `translate(0,${i * (bh + gap)})`);
    g.append('text').attr('x', lw - 8).attr('y', bh / 2).attr('dy', '0.35em').attr('text-anchor', 'end')
      .style('font-weight', (d) => (sel.includes(d.k) ? 600 : null)).style('fill', (d) => (sel.includes(d.k) ? 'var(--color-fg)' : null)).text((d) => AR.corto(d.k));
    g.append('rect').attr('x', lw).attr('y', 0).attr('height', bh).attr('rx', 3).attr('width', (d) => Math.max(1, x(d.v)))
      .style('fill', dash.colors[0]).style('opacity', (d) => (sel.length && !sel.includes(d.k) ? 0.3 : 1));
    g.append('text').attr('class', 'sv-val').attr('x', (d) => lw + Math.max(1, x(d.v)) + 6).attr('y', bh / 2).attr('dy', '0.35em').text((d, i) => vals[i]);
    const hit = g.append('rect').attr('x', 0).attr('y', -gap / 2).attr('width', W).attr('height', bh + gap).style('fill', 'transparent')
      .style('cursor', o.onClick ? 'pointer' : 'default')
      .on('click', (ev, d) => o.onClick && o.onClick(d.k));
    if (!o.onClick) tip.bind(hit, (d) => [d.k, fmt(d.v) + ' víctimas' + (d.pct != null ? ' (' + pct(d.pct) + ')' : '')]);
  };

  // Barras verticales por año
  AR.vbar = function (el, rows, o) {
    el.replaceChildren();
    if (!rows.some((r) => r.v)) return AR.empty(el);
    const W = Math.max(240, el.clientWidth || 320), H = 210, m = {t: 20, r: 2, b: 22, l: 2};
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', o.aria);
    const x = d3.scaleBand().domain(rows.map((r) => r.k)).range([m.l, W - m.r]).padding(0.2);
    const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.v) || 1]).range([H - m.b, m.t]);
    svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).style('stroke', 'var(--cds-chart-axis)');
    const tip = AR.tip(el);
    const g = svg.selectAll('g.b').data(rows).join('g').attr('class', 'b');
    g.append('rect').attr('x', (d) => x(d.k)).attr('width', x.bandwidth()).attr('y', (d) => y(d.v)).attr('height', (d) => y(0) - y(d.v)).attr('rx', 3).style('fill', dash.colors[0]);
    const small = x.bandwidth() < 34;
    g.append('text').attr('class', 'sv-val' + (small ? ' sv-sm' : '')).attr('x', (d) => x(d.k) + x.bandwidth() / 2).attr('y', (d) => y(d.v) - 5).attr('text-anchor', 'middle').text((d) => fmt(d.v));
    g.append('text').attr('class', small ? 'sv-sm' : null).attr('x', (d) => x(d.k) + x.bandwidth() / 2).attr('y', H - 6).attr('text-anchor', 'middle').text((d) => d.k);
    const hit = g.append('rect').attr('x', (d) => x(d.k) - (x.step() - x.bandwidth()) / 2).attr('width', x.step()).attr('y', 0).attr('height', H).style('fill', 'transparent');
    tip.bind(hit, (d) => [String(d.k), fmt(d.v) + ' víctimas', fmt(d.s) + ' siniestros']);
  };

  // Mapa de calor. o: {rows, cols, get(r,c), rowLab, colLab, numbers, rotate, tipFn, cellH, colEvery}
  AR.heat = function (el, o) {
    el.replaceChildren();
    const W = Math.max(240, el.clientWidth || 320);
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('role', 'img').attr('aria-label', o.aria);
    const lw = measure(svg, o.rows.map(o.rowLab)) + 12;
    const colLabels = o.cols.map(o.colLab);
    const top = o.rotate ? measure(svg, colLabels) * 0.72 + 16 : 18;
    const right = o.rotate ? 26 : 0;
    const cw = (W - lw - right) / o.cols.length;
    const ch = o.cellH || 24;
    const H = top + ch * o.rows.length + 2;
    svg.attr('viewBox', `0 0 ${W} ${H}`);
    let max = 0;
    o.rows.forEach((r) => o.cols.forEach((c) => { max = Math.max(max, o.get(r, c)); }));
    const op = d3.scaleSqrt().domain([0, max || 1]).range([0.06, 1]);
    const tip = AR.tip(el);
    o.rows.forEach((r, i) => {
      svg.append('text').attr('x', lw - 8).attr('y', top + i * ch + ch / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text(o.rowLab(r));
    });
    o.cols.forEach((c, j) => {
      if (o.colEvery && j % o.colEvery) return;
      const cx = lw + j * cw + cw / 2;
      const t = svg.append('text').text(colLabels[j]);
      if (o.rotate) t.attr('transform', `translate(${cx - 4},${top - 6}) rotate(-45)`).attr('text-anchor', 'start');
      else t.attr('x', cx).attr('y', top - 6).attr('text-anchor', 'middle');
    });
    const showNum = o.numbers && cw >= 30;
    const cells = [];
    o.rows.forEach((r, i) => o.cols.forEach((c, j) => cells.push({r, c, i, j, v: o.get(r, c)})));
    const g = svg.selectAll('g.c').data(cells).join('g').attr('class', 'c');
    g.append('rect').attr('x', (d) => lw + d.j * cw + 1).attr('y', (d) => top + d.i * ch + 1).attr('width', Math.max(1, cw - 2)).attr('height', ch - 2).attr('rx', 2)
      .style('fill', (d) => (d.v ? dash.colors[0] : 'var(--cds-chart-grid)')).style('fill-opacity', (d) => (d.v ? op(d.v) : 0.5));
    if (showNum) g.filter((d) => d.v > 0).append('text').attr('class', 'sv-cell-t' + (cw < 44 ? ' sv-sm' : '')).attr('x', (d) => lw + d.j * cw + cw / 2).attr('y', (d) => top + d.i * ch + ch / 2).attr('dy', '0.35em').attr('text-anchor', 'middle')
      .style('fill', (d) => (op(d.v) > 0.88 ? '#fff' : 'var(--color-fg)')).style('pointer-events', 'none').text((d) => fmt(d.v));
    tip.bind(g, (d) => o.tipFn(d.r, d.c, d.v));
  };

  // Pirámide de edad y sexo
  AR.pyramid = function (el, rows, o) {
    el.replaceChildren();
    const tot = d3.sum(rows, (r) => r.Masculino + r.Femenino);
    if (!tot) return AR.empty(el);
    const W = Math.max(240, el.clientWidth || 320), bh = 14, gap = 3;
    const H = 18 + rows.length * (bh + gap);
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', o.aria);
    const mid = 74, half = (W - mid) / 2;
    const max = d3.max(rows, (r) => Math.max(r.Masculino, r.Femenino)) || 1;
    const vw = measure(svg, [fmt(max)], 'sv-val sv-sm') + 8;
    const x = d3.scaleLinear().domain([0, max]).range([0, Math.max(10, half - vw)]);
    const tip = AR.tip(el);
    svg.append('text').attr('x', half - 4).attr('y', 10).attr('text-anchor', 'end').text('Varones');
    svg.append('text').attr('x', half + mid + 4).attr('y', 10).text('Mujeres');
    const g = svg.selectAll('g.p').data(rows).join('g').attr('class', 'p').attr('transform', (r, i) => `translate(0,${18 + i * (bh + gap)})`);
    g.append('text').attr('x', half + mid / 2).attr('y', bh / 2).attr('dy', '0.35em').attr('text-anchor', 'middle').text((r) => r.edad);
    g.append('rect').attr('x', (r) => half - x(r.Masculino)).attr('width', (r) => x(r.Masculino)).attr('height', bh).attr('rx', 2).style('fill', dash.colors[0]);
    g.append('rect').attr('x', half + mid).attr('width', (r) => x(r.Femenino)).attr('height', bh).attr('rx', 2).style('fill', dash.colors[1] || dash.colors[0]);
    g.append('text').attr('class', 'sv-val sv-sm').attr('x', (r) => half - x(r.Masculino) - 4).attr('y', bh / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => fmt(r.Masculino));
    g.append('text').attr('class', 'sv-val sv-sm').attr('x', (r) => half + mid + x(r.Femenino) + 4).attr('y', bh / 2).attr('dy', '0.35em').text((r) => fmt(r.Femenino));
    const hit = g.append('rect').attr('x', 0).attr('y', -gap / 2).attr('width', W).attr('height', bh + gap).style('fill', 'transparent');
    tip.bind(hit, (r) => [r.edad + ' años', 'Varones: ' + fmt(r.Masculino), 'Mujeres: ' + fmt(r.Femenino)]);
  };
  window.AR = AR;
})();
