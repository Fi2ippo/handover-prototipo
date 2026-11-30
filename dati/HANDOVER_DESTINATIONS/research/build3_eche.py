"""Integra l'elenco ufficiale ECHE nel pacchetto HANDOVER_DESTINATIONS (19/11/2026).
Da eseguire dopo build2.py. Aggiunge: data/institutions.json, città universitarie nuove in cities.json,
paesi nuovi in countries.json, research/eche-cities.csv, research/research-queue.csv."""
import json, csv, re, unicodedata, collections
import eche
from fonti import OGGI

OUT = "/home/claude/dest/HANDOVER_DESTINATIONS"
D, R = f"{OUT}/data", f"{OUT}/research"
RAW = "/home/claude/dest/eche/raw.csv"

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

# --- GeoNames: tabella e sequenza prodotte nel browser (cities1000, CC BY 4.0)
GT = {}
for x in open("/home/claude/dest/eche/gid_table.txt", encoding="utf-8").read().strip().split(";"):
    g, n, lat, lon, pop, tz = x.split("|")
    GT[int(g)] = dict(name=n, lat=float(lat), lon=float(lon), pop=int(pop), tz=tz)
GT[3111108] = dict(name="Salamanca", lat=40.9688, lon=-5.6639, pop=144825, tz="Europe/Madrid")
GT[2960316] = dict(name="Luxembourg", lat=49.6098, lon=6.1327, pop=76684, tz="Europe/Luxembourg")
GT[2656397] = dict(name="Bangor", lat=53.22752, lon=-4.12936, pop=18322, tz="Europe/London")
GT[2562305] = dict(name="Valletta", lat=35.8997, lon=14.5148, pop=6794, tz="Europe/Malta")
SEQ = [int(x) for x in open("/home/claude/dest/eche/gid_seq.txt").read().strip().split(",")]
CORREGGI = {6544491: 3111108, 6694367: 3078610, 2656396: 2656397}  # ... e Bangor: la Bangor University è in Galles, non in Irlanda del Nord  # Salamanca (quartiere di Madrid omonimo), Brno střed -> Brno
# Sedi in comuni dell'area metropolitana: si accorpano alla città di riferimento per lo studente
METRO = {6690829: 2643743, 2650567: 2643743, 2635042: 2643743,                       # Londra
         2968275: 2988507, 2980916: 2988507, 2990970: 2988507, 3022530: 2988507, 3019256: 2988507,
         2989204: 2988507, 3016078: 2988507, 2969679: 2988507, 8555643: 2988507, 12278193: 2988507,  # Parigi (Île-de-France)
         2968254: 2996944, 2987805: 3031582,                            # Lione, Bordeaux
         737071: 745044, 3112989: 3117735, 3116025: 3117735, 3105247: 3117735, 3120605: 3117735,  # Istanbul, Madrid
         3109402: 3128760, 3118554: 3128026, 2520833: 2510911,                         # Barcellona, Bilbao, Siviglia
         2618468: 2618425, 265533: 264371, 262719: 264371, 255274: 264371,              # Copenaghen, Atene
         3190104: 3194360, 6534212: 3173435, 3177019: 3176959, 2866174: 2867714,        # Novi Sad, Milano, Firenze, Monaco
         682301: 683506, 457052: 456172, 2732544: 2735943, 739788: 752850, 742588: 745028}  # Bucarest, Riga, Porto, Sakarya, Kocaeli
METRO = {k: v for k, v in METRO.items() if v}
FUORI = {8949164: "San Marino non è un paese Erasmus+ e GeoNames ha abbinato una località omonima italiana"}

