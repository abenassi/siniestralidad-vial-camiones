import pandas as pd
cc=pd.read_csv('/home/claude/who/x/country_codes')
P=["Argentina","Brazil","Canada","Chile","Colombia","Costa Rica","Cuba","Dominican Republic","Ecuador","El Salvador","Guatemala","Mexico","Nicaragua","Panama","Paraguay","Peru","Uruguay","United States of America","Venezuela","Puerto Rico"]
cc=cc[cc.name.isin(P)]
d=pd.read_pickle('/home/claude/who/mort.pkl')
print(d.columns.tolist()[:12])
d=d.merge(cc,left_on='Country',right_on='country')
d=d[d.Cause.str.match(r'^V[0-8]\d')&(d.Year>=2008)]
d['c']=d.Cause
def grp(c):
    n=int(c[1:3]); x=c[3:4]
    if c[:3]=='V89' and x=='9': return 'V89.9'
    if c[:3]=='V89' and x=='3': return 'V89.3'
    if (10<=n<=28) and n%10!=9 and x=='3' and n%10!=5: return 'boarding V10-28 .3'
    if n==80 and x in '6789' and x: return 'V80.6-9'
    if c[:3]=='V87' and x=='6': return 'V87.6 tren'
    if c[:3]=='V82' and x=='1': return 'V82.1 tranvia'
    if n%10==9 and n<80 and n>9 and x=='8': return 'Vx9.8'
    return None
d['g']=d.c.map(grp)
y=d[d.Year==2022]
pd.set_option("display.width",250); t=y[y.g.notna()].groupby(["name","g"]).Deaths1.sum().unstack().fillna(0).astype(int); t["vial_aprox"]=y.Deaths1.groupby(y.name).sum(); print(t.to_string())
print('3-char share per country 2022:', y.assign(l=y.Cause.str.len()).groupby('name').apply(lambda s:(s.Deaths1*(s.l==3)).sum()/s.Deaths1.sum()).round(2).to_dict())
