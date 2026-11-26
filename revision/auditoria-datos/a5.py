import pandas as pd
df=pd.read_pickle('/home/claude/dl/sat.pkl')
v=df[df.tipo_persona=='Víctima'].reset_index(drop=True); i=df[df.tipo_persona=='Imputado']
o=pd.read_pickle('/home/claude/audit/o.pkl')
# independent: vehicle classes from raw
PROFRAW={'Camión','Colectivo','Micro larga distancia','Tractor','Maquinaria','Acoplado','Ambulancia','Grúa','Autobomba'}
vv=v.groupby('id_hecho').victima_vehiculo_ampliado.agg(set); iv=i.groupby('id_hecho').inculpado_vehiculo_ampliado.agg(set)
allv=lambda h: vv.get(h,set())|iv.get(h,set())
v['prof']=v.id_hecho.map(lambda h: bool(allv(h)&PROFRAW))
v['cam']=v.id_hecho.map(lambda h: 'Camión' in allv(h))
v['prof_v']=v.id_hecho.map(lambda h: bool(vv.get(h,set())&PROFRAW))
v['prof_i']=v.id_hecho.map(lambda h: bool(iv.get(h,set())&PROFRAW))
v['cam_v']=v.id_hecho.map(lambda h: 'Camión' in vv.get(h,set())); v['cam_i']=v.id_hecho.map(lambda h: 'Camión' in iv.get(h,set()))
print('por año',v.anio.value_counts().sort_index().to_dict(), 'total',len(v),'hechos',v.id_hecho.nunique())
print('hechos por año', v.groupby('anio').id_hecho.nunique().to_dict())
print('conductores camion',((v.victima_vehiculo_ampliado=='Camión')&(v.victima_clase=='Conductor')).sum(),' ocupantes camion',(v.victima_vehiculo_ampliado=='Camión').sum())
print('victimas con camion',v.cam.sum(),'csv',o.vehiculos_hecho.fillna('').str.split(';').map(lambda l:'Camión' in l).sum())
print('prof',v.prof.sum(),f"{v.prof.mean()*100:.2f}%",'csv',(o.vehiculo_profesional=='Sí').sum())
SOLO=["Vuelco-despistes","Colisión vehículo-objeto","Caída del ocupante","Derrape"]
solo=v.modo_produccion_hecho_ampliada.isin(SOLO)
print('prof solo por imputado (no por victima):',(v.prof&~v.prof_v).sum(),' de ellos en hechos de un vehiculo:',(v.prof&~v.prof_v&solo).sum())
print('cam solo por imputado:',(v.cam&~v.cam_v).sum(),' en un-vehiculo:',(v.cam&~v.cam_v&solo).sum())
print('cam por victima ocupante de camion solamente (sin imputado camion):',(v.cam_v&~v.cam_i).sum())
print('victimas en hechos con camion que son ocupantes de camion:',(v.cam&(v.victima_vehiculo_ampliado=='Camión')).sum())
print('victimas en hechos con camion, tipo un vehiculo:',(v.cam&solo).sum(), ' prof & solo',(v.prof&solo).sum())
# self-only: camion hechos where the only camion is victim's own and hecho single-vehicle
print('2023',(v.anio==2023).sum())
print('pct rutas', round(v.tipo_lugar.str.lower().str.match(r'^(ruta (nacional|provincial)|autopista|autov)').mean()*100,2))
print('pct conductores', round((v.victima_clase=='Conductor').mean()*100,2))
print('pct rutas excl sin det', round(v.tipo_lugar.str.lower().str.match(r'^(ruta|autop|autov)').sum()/(v.tipo_lugar!='Sin determinar').sum()*100,2))
for a in range(2017,2025):
    x=v[v.anio==a]
    print(a,len(x),'prof',round(x.prof.mean()*100,1),'cam',x.cam.sum(),'cam/col/micro',x.id_hecho.map(lambda h: bool(allv(h)&{'Camión','Colectivo','Micro larga distancia'})).sum())
v.to_pickle('/home/claude/audit/v.pkl')
