import pandas as pd
m=pd.read_pickle('/home/claude/who/mort.pkl')
cc=pd.read_csv('/home/claude/who/x/country_codes'); nm=dict(zip(cc.country,cc.name))
am=m[(m.Country>=2000)&(m.Country<3000)]
s=am.groupby('Country').agg(y0=('Year','min'),y1=('Year','max'),ny=('Year','nunique'),lists=('List',lambda x: ','.join(sorted(set(x)))))
s['name']=s.index.map(nm)
tot=am[am.Cause.isin(['AAA'])|am.Cause.eq('1000')].groupby('Country').Deaths1.sum()
s['hasV']=am[am.Cause.str.startswith('V')].groupby('Country').size().reindex(s.index).fillna(0).astype(int)
yrs=am.groupby('Country').Year.agg(lambda x: sorted(set(x)))
s['missing']=[sorted(set(range(a,b+1))-set(y)) for a,b,y in zip(s.y0,s.y1,yrs)]
print(s.sort_values('name').to_string())
print('codes 2xxx in country_codes not in data:',[ (c,nm[c]) for c in cc.country if 2000<=c<3000 and c not in s.index])
# countries per year among the 20 dashboard countries
o=pd.read_csv('/home/claude/out/oms_camiones_america.csv'); print(o.groupby('anio').pais.nunique().to_dict())
print(s[s.ny>0].assign(c=1).pipe(lambda x: {y: int(sum((x.y0<=y)&(x.y1>=y))) for y in range(2015,2025)}))
print('all-America countries per year:', am.groupby('Year').Country.nunique().to_dict())
