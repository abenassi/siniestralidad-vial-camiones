import pandas as pd
m=pd.read_pickle('/home/claude/who/mort.pkl')
print(m.shape); print(m.dtypes); print(m.head(3).T)
cc=pd.read_csv('/home/claude/who/x/country_codes')
am=['Argentina','Brazil','Canada','Chile','Colombia','Costa Rica','Cuba','Dominican Republic','Ecuador','El Salvador','Guatemala','Mexico','Nicaragua','Panama','Paraguay','Peru','Uruguay','United States of America','Venezuela','Puerto Rico']
c=cc[cc.name.isin(am)]; print(len(c), set(am)-set(c.name))
x=m[m.Country.isin(c.country)]
print(x.groupby('Country').agg(lists=('List',lambda s: sorted(set(s))),y0=('Year','min'),y1=('Year','max')).merge(cc,left_index=True,right_on='country').to_string())
print('Admin1',x.Admin1.value_counts(dropna=False).head() if 'Admin1' in x else '', 'SubDiv', x.SubDiv.value_counts(dropna=False).head() if 'SubDiv' in x else '')
print(x.Sex.value_counts())
