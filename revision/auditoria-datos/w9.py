import pandas as pd, numpy as np
o=pd.read_pickle('/home/claude/audit/o4.pkl')
ref=pd.read_csv('/home/claude/out/referencias_nacionales.csv')
v=pd.read_pickle('/home/claude/audit/v.pkl')
df=pd.read_pickle('/home/claude/dl/sat.pkl'); i=df[df.tipo_persona=='Imputado']
vv=v.groupby('id_hecho').victima_vehiculo_ampliado.agg(set); iv=i.groupby('id_hecho').inculpado_vehiculo_ampliado.agg(set)
allv=v.id_hecho.map(lambda h: vv.get(h,set())|iv.get(h,set()))
v['ccm']=allv.map(lambda s: bool(s&{'Camión','Colectivo','Micro larga distancia'}))
v['cam']=allv.map(lambda s: 'Camión' in s)
sat=v.groupby('anio').agg(ccm=('ccm','sum'),cam=('cam','sum'),tot=('ccm','size'))
m=ref.merge(o[['pais','anio','poblacion','vial','involucra_pesado','tasa_obs','dash','Dt']],on=['pais','anio'],how='left',suffixes=('_ref',''))
m['tasa_ref']=(m.muertes/m.poblacion_ref*1e6).round(1)
m=m.merge(sat,left_on='anio',right_index=True,how='left')
m.loc[m.pais!='Argentina',['ccm','cam','tot']]=np.nan
m['sat_cam_tasa']=(m.cam/m.poblacion_ref*1e6).round(1)
m['ratio_dash/ref']=(m.dash/m.tasa_ref).round(2)
print(m[['pais','anio','muertes','ccm','tasa_ref','sat_cam_tasa','tasa_obs','dash','Dt','ratio_dash/ref','tot','vial']].to_string(index=False))
print('pop diff', (m.poblacion_ref-m.poblacion).abs().max())
# Arg contrast with recalculated JS contrast (no threshold)
