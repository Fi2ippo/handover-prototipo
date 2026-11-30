"""Propone le coordinate delle città da GeoNames (licenza CC BY 4.0).

1. Scarica https://download.geonames.org/export/dump/cities15000.zip e mettilo in research/ (non va pubblicato).
2. python3 research/coordinate_geonames.py
3. Il risultato va in research/coordinate-proposte.csv: NON modifica cities.json.
   Controlla a mano le righe con 'controllare' (più candidati o nessun candidato), poi copia le coordinate
   in cities.json con coordinate_status "verified" e coordinate_fonte "geonames".
"""
import csv, io, json, os, unicodedata, zipfile

QUI = os.path.dirname(__file__)
ZIP = os.path.join(QUI, "cities15000.zip")
CITTA = os.path.join(QUI, "..", "data", "destinations", "cities.json")

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return "".join(ch for ch in s if ch.isalnum() or ch == " ").strip()

# Nomi Studcasa che in GeoNames hanno un'altra forma
ALIAS = {"Valparaiso / Vina del Mar": "Valparaiso", "Cardiff (Wales)": "Cardiff", "London (Ontario)": "London",
         "Waterloo (Ontario)": "Waterloo", "Québec City": "Quebec", "Al-Ain": "Al Ain", "Antwerpen": "Antwerp",
         "Gent": "Ghent", "Liege": "Liege", "Castelló de la Plana": "Castello de la Plana", "A Coruna": "A Coruna",
         "Mexico City": "Mexico City", "Ho Chi Minh City": "Ho Chi Minh City"}

if not os.path.exists(ZIP):
    raise SystemExit("Manca research/cities15000.zip (vedi istruzioni in cima al file).")

indice = {}
with zipfile.ZipFile(ZIP) as z:
    with z.open("cities15000.txt") as f:
        for riga in io.TextIOWrapper(f, encoding="utf-8"):
            c = riga.rstrip("\n").split("\t")
            gid, nome, ascii_, alt, lat, lon, paese, pop = c[0], c[1], c[2], c[3], c[4], c[5], c[8], int(c[14] or 0)
            for n in {nome, ascii_, *alt.split(",")}:
                if n:
                    indice.setdefault((norm(n), paese), []).append((pop, gid, nome, float(lat), float(lon), c[17]))

citta = json.load(open(CITTA, encoding="utf-8"))["citta"]
with open(os.path.join(QUI, "coordinate-proposte.csv"), "w", newline="", encoding="utf-8") as out:
    w = csv.writer(out)
    w.writerow(["id", "nome", "paese", "geonames_id", "nome_geonames", "lat", "lon", "fuso_geonames", "esito"])
    for c in citta:
        nome = ALIAS.get(c["nome"], c["nome"].split("(")[0].strip())
        paese = "MO" if c["id"] == "cn-macau" else c["paese"]
        cand = sorted(set(indice.get((norm(nome), paese), [])), reverse=True)
        if not cand:
            w.writerow([c["id"], c["nome"], paese, "", "", "", "", "", "controllare: nessun candidato"]); continue
        pop, gid, ng, lat, lon, tz = cand[0]
        esito = "ok" if len(cand) == 1 or cand[0][0] > 5 * cand[1][0] else f"controllare: {len(cand)} candidati"
        if c["fuso_iana"] and tz != c["fuso_iana"]:
            esito += f" · fuso diverso ({tz})"
        w.writerow([c["id"], c["nome"], paese, gid, ng, round(lat, 5), round(lon, 5), tz, esito])
print("Scritto research/coordinate-proposte.csv")
