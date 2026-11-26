import json, math, sys
import pandas as pd
df = pd.read_csv('/home/claude/out/victimas_fatales_sat_2017_2024.csv', dtype=str, keep_default_na=False)
EDADES=['4 o menos','5-9','10-14','15-19','20-24','25-29','30-34','35-39','40-44','45-49','50-54','55-59','60-64','65-69','70-74','75-79','80-84','85-89','90 y más']
TRAB=["Camión","Colectivo","Micro larga distancia","Tractor o maquinaria","Ambulancia, grúa o bomberos"]
def r1(x): return math.floor(x*10+0.5)/10
def pct(k,n): return math.floor(k/n*1000+0.5)/10 if n else None
df['anio_i']=df.anio.astype(int)
df['hora_f']=pd.to_numeric(df.hora,errors='coerce')
df['vh']=df.vehiculos_hecho.str.split(';')
def filt(p, omit=None):
    d=df
    y0=int(p.get('anio_desde',2017)); y1=int(p.get('anio_hasta',2024)); a0,a1=min(y0,y1),max(y0,y1)
    m=(d.anio_i>=a0)&(d.anio_i<=a1)
    for k,col in [('provincias','provincia'),('veh_victima','vehiculo_victima'),('rol','rol'),('via','tipo_via'),('tipo','tipo_siniestro'),('clima','clima')]:
        l=p.get(k,[])
        if k==omit: l=[]
        if l: m&=d[col].isin(l)
    l=p.get('veh_hecho',[])
    if l and omit!='veh_hecho': m&=d.vh.map(lambda s: any(v in s for v in l))
    if p.get('sexo'): m&=d.sexo==p['sexo']
    e0=p.get('edad_desde',''); e1=p.get('edad_hasta','')
    if e0 or e1:
        i0=EDADES.index(e0) if e0 else None; i1=EDADES.index(e1) if e1 else None
        if i0 is not None and i1 is not None and i0>i1: i0,i1=i1,i0
        idx=d.edad.map(lambda e: EDADES.index(e) if e in EDADES else -1)
        mm=idx>=0
        if i0 is not None: mm&=idx>=i0
        if i1 is not None: mm&=idx<=i1
        m&=mm
    fr=p.get('franja','')
    if fr:
        h=d.hora_f
        dia=(h>=7)&(h<19)
        m&=h.notna()&(dia if fr=='dia' else ~dia)
    return d[m]
def resumen(f):
    n=len(f); hs=f.id_hecho.nunique()
    iban=f.vehiculo_victima.isin(TRAB).sum()
    return dict(victimas=n,siniestros=hs,victimas_por_siniestro=r1(n/hs) if hs else None,
      pct_rutas=pct(f.tipo_via.isin(['Ruta nacional','Ruta provincial','Autopista / autovía']).sum(),n),
      pct_vehiculo_trabajo=pct((f.vehiculo_profesional=='Sí').sum(),n),
      iban_en_vehiculo_trabajo=int(iban), pct_iban_en_vehiculo_trabajo=pct(iban,n))
def contar(f,col):
    vc=f[col].replace('', 'Sin determinar').value_counts()
    n=len(f) or 1
    return {k:[int(v),pct(v,n) if len(f) else math.floor(v*1000+.5)/10] for k,v in vc.items()}
out={}
for name,p in json.load(open('t1_scen.json')).items():
    f=filt(p)
    y0=int(p.get('anio_desde',2017)); y1=int(p.get('anio_hasta',2024))
    o={'resumen':resumen(f),'referencia':resumen(filt({'anio_desde':y0,'anio_hasta':y1}))}
    o['por_anio']={a:[int((f.anio_i==a).sum()), int(f[f.anio_i==a].id_hecho.nunique())] for a in range(min(y0,y1),max(y0,y1)+1)}
    cp={}
    for s in f.vehiculo_contraparte.replace('','Sin dato'):
        for k in s.split(';'): cp[k]=cp.get(k,0)+1
    o['por_contraparte']={k:[v,pct(v,len(f) or 1)] for k,v in cp.items()}
    pares=[(v or 'Sin determinar',c) for v,s in zip(f.vehiculo_victima,f.vehiculo_contraparte.replace('','Sin dato')) for c in s.split(';')]
    from collections import Counter
    cv=Counter(a for a,b in pares); cc=Counter(b for a,b in pares)
    tv={k for k,_ in sorted(cv.items(),key=lambda x:-x[1])[:8]}; tc={k for k,_ in sorted(cc.items(),key=lambda x:-x[1])[:9]}
    mx=Counter(((a if a in tv else 'Otros')+'|'+(b if b in tc else 'Otros')) for a,b in pares)
    o['matriz']=dict(mx); o['_matriz_ties']=[sorted(cv.values(),reverse=True)[7:9], sorted(cc.values(),reverse=True)[8:10]]
    g=f[(f.dia_semana!='')&f.hora_f.notna()]
    hd=Counter(zip(g.dia_semana.astype(float).astype(int),g.hora_f.astype(int)))
    o['hora_dia']={f'{d}-{h}':hd.get((d,h),0) for d in range(1,8) for h in range(24)}
    o['edad_sexo']={e:[int(((f.edad==e)&(f.sexo=='Masculino')).sum()),int(((f.edad==e)&(f.sexo=='Femenino')).sum())] for e in EDADES}
    for cid,om,col in [('por_provincia','provincias','provincia'),('por_vehiculo_victima','veh_victima','vehiculo_victima'),('por_via','via','tipo_via'),('por_tipo','tipo','tipo_siniestro')]:
        o[cid]=contar(filt(p,om),col)
    out[name]=o
json.dump(out,open('t1_py.json','w'),ensure_ascii=False,default=int)
print('ok')
