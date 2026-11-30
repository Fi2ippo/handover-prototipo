# HANDOVER · Shaker — specifica per l'implementazione

Lo **Shaker** confronta da 3 a 7 città del bando dello studente secondo le sue priorità, e lo porta a sceglierne una.
Non certifica il bando: aiuta a scegliere tra le mete che lo studente ha già individuato.

Riferimenti visivi: `schermate/` (immagini 1440 × 900) e `sorgenti/` (HTML statico con gli stili esatti).
Le schermate sono il riferimento **vincolante** per layout, testi e spaziature.

---

## 0. Regole generali

- Tutto in italiano.
- Stile HANDOVER già presente in `sito/css/home.css`: bianco, nero e grigi, font Archivo, titoli grandi (peso 800, `font-stretch: 112%`), card bianche con angoli arrotondati, bordi sottili (`#E4E4E8`), ombra leggera. Usa le variabili CSS esistenti, non inventarne di nuove se non servono.
- Una sola azione principale per schermata. Il pulsante per andare avanti è sempre **fuori dal riquadro e centrato**.
- I selettori a opzioni sono sempre **pillole grigie con opzioni di uguale larghezza**: l'opzione scelta è bianca, con una leggera ombra.
- Animazioni morbide (durata e curva come `--durata` e `--curva`), rispettando `prefers-reduced-motion`.
- Accessibilità: usa `<button>`, `<a>`, `<input>` e `<label>` veri, il focus visibile e `aria-current="step"` sulla barra dei passi.
- Desktop di riferimento 1440 × 900: ogni schermata deve stare nello schermo senza scroll.

## 1. Home (`index.html`) — schermata 01

- **Niente navbar** finché lo studente non ha scelto una città (`Contesto.leggi().citta` vuoto). In alto c'è solo la scritta HANDOVER centrata. Quando una città è scelta, la navbar a pillola già esistente in `js/testata.js` torna visibile.
- Togli il sopratitolo «Erasmus · guide e consigli…» e il sottotitolo.
- Titolo: **«Dove vai in Erasmus?»**.
- Sopra la barra di ricerca c'è un selettore a due opzioni di uguale larghezza (210 px): **«Cerca una meta»** (attiva) e **«Confronta più mete»**, che porta a `shaker.html`.
- La barra di ricerca è larga **580 px**, con il placeholder «Scrivi una città o un paese, oppure sceglila sul globo» e a destra un pulsante tondo nero con la freccia (invio).
- Il globo è **più piccolo e sempre intero**, senza bordi tagliati.
- Ogni città aperta sul globo o dalla ricerca va salvata in `Contesto` in un nuovo campo `viste` (gli ultimi 5 id, senza doppioni). Serve allo step Città.

## 2. Pagina `shaker.html`

È una sola pagina con quattro passi e un finale. Lo stato si salva in `Contesto` con il nuovo campo `shaker`:

```js
shaker: {
  passo: 1,                       // 1..4, 5 = scelta fatta
  controlli: [],                  // indici dei controlli del bando spuntati
  citta: [],                      // id delle città (3–7)
  priorita: { budget: 600, clima: "Mite", sociale: "Conta molto",
              lingue: [{ lingua: "Inglese", livello: "Avanzato" }] }
}
```

In alto, su tutti i passi:
- la scritta HANDOVER centrata (senza navbar);
- la **barra dei passi**: una pillola grigia centrata con i 4 passi «Bando · Città · Priorità · Classifica», tutti larghi uguali (128 px). Il passo attuale è bianco con il numero in un cerchio nero, i passi fatti hanno la spunta nera, quelli da fare il numero in un cerchio vuoto. Ai lati ci sono due pulsanti tondi: «←» (indietro) ed «×» (esci, torna alla Home).

### Passo 1 · Bando — schermata 02
- Titolo «Prima, controlla il bando», con sotto la riga «Lo Shaker confronta solo le mete che puoi davvero scegliere.»
- Un riquadro con 5 righe da spuntare. A sinistra l'azione, a destra un suggerimento in grigio:
  1. Verifica l'accordo per il tuo corso — Area di studio e posti disponibili
  2. Controlla i requisiti — Lingua, crediti, anno di corso
  3. Confronta gli esami — Ti serviranno per il Learning Agreement
  4. Segna le scadenze — Domanda, graduatorie, risposta
  5. Salva le fonti ufficiali — Bando, pagina della meta, ufficio Erasmus
- Nessun contatore. «Continua» è **sempre attivo**: le spunte sono un promemoria, non un blocco.
- Nota in fondo: «HANDOVER non sostituisce il bando: la verifica finale spetta a te e alla tua università.»

### Passo 2 · Città — schermata 03
- Titolo «Quali mete hai nel bando?», con sotto la riga «Aggiungi da 3 a 7 città per cui hai i requisiti.»
- Lista delle città aggiunte (larga 580 px). Ogni riga mostra il nome, il paese e a destra, in grigio, l'icona persona più «8.000 Erasmus», con `title="Studenti Erasmus che arrivano in città ogni anno"`. Poi la × per rimuovere la città.
- Barra di ricerca «Aggiungi un'altra città del bando» con suggerimenti da `data/citta.json` (stesso comportamento della ricerca in Home).
- Riga «Già viste sul globo:» con le pillole delle città in `Contesto.viste` che non sono già nella lista, ciascuna con il «+».
- In basso ci sono 7 pallini, uno per città possibile, con accanto «N città · puoi aggiungerne altre M», e sotto «Continua», attivo solo con almeno 3 città. Massimo 7 città.

