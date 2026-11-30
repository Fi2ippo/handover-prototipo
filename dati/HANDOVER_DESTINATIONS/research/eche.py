"""Ordina l'elenco ufficiale ECHE (Commissione europea, 24/09/2026) e lo collega alle città HANDOVER.
Il tipo di istituto è dedotto dal nome con regole fisse (stato 'estimated'): il file ufficiale non ha un campo 'tipo'."""
import csv, re, unicodedata, collections, json

PAESI_UE = set("AT BE BG HR CY CZ DK EE FI FR DE EL HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split())
ASSOCIATI = set("IS LI NO MK RS TR".split())
ISO = {"EL": "GR", "UK": "GB"}  # codici Erasmus -> ISO 3166

def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().upper()
    return re.sub(r"[^A-Z]+", " ", s).strip()

R = lambda *p: re.compile("|".join(p))
FP = R(r"^I ?E ?S\b", r"^IES\b", r"\bINSTITUTO DE EDUCACION SECUNDARIA\b", r"\bEDUCACION SECUNDARIA\b", r"\bLYCEE\b", r"\bCIFP\b", r"\bCPIFP\b", r"\bIFP\b",
       r"\bFORMACION PROFESIONAL\b", r"\bCOLEGIO\b", r"\bCENTRO DE EDUCACION\b", r"\bCENTRO DE FORMACION\b", r"\bISTITUTO DI ISTRUZIONE\b", r"\bISTITUTO TECNICO\b",
       r"\bITS\b", r"\bLICEO\b", r"\bINSTITUT D ENSEIGNEMENT\b", r"\bCFA\b", r"\bGRETA\b", r"\bUNIVERSIDAD LABORAL\b", r"\bINS\b", r"\bINSTITUT ESCOLA\b",
       r"\bESCOLA PROFISSIONAL\b", r"\bINSTITUTO SUPERIOR DE FORMACION\b", r"\bCENTRE DE FORMATION\b", r"\bCDP\b", r"\bCES\b", r"\bSCUOLA SUPERIORE PER MEDIATORI\b", r"SECUNDARIA", r"SECUNDARIA", r"EDUCACIO SECUNDARIA", r"\bC I F P\b", r"ESCUELAS? PROFESIONAL", r"\bLPO\b", r"\bLP\b", r"MAISON FAMILIALE", r"\bEPLEFPA\b", r"\bOGEC\b", r"\bEPLEA\b", r"\bLEGTA\b", r"\bCENTRE SCOLAIRE\b", r"\bINSTITUT ESCOLA\b", r"\bESCOLA PROFISSIONAL\b", r"\bGYMNASIUM\b", r"\bCENTRO FP\b", r"\bCPFP\b", r"\bFP\b")
UNI = R(r"RHEINISCH WESTFAELISCHE TECHNISCHE HOCHSCHULE", r"TAMPEREEN KORKEAKOULUSAATIO", r"VYSOKE UCENI", r"UNIVERSIT", r"\bUNIV", r"FERNUNI", r"\bUCZELNIA\b", r"UNIWERSYTET", r"UNIVERZ", r"YLIOPISTO", r"EGYETEM", r"ULIKOOL", r"SVEUCILISTE", r"PANEPISTIM", r"POLITECNIC", r"POLITECHNIK",
        r"POLITEHNIC", r"TECHNISCHE UNIV", r"\bKTH\b", r"\bETH\b", r"\bEPFL\b", r"SORBONNE", r"SAPIENZA", r"SCUOLA NORMALE", r"TRINITY COLLEGE",
        r"IMPERIAL COLLEGE", r"KING S COLLEGE", r"UNIVERSITY COLLEGE", r"LONDON SCHOOL OF ECONOMICS", r"KAROLINSKA", r"UNIVERSITEIT",
        r"HASKOLI ISLANDS", r"TECHNICAL UNIVERSITY", r"\bTU\b")
ARTE = R(r"CONSERVATOR", r"\bKUNST", r"KUNSTE", r"\bARTE\b", r"\bARTES\b", r"\bARTS?\b", r"BEAUX ARTS", r"BELLE ARTI", r"\bMUSI[CK]", r"\bMUSICA\b",
         r"\bDANZA\b", r"\bDANCE\b", r"\bDANSE\b", r"\bTANZ", r"DRAMA", r"DRAMATIC", r"\bTHEAT", r"\bTEATRO\b", r"\bDESIGN\b", r"\bDISENO\b", r"\bCINEMA\b",
         r"\bFILM\b", r"ACCADEMIA", r"\bMODA\b", r"\bFASHION\b", r"\bARCHITECT")
APPL = R(r"AUGSTSKOLA", r"^FH\b", r"KOLEDZ", r"VELEUCILISTE", r"FAKULTETA", r"SXOLI", r"SCHOLI", r"\bIFSI\b", r"FORMATION EN SOINS", r"HAUTE ECOLE", r"HOCHSCHULE", r"HOGESCHOOL", r"HOGSKOL", r"HOEGSKOL", r"HOGSKOLA", r"KORKEAKOULU", r"APPLIED SCIENCES", r"POLYTECHNIC", r"POLITECNICO DO",
         r"INSTITUTO POLITECNICO", r"VYSOKA SKOLA", r"SZKOLA WYZSZA", r"WYZSZA SZKOLA", r"AKADEMIA", r"KOLEGIJA", r"\bECOLE\b", r"\bESCUELA SUPERIOR\b",
         r"\bACADEM", r"\bAKADEM", r"BUSINESS SCHOOL", r"\bCOLLEGE\b", r"\bINSTITUT\b", r"\bINSTITUTE\b", r"\bINSTITUTO SUPERIOR\b", r"FACHHOCHSCHULE", r"VISOKA SKOLA",
         r"\bSCHOOL\b", r"\bSCUOLA\b", r"\bESCOLA SUPERIOR\b", r"\bCENTRO UNIVERSITARIO\b", r"\bIUT\b")

def tipo(nome):
    n = norm(nome)
    if FP.search(n): return "scuola_formazione_professionale"
    if re.search(r"APPLIED SCIENCES|FACHHOCHSCHULE|AMMATTIKORKEAKOULU|NAUK STOSOWANYCH", n): return "istituto_superiore_o_scienze_applicate"
    if UNI.search(n):
        return "universita_arte" if re.search(r"CONSERVATOR|KUNST|MUSI[CK]|\bARTS?\b|BEAUX ARTS", n) else "universita"
    if ARTE.search(n): return "istituto_arte_musica_design"
    if APPL.search(n): return "istituto_superiore_o_scienze_applicate"
    return "altro_da_verificare"

def carica(path):
    righe = list(csv.DictReader(open(path, encoding="utf-8-sig")))
    for r in righe:
        r["iso"] = ISO.get(r["country_cd"], r["country_cd"])
        r["tipo"] = tipo(r["legal_name"])
        if r["tipo"] != "universita" and r["country_cd"] == "ES" and re.match(r"(INSTITUT|INSTITUTO) ", norm(r["legal_name"])) and "SUPERIOR" not in norm(r["legal_name"]):
            r["tipo"] = "scuola_formazione_professionale"
        r["citta_norm"] = norm(r["city"])
        r["area"] = "UE" if r["country_cd"] in PAESI_UE else ("associato" if r["country_cd"] in ASSOCIATI else "altro")
    return righe

if __name__ == "__main__":
    import sys
    rr = carica(sys.argv[1])
    print(collections.Counter(r["tipo"] for r in rr))
    for t in ("universita", "altro_da_verificare", "istituto_superiore_o_scienze_applicate"):
        sub = [r for r in rr if r["tipo"] == t]
        import random; random.seed(1)
        print("\n==", t); [print("  ", r["country_cd"], r["legal_name"][:80]) for r in random.sample(sub, 25)]
