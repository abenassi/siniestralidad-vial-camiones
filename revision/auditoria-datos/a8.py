import pandas as pd
o=pd.read_pickle('/home/claude/audit/o.pkl')
df=pd.read_pickle('/home/claude/dl/sat.pkl'); v=df[df.tipo_persona=='Víctima'].reset_index(drop=True)
SOLO=["Vuelco-despistes","Colisión vehículo-objeto","Caída del ocupante","Derrape"]
solo=v.modo_produccion_hecho_ampliada.isin(SOLO)
def fix(c,vv,s):
    if not s: return c
    parts=[p for p in str(c).split(';') if p not in (vv,'Sin determinar','Sin dato','Ninguno (siniestro de un solo vehículo)')]
    return ';'.join(parts) if parts else 'Ninguno (siniestro de un solo vehículo)'
o['c2']=[fix(c,vv,s) for c,vv,s in zip(o.vehiculo_contraparte,o.vehiculo_victima,solo)]
ex=lambda s: s.str.split(';').explode().value_counts()
a=ex(o.vehiculo_contraparte); b=ex(o.c2)
print(pd.DataFrame({'actual':a,'propuesto':b}).fillna(0).astype(int).sort_values('actual',ascending=False).head(12).to_string())
print('diagonal Camión-Camión actual', ((o.vehiculo_victima=='Camión')&o.vehiculo_contraparte.str.contains('Camión')).sum(),' propuesto',((o.vehiculo_victima=='Camión')&o.c2.str.contains('Camión')).sum())
print('solo victims with imputado veh different & known (kept):',(solo&~o.c2.eq('Ninguno (siniestro de un solo vehículo)')).sum())
