# Prompt per Codex: il percorso della prima volta, stile «Mondo vero di giorno»

Copia tutto quello che c'è sotto la riga e incollalo in Codex, dentro VS Code, con la cartella `Handover` aperta.

---

Lavora solo nella cartella `sito/` del progetto HANDOVER. Devi rifare il percorso di chi arriva per la prima volta: dalla home al confronto delle mete, fino alla pagina della città. Il nuovo design è in `riferimenti/percorso_prima_volta/`.

**Questo è il nuovo stile del sito:** cielo azzurro, pannelli in vetro e pulsanti arancioni. Per queste pagine sostituisce la regola «bianco, nero e grigi» di `AGENTS.md`. Tutte le altre regole di `AGENTS.md` restano valide.

## Prima di scrivere codice

1. Guarda tutte le immagini in `riferimenti/percorso_prima_volta/schermate/`, nell'ordine dei numeri. Sono vincolanti per layout, testi, colori e spaziature.
   - Le schermate da 01 a 07 sono da implementare.
   - La 08 è la versione vecchia del confronto vuoto: **non va implementata**.
2. In `riferimenti/percorso_prima_volta/sorgenti/` ci sono le stesse schermate in HTML statico, con misure, colori, raggi, ombre e testi esatti.
   - Usale per copiare i valori, non copiarle così come sono: hanno posizioni assolute e larghezza fissa a 1440 px.
   - Riscrivi tutto nello stile del sito: CSS in `css/`, JavaScript in `js/`, niente stili inline sparsi.
   - Le pagine devono funzionare anche da telefono: le colonne vanno una sotto l'altra e i titoli si rimpiccioliscono.
3. Leggi `index.html`, `shaker.html`, `destinazione.html`, `css/*.css`, `js/contesto.js`, `js/testata.js`, `js/home.js`, `js/globo.js`, `js/ricerca.js`, `js/shaker.js` e `js/destinazione.js`, per capire come funziona oggi il sito.

## Lo stile comune: crea `css/mondo.css`

Lo usano tutte le pagine qui sotto.

- **Sfondo:** il cielo. Usa `img/mondo/cielo-giorno.jpg` per la home e `img/mondo/cielo-pagine.jpg` per le pagine interne. Copia tu le immagini da `riferimenti/percorso_prima_volta/immagini/` a `sito/img/mondo/`.
- **Vetro chiaro** (pannelli): `background: rgba(255,255,255,.68)`, `border: 1px solid rgba(255,255,255,.9)`, `backdrop-filter: blur(22px)`, ombra `0 24px 60px rgba(30,70,140,.14)`, raggio 28–30 px.
- **Vetro leggero** (pillole e pulsanti secondari): `rgba(255,255,255,.45)`, bordo `rgba(255,255,255,.8)`, sfocatura 18 px.
- **Colori:**
  - azione principale: arancione `#FF7A1A` con testo bianco;
  - testo sul vetro: `#0F1E3A`;
  - testo sul cielo: bianco;
  - verde WhatsApp `#25D366` e `#075E54`.
- **Caratteri:** Archivo, già nel sito in `font/`. I titoli grandi vanno a peso 900, `font-stretch: 125%` e `letter-spacing: -0.05em`. Il resto del testo resta in Archivo, perché Inter non è nel sito: non scaricare altri font.
- **Navbar leggera**, uguale in tutte le pagine nuove:
  - a sinistra il marchio «HANDOVER» in bianco;
  - a destra la pillola in vetro «Il mio Erasmus», che porta a `mio-erasmus.html`;
  - accanto, un pulsante tondo in vetro con due linee, che apre un menu con «Confronta le mete», «Racconti» e «Casa».
  - Niente barra lunga con tutti i link. Aggiorna `testata.js` di conseguenza.

## La mappa che si avvicina: estendi `js/globo.js`

