import pandas as pd
df=pd.read_pickle('/home/claude/dl/sat.pkl')
v=df[df.tipo_persona=='Víctima']; i=df[df.tipo_persona=='Imputado']
print('hechos victimas',v.id_hecho.nunique(),'hechos total',df.id_hecho.nunique(),'hechos solo imputado',len(set(i.id_hecho)-set(v.id_hecho)))
print('dup tipo_persona_id',df.tipo_persona_id.duplicated().sum())
print(pd.crosstab(v.victima_vehiculo_ampliado,v.victima_clase).to_string())
print(pd.crosstab(i.inculpado_vehiculo_ampliado,i.victima_clase).to_string())
print('victima_vehiculo vs ampliado (sin vehiculo/no corresp)')
print(pd.crosstab(v.victima_vehiculo,v.victima_vehiculo_ampliado).loc[:, ['Sin vehiculo','Sin vehículo','No corresponde','Sin determinar','Camioneta']].to_string())
o=pd.read_csv('/home/claude/out/victimas_fatales_sat_2017_2024.csv')
print(o.shape,o.id_hecho.nunique())
for c in ['vehiculo_victima','rol','edad','sexo','tipo_via','tipo_siniestro','clima','vehiculo_profesional']:
    print(c,o[c].value_counts(dropna=False).to_dict())
print('hora NaN',o.hora.isna().sum(),'fecha NaN',o.fecha.isna().sum(),'dia NaN',o.dia_semana.isna().sum())
print('raw hora vals sample', v.hora_hecho.value_counts(dropna=False).head(8).to_dict())
bad=v[~v.hora_hecho.astype(str).str.match(r'^\d{2}:\d{2}')]
print('raw horas no parseables',len(bad),bad.hora_hecho.value_counts(dropna=False).head(10).to_dict())
print('raw fecha no parseable', pd.to_datetime(v.fecha_hecho,format='%d/%m/%Y',errors='coerce').isna().sum(), v.fecha_hecho.head().tolist())
f=pd.to_datetime(v.fecha_hecho,format='%d/%m/%Y',errors='coerce')
print('anio mismatch',(f.dt.year!=v.anio).sum(),'mes mismatch',(f.dt.month!=v.mes).sum())
print('horas range',pd.to_numeric(v.hora_hecho.astype(str).str[:2],errors='coerce').describe())
print(o.vehiculo_contraparte.value_counts().to_string())
