# Prompt per Codex — implementare lo Shaker

Copia tutto il testo sotto e incollalo in Codex, dentro VS Code, con la cartella `Handover` aperta.

---

Lavora nella cartella `sito`: è il sito HANDOVER con il globo, la City Preview e la checklist già funzionanti.

Devi implementare la nuova funzione **Shaker** seguendo **esattamente** i riferimenti nella cartella `riferimenti/shaker`:

- `riferimenti/shaker/SPEC_SHAKER.md` — la specifica completa: comportamento, testi, stato salvato e regole del confronto. **Leggila tutta prima di iniziare.**
- `riferimenti/shaker/schermate/` — le 6 schermate di riferimento (01_home … 06_si_parte) più `panoramica.png`. Sono vincolanti per layout, testi e spaziature.
- `riferimenti/shaker/sorgenti/` — le stesse 6 schermate in HTML statico, con gli stili esatti (misure, colori, raggi, ombre). Usale per copiare i valori, ma riscrivi il codice nello stile del sito: CSS in `css/`, JavaScript in `js/`, niente stili inline sparsi.

Cosa fare, in quest'ordine:

1. Leggi `sito/index.html`, `css/home.css`, `css/pagine.css`, `js/contesto.js`, `js/testata.js`, `js/home.js`, `js/globo.js`, `js/anteprima.js` e `js/checklist.js`, per capire come funziona il sito.
2. **Home** (`index.html`, `home.js`, `home.css`): applica le modifiche della sezione 1 della spec. In breve: niente navbar senza città scelta, titolo «Dove vai in Erasmus?», selettore «Cerca una meta / Confronta più mete», ricerca da 580 px con la freccia, globo più piccolo e intero, salvataggio delle città viste in `Contesto.viste`.
3. **Nuova pagina `shaker.html`** con `js/shaker.js` e `css/shaker.css`: i quattro passi (Bando, Città, Priorità, Classifica) e il finale «Si parte», con lo stato in `Contesto.shaker`, come nella sezione 2 della spec. Riusa `globo.js` e `anteprima.js`, senza duplicarli.
4. **Regole del confronto** della sezione 3: crea `data/shaker-esempio.json` con i dati di esempio e applica soglie e ordinamento esattamente come scritti.
5. **Navbar** (`testata.js`): rendi attivo il link «Confronta le mete», che porta a `shaker.html`.
6. Controlla tutto il percorso nel browser, dalla Home a «Vai al mio Erasmus», e anche a ritroso: indietro, esci, «Torna alla classifica» e ricarica della pagina a metà percorso.

Regole:
- Tutti i testi in italiano, identici alle schermate.
- Non toccare i dati esistenti in `data/` e non cancellare file.
- Nessuna libreria esterna.
- Non fare commit: lascia a me la revisione.
- Alla fine scrivimi un riassunto breve. Elenca i file creati e quelli modificati, poi le eventuali differenze rispetto alle schermate e il motivo di ciascuna.