righe = eche.carica(RAW)
def cn(s): return re.sub(r"\b(CEDEX|CEDEX \w+)\b", "", s).strip()
KG = json.load(open("/home/claude/dest/eche/key_gid.json", encoding="utf-8"))
# Correzioni puntuali dopo il controllo: città con sede propria, non da accorpare alla metropoli
KG["ES|ALCALA DE HENARES MADRID"] = 3130616      # Alcalá de Henares (Universidad de Alcalá)
KG["ES|VIC BARCELONA"] = 3106050; GT[3106050] = dict(name="Vic", lat=41.9301, lon=2.2549, pop=39844, tz="Europe/Madrid")
KG["DE|AACHEN"] = 3247449; KG["FI|TAMPERE"] = 634963
GT[3130616] = dict(name="Alcalá de Henares", lat=40.48205, lon=-3.35996, pop=0, tz="Europe/Madrid")
GT[3247449] = dict(name="Aachen", lat=50.77664, lon=6.08342, pop=0, tz="Europe/Berlin")
GT[634963] = dict(name="Tampere", lat=61.49911, lon=23.78712, pop=0, tz="Europe/Helsinki")
GT[2982652] = dict(name="Rouen", lat=49.44313, lon=1.09932, pop=0, tz="Europe/Paris")
METRO[2992003] = 2982652                           # Mont-Saint-Aignan -> Rouen
CHIAVE_GID = {}
for k, g in KG.items():
    if g == 0 or g in FUORI:
        continue
    g = CORREGGI.get(g, g)
    a, b = k.split("|", 1)
    CHIAVE_GID[(a, b)] = METRO.get(g, g)
# Le sedi non universitarie in città già geolocalizzate usano la stessa chiave

# --- Città HANDOVER esistenti, indicizzate per geonames_id
cj = json.load(open(f"{D}/cities.json", encoding="utf-8"))
citta = cj["citta"]
per_gid = {c["geonames_id"]: c for c in citta}
paesi_j = json.load(open(f"{D}/countries.json", encoding="utf-8"))
paesi = paesi_j["paesi"]
iso_noti = {p["iso"] for p in paesi}

NUOVI_PAESI = {  # da GeoNames countryInfo; statuto dalla Guida Erasmus+ 2026
 "BG": ("Bulgaria", "Europa sud-orientale", "membro_ue", 3, "EUR", "Europe/Sofia", ["bg", "tr-BG", "rom"], "Sofia", 727011,
        "Euro dal 1° gennaio 2026: GeoNames riporta ancora BGN."),
 "LU": ("Lussemburgo", "Europa occidentale", "membro_ue", 1, "EUR", "Europe/Luxembourg", ["lb", "de-LU", "fr-LU"], "Luxembourg", 2960316, None),
 "MT": ("Malta", "Europa meridionale", "membro_ue", 2, "EUR", "Europe/Malta", ["mt", "en-MT"], "Valletta", 2562305, None),
 "LI": ("Liechtenstein", "Europa centrale", "associato", 1, "CHF", "Europe/Vaduz", ["de-LI"], "Vaduz", 3042030, None),
 "MK": ("Macedonia del Nord", "Balcani occidentali", "associato", 3, "MKD", "Europe/Skopje", ["mk", "sq", "tr", "rmm", "sr"], "Skopje", 785842, None),
 "RS": ("Serbia", "Balcani occidentali", "associato", 3, "RSD", "Europe/Belgrade", ["sr", "hu", "bs", "rom"], "Belgrade", 792680, None),
 "AL": ("Albania", "Balcani occidentali", "non_associato", None, "ALL", "Europe/Tirane", ["sq", "el"], "Tirana", 3183875, None),
 "ME": ("Montenegro", "Balcani occidentali", "non_associato", None, "EUR", "Europe/Podgorica", ["sr", "hu", "bs", "sq", "hr", "rom"], "Podgorica", 3193044, None),
 "XK": ("Kosovo", "Balcani occidentali", "non_associato", None, "EUR", "Europe/Belgrade", ["sq", "sr"], "Pristina", 786714,
        "Codice XK usato da GeoNames e dalla Commissione (non è un codice ISO ufficiale)."),
}
STATUTO = {p["iso"]: p["erasmus_statuto"] for p in paesi}
LINGUE = {p["iso"]: p["lingue"] for p in paesi}
VALUTA = {p["iso"]: p["valuta"] for p in paesi}
for iso, v in NUOVI_PAESI.items():
    STATUTO[iso], VALUTA[iso], LINGUE[iso] = v[2], v[4], v[6]

