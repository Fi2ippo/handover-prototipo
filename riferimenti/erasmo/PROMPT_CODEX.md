# Prompt per Codex: Erasmo, l'assistente del sito (versione simulata)

Copia tutto quello che c'è sotto la riga e incollalo in Codex, con la cartella `Handover` aperta.

---

Lavora solo nella cartella `sito/` del progetto HANDOVER. Devi aggiungere **Erasmo**: il mondino (il palloncino a forma di mondo) che fa da assistente. Gli fai una domanda e lui risponde citando sempre le fonti. In questa versione le risposte sono **simulate**: sono preparate in un file JSON, senza nessuna intelligenza artificiale vera e senza server. Però tutto deve sembrare e funzionare come quello vero, così domani basta collegare l'AI.

Il design è in `riferimenti/erasmo/` e va rifatto **identico**: stessi testi, posizioni, misure, colori, raggi, ombre e tempi.

## Prima di scrivere codice

1. Guarda tutte le immagini in `riferimenti/erasmo/schermate/`, da 01 a 10. Sono vincolanti.
   - Dalla 01 alla 09: Erasmo in ogni pagina.
   - La 10: i 6 stati e le 6 regole di Erasmo.
2. In `riferimenti/erasmo/sorgenti/` ci sono le stesse schermate in HTML, con i valori esatti.
   - `11-animazione-volo.html` è l'animazione del volo: aprila nel browser per vedere il movimento. Lì l'animazione è rallentata e ripetuta per farla vedere: i tempi veri sono quelli scritti sotto.
   - Prendi i valori dalle sorgenti, ma non copiare l'HTML così com'è: riscrivilo nello stile del sito, con il CSS in `css/` e il JavaScript in `js/`.
3. Copia `riferimenti/erasmo/immagini/mondino.svg` in `sito/img/mondo/mondino.svg`. Le altre immagini sono già nel sito: usa quelle.
4. Nelle schermate 01, 02 e 03 il titolo curvo della home è ancora la versione lunga «DOVE VAI IN ERASMUS?». Quello giusto è il nuovo «DOVE VAI?» (vedi `riferimenti/percorso_prima_volta/PROMPT_CODEX_TITOLO_CORTO.md`): non cambiarlo.
5. Controlla che esistano già le pagine `preparati.html`, `vivi.html` e `torna.html` e il titolo curvo della home. Se una pagina non esiste ancora, metti Erasmo nelle pagine che ci sono e scrivimi quali mancano.

## I file da creare

- `js/erasmo.js`: il comportamento. Un solo modulo, caricato in tutte le pagine: `index`, `shaker`, `destinazione`, `preparati`, `casa`, `vivi` e `torna`.
- `css/erasmo.css`: lo stile.
- `data/erasmo-prova.json`: le risposte preparate. In cima al file scrivi `"nota": "risposte di prova"`.

Tutto lo stato di Erasmo passa da `Contesto`, come il resto del sito: le domande fatte, l'account, i compiti aggiunti.

## Come funziona, passo per passo

### 1 · A riposo (schermate 01 e 06)

- È il mondino SVG, alto circa 74 px e ruotato di −6°. Sta **fisso nello schermo**, nel cielo della pagina, e resta lì anche quando scorri.
- **Dove sta:**
  - nella home, a destra del titolo, con il centro a x 1268 e y 300 su uno schermo di 1440×900;
  - nelle altre pagine, a destra in fondo alla parte alta, con il centro a x 1350 e y 560.
  - Sugli schermi di altre misure tieni le stesse proporzioni.
- Sotto c'è l'etichetta bianca: «Erasmo» nelle pagine interne, «Erasmo · chiedimi dove andare» nella home. 12 px, peso 800, pillola con ombra.
- **Animazione a riposo:** sale e scende di 8 px in 4 secondi, con una leggera oscillazione da −6° a −2°.
- È un `<button>` con `aria-label="Chiedi a Erasmo"`.

### 2 · Il volo e la barra (vedi `11-animazione-volo.html`)

Quando clicchi il mondino:

1. **Il volo:** in 700 ms vola lungo una curva fino al posto del mondino nella barra, in basso al centro. Mentre vola rimpicciolisce fino al 66% e ruota fino a +10°. Curva di velocità `cubic-bezier(.65,0,.35,1)`. Disegna la curva con dei punti intermedi, come in `schermate/volo-2.png`: prima sale un poco, poi scende. Le 4 immagini `volo-1…4.png` mostrano le fasi del volo.
2. **La barra:** appena il mondino atterra, la barra si allarga da 66 px a 680 px in 350 ms.
   - Posizione: in basso al centro, a 24 px dal fondo, alta 66 px.
   - Sfondo bianco al 95% con sfocatura 20 px, bordo arancione `0 0 0 3px rgba(255,122,26,.55)`, ombra `0 24px 60px rgba(15,30,58,.3)`.
   - Il mondino resta a sinistra nella barra, alto 48 px, e sporge in alto di 18 px.
   - A destra il pulsante tondo arancione da 48 px con la freccia.
   - Il campo prende subito il focus.
