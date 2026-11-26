import pandas as pd, json, subprocess
v=pd.read_pickle('/home/claude/audit/v.pkl')  # raw victims + prof/cam
df=pd.read_pickle('/home/claude/dl/sat.pkl'); i=df[df.tipo_persona=='Imputado']
E=['4 o menos','5-9','10-14','15-19','20-24','25-29','30-34','35-39','40-44','45-49','50-54','55-59','60-64','65-69','70-74','75-79','80-84','85-89','90 y más']
VMAP={'Tractor':'Maquinaria / tractor','Maquinaria':'Maquinaria / tractor','Acoplado':'Maquinaria / tractor','Ambulancia':'Servicio / emergencia','Grúa':'Servicio / emergencia','Autobomba':'Servicio / emergencia','Tracción a sangre':'Otro','Cuatriciclo / Triciclo':'Otro','Cuatriciclo-Triciclo':'Otro','Arenero/Karting/Buggy':'Otro'}
def mv(x,cl=None):
    if x in ('Sin vehiculo','Sin vehículo','No corresponde'): return 'A pie (peatón)' if cl=='Peatón' else 'Sin determinar'
    return VMAP.get(x,x)
v['vv']=[mv(a,b) for a,b in zip(v.victima_vehiculo_ampliado,v.victima_clase)]
i=i.assign(iv=i.inculpado_vehiculo_ampliado.map(mv))
sv=v.groupby('id_hecho').vv.agg(set); si=i.groupby('id_hecho').iv.agg(set)
v['vh']=v.id_hecho.map(lambda h:(sv.get(h,set())|si.get(h,set()))-{'Sin determinar','A pie (peatón)'})
tl=v.tipo_lugar.str.lower()
v['via']=tl.map(lambda s:'Calle urbana' if s=='calle' else 'Ruta nacional' if s=='ruta nacional' else 'Ruta provincial' if s=='ruta provincial' else 'Autopista / autovía' if s.startswith(('autop','autov')) else 'Sin determinar')
v['rol']=v.victima_clase.replace({'Otro':'Sin determinar'})
v['hr']=v.hora_hecho.str[:2].astype(int)
v['tipo']=v.modo_produccion_hecho_ampliada.map({'Colisión vehículo-vehículo':'Choque entre vehículos','Colisión múltiple':'Choque entre vehículos','Colisión vehículo-vehículo estacionado':'Choque entre vehículos'})
v['clima']=v.clima_condicion.replace({'Lluvia':'Lluvia / llovizna','Llovizna':'Lluvia / llovizna'})
v['prov']=v.provincia_nombre.replace({'Tierra del Fuego, Antártida e Islas del Atlántico Sur':'Tierra del Fuego'})
def ind(c):
    m=pd.Series(True,index=v.index)
    a0,a1=int(c.get('anio_desde',2017)),int(c.get('anio_hasta',2024)); a0,a1=min(a0,a1),max(a0,a1)
    m&=v.anio.between(a0,a1)
    if c.get('provincias'): m&=v.prov.isin(c['provincias'])
    if c.get('via'): m&=v.via.isin(c['via'])
    if c.get('tipo'): m&=v.tipo.isin(c['tipo'])
    if c.get('rol'): m&=v.rol.isin(c['rol'])
    if c.get('veh_victima'): m&=v.vv.isin(c['veh_victima'])
    if c.get('clima'): m&=v.clima.isin(c['clima'])
    if c.get('veh_hecho'): m&=v.vh.map(lambda s: bool(s&set(c['veh_hecho'])))
    if c.get('sexo'): m&=v.victima_sexo==c['sexo']
    if c.get('edad_desde') or c.get('edad_hasta'):
        lo=E.index(c['edad_desde']) if c.get('edad_desde') else 0; hi=E.index(c['edad_hasta']) if c.get('edad_hasta') else 18
        m&=v.victima_tr_edad.isin(E[lo:hi+1])
    if c.get('franja')=='dia': m&=v.hr.between(7,18)
    if c.get('franja')=='noche': m&=~v.hr.between(7,18)
    x=v[m]; n=len(x)
    r=lambda s: round(s.sum()/n*100,1) if n else 0
    return dict(n=n,h=x.id_hecho.nunique(),prof=r(x.prof),rutas=r(x.via.isin(['Ruta nacional','Ruta provincial','Autopista / autovía'])),cond=r(x.rol=='Conductor'))
# python port of JS on CSV
o=pd.read_csv('/home/claude/out/victimas_fatales_sat_2017_2024.csv',keep_default_na=False,na_values=[''])
def port(p):
    a0=int(p.get('anio_desde') or 2017); a1=int(p.get('anio_hasta') or 2024)
    e0=E.index(p['edad_desde']) if p.get('edad_desde') else -1; e1=E.index(p['edad_hasta']) if p.get('edad_hasta') else -1
    keep=[]
    for r in o.itertuples():
        if r.anio<min(a0,a1) or r.anio>max(a0,a1): continue
        ok=True
        for k,f in [('provincias','provincia'),('veh_victima','vehiculo_victima'),('rol','rol'),('via','tipo_via'),('tipo','tipo_siniestro'),('clima','clima')]:
            l=p.get(k) or []
            if l and getattr(r,f) not in l: ok=False
        if not ok: continue
        vh=p.get('veh_hecho') or []
        if vh and not set(vh)&set(str(r.vehiculos_hecho if isinstance(r.vehiculos_hecho,str) else '').split(';')): continue
        if p.get('sexo') and r.sexo!=p['sexo']: continue
        if e0>=0 or e1>=0:
            ii=E.index(r.edad) if r.edad in E else -1
            if ii<0 or (e0>=0 and ii<e0) or (e1>=0 and ii>e1): continue
        if p.get('franja'):
            h=r.hora
            if pd.isna(h): continue
            if (p['franja']=='dia')!=(7<=h<19): continue
        keep.append(r.Index)
    x=o.loc[keep]; n=len(x); rr=lambda s: round(s.sum()/n*100,1) if n else 0
    return dict(n=n,h=x.id_hecho.nunique(),prof=rr(x.vehiculo_profesional=='Sí'),rutas=rr(x.tipo_via.isin(['Ruta nacional','Ruta provincial','Autopista / autovía'])),cond=rr(x.rol=='Conductor'))
combos=json.load(open('combos.json'))
js=json.loads(subprocess.check_output(['/opt/node22/bin/node','runjs.mjs','combos.json']))
for c,j in zip(combos,js):
    j.pop('ids'); p=port(c); d=ind(c)
    flag='OK' if j==p==d else 'DIFF'
    print(flag,json.dumps(c,ensure_ascii=False)[:90],'| JS',j,'| port',p if p!=j else '=','| indep',d if d!=j else '=')
