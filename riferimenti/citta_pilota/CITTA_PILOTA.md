# HANDOVER: le 7 città pilota, dati verificati

Versione 2, del 24 novembre 2026. Rispetto alla versione 1 ho verificato i 6 punti rimasti aperti.

Le città sono 7: Málaga, Lisbona, Barcellona, Atene, Praga, Berlino e Copenaghen. Gli stessi dati, pronti per il sito, sono nel file `citta-pilota.json` in questa stessa cartella.

Gli importi in corone sono convertiti in euro con i cambi della Banca centrale europea del 17 novembre 2026: 1 € = 24,387 corone ceche (CZK) e 7,4749 corone danesi (DKK).

---

## 1. Riepilogo da mostrare nel sito

| Città | Affitto stanza al mese | Spese da studente al mese | In tutto al mese | Spese di una persona qualsiasi (Numbeo) | Lingua | Università |
|---|---|---|---|---|---|---|
| Málaga | ≈ 450 € | ≈ 550 € | ≈ 1.000 € | 725 € | spagnolo | Universidad de Málaga |
| Lisbona | ≈ 570 € | ≈ 330 € | ≈ 900 € | 758 € | portoghese | Universidade de Lisboa |
| Barcellona | ≈ 600 € | ≈ 650 € | ≈ 1.250 € | 834 € | spagnolo, catalano | Universitat de Barcelona |
| Atene | ≈ 415 € | ≈ 535 € | ≈ 950 € | 839 € | greco | Univ. Nazionale Kapodistriaca |
| Praga | ≈ 490 € | ≈ 350 € | ≈ 840 € | 792 € | ceco | Univerzita Karlova |
| Berlino | ≈ 659 € | ≈ 400 € | ≈ 1.060 € | 1.047 € | tedesco | Humboldt-Universität |
| Copenaghen | ≈ 800 € | ≈ 740 € | ≈ 1.540 € | 1.200 € | danese | Københavns Universitet |

Come leggere le colonne:
- **Spese da studente:** sono stime prese dalle università o da guide ufficiali per studenti internazionali. Sono quelle da mostrare nel sito.
- **Numbeo:** stima la spesa di un adulto qualsiasi, quindi più alta. La teniamo solo come riferimento massimo.

---

## 2. I 6 punti verificati

**1. Minime invernali di Copenaghen.** Sono sotto zero: −0,7° a gennaio e −0,9° a febbraio, nella media 1991–2020. Nella tabella di Wikipedia usata prima il segno meno era sparito. Correzione fatta.

**2. Clima di Lisbona e di Atene.**
- Lisbona ora usa i dati ufficiali 1991–2020 dell'IPMA, il servizio meteo portoghese, per la stazione Lisboa / Gago Coutinho. Sostituiscono la vecchia tabella 1981–2010.
- Per Atene non esiste una tabella 1991–2020 consultabile del servizio meteo greco (HNMS). Uso quella del centro di Atene 1991–2020, che è coerente con la serie dell'Osservatorio nazionale di Atene (stazione di Thissio). Lo segno come «verificato», non come «ufficiale».

**3. Abbonamento ridotto di Atene.** L'intero costa 30 € al mese. Gli studenti hanno metà prezzo, cioè 15 €, Erasmus compresi, se hanno la tessera universitaria greca. Finché la tessera non arriva vale quella dell'università di casa, sotto i 25 anni.

**4. Navegante di Lisbona sotto i 23 anni.**
- Da dicembre 2024 l'abbonamento è gratis per tutti i giovani fino a 23 anni, studenti e non. Si attiva su una tessera Navegante personale.
- Per gli Erasmus serve la dichiarazione di iscrizione dell'università di Lisbona: lo sconto sub23 si chiede con documento d'identità e certificato di iscrizione.
- Sopra i 23 anni l'abbonamento costa 40 € per l'area metropolitana, 30 € solo per la città.

**5. Affitto medio di Copenaghen.** Nessuna fonte affidabile pubblica una media delle stanze. L'Università di Copenaghen indica che la maggior parte costa tra 4.000 e 8.000 DKK. Usiamo il valore centrale, 6.000 DKK (circa 800 €), segnato come stima.

