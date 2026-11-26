import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire('/home/claude/test/package.json');
const Papa = require('papaparse');
const html = fs.readFileSync('/home/claude/page/index.html','utf8');
const rows = Papa.parse(fs.readFileSync('/home/claude/out/victimas_fatales_sat_2017_2024.csv','utf8'),{header:true,skipEmptyLines:true}).data
  .map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v===''?null:v])));
const calcs={}; let params={};
const defaults={anio_desde:2017,anio_hasta:2024,provincias:[],veh_hecho:[],veh_victima:[],rol:[],via:[],tipo:[],clima:[],sexo:'',edad_desde:'',edad_hasta:'',franja:''};
globalThis.window=globalThis;
globalThis.dash={calc:(id,o)=>{calcs[id]=o;},params:()=>({...params})};
const s=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(x=>x.includes("dash.calc('filtradas'"));
eval(s);
const combos=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const out=combos.map(c=>{params={...defaults,...c}; const f=calcs.filtradas.fn(rows); const r=calcs.resumen.fn(f)[0]; return {n:f.length,h:r.siniestros,prof:r.pct_profesional,rutas:r.pct_rutas,cond:r.pct_conductores, ids:null};});
console.log(JSON.stringify(out));
