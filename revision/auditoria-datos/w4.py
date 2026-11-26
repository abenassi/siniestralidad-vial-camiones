import pandas as pd, json, numpy as np
r=pd.read_pickle('/home/claude/audit/rawV.pkl')
cc=pd.read_csv('/home/claude/who/x/country_codes'); nm=dict(zip(cc.country,cc.name))
ES={"Argentina":"Argentina","Brazil":"Brasil","Canada":"Canadá","Chile":"Chile","Colombia":"Colombia","Costa Rica":"Costa Rica","Cuba":"Cuba","Dominican Republic":"República Dominicana","Ecuador":"Ecuador","El Salvador":"El Salvador","Guatemala":"Guatemala","Mexico":"México","Nicaragua":"Nicaragua","Panama":"Panamá","Paraguay":"Paraguay","Peru":"Perú","Uruguay":"Uruguay","United States of America":"Estados Unidos","Venezuela":"Venezuela","Puerto Rico":"Puerto Rico"}
r['pais']=r.Country.map(nm).map(ES); r=r[r.pais.notna()].copy()
r['c3']=r.Cause.str[:3]; r['d4']=r.Cause.str[3:4]
r=r[r.c3.between('V01','V89')]
n=r.c3.str[1:].astype(int); u=n%10; grp=n//10; d=r.d4
rail=r.c3.isin(['V05','V15','V25','V35','V45','V55','V65','V75','V81','V82'])
F=pd.DataFrame(index=r.index)
# --- replicate script
F['vial']=~rail
F['ocup']=(n>=60)&(n<=69)
F['choque']=r.c3.isin(['V04','V14','V24','V34','V44','V54','V64','V74'])
F['inv']=F.ocup|F.choque
F['sinesp']=r.c3.isin(['V87','V89'])
F['desc']=r.c3.isin(['V09','V19','V29','V39','V49','V59','V69','V79','V87','V89'])
F['v64']=r.c3=='V64'
# --- traffic definition (standard ICD-10 road traffic)
dd=d.fillna('')
ped=(n<=6)|(n==9)
traffic=pd.Series(False,index=r.index)
traffic|=(n<=4)&dd.isin(['1','9'])
traffic|=(r.c3=='V06')&(dd=='1')
traffic|=(r.c3=='V09')&dd.isin(['2','3'])
traffic|=(n>=10)&(n<=79)&dd.isin(['4','5','6','7','8','9'])
traffic|=(r.c3=='V80')&dd.isin(['3','4','5'])
traffic|=(r.c3.isin(['V81','V82']))&(dd=='1')
traffic|=(r.c3.isin(['V83','V84','V85','V86']))&dd.isin(['0','1','2','3'])
traffic|=(r.c3=='V87')&dd.isin(list('012345678'))
traffic|=(r.c3=='V89')&(dd=='2')
F['traf']=traffic
F['traf_norail']=traffic&~rail
# heavy involvement (traffic, no rail): V60-V69 (no V65) traffic, Vx4 traffic, V87.3/.4/.5
F['I']=F.traf&( ((n>=60)&(n<=69)&(r.c3!='V65')) | F.choque | ((r.c3=='V87')&dd.isin(['3','4','5'])) )
# unknown counterpart: Vx9 (excluding V69 already in I), V87.7? no: V89.2 + V09.2/.3
F['U']=F.traf_norail&~F.I&( (u==9)&(n<=79) | ((r.c3=='V89')) )
F['Uc']=F.U&(n<=79)&( ((r.c3=='V09')&(dd=='2')) | ((n>=10)&dd.isin(['4','5','6'])) )  # collision w/ other&unspecified MV
F['Ua']=F.U&~F.Uc
# known MV collisions (counterpart known): pedestrians V02-V04, Vx2,Vx3,Vx4 for 10-79, V87.0-.7
F['Ck']=F.traf_norail&( ((n>=1)&(n<=79)&u.isin([2,3,4])) | ((r.c3=='V87')&dd.isin(list('01234567'))) )
F['H']=F.traf_norail&( F.choque | ((r.c3=='V87')&dd.isin(['3','4','5'])) )
F.columns=['x_'+c for c in F.columns]
for c in F.columns: F[c]=F[c].astype(int)*r.Deaths1
F['pais']=r.pais; F['anio']=r.Year
G=F.groupby(['pais','anio']).sum().reset_index()
# check vs script output
o=pd.read_csv('/home/claude/out/oms_camiones_america.csv')
m=o.merge(G,on=['pais','anio'],how='outer',indicator=True)
print(m._merge.value_counts().to_dict()); print(m[m._merge!='both'][['pais','anio','x_vial']])
for a,b in [('vial','x_vial'),('ocupante_pesado','x_ocup'),('choque_con_pesado','x_choque'),('involucra_pesado','x_inv'),('sin_especificar','x_sinesp'),('contraparte_desconocida','x_desc')]:
    print(a,'diffs',(m[a]!=m[b]).sum())
pop=o[['pais','anio','poblacion']]
G=G.merge(pop,on=['pais','anio'],how='left')
G.to_pickle('/home/claude/audit/G.pkl')
