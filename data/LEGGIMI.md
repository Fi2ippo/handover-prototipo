# I dati di HANDOVER — come sostituire quelli di prova con quelli veri

Tutto quello che il sito mostra sta in questa cartella. **Per cambiare i contenuti non si tocca mai il codice.**
Dopo ogni modifica: salva il file, ricarica la pagina (con Live Server), controlla che non compaiano scritte tra
parentesi quadre o trattini dove ti aspetti un numero.

## I file, in ordine di importanza

| File | Che cosa contiene | Vero o di prova, oggi |
|---|---|---|
| `racconti.csv` | Un racconto per riga: le risposte al questionario | di prova |
| `esami.csv` | Gli esami convalidati, uno per riga, legati a un racconto | di prova |
| `accordi.json` | Da quale università a quale università si può andare | di prova |
| `universita.json` | Università, aree di studio, paesi | nomi veri |
| `ufficiali.json` | Numeri pubblici con la loro fonte | **veri, controllati il 16/11/2026** |
| `guide.json` | Le cose da fare (prima di partire, sul posto, rientro) | indicazioni generali |
| `testi.it.json` | Tutte le scritte dell'interfaccia | — |
| `impostazioni.json` | Interruttori generali | — |

## 1. Mettere i racconti veri (il passo più importante)

1. In Google Moduli: **Risposte → Collega a Fogli**.
2. Nel foglio, rinomina le colonne con i nomi qui sotto (l'ordine non conta, i nomi sì).
3. Sistema i valori come nella tabella (è il lavoro vero: 2 minuti a risposta).
4. **File → Scarica → Valori separati da virgola (.csv)**, rinomina in `racconti.csv` e sostituisci quello che c'è.

| Colonna | Domanda del questionario | Come va scritto |
|---|---|---|
| `id` | — | un codice unico: `q001`, `q002`… |
| `quando` | data della risposta | `2026-11` (anno-mese) |
| `universita_partenza` | università di partenza | il codice di `universita.json`: `iulm`, `uma`… |
| `area` | corso | il codice dell'area: `comunicazione`, `design`, `economia` |
| `corso` | corso | il nome del corso, com'è scritto |
| `universita_arrivo` | università Erasmus | il codice: `nova`, `uv`, `cuni`… |
| `anno` | — | `2025/26` |
| `semestre` | — | `1` o `2` |
| `stato` | sei lì o sei tornato | `in corso` oppure `tornato` |
| `contato` | le 3 cose che hanno contato | separate da `\|`: `costo\|esami\|lingua` |
| `dove_info` | dove hai trovato le informazioni | separate da `\|` |
| `avrei_voluto_sapere` | cosa avresti voluto sapere prima | la frase, tradotta in italiano |
| `spesa_mese` | spesa mensile | solo il numero: `850` |
| `affitto_mese` | affitto | solo il numero |
| `borsa_mese` | quanto copriva la borsa | l'importo al mese. Se la risposta è una percentuale: spesa × percentuale |
| `casa_trovata` | — | `prima` o `dopo` (l'arrivo) |
| `casa_difficolta` | difficoltà sulla casa | da `1` (facile) a `5` (molto difficile) |
| `truffa` | truffe sulla casa | `no`, `tentata`, `si` |
| `crediti_previsti` | — | i crediti del Learning Agreement |
| `crediti_convalidati` | esami convalidati | i crediti convalidati; vuoto se non lo sa ancora |
| `come_aspettavi` | la città era come te l'aspettavi | da `1` (molto diversa) a `5` (proprio così) |
| `rifaresti` | rifaresti la scelta | `si`, `forse`, `no` |
| `consiglio` | un consiglio in una frase | la frase |
| `pubblicabile` | permesso di pubblicare | `si` o `no`. **Con `no` il racconto non compare mai.** |

Una casella vuota non è un errore: quel racconto semplicemente non conta per quel numero.

**Mai** nomi, cognomi, email o dettagli che fanno riconoscere una persona.

## 2. Aggiungere una università o una meta

- In `universita.json` aggiungi una riga in `universita` (con `"partenza": true` se è un'università da cui si parte)
  e, se serve, il paese in `paesi` con il suo **gruppo Erasmus** (1, 2 o 3: l'elenco è nella Guida Erasmus+, e in
  `docs/HANDOVER_ragionamento.md`, sezione 2.4).
- In `accordi.json` aggiungi l'accordo: `da`, `a`, le `aree`, posti, mesi, lingue, livello richiesto, e in
  `verificato` il mese in cui hai letto il bando (`2026-11`).

## 3. Gli esami

`esami.csv`: una riga per ogni esame di un racconto. `id_racconto` deve essere uguale all'`id` del racconto.
`esito` può essere solo: `convalidato`, `in parte`, `non convalidato`.
Il questionario oggi chiede gli esami in modo generico: per riempire bene questo file conviene aggiungere la domanda
*"Quali esami hai sostenuto e a quali esami della tua università corrispondevano?"*.

## 4. I numeri ufficiali

In `ufficiali.json` ogni numero ha una `fonte`, e ogni fonte ha `controllato` (il giorno in cui qualcuno ha riaperto il
documento). **Regola: niente numero senza una fonte che si può aprire.** Quando esce l'ESNsurvey XVI, aggiorna i
valori e la data.

## 5. Quando i dati sono veri

In `impostazioni.json` metti `"datiDimostrativi": false`: spariscono le etichette "dato di prova".
Aggiorna anche la frase in cima al sito (`avviso` in `testi.it.json`) e la sezione "Cosa è vero, cosa è di prova"
(`metodo.vero`).

## 6. Tradurre il sito

Copia `testi.it.json` in `testi.en.json`, traduci le frasi (non le parole tra graffe come `{citta}`), poi in
`js/base.js`, nella funzione `carica`, cambia il nome del file. I testi dei racconti e di `guide.json` vanno
tradotti a parte.

## Se qualcosa non va

- **Pagina con "Non riesco a leggere i dati"**: un file JSON ha un errore (una virgola o una virgoletta di troppo).
  Incolla il file in un controllo JSON online e correggi la riga indicata.
- **Una meta non compare**: l'accordo non ha la tua area in `aree`, oppure `da` non è la tua università.
- **Un racconto non compare**: `universita_arrivo` non corrisponde a nessun codice, oppure `pubblicabile` è `no`.
