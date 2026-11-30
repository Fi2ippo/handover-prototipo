# Prompt per Codex: rendere il sito UGUALE alle schermate di riferimento

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Il sito in `sito/` è stato implementato, ma **non è uguale al design**. Devi correggerlo finché ogni pagina, vista a 1440×900, è identica alla sua schermata di riferimento.

## I riferimenti, da guardare uno per uno

Sono tutti in `riferimenti/percorso_prima_volta/`:

| Schermata | Pagina del sito | Stato da preparare |
|---|---|---|
| `schermate/01_home_prima_volta.png` | `index.html` | niente salvato nel browser |
| `schermate/02_scegli_il_bando.png` | `index.html` | pannello dell'università aperto |
| `schermate/03_hai_gia_una_meta.png` | `index.html` | università scelta, pannello «Hai già una meta?» aperto |
| `schermate/04_confronto_vuoto.png` | `shaker.html?nuovo=1` | nessuna meta |
| `schermate/05_confronto_mete.png` | `shaker.html` | Málaga, Lisbona, Atene, Praga |
| `schermate/06_pagina_citta_non_scelta.png` | `destinazione.html?id=es-malaga` | meta non scelta |
| `schermate/07_pagina_citta_scelta.png` | `destinazione.html?id=es-malaga` | Málaga scelta |

Per ogni schermata c'è anche l'HTML in `sorgenti/`, con il **numero esatto** di ogni misura: posizioni, dimensioni dei caratteri, pesi, colori, raggi, ombre, distanze. Le immagini usate sono in `immagini/`.

## Come lavorare

Per **ogni** riga della tabella:
1. Apri la pagina del sito con Live Server, a una finestra di 1440×900, nello stato indicato.
2. Mettila accanto alla schermata PNG e confronta zona per zona, dall'alto in basso: barra in alto, titolo, frase piccola, scritte ai lati, globo o mappa, pannelli, schede, pulsanti, note in fondo.
3. Per ogni differenza, prendi il valore giusto dal file in `sorgenti/` e correggi il CSS o il JS.
   - Esempi di differenze: dimensione, peso del carattere, ombra presente o assente, colore, posizione, distanza, testo diverso.
4. Ricontrolla finché non vedi più differenze. Poi passa alla schermata dopo.

## Differenze già note, da correggere per prime

- **Testi:** devono essere **identici** alle schermate, lettera per lettera. Per esempio la frase sopra «Erasmus» è a peso 500–600, bianca, **senza ombra**.
- **Colori:**
  - l'arancione delle azioni è sempre `#FF7A1A`, identico in tutte le pagine, mai più scuro o più spento;
  - il testo sul vetro è `#0F1E3A`;
  - lo sfondo è l'immagine del cielo, senza veli scuri sopra.
- **Ombre sul testo:** nel design quasi non ci sono. Togli quelle che non vedi nelle schermate.
- **Home:**
  - le due scritte ai lati del globo («Il mondo adesso» a sinistra, «Prima volta qui?» a destra) sono nelle stesse posizioni della schermata 01;
  - «ERASMUS» ha la stessa larghezza e altezza della schermata, senza schiacciamenti.
- **Pagina città:**
  - nome, frase, fatti e pulsanti hanno le stesse posizioni e dimensioni della schermata 06/07;
  - la mappa inquadra la Spagna e l'Italia come nella schermata, con Málaga nello stesso punto;
  - il riquadro «Málaga in breve», la chat del gruppo e i racconti hanno le stesse proporzioni della schermata.
- **Confronto:** le schede sono come nella 04 (vuote) e nella 05 (piene), con le stesse altezze, gli stessi spazi e gli stessi caratteri.

## Cose già sistemate, da NON rompere

Queste parti sono state corrette a mano e funzionano. Non riscriverle:
- **Il globo della home** usa la texture `img/mondo/terra-giorno.jpg` (funzione `disegnaTexture` in `js/globo.js`), con la notte sfumata (`disegnaNotte`) e la rotazione automatica anche con il mouse sopra.
- **La mappa da vicino** ha le coste ammorbidite e lo zoom legato alla larghezza (`scalaLarghezza`).
- **La scelta dell'università** usa `data/universita-italiane.json`, generato da `strumenti/genera-universita.py`, con tutti gli istituti italiani dell'elenco ECHE: prima l'università, poi la facoltà. Le etichette parlano di «Università di partenza», non di «bando».
- **Il confronto** riparte vuoto con `shaker.html?nuovo=1`.
- **La pagina città:**
  - il nome della città va su una riga e si adatta alla larghezza;
  - per le città senza dati compare una sola frase al posto delle colonne vuote;
  - la linea del volo compare solo per le città all'estero.

Se una di queste cose è diversa dalla schermata, adatta l'aspetto, ma tieni il funzionamento.

## Regole

- Lavora solo in `sito/`. Non toccare `data/schede/`, `_da_eliminare/` e i file in `riferimenti/`. Non cancellare file.
- Nessuna libreria esterna e nessun font scaricato.
- Deve funzionare anche da telefono (390 px): lì il layout può cambiare, ma resta ordinato.
- Non fare commit.
- Alla fine scrivimi, per ogni schermata da 01 a 07, cosa hai corretto e cosa resta diverso, con il motivo.
