# Prompt per Codex: il percorso dopo la scelta (menu, Preparati, Vivi, Torna)

Copia tutto quello che c'è sotto la riga e incollalo in Codex, con la cartella `Handover` aperta.

---

Lavora solo nella cartella `sito/` del progetto HANDOVER. Il sito finora aiuta a **scegliere** la meta, poi si ferma. Adesso deve accompagnare lo studente in quattro tappe: **Scegli → Preparati → Vivi → Torna**. Il design è in `riferimenti/percorso_dopo_scelta/`.

Lo stile è lo stesso «Mondo vero di giorno» già usato in home, confronto e pagina città: usa `css/mondo.css` e le sue classi, senza inventare un secondo stile. Per queste pagine lo stile sostituisce la regola «bianco, nero e grigi» di `AGENTS.md`; tutte le altre regole di `AGENTS.md` restano valide.

## Prima di scrivere codice

1. Guarda le immagini in `riferimenti/percorso_dopo_scelta/schermate/` nell'ordine dei numeri. Sono vincolanti per layout, testi, colori e spaziature.
2. In `riferimenti/percorso_dopo_scelta/sorgenti/` ci sono le stesse schermate in HTML statico, con misure, colori, raggi, ombre e testi esatti.
   - Usale per copiare i valori, non copiarle così come sono: hanno posizioni assolute e larghezza fissa a 1440 px.
   - Riscrivi tutto nello stile del sito: CSS in `css/`, JavaScript in `js/`, niente stili inline sparsi.
   - Il mondino (il palloncino a forma di mondo) è un SVG dentro le sorgenti: copialo in un file `img/mondo/mondino.svg` e usalo come immagine.
3. Leggi `css/mondo.css`, `js/contesto.js`, `js/testata.js`, `js/checklist.js`, `js/destinazione.js`, `destinazione.html`, `mio-erasmus.html` e `casa.html`, per capire come funziona oggi il sito.
4. Copia in `sito/img/` solo le immagini di `riferimenti/percorso_dopo_scelta/immagini/` che non ci sono già. Le foto di Málaga sono già in `img/citta/es-malaga/`, quindi usa quelle: non duplicarle.

## Dove salvare lo stato

Per ora **niente account**: tutto resta nel browser, dentro `Contesto` (`localStorage`), come oggi. Scrivi il codice in modo che più avanti si possa spostare su un account senza riscrivere le pagine: un solo modulo legge e scrive lo stato, le pagine lo usano e basta.

Aggiungi a `Contesto`:

- `meta`: la città scelta. Si imposta con il bottone arancione «Scelgo Málaga» della pagina città, che esiste già.
- `sceltaIl`: la data della scelta.
- `partenza`: la data di partenza, di esempio, per esempio il 1° febbraio 2027.
- `fatti`: un oggetto `{ idCompito: true }` con i compiti segnati come fatti.

La tappa attuale si calcola così:

- **Scegli** se non c'è una meta;
- **Preparati** se la meta c'è e la partenza non è ancora arrivata;
- **Vivi** dalla data di partenza alla data di fine;
- **Torna** nelle ultime 3 settimane.

Per la demo aggiungi un parametro nell'indirizzo, per esempio `?tappa=vivi`, che forza una tappa, così si possono mostrare tutte e quattro al professore.

## I contenuti: crea `data/percorso-prova.json`

Mettici tutti i compiti di Preparati, Vivi e Torna. Ogni compito ha:

- un id;
- il titolo e la descrizione;
- la fonte (IULM, UMA, ESN o UE);
- la scadenza di esempio;
- il link alla guida, se c'è.

Copia i testi esatti dalle schermate. In cima al file scrivi `"nota": "dati di esempio"`. Nelle pagine, date, voti, racconti e numeri del gruppo restano segnati «esempio» o «di prova», come nelle schermate.

## La barra delle tappe e il menu: `js/testata.js`

**La barra delle tappe.** Nelle pagine nuove (Preparati, la guida casa, Vivi, Torna) la navigazione ha al centro la pillola in vetro con le 4 tappe (vedi la schermata 03):

- tappe passate: spunta e testo bianco;
- tappa attuale: pillola bianca con il numero arancione;
- tappe future: numero cerchiato e testo più trasparente.

Ogni tappa è un link alla sua pagina. «Scegli» porta alla pagina della città scelta, oppure alla home se non c'è una meta.

