"""Arma los datos del tablero 2: muertes viales vinculadas a camiones y ómnibus, por país y año.

Descarga la base de mortalidad de la OMS (archivos CIE-10) y la población del Banco Mundial, y genera
../datos/oms_camiones_america.csv y ../datos/referencias_nacionales.csv.

Uso:
    pip install pandas
    python preparar_datos.py              # descarga todo (unos 150 MB) en ./oms/
    python preparar_datos.py carpeta/     # usa archivos de la OMS ya descomprimidos en esa carpeta

Si la descarga falla: la OMS cambia cada tanto las direcciones de los archivos. Bajalos a mano desde
https://www.who.int/data/data-collection-tools/who-mortality-database ("Download the raw data files":
Mortality ICD-10 partes 3 a 6 y Country codes), descomprimilos en una carpeta y pasala como argumento.

Columnas de oms_camiones_america.csv (cantidad de muertes salvo indicación):
  vial                 muertes de tránsito por carretera (V01–V89 sin ferrocarril ni casos fuera de la vía pública)
  ocupante_pesado      iban en un vehículo de transporte pesado (V60–V69, sin choque con tren)
  choque_con_pesado    peatones, ciclistas, motociclistas y ocupantes de autos, camionetas u ómnibus que
                       chocaron con un vehículo pesado o un ómnibus (V04, V14, V24, V34, V44, V54, V74)
  sin_vehiculo         no consta en qué viajaba la víctima (V87, V89)
  sin_contraparte      consta en qué viajaba pero no contra qué chocó (V09, V19, V29, V39, V49, V59, V79)
"""
import io
import json
import sys
import urllib.request
import zipfile
from pathlib import Path

import pandas as pd

AQUI = Path(__file__).resolve().parent
DATOS = AQUI.parent / "datos"
BASE = "https://cdn.who.int/media/docs/default-source/world-health-data-platform/mortality-raw-data/"
ZIPS = ["morticd10_part3.zip", "morticd10_part4.zip", "morticd10_part5.zip", "morticd10_part6.zip", "mort_country_codes.zip"]

if len(sys.argv) > 1:
    carpeta = Path(sys.argv[1])
else:
    carpeta = AQUI / "oms"
    carpeta.mkdir(exist_ok=True)
    for z in ZIPS:
        if not any(carpeta.glob("*" + z.split(".")[0].split("_")[-1] + "*")) or z == "mort_country_codes.zip" and not (carpeta / "country_codes").exists():
            print("Descargando", z)
            with urllib.request.urlopen(BASE + z) as r:
                zipfile.ZipFile(io.BytesIO(r.read())).extractall(carpeta)

partes = sorted(p for p in carpeta.iterdir() if p.name.lower().startswith("morticd10_part") and p.suffix == "")
mort = pd.concat(pd.read_csv(p, usecols=["Country", "Year", "List", "Cause", "Sex", "Deaths1"],
                             dtype={"Cause": str, "List": str}, low_memory=False) for p in partes)
mort = mort[mort.Year >= 2008]

PAISES = {
    "Argentina": "Argentina", "Brazil": "Brasil", "Canada": "Canadá", "Chile": "Chile", "Colombia": "Colombia",
    "Costa Rica": "Costa Rica", "Cuba": "Cuba", "Dominican Republic": "República Dominicana", "Ecuador": "Ecuador",
    "El Salvador": "El Salvador", "Guatemala": "Guatemala", "Mexico": "México", "Nicaragua": "Nicaragua",
    "Panama": "Panamá", "Paraguay": "Paraguay", "Peru": "Perú", "Uruguay": "Uruguay",
    "United States of America": "Estados Unidos", "Venezuela": "Venezuela", "Puerto Rico": "Puerto Rico",
}
WB = {"AR": "Argentina", "BR": "Brazil", "CA": "Canada", "CL": "Chile", "CO": "Colombia", "CR": "Costa Rica",
      "CU": "Cuba", "DO": "Dominican Republic", "EC": "Ecuador", "SV": "El Salvador", "GT": "Guatemala",
      "MX": "Mexico", "NI": "Nicaragua", "PA": "Panama", "PY": "Paraguay", "PE": "Peru", "UY": "Uruguay",
      "US": "United States of America", "VE": "Venezuela", "PR": "Puerto Rico"}

cc = pd.read_csv(carpeta / "country_codes")
cc = cc[cc.name.isin(PAISES)]
d = mort.merge(cc, left_on="Country", right_on="country")
d = d[d.Cause.str.match(r"^V[0-8]\d")].copy()
d["c3"] = d.Cause.str.slice(0, 3)
d["n"] = d.c3.str.slice(1, 3).astype(int)
d["d4"] = d.Cause.str.slice(3, 4)  # cuarto dígito ("" si el país informa a 3 caracteres)


