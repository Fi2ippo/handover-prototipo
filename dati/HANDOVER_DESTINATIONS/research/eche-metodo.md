# Elenco ECHE: come è stato ordinato

**Fonte.** Commissione europea, "Higher education institutions holding an ECHE 2021-2027". L'elenco è aggiornato al 24/09/2026.

Il file Excel ufficiale è stato letto nel browser e convertito in CSV, senza modificare i dati. Ha tre fogli:

| Foglio | Istituti | Note |
|---|---|---|
| Titolari ECHE | 6.349 | |
| Regno Unito | 163 | |
| Svizzera | 52 | Carta valida solo quando la Svizzera sarà associata al programma |

## 1. Tipo di istituto (stato `estimated`)

L'elenco ufficiale non dice che tipo di scuola sia ogni istituto. Il tipo è dedotto dal nome legale con regole fisse (`eche.py`), applicate in quest'ordine:

| Ordine | Tipo | Esempi di parole nel nome |
|---|---|---|
| 1 | `scuola_formazione_professionale` | IES, Lycée, CIFP, istruzione secondaria, Colegio, ITS |
| 2 | `universita` | Universidad, Università, Uniwersytet, Yliopisto, Egyetem, Politecnico, Technische Universität |
| 3 | `universita_arte` | università con "arte" o "musica" nel nome |
| 4 | `istituto_arte_musica_design` | conservatori, accademie di belle arti, scuole di design |
| 5 | `istituto_superiore_o_scienze_applicate` | Hochschule, Hogeschool, Högskola, Ammattikorkeakoulu, Instituto Politécnico, École, Akademia |
| 6 | `altro_da_verificare` | tutto il resto (circa 1.170 istituti, quasi tutti scuole professionali o enti di formazione) |

**Limiti.** Alcune università europee si chiamano Hochschule o Högskola. Sono state corrette a mano RWTH Aachen e la fondazione dell'Università di Tampere. Altre potrebbero essere finite fra le scienze applicate. Il conteggio delle università per città è quindi una stima per difetto.

## 2. Città

Ogni città con almeno un'università è stata abbinata a GeoNames cities1000 (CC BY 4.0).

**Come si abbina.** Si cerca il nome esatto, nella lingua locale o in inglese. Se il nome contiene un quartiere più la città, per esempio "KADIKOY ISTANBUL", vale la città quando ha almeno 200.000 abitanti.

**Correzioni manuali:**
- Salamanca: GeoNames aveva abbinato un quartiere omonimo di Madrid.
- Brno střed è stato accorpato a Brno.
- Campanillas è stata assegnata a Málaga.
- Hanno ora una città propria: Alcalá de Henares, Vic e Mont-Saint-Aignan (accorpato a Rouen).

**Accorpamenti metropolitani.** Le sedi nei comuni dell'area metropolitana sono assegnate alla città dove vive lo studente, secondo la tabella `METRO` in `build3_eche.py`:
- Nanterre, Créteil, Saint-Denis e Versailles → Parigi;
- Pozuelo e Móstoles → Madrid;
- Leioa → Bilbao.

**Fuori ambito:**
- territori francesi e olandesi d'oltremare (Cayenne, Nouméa, Tahiti, Pointe-à-Pitre, Mayotte, Oranjestad, Willemstad);
- San Marino;
- Malnava (Lettonia).

Gli istituti non universitari restano tutti in `institutions.json`. Hanno `city_id` solo se si trovano in una città che ha anche un'università.

## 3. Che cosa NON dice l'elenco

L'elenco dice quali istituti possono fare Erasmus, non con chi hanno accordi. Per sapere da quale università si può andare in quale altra servono gli accordi bilaterali delle singole università.
