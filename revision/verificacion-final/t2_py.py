import json, math, itertools
import pandas as pd
R=lambda x: math.floor(x+0.5)
oms=pd.read_csv('/home/claude/out/oms_camiones_america.csv'); ref=pd.read_csv('/home/claude/out/referencias_nacionales.csv')
base=[]
for r in oms.itertuples():
    T,O,H,Z,U=r.vial,r.ocupante_pesado,r.choque_con_pesado,r.sin_vehiculo,r.sin_contraparte
    N=T-Z-O; sd=(U+Z)/T if T else 1
    ok = sd<=0.75 and T>Z and N>U
    eo = O*T/(T-Z) if ok and O>=20 else None
    ei = (O+H*N/(N-U))*T/(T-Z) if ok and O+H>=20 else None
    nivel=3 if sd<0.35 else 2 if sd<=0.6 else 1 if sd<=0.75 else 0
    base.append(dict(pais=r.pais,anio=int(r.anio),pob=0 if pd.isna(r.poblacion) else r.poblacion,T=T,O=O,OH=O+H,eo=eo,ei=ei,nivel=nivel,sd=R(sd*1000)/10))
def datos(m,u,est,cal,paises=()):
    if m=='vial': est=False; u='tasa' if u=='pct' else u
    mn={'buena':3,'media':2}.get(cal,0)
    out=[]
    for b in base:
        if paises and b['pais'] not in paises: continue
        if m!='vial' and b['nivel']<mn: continue
        num = b['T'] if m=='vial' else (b['eo'] if est else b['O']) if m=='ocupante' else (b['ei'] if est else b['OH'])
        v=None
        if num is not None:
            if u=='n': v=R(num)
            elif u=='pct': v=R(num/b['T']*1000)/10 if b['T'] else None
            else: v=R(num/b['pob']*1e7)/10 if b['pob'] else None
        out.append((b['pais'],b['anio'],v))
    return out
def med(v):
    v=sorted(v); n=len(v)
    if not n: return None
    return v[(n-1)//2] if n%2 else (v[n//2-1]+v[n//2])/2
def q(v,p):
    v=sorted(v)
    if not v: return None
    i=(len(v)-1)*p; lo=math.floor(i); hi=math.ceil(i)
    return R((v[lo]+(v[hi]-v[lo])*(i-lo))*10)/10
res={}
for m,u,est,cal,anio in itertools.product(['involucra','ocupante','vial'],['tasa','pct','n'],['si','no'],['todas','media','buena'],[2022,2016,2023,2010]):
    D=datos(m,u,est=='si',cal)
    rk=sorted([d for d in D if d[1]==anio and d[2] is not None],key=lambda d:-d[2])
    ar=next((d for d in rk if d[0]=='Argentina'),None)
    mm=med([d[2] for d in rk]); mm=None if mm is None else R(mm*10)/10
    resu=dict(valor_argentina=ar[2] if ar else None,puesto_argentina=rk.index(ar)+1 if ar else None,paises=len(rk),
      paises_mas_altos=sum(d[2]>ar[2] for d in rk) if ar else None,paises_mas_bajos=sum(d[2]<ar[2] for d in rk) if ar else None,
      mediana=mm,diferencia_pct=abs(R((ar[2]/mm-1)*100)) if ar and mm else None,
      sentido=None if (not ar or not mm or len(rk)<2) else 'menos' if ar[2]<mm*0.95 else 'más' if ar[2]>mm*1.05 else 'igual')
    ev=[]
    for a in range(2008,2024):
        v=[d[2] for d in D if d[1]==a and d[2] is not None]
        arv=next((d[2] for d in D if d[1]==a and d[0]=='Argentina' and d[2] is not None),None)
        ev.append([a,arv,q(v,.5),q(v,.25),q(v,.75),len(v)])
    res['/'.join(map(str,[m,u,est,cal,anio]))]=dict(rank=[[d[0],d[2]] for d in rk],resumen=resu,ev=ev)
con=[]
for r in ref.itertuples():
    b=next((x for x in base if x['pais']==r.pais and x['anio']==r.anio),None)
    t=lambda num,p: None if num is None or not p else R(num/p*1e7)/10
    con.append([r.pais,r.anio,t(r.muertes,r.poblacion),t(b['OH'],b['pob']) if b else None,t(b['ei'],b['pob']) if b else None])
res['_contraste']=con
json.dump(res,open('t2_py.json','w'),ensure_ascii=False)
for c in con: print(c, None if not c[4] else round((c[4]/c[2]-1)*100,1))
# coverage
for a in [2016,2018,2021,2022,2023]: print(a, oms[oms.anio==a].pais.nunique(), sorted(set(oms.pais)-set(oms[oms.anio==a].pais)))
print(oms.groupby('pais').anio.agg(['min','max']).to_string())