**Il menu.** Il pulsante «Il mio Erasmus» e il pulsante tondo con le due linee diventano **un solo pulsante**: la pillola «Il mio Erasmus» con il cerchio bianco e le linee dentro.

- Il clic apre il pannello «Il mio Erasmus» da destra (schermate 01 e 02): larghezza 460 px, margine 16 px, raggio 30 px, sfondo bianco al 94% con sfocatura. Dietro, la pagina si scurisce con `rgba(15,30,58,.38)`.
- Togli dal menu «Confronta le mete», «Racconti» e «Casa»: i file restano, ma non sono più nel menu.
- Il pannello si chiude con ✕, con Esc e con un clic fuori. Il focus resta dentro il pannello finché è aperto, e torna al pulsante quando si chiude.
- Animazione di 250 ms, che parte da `translateX(24px)` e `opacity 0`. Niente animazione con `prefers-reduced-motion`.

**Il contenuto del pannello cambia con lo stato:**

- **Senza meta (01):**
  - «Parti da», con l'università e la facoltà salvate e il link «Cambia»;
  - «Il tuo percorso», con le 4 tappe: solo «Scegli la meta» è attiva, le altre sono spente con il testo della schermata;
  - «Le mete che stai valutando», con le mete aggiunte nel confronto (si tolgono con ✕) e il bottone arancione «Confrontale →», che porta a `shaker.html`;
  - se non ci sono mete, la sezione non compare.
- **Con meta (02):**
  - la card con la foto della città, il nome, «IULM → Universidad de Málaga» e i giorni alla partenza;
  - le 4 tappe con lo stato, e sotto Preparati la barra «4 cose fatte su 11» calcolata da `fatti`;
  - il riquadro «Il prossimo passo»: il primo compito non fatto, con il bottone «Apri»;
  - i link «La pagina di Málaga», «Il gruppo Erasmus Málaga» e «Cambia meta». «Cambia meta» chiede conferma prima di cancellare la meta.
- **In fondo, sempre:** «Come funziona HANDOVER», «Chi siamo» e «Italiano ▾». Possono restare link finti con `href="#"`.

## Le pagine

### 03 · `preparati.html`

- **In alto:** la mappa da vicino con Málaga, la linea tratteggiata dalla città dell'università e l'etichetta del volo. È la stessa della pagina città: riusa il codice di `destinazione.js` e `globo.js` senza copiarlo.
- **A sinistra, sopra la mappa:**
  - la riga «Málaga · da febbraio a giugno 2027»;
  - il titolo gigante «Preparati» e la frase sotto;
  - due riquadri in vetro: i giorni alla partenza e «N fatte su 11», con la barra arancione;
  - la nota «Date e scadenze di esempio…».
- **Sotto, «Le cose da fare»:** una card in vetro con i gruppi «Adesso», «Due mesi prima» e «Un mese prima», ognuno con «N su M».
  - **Compito fatto:** cerchio pieno blu notte con la spunta e titolo barrato.
  - **Compito attuale** (il primo non fatto): sfondo `#FFF3EA`, cerchio arancione con l'alone e la scadenza in una pillola arancione.
  - **Compito da fare:** cerchio vuoto.
  - Un clic sul cerchio segna o toglie il fatto e aggiorna subito i numeri in pagina e nel menu.
  - «Trova casa» ha il link «Apri la guida →», che porta a `casa.html`.
  - «Mostra solo quelle da fare» nasconde i compiti fatti.
- **A destra:**
  - il riquadro bianco «Il prossimo passo», con il mondino, i 3 punti e i bottoni «Apri la guida →» e «Fatto ✓»;
  - «Chi c'è passato», con 2 racconti di prova;
  - «Da dove vengono le informazioni», con 4 fonti. Per ora i link possono essere `#`: non inventare indirizzi.

### 04 · `casa.html` diventa la guida «Trovare casa»

- Rifai la pagina come nella schermata, senza cancellare il file.
- In alto:
  - «← Preparati · passo 6 di 11», che riporta a `preparati.html`;
  - il titolo «Trovare casa» e la frase sotto;
  - a destra il riquadro «di solito si cerca: da 6 a 3 settimane prima» e il bottone «Segna come fatto ✓». Il bottone imposta `fatti.casa` e diventa «Fatto ✓».
