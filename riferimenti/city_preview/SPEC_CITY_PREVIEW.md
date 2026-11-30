# HANDOVER · nuova City Preview — specifica

La City Preview è la scheda della città che si apre accanto al globo, dalla Home, e di lato alla classifica dello Shaker. Il nuovo design le dà una logica unica, dall'alto in basso: **parla allo studente**, con numeri grandi, frasi brevi in seconda persona e icone al posto del testo meccanico.

Riferimenti: `schermate/card_chiusa.png` e `schermate/card_aperta.png` (larghezza 480 px, immagini a 2×) e `sorgenti/` (HTML statico con gli stili esatti). `sorgenti/stagioni_interattiva.dc.html` contiene la logica del selettore delle stagioni: il blocco `<script>` in fondo al file.

## Struttura (dall'alto)

1. **Testa**: il paese in maiuscoletto grigio e la × tonda; sotto, il nome della città grande (64 px, peso 800).
2. **Frase di carattere**: una riga sulla città (campo descrizione se c'è). **Se manca, il blocco non si mostra.** Mai la scritta «Dato non ancora disponibile».
3. **Due riquadri grigi dei soldi**:
   - «LA TUA STANZA» → `costi.affitto_stanza_condivisa.value` + « €», con sotto «al mese, in appartamento condiviso»;
   - «IL RESTO DEL MESE» → `costi.costo_vita_senza_affitto.value` + « €», con sotto «spesa, trasporti e uscite».
   Se manca un valore, quel riquadro non si mostra. Se mancano entrambi, la griglia sparisce.
4. **Due righe con icona**, sullo stile delle righe dei quartieri:
   - fumetto + «Si parla {lingua}» (da `lingue.etichetta`, in minuscolo dopo «Si parla»), con a destra in grigio «anche nei corsi» se la lingua dei corsi coincide, altrimenti «corsi in {lingua}» se il dato c'è;
   - orologio + «{N} ore indietro / avanti» oppure «Stessa ora tua» (riusa il calcolo dell'ora già presente), con a destra in grigio «ora sono le HH:MM».
5. **«Di più su {Città}» ↓**: è un vero `<button aria-expanded>`. Aperto mostra la freccia ↑ e il contenuto qui sotto, con un'apertura morbida.
6. **Contenuto aperto**:
   - **Riquadro nero delle stagioni** (sfondo `--testo`, testo bianco, angoli 24 px): un selettore a pillola Inverno · Primavera · Estate · Autunno con opzioni uguali (quella scelta è bianca). Sotto, la temperatura grande (64 px, da `climaStagioni.temperatura_media_c`, arrotondata) con «media» accanto, e una frase su come si vive. All'apertura è selezionata la stagione d'inizio del semestre dello studente (`Contesto.periodo`), altrimenti Inverno.
     - **Frase per temperatura media**, generata con regole e non scritta a mano: < 8° «Cappotto, sciarpa e ombrello sempre in borsa.» · 8–13° «Giornate fresche: si vive a strati.» · 14–20° «Clima mite, ma tieni una felpa per la sera.» · > 20° «Fa caldo: vestiti leggeri e acqua sempre con te.»
   - **Due riquadri grigi affiancati**:
     - «NON SARAI SOLO»: il numero di università con Carta Erasmus (da `pratiche.vita_erasmus` o dal numero di `universita`), con sotto «università Erasmus»;
     - «TI MUOVI COSÌ»: le icone dei mezzi presenti in `pratiche.trasporti.riga` (metro, tram, bus, in SVG a tratto) e sotto i nomi in minuscolo, per esempio «metro, tram e bus».
   - **«DOVE VIVONO GLI STUDENTI»**: righe con l'icona segnaposto, il nome del quartiere in grassetto e il carattere in grigio (da `pratiche.quartieri_studenti.valori`). **Se il dato manca, il blocco non si mostra.**
   - In fondo, un solo link con l'icona «i»: **«Fonti e affidabilità dei dati»**. Apre un piccolo elenco con le fonti e lo stato di verifica di ogni dato della scheda. Sostituisce tutte le scritte «stima · Fonte» e «ufficiale · Fonte» sparse nella scheda.
7. **Pulsanti** (in basso, affiancati e larghi uguali): «Scegli {Città}» (nero) e «Scopri di più» (bordato). **Niente** «Gratis e senza account.»

## Regole

- Tutto in italiano. Usa le variabili e i font del sito (`css/home.css`): bianco, nero e grigi, Archivo, riquadri `--tenue` con raggio 20 px, bordi `--riga`.
- Icone SVG inline a tratto (2 px), con stile coerente. I tracciati sono in `sorgenti/`.
- Un dato mancante **nasconde** il suo blocco: nessun testo di riempimento.
- Il pannello resta largo come oggi e scorre al suo interno se è più alto dello schermo.
- Animazioni morbide: apertura di «Di più» e cambio stagione con una dissolvenza breve. Rispetta `prefers-reduced-motion`.
- Accessibilità: il selettore delle stagioni ha `role="tablist"` con `aria-selected`, e la temperatura si aggiorna in una zona `aria-live="polite"`.
