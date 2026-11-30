# Prompt per Codex: nuova pagina città (versione M3)

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Lavora nella cartella `sito/` del progetto HANDOVER. Devi rifare la pagina città, cioè quella che si apre con «Scopri di più»: `destinazione.html?id=<id-città>`, disegnata da `js/destinazione.js`. La nuova pagina deve essere uguale al design in `riferimenti/pagina_citta/`.

Guarda prima le immagini in `riferimenti/pagina_citta/schermate/`:
- `pagina_citta_completa.png` è la pagina intera;
- le altre (da 01 a 05) sono le singole sezioni.

Il file `riferimenti/pagina_citta/sorgenti/pagina_citta_M3.html` contiene misure, colori e testi esatti. Usalo solo come riferimento e non copiarlo così com'è, perché ha posizioni fisse e larghezza fissa a 1440 px.

La pagina deve funzionare **per ogni città**, non solo per Málaga: tutti i testi e i numeri vengono dalla città dell'`id` e dai suoi dati. Málaga è solo l'esempio delle schermate.

## Cosa costruire, dall'alto in basso

### 1. Foto con il nome della città

- Una foto a tutta larghezza, alta circa 700 px su desktop. La barra in alto resta sopra la foto, come nello screenshot.
- La foto si cerca in `img/citta/<id>/copertina.jpg`. Se non c'è, usa uno sfondo grigio sfumato con l'etichetta piccola «Foto da inserire», come nel design.
- In basso a sinistra, sopra una sfumatura scura, va la scritta «Il tuo Erasmus a» e sotto il nome della città, enorme, con il punto finale: «Málaga.». Il nome si adatta alla larghezza, così anche i nomi lunghi non escono dallo schermo.
- In basso a destra va un riquadro trasparente con il vetro sfocato. Contiene, uno sotto l'altro:
  - il numero dei giorni alla partenza;
  - «Prossima cosa: …» con «2 di 5»;
  - la barra a 5 tratti;
  - **dentro il riquadro**, il pulsante bianco «Continua a prepararti», che porta a `mio-erasmus.html`.
- Il riquadro mostra i giorni solo se la città della pagina è quella scelta dall'utente (`Contesto.leggi().citta === id`):
  - la «prossima cosa» e il conteggio vengono da `Checklist.stato(...)`, cioè il primo passo non ancora fatto;
  - la data di partenza si ricava dal periodo scelto: «Primavera AAAA» diventa 1 febbraio AAAA, «Autunno AAAA» diventa 15 settembre AAAA. Sotto i giorni scrivi in piccolo «data di esempio».
- Se l'utente non ha scelto questa città, il riquadro mostra «Inizia il tuo Erasmus a <città>» e un pulsante bianco che porta a `index.html?citta=<id>&percorso=1`. È lo stesso collegamento che c'è oggi.

### 2. Frase e pillole

- Sotto la foto metti una frase evocativa sulla città, di una o due righe, e sotto le pillole: paese, periodo, città e corso di partenza (se ci sono), più «Modifica», con il bordo, che porta a `index.html?citta=<id>&percorso=1`.
- Il pulsante «Continua a prepararti» **non** va più qui: ora sta dentro il riquadro sulla foto.

### 3. «Un giorno a <città>»

- Il link a destra del titolo è «Vivilo con il gruppo di <città> →» e porta all'ancora della sezione 6.
- Sotto ci sono tre foto con la didascalia sopra la sfumatura: «Mattina», «Pomeriggio», «Sera», ciascuna con titolo e sottotitolo.
- Le foto si cercano in `img/citta/<id>/mattina.jpg`, `pomeriggio.jpg` e `sera.jpg`. Se mancano, usa il segnaposto grigio.

### 4. «Che tempo trovi»

Sono tre card con il bordo: «Quando arrivi», «A metà semestre», «Prima di tornare». A destra del titolo scrivi «dal tuo arrivo alla partenza · medie storiche».

I mesi dipendono dal periodo scelto:
- Primavera (o nessun periodo): febbraio, aprile, giugno;
- Autunno: settembre, novembre, gennaio.

Ogni card contiene:
- il nome del mese in alto a destra;
- la temperatura massima grande, arrotondata, da `clima.temperatura_massima_c`, con accanto «di giorno»;
- sotto, «X° la sera», da `clima.temperatura_minima_c`;
- una frase breve, scelta con regole fisse in base alla temperatura massima, per esempio:
  - sotto 10° serve il cappotto pesante;
  - tra 10° e 17° basta una giacca;
  - tra 17° e 23° si sta bene all'aperto;
  - da 23° in su è già estate.
  
  Se nel mese piove più di 70 mm (`precipitazione_mm`), aggiungi che serve l'ombrello.