3. **Il velo:** nello stesso momento la pagina si scurisce con `rgba(15,30,58,.32)`, che compare in 300 ms.
4. **Nella home** la barra di ricerca normale sparisce mentre Erasmo è aperto, e ricompare quando lo chiudi.
5. **Il testo grigio del campo** cambia con la pagina:
   - home: «Chiedi a Erasmo: dove andare, quanto costa…»;
   - pagine del percorso: «Chiedi a Erasmo: documenti, casa, Málaga…»;
   - quando c'è già una conversazione: «Scrivi un'altra domanda…».
6. **Per chiudere:** ✕, Esc o un clic sul velo. Il volo fa la strada al contrario: la barra si stringe e il mondino torna al suo posto. La conversazione resta salvata finché non ricarichi la pagina.

### 3 · La conversazione (schermate 02, 03, 04, 05, 07, 08 e 09)

- **La card** sta sopra la barra: larga 680 px, a 108 px dal fondo. Raggio 28 px, sfondo `#F7FAFE`, ombra `0 30px 80px rgba(10,25,60,.35)`.
  - È alta al massimo `100vh − 220px`. Oltre, scorre al suo interno e resta sempre sull'ultimo messaggio.
- **L'intestazione:**
  - «Erasmo», in grassetto;
  - «risponde con i racconti e le fonti», più chiaro;
  - a destra l'etichetta del contesto (per esempio «Málaga», «Le tue 4 mete», «Il prossimo passo: Learning Agreement», «Sei a Málaga da 12 giorni», «Il tuo racconto», oppure «2 domande di prova su 3» per chi non ha l'account);
  - il pulsante ✕.
- **Le bolle:**
  - **le tue domande:** blu notte `#0F1E3A`, testo bianco, raggio `20 20 6 20`, allineate a destra;
  - **le risposte di Erasmo:** bianche, con il bordo `rgba(15,30,58,.08)` e raggio `6 20 20 20`. A sinistra il mondino in un cerchio azzurro `#EAF3FF` da 30 px.
- **Le citazioni:** nel testo, un numerino in un quadratino arancione chiaro: sfondo `#FFE7D4`, testo `#C2510A`, 11 px, peso 800.
- **«Fonti»:** sotto ogni risposta c'è l'elenco delle fonti.
  - Ogni fonte mostra il numero, un'etichetta colorata, il titolo e il dettaglio, e la freccia ↗.
  - I colori delle etichette:
    - dati `#3B6FD8`;
    - racconto `#FF7A1A`;
    - guida e IULM `#0F1E3A`;
    - UMA `#00507A`;
    - ufficiale `#AA151B`.
  - Un clic apre la fonte: il racconto nella pagina città, la guida, oppure il link esterno se c'è.
- **Le azioni:** chip sotto la risposta. La prima è arancione e piena, le altre bianche con il bordo.
- **Le mete** (schermata 02): 3 card piccole con foto, nome, paese, «X € al mese · temperature», un'etichetta arancione e il pulsante «+ Al confronto» che diventa «Nel confronto ✓».
- **Prima della prima domanda:** mostra 3 domande suggerite come chip, diverse per ogni pagina e prese dal JSON. Sotto la barra va la riga piccola «Erasmo risponde con i racconti e le fonti di HANDOVER · può sbagliare, controlla sempre le fonti».

### 4 · Gli stati (schermata 10)

- **Cerca:** dopo l'invio, il mondino nella barra ondeggia e sopra compare la riga «Cerco in N fonti ufficiali e M racconti…», con un cerchio arancione che gira. Dura 900 ms: è finto.
  - Quando arriva la risposta, la riga diventa «Ho cercato in N fonti ufficiali e M racconti», con il pallino verde, come nella schermata 08.
- **Risponde:** la risposta compare a parole, in circa 600 ms. Poi compaiono le fonti e poi le azioni, 80 ms una dopo l'altra.
- **Non lo sa:** se nessuna risposta del JSON va bene, Erasmo dice «Su questo non ho trovato una fonte sicura. Meglio chiedere all'ufficio per gli studenti in arrivo della UMA.» e propone l'azione «Scrivi all'ufficio →». **Non inventa mai.**
- **Fine prova:** senza account si possono fare 3 domande, contate in `Contesto`.
  - Alla terza risposta compare la card blu notte della schermata 03: il titolo, la frase, il campo email con l'esempio «nome.cognome@studenti.unipd.it» e il pulsante «Mandami il link».
  - Il link è simulato: dopo il clic compare «Link inviato a <email> · simulato», l'account risulta creato in `Contesto`, e da lì si possono fare 20 domande al giorno.
  - «Più tardi» chiude Erasmo.

