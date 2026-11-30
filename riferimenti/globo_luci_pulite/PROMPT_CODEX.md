# Luci della notte pulite, senza grana

Cartella: `riferimenti/globo_luci_pulite/`

Dentro trovi:
- `00_oggi_ingrandito.png`: com'è adesso, ingrandito. Ogni città ha un alone fatto di puntini sparsi, che sembra sabbia.
- `01_asia_pulita.png` e `02_europa_pulita.png`: come devono essere. Ogni città è un punto piccolo e netto con un alone liscio, e attorno non c'è nessun puntino.
- `terra-luci.webp` (4096×2048), `terra-luci-2048.webp`, `terra-luci-1024.webp`: la mappa delle luci rifatta da zero, senza puntini sparsi.

---

Lavora in `sito/`. La grana veniva dalla mappa delle luci: l'alone di ogni città era fatto di migliaia di puntini casuali. La nuova mappa ha solo sfumature lisce.

1. Sostituisci `sito/img/mondo/terra-luci.webp`, `terra-luci-2048.webp` e `terra-luci-1024.webp` con i tre file di questa cartella. Hanno gli stessi nomi, le stesse misure e la stessa codifica di prima.
2. Nel codice (`js/globo.js`) resta tutto com'è: la scelta della mappa giusta per la misura della tela, la lettura morbida con i 4 punti vicini e l'ingrandimento liscio. Controlla solo che siano attivi davvero:
   - la lettura morbida deve valere sempre, anche durante la rotazione e il trascinamento;
   - `imageSmoothingQuality = "high"` deve essere impostato sul contesto giusto, cioè quello su cui disegni la tela della terra.
3. Se nel codice c'è ancora un rumore o un tremolio aggiunto alle luci (valori casuali, `Math.random`, effetti «scintillio»), toglilo.
4. La forza delle luci resta `.80` per le città e `.45` per il nucleo bianco.

## Regole

- Non fare commit.
- Non cancellare file (sostituire i tre `.webp` va bene).
- Non toccare `_da_eliminare/` né `data/`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente.

## Controllo finale

Apri `index.html?ora=12` (Asia di notte) e `index.html?ora=23` (Europa di notte), poi ingrandisci la pagina al 200% con il browser. Confronta con `01_asia_pulita.png` e `02_europa_pulita.png`: ogni città deve essere un punto morbido con un alone liscio, senza puntini intorno e senza sfarfallii mentre il globo gira.

Scrivimi in 2 righe cosa hai cambiato.