**6. Spese «da studente».** Per ogni città ho preso il budget indicato da un'università o da una guida ufficiale e ho tolto l'affitto. Il dettaglio è nella sezione 4. Sono forbici ampie: il questionario agli studenti servirà a stringerle.

---

## 3. Affitto di una stanza in appartamento condiviso

| Città | Valore | Fonte | Periodo |
|---|---|---|---|
| Málaga | 450 € | idealista | 2º trim. 2026 |
| Lisbona | 570 € | idealista Portogallo | 2º trim. 2026 |
| Barcellona | 600 € | idealista, rapporto sulle stanze | 1º–2º trim. 2026 |
| Atene | 415 € | HousingAnywhere, valore mediano | 3º trim. 2026 |
| Praga | 11.950 CZK ≈ 490 € | Sreality.cz, valore mediano (agenzia ČTK, 17 agosto 2026) | estate 2026 |
| Berlino | 659 € | MLP | 2026 |
| Copenaghen | ≈ 6.000 DKK ≈ 800 € | Università di Copenaghen (forbice 4.000–8.000 DKK) | 2026 |

## 4. Spese da studente, senza affitto

| Città | Valore usato | Forbice | Come è calcolato |
|---|---|---|---|
| Málaga | 550 € | 350–750 € | guida idealista per studenti in Spagna: 800–1.200 € al mese affitto compreso, meno 450 € di affitto |
| Lisbona | 330 € | 290–360 € | Universidade Católica Portuguesa: in media 860 € al mese, alloggio da 500 € |
| Barcellona | 650 € | 550–750 € | UPC (Universitat Politècnica de Catalunya): almeno 1.200 € al mese, stanza 450–650 € |
| Atene | 535 € | 285–785 € | Commissione europea, scheda Grecia: 700–1.200 € al mese in tutto, meno 415 € di affitto |
| Praga | 350 € | 250–455 € | VŠCHT, università di chimica di Praga: cibo 4.000–7.000 CZK, trasporti 130 CZK, altro 2.000–4.000 CZK |
| Berlino | 400 € | 300–500 € | Humboldt-Universität: altre spese 300–500 € al mese |
| Copenaghen | 740 € | 730–745 € | Università di Copenaghen: 1.280–1.800 € al mese in tutto, meno la stanza |

## 5. Trasporti

| Città | Intero | Per studenti o giovani |
|---|---|---|
| Málaga | 23,95 € al mese | Tarjeta Estudiante EMT, ridotta |
| Lisbona | 40 € (30 € solo città) | gratis fino a 23 anni |
| Barcellona | 22,80 € al mese | T-jove: 45,50 € per 90 giorni (circa 15 € al mese), sotto i 30 anni |
| Atene | 30 € al mese | 15 € con la tessera universitaria, Erasmus compresi |
| Praga | 550 CZK ≈ 22,55 € al mese | sconto per studenti 18–26 anni |
| Berlino | 63 € (Deutschlandticket) | Deutschlandsemesterticket: 37,80 € al mese |
| Copenaghen | ≈ 600 DKK ≈ 80 € | Ungdomskort per studenti |

## 6. Clima nel semestre

I valori sono medie 1991–2020:
- «max» è la temperatura massima di giorno;
- «min» è la minima di notte;
- «pioggia» è la pioggia totale del mese, in mm.

### Primavera: febbraio, aprile, giugno