def nuova_citta(gid, iso):
    g = GT[gid]
    cid = f"{iso.lower()}-{slug(g['name'])}"
    if any(c["id"] == cid for c in citta):
        cid = f"{cid}-{gid}"
    c = dict(id=cid, nome_studcasa=None, nome_ufficiale=g["name"], paese=iso, territorio_iso=None,
             coordinate={"lat": g["lat"], "lon": g["lon"]}, coordinate_status="verified", coordinate_source="geonames",
             geonames_id=gid, geonames_tipo=None, fuso_iana=g["tz"], fuso_status="verified", fuso_source="geonames",
             lingue_paese=LINGUE.get(iso), lingue_status="verified" if LINGUE.get(iso) else "unavailable", lingue_troncate=False,
             valuta=VALUTA.get(iso), valuta_status="verified" if VALUTA.get(iso) else "unavailable",
             is_capital=False, capitale_nota=None, sede_governo=False, aggiunta_fuori_inventario=True,
             erasmus_statuto=STATUTO.get(iso), studcasa_url=None, livello="A", stato_ricerca="censita",
             origine="eche_2026-09-24", popolazione_geonames=g["pop"])
    citta.append(c)
    per_gid[gid] = c
    return c

# Capitali dei nuovi paesi e paesi nuovi in countries.json
for iso, v in NUOVI_PAESI.items():
    capg = v[8]
    cap = per_gid.get(capg) or nuova_citta(capg, iso)
    cap["is_capital"] = True
    if iso not in iso_noti:
        paesi.append(dict(iso=iso, nome_it=v[0], regione=v[1], erasmus_statuto=v[2], gruppo_costo_erasmus=v[3], valuta=v[4],
            fuso_unico=v[5], lingue=v[6], lingue_troncate=False, lingue_source="geonames", capitale=v[7], capitale_city_id=cap["id"],
            capitale_in_inventario=False, capitale_nota=None, nota=v[9], verification_status="verified", source_ids=["geonames", "guida2026", "eche_2026"],
            origine="eche_2026-09-24"))

# --- Collegamento istituti -> città
istituti, senza_citta = [], 0
for r in righe:
    gid = CHIAVE_GID.get((r["iso"], cn(r["citta_norm"])))
    c = None
    if gid:
        c = per_gid.get(gid) or (nuova_citta(gid, r["iso"]) if r["iso"] in STATUTO else None)
    if not c:
        senza_citta += 1
    istituti.append(dict(
        id=f"eche-{r['proposal_number']}" if r["proposal_number"] else f"eche-{slug(r['erasmus_code'])}",
        erasmus_code=r["erasmus_code"].strip() or None, oid=r["oid"] or None, pic=r["pic"] or None,
        nome_legale=r["legal_name"], citta_dichiarata=r["city"], paese=r["iso"], city_id=c["id"] if c else None,
        sito=(r["website"] if r["website"].startswith("http") else ("https://" + r["website"] if r["website"] else None)),
        eche_valida_dal=r["eche_start"] or None, eche_valida_al=r["eche_end"] or None,
        elenco=r["foglio"], area_erasmus=r["area"],
        tipo=r["tipo"], tipo_status="estimated", tipo_metodo="regola sul nome legale (vedi research/eche-metodo.md)",
        source_id="eche_2026", verification_status="official"))
