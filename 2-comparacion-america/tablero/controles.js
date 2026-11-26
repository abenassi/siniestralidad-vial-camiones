// Controles
(function () {
  const CM = window.CM;
  const root = document.querySelector('.cm') || document;
  const inputs = () => [...root.querySelectorAll('#controles input, #controles select')];
  const INI = {anio: 2022, metrica: 'involucra', unidad: 'tasa', estimar: 'si', calidad: 'todas'};
  function sync() {
    const p = dash.params();
    const o = CM.opciones(p);
    const ver = {metrica: o.metrica, unidad: o.unidad, estimar: p.estimar === 'no' ? 'no' : 'si', calidad: ['media', 'buena'].includes(p.calidad) ? p.calidad : 'todas'};
    inputs().forEach((el) => {
      if (el.type === 'checkbox') el.checked = o.paises.includes(el.value);
      else if (el.type === 'radio') {
        el.checked = ver[el.name] === el.value;
        el.disabled = o.metrica === 'vial' && ((el.name === 'unidad' && el.value === 'pct') || el.name === 'estimar' || el.name === 'calidad');
      } else if (el !== document.activeElement) el.value = String(o.anio);
    });
    const cambiado = o.paises.length || Object.keys(INI).some((k) => String(p[k] ?? INI[k]) !== String(INI[k]));
    root.querySelectorAll('[data-reset]').forEach((b) => { b.hidden = !cambiado; });
    root.querySelectorAll('#aviso-sin-estimar').forEach((a) => { a.hidden = !(p.estimar === 'no' && o.metrica !== 'vial'); });
    root.querySelectorAll('[data-solo]').forEach((s) => { s.hidden = s.getAttribute('data-solo') !== o.metrica + '-' + o.unidad || !o.estimar || o.anio !== 2022 || (o.paises.length > 0 && !o.paises.includes('Estados Unidos')) || ['media', 'buena'].includes(p.calidad); });
    root.querySelectorAll('[data-novial]').forEach((s) => { s.hidden = o.metrica === 'vial'; });
    root.querySelectorAll('[data-frase-ev]').forEach((s) => { s.hidden = s.getAttribute('data-frase-ev') !== (o.paises.length ? 'paises' : 'region'); });
    const d = dash.data('resumen');
    const r = d.status === 'ok' && d.data && d.data[0] ? d.data[0] : null;
    // No se compara con la mediana cuando son cantidades absolutas ni cuando hay menos de 3 países
    const comparar = r && r.sentido && o.unidad !== 'n' && r.paises >= 3;
    const modo = !r ? 'solo' : r.valor_argentina == null ? 'sinarg' : !comparar ? 'solo' : r.sentido === 'menos' ? 'menos' : r.sentido === 'más' ? 'mas' : 'igual';
    root.querySelectorAll('[data-frase]').forEach((s) => { s.hidden = !s.getAttribute('data-frase').split(' ').includes(modo); });
  }
  inputs().forEach((el) => el.addEventListener('change', () => {
    if (el.type === 'checkbox') dash.setParams({paises: [...root.querySelectorAll('#controles input[name="paises"]')].filter((i) => i.checked).map((i) => i.value)});
    else if (el.hasAttribute('data-num')) dash.setParams({anio: Number(el.value)});
    else if (el.name === 'metrica' && el.value === 'vial' && dash.params().unidad === 'pct') dash.setParams({metrica: 'vial', unidad: 'tasa'});
    else dash.setParams({[el.name]: el.value});
  }));
  root.querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', () => dash.resetParams()));
  const cerrar = (salvo) => root.querySelectorAll('details.cm-ms[open]').forEach((d) => { if (d !== salvo) d.open = false; });
  document.addEventListener('click', (ev) => cerrar(ev.target.closest ? ev.target.closest('details.cm-ms') : null));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrar(null); });
  dash.onData(sync);
})();
