import pandas as pd
cols=None; frames=[]
codes={2020,2070,2090,2120,2130,2140,2150,2170,2180,2190,2250,2310,2340,2350,2360,2370,2380,2450,2460,2470}
for p in ['3','4','5','6']:
    d=pd.read_csv(f'/home/claude/who/x/Morticd10_part{p}',dtype=str,usecols=lambda c: c in ['Country','Admin1','SubDiv','Year','List','Cause','Sex','Deaths1'])
    d=d[d.Year.astype(int)>=2008]
    d=d[d.Cause.str.startswith('V',na=False)]
    frames.append(d)
r=pd.concat(frames); r['Country']=r.Country.astype(int); r['Year']=r.Year.astype(int); r['Deaths1']=r.Deaths1.astype(int)
r.to_pickle('/home/claude/audit/rawV.pkl')
a=r[r.Country.isin(codes)]
print('Admin1 non-null',a.Admin1.notna().sum(),'SubDiv non-null',a.SubDiv.notna().sum())
print(a[a.Admin1.notna()|a.SubDiv.notna()].groupby(['Country','Admin1','SubDiv'],dropna=False).Year.agg(['min','max','count']))
print('all countries with Admin1/SubDiv in V rows:',r[r.Admin1.notna()|r.SubDiv.notna()].Country.unique())
# duplicates
k=['Country','Year','List','Cause','Sex']
print('dup keys (whole raw V)', r.duplicated(k+['Admin1','SubDiv']).sum(), ' ignoring admin', r.duplicated(k).sum())
print('dup in America ignoring admin', a.duplicated(k).sum())
# compare with mort.pkl
m=pd.read_pickle('/home/claude/who/mort.pkl'); mv=m[m.Cause.str.startswith('V')]
print('pkl V rows',len(mv),'raw V rows',len(r), 'sum',mv.Deaths1.sum(), r.Deaths1.sum())
print('cause length in America', a.Cause.str.len().value_counts().to_dict())
a3=a[a.Cause.str.len()==3]; print(a3.Cause.value_counts().head(20).to_dict())
# both 3-char and 4-char of same parent in same country-year?
a['c3']=a.Cause.str[:3]
g=a.groupby(['Country','Year','c3']).Cause.agg(lambda s: (s.str.len()==3).any() and (s.str.len()==4).any())
print('parent with both 3 and 4 char:',g.sum()); print(g[g].head(20))
