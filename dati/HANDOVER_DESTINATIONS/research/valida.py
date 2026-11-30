"""Controlli automatici del pacchetto HANDOVER_DESTINATIONS.
Uso (dalla cartella HANDOVER_DESTINATIONS):  python3 research/valida.py
Esce con codice 1 se trova errori. Gli avvisi non bloccano.
"""
import json, sys, os, csv
from zoneinfo import ZoneInfo

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
STATI = {"official", "verified", "estimated", "experience_based", "unverified", "unavailable"}
VALUTE = {"EUR", "CZK", "PLN", "HUF", "DKK", "SEK", "NOK", "ISK", "CHF", "GBP", "RON", "TRY", "BAM"}
errori, avvisi = [], []

def carica(nome):
    with open(os.path.join(BASE, "data", nome), encoding="utf-8") as f:
        return json.load(f)

file_dati = ["countries.json", "cities.json", "city-costs.json", "city-climate.json", "city-transport.json",
             "city-universities.json", "city-indicators.json", "city-guides.json", "sources.json", "source-comparisons.json"]
dati = {}
for n in file_dati:
    try:
        dati[n] = carica(n)
    except Exception as e:
        errori.append(f"{n}: JSON non valido o assente ({e})")
if errori:
    print("\n".join(errori)); sys.exit(1)

paesi = dati["countries.json"]["paesi"]
citta = dati["cities.json"]["citta"]
fonti = {f["id"]: f for f in dati["sources.json"]["fonti"]}
iso = {p["iso"] for p in paesi}

# 1. Città: id unici, paese, fuso, coordinate, stati
ids = [c["id"] for c in citta]
if len(ids) != len(set(ids)):
    errori.append("id di città duplicati")
gids = [c["geonames_id"] for c in citta]
if len(gids) != len(set(gids)):
    errori.append("due città con lo stesso geonames_id")
for c in citta:
    if c["paese"] not in iso:
        errori.append(f"{c['id']}: paese {c['paese']} assente")
    try:
        ZoneInfo(c["fuso_iana"])
    except Exception:
        errori.append(f"{c['id']}: fuso IANA non valido {c['fuso_iana']}")
    lat, lon = c["coordinate"]["lat"], c["coordinate"]["lon"]
    if not (-90 <= lat <= 90 and -180 <= lon <= 180) or (lat == 0 and lon == 0):
        errori.append(f"{c['id']}: coordinate non valide")
    for k in ("coordinate_status", "fuso_status", "lingue_status", "valuta_status"):
        if c[k] not in STATI:
            errori.append(f"{c['id']}: {k} non valido")
idset = set(ids)

# 2. Ogni capitale di paese esiste fra le città
for p in paesi:
    if p["capitale_city_id"] not in idset:
        errori.append(f"{p['iso']}: capitale {p['capitale_city_id']} assente da cities.json")
if "es-malaga" not in idset:
    errori.append("Málaga assente")

# 3. Valori: stato ammesso, fonte esistente, nessuno zero al posto di null
def visita(obj, percorso):
    if isinstance(obj, dict):
        if "verification_status" in obj:
            st = obj["verification_status"]
            if st not in STATI:
                errori.append(f"{percorso}: stato '{st}' non ammesso")
            sid = obj.get("source_id")
            if st != "unavailable" and not sid:
                errori.append(f"{percorso}: valore '{st}' senza source_id")
            if sid and sid not in fonti:
                errori.append(f"{percorso}: fonte '{sid}' assente in sources.json")
            if "value" in obj and st == "unavailable" and obj["value"] is not None:
                errori.append(f"{percorso}: valore presente ma stato 'unavailable'")
            if "value" in obj and obj["value"] == 0:
                errori.append(f"{percorso}: valore 0 (usare null)")
            u = obj.get("unit") or ""
            if "/" in u and u.split("/")[0] not in VALUTE and u.split("/")[0] not in ("°C", "mm"):
                avvisi.append(f"{percorso}: unità '{u}' insolita")
        for k, v in obj.items():
            visita(v, f"{percorso}.{k}")
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            visita(v, f"{percorso}[{i}]")

for n in file_dati[2:8]:
    visita(dati[n], n)
    for chiave, lista in dati[n].items():
        if isinstance(lista, list):
            for r in lista:
                if isinstance(r, dict) and "city_id" in r and r["city_id"] not in idset:
                    errori.append(f"{n}: city_id sconosciuto {r['city_id']}")

