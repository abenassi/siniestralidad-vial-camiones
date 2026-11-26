"""Arma la base de víctimas fatales del tablero 1.

Descarga la base SAT de Muertes Viales (SNIC, Ministerio de Seguridad de la Nación) y genera
../datos/victimas_fatales_sat_2017_2024.csv, con una fila por víctima fatal.

Uso:
    pip install pandas openpyxl
    python preparar_datos.py                 # descarga la base y genera el CSV
    python preparar_datos.py SAT-MV-BU.xlsx  # usa un archivo ya descargado

Fuente: https://datos.gob.ar/dataset/seguridad-muertes-viales-sistema-alerta-temprana-estadisticas-criminales-republica-argentina
Cuando se publique un año nuevo, alcanza con volver a correr este script y reemplazar el CSV del tablero
(y sumar el año a las listas de años de tablero/index.html).
"""
import sys
import urllib.request
from pathlib import Path

import pandas as pd

URL = "https://cloud-snic.minseg.gob.ar/Bases/SAT/MV/SAT-MV-BU.xlsx"
AQUI = Path(__file__).resolve().parent
out = AQUI.parent / "datos" / "victimas_fatales_sat_2017_2024.csv"

if len(sys.argv) > 1:
    origen = Path(sys.argv[1])
else:
    origen = AQUI / "SAT-MV-BU.xlsx"
    if not origen.exists():
        print("Descargando", URL)
        urllib.request.urlretrieve(URL, origen)
df = pd.read_excel(origen)

PROF = {"Camión", "Colectivo", "Micro larga distancia", "Tractor o maquinaria", "Ambulancia, grúa o bomberos"}


def veh(v, clase=None):
    if pd.isna(v):
        return "Sin determinar"
    m = {
        "Motocicleta": "Motocicleta", "Automóvil": "Automóvil", "Camioneta": "Camioneta",
        "Camión": "Camión", "Colectivo": "Colectivo", "Micro larga distancia": "Micro larga distancia",
        "Bicicleta": "Bicicleta", "Ciclomotor": "Ciclomotor", "Tren": "Tren",
        "Tractor": "Tractor o maquinaria", "Maquinaria": "Tractor o maquinaria", "Acoplado": "Tractor o maquinaria",
        "Ambulancia": "Ambulancia, grúa o bomberos", "Grúa": "Ambulancia, grúa o bomberos", "Autobomba": "Ambulancia, grúa o bomberos",
        "Tracción a sangre": "Otro", "Cuatriciclo / Triciclo": "Otro", "Cuatriciclo-Triciclo": "Otro",
        "Arenero/Karting/Buggy": "Otro", "Otro": "Otro", "Sin determinar": "Sin determinar",
    }
    if v in m:
        return m[v]
    if v in ("Sin vehiculo", "Sin vehículo", "No corresponde", "Peatón"):
        return "A pie (peatón)" if clase == "Peatón" or v == "Peatón" else "Sin determinar"
    return "Otro"


def via(v):
    v = str(v).lower()
    if v.startswith("calle"):
        return "Calle urbana"
    if v == "ruta nacional":
        return "Ruta nacional"
    if v == "ruta provincial":
        return "Ruta provincial"
    if v.startswith("autopista") or v.startswith("autov"):
        return "Autopista / autovía"
    return "Sin determinar"


def tipo(v):
    return {
        "Colisión vehículo-vehículo": "Choque entre vehículos", "Colisión múltiple": "Choque entre vehículos",
        "Colisión vehículo-vehículo estacionado": "Choque entre vehículos",
        "Vuelco-despistes": "Vuelco / despiste", "Derrape": "Vuelco / despiste",
        "Colisión vehículo-persona": "Atropello de peatón",
        "Colisión vehículo-objeto": "Choque contra objeto fijo",
        "Colisión vehículo-animal": "Choque con animal o carro",
        "Colisión vehículo-Tracción a sangre": "Choque con animal o carro",
        "Caída del ocupante": "Caída del ocupante", "Sin determinar": "Sin determinar",
    }.get(v, "Otro")


def clima(v):
    return {"Bueno": "Bueno", "Nublado": "Nublado", "Lluvia": "Lluvia / llovizna", "Llovizna": "Lluvia / llovizna",
            "Nieve": "Nieve / granizo", "Granizo": "Nieve / granizo", "Otra condición": "Otra"}.get(v, "Sin determinar")