Le mappe nelle schermate 04–07 non sono immagini piatte: sono lo **stesso globo della home visto molto da vicino**. Non usare le immagini `mappa-*.jpg` nel sito: servono solo per capire come deve venire.

- Aggiungi a `globo.js` una modalità «da vicino»: stessa proiezione ortografica, ma con un centro (lat, lon) e uno zoom scelti dalla pagina.
- **Colori di giorno:**
  - mare `#1E5CAA`;
  - terra verde `#6E8A48`, con una leggera sfumatura;
  - confini dei paesi in bianco al 45%, sottili;
  - il paese evidenziato più caldo `#B49A5A`.
- I contorni devono essere netti, anche sugli schermi Retina: disegna a `devicePixelRatio`.
- Sopra la mappa, in HTML o sul canvas:
  - la città di partenza: un cerchio bianco con il bordo blu notte e l'etichetta in vetro;
  - le mete: segnaposto arancioni a goccia con l'etichetta bianca;
  - le linee tratteggiate bianche, curve, dalla partenza a ogni meta.
- **La telecamera** cambia inquadratura con un'animazione morbida di circa 800 ms, e niente animazione con `prefers-reduced-motion`:
  - nessuna meta: centrata sulla città di partenza, con il suo paese evidenziato;
  - una o più mete: si allarga quanto basta per vederle tutte;
  - pagina città: centrata sulla città, con il suo paese evidenziato.
- In basso la mappa sfuma nel cielo: maschera con un gradiente verticale dal 72% in giù.

## Le schermate

### 01 · Home, prima volta (`index.html`)

- Titolo gigante «Erasmus» bianco, dietro il globo, con sopra la frase «La tua guida all'Erasmus, dal bando al ritorno».
- **Il globo:** quello interattivo di oggi, ricolorato di giorno come sopra, con l'alone dell'atmosfera. Le città hanno i segnaposto colorati.
- **Le due note ai lati:**
  - a sinistra «Il mondo adesso»;
  - a destra «Prima volta qui? Parti dal tuo bando — ti mostriamo solo le mete che puoi scegliere davvero».
- **In basso la barra in vetro:**
  - «Il tuo bando · Scegli università e corso ▾»;
  - «Dove vuoi andare? · Prima scegli il tuo bando»;
  - il pulsante arancione «Cerca».
  - Finché non c'è un bando, il secondo campo e «Cerca» sono disattivati.

### 02 · Scegli il bando

- Toccando «Il tuo bando» si apre sopra il globo un pannello in vetro: campo di ricerca e lista «Università · corso».
- Prendi università e corsi dai dati di esempio dello shaker, se ci sono. Altrimenti usa Università di Padova con Ingegneria, Economia e Lettere, segnati come esempio.
- Sotto la lista va la riga «Non trovi la tua università? Scrivi il corso, lo aggiungiamo.».
- Salva la scelta in `Contesto`, per esempio `bando: { universita, corso, anno }`, così resta anche ricaricando la pagina.

### 03 · Hai già una meta?

- Con il bando scelto, la barra mostra «Padova · Ingegneria · 2027/28 ✓».
- Sopra il globo compare il pannello «Hai già una meta?» con due scelte:
  - **«Sì, so dove vado»:** un campo con i suggerimenti di `ricerca.js` e il pulsante «Vai →», che porta a `destinazione.html?id=<id>`;
  - **«No, devo ancora scegliere»:** il testo «Metti le mete del tuo bando: te le confrontiamo subito, senza questionari.» e il link «Confronta le mete →», che porta a `shaker.html`.

### 04 · Confronto vuoto (`shaker.html`, nessuna meta)

- **In alto:** la mappa da vicino, centrata sulla città dell'università di partenza, con l'etichetta «Padova · parti da qui · le mete compariranno sulla mappa».
- **A sinistra:**
  - il bando in piccolo;
  - il titolo gigante «Dove puoi andare?»;
  - la frase «Scrivi le mete che trovi nel bando della tua università: le mettiamo sulla mappa e te le confrontiamo subito.»;
  - il campo con il bordo arancione e il pulsante «Aggiungi»;
  - sotto, «Ne bastano 2 per vedere le differenze.».