Se il clima della città manca, nascondi tutta la sezione e non scrivere «dato mancante».

### 5. «Quanto spendi al mese»

Ci sono solo **due** riquadri grigi uguali, niente dettaglio delle voci:
- **Affitto:** `≈ <costi.affitto_stanza_condivisa.value> €`, con sotto «stanza in appartamento condiviso»;
- **Spese di tutti i giorni:** `≈ <costi.costo_vita_senza_affitto.value> €`, con sotto «spesa, uscite, bus e telefono».

Sotto i riquadri, una riga grigia: «In media circa <somma> € al mese in tutto.»

Se uno dei due valori manca:
- usa un valore di esempio: per le spese, l'affitto della città oppure 450 €;
- mostra a destra del titolo l'etichetta tratteggiata «dati di prova».

### 6. «Prossime uscite del gruppo»

- A destra del titolo ci sono 5 cerchietti grigi sovrapposti (le facce degli studenti) e «<N> studenti in partenza o già lì».
- Sotto ci sono tre foto, come in «Un giorno», con sopra la data e il nome dell'uscita e sotto una breve descrizione.
- Sotto le tre foto, **fuori dai riquadri e centrato**, va il pulsante nero «Entra nel gruppo WhatsApp» (per ora `href="#"`). Sotto il pulsante, in piccolo, «Numeri ed esperienze di esempio».

### 7. «Dicono gli studenti»

- Il link a destra del titolo è «Leggi tutti i racconti →» e porta a `racconti.html`.
- Sotto ci sono tre racconti affiancati e di uguale larghezza, presi con `Racconti.disegna(..., { max: 3 })`. Va mantenuta l'apertura di un racconto con `?racconto=` e l'ancora `#racconti`.

### Piè di pagina

Il piè di pagina resta quello attuale.

## Da dove vengono i testi che i dati non hanno

Crea un solo file nuovo, `data/pagina-citta-prova.json`, con i testi di prova per città:
- la frase evocativa;
- le tre scene di «Un giorno»;
- le tre uscite del gruppo;
- il numero di studenti.

Mettici Málaga con i testi esatti del design. Per tutte le altre città usa una voce `"predefinita"` con testi generici che inseriscono il nome della città e, dove serve, la prima università da `scheda.universita` e un quartiere da `scheda.pratiche.quartieri_studenti`, se ci sono.

Ecco alcuni esempi per la voce predefinita.
- Frase: «Una città da vivere per un semestre: lezioni, nuovi amici e tutto da scoprire.»
- Scene:
  - Mattina, «Lezione all'università»;
  - Pomeriggio, «In giro per <quartiere o centro>»;
  - Sera, «Una serata in centro».
- Uscite:
  - «Aperitivo di benvenuto»;
  - «Giro del centro con il gruppo»;
  - «Gita di un giorno».
- Numero di studenti: ricavalo in modo fisso dall'id, per esempio tra 80 e 400, così è sempre lo stesso per la stessa città.

Questi testi sono di esempio: nella pagina va scritto «di prova» o «di esempio» come nel design.

## Regole da rispettare

- Font Archivo, bianco e nero, raggi e grigi uguali a quelli già nel sito. Le nuove regole CSS vanno in `css/pagine.css`, con classi che iniziano per `citta-`.
- Nessuna libreria esterna. Tutto in italiano.
- Non modificare i file in `data/schede/` né gli altri file in `data/`; puoi solo creare `data/pagina-citta-prova.json`.
- Non toccare `_da_eliminare/`, non cancellare file e non fare commit.
- I dati inventati devono essere sempre segnati come «di prova» o «di esempio».
- Sotto i 900 px tutto va in colonna:
  - la foto diventa più bassa;
  - il riquadro dei giorni va sotto il nome della città;
  - le tre card vanno una sotto l'altra;
  - i due riquadri delle spese vanno uno sotto l'altro.

## Prova prima di finire

Apri con Live Server queste pagine:
- `destinazione.html?id=es-malaga`, con Málaga scelta e poi senza nessuna città scelta;
- `destinazione.html?id=pt-lisbon` e `destinazione.html?id=cz-prague`;
- una città senza scheda clima.

Controlla per ognuna che:
- nessun testo dica Málaga in un'altra città;
- non compaiano «undefined» o «NaN»;
- la pagina regga a 1440 px e a 390 px.

Alla fine scrivimi in breve quali file hai cambiato e cosa resta da fare (le foto vere).
