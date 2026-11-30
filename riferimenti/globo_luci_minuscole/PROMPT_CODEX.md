# Luci della notte minuscole, come la Terra vista dallo spazio

Cartella: `riferimenti/globo_luci_minuscole/`

Dentro trovi:
- `01_europa.png`: l'Europa di notte come deve essere, alla misura reale. Tanti puntini piccolissimi, niente aloni grandi.
- `02_asia_ingrandita.png`: Cina e Giappone, ingranditi 2 volte per vedere i dettagli. Ogni città è un gruppetto di puntini minuscoli, non una palla di luce.
- `terra-luci.webp` (4096×2048), `terra-luci-2048.webp`, `terra-luci-1024.webp`: la mappa delle luci rifatta con puntini minuscoli. I file sono senza compressione con perdita, per non sporcare i punti.

---

Lavora in `sito/`. Le luci delle città sono troppo grandi: sembrano palle grandi come regioni, non sono realistiche e sgranano. Devono diventare puntini minuscoli, come nelle foto vere della Terra di notte.

1. **Mappe**: sostituisci `sito/img/mondo/terra-luci.webp`, `terra-luci-2048.webp` e `terra-luci-1024.webp` con i tre file di questa cartella. Hanno gli stessi nomi e le stesse misure.

2. **Niente ingrandimenti delle luci nel codice**: in `js/globo.js` controlla che le luci non vengano allargate in nessun modo. Se trovi una di queste cose sulle luci, toglila:
   - sfocature (`filter: blur`, `shadowBlur`);
   - un secondo disegno della mappa luci più grande;
   - un alone calcolato a parte;
   - qualsiasi `Math.random` o scintillio.

   Le luci devono essere solo quello che c'è nella mappa.

3. **Colore**: le luci di oggi sono troppo arancioni. Usa un giallo caldo più chiaro, quello delle foto vere:
   - nella formula delle città sostituisci `(255, 196, 110)` con `(255, 214, 150)`;
   - lascia il nucleo bianco `(255, 245, 220)`;
   - forza delle città `.85`, del nucleo `.45`.

4. **Nitidezza**: perché i puntini restino piccoli, la tela della terra non deve essere troppo piccola rispetto al globo a schermo.
   - Mentre il globo gira da solo, porta `limite` a 1280 se il fotogramma resta sotto i 12 ms; altrimenti lascialo a 1024.
   - Da fermo usa `Math.min(1600, Math.round(2 * R * scalaTela))`.
   - Durante il trascinamento resta 640.

   La lettura morbida con i 4 punti vicini e la scelta della mappa in base alla misura restano come sono.

## Regole

- Non fare commit.
- Non cancellare file (sostituire i tre `.webp` va bene).
- Non toccare `_da_eliminare/` né `data/`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente: rotazione, trascinamento, volo, cielo di notte, `?ora=`.

## Controllo finale

Apri `index.html?ora=23` (Europa di notte) e `index.html?ora=12` (Asia di notte). Confronta con `01_europa.png` e `02_asia_ingrandita.png`:
- le città devono essere puntini minuscoli, a gruppetti;
- non devono esserci palle di luce, aloni grandi, grana o sfarfallii mentre il globo gira.

Scrivimi in 2 righe cosa hai cambiato.