- **Sotto:** il titolo «Come sono diverse» e quattro schede vuote.
  - La prima è evidenziata: «1 · La prima meta — Compare qui appena la scrivi sopra.».
  - Le altre sono tratteggiate: «+ Aggiungi una meta».
  - In ogni scheda ci sono le righe grigie al posto dei dati: al mese, il tempo, lingua e ora.

### 05 · Confronto delle mete (`shaker.html`, almeno 2 mete)

- **Mappa:** la partenza, le mete e le linee. Il titolo diventa «Le tue N mete».
- **Due pulsanti:**
  - «Personalizza con le tue preferenze →», arancione, apre il passo delle priorità che c'è già nello shaker;
  - «+ Aggiungi una meta», in vetro.
- **Una scheda per meta**, al massimo 4, tutte con lo stesso ordine:
  1. nome grande e paese;
  2. **il punto di forza**, una pillola arancione. Ogni città ne ha uno diverso. Nell'ordine:
     - «la meno cara in tutto»: totale più basso;
     - «stanza più economica»;
     - «spese più basse»: spese senza affitto;
     - «la più calda»: massima più alta nel primo mese del semestre.
     - Assegna ogni etichetta alla città migliore che non ne ha ancora una.
  3. «Al mese»: il totale (affitto + spese), con una barra divisa in arancione (stanza) e arancione chiaro (il resto). Sotto, «X € stanza» e «Y € il resto».
  4. «Il tempo, feb → giu»: 5 barrette con la massima di ogni mese, da `clima.temperatura_massima_c` della scheda della città.
     - Per l'autunno i mesi sono da settembre a gennaio, e il titolo cambia.
     - Colore delle barrette: blu sotto 12°, giallo chiaro tra 12° e 18°, giallo pieno da 18° in su.
  5. Due pillole: la lingua (da `lingue`) e l'ora rispetto all'Italia.
     - Usa una tabella fissa per paese: Portogallo, Irlanda e Regno Unito «−1 ora»; Grecia, Finlandia, Estonia, Lettonia, Lituania, Romania, Bulgaria e Cipro «+1 ora»; gli altri «stessa ora».
  6. «Vedi <città> →», che porta a `destinazione.html?id=<id>`.
- **La scheda della città meno cara** ha il bordo arancione di 3 px.
- **Sotto le schede**, in piccolo: «Costi: stime da fonti verificate · clima: medie delle massime 1991–2020».
- **Da dove prendere i dati:** costi da `data/citta-pilota.json` (`affitto.valore`, `spese_studente.valore`), oppure dalle schede in `data/schede/` (`costi.affitto_stanza_condivisa.value`, `costi.costo_vita_senza_affitto.value`). Se un costo manca, scrivi «dato in arrivo» al posto del numero. Non inventarlo.

### 06 e 07 · Pagina città (`destinazione.html`), due stati

Le due schermate sono uguali, tranne per i pulsanti in alto.

**Il pulsante cambia in base allo stato:**
- **06, meta non ancora scelta:** arancione «Scelgo <città>», che salva la città in `Contesto` e ricarica lo stato. Accanto, in vetro, «Confronta con un'altra meta», che porta a `shaker.html`. Niente conto alla rovescia.
- **07, meta scelta** (`Contesto.leggi().citta === id`): arancione «Inizia a prepararti →», che porta a `mio-erasmus.html`. Accanto, in vetro, «Parti tra N giorni · data di esempio».
  - Calcola la data come oggi: «Primavera AAAA» = 1 febbraio, «Autunno AAAA» = 15 settembre.

