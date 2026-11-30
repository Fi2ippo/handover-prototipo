# Prompt per Codex: il nuovo titolo della home, «Dove vai in Erasmus?» curvo sul globo

Copia tutto quello che c'è sotto la riga e incollalo in Codex, con la cartella `Handover` aperta.

---

Lavora solo su `sito/index.html`, `sito/css/` e, se serve, `sito/js/home.js`. Devi cambiare **solo il titolo della home**: tutto il resto resta com'è.

**Il riferimento:**

- l'immagine `riferimenti/percorso_prima_volta/schermate/09-home-titolo-dove-vai.png`;
- l'HTML con le misure esatte in `riferimenti/percorso_prima_volta/sorgenti/09-home-titolo-dove-vai.html`.

## Cosa cambia

1. **Togli la scritta gigante «Erasmus»** dietro il globo.
2. **La riga piccola sopra** diventa «La tua guida all'Erasmus, dalla scelta al ritorno». Resta nello stesso stile, posizione e colore di oggi: 17 px, peso 600, bianco, centrata.
3. **Il nuovo titolo:** «DOVE VAI IN ERASMUS?», che segue la curva del globo, appena sopra il suo bordo, come un timbro.
   - **Carattere:** Archivo, già nel sito in `font/`, peso 900, `font-stretch: 125%`, tutto maiuscolo, circa 66 px a 1440 px di larghezza.
   - **Colori:** «DOVE VAI» in bianco, «IN ERASMUS?» in arancione `#FF7A1A`. Ombra leggera `0 4px 20px rgba(10,40,110,.25)`.
   - **La curva:** un arco con lo **stesso centro del globo**, e raggio uguale al raggio del globo più circa 30 px (nel riferimento il globo ha raggio 490 px e la base delle lettere sta a circa 520 px dal centro).
     - La scritta è centrata in alto sull'arco e occupa circa un terzo della circonferenza: parte da sinistra, in basso, e scende a destra, come nell'immagine.
     - Le lettere sono vicine ma non si toccano.
   - **Come farla:** un `<svg>` con `<path>` ad arco e `<textPath startOffset="50%" text-anchor="middle">`, con due `<tspan>` per i due colori. L'SVG sta sopra il globo, ma non blocca i clic: `pointer-events: none`.
   - **L'arco segue il globo:** calcola centro e raggio dalle dimensioni reali del canvas del globo, anche quando la finestra si ridimensiona. Il globo che ruota non sposta la scritta: la scritta resta ferma.
   - **Da telefono (390 px):** stessa idea, con il carattere più piccolo, circa 30 px. Se non sta nell'arco, accorcia il testo a «DOVE VAI?», con il «?» arancione.
4. **Una piccola entrata** al primo caricamento: le lettere compaiono da sinistra a destra in circa 600 ms, con `opacity` e un piccolo spostamento verso l'alto. Niente animazione con `prefers-reduced-motion`.
5. **Accessibilità:**
   - metti un `<h1>` visibile solo ai lettori di schermo con «Dove vai in Erasmus?»;
   - l'SVG ha `aria-hidden="true"`;
   - aggiorna anche il `<title>` della pagina con «HANDOVER · Dove vai in Erasmus?».

## Regole

- Tutto in italiano.
- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` e `data/`.
- Niente librerie esterne e niente font scaricati.
- Non rompere il resto della home: globo con texture e notte, rotazione, segnaposto delle città, scelta di università e facoltà, barra di ricerca, zoom verso la città, note ai lati.

## Alla fine

Prova a 1440 px, a 1024 px e a 390 px, su Chrome e su Safari. Poi scrivimi cosa hai cambiato.
