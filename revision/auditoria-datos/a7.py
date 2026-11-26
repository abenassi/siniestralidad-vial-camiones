import pandas as pd
v=pd.read_pickle('/home/claude/audit/v.pkl')
df=pd.read_pickle('/home/claude/dl/sat.pkl'); i=df[df.tipo_persona=='Imputado']
PROF={'Camión','Colectivo','Micro larga distancia','Tractor','Maquinaria','Acoplado','Ambulancia','Grúa','Autobomba'}
vv=v.groupby('id_hecho').victima_vehiculo_ampliado.agg(set); iv=i.groupby('id_hecho').inculpado_vehiculo_ampliado.agg(set)
allv=v.id_hecho.map(lambda h: vv.get(h,set())|iv.get(h,set()))
print('prof + camioneta', round(allv.map(lambda s: bool(s&(PROF|{'Camioneta'}))).mean()*100,1))
unk=v.id_hecho.map(lambda h: 'Sin determinar' in iv.get(h,set()))
noimp=~v.id_hecho.isin(i.id_hecho)
print('victimas con algun imputado de vehiculo sin determinar',unk.sum(),round(unk.mean()*100,1),' sin imputado',noimp.sum())
print('no prof y (veh imputado sin det o sin imputado y no un-vehiculo)',((~v.prof)&(unk)).sum())
print(i.groupby('anio').inculpado_vehiculo_ampliado.apply(lambda s:round((s=='Sin determinar').mean()*100,1)).to_dict())
print('imputados por victima por año',(i.groupby('anio').size()/v.groupby('anio').size()).round(2).to_dict())