vic = df[df.tipo_persona == "Víctima"].copy()
imp = df[df.tipo_persona == "Imputado"].copy()

imp["veh"] = imp.inculpado_vehiculo_ampliado.map(lambda v: veh(v))
contra = imp.groupby("id_hecho").veh.agg(lambda s: ";".join(sorted(set(s))))

vic["veh_victima"] = [veh(v, c) for v, c in zip(vic.victima_vehiculo_ampliado, vic.victima_clase)]
vic["contraparte"] = vic.id_hecho.map(contra)
solo = vic.modo_produccion_hecho_ampliada.isin(["Vuelco-despistes", "Colisión vehículo-objeto", "Caída del ocupante", "Derrape"])
NINGUNO = "Ninguno (vuelco o choque solo)"


def depurar(c, propio, es_solo):
    """Vehículo de la persona imputada, sin contar el propio vehículo de la víctima cuando no hubo otro.

    En vuelcos, despistes y choques contra objetos, la persona imputada suele ser quien manejaba el
    mismo vehículo en el que iba la víctima: ahí no hay "otro vehículo".
    """
    if pd.isna(c):
        return NINGUNO if es_solo else "Sin dato"
    partes = c.split(";")
    if es_solo:
        partes = [x for x in partes if x not in (propio, "Sin determinar")]
        return ";".join(partes) if partes else NINGUNO
    partes = ["Sin dato" if x == "Sin determinar" else x for x in partes]
    return ";".join(sorted(set(partes)))


vic["contraparte"] = [depurar(c, o, s) for c, o, s in zip(vic.contraparte, vic.veh_victima, solo)]

# Todos los vehículos presentes en el hecho (víctimas + imputados)
vv = vic.groupby("id_hecho").veh_victima.agg(set)
iv = imp.groupby("id_hecho").veh.agg(set)
allv = {h: (vv.get(h, set()) | iv.get(h, set())) - {"Sin determinar", "A pie (peatón)"} for h in vic.id_hecho.unique()}
vic["vehiculos_hecho"] = vic.id_hecho.map(lambda h: ";".join(sorted(allv[h])))
vic["profesional"] = vic.id_hecho.map(lambda h: "Sí" if allv[h] & PROF else "No")

f = pd.to_datetime(vic.fecha_hecho, format="%d/%m/%Y", errors="coerce")
vic["fecha"] = f.dt.strftime("%Y-%m-%d")
vic["dia_semana"] = f.dt.dayofweek + 1  # 1 = lunes
h = pd.to_numeric(vic.hora_hecho.astype(str).str.slice(0, 2), errors="coerce")
vic["hora"] = h.astype("Int64")

rol = vic.victima_clase.replace({"Otro": "Sin determinar", "No corresponde": "Sin determinar"})
edad = vic.victima_tr_edad.replace({"No corresponde": "Sin determinar"})
sexo = vic.victima_sexo.replace({"No corresponde": "Sin determinar"})

out_df = pd.DataFrame({
    "id_hecho": vic.id_hecho, "fecha": vic.fecha, "anio": vic.anio, "mes": vic.mes,
    "dia_semana": vic.dia_semana, "hora": vic.hora,
    "provincia": vic.provincia_nombre.replace({"Tierra del Fuego, Antártida e Islas del Atlántico Sur": "Tierra del Fuego"}),
    "tipo_via": vic.tipo_lugar.map(via), "tipo_siniestro": vic.modo_produccion_hecho_ampliada.map(tipo),
    "clima": vic.clima_condicion.map(clima), "sexo": sexo, "edad": edad, "rol": rol,
    "vehiculo_victima": vic.veh_victima, "vehiculo_contraparte": vic.contraparte,
    "vehiculos_hecho": vic.vehiculos_hecho, "vehiculo_profesional": vic.profesional,
})
out_df.to_csv(out, index=False)
print(out_df.shape)
for c in ["tipo_via", "tipo_siniestro", "clima", "sexo", "edad", "rol", "vehiculo_victima", "vehiculo_profesional"]:
    print(out_df[c].value_counts().to_dict())
print(out_df.vehiculo_contraparte.value_counts().head(15).to_dict())
print(out_df.hora.isna().sum(), out_df.fecha.isna().sum())
