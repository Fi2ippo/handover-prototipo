# Report di ricerca — Database internazionale delle destinazioni

HANDOVER · 19/11/2026 · fase 3 (estensione alle capitali), primo blocco concluso

## Aggiornamento del 19/11/2026: base ECHE

La base delle destinazioni non è più Studcasa, ma l'elenco ufficiale degli istituti con Carta Erasmus (Commissione europea, 24/09/2026).

- **Istituti.** Sono 6.564, ma solo circa 1.360 sono università. Gli altri sono scuole professionali, conservatori, scuole d'arte e istituti di scienze applicate. A Málaga, per esempio, ci sono 33 istituti, ma solo 2 risultano università.
- **Città.** Sono 688 le città con almeno un'università, di cui 477 nell'UE. Studcasa ne copriva meno di un terzo: sono state aggiunte 525 città, fra cui Nantes, Vigo, Dresda, Santiago de Compostela e Katowice.
- **Ordine di lavoro.** Le città UE si analizzano in ordine di numero di università. Le prime sono Budapest, Bucarest, Parigi, Roma, Madrid, Varsavia, Barcellona e Vienna.

**Limite.** L'elenco dice chi può fare Erasmus, non con chi. Per dedurre le mete possibili dall'università di partenza dell'utente servono gli accordi bilaterali della singola università.

## In sintesi

Tutte le città dell'inventario sono censite con dati geografici verificati. Ci sono anche le 9 capitali che mancavano, per un totale di 305 città.

Il livello B (capitali più Málaga) ha 70 righe. Di queste:
- 16 sono state approfondite;
- 11 hanno solo i dati dell'Erasmus+ App;
- 43 sono da analizzare.

Lo schema è stabile dal blocco 0: i blocchi successivi aggiungono solo righe.

## Affitto di una stanza: risultati delle 16 città

| Città | Valore scelto | Stato | Perché |
|---|---|---|---|
| Roma | 615 € | verified | Immobiliare.it 615, HousingAnywhere 610 |
| Lisbona | 570 € | verified | idealista 570, HousingAnywhere 560 |
| Berlino | 659 € (spese incluse) | verified | MLP/IW 659, HousingAnywhere 633 |
| Parigi | 776 € (spese incluse) | verified | LocService 776, ImmoJeune 823 |
| Bruxelles | 650 € | verified | HousingAnywhere 650, BX1 705 |
| Madrid | 550 € | estimated | HousingAnywhere 660 misura stanze arredate a medio termine |
| Málaga | 450 € | estimated | una sola fonte di mercato (idealista) |
| Amsterdam | 1.000 € | estimated | una sola fonte |
| Vienna | 619 € | estimated | una sola fonte |
| Budapest | 380 € | estimated | una sola fonte |
| Dublino | 804 € | estimated | Daft.ie, stanza singola in casa, centro |
| Varsavia | 1.301 zł | estimated | quota calcolata da Otodom |
| Praga | null | unavailable | conflitto fra misure diverse |
| Copenaghen | null | unavailable | unico dato del 2022 |
| Stoccolma | null | unavailable | solo listino SSSB (4.450–4.770 SEK) |
| Helsinki | null | unavailable | solo listino HOAS (477–589 €) |

Tutti i valori sono prezzi richiesti negli annunci. Per ogni città sono conservati a parte anche:
- **la spesa dichiarata nell'app:** per esempio Lisbona 364 €, Parigi 543 €;
- **i listini delle residenze pubbliche.**

Queste misure diverse non sono state mescolate: il confronto completo è in `source-comparisons.json`.

## Erasmus+ App: che cosa si può usare

L'app mostra due valori per città: il costo di vita e l'alloggio. Mostra anche il numero di risposte e la durata media del soggiorno.

Ha tre limiti:
- non dice se il "costo di vita" comprende l'alloggio;
- non dice il periodo di raccolta né come calcola la media;
- non ha una licenza di riuso.

Molte città hanno meno di 5 risposte. Per questo è usata come contesto e mai come valore principale.

L'anomalia di Berlino (oltre 4.000 € di alloggio) è stata ricontrollata ed è ancora presente. È esclusa dalla pubblicazione.

## Clima

Ci sono 16 città con normali 1991–2020: 15 dalla WMO (`official`) e Lisbona da IPMA via Wikipedia (`unverified`). Il file contiene:
- medie mensili e stagionali;
- mese più caldo e mese più freddo;
- precipitazioni.

I consigli per la valigia sono testi originali, generati da regole fisse. Le regole sono:
- **inverno:** media di gennaio, febbraio e dicembre sotto 2 °C, oppure minime sotto zero;
- **estate calda:** massima di 30 °C o più;
- **estate fresca:** massima sotto 22 °C;
- **mese piovoso:** 70 mm o più;
- **mese secco:** meno di 10 mm.

I consigli sono separati dai dati.

## Trasporti

Ci sono 16 città, ciascuna con:
- ente;
- abbonamento ordinario;
- agevolazione per studenti, con i requisiti;
- una valutazione prudente se vale anche per gli Erasmus.

Lo sconto non è mai dato per scontato. Roma (solo residenti), Copenaghen (serve la borsa SU), Amsterdam (nessuno sconto) e Budapest (serve un indirizzo ungherese) mostrano che le regole cambiano molto.

## Indicatori qualitativi

Al posto dei sei punteggi di Studcasa ci sono indicatori derivati dai dati, ciascuno con la sua regola:
- categoria dell'inverno;
- affitto rispetto a Málaga;
- validità dello sconto sui trasporti;
- lingua locale;
- presenza di racconti di studenti.

Non c'è nessun voto numerico.

**Sicurezza, cultura e vita notturna** non hanno ancora una misura comparabile fra città. Restano vuoti finché non si trova una fonte, per esempio Eurostat sulla percezione della sicurezza.

## Cosa manca

- **Costo della vita senza affitto:** nessuna fonte consultata separa le voci con una definizione chiara.
- **Università:** l'elenco c'è, ma è tutto da verificare.
- **Le altre 54 capitali.**

Tutto questo è registrato in `missing-data.csv` e in `progress.md`.
