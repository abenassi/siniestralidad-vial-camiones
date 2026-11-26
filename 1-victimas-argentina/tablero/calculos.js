// Cálculos: el filtro y los totales que muestra la página
dash.calc('filtradas', {
  title: 'Víctimas con los filtros aplicados',
  description: 'Filas de la base que cumplen todos los filtros elegidos en la página.',
  inputs: ['victimas'],
  fn: (victimas) => window.AR.filtrar(victimas, dash.params()),
});

function svResumen(rows) {
  const TRABAJO = window.AR.TRABAJO;
  const n = rows.length;
  const hechos = new Set(rows.map((r) => r.id_hecho)).size;
  const cuenta = (f) => rows.filter(f).length;
  const share = (k) => (n ? Math.round((k / n) * 1000) / 10 : null);
  const iban = cuenta((r) => TRABAJO.includes(r.vehiculo_victima));
  return [{
    victimas: n,
    siniestros: hechos,
    victimas_por_siniestro: hechos ? Math.round((n / hechos) * 10) / 10 : null,
    pct_rutas: share(cuenta((r) => ['Ruta nacional', 'Ruta provincial', 'Autopista / autovía'].includes(r.tipo_via))),
    pct_vehiculo_trabajo: share(cuenta((r) => r.vehiculo_profesional === 'Sí')),
    iban_en_vehiculo_trabajo: iban,
    pct_iban_en_vehiculo_trabajo: share(iban),
  }];
}
window.svResumen = svResumen;

dash.calc('resumen', {
  title: 'Indicadores principales',
  description: 'Totales y porcentajes de las víctimas filtradas. Vehículos de trabajo: camión, colectivo, micro, tractor o maquinaria, y ambulancia, grúa o bomberos.',
  inputs: ['filtradas'],
  fn: (filtradas) => window.svResumen(filtradas),
});

dash.calc('referencia', {
  title: 'Todo el país, mismos años',
  description: 'Los mismos indicadores sin ningún filtro salvo los años, para comparar.',
  inputs: ['victimas'],
  fn: (victimas) => {
    const p = dash.params();
    return window.svResumen(window.AR.filtrar(victimas, {anio_desde: p.anio_desde, anio_hasta: p.anio_hasta}));
  },
});

dash.calc('por_anio', {
  title: 'Víctimas y siniestros por año',
  inputs: ['filtradas'],
  fn: (filtradas) => {
    const p = dash.params();
    const y0 = Number(p.anio_desde) || 2017, y1 = Number(p.anio_hasta) || 2024;
    const out = [];
    for (let a = Math.min(y0, y1); a <= Math.max(y0, y1); a++) {
      const f = filtradas.filter((r) => Number(r.anio) === a);
      out.push({anio: a, victimas: f.length, siniestros: new Set(f.map((r) => r.id_hecho)).size});
    }
    return out;
  },
});

dash.calc('por_provincia', {
  title: 'Víctimas por provincia',
  description: 'Con todos los filtros salvo el de provincia, para poder comparar provincias entre sí.',
  inputs: ['victimas'],
  fn: (victimas) => window.AR.contar(window.AR.filtrar(victimas, dash.params(), 'provincias'), 'provincia'),
});
dash.calc('por_vehiculo_victima', {
  title: 'Víctimas según en qué iban',
  description: 'Con todos los filtros salvo el de vehículo de la víctima.',
  inputs: ['victimas'],
  fn: (victimas) => window.AR.contar(window.AR.filtrar(victimas, dash.params(), 'veh_victima'), 'vehiculo_victima'),
});
dash.calc('por_via', {
  title: 'Víctimas por tipo de camino',
  description: 'Con todos los filtros salvo el de tipo de camino.',
  inputs: ['victimas'],
  fn: (victimas) => window.AR.contar(window.AR.filtrar(victimas, dash.params(), 'via'), 'tipo_via'),
});
dash.calc('por_tipo', {
  title: 'Víctimas por tipo de siniestro',
  description: 'Con todos los filtros salvo el de tipo de siniestro.',
  inputs: ['victimas'],
  fn: (victimas) => window.AR.contar(window.AR.filtrar(victimas, dash.params(), 'tipo'), 'tipo_siniestro'),
});

dash.calc('por_contraparte', {
  title: 'Víctimas según contra qué vehículo fue el siniestro',
  description: 'Vehículo de la otra persona imputada. Cada víctima cuenta una vez por cada tipo de vehículo distinto.',
  inputs: ['filtradas'],
  fn: (filtradas) => {
    const m = new Map();
    filtradas.forEach((r) => String(r.vehiculo_contraparte || 'Sin dato').split(';').forEach((k) => m.set(k, (m.get(k) || 0) + 1)));
    const n = filtradas.length || 1;
    return [...m].map(([k, v]) => ({categoria: k, victimas: v, pct: Math.round((v / n) * 1000) / 10})).sort((a, b) => b.victimas - a.victimas);
  },
});

dash.calc('matriz', {
  title: 'Víctimas según en qué iban y contra qué vehículo',
  description: 'Hasta 8 vehículos de víctima y 9 del otro lado; el resto se agrupa en «Otros».',
  inputs: ['filtradas'],
  fn: (filtradas) => {
    const pares = [];
    filtradas.forEach((r) => String(r.vehiculo_contraparte || 'Sin dato').split(';').forEach((c) => pares.push([r.vehiculo_victima || 'Sin determinar', c])));
    const top = (i, n) => {
      const m = new Map();
      pares.forEach((p) => m.set(p[i], (m.get(p[i]) || 0) + 1));
      return new Set([...m].sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]));
    };
    const tv = top(0, 8), tc = top(1, 9);
    const m = new Map();
    pares.forEach(([v, c]) => {
      const k = (tv.has(v) ? v : 'Otros') + '|' + (tc.has(c) ? c : 'Otros');
      m.set(k, (m.get(k) || 0) + 1);
    });
    return [...m].map(([k, n]) => { const [v, c] = k.split('|'); return {vehiculo_victima: v, contraparte: c, victimas: n}; });
  },
});

dash.calc('hora_dia', {
  title: 'Víctimas por día de la semana y hora',
  description: 'Día 1 = lunes. No incluye víctimas sin fecha.',
  inputs: ['filtradas'],
  fn: (filtradas) => {
    const m = new Map();
    filtradas.forEach((r) => {
      const d = Number(r.dia_semana), h = Number(r.hora);
      if (!d || r.hora === null || r.hora === '' || Number.isNaN(h)) return;
      m.set(d * 100 + h, (m.get(d * 100 + h) || 0) + 1);
    });
    const out = [];
    for (let d = 1; d <= 7; d++) for (let h = 0; h < 24; h++) out.push({dia_semana: d, hora: h, victimas: m.get(d * 100 + h) || 0});
    return out;
  },
});

dash.calc('edad_sexo', {
  title: 'Víctimas por edad y sexo',
  inputs: ['filtradas'],
  fn: (filtradas) => window.AR.EDADES.map((e) => {
    const f = filtradas.filter((r) => r.edad === e);
    return {edad: e, Masculino: f.filter((r) => r.sexo === 'Masculino').length, Femenino: f.filter((r) => r.sexo === 'Femenino').length};
  }),
});
