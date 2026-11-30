# Avanzamento — HANDOVER_DESTINATIONS

Ultimo aggiornamento: 19/11/2026

| Voce | Valore |
|---|---|
| Città censite (livello A) | 830 (296 Studcasa + 9 capitali + 525 città universitarie dall'elenco ECHE) |
| Istituti ECHE | 6.564 (circa 1.360 università) |
| Città UE con almeno un'università | 477 (coda di lavoro in `research-queue.csv`) |
| Paesi | 77 (68 + Bulgaria, Lussemburgo, Malta, Liechtenstein, Macedonia del Nord, Serbia, Albania, Montenegro, Kosovo) |
| Città di livello B | 70 righe: 68 capitali + Macao + Málaga |
| Capitali analizzate (blocco 0 + blocco 1) | 16, Málaga compresa |
| Capitali con solo Erasmus+ App | 11 |
| Capitali da analizzare | 43 |
| Affitto stanza: `verified` / `estimated` / `null` | 5 / 7 / 4 tra le 16 analizzate |
| Fonti nel registro | 57 (43 usate in questo pacchetto) |
| Conflitti aperti | 19 (`source-conflicts.csv`) |
| Dati mancanti registrati | 160 (`missing-data.csv`) |

**Le 16 città analizzate:** Madrid, Roma, Berlino, Lisbona, Praga, Málaga, Parigi, Amsterdam, Vienna, Bruxelles, Varsavia, Budapest, Dublino, Copenaghen, Stoccolma, Helsinki.

**Le 11 città con solo l'Erasmus+ App:** Atene, Bucarest, Zagabria, Lubiana, Bratislava, Tallinn, Riga, Vilnius, Reykjavík, Oslo, Ankara.

**Le 43 città da analizzare:** Nicosia, Londra, Berna, Sarajevo e tutte le capitali fuori dall'Europa. L'elenco completo è in `capitals-inventory.csv`.

## Aggiornamento City Preview (19/11/2026)

| Campo | Tutte le città | Capitali | Città universitarie UE |
|---|---|---|---|
| Lingue compilate | 830/830 | 78/78 | 452/452 |
| di cui verificate con una statistica | 6 | 3 | 1 |
| Clima stagionale | 590 (71%) | 63 (81%) | 308 (68%) |
| Metro o tram verificati | 268 | 57 | 135 |
| Quartieri per studenti | 16 | 15 | 1 |
| Vita Erasmus (università ECHE) | 688 | 37 | 452 |

**Cosa manca:**
- **Clima:** per Grecia e Lituania non ci sono stazioni WMO. Per il Portogallo esiste solo il dato di Lisbona, preso dall'IPMA e da verificare. Mancano anche le città senza una stazione entro 30 km. Servono i servizi meteo nazionali: IPMA, HNMS e LHMT.
- **Quartieri:** ci sono solo per le 16 città approfondite.
- **Vita Erasmus:** le sezioni ESN non ci sono, perché il sito blocca l'accesso automatico.

## Blocchi

- **Blocco 0, verifica del metodo:** Madrid, Roma, Berlino, Lisbona, Praga, Málaga. Completato.
- **Blocco 1:** Parigi, Amsterdam, Vienna, Bruxelles, Varsavia, Budapest, Dublino, Copenaghen, Stoccolma, Helsinki. Completato in parte: mancano università, costo della vita senza affitto e alcuni dati sul clima.

**Cambio di metodo (19/11/2026).** Da qui in avanti l'ordine dei blocchi non segue più le capitali, ma `research-queue.csv`: città UE con almeno un'università Erasmus, ordinate per numero di università. Le capitali restano in `capitals-inventory.csv` come riferimento.

**Prossimo blocco, il 2:** Bucarest, Barcellona, Sofia, Atene, Riga, Milano, Cracovia, Breslavia, Poznań, Cluj-Napoca. Sono le prime 10 città della coda non ancora analizzate.

Delle 15 città di Studcasa senza università nell'elenco ECHE (fra queste Rimini, Aix-en-Provence e San Sebastián), nessuna è stata cancellata. Restano nel database ma escono dalla priorità. Due di queste si spiegano con il modo in cui le università sono registrate:
- Aix-Marseille Université è registrata a Marsiglia.
- L'Università dei Paesi Baschi è registrata a Leioa.

## Come riprendere in una nuova conversazione

1. Carica lo ZIP. Prima di tutto leggi `progress.md`, `research-log.md` e `eche-metodo.md`.
2. Per ogni città del blocco segui lo stesso ordine:
   - **affitto:** HousingAnywhere più il portale nazionale; se manca, applica il protocollo del brief;
   - **clima:** file WMO della stazione, con il percorso indicato nel diario;
   - **trasporti:** pagina tariffe dell'operatore;
   - **università:** sito ufficiale.
3. Aggiungi i record nei file `data/` senza cambiare lo schema. Poi esegui `python3 research/valida.py`.
4. Aggiorna questa tabella e `capitals-inventory.csv`.

## Lavori aperti, trasversali

- Riaprire le 12 pagine tariffe dei trasporti segnate `unverified`.
- Per le università di livello B (36 righe) servono tre verifiche: confermare il sito, poi raccogliere campus, ufficio relazioni internazionali e lingue.
- Costo della vita senza affitto: nessuna fonte con voci definite. È da cercare nei budget indicativi delle università.
- **Madrid:** trascrivere le serie complete delle massime e delle minime.
- **Lisbona:** leggere la fonte IPMA.
- **Copenaghen:** cercare la stazione con le temperature.
- **Stoccolma:** trovare le precipitazioni di Bromma o Arlanda.
- Breve descrizione originale di ogni città: non scritta, da redigere dopo il questionario.
