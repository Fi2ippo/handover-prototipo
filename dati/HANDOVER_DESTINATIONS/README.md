# HANDOVER_DESTINATIONS

Database delle destinazioni Erasmus per HANDOVER. Ricerca del 19/11/2026, versione dello schema 2.0.

## Cosa c'è

| Cartella | Contenuto |
|---|---|
| `data/` | Il database: 14 file JSON, compresi `institutions.json` (elenco ufficiale ECHE) e i tre file per le City Preview (`city-languages.json`, `city-climate-seasons.json`, `city-practical.json`). Si importano così come sono. |
| `research/` | Registri di lavoro: capitali, avanzamento, dati mancanti, conflitti, diario, validatore. |
| `reports/` | Report di ricerca e report sulla qualità dei dati. |

## Base delle destinazioni: elenco ufficiale ECHE

Dal 19/11/2026 la base delle destinazioni è l'elenco ufficiale degli istituti con Carta Erasmus (ECHE). La fonte è la Commissione europea, con l'elenco aggiornato al 24/09/2026.

- **`data/institutions.json`** contiene 6.564 istituti, con nome, codice Erasmus, città, sito e tipo di istituto (dedotto dal nome).
- **`data/cities.json`** contiene 830 città: le 305 iniziali più 525 città universitarie che erano assenti da Studcasa (campo `origine`). Ogni città ha un riepilogo `eche`, con il numero di università e degli altri istituti, e il campo `citta_universitaria_erasmus`.
- **`research/research-queue.csv`** è l'ordine di lavoro: le 477 città UE con almeno un'università, dalla più grande alla più piccola. Gli approfondimenti (affitti, clima, trasporti) si fanno solo su queste.

Il metodo è spiegato in `research/eche-metodo.md`.

## Dati per le City Preview (aggiornati il 19/11/2026)

| File | Che cosa contiene | Copertura |
|---|---|---|
| `city-languages.json` | Lingua principale più al massimo due secondarie, con il campo `etichetta` pronto da mostrare (per esempio "Spagnolo · catalano") | 830 città su 830 |
| `city-climate-seasons.json` | Temperature medie di inverno, primavera, estate e autunno (WMO 1991–2020), con la stazione usata | 590 città su 830 |
| `city-practical.json` | `trasporti.riga` (per esempio "Metro · Tram / metro leggera · Autobus"), `quartieri_studenti` (al massimo 3) e `vita_erasmus.testo` | trasporti 830; quartieri 16; vita Erasmus 688 |

Il metodo e i limiti sono spiegati in `research/city-info-method.md`. La copertura città per città è in `research/city-info-coverage.csv`.

## Due livelli

- **Livello A, 305 città.** Sono le 296 città dell'inventario Studcasa più 9 capitali che mancavano (campo `aggiunta_fuori_inventario`). Per ognuna ci sono coordinate, fuso IANA, lingue e valuta del paese, e il campo `is_capital`. La fonte è GeoNames (CC BY 4.0).
- **Livello B: le 68 capitali più Málaga.** In questa sessione ne sono state approfondite 16, cioè il blocco di verifica e il primo blocco. Altre 11 hanno solo i dati dell'Erasmus+ App. Le restanti sono `da_analizzare`. Lo stato preciso è in `research/capitals-inventory.csv`.

## Come leggere un valore

Ogni dato ha questa forma: `value`, `unit`, `verification_status`, `source_id`, `source_nature`, `source_url`, `reference_period`, `retrieved_at`.

| Stato | Significato |
|---|---|
| `official` | Letto direttamente sulla fonte ufficiale (servizio meteo, operatore dei trasporti, ente pubblico). |
| `verified` | Confermato da almeno due fonti indipendenti e comparabili, con scarto entro il 10%. |
| `estimated` | Una sola fonte pertinente, oppure fonti con scarto più alto. |
| `experience_based` | Spesa dichiarata dagli studenti (Erasmus+ App). |
| `unverified` | Trovato ma non ancora ricontrollato sulla pagina originale. |
| `unavailable` | Non trovato o non difendibile: il valore è `null`, mai 0. |

L'ora locale non è salvata: si calcola dal campo `fuso_iana`.

## Controllo automatico

```
python3 research/valida.py
```

Il validatore controlla:
- JSON validi e id unici;
- fusi IANA, coordinate e stati;
- fonti esistenti;
- valori 0 dove andrebbe null;
- affitti fuori scala e valori identici fra città;
- che il clima abbia 12 mesi.

## Licenze e riuso

- **Dati GeoNames:** CC BY 4.0, va citata la fonte.
- **Dati WMO:** si citano WMO e il servizio meteo nazionale.
- **Erasmus+ App:** non dichiara una licenza di riuso. I suoi valori sono in `city-costs.json` → `erasmus_app` solo come dato di ricerca. Prima di mostrarli nel sito va chiesto il permesso a support@erasmusapp.eu.
- **Studcasa:** nessun contenuto copiato. È servita solo come elenco delle città.