json.dump({"schema": "2.1", "generato": OGGI,
           "descrizione": "Istituti con Carta Erasmus per l'istruzione superiore (ECHE), elenco ufficiale della Commissione europea aggiornato al 24/09/2026. "
                          "Dati anagrafici 'official'; il campo 'tipo' è dedotto dal nome ('estimated'). city_id è valorizzato solo per le città con almeno un'università.",
           "istituti": istituti}, open(f"{D}/institutions.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# --- Statistiche per città e marcatura
cnt = collections.defaultdict(collections.Counter)
for i in istituti:
    if i["city_id"]:
        cnt[i["city_id"]][i["tipo"]] += 1
for c in citta:
    k = cnt.get(c["id"], collections.Counter())
    univ = k["universita"] + k["universita_arte"]
    c["eche"] = dict(istituti_totali=sum(k.values()), universita=univ, per_tipo=dict(k)) if k else None
    c["citta_universitaria_erasmus"] = univ > 0
    # Le città dell'inventario senza università nell'elenco restano nel database ma escono dalla priorità
cj["citta"] = sorted(citta, key=lambda c: c["id"])
cj["descrizione"] = (cj["descrizione"] + " Dal 19/11/2026 si aggiungono le città con almeno un'università nell'elenco ECHE ufficiale "
                     "(campo origine = 'eche_2026-09-24') e il riepilogo 'eche' per città.")
json.dump(cj, open(f"{D}/cities.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
paesi_j["paesi"] = sorted(paesi, key=lambda p: p["iso"])
json.dump(paesi_j, open(f"{D}/countries.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

# --- Fonte
sj = json.load(open(f"{D}/sources.json", encoding="utf-8"))
sj["fonti"].append(dict(id="eche_2026", nome="Higher education institutions holding an ECHE 2021-2027 (elenco aggiornato al 24/09/2026)",
    ente="Commissione europea – Erasmus+", tipo="istituzionale", natura="istituzionale", livello=1,
    url="https://erasmus-plus.ec.europa.eu/resources-and-tools/documents-and-guidelines/higher-education-institutions-holding-an-eche-2021-2027",
    url_esatto=True, copre="Tutti gli istituti con Carta Erasmus: codice Erasmus, PIC, OID, nome legale, indirizzo, città, paese, sito, validità",
    metodologia="Elenco amministrativo della Commissione. Tre fogli: titolari ECHE, Regno Unito, Svizzera (Carta condizionata all'associazione della Svizzera).",
    licenza="Contenuti della Commissione: riuso consentito con citazione (Decisione 2011/833/UE)", consultata=OGGI,
    note="File Excel letto nel browser e convertito in CSV senza modifiche ai dati.", usata_in_questo_pacchetto=True))
json.dump(sj, open(f"{D}/sources.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

# --- CSV di ricerca
UE = eche.PAESI_UE | {"GR"}
rows = []
for c in cj["citta"]:
    if c.get("eche"):
        e = c["eche"]
        rows.append(dict(city_id=c["id"], citta=c["nome_ufficiale"], paese=c["paese"], statuto=c["erasmus_statuto"],
            universita=e["universita"], istituti_totali=e["istituti_totali"],
            scienze_applicate=e["per_tipo"].get("istituto_superiore_o_scienze_applicate", 0),
            arte_musica=e["per_tipo"].get("istituto_arte_musica_design", 0),
            formazione_professionale=e["per_tipo"].get("scuola_formazione_professionale", 0),
            in_studcasa="sì" if c["studcasa_url"] else "no", livello_b=c["livello"] == "B", stato_ricerca=c["stato_ricerca"]))
rows.sort(key=lambda r: (-r["universita"], -r["istituti_totali"]))
csvw = lambda p, rr: (lambda f: (csv.DictWriter(f, fieldnames=list(rr[0].keys())).writeheader(), csv.DictWriter(f, fieldnames=list(rr[0].keys())).writerows(rr)))(open(p, "w", encoding="utf-8", newline=""))
csvw(f"{R}/eche-cities.csv", rows)

# Coda di ricerca: città UE con almeno un'università, in ordine di numero di università
FATTE = {c["id"] for c in cj["citta"] if c["stato_ricerca"].startswith("livello_b_completato")}
coda = [dict(ordine=i + 1, city_id=r["city_id"], citta=r["citta"], paese=r["paese"], universita=r["universita"],
             stato="analizzata (blocchi 0–1)" if r["city_id"] in FATTE else "da analizzare")
        for i, r in enumerate([r for r in rows if r["statuto"] == "membro_ue" and r["universita"] > 0])]
csvw(f"{R}/research-queue.csv", coda)

stats = dict(istituti=len(istituti), istituti_con_citta=len(istituti) - senza_citta,
             tipi=collections.Counter(i["tipo"] for i in istituti),
             citta_totali=len(cj["citta"]), citta_nuove=sum(1 for c in cj["citta"] if c.get("origine")),
             citta_universitarie=sum(c["citta_universitaria_erasmus"] for c in cj["citta"]),
             citta_universitarie_ue=len(coda), coda_fatte=sum(1 for x in coda if x["stato"].startswith("analizzata")),
             studcasa_senza_universita=[c["id"] for c in cj["citta"] if c["studcasa_url"] and not c["citta_universitaria_erasmus"]
                                       and c["paese"] in (UE | {"GB", "CH", "NO", "IS", "TR", "BA"})],
             paesi=len(paesi))
json.dump(stats, open("/home/claude/dest/build/stats3.json", "w"), ensure_ascii=False, indent=1, default=dict)
print(json.dumps(stats, ensure_ascii=False, indent=1, default=dict))
import shutil
shutil.copy("/home/claude/dest/build/docs/eche-metodo.md", f"{R}/eche-metodo.md")
shutil.copy("/home/claude/dest/build/valida2.py", f"{R}/valida.py")
for n in ("eche.py", "build3_eche.py"):
    shutil.copy(f"/home/claude/dest/build/{n}", f"{R}/{n}")
