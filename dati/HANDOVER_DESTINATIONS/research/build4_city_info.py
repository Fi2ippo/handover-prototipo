"""Aggiornamento per le City Preview (19/11/2026): lingue, clima stagionale, trasporti in una riga,
quartieri per studenti, vita Erasmus. Da eseguire dopo build2.py e build3_eche.py.
Produce: data/city-languages.json, data/city-climate-seasons.json, data/city-practical.json,
research/city-info-coverage.csv, research/city-info-method.md (copiato da docs)."""
import json, csv, collections, shutil
from fonti import OGGI
import lingue as L

OUT = "/home/claude/dest/HANDOVER_DESTINATIONS"
D, R = f"{OUT}/data", f"{OUT}/research"
CL = "/home/claude/dest/clima"
cj = json.load(open(f"{D}/cities.json", encoding="utf-8"))
citta = {c["id"]: c for c in cj["citta"]}
sj = json.load(open(f"{D}/sources.json", encoding="utf-8"))
fonti = {f["id"]: f for f in sj["fonti"]}

def nuova_fonte(id, nome, ente, natura, url, note=None, copre=None, licenza="Consultazione; citare la fonte"):
    if id not in fonti:
        f = dict(id=id, nome=nome, ente=ente, tipo=natura, natura=natura, livello=1 if natura == "istituzionale" else 3, url=url,
                 url_esatto=True, copre=copre, metodologia=None, licenza=licenza, consultata=OGGI, note=note, usata_in_questo_pacchetto=True)
        fonti[id] = f
        sj["fonti"].append(f)

for t in L.FONTI_LINGUE:
    nuova_fonte(t[0], t[1], t[2], t[3], t[4], t[5], copre="Lingue parlate")
nuova_fonte("wmo_normals_9120_composite", "WMO Climatological Normals 1991–2020 – file composti TAVG, TMAX, TMIN, PRCP (archivio NOAA NCEI 0253808)",
            "Organizzazione meteorologica mondiale / NOAA NCEI", "servizio_meteo",
            "https://www.nodc.noaa.gov/archive/arc0216/0253808/2.2/data/0-data/data-composite-primary-parameters/",
            "Valori mensili 1991–2020 di tutte le stazioni; letti nel browser il 19/11/2026.", copre="Temperature medie mensili e precipitazioni")
nuova_fonte("wiki_metro", "Wikipedia – List of metro systems", "Wikipedia", "enciclopedia", "https://en.wikipedia.org/wiki/List_of_metro_systems",
            "Consultata il 19/11/2026.", copre="Città con metropolitana", licenza="CC BY-SA 4.0")
nuova_fonte("wiki_tram", "Wikipedia – List of tram and light rail transit systems", "Wikipedia", "enciclopedia",
            "https://en.wikipedia.org/wiki/List_of_tram_and_light_rail_transit_systems", "Consultata il 19/11/2026.",
            copre="Città con tram o metropolitana leggera", licenza="CC BY-SA 4.0")

# ============================================================= 1. LINGUE
lingue = []
for cid, c in sorted(citta.items()):
    if cid in L.CITTA:
        p, sec, st, src, nota = L.CITTA[cid]
        src_dato = src
        metodo = "statistica ufficiale o indagine citata" if st == "verified" else (L.DED + (" con dato statistico di contesto" if src else ""))
    else:
        p, sec, nota = L.PAESE[c["paese"]]
        st, src = "estimated", "handover_redazione"
        metodo = L.DED + ": lingua prevalente del paese, nessuna minoranza linguistica rilevante nota per la città"
    lingue.append(dict(city_id=cid,
        lingua_principale=dict(codice=p.rstrip("_"), nome=L.IT[p]),
        lingue_secondarie=[dict(codice=s.rstrip("_"), nome=L.IT[s]) for s in sec[:2]],
        etichetta=" · ".join([L.IT[p]] + [L.IT[s] for s in sec[:2]]).capitalize(),
        verification_status=st, source_id=src or "handover_redazione", source_url=fonti[src]["url"] if src and src != "handover_redazione" else None, metodo=metodo, nota=nota,
        retrieved_at=OGGI))
