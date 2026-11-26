import pandas as pd, numpy as np
r=pd.read_pickle('/home/claude/audit/rawV.pkl')
cc=pd.read_csv('/home/claude/who/x/country_codes'); nm=dict(zip(cc.country,cc.name))
o=pd.read_pickle('/home/claude/audit/o2.pkl')
ES={"Argentina":"Argentina","Brazil":"Brasil","Canada":"Canadá","Chile":"Chile","Colombia":"Colombia","Costa Rica":"Costa Rica","Cuba":"Cuba","Dominican Republic":"República Dominicana","Ecuador":"Ecuador","El Salvador":"El Salvador","Guatemala":"Guatemala","Mexico":"México","Nicaragua":"Nicaragua","Panama":"Panamá","Paraguay":"Paraguay","Peru":"Perú","Uruguay":"Uruguay","United States of America":"Estados Unidos","Venezuela":"Venezuela","Puerto Rico":"Puerto Rico"}
r['pais']=r.Country.map(nm).map(ES); r=r[r.pais.notna()&r.Cause.str[:3].between('V01','V89')].copy()
c3=r.Cause.str[:3]; n=c3.str[1:].astype(int); u=n%10; d=r.Cause.str[3:4].fillna('')
rail=c3.isin(['V05','V15','V25','V35','V45','V55','V65','V75','V81','V82'])
nontraf=( ((n<=6)&(d=='0')) | ((c3=='V09')&d.isin(['0','1'])) | ((n>=10)&(n<=79)&d.isin(['0','1','2','3'])) |
          ((c3=='V80')&d.isin(['0','1','2'])) | (c3.isin(['V83','V84','V85','V86'])&d.isin(['4','5','6','7','9'])) | (c3=='V88') | ((c3=='V89')&d.isin(['0','1'])) )
T=(~rail)&(~nontraf)
I=T&( ((n>=60)&(n<=69)) | c3.isin(['V04','V14','V24','V34','V44','V54','V74']) | ((c3=='V87')&d.isin(['3','4','5'])) )
U=T&~I&( ((u==9)&(n<=79)) | (c3=='V89') )
Uc=U&( ((c3=='V09')&(d=='2')) | ((n>=10)&(n<=79)&d.isin(['4','5','6'])) )
Ua=U&~Uc
Ck=T&( ((n<=79)&u.isin([2,3,4])) | ((c3=='V87')&d.isin(list('01234567'))) )
H=T&( c3.isin(['V04','V14','V24','V34','V44','V54','V64','V74']) | ((c3=='V87')&d.isin(['3','4','5'])) )
NT=(~rail)&nontraf
F=pd.DataFrame({'T':T,'I':I,'U':U,'Uc':Uc,'Ua':Ua,'Ck':Ck,'H':H,'NT':NT}).astype(int).mul(r.Deaths1,axis=0)
F['pais']=r.pais; F['anio']=r.Year
g=F.groupby(['pais','anio']).sum().reset_index()
o=o.merge(g,on=['pais','anio'],how='left')
P=o.poblacion
o['pctU2']=(o.U/o['T']*100).round(1)
o['B2']=(o.I/(1-o.U/o['T'])/P*1e6).round(1)
o['C2']=((o.I+o.Uc*o.H/o.Ck+o.Ua*o.I/(o['T']-o.U))/P*1e6).round(1)
o['obs2']=(o.I/P*1e6).round(1)
o['nontraf_pct']=(o.NT/o.vial*100).round(1)
L=['Argentina','Brasil','Colombia','Chile','México','Estados Unidos','Canadá','Paraguay','Uruguay','Cuba','Ecuador','Nicaragua','República Dominicana','Panamá','Puerto Rico']
y=o[o.anio==2022].set_index('pais')
print(y.loc[[p for p in L if p in y.index],['vial','T','nontraf_pct','involucra_pesado','I','desc','pctU2','dash','obs2','B2','C2']].to_string())
o.to_pickle('/home/claude/audit/o3.pkl')
# threshold analysis on dashboard def, 2022
y=o[o.anio==2022]
print('\nobserved involved and expansion factor 2022 (dashboard def):')
z=y.assign(factor=(y.dash/y.tasa_obs).round(1),n_obs=y.involucra_pesado)[['pais','n_obs','desc','factor','dash']].sort_values('desc')
z['desc']=(z.desc*100).round(1); print(z.to_string(index=False))
