# Report sulla qualità dei dati

19/11/2026 · controllo automatico: `python3 research/valida.py` → 0 errori, 0 avvisi

## Audit

| Controllo | Esito |
|---|---|
| JSON validi | 10 su 10 |
| Id unici delle città | sì (305), nessun geonames_id duplicato |
| Copertura dei paesi | 68 su 68, ognuno con la sua capitale presente in `cities.json` |
| Copertura delle capitali | 70 righe in `capitals-inventory.csv`; 9 capitali aggiunte e marcate |
| Málaga | presente, livello B |
| Fusi orari | tutti validi in IANA (controllo con zoneinfo) |
| Coordinate | tutte entro la scala e diverse da 0,0; fonte GeoNames |
| Valute | codici ISO 4217; Macao corretto in MOP |
| Valori senza fonte | nessuno (escluso `unavailable`) |
| Zeri al posto di null | nessuno (lo 0 di Dublino nell'app è conservato solo come `original_value`) |
| Affitti fuori dalla forbice 150–1.500 € | nessuno fra quelli pubblicati |
| Valori identici fra città | nessuno |

## Elenco ECHE (aggiunto il 19/11/2026)

| Controllo | Esito |
|---|---|
| Istituti letti / istituti nel file ufficiale | 6.564 / 6.564 |
| Id unici | sì (numero di proposta della Commissione) |
| Istituti collegati a una città con università | 3.736 |
| Tipo di istituto | `estimated`: regola sul nome; correzioni manuali documentate |
| Città abbinate a GeoNames | 783 su 791 nomi di città universitarie; 8 fuori ambito (oltremare, San Marino, Malnava) |

## Dati per le City Preview (19/11/2026)

| Dato | Affidabilità |
|---|---|
| Clima stagionale (590 città) | Alta: dati WMO ufficiali, stazione più vicina, stazioni di montagna scartate. Le stazioni oltre 15 km hanno una nota. |
| Lingue (830 città) | Media: 6 dati da statistiche ufficiali, il resto deduzioni motivate con una nota per i casi bilingui. |
| Trasporti (830 città) | Media: metro e tram da elenchi Wikipedia; l'autobus è dedotto; i treni suburbani non sono inclusi. |
| Quartieri (16 città) | Bassa-media: 2 da pagine universitarie, 14 da guide commerciali. |
| Vita Erasmus (688 città) | Alta per il conteggio ECHE; il tipo "università" resta una stima. |

## Affidabilità per tipo di dato

| Dato | Livello raggiunto |
|---|---|
| Coordinate, fusi, lingue, valute (305 città) | alto: fonte di riferimento unica e documentata |
| Clima (16 città) | alto per 15 (WMO); medio per Lisbona |
| Affitto stanza (16 città) | 5 verificati, 7 stime, 4 non disponibili |
| Trasporti (16 città) | 4 ufficiali, 12 da riaprire sulla pagina dell'operatore |
| Erasmus+ App (25 città) | basso: campioni piccoli, definizioni incerte, licenza non chiara |
| Università (36 righe) | basso: elenco da verificare |
| Costo della vita senza affitto | assente |

## Limiti noti

- Le lingue sono quelle del paese, non della città. Per India e Filippine l'elenco di GeoNames è troncato: c'è il campo `lingue_troncate`.
- Hanoi ha il fuso `Asia/Bangkok`. È corretto secondo IANA, ma diverso dall'uso comune.
- Molte fonti dei trasporti e degli affitti hanno `url_esatto: false`: è indicato il sito dell'ente, non la pagina precisa. Prima di pubblicarle va ritrovata la pagina.
- I dati dell'Erasmus+ App non hanno una licenza di riuso: restano dati di ricerca.

## Pubblicabile oggi

Si possono pubblicare:
- i dati di livello A, citando GeoNames;
- il clima, citando WMO;
- gli affitti `verified` ed `estimated`, mostrando la parola "stima" accanto agli `estimated`;
- i trasporti `official`.

Il resto va prima ricontrollato.
