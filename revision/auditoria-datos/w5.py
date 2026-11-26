import pandas as pd, numpy as np
G=pd.read_pickle('/home/claude/audit/G.pkl')
o=pd.read_csv('/home/claude/out/oms_camiones_america.csv')
o=o.merge(G,on=['pais','anio','poblacion'],how='left')
def dash_adj(x):
    desc=x.contraparte_desconocida/x.vial; s=x.sinesp if False else x.sin_especificar/x.vial
    a=x.choque_con_pesado/(1-desc)+x.ocupante_pesado/(1-s)
    return np.where((desc<0.9)&(s<0.9),a/x.poblacion*1e6,np.nan)
o['desc']=o.contraparte_desconocida/o.vial; o['sinesp']=o.sin_especificar/o.vial
o['dash']=np.round(dash_adj(o),1)
o['dash_nov64']=np.round((o.choque_con_pesado-o.x_v64)/(1-o.desc)/o.poblacion*1e6+o.ocupante_pesado/(1-o.sinesp)/o.poblacion*1e6,1)
o['tasa_obs']=np.round(o.involucra_pesado/o.poblacion*1e6,1)
# simple coherent: I/(1-U/T) with script defs: I=involucra, U=desc - V69
# A: same codes as script, simple formula
o['A_simple']=np.round(o.involucra_pesado/(1-(o.contraparte_desconocida)/o.vial)/o.poblacion*1e6,1)
# B: traffic definition, I, U
o['pctU']=np.round(o.x_U/o.x_traf_norail*100,1)
o['B']=np.round(o.x_I*o.x_traf_norail/(o.x_traf_norail-o.x_U)/o.poblacion*1e6,1)
# C: refined: I + Uc*H/Ck + Ua*I/(T-U)
k=o.x_traf_norail-o.x_U
o['C']=np.round((o.x_I+o.x_Uc*o.x_H/o.x_Ck+o.x_Ua*o.x_I/k)/o.poblacion*1e6,1)
o['B_obs']=np.round(o.x_I/o.poblacion*1e6,1)
cols=['pais','vial','x_traf_norail','involucra_pesado','x_I','x_v64','desc','pctU','tasa_obs','dash','dash_nov64','A_simple','B_obs','B','C']
y=o[o.anio==2022].sort_values('dash',ascending=False)
y['desc']=(y.desc*100).round(1)
pd.set_option('display.width',250)
print(y[cols].to_string(index=False))
o.to_pickle('/home/claude/audit/o2.pkl')
