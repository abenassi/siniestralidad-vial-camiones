import pandas as pd, numpy as np
r=pd.read_pickle('/home/claude/audit/rawV.pkl')
cc=pd.read_csv('/home/claude/who/x/country_codes'); nm=dict(zip(cc.country,cc.name))
o=pd.read_pickle('/home/claude/audit/o3.pkl')
ES={"Argentina":"Argentina","Brazil":"Brasil","Canada":"Canadá","Chile":"Chile","Colombia":"Colombia","Costa Rica":"Costa Rica","Cuba":"Cuba","Dominican Republic":"República Dominicana","Ecuador":"Ecuador","El Salvador":"El Salvador","Guatemala":"Guatemala","Mexico":"México","Nicaragua":"Nicaragua","Panama":"Panamá","Paraguay":"Paraguay","Peru":"Perú","Uruguay":"Uruguay","United States of America":"Estados Unidos","Venezuela":"Venezuela","Puerto Rico":"Puerto Rico"}
r['pais']=r.Country.map(nm).map(ES); r=r[r.pais.notna()&r.Cause.str[:3].between('V01','V89')].copy()
c3=r.Cause.str[:3]; n=c3.str[1:].astype(int); u=n%10; d=r.Cause.str[3:4].fillna('')
rail=c3.isin(['V05','V15','V25','V35','V45','V55','V65','V75','V81','V82'])
nontraf=( ((n<=6)&(d=='0')) | ((c3=='V09')&d.isin(['0','1'])) | ((n>=10)&(n<=79)&d.isin(['0','1','2','3'])) |
          ((c3=='V80')&d.isin(['0','1','2'])) | (c3.isin(['V83','V84','V85','V86'])&d.isin(['4','5','6','7','9'])) | (c3=='V88') | ((c3=='V89')&d.isin(['0','1'])) )
def comp(T,tag):
    O=T&(n>=60)&(n<=69)
    Z=T&c3.isin(['V87','V89'])
    Zh=Z&(c3=='V87')&d.isin(['3','4','5'])
    Hn=T&c3.isin(['V04','V14','V24','V34','V44','V54','V74'])
    Un=T&(u==9)&(n<=79)&(c3!='V69')
    F=pd.DataFrame({'T':T,'O':O,'Z':Z,'Zh':Zh,'Hn':Hn,'Un':Un}).astype(int).mul(r.Deaths1,axis=0)
    F['pais']=r.pais; F['anio']=r.Year
    g=F.groupby(['pais','anio']).sum()
    N=g['T']-g.Z-g.O
    adj=(g.O+g.Hn*N/(N-g.Un))*g['T']/(g['T']-g.Z)
    g['D'+tag]=adj; g['obs'+tag]=g.O+g.Hn+g.Zh; g['pU'+tag]=(g.Un+g.Z)/g['T']
    return g[['D'+tag,'obs'+tag,'pU'+tag]].reset_index()
o=o.merge(comp(~rail,'s'),on=['pais','anio']).merge(comp((~rail)&(~nontraf),'t'),on=['pais','anio'])
P=o.poblacion
for c in ['Ds','Dt']: o[c]=(o[c]/P*1e6).round(1)
o.to_pickle('/home/claude/audit/o4.pkl')
L=['Argentina','Brasil','Colombia','Chile','México','Estados Unidos','Canadá','Paraguay','Uruguay','Cuba','Ecuador','Nicaragua','República Dominicana','Panamá','Puerto Rico','Perú','Costa Rica','Guatemala']
y=o[o.anio==2022].set_index('pais').loc[[p for p in L if p in set(o[o.anio==2022].pais)]]
y['desc%']=(y.desc*100).round(1); y['pUt%']=(y.pUt*100).round(1)
print(y[['involucra_pesado','desc%','pUt%','tasa_obs','dash','dash_nov64','Ds','Dt','B2','C2']].to_string())
