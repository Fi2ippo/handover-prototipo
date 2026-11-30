# Scenario della demo in aula: IULM → Málaga, 1° semestre 2027/28

Cartella: `riferimenti/scenario_demo/`

Dentro trovi:
- `SCENARIO.md`: la storia completa della demo, con tutte le date e cosa è ufficiale, cosa è stima e cosa è di prova. Leggilo per primo.
- `demo-aula.json`: lo studente, la meta, il periodo, il calendario della UMA, i festivi, il volo, la borsa e le scadenze.
- `percorso-prova.json`: i compiti di Preparati, Vivi e Torna, già con le date del 2027/28.
- `vivere-citta.json`: la pagina città di Málaga, con il semestre da settembre a gennaio e l'agenda delle gite da settembre.

---

Lavora in `sito/`. In aula faremo una demo con un solo studente, dall'inizio alla fine. **Parte dalla IULM di Milano (Scienze della comunicazione), va alla Universidad de Málaga nel 1° semestre 2027/28, arriva il 5 settembre 2027 e torna il 31 gennaio 2028.** Oggi i dati di prova del sito parlano di un Erasmus in primavera 2027 (febbraio–giugno). Tutto il sito deve raccontare invece questo scenario, in ogni pagina, senza contraddizioni.

## 0. Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` né `data/schede/`.
- Puoi sostituire solo questi file di dati di prova: `data/percorso-prova.json`, `data/vivere-citta.json`, `data/erasmo-prova.json`, `data/pagina-citta-prova.json`, `data/racconti-prova.json`. Puoi aggiungere `data/demo-aula.json`.
- Niente librerie esterne.
- Tutto in italiano.
- Le etichette «di prova», «stima» ed «esempio» restano visibili dove i dati non sono ufficiali.
- Non rompere niente.

**Prima di cominciare:** se in `riferimenti/pagina_citta_vivere_v3/` c'è un prompt non ancora eseguito (sezioni «Come un local», «Da assaggiare», «Nel weekend»), eseguilo prima di questo. Questo prompt usa i suoi campi nuovi (`agenda_mese_iniziale`, `festa`, gli eventi del semestre con `quando`).

## 1. Nuovi dati

1. Copia `demo-aula.json` in `sito/data/`.
2. Sostituisci `sito/data/percorso-prova.json` e `sito/data/vivere-citta.json` con le versioni di questa cartella.
   - Il percorso ora ha un gruppo in più all'inizio, «Prima del bando». Controlla che `js/percorso.js` mostri qualsiasi numero di gruppi.
3. **`data/pagina-citta-prova.json`, solo Málaga.** Le «uscite» del gruppo WhatsApp devono essere quelle di settembre: «Sab 11 set» Welcome party ESN, «Sab 18 set» Nerja e Frigiliana, «Sab 25 set» Caminito del Rey. Usa gli stessi testi dell'agenda in `vivere-citta.json`.
   - La chat del gruppo legge già le gite dall'agenda: controlla che dica le stesse cose.
   - Le altre città pilota: sposta le date di febbraio e marzo a settembre e ottobre 2027, con gli stessi giorni della settimana, così nessuna pagina parla di febbraio.
4. **`data/erasmo-prova.json` e `data/racconti-prova.json`.** Dove si parla del periodo dello studente della demo o dei mesi dell'Erasmus, porta tutto all'autunno: «Primavera 2026» diventa «Autunno 2025», «febbraio» diventa «settembre», «gennaio» diventa «agosto» se si parla di preparativi.
   - I racconti di studenti passati possono restare di altri semestri, ma quelli IULM su Málaga diventano «Autunno 2025».
   - Le risposte di Erasmo sulle date (partenza, esami, scadenze) devono usare le date di `demo-aula.json`.

## 2. Date di riserva e calendario (`js/contesto.js` e dintorni)

