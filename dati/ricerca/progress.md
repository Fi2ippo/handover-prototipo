# Ricerca destinazioni: stato dei lavori

**Ultimo aggiornamento:** 19 novembre 2026, prima sessione.
**Fase attuale:** 4 di 7 (test pilota) completata in parte.

## Numeri

| | |
|---|---|
| Città individuate (sitemap Studcasa) | **296**, in 68 paesi |
| Paesi Erasmus+ (UE e associati) | 156 città in 27 paesi |
| Paesi non associati | 140 città in 41 paesi |
| Città analizzate | **5** (pilota): Málaga, Roma, Lisbona, Praga, Berlino |
| Città con affitto di una stanza scelto | 4 (Praga senza valore: fonti in conflitto) |
| Città completate | **0**: alle pilota mancano ancora i campi elencati in `missing-data.csv` |
| Città con fuso orario | 239 su 296 (mancano i paesi con più fusi) |
| Città con coordinate | 5, da verificare |
| Fonti nel registro | 27 |
| Conflitti registrati | 9 (`source-conflicts.csv`) |

## Fasi

| Fase | Stato |
|---|---|
| 1. Inventario | Fatto: 296 città, id stabili, 2 coppie di omonimi |
| 2. Verifica fonti | Fatto per Studcasa, Erasmus+ App, ESN, Eurostat e i portali immobiliari (vedi il report) |
| 3. Modello dati | Fatto: 10 file JSON e lo script `research/valida.py` (0 errori) |
| 4. Pilota | Affitti e clima raccolti, università elencate. Mancano trasporti, lingua dei corsi, verifica clima e coordinate |
| 5. Ricerca completa | Da fare |
| 6. Confronto e selezione | Fatto per i campi delle pilota; da ripetere per ogni città nuova |
| 7. Validazione finale | Da fare a fine fase 5 |

## Fonti consultate

Le fonti consultate sono elencate in `data/destinations/sources.json`. Le principali sono:

- **Programma Erasmus+:** Guida Erasmus+ 2026 e Annex 3.
- **Studenti:** Erasmus+ App (Living costs), ESNsurvey XV, ESU–ESN 2023 e ESN HOME² 2025.
- **Statistiche ufficiali:** Eurostat (prc_colc_rents e urb_clivcon).
- **Mercato degli affitti:** idealista (ES e PT), Immobiliare.it Insights, HousingAnywhere, MLP/IW e Cushman & Wakefield.
- **Università:** Univerzita Karlova e UMA.
- **Studcasa:** sitemap e pagine città, consultate a mano.

## Prossima città da analizzare

**Prima:** chiudere le 5 pilota con il blocco "Da fare subito" qui sotto.

**Poi la fase 5, paese per paese.** L'ordine segue le fonti che coprono più città:

1. **Spagna (25 città).** idealista pubblica il prezzo delle stanze per tutti i capoluoghi. Si parte da **`es-madrid`**.
2. **Italia (21).** Immobiliare.it copre le città universitarie.
3. **Germania (13).** Il report MLP copre 38 città universitarie.
4. **Portogallo (4).**
5. **Gli altri paesi Erasmus+.**
6. **I paesi non associati, per ultimi.** Lì serve un accordo tra le due università, quindi interessano meno studenti.

## Da fare subito (blocchi aperti)

1. **Scrivere a support@erasmusapp.eu.** Le domande sono quattro:
   - il "costo di vita" comprende l'alloggio?
   - in che periodo sono stati raccolti i dati?
   - è una media o una mediana, e i valori anomali vengono filtrati?
   - con quale licenza si possono riusare i dati?
2. **Aprire i report originali.** Finora idealista, Immobiliare.it e MLP sono stati letti da riprese stampa: vanno confrontati con i rapporti veri.
3. **Clima.** Ricontrollare i 5 climi sulle agenzie (AEMET, IPMA, ČHMÚ, DWD, Aeronautica Militare/NOAA).
4. **Coordinate.** Sostituirle con GeoNames.
   - Scaricare `cities15000.zip`.
   - Lanciare `python3 research/coordinate_geonames.py`.
   - Controllare a mano le righe segnate.
5. **Praga.** Trovare una misura recente del prezzo di una stanza in appartamento condiviso, per esempio i report di Sreality o Bezrealitky.
6. **Prezzi ufficiali.** Raccogliere i trasporti per studenti e i listini delle residenze universitarie.

## Come riprendere in una nuova sessione

1. Leggi questo file, poi `docs/DESTINATIONS_RESEARCH_REPORT.md`.
2. Lancia `python3 research/valida.py`: deve dare 0 errori.
3. Per ogni città nuova:
   - aggiungi le voci in `source-comparisons.json`, senza mai cancellare quelle vecchie;
   - scegli il valore e motiva la scelta;
   - aggiorna `city-costs.json`;
   - cambia `stato_ricerca` in `cities.json`;
   - aggiorna i due CSV e i numeri di questo file.
4. Non raccogliere in automatico le pagine Studcasa: i termini d'uso lo vietano.
