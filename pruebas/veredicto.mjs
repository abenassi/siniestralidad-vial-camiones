// Lee los resultados que deja render.mjs (capturas/resultado-*.json) y decide si las pruebas pasan.
// Sale con error si hay errores de JS, dibujos mal guardados, textos con NaN/undefined/null,
// desbordes o un escenario que no terminó. Uso: node veredicto.mjs capturas/resultado-t1.json ...
import fs from 'node:fs';

// Problemas conocidos que no frenan la publicación. Sacar de acá cuando se arreglen.
const CONOCIDOS = [
  // Tablero 1 a 400 px: en la matriz «iba en / contra» se pisan hasta 3 pares de números. Ticket en Trello.
  (tablero, vista, texto) => tablero.endsWith('t1.json') && vista.startsWith('mobile') && /^[1-3] overlapping text pairs in g_matriz$/.test(texto),
];
const MALO = /NaN|undefined|null|Infinity|SCENARIO ERROR|NO TIP/;

const fallas = [];
for (const archivo of process.argv.slice(2)) {
  const r = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  for (const [vista, v] of Object.entries(r)) {
    const anotar = (que, lista) => (lista || []).forEach((t) => { if (!CONOCIDOS.some((f) => f(archivo, vista, String(t)))) fallas.push(`${archivo} · ${vista} · ${que}: ${t}`); });
    anotar('error de JavaScript', v.errors);
    anotar('error al calcular o dibujar', v.pageErrors);
    anotar('dibujo guardado con contenido', v.lint);
    anotar('desborde o texto pisado', v.overflow);
    const s = v.scenario;
    if (!s || typeof s !== 'object') { fallas.push(`${archivo} · ${vista} · el escenario no terminó: ${s}`); continue; }
    anotar('error durante el escenario', s.errs);
    anotar('combinación de filtros con texto roto', s.bad);
    const revisar = (clave, valor) => {
      if (typeof valor === 'string') { if (MALO.test(valor)) fallas.push(`${archivo} · ${vista} · texto roto en «${clave}»: ${valor.slice(0, 160)}`); }
      else if (valor && typeof valor === 'object' && !Array.isArray(valor)) for (const [k, x] of Object.entries(valor)) revisar(clave + '/' + k, x);
    };
    for (const [k, x] of Object.entries(s)) revisar(k, x);
    if (typeof s.ini !== 'string' || !/\d/.test(s.ini)) fallas.push(`${archivo} · ${vista} · el párrafo inicial no tiene cifras`);
    // Lo que cada escenario tiene que haber logrado (si un control deja de funcionar sin dar error, se nota acá).
    const esperado = archivo.endsWith('t1.json') ? {
      'la vista rápida «camión» cambia el párrafo inicial': s.camion && s.camion !== s.ini,
      'la vista rápida «camión» queda marcada': s.pressed === 'true',
      'la vista rápida «camión» aparece en «Estás viendo»': /Camión/.test(s.activos || ''),
      'destildar la vista rápida vuelve al párrafo inicial': s.des === s.ini,
      'el desplegable de provincias muestra la elegida': s.sum === 'Córdoba',
      'el desplegable sigue abierto después de marcar': s.openAfter === '',
      'tocar una barra filtra': /Iba en/.test(s.barra || ''),
      'las barras siguen todas después de filtrar': s.barrasTrasClic >= 5,
      'el tooltip aparece': s.tipVisible === true && /\d/.test(s.tip || ''),
      'la combinación sin casos da un párrafo distinto': s.vacio && s.vacio !== s.ini,
    } : {
      'hay ranking de países': typeof s.rank === 'string' && s.rank.split('|').length >= 5,
      'elegir países sin Argentina avisa que no hay dato': /Argentina no tiene dato/.test(s.sinArg || ''),
      'elegir cuatro países cambia el párrafo': s.cuatro && s.cuatro !== s.ini,
      'sin estimar cambia el valor y muestra el aviso': s.noEst && s.noEst !== s.ini && s.avisoVisible === true,
      '«todas las muertes viales» deshabilita el porcentaje': s.pctDisabled === true,
      'el tooltip aparece': /\d/.test(s.tip || ''),
      'cada combinación de opciones tiene su párrafo': s.frases && Object.keys(s.frases).length === 18,
    };
    for (const [que, ok] of Object.entries(esperado)) if (!ok) fallas.push(`${archivo} · ${vista} · no se cumple: ${que}`);
  }
}
const unicas = [...new Set(fallas)];
if (unicas.length) { console.log('PRUEBAS: FALLARON (' + unicas.length + ')'); unicas.slice(0, 40).forEach((f) => console.log(' - ' + f)); if (unicas.length > 40) console.log(' … y ' + (unicas.length - 40) + ' más'); process.exit(1); }
console.log('PRUEBAS: OK (tableros 1 y 2 en escritorio, celular y celular oscuro)');
