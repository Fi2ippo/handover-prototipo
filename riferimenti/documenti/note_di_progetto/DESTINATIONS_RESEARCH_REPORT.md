# HANDOVER: ricerca sulle destinazioni Erasmus

**Report di ricerca, prima sessione: 19 novembre 2026**
Fasi coperte: 1 (inventario), 2 (verifica delle fonti), 3 (modello dati), 4 (pilota, in parte).

---

## 1. In breve

- **Le città.** Studcasa elenca **296 città in 68 paesi**. Solo 156 sono in paesi del programma Erasmus+ (UE e associati). Le altre 140 sono in paesi dove si parte solo se le due università hanno un accordo.
- **Studcasa non dà dati per città.** La fascia di spesa mensile e i 6 punteggi (Affordability, Warmth, English, Safety, Culture, Nightlife) sono **identici per tutte le città dello stesso paese**: Madrid, Granada e Málaga hanno gli stessi valori. Sono valori per paese, e il metodo non è dichiarato. In più i termini d'uso vietano lo scraping: per questo le 296 schede non sono state scaricate.
- **L'Erasmus+ App è la fonte giusta, ma i dati sono fragili.** Ogni città ha poche risposte (1–10 nelle città pilota) e il periodo non è dichiarato. A Berlino c'è un valore assurdo: 4.254 € di alloggio. In più non si capisce se il "costo di vita" comprenda l'affitto. I suoi dati vanno usati come `experience_based`, sempre con il numero di risposte.
- **Eurostat misura un'altra cosa.** Il dataset degli affitti riguarda gli appartamenti per funzionari internazionali nelle capitali. Non si confronta con una stanza per studenti.
- **Per l'affitto di una stanza le fonti più solide sono gli osservatori sugli annunci**: idealista, Immobiliare.it, HousingAnywhere, MLP/IW. Misurano proprio la stanza, città per città, con un metodo dichiarato. Ma sono **prezzi richiesti**, non pagati.
- **Risultato del pilota.** Abbiamo un valore per l'affitto di una stanza in 4 città su 5:

  | Città | Affitto di una stanza | Stato |
  |---|---|---|
  | Roma | 615 € | verificato |
  | Berlino | 659 € | verificato |
  | Málaga | 450 € | stima |
  | Lisbona | 570 € | stima |
  | Praga | nessun valore | fonti in conflitto |

  La **spesa mensile complessiva non è pubblicabile per nessuna città**: nessuna fonte la misura bene.

---

## 2. Metodo

1. **Inventario.** La sitemap pubblica di Studcasa è stata letta una sola volta. Ogni città ha un id stabile: codice ISO del paese + nome nell'indirizzo Studcasa (`es-malaga`).
2. **Verifica delle fonti.** Per ogni fonte abbiamo controllato:
   - che cosa misura e su quale popolazione;
   - di quando sono i dati e con quale metodo sono stati raccolti;
   - con quali condizioni si possono usare.
3. **Confronto.** Per ogni campo e per ogni città, tutti i valori trovati vanno in `source-comparisons.json`, uno per fonte, senza cancellarne nessuno. Si sceglie un valore solo tra quelli che misurano la stessa cosa. La scelta è sempre motivata. Non si fanno medie tra fonti diverse.
4. **Stati di affidabilità.** Lo stato dipende da che cosa misura il dato e da come è stato controllato, non dal nome della fonte. Una media inviata dagli studenti all'Erasmus+ App resta `experience_based` anche se l'app è della Commissione europea.
5. **Gerarchia delle fonti:**
   1. regole ufficiali;
   2. dati specifici per gli studenti;
   3. statistiche e mercato;
   4. Studcasa e fonti secondarie;
   5. testimonianze.

---

## 3. Le fonti, una per una

### A. Erasmus+ App: Living costs

- **Che cosa mostra.** Per ogni città:
  - il "costo di vita" mensile;
  - il costo mensile dell'alloggio;
  - il numero di risposte;
  - la durata media del soggiorno;
  - la media di tutte le città: 689 € di costo di vita e 489 € di alloggio.