| Città | Feb max / min | Feb pioggia | Apr max / min | Apr pioggia | Giu max / min | Giu pioggia |
|---|---|---|---|---|---|---|
| Málaga | 18,1° / 8,6° | 58,9 | 21,9° / 12,0° | 41,4 | 28,5° / 18,6° | 4,4 |
| Lisbona | 15,7° / 8,4° | 71,2 | 19,9° / 11,8° | 63,4 | 26,1° / 16,5° | 13,4 |
| Barcellona | 14,5° / 5,9° | 30,1 | 18,5° / 10,4° | 47,3 | 25,5° / 17,9° | 26,3 |
| Atene | 14,2° / 7,3° | 44,4 | 21,1° / 12,3° | 27,6 | 31,6° / 21,6° | 11,6 |
| Praga | 4,7° / −1,9° | 21,5 | 15,4° / 4,6° | 26,8 | 23,5° / 12,5° | 77,7 |
| Berlino | 5,1° / −0,8° | 36,0 | 15,1° / 5,2° | 29,3 | 23,1° / 12,8° | 58,2 |
| Copenaghen | 3,7° / −0,9° | 39,9 | 11,5° / 3,5° | 34,3 | 19,6° / 11,4° | 63,7 |

### Autunno: settembre, novembre, gennaio

| Città | Set max / min | Set pioggia | Nov max / min | Nov pioggia | Gen max / min | Gen pioggia |
|---|---|---|---|---|---|---|
| Málaga | 28,4° / 19,2° | 25,2 | 20,4° / 11,5° | 79,3 | 17,4° / 8,1° | 62,3 |
| Lisbona | 26,8° / 17,4° | 35,9 | 17,6° / 11,2° | 114,6 | 14,4° / 7,8° | 95,9 |
| Barcellona | 26,0° / 18,0° | 86,1 | 17,6° / 9,1° | 45,5 | 14,0° / 5,5° | 41,3 |
| Atene | 29,6° / 20,4° | 25,8 | 18,9° / 12,2° | 70,8 | 13,3° / 7,1° | 55,6 |
| Praga | 20,1° / 9,9° | 41,8 | 7,4° / 2,0° | 30,2 | 2,7° / −2,4° | 25,4 |
| Berlino | 19,9° / 10,9° | 46,6 | 8,0° / 2,7° | 41,7 | 3,6° / −1,4° | 47,7 |
| Copenaghen | 17,6° / 11,1° | 62,6 | 7,7° / 3,7° | 57,5 | 3,4° / −0,7° | 54,1 |

Da dove vengono i dati del clima:
- **Málaga, Praga, Berlino:** normali climatiche dell'Organizzazione meteorologica mondiale, ufficiali.
- **Lisbona:** IPMA 1991–2020, ufficiale.
- **Barcellona:** AEMET, il servizio meteo spagnolo, 1991–2020.
- **Atene:** centro città 1991–2020.
- **Copenaghen:** temperature 1991–2020 da climatestotravel; pioggia dal servizio meteo danese (DMI), stazione Landbohøjskolen.

## 7. Fonti

- **Numbeo:** pagine delle 7 città, aggiornate tra il 20 e il 23 novembre 2026.
- **Affitti:**
  - idealista/news, rapporti sulle stanze 2026;
  - HousingAnywhere, International Rent Index, 3º trimestre 2026;
  - ČTK / České noviny, 17 agosto 2026 (valori mediani Sreality);
  - Università di Copenaghen, pagina *Housing*.
- **Spese da studente:**
  - idealista, *Living expenses in Spain for international students*;
  - Universidade Católica Portuguesa, *Living in Lisbon*;
  - UPC, *Cost of living and prices*;
  - Commissione europea, scheda paese Grecia;
  - VŠCHT (UCT Prague), *Living expenses*;
  - Humboldt-Universität, *Costs and Funding*;
  - Università di Copenaghen, *Living costs*.
- **Trasporti:**
  - TMB e ATM Barcellona, tariffe 2026;
  - Università di Atene, pagina trasporti per gli studenti in arrivo; OASA;
  - Governo portoghese e Metro de Lisboa, Navegante sub23;
  - schede HANDOVER esistenti per Málaga, Praga, Berlino e Copenaghen.
- **Clima:**
  - IPMA, *Normal Climatológica Lisboa / Gago Coutinho 1991–2020*;
  - AEMET via Wikipedia;
  - Osservatorio nazionale di Atene;
  - climatestotravel.com;
  - DMI;
  - normali OMM 1991–2020.
- **Cambi:** Banca d'Italia, cambi di riferimento della Banca centrale europea del 17 novembre 2026.
