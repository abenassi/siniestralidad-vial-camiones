import pandas as pd
df=pd.read_pickle('/home/claude/dl/sat.pkl')
print(df.shape); print(df.dtypes)
print(df.tipo_persona.value_counts(dropna=False))
for c in ['victima_vehiculo_ampliado','inculpado_vehiculo_ampliado','tipo_lugar','modo_produccion_hecho_ampliada','clima_condicion','victima_clase','victima_tr_edad','victima_sexo','anio']:
    print('==',c); print(df.groupby('tipo_persona',dropna=False)[c].value_counts(dropna=False).to_string())
print(df.head(3).T)
