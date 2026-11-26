import pandas as pd
r=pd.read_pickle('/home/claude/audit/rawV.pkl')
cc=pd.read_csv('/home/claude/who/x/country_codes'); nm=dict(zip(cc.country,cc.name))
r['name']=r.Country.map(nm)
for c in ['Argentina','Brazil','United States of America','Ecuador','Puerto Rico']:
    x=r[(r.name==c)&(r.Year==2022)]
    g=x.groupby(x.Cause.str[:3]).Deaths1.sum()
    print(c, 'total V01-V89', g[g.index<'V90'].sum())
    print(g.sort_values(ascending=False).head(15).to_dict())
    print(' 4th digit V89:',x[x.Cause.str.startswith('V89')].groupby('Cause').Deaths1.sum().to_dict(),' V87:',x[x.Cause.str.startswith('V87')].groupby('Cause').Deaths1.sum().to_dict())
    print(' V6x:',x[x.Cause.str.startswith('V6')].groupby(x.Cause.str[:3]).Deaths1.sum().to_dict(),' Vx4:',x[x.Cause.str[:3].isin(['V04','V14','V24','V34','V44','V54','V64','V74'])].groupby(x.Cause.str[:3]).Deaths1.sum().to_dict())
