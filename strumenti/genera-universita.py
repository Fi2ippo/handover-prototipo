"""Genera sito/data/universita.json dall'elenco ufficiale ECHE e dal catalogo HANDOVER."""
import csv
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
CSV_ECHE = RADICE / "dati/fonti_originali/ECHE_holders_2026-09-24.csv"
METADATI = RADICE / "dati/HANDOVER_DESTINATIONS/data/institutions.json"
CITTA = RADICE / "sito/data/citta.json"
ALIAS = Path(__file__).with_name("alias-universita.json")
USCITA = RADICE / "sito/data/universita.json"

ISO = {"EL": "GR", "UK": "GB"}
PREFISSI = {
    "A": "AT", "B": "BE", "D": "DE", "E": "ES", "F": "FR", "G": "GR",
    "I": "IT", "IRL": "IE", "LUX": "LU", "N": "NO", "P": "PT", "S": "SE", "SF": "FI", "UK": "GB",
}
PAROLE_BREVI = set("a al alla con da de degli dei del dell della delle des di do dos du e ed en et i il in la le lo y of per su the und van von z".split())
SIGLE = set("CFA CIFP CNAM EPFL ETH IED IES IFSI IMT ITS IULM KTH LUISS NABA SNS SISSA".split())
RIGA_POSTALE = re.compile(r"^(?:(?:[A-Z]{1,3}-)?\d[\d-]*(?: [A-Z]{2}(?=\s))?)\s+")
TIPI_UNIVERSITA = {"universita", "universita_arte"}


def carica_json(percorso):
    return json.loads(percorso.read_text(encoding="utf-8"))


def pulisci(testo):
    return " ".join((testo or "").strip().split())


def normalizza(testo):
    decomposto = unicodedata.normalize("NFKD", testo.casefold())
    semplice = "".join(c for c in decomposto if not unicodedata.combining(c))
    return " ".join(re.findall(r"[^\W_]+", semplice.replace("’", "").replace("'", "")))


def codice_pulito(testo):
    return re.sub(r"\s+", "", testo.upper())


def nome_leggibile(testo):
    testo = pulisci(testo)
    if testo.isupper():
        def formatta(m):
            parola = m[0]
            minuscola = parola.lower()
            if parola in SIGLE or re.fullmatch(r"[IVX]{2,4}", parola):
                return parola
            return minuscola if m.start() and minuscola in PAROLE_BREVI else minuscola.capitalize()

        testo = re.sub(r"[^\W\d_]+", formatta, testo)
    return re.sub(r"\buniversita[’']?(?!\w)", "Università", testo, flags=re.I)


def nome_breve(nome):
    return re.sub(r"^Università degli Studi (di )?", lambda m: "Università " + (m[1] or ""), nome, flags=re.I)


def codice_e_sede(codice):
    corrispondenza = re.match(r"([A-Z]{1,3})(?:\s+|(?<=CH)-)(.+)", codice)
    if corrispondenza is None:
        corrispondenza = re.match(r"(IRL|LUX|RS)(.+)", codice)
    if corrispondenza is None:
        return "", ""
    prefisso, sede = corrispondenza.groups()
    return PREFISSI.get(prefisso, prefisso), re.sub(r"\d+$", "", sede).strip()


def leggi_righe(paesi_validi):
    with CSV_ECHE.open(encoding="utf-8-sig", newline="") as file:
        lettore = csv.reader(file)
        intestazione = next(lettore)
        inizio_indirizzo = intestazione.index("street")
        for valori in lettore:
            codice = valori[intestazione.index("erasmus_code")]
            paese_codice, sede = codice_e_sede(codice)
            if len(valori) == len(intestazione) and valori[intestazione.index("country_cd")] in paesi_validi:
                riga = dict(zip(intestazione, valori))
            else:
                # La parte iniziale del CSV è stabile. Il paese delimita i campi dell'indirizzo,
                # che nelle righe disallineate possono occupare un numero diverso di colonne.
                coda = valori[inizio_indirizzo:]
                opzioni = [i for i, campo in enumerate(coda) if campo in paesi_validi]
                indice = next((i for i in reversed(opzioni) if ISO.get(coda[i], coda[i]) == paese_codice),
                              opzioni[-1] if opzioni else len(coda))
                riga = dict(zip(intestazione[:inizio_indirizzo], valori[:inizio_indirizzo]))
                riga["country_cd"] = coda[indice] if indice < len(coda) else paese_codice
                riga["city"] = next((x for x in reversed(coda[1:indice]) if normalizza_citta(x, paesi_validi)), "")
            yield riga, paese_codice, sede