- **Da dove vengono i dati.** Dalle spese inserite dagli studenti nella sezione Share+, che richiede il login.
- **Che cosa non dice:**
  - il periodo di raccolta;
  - se usa una media o una mediana;
  - se filtra i valori anomali;
  - se il costo di vita comprende l'alloggio.

  A Praga l'alloggio (800 €) supera il costo di vita (690 €): fa pensare che le due cifre siano separate, ma non è scritto da nessuna parte.
- **Città.** L'elenco comprende anche città molto piccole (Ruse, Loos, Msida). Le 5 città pilota ci sono tutte.
- **Accesso.** La pagina è stata letta solo dall'interfaccia pubblica, città per città. Non c'è un accesso documentato ai dati per chi sta fuori dall'app. Il codice è open source (GPL, marzo 2026), ma questo non dà il diritto di riusare i dati.
- **Decisione.** È una fonte prioritaria come esperienza degli studenti, ma non come valore principale. Chiediamo a support@erasmusapp.eu la definizione dei campi, il periodo, il tipo di media e la licenza.

| Città | Costo di vita | Alloggio | Risposte | Durata media |
|---|---|---|---|---|
| Málaga | 486 € | 386 € | 7 | 4 mesi |
| Roma | 695 € | 632 € | 10 | 6,5 mesi |
| Lisbona | 558 € | 364 € | 8 | 5,4 mesi |
| Praga | 690 € | 800 € | **1** | 3 mesi |
| Berlino | **4.785 €** | **4.254 €** | 5 | 4,6 mesi |

### B. Portale Erasmus+ e Commissione europea

La Guida Erasmus+ 2026 (Annex 3) divide i paesi in tre gruppi:

| Gruppo | Paesi |
|---|---|
| Gruppo 1 | AT, BE, DK, FI, FR, DE, IS, IE, IT, LI, LU, NL, NO, SE |
| Gruppo 2 | CY, CZ, EE, GR, LV, MT, PT, SK, SI, ES |
| Gruppo 3 | BG, HR, HU, LT, MK, PL, RO, RS, TR |

- **Gli importi delle borse** si muovono dentro forbici decise dalle agenzie nazionali (per esempio 292–606 € al mese tra paesi dello stesso gruppo). Sono già in `data/ufficiali.json`.
- **Il gruppo serve a calcolare la borsa**: non dice quanto costa vivere in una città. In `countries.json` è scritto chiaramente.
- **Svizzera e Regno Unito non sono associati nel 2026.** In `countries.json` le due note sono marcate "da verificare".

### C. ESN

- **ESNsurvey XV**, **ESU–ESN 2023** sulla casa ed **ESN HOME² 2025** (5.713 risposte, licenza CC BY-SA 4.0) danno risultati **europei o per paese, mai per città**.
- **Il costo della vita europeo.** La nota Erasmus+ Overshoot Day riporta 847,21 € al mese, stimati dai rispondenti dell'ESNsurvey XV. È una media europea: non va attribuita a nessuna città.
- **Uso.** Questi dati servono nelle pagine generali su soldi e casa, dove `ufficiali.json` già li usa.
- **ESN non è un ente dell'UE**: è un'associazione studentesca, e le schede delle fonti lo dicono.
- **Da fare.** Il PDF di HOME² 2025 non è ancora stato letto.

### D. Eurostat

- **`prc_colc_rents`.** Riporta l'affitto di appartamenti per funzionari internazionali nelle sedi di servizio: bilocale di buona qualità, non arredato, media mobile su 6 anni. Málaga non c'è. Due articoli di giugno 2026 riportano per la stessa città cifre molto diverse (Roma 1.650 € e 1.250 €). Per questo il dato è `unverified` e **non confrontabile** con la stanza di uno studente.
- **`urb_clivcon` (Urban Audit).** Contiene l'affitto medio per m² e i reati, ma la copertura per città e anni è irregolare. Va interrogato città per città nella fase 5.

### E. Fonti locali e universitarie

- **Univerzita Karlova.** C'è un listino ufficiale dei collegi, in vigore dal 1° maggio 2026. Le cifre sono ancora da estrarre.
- **UMA.** Non gestisce alloggi propri: aiuta a cercarli.
- **Ancora da raccogliere:**
  - i listini delle residenze (studierendenWERK Berlin, SASUL Lisbona, DiSCo Lazio);
  - le tariffe dei trasporti per studenti;
  - la lingua dei corsi per gli studenti in scambio.