**In alto:**
- la mappa da vicino sulla città, con il paese evidenziato e il nome del paese in maiuscolo spaziato;
- il segnaposto arancione con l'etichetta in vetro «<Città> · <regione o paese>»;
- i punti bianchi con i nomi di 2–3 città vicine per orientarsi, se le hai nei dati;
- la linea tratteggiata dalla città di partenza, con l'etichetta «✈ circa Xh dall'Italia».
  - Calcola il tempo dalla distanza: km / 750 + 0,5 h, arrotondato al quarto d'ora.
  - Se manca la città di partenza, usa Roma.
- **A sinistra:**
  - la riga piccola «Paese · regione · università»;
  - il nome della città gigante, senza punto finale;
  - una frase sulla città, presa da `citta-pilota.json` se c'è, altrimenti nascosta;
  - i fatti base: lingua, moneta, fuso orario e, solo se esiste nei dati, «Dall'aeroporto».

**«<Città> in breve» · quello che ti chiedi prima di partire:** un solo pannello in vetro con tre colonne separate da una linea.
1. **Il tempo:** la forbice delle massime nel semestre (es. «17–28°»), 5 barrette e la riga «In valigia: …». Scegli la frase con le stesse soglie della pagina città di oggi.
2. **I soldi:** il totale al mese, la barra divisa per voci e le voci con le cifre. Se le voci non ci sono, solo affitto e il resto.
3. **La casa:** le zone con il prezzo di una stanza, solo se ci sono nei dati. Altrimenti mostra l'affitto medio e la riga «zone in arrivo».

Sotto il pannello, in piccolo: «Soldi e casa: cifre di prova · temperature: medie indicative». Adatta il testo ai dati veri.

**Il gruppo · dove si organizza tutto** (colonna sinistra): una chat WhatsApp disegnata.
- La testata è verde scuro, con il simbolo, il nome del gruppo e il numero di partecipanti segnato «di prova».
- Lo sfondo della chat è `#ECE5DD`. Le uscite arrivano come messaggi bianchi di «Admin del gruppo», con 📍, data, titolo, luogo e una frase.
- In fondo: «Le uscite si organizzano qui.» e il pulsante verde «Entra nel gruppo».
- Prendi le uscite da `data/pagina-citta-prova.json`. Se non ci sono, nascondi la sezione.

**Dicono gli studenti** (colonna destra):
- 3 racconti di **tutti** gli studenti, senza filtro per università;
- ognuno con l'etichetta del tema in arancione (Casa, Burocrazia, Primi giorni…), la frase tra «» e «Nome · università · semestre»;
- sotto, «Racconti di prova» finché i dati sono di esempio.
- Prendi i racconti da `data/racconti-prova.json`.

**Niente pulsante «Vivi la storia»:** la storia della città arriva più avanti.

## Regole

- Tutto in italiano, con i testi identici alle schermate.
- Funziona per **ogni città**, non solo per Málaga: Málaga è solo l'esempio.
- Ogni dato di esempio ha la sua etichetta («di prova» o «esempio»). Non presentare come veri numeri inventati.
- Non modificare i file in `data/` né in `data/schede/`. Non cancellare file. Non toccare `_da_eliminare/`.
- Nessuna libreria esterna e nessun font scaricato.
- Accessibilità: pulsanti veri (`<button>`, `<a href>`), `aria-label` sui pulsanti con sola icona, contrasto del testo almeno 4,5:1, aree da toccare di almeno 44 px.
- Non fare commit: lascia a me la revisione.
- **Controlla tutto nel browser**, con Live Server da `sito/`:
  - home → bando → «Hai già una meta?» → Sì → Málaga;
  - home → bando → No → confronto vuoto → aggiungi 2–4 mete → «Vedi Málaga» → «Scelgo Málaga» → «Inizia a prepararti»;
  - ricarica la pagina a metà percorso e guarda le pagine anche a 390 px di larghezza.

Alla fine scrivimi un riassunto breve: i file creati, quelli modificati, e le differenze rispetto alle schermate, con il motivo di ciascuna.
