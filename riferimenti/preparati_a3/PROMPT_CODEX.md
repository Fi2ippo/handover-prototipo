# Preparati · A3 · la strada cliccabile

Cartella: `riferimenti/preparati_a3/`

Dentro trovi:
- `01_preparati_a3.png`: la pagina Preparati da ottenere, a 1440 px.
- `percorso-prova.json`: i dati di Preparati con due aggiunte. Ogni gruppo ha `fase` («Il bando», «La meta», «La partenza») e `mesi`; ogni compito ha `passi`, cioè 3 micro-azioni da spuntare.

---

Lavora in `sito/`. La pagina Preparati (`preparati.html`, disegnata da `js/percorso.js` → `preparati()`) oggi è una lista lunga di 16 righe tutte uguali, con molte scritte piccole. Va rifatta come in `01_preparati_a3.png`:
- una timeline cliccabile in alto;
- sotto, la box bianca del passo scelto, che cambia quando tocchi la timeline;
- accanto, l'elenco dei passi del tratto.

Pochi elementi, testi grandi, spazio in larghezza usato bene.

## 0. Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`, `versioni/` né `data/schede/`.
- Puoi sostituire `data/percorso-prova.json` con quello di questa cartella. Se nel frattempo l'hai modificato tu, unisci solo i campi nuovi `fase`, `mesi` e `passi`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente: la barra fissa, il pulsante «Avanti» in fondo, l'account e la modalità prova (l'avviso quando segni «Fatto»), la pagina Casa, Vivi e Torna, Erasmo, `?demo=aula`.

## 1. In alto

A sinistra va «Preparati», grande (Archivo, ~96 px), e sotto «Mancano **283 giorni** a {città}.», con il numero vero. A destra va «**1** di 16 fatte».

Togli: la mappa con la linea del volo, i box dei giorni e del progresso, la frase lunga, la nota «Date e scadenze di esempio». La nota resta come piccola etichetta «di prova» vicino alle date, come nel resto del sito.

## 2. La strada fino a {città}

È una riga larga quanto la pagina, con il titolo «La strada fino a {città}» a sinistra e, a destra, «tocca un pallino per vedere quel passo».
- **Tre riquadri, uno per gruppo:** ognuno ha la `fase` in grande (Archivo, ~24 px), i `mesi` accanto e sotto una fila di pallini collegati da una linea sottile, un pallino per compito. Il riquadro del tratto selezionato è più chiaro, con bordo bianco.
- **Pallini:** fatto = cerchio bianco con la spunta arancione; selezionato = cerchio arancione grande (38 px) con alone e, sotto, l'etichetta bianca a pillola con il nome corto del compito; da fare = cerchio vuoto con bordo bianco.
- **In fondo alla riga:** il riquadro arancione «✈ {città} · 5 settembre», con la data di partenza vera.
- **Cosa fanno i clic:**
  - clic su un pallino: seleziona quel compito;
  - clic sul titolo di un riquadro: seleziona il primo compito non fatto di quel tratto.
- **Accessibilità:** i pallini sono pulsanti con `aria-label` («Passo 2 di 16: Leggi il bando, da fare»).
- **Tastiera:** le frecce sinistra e destra si spostano tra i pallini.

## 3. Sotto, su due colonne (circa 1fr | 470 px)

**A sinistra, la box bianca del compito selezionato**, grande, con angoli molto tondi e un'ombra morbida:
- **In testa:** «Adesso · passo N di 16» in arancione se è il primo non fatto. Altrimenti «Fatto · passo N di 16» o «Più avanti · passo N di 16».
- **Titolo:** il titolo del compito, Archivo ~52 px.
- **Testo:** la `descrizione`, ~20 px.
- **Caselle:** le 3 `passi`, come caselle grandi da spuntare, testo 20 px. Si salvano in `Contesto`. Spuntarle tutte non segna il compito come fatto: serve sempre «Fatto».
- **Schede in più:** se il compito ha già una scheda in più, cioè la borsa (`borsa`) o il volo (`volo`), mostrala sotto le caselle, nello stile attuale ma più semplice. Se ha `guida`, aggiungi un link «Apri la guida →».
- **In fondo:** il pulsante arancione «Fatto» (grande, 60 px), accanto la scadenza («entro gennaio 2027»), e a destra due pulsanti tondi ‹ › per andare al compito prima o dopo.
- **Se il compito è già fatto:** il pulsante diventa «Fatto ✓», chiaro, e un clic lo toglie.
- **Dopo «Fatto»:** la selezione passa da sola al compito successivo da fare. La box cambia con una dissolvenza breve, 200 ms.

**A destra, l'elenco del tratto selezionato:**
- in alto la `fase` (Archivo ~26 px) e «N di M fatte»;
- poi una riga per compito, alta e cliccabile, con il pallino di stato, il titolo (19 px) e la data corta a destra. Quella selezionata ha lo sfondo bianco; quelle fatte sono barrate e più chiare;
- in fondo, una riga «Poi · {fase dopo} · M passi da {mese}». Il clic seleziona il primo compito del tratto dopo.

## 4. Cosa togliere

Togli dalla pagina:
- la lista lunga a gruppi e il filtro «Mostra solo quelle da fare»;
- il box «Il prossimo passo» e la sezione «Da dove vengono le informazioni»;
- «Chi c'è passato» come blocco separato.

Al posto dei racconti: se c'è un racconto legato al compito selezionato (per esempio `racconti.preparati` per il Learning Agreement e il volo, `racconti.casa` per la casa), mostrane **uno solo** in fondo alla box bianca. Una riga in un riquadro grigio chiaro: «Marta, IULM: «…»» con l'etichetta «di prova».

La fonte di ogni compito (IULM, UMA, ESN, UE) resta, ma piccola, accanto alla scadenza.

## 5. Selezione all'apertura

All'arrivo è selezionato il primo compito non fatto. Con `?passo=<id>` nell'indirizzo si apre su quel compito; la pagina Casa può tornare a Preparati con `?passo=casa`.

## 6. Telefono (390 px)

- **Timeline:** diventa una riga che scorre in orizzontale. Ogni tratto mostra il nome e i pallini; il riquadro di Málaga va in fondo.
- **Colonne:** la box bianca va sopra, l'elenco del tratto sotto.
- **Box:** i pulsanti ‹ › restano accanto a «Fatto».
- **Larghezza:** niente deve uscire in orizzontale.

## Controllo finale

Apri `preparati.html` con `?demo=aula`, a 1440 px. Confronta con `01_preparati_a3.png`, poi controlla che:
- cliccando i pallini dei tre tratti la box e l'elenco cambino;
- «Fatto» segni il compito, faccia avanzare la selezione e aggiorni «N di 16», i pallini e l'elenco;
- in modalità prova compaia l'avviso;
- ‹ › funzionino;
- `?passo=volo` apra sul volo, con la scheda del volo;
- in fondo restino «Pronto a partire? · Avanti: Vivi →».

Fai la stessa prova a 390 px. Non devono esserci errori in console.

Scrivimi in 5 righe cosa hai cambiato.
