"""Controlli automatici del database delle destinazioni HANDOVER.

Uso (dalla cartella del progetto):  python3 research/valida.py
Esce con codice 1 se trova errori. Gli avvisi non bloccano.
"""
import json, sys, os
from zoneinfo import ZoneInfo

BASE = os.path.join(os.path.dirname(__file__), "..", "data", "destinations")
STATI = {"official", "verified", "estimated", "experience_based", "unverified", "unavailable"}
errori, avvisi = [], []

def carica(nome):
    with open(os.path.join(BASE, nome), encoding="utf-8") as f:
        return json.load(f)

paesi = carica("countries.json")["paesi"]
citta = carica("cities.json")["citta"]
fonti = {f["id"]: f for f in carica("sources.json")["fonti"]}
iso = {p["iso"] for p in paesi}

# 1. Id unici e riferimenti
ids = [c["id"] for c in citta]
if len(ids) != len(set(ids)):
    errori.append("id di città duplicati")
for c in citta:
    if c["paese"] not in iso:
        errori.append(f"{c['id']}: paese {c['paese']} assente in countries.json")
    if c["fuso_iana"]:
        try:
            ZoneInfo(c["fuso_iana"])
        except Exception:
            errori.append(f"{c['id']}: fuso IANA non valido {c['fuso_iana']}")
    if c["coordinate"]:
        lat, lon = c["coordinate"]["lat"], c["coordinate"]["lon"]
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            errori.append(f"{c['id']}: coordinate fuori scala")
    if c["coordinate_status"] not in STATI:
        errori.append(f"{c['id']}: stato coordinate non valido")
idset = set(ids)

# 2. Ogni valore ha uno stato valido; se non è 'unavailable' ha una fonte esistente
def visita(obj, percorso):
    if isinstance(obj, dict):
        if "verification_status" in obj:
            st = obj["verification_status"]
            if st not in STATI:
                errori.append(f"{percorso}: stato '{st}' non ammesso")
            sid = obj.get("source_id")
            if st not in ("unavailable",) and not sid:
                errori.append(f"{percorso}: valore '{st}' senza source_id")
            if sid and sid not in fonti:
                errori.append(f"{percorso}: fonte '{sid}' assente in sources.json")
            if "value" in obj and st == "unavailable" and obj.get("value") not in (None,):
                avvisi.append(f"{percorso}: valore presente ma stato 'unavailable'")
            if st != "unavailable" and "value" in obj and obj.get("value") is None and not obj.get("value_min"):
                avvisi.append(f"{percorso}: stato '{st}' ma valore vuoto")
        for k, v in obj.items():
            visita(v, f"{percorso}.{k}")
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            visita(v, f"{percorso}[{i}]")

for nome in ["city-costs.json", "city-climate.json", "city-universities.json", "city-indicators.json", "city-guides.json", "source-comparisons.json"]:
    d = carica(nome)
    chiavi = d.get("citta", {})
    for cid in (chiavi.keys() if isinstance(chiavi, dict) else []):
        if cid not in idset:
            errori.append(f"{nome}: città {cid} assente in cities.json")
    visita(d, nome)

# 3. Confronti: la fonte scelta deve comparire tra i valori; nessuna media tra valori non confrontabili
for x in carica("source-comparisons.json")["confronti"]:
    if x["city_id"] not in idset:
        errori.append(f"confronto: città {x['city_id']} sconosciuta")
    sel = x["selezionato"]["source_id"]
    if sel and sel not in {v["source_id"] for v in x["valori"]}:
        errori.append(f"confronto {x['city_id']}/{x['campo']}: fonte scelta non presente tra i valori")
    if sel:
        scelto = [v for v in x["valori"] if v["source_id"] == sel]
        if scelto and not scelto[0]["comparable"]:
            errori.append(f"confronto {x['city_id']}/{x['campo']}: scelto un valore non confrontabile")

# 4. Unità: gli affitti hanno valuta e unità
for cid, campi in carica("city-costs.json")["citta"].items():
    for k, v in campi.items():
        if isinstance(v, dict) and v.get("value") is not None and not v.get("unit"):
            errori.append(f"{cid}.{k}: valore senza unità")

# 5. Avvisi di completezza
pilota = [c for c in citta if c["stato_ricerca"] != "censita"]
for c in pilota:
    if c["coordinate_status"] != "verified":
        avvisi.append(f"{c['id']}: coordinate non ancora verificate")
senza_fuso = [c["id"] for c in citta if not c["fuso_iana"]]

print(f"Città: {len(citta)} · paesi: {len(paesi)} · fonti: {len(fonti)}")
print(f"Città pilota: {len(pilota)} · senza fuso: {len(senza_fuso)} · con coordinate: {sum(1 for c in citta if c['coordinate'])}")
print(f"Errori: {len(errori)} · avvisi: {len(avvisi)}")
for e in errori:
    print("ERRORE", e)
for a in avvisi[:30]:
    print("avviso", a)
sys.exit(1 if errori else 0)
