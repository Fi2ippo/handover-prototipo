# Rotazione del globo in home: più lenta e quasi ferma sull'Europa

Cartella: `riferimenti/rotazione_globo/`

---

Lavora in `sito/`. Il globo della home gira da solo troppo veloce. Va cambiato così:
- In generale deve girare molto più lento.
- Quando l'Europa è davanti deve rallentare parecchio, senza mai fermarsi del tutto.
- Quando l'Europa è passata ed è davanti l'altra parte del mondo (Americhe, Pacifico), deve accelerare molto, per tornare in fretta sull'Europa.

L'obiettivo è che il globo stia quasi sempre sull'Europa e sulla parte illuminata, e passi di corsa sul resto.

## Dove si trova (già verificato)

In `js/globo.js`, dentro `function passo(ora)`, la rotazione automatica è questa riga:

```js
lon0 = avvolgi(lon0 - .0028 * dt);
```

`lon0` è la longitudine al centro del globo, mentre `dt` sono i millisecondi passati dall'ultimo fotogramma. Oggi la velocità è fissa, 2,8 gradi al secondo, cioè un giro ogni 2 minuti circa.

## Cosa fare

1. Sostituisci la velocità fissa con una velocità che dipende da quanto il centro del globo è lontano dall'Europa:
   ```js
   const EUROPA = 12;                                        // longitudine del centro dell'Europa
   const distanza = Math.abs(avvolgi(lon0 - EUROPA));        // 0 = Europa al centro, 180 = lato opposto
   const t = Math.min(1, Math.max(0, (distanza - 35) / (110 - 35)));
   const morbido = t * t * (3 - 2 * t);                      // passaggio dolce, senza scatti
   const LENTA = .0004, VELOCE = .0060;                      // gradi al millisecondo
   lon0 = avvolgi(lon0 - (LENTA + (VELOCE - LENTA) * morbido) * dt);
   ```
   - Entro 35° dall'Europa gira a 0,4 gradi al secondo: lentissimo, ma si vede che si muove.
   - Oltre 110° gira a 6 gradi al secondo, così il lato opposto passa in pochi secondi.
   - Fra 35° e 110° la velocità cambia in modo dolce, senza scatti.
2. Metti `EUROPA`, `LENTA` e `VELOCE` come costanti in cima a `Globo(...)`, con un commento in italiano, così si possono regolare facilmente.
3. Non cambiare tutto il resto: il trascinamento con il mouse e l'inerzia (`vel`), il volo verso una città, la pausa quando si apre un pannello, i 2,5 secondi di attesa dopo l'ultimo tocco, e il globo fermo con «riduci movimento» attivo.
4. Il globo deve continuare a partire inquadrato sull'Europa (`centro: { lon: -4, lat: 29 }` in `js/home.js`).

## Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` né `data/`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente di quello che funziona già.

## Controllo finale

Apri `index.html` e lascia girare il globo per 2 minuti. Controlla che:
- sull'Europa il movimento sia lentissimo ma continuo;
- appena l'Europa esce di lato, il globo acceleri in modo fluido;
- il lato opposto passi in pochi secondi;
- il globo rallenti dolcemente quando l'Europa ritorna.

Prova anche a trascinare il globo, a cliccare un paese e a riaprire la home. Non devono esserci errori in console.

Scrivimi in 3 righe cosa hai cambiato e quanto dura adesso un giro completo.
