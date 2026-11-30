# Prompt per Codex — scheda in larghezza + annulla la città dalla navbar

Copia il testo sotto e incollalo in Codex, con la cartella `Handover` aperta.

---

Lavora nella cartella `sito/`. Devi fare due cose nella Home e nella navbar.

Riferimenti in `riferimenti/city_preview_larghezza/`:
- `schermate/scheda_chiusa.png` — la città scelta, con la scheda chiusa (1440 × 900);
- `schermate/scheda_aperta_larghezza.png` — la scheda aperta in larghezza;
- `sorgenti/` — le stesse schermate in HTML statico, con le misure esatte. Copia i valori, ma scrivi il codice nello stile del sito.
Tieni conto anche di `riferimenti/city_preview/SPEC_CITY_PREVIEW.md`, per i contenuti della scheda e le regole sui dati mancanti.

══════════ PARTE 1 · LA SCHEDA SI APRE IN LARGHEZZA ══════════

1. CITTÀ SCELTA, SCHEDA CHIUSA (`scheda_chiusa.png`)
   - Quando una città è scelta, la parte alta si compatta: il titolo «Dove vai in Erasmus?» scende a 44 px, i pulsanti «Cerca una meta / Confronta più mete» si nascondono e la ricerca resta (580 × 54 px). Senza città scelta, la Home torna com'è oggi.
   - Globo a sinistra (circa 560 px) e scheda a destra, larga 420 px, sempre intera e mai tagliata: in alto si vedono il paese («SPAGNA») e la ×. Sta tra la ricerca e il fondo, con almeno 32 px di margine sopra e sotto.
   - La riga «Di più su {Città}» ha la freccia **←**, che indica che la scheda si aprirà verso sinistra.

2. SCHEDA APERTA (`scheda_aperta_larghezza.png`)
   - Al clic su «Di più su {Città}», la scheda si **allarga verso sinistra** fino a circa 920 px (non si allunga in altezza) e diventa due colonne separate da una linea sottile:
     - **destra (364 px):** tutto quello che c'era, nella stessa posizione (paese, ×, nome, stanza, lingua, ora, pulsanti). La riga diventa «← Meno su {Città}» e richiude la scheda;
     - **sinistra (400 px):** il riquadro nero delle stagioni, «Non sarai solo», «Ti muovi così», «Dove vivono gli studenti» e il link «Fonti e affidabilità dei dati».
   - Nello stesso momento il globo si rimpicciolisce (circa 400 px) e scivola nell'angolo in basso a sinistra, senza sparire.
   - Altezza fissa della scheda (circa 600 px a 1440 × 900): se il contenuto non ci sta, scorre solo la colonna sinistra.
   - Animazione: la larghezza della scheda e la posizione e dimensione del globo cambiano insieme, in circa 400 ms con la curva del sito (`--curva`). La colonna sinistra compare con una dissolvenza subito dopo. Con `prefers-reduced-motion` il cambio è immediato.
   - Sotto i 1100 px di larghezza, «Di più» torna ad aprirsi in verticale, come oggi.
   - Accessibilità: il pulsante ha `aria-expanded` e `aria-controls`; all'apertura il focus resta sul pulsante.

══════════ PARTE 2 · ANNULLARE LA CITTÀ DALLA NAVBAR ══════════

Nella navbar, la pill nera con la città (per esempio «Málaga · Primavera 2027») deve permettere di annullare la scelta.

1. Al passaggio del mouse, o con il focus da tastiera, il pallino bianco a sinistra diventa una piccola × e compare un'etichetta sotto la pill: «Annulla la scelta». Il cursore diventa una manina.
2. Al clic:
   - la città scelta si cancella da `Contesto` (città e dati legati alla scelta). Non si cancellano il semestre, le città viste e lo stato dello Shaker;
   - la pill si trasforma con un'animazione morbida (circa 250 ms) in una pill **bianca** con bordo sottile e testo scuro: «Scegli una meta». Cliccandola si torna alla Home;
   - la Home torna allo stato iniziale: nessuna città selezionata, scheda chiusa, globo centrato e indirizzo senza `?citta=`;
   - in basso al centro compare per 5 secondi un piccolo avviso nero, «Scelta annullata · Ripristina». «Ripristina» rimette la città com'era.
3. Accessibilità: la pill è un `<button>` con `aria-label="Annulla la scelta di {Città}"`; l'avviso usa `aria-live="polite"`.

══════════ CONTROLLO ══════════

Controlla nel browser a 1440 × 900 e 1280 × 800:
- scelta di una città, apertura e chiusura di «Di più»;
- annullamento dalla navbar e «Ripristina»;
- Shaker e «Il mio Erasmus» dopo l'annullamento;
- una finestra stretta (1024 px) con l'apertura in verticale.

Regole: non modificare i file in `data/`, non toccare `_da_eliminare/`, nessuna libreria esterna, non fare commit. Alla fine scrivimi un riassunto breve dei file modificati e dei valori usati.
