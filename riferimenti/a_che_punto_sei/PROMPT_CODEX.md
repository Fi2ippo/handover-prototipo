# Prompt per Codex: «A che punto sei?», cioè il quando

Copia tutto quello che c'è sotto la riga e incollalo in Codex, con la cartella `Handover` aperta.

---

Lavora solo nella cartella `sito/`. Oggi il sito dà per scontato **quando** lo studente parte. Aggiungi nella home la domanda «A che punto sei del tuo Erasmus?»: la risposta decide in quale tappa entra (Scegli, Preparati, Vivi o Torna) e quali date usiamo in tutto il sito.

## Il riferimento

- In `riferimenti/a_che_punto_sei/schermate/` ci sono le immagini 01, 02 e 03. Sono vincolanti per layout, testi, colori e spaziature.
- In `riferimenti/a_che_punto_sei/sorgenti/` ci sono le stesse schermate in HTML, con i valori esatti.
  - Prendi i valori da lì, ma non copiare l'HTML così com'è: riscrivilo nello stile del sito, con le classi di `css/mondo.css`, il CSS in `css/` e il JavaScript in `js/`.
- Leggi prima `index.html`, `js/home.js`, `js/contesto.js`, `js/percorso.js` (se c'è) e `js/testata.js`.

## 1 · La barra della home

- La barra in basso diventa più larga, 960 px, e ha **3 campi**: «Università di partenza», «A che punto sei?» e «Dove vuoi andare?» (che diventa «Dove sei?» per chi è già in Erasmus). In fondo resta il pulsante «Cerca».
- Il campo da compilare adesso ha il bordo arancione e il testo arancione, come «Scegli qui sopra» nella schermata 01. I campi già compilati mostrano il valore con ✓.
- Ogni campo si può toccare per tornare a quel passo.

## 2 · Il pannello «A che punto sei?» (schermata 01)

Si apre sopra il globo appena lo studente ha scelto università e facoltà. Ci sono **4 card in fila**, tutte uguali:

| Tappa | Titolo | Testo sotto |
|---|---|---|
| 1 | Sto scegliendo | Confronto le mete della mia università |
| 2 | Ho la meta, devo partire | Documenti, casa, volo |
| 3 | Sono già in Erasmus | I primi giorni, il gruppo, le uscite |
| 4 | Sono tornato | Gli esami e il mio racconto |

- Ogni card ha l'icona nel cerchio arancione chiaro e la scritta «TAPPA N».
- Sotto le card va la riga «Puoi cambiarlo quando vuoi da «Il mio Erasmus».».
- Le card sono 4 e restano 4. Su telefono vanno in una griglia 2×2.

## 3 · I quattro percorsi

In alto in ogni pannello c'è la pillola con la scelta fatta (per esempio «Sto scegliendo») e il link «← cambia», che riporta al pannello 01.

### Sto scegliendo (schermata 02)

- Il titolo è «Quando vorresti partire?», con il sottotitolo «serve per il meteo, le feste e le scadenze giuste».
- Ci sono 4 scelte:
  - 1° semestre;
  - 2° semestre;
  - anno intero;
  - non lo so ancora.
- L'anno accademico si calcola da oggi: è sempre il prossimo, per esempio 2027/28.
- Sotto c'è il riquadro «Sei già in Erasmus adesso?» con il link «Sono già lì →». Il link porta al percorso «Sono già in Erasmus».
- In fondo la nota «Le date esatte cambiano da università a università: le prendiamo noi dalla meta.» e il pulsante «Avanti →».
- «Avanti» porta al passo che c'è già oggi: «Dove vuoi andare?», con la meta singola o il confronto.

### Ho la meta, devo partire

È lo stesso schema della schermata 03, ma con questi contenuti:

- a sinistra «Dove vai?», con il campo di ricerca della città che c'è già nella home;
- a destra «Quando parti?», con 3 scelte: 1° semestre, 2° semestre, anno intero;
- in fondo la riga «Parti tra N giorni» e il pulsante arancione «Inizia a prepararti →».
- Il pulsante salva la meta e porta a `preparati.html`.

### Sono già in Erasmus (schermata 03)

- A sinistra «Dove sei?», con il campo della città.
- A destra «Da quando?», con un piccolo calendario del mese, e oggi già selezionato.
- Sotto, 3 riquadri su cosa trova:
  - il gruppo WhatsApp della città, con il numero di studenti;
  - le uscite di questa settimana;
  - le cose dei primi giorni.
- In fondo «Sei lì da N giorni · fino a <mese fine>» e due pulsanti:
  - **«Entra nel gruppo»**, verde WhatsApp `#25D366`: porta alla sezione del gruppo nella pagina della città;
  - **«Vai alla mia Málaga →»**, arancione: porta a `vivi.html`. Il nome della città cambia con la città scelta.

### Sono tornato

È lo stesso schema della 03, ma con questi contenuti:

- «Dove sei stato?», con il campo della città;
- «Quando?», con il semestre dell'anno passato: 1° semestre, 2° semestre o anno intero, per esempio 2025/26;
- il pulsante arancione «Racconta il tuo Erasmus →», che porta a `torna.html` e mette il focus sul modulo del racconto.

## 4 · Dove si salva e a cosa serve

**Cosa salvare.** Salva in `Contesto` questi campi:

- `fase`: `"scegli"`, `"prepara"`, `"vivi"` o `"torna"`;
- `semestre`: `"1"`, `"2"`, `"anno"` o `null`;
- `annoAccademico`;
- `arrivo`: la data, solo per chi è già in Erasmus;
- `meta`: se c'è.

**Le date del semestre.** Le prendi dai dati della meta, se ci sono. Altrimenti usi queste, segnate come «esempio»:

- 1° semestre: 1 settembre – 31 gennaio;
- 2° semestre: 1 febbraio – 30 giugno;
- anno intero: 1 settembre – 30 giugno.

**La tappa.** La scelta fatta qui vale **prima** del calcolo automatico della tappa con le date. Il parametro `?tappa=` per la demo resta e vale sopra tutto.

**Dove usare il semestre:**

- nella pagina città, il meteo mostra solo i mesi del semestre. Con «non lo so ancora» mostra tutto l'anno, con un piccolo filtro per semestre;
- il calendario delle feste di «Come un local», se c'è già, mostra i mesi del semestre;
- in Preparati, il conto alla rovescia;
- in Vivi, «Sei lì da N giorni».

**Il menu «Il mio Erasmus».** Nel pannello del menu aggiungi la riga «A che punto sei: <scelta> · Cambia». «Cambia» riapre il pannello 01 nella home.

## Regole

- Tutto in italiano.
- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`, `data/schede/` e gli altri file già presenti in `data/`.
- Niente librerie esterne e niente font scaricati.
- Non rompere quello che funziona già: titolo curvo «DOVE VAI?», globo e zoom verso la città, scelta di università e facoltà, confronto, percorso, Erasmo.
- Accessibilità:
  - le card e le scelte sono veri pulsanti, oppure radio dentro un `fieldset` con un `legend`;
  - si possono usare con la tastiera;
  - con Esc si torna al passo prima.

## Alla fine

1. Prova i 4 percorsi su Chrome e Safari, a 1440 px e a 390 px:
   - «Sto scegliendo» → 2° semestre → confronto;
   - «Ho la meta» → Málaga → Preparati, con il conto alla rovescia giusto;
   - «Sono già in Erasmus» → Málaga dal 3 febbraio → Vivi, con «Sei lì da N giorni»;
   - «Sono tornato» → Torna, con il focus sul racconto.
2. Metti la home a 1440×900 accanto alle schermate 01, 02 e 03 e correggi ogni differenza.
3. Poi scrivimi quali file hai creato e quali hai cambiato.