- Poi la mappa illustrata delle 3 zone. Le sue misure sono nella sorgente 04: è un SVG, riscrivilo in un file a parte.
- Sotto, due colonne:
  - «Come cercare», con 3 passi numerati;
  - «Dicono gli studenti», con 2 racconti e il riquadro arancione chiaro «Attenzione alle truffe».

### 05 · `vivi.html`

- **In alto:** la foto `img/citta/es-malaga/pomeriggio.jpg` con la sfumatura, il credito della foto e il titolo «Vivi».
  - Il bottone «Le cose dei primi giorni ↓» scorre alla sezione sotto.
  - Il bottone «Il gruppo WhatsApp» scorre alla chat.
- **«I primi giorni»:** 5 card in fila. Il primo compito non fatto ha il bordo arancione e «Come si fa →». I compiti si spuntano come in Preparati.
- **Due colonne:**
  - «Questa settimana», con la chat WhatsApp, che riusa il componente della pagina città, se c'è già;
  - «Le uscite da non perdere», con le 2 card con foto (`uscita-1` e `uscita-3`, con i loro crediti) e il riquadro «112 · Se hai un problema».
- **In fondo:** «Dicono gli studenti», con 3 racconti.

### 06 · `torna.html`

- **In alto:** la foto `copertina.jpg` con la sfumatura violacea della schermata, il credito e il titolo «Torna».
- **Due colonne:**
  - «Prima di lasciare Málaga», con 4 compiti che si spuntano;
  - «I tuoi esami», la tabella «A Málaga → A Milano»: crediti, voto convertito e stato «riconosciuto» (verde) o «in attesa» (arancione), con il totale «18 su 22». Sono dati di prova, presi dal JSON.
- **In fondo:** il blocco blu notte «Lascia il tuo racconto».
  - I temi si scelgono come pillole, con una sola scelta attiva in arancione.
  - Un'area di testo con il bordo arancione e il conteggio «N / 280».
  - La riga con il nome, l'università e il semestre, e «puoi restare anonimo» come interruttore.
  - Il bottone «Pubblica» salva il racconto nel browser e lo fa comparire, in cima e segnato «il tuo racconto», tra i racconti della pagina di Málaga.
  - Non serve un server.

### `mio-erasmus.html`

Non cancellarlo. Diventa un passaggio che porta subito alla pagina della tappa attuale (`index.html`, `preparati.html`, `vivi.html` o `torna.html`), così i vecchi link funzionano ancora.

### La pagina città

Il bottone arancione «Inizia a prepararti →», che compare quando la meta è già scelta, porta a `preparati.html`. Il bottone «Scelgo Málaga» salva la meta e poi porta anche lui a `preparati.html`. Se uno dei due bottoni non esiste ancora, crealo come nelle tavole 6 e 7 di `riferimenti/percorso_prima_volta/`.

## Da telefono (390 px)

- Le colonne vanno una sotto l'altra.
- I titoli giganti scendono a circa 72 px.
- La barra delle tappe mostra solo i numeri, con il nome della tappa attuale.
- Il pannello del menu occupa tutto lo schermo.
- Le 5 card di Vivi scorrono in orizzontale.

## Regole

- Tutto in italiano.
- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`, `data/schede/` e gli altri file già presenti in `data/`. Puoi solo aggiungere `data/percorso-prova.json`.
- Niente librerie esterne e niente font scaricati.
- Non rompere quello che già funziona: globo con texture e notte, zoom verso la città, scelta di università e facoltà, confronto, bordo arancione dei campi.
- Accessibilità: i cerchi dei compiti sono veri pulsanti, con `aria-pressed` e un'etichetta «Segna come fatto: <titolo>». Il contrasto del testo sul vetro e sulle foto deve restare leggibile.

## Alla fine

Prova il percorso completo su Chrome e Safari, a 1440 px e a 390 px:

1. home;
2. scelgo Málaga;
3. Preparati, segno 2 compiti;
4. apro il menu e controllo che i numeri siano giusti;
5. guida casa, «Segna come fatto»;
6. `?tappa=vivi`;
7. `?tappa=torna`;
8. pubblico un racconto e lo ritrovo nella pagina di Málaga.

Poi scrivimi:

- quali file hai creato e quali hai cambiato;
- cosa non hai potuto fare uguale alle schermate, e perché.