json.dump({"schema": "2.2", "generato": OGGI,
           "descrizione": "Lingua principale (la più usata in città) e al massimo due secondarie realmente diffuse. "
                          "'verified' = dato statistico citato; 'estimated' = deduzione geografico-linguistica motivata. L'inglese non è aggiunto solo perché conosciuto.",
           "lingue": lingue}, open(f"{D}/city-languages.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# ============================================================= 2. CLIMA STAGIONALE
order = json.load(open(f"{CL}/city_order.json"))
nomi = dict(x.split("|") for x in open(f"{CL}/outs.txt").read().strip().split(";"))
righe = {}
for r in open(f"{CL}/outc.txt").read().strip().split(";"):
    i, sid, d, el, djf, mam, jja, son, pa, src = r.split("|")
    righe[order[int(i)]] = dict(sid=sid, nome=nomi[sid], d=int(d), el=int(el), s=[float(djf), float(mam), float(jja), float(son)],
                                pa=int(pa) if pa else None, src=src)
# Correzioni dopo il controllo di quota: stazioni di montagna non rappresentative
SCARTA = {"de-ilmenau", "es-la-orotava", "it-aosta", "it-arcavacata", "it-trento", "it-turin", "ro-brasov", "sk-ruzomberok"}
SOSTITUISCI = {
 "co-bogota": dict(sid="21205791", nome="El_Dorado_Catam__AUT_", d=13, el=2547, s=[13.8, 14.2, 13.9, 13.8], pa=877, src="T"),
 "kz-almaty": dict(sid="00036870", nome="ALMATYOGMS", d=2, el=847, s=[-3.2, 11.3, 23.3, 10.5], pa=673, src="T"),
 "de-clausthal-zellerfeld": dict(sid="00010452", nome="Braunlage", d=20, el=607, s=[-0.8, 6.2, 14.8, 7.0], pa=1324, src="T"),
 "de-wiesbaden": dict(sid="00010637", nome="FrankfurtMain", d=21, el=100, s=[2.8, 11.0, 19.7, 10.8], pa=598, src="T"),
 "gb-bangor": dict(sid="00003302", nome="Valley", d=27, el=10, s=[6.3, 9.4, 15.3, 11.7], pa=856, src="T"),
}
for k in SCARTA:
    righe.pop(k, None)
righe.update(SOSTITUISCI)
# Lisbona: Portogallo assente dall'archivio WMO -> tabella IPMA riportata da Wikipedia (unverified)
cc = json.load(open(f"{D}/city-climate.json", encoding="utf-8"))["clima"]
lis = next(x for x in cc if x["city_id"] == "pt-lisbon")["temperatura_media_c"]
M = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"]
v = [lis[m] for m in M]
r1 = lambda x: round(x, 1)
righe["pt-lisbon"] = dict(sid=None, nome="Lisboa (IPMA, tabella Wikipedia)", d=None, el=None,
    s=[r1((v[11] + v[0] + v[1]) / 3), r1((v[2] + v[3] + v[4]) / 3), r1((v[5] + v[6] + v[7]) / 3), r1((v[8] + v[9] + v[10]) / 3)], pa=794, src="W")

stagioni = []
for cid in sorted(righe):
    if cid not in citta:
        continue
    x = righe[cid]
    sud = citta[cid]["coordinate"]["lat"] < 0
    djf, mam, jja, son = x["s"]
    inv, pri, est, aut = (jja, son, djf, mam) if sud else (djf, mam, jja, son)
    tropicale = abs(citta[cid]["coordinate"]["lat"]) < 23.5
    note = []
    if x["d"] and x["d"] > 15: note.append(f"Stazione a {x['d']} km dal centro.")
    if x["src"] == "M": note.append("Temperatura media calcolata come media di massime e minime (TAVG non disponibile).")
    if tropicale: note.append("Clima tropicale: le stagioni differiscono poco per temperatura.")
    if sud: note.append("Emisfero sud: l'inverno va da giugno ad agosto.")
    w = x["src"] != "W"
    stagioni.append(dict(city_id=cid,
        temperatura_media_c=dict(inverno=inv, primavera=pri, estate=est, autunno=aut),
        precipitazione_annua_mm=x["pa"],
        stazione=dict(nome=x["nome"], codice_wmo=x["sid"], distanza_km=x["d"], quota_m=x["el"]),
        periodo="1991–2020",
        metodo="Medie dei tre mesi delle stagioni meteorologiche: inverno dic–feb, primavera mar–mag, estate giu–ago, autunno set–nov (invertite nell'emisfero sud).",
        verification_status="official" if w else "unverified",
        source_id="wmo_normals_9120_composite" if w else "wiki_clima",
        source_url=fonti["wmo_normals_9120_composite"]["url"] if w else fonti["wiki_clima"]["url"],
        nota=" ".join(note) or None, retrieved_at=OGGI))
json.dump({"schema": "2.2", "generato": OGGI,
           "descrizione": "Temperature medie stagionali (°C) dalle normali climatiche WMO 1991–2020 della stazione più vicina entro 30 km. "
                          "Le stazioni di montagna non rappresentative sono state scartate. Nessuna temperatura è stata copiata da un'altra città.",
           "clima_stagioni": stagioni}, open(f"{D}/city-climate-seasons.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# ============================================================= 3. INFORMAZIONI PRATICHE
METRO = set("""at-vienna au-sydney az-baku be-brussels br-belo-horizonte br-brasilia br-rio-de-janeiro br-sao-paulo bg-sofia ca-montreal ca-toronto
ca-vancouver cl-santiago cn-beijing cn-chengdu cn-guangzhou cn-hangzhou cn-hefei hk-hong-kong cn-macau cn-nanjing cn-shanghai cn-shenzhen
cn-suzhou cn-tianjin cn-wuhan co-medellin cz-prague dk-copenhagen do-santo-domingo ec-quito eg-cairo fi-helsinki fr-lille fr-lyon fr-marseille
fr-paris fr-rennes fr-toulouse de-berlin de-hamburg de-munich de-nuremberg gr-athens gr-thessaloniki hu-budapest in-bangalore in-chennai
in-new-delhi in-mumbai in-pune id-jakarta it-brescia it-catania it-genoa it-milan it-naples it-rome it-turin jp-fukuoka jp-kobe jp-kyoto
jp-nagoya jp-tokyo kz-almaty kz-astana kr-daegu kr-daejeon kr-incheon kr-seoul my-kuala-lumpur mx-guadalajara mx-mexico-city mx-monterrey
nl-amsterdam nl-rotterdam no-oslo pe-lima ph-manila pl-warsaw pt-lisbon ro-bucharest sg-singapore es-barcelona es-bilbao es-madrid se-stockholm
ch-lausanne tw-kaohsiung tw-taipei tw-taoyuan th-bangkok tr-adana tr-ankara tr-bursa tr-istanbul tr-izmir ae-dubai gb-glasgow gb-london
us-boston us-los-angeles us-miami us-new-york us-philadelphia-pa us-washington vn-hanoi vn-ho-chi-minh-city""".split())
TRAM = set("""at-graz at-innsbruck at-linz at-vienna be-antwerpen be-brussels be-gent be-liege ba-sarajevo bg-sofia hr-osijek hr-zagreb cz-brno
cz-liberec cz-olomouc cz-ostrava cz-pilsen cz-prague dk-arhus dk-copenhagen dk-odense ee-tallinn fi-helsinki fi-tampere fr-angers fr-avignon
fr-besancon fr-bordeaux fr-brest fr-caen fr-clermont-ferrand fr-dijon fr-grenoble fr-le-havre fr-le-mans fr-lille fr-lyon fr-marseille
fr-montpellier fr-mulhouse fr-nantes fr-nice fr-orleans fr-paris fr-reims fr-rouen fr-saint-etienne fr-strasbourg fr-toulouse fr-tours
fr-valenciennes de-augsburg de-berlin de-bielefeld de-bochum de-bonn de-braunschweig de-bremen de-chemnitz de-cologne de-cottbus de-darmstadt
de-dortmund de-dresden de-dusseldorf de-erfurt de-essen de-frankfurt de-freiburg de-halle-saale de-heidelberg de-hannover de-jena de-kassel
de-leipzig de-magdeburg de-mainz de-mannheim de-munich de-nuremberg de-potsdam de-rostock de-saarbrucken de-stuttgart de-ulm de-wurzburg
gr-athens hu-budapest hu-debrecen hu-miskolc hu-szeged ie-dublin it-bergamo it-cagliari it-florence it-messina it-venice it-milan it-naples
it-padova it-palermo it-rome it-sassari it-trieste it-turin lv-daugavpils lv-liepaja lv-riga lu-luxembourg nl-amsterdam nl-rotterdam nl-utrecht
no-bergen no-oslo no-trondheim pl-bydgoszcz pl-czestochowa pl-gdansk pl-grudziadz pl-katowice pl-krakow pl-lodz pl-olsztyn pl-poznan
pl-szczecin pl-torun pl-warsaw pl-wroclaw pt-lisbon pt-porto ro-arad ro-bucharest ro-cluj-napoca ro-craiova ro-galati ro-iasi ro-oradea
ro-ploiesti ro-timisoara rs-belgrade sk-bratislava sk-kosice es-alicante es-barcelona es-bilbao es-cadiz es-granada es-madrid es-malaga
es-murcia es-seville es-valencia es-zaragoza es-la-laguna se-gothenburg se-lund se-stockholm ch-basel ch-bern ch-geneva ch-lausanne
ch-neuchatel ch-zurich gb-birmingham gb-edinburgh gb-london gb-manchester gb-newcastle gb-nottingham gb-sheffield tr-antalya tr-bursa
tr-eskisehir tr-gaziantep tr-istanbul tr-izmir tr-izmit tr-kayseri tr-konya tr-samsun ca-edmonton ca-waterloo-ontario ca-ottawa ca-toronto
mx-guadalajara mx-mexico-city us-boston us-buffalo-ny us-el-paso-tx us-los-angeles us-new-orleans-louisiana us-philadelphia-pa us-san-diego
au-adelaide au-canberra au-melbourne au-sydney ar-buenos-aires bo-cochabamba br-rio-de-janeiro co-medellin cn-beijing cn-chengdu cn-guangzhou
cn-nanjing cn-shanghai cn-shenzhen cn-suzhou cn-wuhan hk-hong-kong jp-kyoto jp-tokyo tw-kaohsiung ma-casablanca ma-rabat tn-tunis ae-dubai""".split())
mancano = sorted((METRO | TRAM) - set(citta))
assert not mancano, mancano

QUARTIERI = {  # id: ([quartieri], fonte_id, url, stato)
 "es-madrid": (["Moncloa", "Argüelles", "Malasaña"], "q_madrid", "https://housinganywhere.com/Madrid--Spain/madrid-neighborhood-guide", "estimated"),
 "es-malaga": (["Teatinos", "El Ejido – Capuchinos"], "q_malaga", "https://uniscopio.com/blog/mejores-barrios-estudiantes-malaga/", "estimated"),
 "it-rome": (["San Lorenzo", "Pigneto", "Piazza Bologna"], "q_roma", "https://www.uniroma1.it/en/node/533814", "verified"),
 "pt-lisbon": (["Arroios", "Alvalade (Cidade Universitária)", "São Sebastião"], "q_lisbona", "https://www.idealista.pt/en/news/lifestyle-in-portugal/2025/04/25/69401-six-best-student-areas-in-lisbon-where-to-live", "estimated"),
 "de-berlin": (["Neukölln", "Friedrichshain", "Wedding"], "q_berlino", "https://housinganywhere.com/Berlin--Germany/neighborhood-guide-Berlin", "estimated"),
 "cz-prague": (["Žižkov", "Vinohrady", "Holešovice"], "q_praga", "https://erasmusplay.com/en/praha/student-neighbourhoods-in-praha.html", "estimated"),
 "fr-paris": (["Quartier Latin (5e)", "13e arrondissement", "14e (Montparnasse)"], "q_parigi", "https://www.immojeune.com/appartement-etudiant/paris-75.html", "estimated"),
 "nl-amsterdam": (["De Pijp", "Oud-West", "Watergraafsmeer (Science Park)"], "q_amsterdam", "https://www.uva.nl/en/education/bachelor-s/practical-matters/living-in-amsterdam/amsterdam-neighbourhoods", "verified"),
 "at-vienna": (["Alsergrund (9.)", "Wieden (4.)", "Leopoldstadt (2.)"], "q_vienna", "https://erasmusplay.com/en/wien/student-neighbourhoods-in-wien.html", "estimated"),
 "be-brussels": (["Ixelles", "Etterbeek", "Saint-Gilles"], "q_bruxelles", "https://housinganywhere.com/s/Brussels--Belgium/student-accommodation", "estimated"),
 "pl-warsaw": (["Śródmieście", "Powiśle", "Mokotów"], "q_varsavia", "https://www.profee.com/articles/best-neighbourhoods-warsaw-students", "estimated"),
 "hu-budapest": (["VII – Erzsébetváros", "VIII – Józsefváros", "IX – Ferencváros"], "q_budapest", "https://housiko.com/en-hu/blog/student-housing-in-budapest", "estimated"),
 "ie-dublin": (["Rathmines", "Phibsborough", "Stoneybatter"], "q_dublino", "https://erasmusplay.com/en/dublin/student-neighbourhoods-in-dublin.html", "estimated"),
 "dk-copenhagen": (["Nørrebro", "Vesterbro", "Østerbro"], "q_copenaghen", "https://erasmusplay.com/en/k%C3%B8benhavn/student-neighbourhoods-in-k%C3%B8benhavn.html", "estimated"),
 "se-stockholm": (["Lappis (Lappkärrsberget)", "Södermalm", "Vasastan"], "q_stoccolma", "https://kth.se/blogs/studentblog/2022/05/where-to-live-in-stockholm", "estimated"),
 "fi-helsinki": (["Kallio", "Töölö", "Otaniemi (Espoo, campus Aalto)"], "q_helsinki", "https://ourblogs.aalto.fi/more-than-the-degree/living-in-otaniemi-a-key-to-an-easy-student-life", "estimated"),
}
for cid, (_, fid, url, st) in QUARTIERI.items():
    nuova_fonte(fid, f"Guida ai quartieri per studenti – {cid}", url.split("/")[2], "guida_settore" if st == "estimated" else "universita", url,
                "Fonte di settore (piattaforme di alloggi, blog universitari). Il quartiere va confermato con il racconto degli studenti." if st == "estimated" else
                "Pagina dell'università con le zone in cui vivono gli studenti.", copre="Quartieri frequentati dagli studenti")

pratiche = []
for cid, c in sorted(citta.items()):
    modi = (["Metro"] if cid in METRO else []) + (["Tram / metro leggera"] if cid in TRAM else []) + ["Autobus"]
    rotaia = [m for m in modi if m != "Autobus"]
    e = c.get("eche") or {}
    nuni = e.get("universita", 0)
    q = QUARTIERI.get(cid)
    pratiche.append(dict(city_id=cid,
        trasporti=dict(riga=" · ".join(modi), mezzi=modi,
            verification_status="verified" if rotaia else "estimated",
            source_id=("wiki_metro" if cid in METRO else "wiki_tram") if rotaia else "handover_redazione",
            metodo="Metro e tram/metro leggera dagli elenchi Wikipedia dei sistemi esistenti; l'autobus urbano è una deduzione (presente in ogni città universitaria). Treni suburbani non inclusi.",
            nota=None if rotaia else "Nessuna metro o tram negli elenchi consultati: solo autobus (deduzione)."),
        quartieri_studenti=dict(valori=q[0], verification_status=q[3], source_id=q[1], source_url=q[2]) if q else
            dict(valori=None, verification_status="unavailable", source_id=None, source_url=None),
        vita_erasmus=dict(testo=(f"{nuni} {'università' if nuni != 1 else 'università'} con Carta Erasmus" if nuni else None),
            universita_eche=nuni or None, istituti_eche=e.get("istituti_totali") or None,
            verification_status="official" if nuni else "unavailable", source_id="eche_2026" if nuni else None,
            nota="Numero di istituti di tipo 'università' (tipo dedotto dal nome) nell'elenco ECHE ufficiale del 24/09/2026."),
        retrieved_at=OGGI))
json.dump({"schema": "2.2", "generato": OGGI,
           "descrizione": "Informazioni brevi per la City Preview espansa: trasporti in una riga, al massimo tre quartieri per studenti, "
                          "un dato verificabile sulla vita Erasmus (università con Carta Erasmus).",
           "pratiche": pratiche}, open(f"{D}/city-practical.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(sj, open(f"{D}/sources.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

# ============================================================= 4. COPERTURA
cap = {c["id"] for c in citta.values() if c["is_capital"]}
uniEU = {c["id"] for c in citta.values() if c.get("citta_universitaria_erasmus") and c["erasmus_statuto"] == "membro_ue"}
sta = {x["city_id"] for x in stagioni}
lv = {x["city_id"]: x["verification_status"] for x in lingue}
rows = []
for cid, c in sorted(citta.items()):
    p = next(x for x in pratiche if x["city_id"] == cid)
    rows.append(dict(city_id=cid, citta=c["nome_ufficiale"], paese=c["paese"],
        gruppo="capitale" if cid in cap else ("universitaria_UE" if cid in uniEU else "altra"),
        lingue=lv[cid], clima_stagioni="sì" if cid in sta else "no",
        trasporti=p["trasporti"]["verification_status"], quartieri="sì" if p["quartieri_studenti"]["valori"] else "no",
        vita_erasmus="sì" if p["vita_erasmus"]["testo"] else "no"))
with open(f"{R}/city-info-coverage.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)

def pct(sel, cond):
    s = [r for r in rows if sel(r)]
    return f"{sum(cond(r) for r in s)}/{len(s)} ({round(100 * sum(cond(r) for r in s) / len(s))}%)"
grp = {"tutte": lambda r: True, "capitali": lambda r: r["gruppo"] == "capitale", "universitarie_UE": lambda r: r["gruppo"] == "universitaria_UE"}
stat = {g: dict(lingue_verificate=pct(f, lambda r: r["lingue"] == "verified"), lingue_compilate=pct(f, lambda r: True),
                clima=pct(f, lambda r: r["clima_stagioni"] == "sì"), trasporti_rotaia_verificata=pct(f, lambda r: r["trasporti"] == "verified"),
                quartieri=pct(f, lambda r: r["quartieri"] == "sì"), vita_erasmus=pct(f, lambda r: r["vita_erasmus"] == "sì"))
        for g, f in grp.items()}
json.dump(stat, open("/home/claude/dest/build/stats4.json", "w"), ensure_ascii=False, indent=1)
shutil.copy("/home/claude/dest/build/docs/city-info-method.md", f"{R}/city-info-method.md")
shutil.copy("/home/claude/dest/build/lingue.py", f"{R}/lingue.py")
shutil.copy("/home/claude/dest/build/build4_city_info.py", f"{R}/build4_city_info.py")
print(json.dumps(stat, ensure_ascii=False, indent=1))
for n in ("README.md",): shutil.copy(f"/home/claude/dest/build/docs/{n}", f"{OUT}/{n}")
shutil.copy("/home/claude/dest/build/docs/progress.md", f"{R}/progress.md")
shutil.copy("/home/claude/dest/build/docs/DATA_QUALITY_REPORT.md", f"{OUT}/reports/DATA_QUALITY_REPORT.md")
