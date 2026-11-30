# HANDOVER — istruzioni per chi lavora sul progetto (Codex, Claude)

Piattaforma consultiva che accompagna lo studente Erasmus: dalla scelta della meta alla preparazione della partenza.
Progetto universitario, corso «Creación y Gestión de Empresas Informativas», Universidad de Málaga.

## Come è organizzata la cartella

| Cartella | Cosa contiene |
|---|---|
| `sito/` | **Il sito.** HTML, CSS e JavaScript senza framework. Si apre con Live Server dalla cartella `sito/`. |
| `riferimenti/` | Tutto ciò che serve per progettare e implementare: schermate, specifiche, prompt per Codex e documenti. |
| `dati/` | Il database delle destinazioni (HANDOVER_DESTINATIONS), le fonti originali (lista ECHE) e i file di ricerca. |
| `strumenti/` | Script e istruzioni: `genera-dati.mjs` aggiorna i JSON del sito dal database, `PUBBLICAZIONE.md` spiega come pubblicare su GitHub Pages. |
| `_da_eliminare/` | Versioni vecchie e doppioni. Non serve più: si può cancellare quando vuoi. |

## Dentro `riferimenti/`

- `schermate_definitive/` — le immagini definitive, numerate nell'ordine del percorso.
- `shaker/` — specifica, schermate e prompt per la funzione «Confronta le mete».
- `city_preview/` — specifica, schermate e prompt per la nuova scheda città.
- `globo_con_confini/` — la versione del sito con il globo a paesi delimitati (riferimento per ripristinarlo).
- `documenti/` — brief, esplorazione del brand, audit di Studcasa e note di progetto.

## Regole di lavoro

- Tutto in italiano. L'inglese solo alla fine.
- Nessun dato inventato presentato come vero: ciò che è di esempio ha l'etichetta «esempio».
- Stile: bianco, nero e grigi, font Archivo, card arrotondate, poche azioni per schermata.

## Per gli assistenti di codice

- Il sito da modificare è solo `sito/`. Non toccare `_da_eliminare/`.
- Prima di implementare una funzione leggi la sua cartella in `riferimenti/` (specifica + schermate).
- Non modificare i file in `sito/data/schede/`: si rigenerano con `node strumenti/genera-dati.mjs`.
- Non fare commit senza che venga chiesto.
