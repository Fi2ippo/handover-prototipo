# Diario di ricerca — 19/11/2026

## Inventario (fase 1)

L'elenco di partenza è `inventario.txt`: 296 città in 68 paesi. Viene dalla sitemap di Studcasa, letta nella prima ricerca. Il numero dichiarato da Studcasa corrisponde.

L'abbinamento con GeoNames è stato fatto in tre passi:
- **File usati:** cities15000, completato con cities5000 per Antigonish, Vallendar, Castellanza e Breukelen. I file sono stati letti nel browser, perché il terminale non raggiunge geonames.org.
- **Criteri:** nome, paese e tipo di località.
- **Omonimi risolti a mano:** Córdoba (Argentina/Spagna), London (Regno Unito/Canada), Salamanca (corretto a mano: id 3111108).

Le capitali vengono dal file countryInfo di GeoNames. Le 9 che mancano nell'inventario sono:
- Canberra, Brasília, Abu Dhabi, Astana, Nuova Delhi;
- Wellington, Pretoria, Washington, Sucre.

Sono state aggiunte e marcate.

**Casi particolari:**
- Bolivia: Sucre e La Paz.
- Paesi Bassi: Amsterdam e L'Aia.
- Sudafrica: tre capitali.
- Malesia: Kuala Lumpur e Putrajaya.
- Svizzera: Berna è "città federale".
- Kazakistan: Astana, anche se GeoNames scrive ancora Nur-Sultan.
- Hong Kong e Macao: regioni amministrative speciali della Cina.

## Erasmus+ App

La raccolta è stata fatta solo dall'interfaccia pubblica (erasmusapp.eu/living-cost), cercando le città una alla volta.

Una lettura diretta dell'API interna è stata bloccata e non è stata ritentata: non si aggirano limiti tecnici.

Ogni città ha un numero di pagina, salvato in `city-costs.json`.

**Città senza dati o assenti:**
- Senza dati: Helsinki, Copenaghen, Nicosia, Londra.
- Assente: Berna.

**Anomalie:**
- **Berlino:** costo di vita 4.785 € e alloggio 4.254 € su 5 risposte. Il valore è stato ricontrollato: probabilmente una sola risposta molto alta sposta la media. Non usato.
- **Dublino:** alloggio = 0. Non usato.
- **Tallinn:** alloggio più alto del costo di vita. La definizione dei due campi non è chiara.

## Clima

La fonte sono le normali WMO 1991–2020, dall'archivio NOAA NCEI 0253808. Percorso dei file:

```
https://www.nodc.noaa.gov/archive/arc0216/0253808/2.2/data/0-data/Region-6-WMO-Normals-9120/<Paese>/CSV/<Stazione>_<WMO>.csv
```

Portogallo, Grecia e Lituania non ci sono. Per Lisbona si usa la tabella IPMA riportata da Wikipedia, con stato unverified. Le stazioni usate sono indicate in `city-climate.json`.

## Affitti

Ordine di ricerca:
1. Portale nazionale (idealista, Immobiliare.it, Otodom, Daft.ie, LocService, ImmoJeune).
2. HousingAnywhere Rent Index, Q3 2026.
3. Rapporti studenteschi (MLP/IW, Cushman & Wakefield, AMRON).
4. Enti per alloggi studenteschi (SSSB, HOAS).

**Regola di scelta:** `verified` solo se due fonti misurano la stessa cosa con scarto entro il 10%. I listini delle residenze pubbliche e le spese dichiarate nell'app restano a parte, in `altre_misure_alloggio`, e non entrano in nessuna media.

**Casi aperti:**
- **Praga:** conflitto fra le fonti.
- **Copenaghen:** c'è solo un dato del 2022.
- **Stoccolma e Helsinki:** nessuna fonte sul mercato privato.

## Trasporti

Fonti: pagine tariffe degli operatori e gazzette, più risultati di ricerca.

Quattro dati sono `official`: Madrid (BOCM), Málaga (malaga.eu), Praga (pid.cz) e Varsavia (19115).

Gli altri 12 sono `unverified`, perché sono stati trovati con la ricerca web e la pagina dell'operatore va riaperta.

Requisiti importanti per gli Erasmus:
- **Budapest:** dal 2026 serve un indirizzo ungherese.
- **Roma:** lo sconto è solo per residenti.
- **Copenaghen:** l'Ungdomskort richiede la borsa SU.
- **Amsterdam:** nessuno sconto.

## Università

È un elenco redazionale delle università principali, con nome e sito. Tutte le righe sono unverified: nessun sito è stato aperto in questa sessione.

## Cosa non è stato fatto, di proposito

- Nessuna pagina di Studcasa letta in automatico.
- Nessun testo copiato.
- Nessun punteggio inventato.
- Nessuna conversione di valuta presentata come dato.
