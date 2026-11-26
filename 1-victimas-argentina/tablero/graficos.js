// Dibujos
(function () {
  const AR = window.AR;
  const P = () => dash.params();
  const lista = (v) => (Array.isArray(v) ? v : []);
  const TODOS = {provincias: 'Todas', veh_victima: 'Cualquiera', via: 'Todos', tipo: 'Todos', clima: 'Cualquiera'};
  Object.keys(TODOS).forEach((n) => dash.draw('sum_' + n, (el) => {
    const l = lista(P()[n]);
    el.textContent = !l.length ? TODOS[n] : l.length <= 2 ? l.map(AR.corto).join(', ') : l.length + ' elegidos';
  }));

  function descripcion(p) {
    const out = [];
    const y0 = Number(p.anio_desde) || 2017, y1 = Number(p.anio_hasta) || 2024;
    const a0 = Math.min(y0, y1), a1 = Math.max(y0, y1);
    if (a0 !== 2017 || a1 !== 2024) out.push(a0 === a1 ? 'Año ' + a0 : a0 + '–' + a1);
    const nom = (l) => l.map(AR.corto).join(', ');
    if (lista(p.provincias).length) out.push(nom(lista(p.provincias)));
    if (lista(p.veh_victima).length) out.push('Iba en: ' + nom(lista(p.veh_victima)));
    if (lista(p.veh_hecho).length) out.push('En el siniestro: ' + (lista(p.veh_hecho).length === AR.TRABAJO.length && AR.TRABAJO.every((v) => p.veh_hecho.includes(v)) ? 'vehículos de trabajo' : nom(lista(p.veh_hecho))));
    if (lista(p.rol).length) out.push('Era: ' + nom(lista(p.rol)).toLowerCase());
    if (lista(p.via).length) out.push(nom(lista(p.via)));
    if (lista(p.tipo).length) out.push(nom(lista(p.tipo)));
    if (p.sexo) out.push(p.sexo === 'Masculino' ? 'Varones' : 'Mujeres');
    if (p.edad_desde || p.edad_hasta) {
      const [e0, e1] = p.edad_desde && p.edad_hasta ? [p.edad_desde, p.edad_hasta].sort((x, y) => AR.EDADES.indexOf(x) - AR.EDADES.indexOf(y)) : [p.edad_desde, p.edad_hasta];
      out.push('Edad: ' + (e0 && e1 ? e0 + ' a ' + e1 : e0 ? 'desde ' + e0 : 'hasta ' + e1));
    }
    if (p.franja) out.push(p.franja === 'dia' ? 'De día' : 'De noche');
    if (lista(p.clima).length) out.push('Clima: ' + nom(lista(p.clima)).toLowerCase());
    return out;
  }
  dash.draw('activos', (el) => {
    const d = descripcion(P());
    el.textContent = d.length ? 'Estás viendo: ' + d.join(' · ') : 'Sin filtros: todas las víctimas de 2017 a 2024.';
  });
  dash.draw('mas_activos', (el) => {
    const p = P();
    let n = ['rol', 'via', 'tipo', 'clima'].filter((k) => lista(p[k]).length).length + (p.sexo ? 1 : 0) + (p.franja ? 1 : 0) + (p.edad_desde || p.edad_hasta ? 1 : 0);
    el.textContent = n ? (n === 1 ? '(1 en uso)' : '(' + n + ' en uso)') : '';
  });
  dash.draw('periodo', (el) => {
    const p = P();
    const a = Number(p.anio_desde) || 2017, b = Number(p.anio_hasta) || 2024;
    el.textContent = a === b ? String(a) : Math.min(a, b) + '–' + Math.max(a, b);
  });

  const num = (name, src, field, f) => dash.draw(name, (el) => {
    const d = dash.data(src);
    const v = d.status === 'ok' && d.data && d.data[0] ? d.data[0][field] : null;
    el.textContent = v == null ? '—' : f(v);
  });
  num('t_victimas', 'resumen', 'victimas', AR.fmt);
  num('t_siniestros', 'resumen', 'siniestros', AR.fmt);
  num('t_trab', 'resumen', 'pct_vehiculo_trabajo', AR.pct);
  num('t_iban', 'resumen', 'iban_en_vehiculo_trabajo', AR.fmt);
  num('k_victimas', 'resumen', 'victimas', AR.fmt);
  num('k_siniestros', 'resumen', 'siniestros', AR.fmt);
  num('k_vxs', 'resumen', 'victimas_por_siniestro', AR.f1);
  num('k_rutas', 'resumen', 'pct_rutas', AR.pct);
  num('k_trab', 'resumen', 'pct_vehiculo_trabajo', AR.pct);
  num('k_iban', 'resumen', 'pct_iban_en_vehiculo_trabajo', AR.pct);
  num('r_rutas', 'referencia', 'pct_rutas', AR.pct);
  num('r_trab', 'referencia', 'pct_vehiculo_trabajo', AR.pct);
  num('r_iban', 'referencia', 'pct_iban_en_vehiculo_trabajo', AR.pct);

  dash.draw('g_anio', (el) => {
    const d = dash.data('por_anio');
    if (!AR.status(el, d)) return;
    AR.vbar(el, d.data.map((r) => ({k: r.anio, v: r.victimas, s: r.siniestros})), {aria: 'Barras de víctimas fatales por año'});
  });

  const toggle = (name) => (k) => {
    const l = lista(P()[name]).slice();
    const i = l.indexOf(k);
    if (i >= 0) l.splice(i, 1); else l.push(k);
    dash.setParams({[name]: l});
  };
  const bars = (draw, id, aria, param, orden) => dash.draw(draw, (el) => {
    const d = dash.data(id);
    if (!AR.status(el, d)) return;
    let rows = d.data.map((r) => ({k: r.categoria, v: r.victimas, pct: r.pct}));
    if (orden) rows = rows.sort((a, b) => orden.indexOf(a.k) - orden.indexOf(b.k));
    AR.hbar(el, rows, {aria, selected: param ? lista(P()[param]) : [], onClick: param ? toggle(param) : null});
  });
  bars('g_prov', 'por_provincia', 'Barras de víctimas fatales por provincia', 'provincias');
  bars('g_vveh', 'por_vehiculo_victima', 'Barras de víctimas según en qué iban', 'veh_victima');
  bars('g_contra', 'por_contraparte', 'Barras de víctimas según contra qué vehículo fue el siniestro', null);
  bars('g_via', 'por_via', 'Barras de víctimas por tipo de camino', 'via', AR.VIAS);
  bars('g_tipo', 'por_tipo', 'Barras de víctimas por tipo de siniestro', 'tipo');

  dash.draw('g_matriz', (el) => {
    const d = dash.data('matriz');
    if (!AR.status(el, d)) return;
    if (!d.data.length) return AR.empty(el);
    const angosto = (el.clientWidth || 320) < 560;
    const orden = (key) => { const m = new Map(); d.data.forEach((r) => m.set(r[key], (m.get(r[key]) || 0) + r.victimas)); return [...m].sort((a, b) => (a[0] === 'Otros') - (b[0] === 'Otros') || b[1] - a[1]).map((x) => x[0]); };
    let rows = orden('vehiculo_victima'), cols = orden('contraparte');
    // En pantallas angostas se muestran menos grupos y el resto se suma en «Otros»
    const recorte = (l, n) => { const sin = l.filter((x) => x !== 'Otros'); return sin.length > n ? new Set(sin.slice(0, n)) : new Set(sin); };
    const kr = recorte(rows, angosto ? 6 : 8), kc = recorte(cols, angosto ? 5 : 9);
    const idx = new Map();
    d.data.forEach((r) => {
      const k = (kr.has(r.vehiculo_victima) ? r.vehiculo_victima : 'Otros') + '|' + (kc.has(r.contraparte) ? r.contraparte : 'Otros');
      idx.set(k, (idx.get(k) || 0) + r.victimas);
    });
    const fin = (l, keep) => { const o = l.filter((x) => keep.has(x)); return l.some((x) => !keep.has(x)) ? o.concat('Otros') : o; };
    rows = fin(rows, kr); cols = fin(cols, kc);
    AR.heat(el, {
      aria: 'Tabla de colores: víctimas según en qué iban y contra qué vehículo fue el siniestro',
      rows, cols, numbers: true, rotate: true, cellH: 30,
      get: (r, c) => idx.get(r + '|' + c) || 0,
      rowLab: (r) => AR.corto(r), colLab: (c) => AR.corto(c),
      tipFn: (r, c, v) => ['Iba en: ' + AR.corto(r), 'Contra: ' + AR.corto(c), AR.fmt(v) + ' víctimas'],
    });
  });

  dash.draw('g_hora', (el) => {
    const d = dash.data('hora_dia');
    if (!AR.status(el, d)) return;
    if (!d.data.some((r) => r.victimas)) return AR.empty(el);
    const idx = new Map(d.data.map((r) => [r.dia_semana * 100 + r.hora, r.victimas]));
    AR.heat(el, {
      aria: 'Tabla de colores: víctimas por día de la semana y hora',
      rows: [1, 2, 3, 4, 5, 6, 7], cols: d3.range(24), numbers: false, rotate: false, colEvery: 3, cellH: 24,
      get: (r, c) => idx.get(r * 100 + c) || 0,
      rowLab: (r) => AR.DIAS[r - 1], colLab: (c) => c + ' h',
      tipFn: (r, c, v) => [AR.DIAS[r - 1] + ', de ' + c + ' a ' + (c + 1) + ' h', AR.fmt(v) + ' víctimas'],
    });
  });

  dash.draw('g_edad', (el) => {
    const d = dash.data('edad_sexo');
    if (!AR.status(el, d)) return;
    AR.pyramid(el, d.data.slice().reverse(), {aria: 'Barras de víctimas por edad y sexo'});
  });
})();
