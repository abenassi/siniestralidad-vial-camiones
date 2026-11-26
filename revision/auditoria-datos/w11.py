import pandas as pd, numpy as np
o=pd.read_pickle('/home/claude/audit/o4.pkl')
o['desc%']=(o.desc*100).round(1)
o['factor']=o.dash/o.tasa_obs
# volatility
o=o.sort_values(['pais','anio'])
o['chg']=o.groupby('pais').dash.pct_change().abs()*100
s=o[o.anio.between(2012,2022)].groupby('pais').agg(obs_med=('involucra_pesado','median'),desc_med=('desc%','median'),chg_med=('chg','median'),dash_min=('dash','min'),dash_max=('dash','max'))
print(s.round(1).sort_values('obs_med').to_string())
print('country-years by desc band (all years):',pd.cut(o.desc,[0,.35,.6,.75,.8,.9,1.01]).value_counts().sort_index().to_dict())
print(o[(o.anio==2022)][['pais','involucra_pesado','desc%','factor']].round(2).to_string(index=False))
# rel. 95% CI half-width approx: 1.96*sqrt(obs)/obs (Poisson) ignoring reallocation
for k in [10,20,30,50,100]: print(k, round(196/np.sqrt(k)),'%')
