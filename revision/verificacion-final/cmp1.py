import json
P=json.load(open('t1_py.json')); J=json.load(open('t1_js.json'))
bad=0
for s in P:
    p,j=P[s],J[s]
    for k in ['resumen','referencia']:
        if p[k]!=j[k][0]: print(s,k,p[k],j[k][0]); bad+=1
    ja={str(r['anio']):[r['victimas'],r['siniestros']] for r in j['por_anio']}
    if {str(a):v for a,v in p['por_anio'].items()}!=ja: print(s,'por_anio',p['por_anio'],ja); bad+=1
    for k in ['por_contraparte','por_provincia','por_vehiculo_victima','por_via','por_tipo']:
        jj={r['categoria']:[r['victimas'],r['pct']] for r in j[k]}
        if p[k]!=jj: print(s,k,p[k],jj); bad+=1
    jm={r['vehiculo_victima']+'|'+r['contraparte']:r['victimas'] for r in j['matriz']}
    if p['matriz']!=jm: print(s,'matriz DIFF', p['_matriz_ties']); bad+=1
    jh={f"{r['dia_semana']}-{r['hora']}":r['victimas'] for r in j['hora_dia']}
    if p['hora_dia']!=jh: print(s,'hora'); bad+=1
    je={r['edad']:[r['Masculino'],r['Femenino']] for r in j['edad_sexo']}
    if p['edad_sexo']!=je: print(s,'edad'); bad+=1
    print(s, 'n=',p['resumen']['victimas'], '|', j['lead'])
print('bad',bad)
