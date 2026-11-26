import pandas as pd, sys
sys.path.insert(0,'/home/claude/audit')
df=pd.read_pickle('/home/claude/dl/sat.pkl')
o=pd.read_csv('/home/claude/out/victimas_fatales_sat_2017_2024.csv')
v=df[df.tipo_persona=='Víctima'].reset_index(drop=True); i=df[df.tipo_persona=='Imputado']
o=o.reset_index(drop=True)
assert (o.id_hecho.values==v.id_hecho.values).all()
SOLO=["Vuelco-despistes","Colisión vehículo-objeto","Caída del ocupante","Derrape"]
nimp=i.groupby('id_hecho').size()
h=v.drop_duplicates('id_hecho')[['id_hecho','modo_produccion_hecho_ampliada']]
h['nimp']=h.id_hecho.map(nimp).fillna(0)
s=h[h.modo_produccion_hecho_ampliada.isin(SOLO)]
print('hechos un solo vehiculo (tipo):',len(s),' con imputado:',(s.nimp>0).sum(), f"{(s.nimp>0).mean():.1%}")
vs=v[v.modo_produccion_hecho_ampliada.isin(SOLO)]
print('victimas en esos hechos',len(vs),' con imputado',vs.id_hecho.map(nimp).notna().sum())
print(pd.crosstab(s.modo_produccion_hecho_ampliada,s.nimp>0))
# per victim: contraparte contains own vehicle
o['own_in_contra']=[ (vv in str(c).split(';')) for vv,c in zip(o.vehiculo_victima,o.vehiculo_contraparte)]
print('victimas cuyo vehiculo esta entre contrapartes:',o.own_in_contra.sum())
print(pd.crosstab(o.tipo_siniestro,o.own_in_contra))
# heuristica auto-imputacion: victima conductor, imputado mismo vehiculo, mismo sexo y edad
iv=i[['id_hecho','inculpado_vehiculo_ampliado','inculpado_sexo','inculpado_tr_edad']]
m=v[['id_hecho','victima_clase','victima_vehiculo_ampliado','victima_sexo','victima_tr_edad','modo_produccion_hecho_ampliada']].reset_index().merge(iv,on='id_hecho')
same=m[(m.victima_vehiculo_ampliado==m.inculpado_vehiculo_ampliado)&(m.victima_sexo==m.inculpado_sexo)&(m.victima_tr_edad==m.inculpado_tr_edad)&(m.victima_clase=='Conductor')]
print('victimas conductor con imputado mismo vehiculo+sexo+edad (prob. auto-imputado):',same['index'].nunique())
print(same.modo_produccion_hecho_ampliada.value_counts().head())
print(same.victima_vehiculo_ampliado.value_counts().head(8))
same2=m[(m.victima_vehiculo_ampliado==m.inculpado_vehiculo_ampliado)&(m.victima_clase.isin(['Acompañante','Pasajero']))]
print('acompanantes/pasajeros con imputado en mismo tipo de vehiculo:',same2['index'].nunique())
# single-vehicle hechos with imputado: imputed vehicle == victim vehicle?
ms=m[m.modo_produccion_hecho_ampliada.isin(SOLO)]
print('en hechos de un vehiculo con imputado: victimas',ms['index'].nunique(),' imput veh == veh victima',ms[ms.victima_vehiculo_ampliado==ms.inculpado_vehiculo_ampliado]['index'].nunique())
print(ms.groupby(ms.victima_vehiculo_ampliado==ms.inculpado_vehiculo_ampliado).inculpado_vehiculo_ampliado.value_counts().to_string())
o.to_pickle('/home/claude/audit/o.pkl')
