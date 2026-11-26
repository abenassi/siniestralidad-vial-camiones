import pandas as pd
df=pd.read_pickle('/home/claude/dl/sat.pkl')
v=df[df.tipo_persona=='Víctima']
f=pd.to_datetime(v.fecha_hecho,format='%d/%m/%Y',errors='coerce')
b=v[f.isna()]
print(b.fecha_hecho.value_counts(dropna=False).head(15)); print(b.anio.value_counts())
print(repr(b.fecha_hecho.iloc[0]))
print('00:00:00 count',(v.hora_hecho=='00:00:00').sum(), 'vs 01:00',(v.hora_hecho=='01:00:00').sum(),'23:00',(v.hora_hecho=='23:00:00').sum())
print(v.hora_hecho.str[:2].value_counts().sort_index().to_string())
print(v.hora_hecho.str.len().value_counts())
