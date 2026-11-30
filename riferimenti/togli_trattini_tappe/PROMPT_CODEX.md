# Barra delle tappe: togliere i trattini tra una tappa e l'altra

Cartella: `riferimenti/togli_trattini_tappe/`
`01_trattini.png` mostra la barra «Scegli · Preparati · Vivi · Torna» con le lineette grigie tra le tappe.

---

Lavora in `sito/`. Nella barra delle tappe in alto (`.percorso-tappe`, creata da `js/testata.js`) tra una tappa e l'altra c'è una lineetta. Va tolta sempre, su tutte le pagine e a tutte le larghezze.

1. In `css/mondo.css` elimina la regola `.percorso-tappe a + a::before { … }` (circa riga 966), quella che disegna la lineetta di 18 px.
2. Nella regola `.percorso-tappe a + a` togli `margin-left: 18px`. Al suo posto metti sul contenitore `.percorso-tappe` un `gap: 6px`, se è un flex, così le tappe restano ben distanziate senza la linea.
3. Nella regola per il telefono (circa riga 1316, `.percorso-tappe a + a::before, …`) togli il selettore della lineetta, ma lascia le altre regole di quella riga.
4. Controlla che non ci siano altre lineette, bordi o separatori tra le tappe in altri file CSS. Se ci sono, toglili.

## Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`, `versioni/` né `data/`.
- Tutto in italiano.
- Non rompere niente.

## Controllo finale

Apri `preparati.html`, `vivi.html` e `torna.html`, a 1440 px e a 390 px. Tra le tappe non deve esserci nessuna linea, e la pillola bianca della tappa attiva deve restare com'è.

Scrivimi in 2 righe cosa hai cambiato.
