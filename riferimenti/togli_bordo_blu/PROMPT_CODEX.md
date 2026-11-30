# Togliere il bordo blu di «focus» da tutto il sito

Cartella: `riferimenti/togli_bordo_blu/`
`01_bordo_blu.png` mostra il problema: il titolo «Hai già una meta?» ha un rettangolo blu attorno.

---

Lavora in `sito/`. In alcune interfacce compare un bordo blu (a volte nero o bianco) attorno a titoli, pannelli e pulsanti. È il contorno di «focus» del browser, e va tolto ovunque, su ogni pagina e in ogni stato.

## Da dove arriva (già verificato)

- `css/home.css` riga 37: la regola globale `:focus-visible { outline: 3px solid var(--fuoco); outline-offset: 3px; border-radius: 8px; }`. Il colore `--fuoco` è definito in `css/home.css`, `css/pagine.css` e `css/mondo.css` (`#1b4d94`, il blu dello screenshot).
- `js/home.js` (`mostraPannello`, `apriFase`, `apriMeta`) sposta il focus sui titoli `#titolo-fase`, `#titolo-meta` e `#paese-nome`, che hanno `tabindex="-1"` in `index.html`. Se prima hai usato la tastiera (per esempio scrivendo la città), il titolo si accende con il bordo.
- Anche i vari `:focus-visible { outline: ... }` sparsi in `css/` (`erasmo.css`, `mondo.css`, `shaker.css`, `pagine.css`, `fase-erasmus.css` riga 92) disegnano contorni simili.

## Cosa fare

1. Elimina la regola globale `:focus-visible` della riga 37 di `css/home.css`.
2. Aggiungi in fondo a `css/home.css` (e a ogni altro CSS caricato da pagine che non usano `home.css`) questa regola. Deve funzionare su tutte le pagine: `index.html`, `destinazione.html`, `vivi.html`, `torna.html` e le altre.
   ```css
   *:focus, *:focus-visible { outline: none !important; }
   ```
3. Togli tutte le regole `outline` legate a `:focus` / `:focus-visible` / `:focus-within` nei file di `css/` (non in `_da_eliminare/`), più le `box-shadow` usate solo come anello di focus: `.ricerca input:focus` in `home.css` e `.mondo-ricerca:focus-within` in `mondo.css`.
4. Lascia stare le regole che NON sono focus. In particolare:
   - lascia il contorno arancione della card del semestre scelto (`.fase-semestre:has(input:checked)` in `fase-erasmus.css`), che indica la scelta e non il focus;
   - lascia i cambi di colore o di opacità al passaggio del mouse.
5. Nei punti in cui il codice dà il focus a un titolo o a un contenitore solo per spostare l'attenzione (i titoli `h2` con `tabindex="-1"` in `index.html` e `<main tabindex="-1">`), lascia pure il focus, ma senza nessun segno visivo.
6. Non cambiare la logica: tastiera, Invio, Esc, la chiusura dei menu ed Erasmo devono funzionare come prima.

## Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` né `data/`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente di quello che funziona già.

## Controllo finale

Apri `index.html`. Usa la tastiera (Tab, scrivi nel campo città, Invio) e il mouse. Passa da «A che punto sei?» a «Hai già una meta?» e alla scheda del paese, poi apri Erasmo, il menu «Il mio Erasmus», la pagina città e il percorso. Da nessuna parte deve comparire un bordo blu, nero o bianco attorno agli elementi.

Cerca nella cartella `css/` le parole `focus` e `outline` e dimmi in 3 righe cosa hai tolto e cosa hai lasciato, e perché.