def normalizza_citta(citta, paesi_validi):
    citta = RIGA_POSTALE.sub("", pulisci(citta))
    citta = re.sub(r"\s+cedex(?:\s+\w+)?$", "", citta, flags=re.I)
    if not citta or citta in paesi_validi or "://" in citta or citta == "#N/A":
        return ""
    return citta if any(c.isalpha() for c in citta) else ""


def main():
    citta = carica_json(CITTA)["citta"]
    per_id = {d["id"]: d for d in citta}
    per_nome = defaultdict(set)
    per_codice_sede = defaultdict(set)
    for d in citta:
        paese = d["codicePaese"]
        for nome in [d["nome"], d.get("nomeUfficiale"), *d.get("alias", [])]:
            if nome:
                chiave = normalizza(nome)
                per_nome[(paese, chiave)].add(d["id"])
                per_codice_sede[(paese, chiave.replace(" ", ""))].add(d["id"])

    metadati = {codice_pulito(d["erasmus_code"]): d for d in carica_json(METADATI)["istituti"]}
    alias = {codice_pulito(codice): dati for codice, dati in carica_json(ALIAS).items()}
    paesi_validi = {d["paese"] for d in metadati.values()} | set(ISO)
    istituti = []
    codici = set()
    for riga, paese_codice, sede in leggi_righe(paesi_validi):
        codice = pulisci(riga["erasmus_code"])
        chiave = codice_pulito(codice)
        if not codice or chiave in codici:
            raise ValueError(f"Codice Erasmus mancante o duplicato: {codice!r}")
        codici.add(chiave)
        dati = metadati.get(chiave, {})
        varianti = alias.get(chiave, {})
        paese = ISO.get(riga["country_cd"], riga["country_cd"]) or dati.get("paese") or paese_codice
        # Il codice identifica la registrazione: una sede può essere oltre confine.
        if chiave == "ISAN-MAR01":
            paese = "SM"
        localita = normalizza_citta(riga["city"], paesi_validi)
        if not localita:
            localita = normalizza_citta(dati.get("citta_dichiarata"), paesi_validi)
        omonime = per_nome.get((paese, normalizza(localita)), set())
        id_citta = next(iter(omonime)) if len(omonime) == 1 else None
        mappata = per_id.get(dati.get("city_id"))
        if id_citta is None and mappata and mappata["codicePaese"] == paese:
            id_citta = mappata["id"]
        if not localita and not id_citta:
            corrispondenze = per_codice_sede[(paese, normalizza(sede).replace(" ", ""))]
            if len(corrispondenze) == 1:
                id_citta = next(iter(corrispondenze))
        luogo = per_id[id_citta]["nome"] if id_citta and (
            not localita or id_citta in omonime
        ) else nome_leggibile(localita)

        nome = varianti.get("nome") or nome_leggibile(riga["legal_name"])
        tipi = dati.get("tipo")
        universita = tipi in TIPI_UNIVERSITA if tipi else bool(re.search(r"universit|universidad|politecnic", normalizza(nome)))
        istituti.append({
            "codice": codice,
            "nome": nome,
            "nomeBreve": varianti.get("nomeBreve") or nome_breve(nome),
            "citta": luogo,
            "paese": paese,
            "tipo": "universita" if universita else "altro",
            "alias": varianti.get("alias", []),
            "partenza": id_citta,
        })

    mancanti = alias.keys() - codici
    if mancanti:
        raise ValueError("Alias con codice assente nel CSV: " + ", ".join(sorted(mancanti)))
    istituti.sort(key=lambda d: (normalizza(d["nome"]), d["codice"]))
    intestazione = {
        "fonte": "Elenco ufficiale ECHE della Commissione europea, 24/09/2026",
        "nota": "Tipo dedotto dal nome. Le associazioni con la mappa usano il catalogo HANDOVER.",
    }
    with USCITA.open("w", encoding="utf-8") as uscita:
        json_breve = lambda dati: json.dumps(dati, ensure_ascii=False, separators=(",", ":"))
        uscita.write(json_breve(intestazione)[:-1] + ',\n"istituti":[\n')
        uscita.write(",\n".join(json_breve(istituto) for istituto in istituti))
        uscita.write("\n]}\n")
    mappati = sum(d["partenza"] is not None for d in istituti)
    print(f"{len(istituti)} istituti in {len({d['paese'] for d in istituti})} paesi e territori, {mappati} collegati alla mappa.")


if __name__ == "__main__":
    main()
