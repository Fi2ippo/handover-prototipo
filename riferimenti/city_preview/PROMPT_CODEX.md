# Prompt per Codex — nuova City Preview

Copia il testo sotto e incollalo in Codex, dentro VS Code, con la cartella `Handover` aperta.

---

Lavora nella cartella `sito`.

Devi ridisegnare la **City Preview**, cioè la scheda della città che si apre accanto al globo e dalla classifica dello Shaker, seguendo **esattamente** i riferimenti in `riferimenti/city_preview`:

- `riferimenti/city_preview/SPEC_CITY_PREVIEW.md` — la specifica: struttura, da dove prendere ogni dato, regole sui dati mancanti, frasi delle stagioni. **Leggila tutta prima di iniziare.**
- `riferimenti/city_preview/schermate/card_chiusa.png` e `card_aperta.png` — il riferimento visivo vincolante (480 px di larghezza, immagini a 2×).
- `riferimenti/city_preview/sorgenti/` — le stesse schede in HTML statico, con gli stili esatti. `stagioni_interattiva.dc.html` mostra la logica del selettore delle stagioni. Copia misure, colori e icone, ma riscrivi il codice nello stile del sito: CSS in `css/`, JavaScript in `js/`.

Cosa fare, in quest'ordine:

1. Leggi `index.html` (il blocco `<aside class="anteprima">`), `js/anteprima.js`, `js/contesto.js`, `css/home.css` e una scheda dati, per esempio `data/schede/gb-london.json`, per capire come funziona oggi la City Preview.
2. Riscrivi il markup della scheda e `js/anteprima.js` con la nuova struttura, dalla testa ai pulsanti, come nella sezione «Struttura» della spec.
3. **Dati mancanti:** ogni blocco senza dato si nasconde. Non deve più comparire «Dato non ancora disponibile» da nessuna parte nella scheda.
4. **Fonti:** togli le scritte «stima · Fonte» e «ufficiale · Fonte» dalle singole righe e raccogli tutte le fonti in un solo link in fondo, «Fonti e affidabilità dei dati», che apre un piccolo elenco.
5. **Stagioni:** costruisci il riquadro nero con il selettore. La stagione iniziale dipende dal semestre in `Contesto.periodo`. Temperatura e frase cambiano con una dissolvenza breve, e le frasi seguono le soglie della spec.
6. **Pulsanti:** «Scegli {Città}» e «Scopri di più». Togli «Gratis e senza account.».
7. Controlla che la scheda funzioni sia dalla Home (globo e ricerca) sia dalla classifica dello Shaker («Vedi la città»), e con città che hanno pochi dati (per esempio Bologna) e molti dati (Lisbona, Berlino).

Regole:
- Tutti i testi in italiano, identici ai riferimenti.
- Non modificare i file in `data/` e non cancellare file.
- Nessuna libreria esterna.
- Non fare commit.
- Alla fine scrivimi un riassunto breve: i file modificati, poi le eventuali differenze rispetto alle schermate e il motivo di ciascuna.
