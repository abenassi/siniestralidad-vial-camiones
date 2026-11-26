import pandas as pd, collections
df=pd.read_pickle('/home/claude/dl/sat.pkl')
out=pd.read_csv('/home/claude/out/victimas_fatales_sat_2017_2024.csv',dtype=str,keep_default_na=False)
vic=df[df.tipo_persona=='Víctima'].reset_index(drop=True)
imp=df[df.tipo_persona=='Imputado']
G={'Tractor':'Tractor o maquinaria','Maquinaria':'Tractor o maquinaria','Acoplado':'Tractor o maquinaria','Ambulancia':'Ambulancia, grúa o bomberos','Grúa':'Ambulancia, grúa o bomberos','Autobomba':'Ambulancia, grúa o bomberos','Tracción a sangre':'Otro','Cuatriciclo / Triciclo':'Otro','Cuatriciclo-Triciclo':'Otro','Arenero/Karting/Buggy':'Otro'}
def g(v):
    if pd.isna(v) or v in ('Sin determinar','No corresponde','Sin vehiculo','Sin vehículo'): return 'SD'
    return G.get(v,v)
impv=collections.defaultdict(set)
for h,v in zip(imp.id_hecho,imp.inculpado_vehiculo_ampliado): impv[h].add(g(v))
SOLO={'Vuelco-despistes','Colisión vehículo-objeto','Caída del ocupante','Derrape'}
print('order same?', (vic.id_hecho.astype(str).values==out.id_hecho.values).all())
mis=0; ex=[]
for i,r in vic.iterrows():
    own=out.vehiculo_victima[i]
    s=impv.get(r.id_hecho)
    solo=r.modo_produccion_hecho_ampliada in SOLO
    if not s: exp='Ninguno (vuelco o choque solo)' if solo else 'Sin dato'
    elif solo:
        p=sorted(x for x in s if x not in (own,'SD'))
        exp=';'.join(p) if p else 'Ninguno (vuelco o choque solo)'
    else:
        exp=';'.join(sorted({('Sin dato' if x=='SD' else x) for x in s}))
    if exp!=out.vehiculo_contraparte[i]:
        mis+=1
        if len(ex)<8: ex.append((r.id_hecho,own,r.modo_produccion_hecho_ampliada,s,exp,out.vehiculo_contraparte[i]))
print('mismatch',mis); [print(e) for e in ex]
c=out.vehiculo_contraparte
print('contains Sin dato', c.str.contains('Sin dato').sum(), c.str.contains('Sin dato').mean())
print('exactly Sin dato', (c=='Sin dato').sum(), (c=='Sin dato').mean())
# own-vehicle issue in non-solo
ns=~vic.modo_produccion_hecho_ampliada.isin(SOLO)
own_eq=(out.vehiculo_contraparte==out.vehiculo_victima)&ns.values
print('non-solo where contraparte == own type', own_eq.sum())
print(out[own_eq].groupby(['vehiculo_victima','rol']).size().sort_values().tail(10))
print('solo tipos count', vic.modo_produccion_hecho_ampliada.isin(SOLO).sum())
print(out.vehiculo_contraparte.value_counts().head(20))