1. In `js/contesto.js`, `partenzaEsempio` diventa `"2027-09-05"` e `fineEsempio` diventa `"2028-01-31"`.
2. **Calendario di Málaga:** quando la meta è Málaga, `dateSoggiorno` deve ricevere il calendario di `demo-aula.json`, cioè `{"2027/28": {"1": {inizio: "2027-09-05", fine: "2028-01-31"}, ...}}`. Così il 1° semestre 2027/28 dà proprio quelle date. Collegalo dove oggi arriva `metaDati.calendario`.
3. **Valori di riserva:** tutti i punti che oggi hanno «Primavera 2027» come valore di riserva passano ad «Autunno 2027». Sono `js/percorso.js` (riga ~24), `js/home.js` (`anni = [2027, …]`) e `js/citta-comune.js` (anno di riserva).
4. **Il tuo semestre** (`js/vivere-citta.js`): con «1° semestre 2027/28» deve mostrare le 4 date di `vivere-citta.json`, da settembre a gennaio. L'agenda parte da `agenda_mese_iniziale` (settembre | ottobre) e si sfoglia fino a gennaio.

## 3. La demo con un clic: `?demo=aula`

Aggiungi un avvio rapido per la presentazione. Aprendo `index.html?demo=aula`, il sito riempie `Contesto` con lo scenario di `demo-aula.json`:
- università IULM, facoltà «Scienze politiche e sociali», corso «Scienze della comunicazione»;
- fase «Sto scegliendo», 1° semestre 2027/28;
- partenza `2027-09-05`, fine `2028-01-31`, `dateEsempio: true`;
- meta non ancora scelta.

Poi toglie il parametro dall'indirizzo (`history.replaceState`) e mostra la home normale. Da lì la demo si fa a mano: si cerca Málaga, la si sceglie e si passa da una tappa all'altra con il menu «Il mio Erasmus».

- `?demo=aula&tappa=vivi` deve funzionare come oggi `?tappa=`: stessa scena, ma già a Málaga.
- Il pulsante «Azzera» del sito deve togliere anche la demo.

## 4. Il volo e la borsa

Dove il sito parla del volo (il compito «Prenota il volo», le risposte di Erasmo, la pagina Preparati), usa i dati di `demo-aula.json.volo`:
- Ryanair, Bergamo 06:30 → Málaga 09:10, 2 ore e 40, domenica 5 settembre 2027, con l'etichetta «esempio»;
- l'alternativa dei voli da Malpensa;
- il treno C1 dall'aeroporto al centro.

Se non c'è un posto dove mostrarlo, aggiungi una piccola scheda «Il volo» nel compito «Prenota il volo», nello stile delle altre schede del percorso.

Dove si parla della borsa, usa `demo-aula.json.borsa`: «circa 350 € al mese, circa 1.715 € in tutto», con l'etichetta «stima».

## 5. Controllo finale

Fai la demo intera, come in aula:
1. Apri `index.html?demo=aula`. La barra mostra IULM, «Sto scegliendo · 1° semestre» e chiede la meta.
2. Cerca Málaga e aprila. Sulla pagina città, «Il tuo semestre» mostra Ognissanti, le luci di calle Larios, il ponte di dicembre e Natale. L'agenda si apre su settembre | ottobre, con il Welcome party l'11 settembre. La chat del gruppo parla delle stesse gite.
3. Passa a «Preparati». Le scadenze vanno dal 31 ottobre 2026 al 3 settembre 2027 e si vedono il volo del 5 settembre e la borsa.
4. Passa a «Vivi» e poi a «Torna». Le date vanno da settembre 2027 a aprile 2028. Gli esami sono dal 10 al 21 gennaio 2028.
5. Chiedi a Erasmo «quando parto?» e «quando ho gli esami?». Le risposte devono essere coerenti con la demo.

Cerca in tutto `sito/` (tranne `versioni/`, `data/schede/` e `_da_eliminare/`) le parole «febbraio», «Primavera 2027», «2027-02», «2027-06»: per Málaga non deve restare niente che contraddica lo scenario.

Fai il controllo a 1440 px e a 390 px. Non devono esserci errori in console.

Scrivimi in 6 righe cosa hai cambiato e dove, e quali punti della demo vanno ancora sistemati.