def es_transito(n, d4):
    """Excluye ferrocarril y los casos que la CIE-10 marca como ocurridos fuera de la vía pública."""
    if n % 10 == 5 and n < 80:      # choque con tren
        return False
    if n in (81, 82, 88):           # ocupantes de tren o tranvía; choques fuera de la vía pública
        return False
    if d4 == "":
        return True
    if n <= 6:
        return d4 != "0"
    if n == 9:
        return d4 not in "01"
    if 10 <= n <= 79:
        return d4 not in "0123"
    if n == 80:
        return d4 not in "012"
    if 83 <= n <= 86:
        return d4 in "0123"
    if n == 89:
        return d4 not in "01"
    return True


d = d[[es_transito(n, c) for n, c in zip(d.n, d.d4)]]
CHOQUE = ["V04", "V14", "V24", "V34", "V44", "V54", "V74"]
SIN_CONTRA = ["V09", "V19", "V29", "V39", "V49", "V59", "V79"]
d["vial"] = True
d["ocupante_pesado"] = d.n.between(60, 69)
d["choque_con_pesado"] = d.c3.isin(CHOQUE)
d["sin_vehiculo"] = d.c3.isin(["V87", "V89"])
d["sin_contraparte"] = d.c3.isin(SIN_CONTRA)

cols = ["vial", "ocupante_pesado", "choque_con_pesado", "sin_vehiculo", "sin_contraparte"]
for c in cols:
    d[c] = d[c] * d.Deaths1
res = d.groupby(["name", "Year"])[cols].sum().astype(int).reset_index()

WB3 = ["ARG", "BRA", "CAN", "CHL", "COL", "CRI", "CUB", "DOM", "ECU", "SLV", "GTM", "MEX", "NIC", "PAN", "PRY", "PER", "URY", "USA", "VEN", "PRI"]

# Población: Banco Mundial (indicador SP.POP.TOTL)
url = ("https://api.worldbank.org/v2/country/" + ";".join(WB3) +
       "/indicator/SP.POP.TOTL?date=2008:2024&format=json&per_page=1000")
with urllib.request.urlopen(url) as r:
    wb = json.load(r)[1]
pop = pd.DataFrame([{"name": WB[x["country"]["id"]], "Year": int(x["date"]), "poblacion": x["value"]}
                    for x in wb if x["value"] and x["country"]["id"] in WB])
res = res.merge(pop, on=["name", "Year"], how="left")
res["pais"] = res.name.map(PAISES)
res = res.rename(columns={"Year": "anio"})
res = res[(res.anio >= 2008) & (res.anio <= 2023)]
res = res[["pais", "anio", "poblacion"] + cols].sort_values(["pais", "anio"])
res.to_csv(DATOS / "oms_camiones_america.csv", index=False)
print(len(res), "filas en oms_camiones_america.csv")

# Referencias nacionales para contrastar la estimación
pob = {(x["country"]["id"], int(x["date"])): x["value"] for x in wb if x["value"]}
refs = []
sat = AQUI.parent.parent / "1-victimas-argentina" / "datos" / "victimas_fatales_sat_2017_2024.csv"
if sat.exists():
    v = pd.read_csv(sat)
    con = v.vehiculos_hecho.fillna("").str.contains("Camión|Colectivo|Micro larga")
    for anio in sorted(v.anio.unique()):
        refs.append({"pais": "Argentina", "anio": int(anio), "fuente": "SAT Muertes Viales (Ministerio de Seguridad)",
                     "definicion": "Víctimas fatales en siniestros con camión, colectivo o micro",
                     "muertes": int((con & (v.anio == anio)).sum()), "poblacion": pob[("AR", int(anio))]})
# Estados Unidos: NHTSA, Traffic Safety Facts "Large Trucks" (cifras publicadas; actualizar a mano)
for anio, muertes in [(2021, 5821), (2022, 5936)]:
    refs.append({"pais": "Estados Unidos", "anio": anio, "fuente": "NHTSA, Traffic Safety Facts: Large Trucks",
                 "definicion": "Muertes en siniestros con camiones de más de 4,5 t", "muertes": muertes,
                 "poblacion": pob[("US", anio)]})
pd.DataFrame(refs).to_csv(DATOS / "referencias_nacionales.csv", index=False)
print(len(refs), "filas en referencias_nacionales.csv")
