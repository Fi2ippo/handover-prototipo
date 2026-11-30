# Prompt per Codex: zoom verso la città fluido e leggero

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Lavora in `sito/` (`js/home.js`, `js/globo.js`, `js/shaker.js`, `js/destinazione.js`, `css/mondo.css`, e gli HTML delle pagine). Lo zoom dal globo alla pagina città adesso funziona, ma è **lento, a scatti e meccanico**. Devi renderlo fluido, a 60 fotogrammi al secondo, senza cambiare il risultato finale.

## Perché oggi va a scatti (da correggere)

- A ogni fotogramma `globo.js` ridisegna tutto: la texture pixel per pixel, i confini, le città e la notte. Mentre il globo si ingrandisce, ogni fotogramma costa di più e il browser li perde.
- Rotazione e zoom avvengono uno dopo l'altro e durano troppo.
- A metà movimento si cambia pagina: la nuova riparte da zero e il movimento si spezza.

## 1. Zoom con un'«istantanea» mossa dal CSS

Quando parte lo zoom (da «Vai →», da un clic su una città del globo o da «Vedi <città> →» nel confronto):

1. **Prepara l'istantanea.** Ruota il globo in modo che la città sia al centro, senza animazione e in un solo fotogramma, se la città non è già vicina al centro. Poi copia il canvas in un'immagine (`canvas.toBlob` → `URL.createObjectURL`, oppure un secondo canvas). Mettila in un `<div>` posizionato **esattamente sopra** il canvas, con `will-change: transform`.
2. **Nascondi il canvas vero** e ferma il suo ciclo di disegno (`globo.pausa(true)`): durante lo zoom non si ridisegna niente.
3. **Anima solo l'istantanea** con `transform: translate(...) scale(...)` (Web Animations API, `element.animate`):
   - il punto della città va al centro dello schermo e l'immagine si ingrandisce di circa 6–8 volte;
   - **un solo movimento**, durata **750 ms**, curva `cubic-bezier(.65, 0, .35, 1)`, che parte e arriva morbida;
   - nello stesso momento il pannello e la barra spariscono con una dissolvenza (200 ms);
   - le etichette delle città non ci sono durante il movimento.
   - Niente `top`, `left`, `width` o `height` animati: solo `transform` e `opacity`.
4. Se la rotazione iniziale serve (città lontana dal centro), fai un `volo` veloce di 300 ms **prima** dell'istantanea, già con la stessa curva, così sembra un unico gesto.

## 2. Nessuno stacco tra la home e la pagina città

- Appena parte lo zoom, **carica in anticipo** quello che serve alla pagina città: aggiungi `<link rel="prefetch">` per `destinazione.html` e richiama già `Contesto.scheda(...)` e `Contesto.pilota(...)`, così i dati sono nella cache.
- **Passaggio tra le pagine** con le View Transitions tra documenti:
  - in tutte le pagine: `@view-transition { navigation: auto; }`;
  - il contenitore della mappa e quello del globo hanno lo stesso `view-transition-name: mondo`, così l'ultimo fotogramma dello zoom si fonde con il primo della pagina città;
  - durata 350 ms, dissolvenza.
  - Dove il browser non le supporta, basta una dissolvenza: l'ultima immagine dello zoom resta ferma un attimo, poi compare la nuova pagina.
- **Nella pagina città con `arrivo=1`:**
  - la mappa parte già quasi nell'inquadratura finale (`scala` all'80% di quella finale) e completa l'avvicinamento in **450 ms**, con la stessa curva;
  - durante questo ultimo tratto disegna la mappa **senza** etichette;
  - poi entrano i dettagli in sequenza, come adesso, ma più rapidi: 250 ms ciascuno, 50 ms di distanza tra uno e l'altro.
- **Movimento totale percepito: circa 1,2 secondi** dal clic ai dettagli. Oggi sono quasi 3.

## 3. Disegno più leggero anche fuori dallo zoom

- In `globo.js`, durante la rotazione automatica e il trascinamento, ridisegna i confini e le coste **una volta sola per fotogramma** e soltanto se la vista è cambiata. Puoi ridurre la risoluzione della texture mentre il globo si muove (lato massimo 512 px) e tornare a quella piena (768 px) quando è fermo.
- Nella pagina città, durante l'animazione di `inquadra`:
  - non ricalcolare le etichette e le loro collisioni a ogni fotogramma: falle solo alla fine;
  - disegna la mappa a metà risoluzione e la definizione piena all'ultimo fotogramma.
- Niente `box-shadow` o `backdrop-filter` animati: durante la transizione i pannelli in vetro spariscono con la sola `opacity`.

## Regole

- **Con `prefers-reduced-motion: reduce`:** niente zoom, si cambia pagina subito.
- Tutto in italiano.
- Non toccare `sito/data/schede/`, `_da_eliminare/` e i file in `riferimenti/`. Non cancellare file.
- Nessuna libreria esterna.
- Non rompere il resto: texture, notte sfumata, rotazione, scelta dell'università e delle facoltà, confronto, bordo arancione dei campi.
- **Misura prima e dopo:** apri gli strumenti per sviluppatori del browser (scheda Performance), registra lo zoom e controlla che non ci siano fotogrammi sopra 16 ms. Scrivimi i numeri di prima e di dopo.
- **Prova:**
  - da «Vai →» con Málaga, da un clic sul globo e da «Vedi Málaga →»;
  - su Chrome, Safari e Firefox;
  - a 390 px.
- Non fare commit.
- Alla fine scrivimi cosa hai cambiato, i numeri delle misure e le differenze tra i browser.