### Passo 3 · Priorità — schermata 04
- Titolo «Cosa conta per te?», con sotto la riga «Quattro scelte veloci. Puoi cambiarle dalla classifica.»
- Un riquadro con quattro blocchi:
  - **Budget per la stanza**: un cursore da 300 a 1.000 €, a passi di 25 €, partenza 600 €. Il valore grande «fino a 600 € / mese» sta a destra del titolo.
  - **Clima**: Caldo · Mite · Fresco · Indifferente.
  - **Vita sociale**: Conta molto · Abbastanza · Poco.
  - **Lingue che conosci**: una riga per lingua con Base · Intermedio · Avanzato · Fluente, più la × per toglierla. Sotto c'è «+ Aggiungi una lingua». L'italiano, la lingua madre, non si chiede.
- «Mostra la classifica» fuori dal riquadro e centrato.

### Passo 4 · Classifica — schermata 05
- In alto a sinistra la frase piccola «Tra le mete del tuo bando, quella che ti somiglia di più è», poi il **nome della prima città gigante** (150 px, con il punto finale: «Lisbona.»), e sotto una riga di sintesi, per esempio «Rispetta tutte e quattro le tue priorità.» oppure «Rispetta 3 delle tue 4 priorità.».
- Una **griglia di 4 riquadri uguali**: Budget · Clima · Vita sociale · Lingue. Ogni riquadro ha l'etichetta piccola in maiuscolo, il dato grande, una nota sotto e, nell'angolo, una spunta nera (rispettata) oppure un trattino in un cerchio tratteggiato (non rispettata).
- Due pulsanti: «Scegli {città}» (nero) e «Vedi la città», che apre la City Preview esistente (`anteprima.js`) in un pannello laterale sopra la pagina. Chiudendolo si torna alla classifica.
- A destra c'è il globo intero con la città evidenziata (riusa `globo.js`).
- In basso, sotto «LE ALTRE METE DEL TUO BANDO», le altre città in righe: posizione, nome, «Paese · N priorità su 4», una frase sul compromesso costruita dalle priorità non rispettate, «Vedi la città» e «Scegli», con il bordo bianco.
- Le priorità si possono cambiare tornando al passo 3. La classifica si ricalcola ogni volta che la pagina viene mostrata.

### Finale · Si parte — schermata 06
- Quando lo studente preme «Scegli», salva `Contesto.citta = id` e `shaker.passo = 5`.
- Compare la **navbar** di `testata.js` con la pill nera «{Città} · {periodo}». Il periodo viene da `Contesto.periodo` se c'è, altrimenti la pill mostra solo il nome della città.
- Al centro: il globo intero con la città evidenziata, il titolo «Si parte per {Città}», la riga «La tua checklist è pronta, già adattata al budget e alle lingue che hai indicato.», il pulsante «Vai al mio Erasmus» (porta a `mio-erasmus.html`) e il link «← Torna alla classifica».
- In `testata.js`, attiva la voce «Confronta le mete»: ora è disabilitata, deve diventare un link a `shaker.html`.

## 3. Regole del confronto (semplici e trasparenti)

Ogni città riceve 4 verifiche, ciascuna «rispettata» o «non rispettata». Ecco come si calcolano.

| Priorità | Dato | Rispettata se |
|---|---|---|
| Budget | `schede/{id}.json → costi.affitto_stanza_condivisa.value` | il valore è minore o uguale al budget |
| Clima | `climaStagioni.temperatura_media_c.inverno` | Caldo: ≥ 14 °C · Mite: 8–14 °C · Fresco: < 8 °C · Indifferente: sempre |
| Vita sociale | `erasmus_annui` (file di esempio, vedi sotto) | Conta molto: ≥ 5.000 · Abbastanza: ≥ 2.000 · Poco: sempre |
| Lingue | `lingue.etichetta` + `corsi_in_inglese` (file di esempio) | lo studente conosce la lingua della città almeno a livello Intermedio, **oppure** ha l'inglese almeno Avanzato e la città ha corsi in inglese |

**Ordine della classifica:** prima conta il numero di priorità rispettate, dal più alto al più basso. A parità di numero viene prima l'affitto più basso, poi l'ordine alfabetico.

**Dato mancante:** nel prototipo la priorità conta come non rispettata, e nel riquadro compare «—». Non va inventato nessun valore.

**Dati di esempio:** crea `sito/data/shaker-esempio.json` con `{ "nota": "Dati di esempio, da sostituire", "citta": { "pt-lisbon": { "erasmus_annui": 8000, "corsi_in_inglese": true }, "de-berlin": { "erasmus_annui": 12000, "corsi_in_inglese": false }, "es-valencia": { "erasmus_annui": 10000, "corsi_in_inglese": false } } }`. Per le altre città metti valori plausibili, sempre segnati come esempio. Nell'interfaccia, in fondo alla classifica, mostra l'etichetta «Esempio dimostrativo» finché si usano questi dati.

## 4. Cosa non fare

- Non modificare i dati in `sito/data/schede/` e `data/citta.json`.
- Non aggiungere librerie esterne, framework o percentuali tipo «92% match».
- Non creare un secondo onboarding: il finale porta alla checklist esistente.
- Non cancellare file.
