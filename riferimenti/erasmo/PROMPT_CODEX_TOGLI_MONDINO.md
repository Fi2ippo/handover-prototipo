# Prompt per Codex: il mondino compare solo come Erasmo

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Lavora solo nella cartella `sito/`. Il mondino è **Erasmo**, l'assistente, e deve comparire solo come Erasmo. Toglilo da tutti i posti in cui è un'immagine ferma usata come decorazione.

## Dove deve restare (non toccare)

1. Il palloncino di Erasmo che galleggia a riposo, con la sua etichetta.
2. Il mondino dentro la barra di Erasmo e durante il volo.
3. Il piccolo mondino accanto alle risposte, dentro la conversazione di Erasmo.

## Dove va tolto

Oggi è in `js/percorso.js`, nella costante `mondino` con la classe `percorso-mondino`, e compare in quattro punti:

- **riga ~101:** accanto al titolo «Le cose da fare»;
- **riga ~107:** nella card «Il prossimo passo» di Preparati, in alto a destra;
- **riga ~170:** sopra la mappa delle zone della guida «Trovare casa»;
- **riga ~272:** nel blocco blu notte «Lascia il tuo racconto» di Torna, accanto alla frase «HANDOVER esiste grazie ai racconti di chi è già tornato.».

**Cosa fare:**

- Togli il mondino da tutti e quattro i punti, e anche la costante `mondino` se non serve più.
- In Torna la frase resta, da sola, allineata a sinistra.
- In `css/mondo.css` togli le regole che non servono più: `.percorso-mondino` (riga ~1114), `.percorso-prossimo .percorso-mondino` (riga ~1115) e `.percorso-zone > .percorso-mondino` (righe ~1154 e ~1301).
- Ricontrolla gli spazi: senza il mondino, i titoli e i testi delle card non devono avere un vuoto a destra. Per esempio il titolo «Firma il Learning Agreement» può usare tutta la larghezza della card.
- Dentro la conversazione di Erasmo, nella card blu «Crea il tuo account» che compare dopo le domande di prova, togli il mondino grande decorativo, se c'è.

**Poi cerca in tutto `sito/`**, cioè HTML, JS, CSS e SVG, altri punti con `mondino.svg`, un SVG del mondino scritto direttamente nel codice o la classe `mondino`. Toglili se non sono uno dei 3 posti in cui deve restare.

## Regole

- Non cancellare il file `img/mondo/mondino.svg`: lo usa Erasmo.
- Non fare commit.
- Non cancellare altri file.
- Non toccare `data/` e `_da_eliminare/`.
- Non rompere il resto: le pagine del percorso, Erasmo, la home.

## Alla fine

Apri `index.html`, `shaker.html`, `destinazione.html`, `preparati.html`, `casa.html`, `vivi.html` e `torna.html` a 1440 px e a 390 px, e controlla che il mondino compaia solo come Erasmo. Poi scrivimi dove l'hai tolto.