### F. Studcasa

- **La sitemap** contiene 296 città.
- **La pagina di una città** contiene:
  - una fascia di spesa mensile per il **paese** (l'etichetta su Málaga dice proprio "Spain avg");
  - lingua, fuso e valuta;
  - i 6 punteggi;
  - una guida di 11 capitoli (vedi sotto);
  - le recensioni con un voto su 10 e le voci casa, vita sociale, università e viaggi;
  - le università.
- **La pagina "housing"** è un elenco di annunci commerciali, con sconti e cashback. Non è un campione rappresentativo.
- **Le guide** a volte danno una fascia per la stanza (Málaga 350–500 €, Lisbona 600–800 €, Madrid 650–950 €, Granada 200–350 €), ma senza metodo. Restano come confronto interno.
- **Termini d'uso.** Vietano scraping, copia e rivendita. Sono state consultate a mano solo le 5 città pilota e 4 città di controllo (Madrid, Granada, Bologna, Monaco, Brno), che servivano a dimostrare che i valori sono per paese.

---

## 4. Copertura geografica

| Gruppo | Paesi | Città |
|---|---|---|
| Stati membri UE | 24 | 146 |
| Paesi terzi associati (Islanda, Norvegia, Turchia) | 3 | 10 |
| Paesi non associati | 41 | 140 |
| **Totale** | **68** | **296** |

**Paesi con più città:** Spagna 25, Italia 21, Stati Uniti 17, Regno Unito 15, Francia 14, Germania 13, Cina 13, Canada 12, Svezia 11.

**Casi particolari:**

- **Omonimi.** Córdoba esiste in Spagna e in Argentina (`es-cordoba` / `ar-cordoba`). London esiste nel Regno Unito e in Canada (`gb-london` / `ca-london-ontario`).
- **Macao** è elencata sotto la Cina ma ha codice (MO), valuta e fuso orario propri.
- **Las Palmas** ha il fuso delle Canarie, diverso dal resto della Spagna.

**Che cosa manca nell'inventario:**

- **Fuso orario:** manca per 57 città, perché i loro paesi hanno più fusi (USA, Canada, Brasile, Australia…). Si completa con GeoNames.
- **Coordinate:** ci sono solo per le 5 città pilota. Lo script `research/coordinate_geonames.py` le propone per tutte.

---

## 5. Il pilota, città per città

| Città | Affitto di una stanza (scelto) | Stato | Altre fonti | Conflitto |
|---|---|---|---|---|
| Málaga | 450 €, annunci, 2º trim. 2026 (idealista) | estimated | idealista 1º trim. 437 €; App 386 € (7) | Lieve |
| Roma | 615 €, annunci, ago. 2026 (Immobiliare.it) | verified | HousingAnywhere 610 €; App 632 € (10) | No: le tre fonti concordano |
| Lisbona | 570 €, mediana annunci, 2º trim. 2026 (idealista) | estimated | App 364 € (8) | Sì (−36%) |
| Praga | **nessun valore** | unavailable | Immobiliare.it 702 € (2025); App 800 € (1); collegi pubblici 6.000 CZK, residenze private 13.800 CZK | Sì |
| Berlino | 659 €, spese comprese, 1º sem. 2026 (MLP/IW) | verified | HousingAnywhere 633 €; App 4.254 € (anomalo) | Sì, ma il valore anomalo è escluso |

**Lo stato degli altri campi:**

| Campo | Stato | Perché |
|---|---|---|
| Spesa senza affitto | `unavailable` per tutte | La definizione nell'app non è chiara |
| Spesa totale | `unavailable` per tutte | Studcasa dà solo fasce per paese |
| Trasporti | `unavailable` per tutte | Da cercare sulle aziende di trasporto |
| Clima | `unverified` | Normali 1991–2020 trascritte da Wikipedia, che cita le agenzie: da ricontrollare. A Praga la stazione è in centro (minime più alte); a Berlino è fuori città |
| Consigli per la valigia | `estimated` | Derivati dai numeri del clima, scritti dalla redazione |
| Università | Elencate | URL verificati per UMA e Karlova; gli altri sono da aprire. La lingua dei corsi è sempre `unavailable` |
| Fuso, valuta, lingua | Completi | — |
| Coordinate | `unverified` | Da sostituire con GeoNames |

**Nessuna città pilota è "completata"**: secondo la regola del brief, i campi mancanti sono elencati uno per uno in `research/missing-data.csv`.

---

## 6. Gli indicatori qualitativi

I punteggi Studcasa non si copiano (sono per paese, il metodo non è dichiarato e i termini d'uso lo vietano). Non si inventa nemmeno un punteggio nostro. Ecco la proposta per ciascuna categoria; tutte sono **da approvare**:

| Categoria | Proposta | Che tipo di dato è |
|---|---|---|
| Costo | Fasce documentate costruite sull'affitto della stanza | Misura |
| Clima | Temperatura di gennaio e numero di mesi sopra i 15 °C | Misura |
| Inglese | Solo come dato del paese, con la fonte scritta; per i corsi, la lingua verificata sul sito dell'università | Misura nazionale |
| Sicurezza | Eurostat Urban Audit, dove c'è; altrimenti non si mostra | Misura |
| Cultura e vita notturna | Nessun numero: solo i racconti degli studenti, con il loro conteggio | Giudizio soggettivo |

---

## 7. Guide e recensioni

- **Le guide Studcasa** hanno 11 capitoli: perché andarci, vita studentesca, soldi, casa, spostarsi, università, visti, cibo e cultura, quartieri, viaggi, consigli. HANDOVER usa la stessa struttura in `city-guides.json`, ma i capitoli sono vuoti: si riempiono con fatti verificati altrove e con i racconti HANDOVER, scritti in parole nostre. Le descrizioni brevi delle 5 città sono originali.
- **Le recensioni** sono poche: Málaga 4, Roma 8, Berlino 8, Praga 11, Lisbona 24. Nell'unica città letta per intero (Málaga, 4 recensioni) i temi sono:
  - trasporti economici con la tessera;
  - vita notturna;
  - campus distanti tra loro;
  - poco aiuto amministrativo e personale che parla quasi solo spagnolo.

  Con così poche voci si possono fare ipotesi da verificare con i racconti HANDOVER, non trarre conclusioni sulla città. Non è stato copiato nessun testo.

---

## 8. Limiti e problemi aperti

1. **Riprese stampa.** idealista, Immobiliare.it e MLP sono stati letti da articoli che li riportano, non dai report originali. Le cifre combaciano tra articoli diversi, ma vanno ricontrollate alla fonte.
2. **Prezzi negli annunci.** Sono i prezzi chiesti, non quelli pagati, e spesso includono le spese (MLP sì, gli altri non sempre). Il sito deve dirlo: "prezzi negli annunci".
3. **Erasmus+ App.** Definizioni e licenza sono da chiarire con il supporto.
4. **Praga.** Manca un dato affidabile sulle stanze in appartamento.
5. **Città fuori dal programma.** Per 140 città le fonti europee non servono: per Stati Uniti, Cina, Canada eccetera servirebbero fonti nazionali. Proposta: trattarle per ultime o mostrarle con meno informazioni.
6. **Tempo.** Una città con tutti i campi richiede circa 30–60 minuti di ricerca, quindi le 296 città non si chiudono in una sessione. Il lavoro è salvato a ogni passo: per riprenderlo si parte da `research/progress.md`.

---

## 9. Istruzioni per HANDOVER

Le istruzioni per collegare il database al globo, alla ricerca, alla City Preview e alle pagine città sono in `data/destinations/LEGGIMI.md`. In breve:

- **Il globo** legge `cities.json` e disegna solo le città con coordinate.
- **L'ora locale** si calcola dal fuso, non si salva.
- **La City Preview** mostra il `testo_suggerito` del costo scelto, oppure "—" se il dato manca.
- **Gli indicatori** non si mostrano finché il metodo non è approvato.
- **Prima di pubblicare** si tolgono i file interni: `city-indicators.json`, `source-comparisons.json` e `research/`.

---

## 10. Il pacchetto

| Cartella | Contenuto |
|---|---|
| `data/destinations/` | 10 file JSON e `LEGGIMI.md` |
| `research/` | Registro delle città (`registro-destinazioni.csv`), dati mancanti, conflitti, stato dei lavori, script di controllo, script per le coordinate |
| `docs/` | Questo report |

**Nessun file esistente del sito è stato modificato.**