# 3b. Istituti ECHE: id unici, city_id esistenti, stato ammesso
p_ist = os.path.join(BASE, "data", "institutions.json")
if os.path.exists(p_ist):
    ist = json.load(open(p_ist, encoding="utf-8"))["istituti"]
    if len({i["id"] for i in ist}) != len(ist):
        errori.append("institutions.json: id duplicati")
    for i in ist:
        if i["city_id"] and i["city_id"] not in idset:
            errori.append(f"institutions.json: {i['id']} city_id sconosciuto {i['city_id']}")
        if i["verification_status"] not in STATI or i["tipo_status"] not in STATI:
            errori.append(f"institutions.json: {i['id']} stato non valido")

# 3c. File per le City Preview
for n, chiave in (("city-languages.json", "lingue"), ("city-climate-seasons.json", "clima_stagioni"), ("city-practical.json", "pratiche")):
    p = os.path.join(BASE, "data", n)
    if not os.path.exists(p):
        avvisi.append(f"{n} assente"); continue
    righe = json.load(open(p, encoding="utf-8"))[chiave]
    if len({r["city_id"] for r in righe}) != len(righe):
        errori.append(f"{n}: città duplicate")
    for r in righe:
        if r["city_id"] not in idset:
            errori.append(f"{n}: city_id sconosciuto {r['city_id']}")
    visita(righe, n)
    if chiave == "clima_stagioni":
        for r in righe:
            t = r["temperatura_media_c"]
            if not all(-30 < v < 40 for v in t.values()):
                errori.append(f"{n}: {r['city_id']} temperature fuori scala")
            if not (t["estate"] >= t["inverno"] or abs(r and 0) == 0):
                pass
            if t["estate"] < t["inverno"] - 0.5:
                avvisi.append(f"{n}: {r['city_id']} estate più fredda dell'inverno")
    if chiave == "lingue":
        for r in righe:
            if len(r["lingue_secondarie"]) > 2:
                errori.append(f"{n}: {r['city_id']} più di due lingue secondarie")
    if chiave == "pratiche":
        for r in righe:
            q = r["quartieri_studenti"]["valori"]
            if q and len(q) > 3:
                errori.append(f"{n}: {r['city_id']} più di tre quartieri")

# 4. Anomalie economiche: affitti fuori scala, valori identici fra città
aff = [(r["city_id"], r["affitto_stanza_condivisa"]["value"], r["affitto_stanza_condivisa"]["unit"])
       for r in dati["city-costs.json"]["costi"] if r["affitto_stanza_condivisa"]["value"] is not None]
for cid, v, u in aff:
    if u.startswith("EUR") and not (150 <= v <= 1500):
        avvisi.append(f"{cid}: affitto stanza {v} € fuori dalla forbice 150–1500")
vals = [v for _, v, _ in aff]
for v in set(vals):
    if vals.count(v) > 1:
        avvisi.append(f"affitto {v} identico in {vals.count(v)} città")

# 5. Clima: 12 mesi e valori plausibili
for c in dati["city-climate.json"]["clima"]:
    for k in ("temperatura_media_c", "temperatura_massima_c", "temperatura_minima_c", "precipitazione_mm"):
        s = c[k]
        if s is None:
            continue
        if len(s) != 12:
            errori.append(f"{c['city_id']}: {k} non ha 12 mesi")
        if k.startswith("temp") and not all(-40 < x < 50 for x in s.values()):
            errori.append(f"{c['city_id']}: {k} fuori scala")
        if k == "precipitazione_mm" and any(x < 0 for x in s.values()):
            errori.append(f"{c['city_id']}: precipitazione negativa")

# 6. Fonti: le fonti usate hanno URL e data di consultazione
for f in fonti.values():
    if f.get("usata_in_questo_pacchetto") and not (f.get("url") and f.get("consultata")):
        errori.append(f"fonte {f['id']}: manca URL o data")

# 7. CSV leggibili
for n in ("capitals-inventory.csv", "missing-data.csv", "source-conflicts.csv"):
    with open(os.path.join(BASE, "research", n), encoding="utf-8") as f:
        righe = list(csv.DictReader(f))
    if not righe:
        avvisi.append(f"{n} vuoto")

print(f"Città: {len(citta)} | Paesi: {len(paesi)} | Fonti: {len(fonti)}")
print(f"Errori: {len(errori)} | Avvisi: {len(avvisi)}")
for e in errori: print("ERRORE", e)
for a in avvisi: print("avviso", a)
sys.exit(1 if errori else 0)
