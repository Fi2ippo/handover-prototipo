Lavora nel progetto HANDOVER, cartella `sito/`.

Devi scaricare le foto della pagina città (versione M3) per le 7 città pilota, collegarle alla pagina e mettere i testi delle attività di ogni città. Il piano completo è in `riferimenti/citta_pilota/immagini-citta.json`.

Per ognuna delle 7 città ci sono 7 immagini, 49 in tutto:
- `copertina`, la foto grande dietro «Il tuo Erasmus a <città>.»;
- `giorno`: Mattina, Pomeriggio, Sera;
- `uscite`: 3 uscite del gruppo.

Nello stesso file ci sono anche i testi: titoli, sottotitoli, date, frase evocativa e numero di studenti.

Le foto vengono solo da **Unsplash**. La licenza Unsplash permette di usarle liberamente; citiamo comunque l'autore.

## Direzione fotografica (la cosa più importante)

Le foto devono far venire voglia di partire. Devono mostrare il posto vero, ma nel suo momento migliore.

**Sì:**
- luce calda: tramonto, ora d'oro, sole basso;
- persone giovani che vivono il posto (in bici, sedute a guardare la città, a tavola con gli amici), meglio se di spalle o non in posa;
- una vista che si riconosce subito;
- colori vivi, cielo con atmosfera.

**No:**
- giornate grigie o luce piatta di mezzogiorno;
- edifici isolati, porti, cantieri, strade vuote;
- foto da cartolina turistica senza vita, foto in bianco e nero;
- selfie, foto di prodotto, foto con scritte o loghi in evidenza.

**Per la copertina:** un panorama con profondità e spazio libero in basso a sinistra, dove va il titolo.

## 1. Scarica le foto

**Se la voce ha `"unsplash"`:** è già scelta, il valore è l'id della foto. Scaricala da `https://unsplash.com/photos/<id>/download?force=true&w=<larghezza>`.

**Se la voce ha `"cerca"`:** cerca su Unsplash con quel testo, usando `https://unsplash.com/napi/search/photos?query=<testo>&per_page=30&orientation=landscape`.
- **Scarta:** le foto Unsplash+ / premium (campo `premium` o `plus` = true), quelle sponsorizzate, quelle più strette di 2.400 px, quelle che non rispettano la direzione fotografica.
- **Provini:** per ogni posizione salva i **3 candidati migliori**, larghi 1.400 px, in `riferimenti/citta_pilota/provini/<id-citta>/<posizione>-1.jpg`, `-2.jpg`, `-3.jpg`.
- **Foto definitiva:** usa il candidato 1.
- **Se trovi poco:** riprova con una ricerca più semplice, cioè il nome del luogo più «sunset» o «people». Se non trovi niente di buono, lascia il segnaposto e segnalamelo.

**Dimensioni:**
- copertina: larghezza 2.400 px;
- le altre: larghezza 1.400 px.

**Dove salvarle:** in `sito/img/citta/<id>/`, con questi nomi:
- `copertina.jpg`;
- `mattina.jpg`, `pomeriggio.jpg`, `sera.jpg`;
- `uscita-1.jpg`, `uscita-2.jpg`, `uscita-3.jpg`.

Se una cartella `sito/img/citta/<id>/` esiste già (da un tentativo precedente con Wikimedia Commons), sovrascrivi i file.

**Dati di ogni foto:** salvali in `sito/data/foto-citta.json`. Per ogni foto metti: città, posizione, id Unsplash, autore (nome e link al profilo), link alla foto. Per i provini aggiungi anche gli id dei 3 candidati, così posso scegliere il 2 o il 3 cambiando solo il JSON.

Fai lo script `strumenti/scarica-foto.mjs` (Node, senza librerie esterne). Deve fare tutto da solo e saltare le foto già scaricate. Se `riferimenti/citta_pilota/immagini-citta.json` ha `"unsplash"` su una voce, deve usare quella foto: così, quando scelgo un candidato, basta mettere il suo id lì e rilanciare.

## 2. Testi delle attività

Aggiorna `sito/data/pagina-citta-prova.json`, oppure crealo se non c'è. Per le 7 città metti i testi presi da `immagini-citta.json`:
- la frase evocativa;
- le 3 scene di «Un giorno», con titolo e sottotitolo;
- le 3 uscite, con data, titolo e descrizione;
- il numero di studenti.

Per le altre città resta la voce `"predefinita"`.

## 3. Collega le foto alla pagina

- La pagina città usa `img/citta/<id>/<nome>.jpg`. Se il file non c'è, resta il segnaposto grigio.
- Taglia le foto con `object-fit: cover`:
  - copertina: `object-position: center 60%`;
  - card: centrate.
- La sfumatura scura sotto il testo bianco deve restare.
- **Credito:** su ogni foto metti in basso a destra un piccolo testo, 11 px, bianco al 70%: «Foto di <autore> su Unsplash», con il link alla foto. In più crea `crediti.html`, collegata dal piè di pagina con «Crediti foto».
- Le card usano `loading="lazy"`; la copertina no.

## 4. Pagina dei provini

Crea `riferimenti/citta_pilota/galleria.html`:
- per ogni città e posizione, la foto scelta grande e accanto i 2 candidati di riserva più piccoli;
- sotto ogni foto: id Unsplash e autore;
- in alto a ogni città, la frase evocativa;
- sotto ogni posizione, il titolo della scena.

Mi serve per scegliere a colpo d'occhio.

## Regole

- Non modificare i file in `sito/data/schede/` né gli altri file in `data/`. Puoi solo aggiungere o aggiornare `foto-citta.json` e `pagina-citta-prova.json`.
- Non toccare `_da_eliminare/`, non cancellare file e non fare commit.
- Nessuna libreria esterna. Tutto in italiano.
- Solo foto Unsplash con licenza gratuita.

## Prova prima di finire

Apri `destinazione.html?id=es-malaga`, `?id=pt-lisbon` e `?id=dk-copenhagen`, poi `galleria.html`.

Controlla che:
- tutte le foto si vedano, ognuna con il suo credito;
- in console non ci siano errori.

Alla fine scrivimi in breve:
- quali file hai creato o cambiato;
- quali posizioni hanno candidati deboli o sono rimaste senza foto.
