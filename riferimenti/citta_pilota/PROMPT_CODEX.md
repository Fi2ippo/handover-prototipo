Lavora nel progetto HANDOVER, cartella `sito/`.

Devi collegare al sito i dati verificati delle 7 città pilota: Málaga, Lisbona, Barcellona, Atene, Praga, Berlino, Copenaghen. Li trovi in `riferimenti/citta_pilota/`:
- `citta-pilota.json` contiene i dati pronti da usare. Non cambiare i numeri.
- `CITTA_PILOTA.md` spiega da dove viene ogni numero. Leggilo prima di iniziare.

## Cosa fare

1. **Copia il file.** Copia `riferimenti/citta_pilota/citta-pilota.json` in `sito/data/citta-pilota.json`.

2. **Leggi i dati in `js/contesto.js`.** Aggiungi una funzione `Contesto.pilota(id)`:
   - restituisce i dati della città dal nuovo file, oppure `null` se la città non è tra le 7;
   - il file va letto una sola volta e tenuto in memoria, come già fai per le altre letture.

3. **Pagina città** (`destinazione.html` / `js/destinazione.js`, nella versione M3 se è già stata fatta). Se la città è pilota, usa questi dati al posto di quelli della scheda:
   - **«Quanto spendi al mese»:**
     - Affitto = `affitto.valore`;
     - Spese di tutti i giorni = `spese_studente.valore`;
     - la riga sotto = «In media circa `totale_mese` € al mese in tutto»;
     - affitto e spese vanno sempre scritti con «≈» davanti;
     - accanto al titolo va l'etichetta «stima», al posto di «dati di prova».
   - **«Che tempo trovi»:** usa `clima.temperatura_massima_c`, `clima.temperatura_minima_c` e `clima.precipitazione_mm` di questo file. Le temperature sotto zero vanno mostrate con il segno meno (−).
   - **Trasporti:** se nella pagina c'è un punto dove parli di come muoversi, usa `trasporti.studenti`, frase breve. Se non c'è, non aggiungere sezioni nuove.

4. **Anteprima della città sul globo** (`js/anteprima.js`) **e Shaker** (`js/shaker.js`). Dove mostri o confronti affitto, costo della vita e clima, per le città pilota prendi i valori da `Contesto.pilota(id)`, così i confronti tra le 7 città usano tutti la stessa fonte.

5. **Le altre 720 città** restano esattamente come ora, con i dati della scheda.

## Regole

- Non modificare i file in `sito/data/schede/` né gli altri file in `data/`. Puoi solo aggiungere `sito/data/citta-pilota.json`.
- Non toccare `_da_eliminare/`, non cancellare file e non fare commit.
- Nessuna libreria esterna. Tutto in italiano.
- Non aggiungere etichette come «dati completi» o «città pilota» nell'interfaccia: per l'utente tutte le città devono sembrare uguali.
- Arrotonda gli euro all'intero e le temperature all'intero solo quando le mostri; nel file restano i valori originali.

## Prova prima di finire

Apri con Live Server:
- `destinazione.html?id=es-malaga`, `?id=dk-copenhagen` e `?id=cz-prague`;
- una città non pilota, per esempio `?id=es-madrid`.

Controlla che:
- le cifre siano quelle del riepilogo in `CITTA_PILOTA.md`: Málaga circa 450 € + 550 € (circa 1.000 €), Copenaghen circa 800 € + 740 € (circa 1.540 €);
- a Copenaghen e Praga d'inverno compaiano temperature sotto zero;
- Madrid funzioni come prima;
- nella console non ci siano errori.

Alla fine scrivimi in breve quali file hai cambiato.