### 5 · Le azioni (devono funzionare davvero)

- **Aggiungi un compito** (schermata 08): aggiunge il compito alla tappa giusta del percorso, per esempio «I primi giorni» in Vivi. Compare la conferma verde «Aggiunto alle tue cose da fare», con «Annulla». La pagina sotto si aggiorna subito.
- **Al confronto** (schermata 02): aggiunge la meta alle mete del confronto, come fa lo shaker.
- **Usa questo testo** (schermata 09): mette la bozza nel campo «Il tuo consiglio» della pagina Torna, chiude Erasmo e scorre fino al modulo.
- **Apri la guida / Leggi i racconti / Ordina per costo totale:** portano alla pagina giusta o fanno l'azione nella pagina in cui sei.
- **Segna come fatto:** segna il compito come fatto in `Contesto`.

### 6 · Le risposte preparate: `data/erasmo-prova.json`

Ogni risposta ha questi campi:

- `id`;
- `pagine`: dove compare tra i suggerimenti;
- `parole`: le parole chiave per riconoscere la domanda;
- `domandaSuggerita`;
- `testo`, con le citazioni scritte come `[1]`;
- `fonti`: tipo, titolo, dettaglio e link;
- `azioni`: testo, tipo e valore;
- `mete`: solo per la home;
- `cerca`: il numero di fonti e di racconti, `{ fonti, racconti }`.

Inserisci **esattamente** le risposte delle schermate:

1. il mare e spendere poco (02);
2. la vita a Lisbona (03);
3. Praga contro Málaga (04);
4. Málaga la sera (05);
5. il Learning Agreement (07);
6. registrarsi all'arrivo (08);
7. la bozza del racconto (09);
8. quanto costa una stanza a Teatinos (dalle tavole precedenti).

Aggiungine altre 6 dello stesso stile: valigia, assicurazione, gruppo WhatsApp, trasporti, spesa, riconoscimento degli esami. Tutti i dati e le fonti sono segnati «di prova».

Per riconoscere la domanda:

- togli maiuscole e accenti dal testo;
- dai un punteggio in base alle parole chiave trovate;
- se il punteggio è troppo basso, Erasmo dice «non lo so».

**Erasmo conosce il contesto:** università, facoltà, meta, tappa e pagina, presi da `Contesto`. Con i segnaposto, per esempio `{meta}` e `{universita}`, li usa nei testi: per esempio «Ciao Filippo» o «per Ingegneria a Padova».

Scrivi il codice in modo che domani basti cambiare **una funzione**, `chiedi(domanda, contesto)`, per collegare un'AI vera: ora legge il JSON, domani chiamerà il server. Il resto non deve cambiare.

## Da telefono (390 px)

- Il mondino a riposo sta in basso a destra, alto 56 px.
- La barra è larga tutto lo schermo meno 16 px per lato.
- La card è larga tutto lo schermo e alta al massimo il 70% dello schermo.
- Il volo è più corto.

## Accessibilità

- La conversazione è un `role="dialog"` con il titolo «Erasmo».
- Le risposte nuove sono annunciate con `aria-live="polite"`.
- Il focus resta dentro finché la conversazione è aperta.
- Con `prefers-reduced-motion`: niente volo e niente oscillazione. La barra e la card compaiono con una dissolvenza.

## Regole

- Tutto in italiano.
- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` e `data/schede/`, e non modificare gli altri file già presenti in `data/`. Puoi solo aggiungere `data/erasmo-prova.json`.
- Niente librerie esterne e niente font scaricati.
- Non rompere quello che funziona già: globo, zoom verso la città, titolo curvo, scelta di università e facoltà, confronto, menu «Il mio Erasmus», percorso e compiti.

## Controllo finale (margine di errore zero)

1. Apri ogni pagina a **1440×900** e mettila accanto alla schermata corrispondente in `riferimenti/erasmo/schermate/`: 01 e 02 nella home, 04 nel confronto, 05 nella pagina città, 06 e 07 in Preparati, 08 in Vivi, 09 in Torna.
   - Correggi ogni differenza di posizione, misura, colore o testo, finché non sono uguali.
2. Prova tutto il giro su Chrome e Safari, e a 390 px:
   - home: 3 domande e poi l'account simulato;
   - confronto;
   - pagina città;
   - Preparati: «Segna come fatto»;
   - Vivi: «Aggiungi», poi controlla che il compito compaia nella pagina;
   - Torna: «Usa questo testo».
3. Poi scrivimi:
   - quali file hai creato e quali hai cambiato;
   - le differenze che restano rispetto alle schermate, se ce ne sono, e perché.
