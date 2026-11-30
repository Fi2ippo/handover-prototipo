# Luci della notte: da sgranate a morbide

Cartella: `riferimenti/globo_notte_fluido/`

Dentro trovi:
- `00_oggi_sgranato.png`: com'è adesso. Le luci della Cina e dell'India sono puntini sgranati, che sfarfallano quando il globo gira.
- `01_luci_morbide.png`: come devono essere, cioè luci piccole, morbide e pulite.
- `terra-luci.webp` (4096×2048), `terra-luci-2048.webp`, `terra-luci-1024.webp`: la nuova mappa delle luci, più pulita (niente pixel isolati, luci più piccole), in tre risoluzioni già rimpicciolite bene.

---

Lavora in `sito/`, nel codice delle luci notturne che hai appena fatto in `js/globo.js` (`disegnaTexture`).

## Perché sgrana (già verificato)

1. La terra viene calcolata su una tela piccola: `limite` vale 384–512 px mentre il globo gira e 768 da fermo. Poi viene ingrandita a tutto il globo, che a schermo è largo più di 2000 pixel reali. Ogni pixel calcolato diventa un quadratino.
2. Le luci vengono lette dalla mappa 4096 «a salti» (`luci[rigaLuci[k] + ((u * larghezzaLuci) | 0)]`). Su una tela da 512 px ogni pixel prende un solo punto della mappa e salta tutti quelli intorno. Così le luci sembrano a caso e sfarfallano mentre il globo gira.

## Cosa fare

1. **Nuove mappe**: copia i tre file `terra-luci*.webp` in `sito/img/mondo/` (`terra-luci.webp` sostituisce quello di prima).

2. **Usa la mappa della misura giusta**: carica le tre mappe e, a ogni disegno, usa quella più adatta alla tela.
   - La larghezza giusta della mappa è più o meno `D × 2`.
   - Quindi: con `D` fino a 600 usa la 1024, fino a 1100 la 2048, oltre la 4096.
   - Ricalcola `rigaLuci` quando cambia la mappa usata.
   - Così ogni pixel della tela legge una media già pulita, e non un punto a caso.

3. **Lettura morbida delle luci**: invece di prendere un solo pixel della mappa, fai la media pesata dei 4 pixel vicini (interpolazione bilineare). Serve la parte decimale di `u × larghezza` e della riga. Salva in cache anche la parte decimale della riga, come fai già con `rigaLuci`.

4. **Tela più grande**:
   - mentre il globo gira da solo, `limite` diventa 1024;
   - quando lo trascini, 640;
   - da fermo, `Math.min(1400, Math.round(2 * R * scalaTela))`.

   Il globo ora gira lentamente, quindi c'è il tempo per farlo. Controlla che resti fluido: se un fotogramma supera i 12 ms, scendi di un gradino.

5. **Ingrandimento liscio**: prima di `ctx.drawImage(tela, …)` metti `ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";`.

6. **Luci un po' più piccole**: abbassa la forza delle città da `.95` a `.80` e quella del nucleo bianco da `.60` a `.45`. Il colore resta quello.

## Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` né `data/`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente: rotazione lenta sull'Europa, trascinamento, volo verso la città, cielo di notte, «Il mondo adesso», il parametro `?ora=`.

## Controllo finale

Apri `index.html?ora=12` (con l'Asia di notte, come nello screenshot) e `index.html?ora=23` (con l'Europa di notte). Le luci devono:
- essere piccole e morbide, come in `01_luci_morbide.png`;
- non avere puntini sgranati, quadratini o sfarfallii mentre il globo gira.

Prova anche a trascinare il globo velocemente: deve restare fluido.

Scrivimi in 3 righe cosa hai cambiato e quanti millisecondi impiega un fotogramma da fermo e mentre gira.
