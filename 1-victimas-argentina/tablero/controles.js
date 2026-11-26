// Controles: escuchan los cambios y reflejan el estado de los filtros
(function () {
  const AR = window.AR;
  const root = document.querySelector('.sv') || document;
  const inputs = () => [...root.querySelectorAll('#filtros input, #filtros select')];
  const base = {provincias: [], veh_hecho: [], veh_victima: [], rol: [], via: [], tipo: [], clima: [], sexo: '', edad_desde: '', edad_hasta: '', franja: ''};
  const presets = {
    camion: {veh_hecho: ['Camión']},
    chofer_camion: {veh_victima: ['Camión'], rol: ['Conductor']},
    pasajeros: {veh_hecho: ['Colectivo', 'Micro larga distancia']},
    prof: {veh_hecho: AR.TRABAJO},
  };
  const igual = (a, b) => (Array.isArray(b) ? Array.isArray(a) && a.length === b.length && b.every((x) => a.includes(x)) : String(a ?? '') === String(b ?? ''));

  function sync() {
    const p = dash.params();
    inputs().forEach((el) => {
      if (el === document.activeElement && el.tagName === 'SELECT') return;
      const v = p[el.name];
      if (el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value);
      else if (el.type === 'radio') el.checked = String(v ?? '') === el.value;
      else el.value = String(v ?? (el.name === 'anio_desde' ? 2017 : el.name === 'anio_hasta' ? 2024 : ''));
    });
    root.querySelectorAll('[data-preset]').forEach((b) => {
      const want = Object.assign({}, base, presets[b.getAttribute('data-preset')]);
      const on = Object.keys(want).every((k) => igual(p[k], want[k]));
      b.classList.toggle('sv-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const hay = AR.hayFiltros(p) || (Number(p.anio_desde) || 2017) !== 2017 || (Number(p.anio_hasta) || 2024) !== 2024;
    root.querySelectorAll('[data-reset]').forEach((b) => { b.hidden = !hay; });
    root.querySelectorAll('[data-ref]').forEach((s) => { s.hidden = !AR.hayFiltros(p); });
    // Frases del resumen según el resultado
    const d = dash.data('resumen');
    const r = d.status === 'ok' && d.data && d.data[0] ? d.data[0] : null;
    const modo = !r ? 'general' : r.victimas === 0 ? 'vacio' : r.iban_en_vehiculo_trabajo === r.victimas ? 'solo' : r.pct_vehiculo_trabajo === 100 ? (r.iban_en_vehiculo_trabajo === 0 ? 'ninguna' : 'trabajo') : r.pct_vehiculo_trabajo === 0 ? 'cero' : 'general';
    root.querySelectorAll('[data-frase]').forEach((s) => { s.hidden = s.getAttribute('data-frase') !== modo; });
  }

  inputs().forEach((el) => {
    el.addEventListener('change', () => {
      const n = el.name;
      if (el.type === 'checkbox') dash.setParams({[n]: [...root.querySelectorAll(`#filtros input[name="${n}"]`)].filter((i) => i.checked).map((i) => i.value)});
      else if (el.hasAttribute('data-num')) dash.setParams({[n]: Number(el.value)});
      else dash.setParams({[n]: el.value});
    });
  });
  root.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    const p = dash.params();
    const activo = b.getAttribute('aria-pressed') === 'true';
    dash.setParams(Object.assign({}, base, {anio_desde: p.anio_desde ?? 2017, anio_hasta: p.anio_hasta ?? 2024}, activo ? {} : presets[b.getAttribute('data-preset')]));
  }));
  root.querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', () => dash.resetParams()));

  // Cerrar los desplegables al tocar afuera o con Escape
  const cerrar = (salvo) => root.querySelectorAll('details.sv-ms[open]').forEach((d) => { if (d !== salvo) d.open = false; });
  document.addEventListener('click', (ev) => cerrar(ev.target.closest ? ev.target.closest('details.sv-ms') : null));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrar(null); });

  dash.onData(sync);
})();
