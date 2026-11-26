import pandas as pd
r=pd.read_pickle('/home/claude/audit/rawV.pkl')
for c,code in [('Peru',2370),('Guatemala',2250),('Chile',2120),('Dominican',2170),('Mexico',2310)]:
    x=r[(r.Country==code)&(r.Year==2022)&(r.Cause<'V90')]
    print(c, x.groupby('Cause').Deaths1.sum().sort_values(ascending=False).head(12).to_dict())
