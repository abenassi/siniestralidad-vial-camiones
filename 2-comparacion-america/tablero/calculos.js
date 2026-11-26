// Cálculos
dash.calc('base', {
  title: 'Estimación por país y año',
  description: 'Reparte las muertes sin dato en la misma proporción que las que sí lo tienen. No estima si falta el dato en más del 75% de las muertes viales o si hay menos de 20 casos anotados.',
  inputs: ['oms'],
  fn: (oms) => oms.map((r) => {
    const n = (k) => Number(r[k]) || 0;
    const T = n('vial'), O = n('ocupante_pesado'), H = n('choque_con_pesado'), Z = n('sin_vehiculo'), U = n('sin_contraparte');
    const sinDato = T ? (U + Z) / T : 1;
    const N = T - Z - O;                                  // víctimas de otros vehículos, con vehículo conocido
    const puede = sinDato <= 0.75 && T > Z && N > U;
    const estOcup = puede && O >= 20 ? O * T / (T - Z) : null;
    const estInv = puede && O + H >= 20 ? (O + H * N / (N - U)) * T / (T - Z) : null;
    return {
      pais: r.pais, anio: Number(r.anio), poblacion: n('poblacion'), vial: T,
      ocupantes_de_camion: O, con_camion_u_omnibus_anotadas: O + H,
      estimado_ocupantes: estOcup, estimado_con_camion_u_omnibus: estInv,
      pct_sin_dato: Math.round(sinDato * 1000) / 10,
      registro: sinDato < 0.35 ? 'Bien' : sinDato <= 0.6 ? 'Regular' : sinDato <= 0.75 ? 'Mal' : 'No alcanza para estimar',
      nivel: sinDato < 0.35 ? 3 : sinDato <= 0.6 ? 2 : sinDato <= 0.75 ? 1 : 0,
    };
  }),
});

dash.calc('datos', {
  title: 'Valor elegido por país y año',
  description: 'Aplica lo elegido en la página: qué muertes se cuentan, cómo se miden, países y calidad mínima del registro.',
  inputs: ['base'],
  fn: (base) => {
    const o = window.CM.opciones(dash.params());
    const minNivel = o.calidad === 'buena' ? 3 : o.calidad === 'media' ? 2 : 0;
    return base.filter((r) => (!o.paises.length || o.paises.includes(r.pais)) && (o.metrica === 'vial' || r.nivel >= minNivel)).map((r) => {
      let num = o.metrica === 'vial' ? r.vial : o.metrica === 'ocupante' ? (o.estimar ? r.estimado_ocupantes : r.ocupantes_de_camion) : (o.estimar ? r.estimado_con_camion_u_omnibus : r.con_camion_u_omnibus_anotadas);
      let valor = null;
      if (num != null) {
        if (o.unidad === 'n') valor = Math.round(num);
        else if (o.unidad === 'pct') valor = r.vial ? Math.round((num / r.vial) * 1000) / 10 : null;
        else valor = r.poblacion ? Math.round((num / r.poblacion) * 1e7) / 10 : null;
      }
      return {...r, valor};
    });
  },
});

dash.calc('anio_ref', {
  title: 'Países en el año elegido',
  inputs: ['datos'],
  fn: (datos) => {
    const anio = window.CM.opciones(dash.params()).anio;
    return datos.filter((r) => r.anio === anio).sort((a, b) => (b.valor == null ? -1 : b.valor) - (a.valor == null ? -1 : a.valor));
  },
});

dash.calc('ranking', {
  title: 'Ranking del año elegido',
  description: 'Solo los países con valor para ese año.',
  inputs: ['anio_ref'],
  fn: (anio_ref) => anio_ref.filter((r) => r.valor != null).map((r, i) => ({...r, puesto: i + 1})),
});

dash.calc('resumen', {
  title: 'Argentina frente al resto',
  description: 'País típico = mediana: la mitad de los países tiene un valor más alto y la mitad uno más bajo.',
  inputs: ['ranking'],
  fn: (ranking) => {
    const ar = ranking.find((r) => r.pais === 'Argentina');
    const m = window.CM.mediana(ranking.map((r) => r.valor));
    const mediana = m == null ? null : Math.round(m * 10) / 10;
    return [{
      valor_argentina: ar ? ar.valor : null,
      puesto_argentina: ar ? ar.puesto : null,
      paises: ranking.length,
      paises_mas_altos: ar ? ranking.filter((r) => r.valor > ar.valor).length : null,
      paises_mas_bajos: ar ? ranking.filter((r) => r.valor < ar.valor).length : null,
      mediana,
      diferencia_pct: ar && mediana ? Math.abs(Math.round((ar.valor / mediana - 1) * 100)) : null,
      sentido: !ar || !mediana || ranking.length < 2 ? null : ar.valor < mediana * 0.95 ? 'menos' : ar.valor > mediana * 1.05 ? 'más' : 'igual',
    }];
  },
});

dash.calc('evolucion', {
  title: 'Argentina y el país típico, año por año',
  description: 'Mediana y mitad central (entre el 25% y el 75%) de los países con valor en cada año.',
  inputs: ['datos'],
  fn: (datos) => {
    const out = [];
    for (let a = 2008; a <= 2023; a++) {
      const f = datos.filter((r) => r.anio === a && r.valor != null);
      const v = f.map((r) => r.valor).sort((x, y) => x - y);
      const q = (p) => { if (!v.length) return null; const i = (v.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return Math.round((v[lo] + (v[hi] - v[lo]) * (i - lo)) * 10) / 10; };
      const ar = f.find((r) => r.pais === 'Argentina');
      out.push({anio: a, argentina: ar ? ar.valor : null, pais_tipico: q(0.5), franja_desde: q(0.25), franja_hasta: q(0.75), paises: v.length});
    }
    return out;
  },
});

dash.calc('contraste', {
  title: 'Estimación frente a cifras oficiales',
  description: 'Muertes en siniestros con vehículos pesados por millón de habitantes: cifra oficial de cada país, OMS con solo los casos anotados y OMS con estimación.',
  inputs: ['base', 'referencias'],
  fn: (base, referencias) => referencias.map((r) => {
    const o = base.find((x) => x.pais === r.pais && x.anio === Number(r.anio));
    const t = (num, pob) => (num == null || !pob ? null : Math.round((num / pob) * 1e7) / 10);
    return {
      clave: r.pais + '-' + r.anio, pais: r.pais, anio: Number(r.anio),
      tasa_oficial: t(Number(r.muertes), Number(r.poblacion)),
      tasa_anotada: o ? t(o.con_camion_u_omnibus_anotadas, o.poblacion) : null,
      tasa_estimada: o ? t(o.estimado_con_camion_u_omnibus, o.poblacion) : null,
    };
  }),
});
