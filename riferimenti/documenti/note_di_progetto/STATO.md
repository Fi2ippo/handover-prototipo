# STATO — diario di lavoro

*Aggiornato il 16 novembre 2026. Se la sessione si interrompe, si riparte da qui.*

## In una riga

Il sito nuovo c'è, è completo e si apre senza errori. **Manca un giro di prova a mano** (clic e tastiera) prima
della presentazione, e **non è stato pubblicato**: il push lo fa Filippo.

## Cosa è stato fatto

| Blocco | Stato | Dove |
|---|---|---|
| 0 · Preparazione | fatto | commit `eb04484` su `main` = il prototipo a 6 tappe com'era. Lavoro sul ramo `rifondazione` |
| 1 · Ricerca | fatto | `docs/HANDOVER_ragionamento.md`, sezioni 2–4 e 10 |
| 2 · Direzione | fatto | `docs/DIREZIONE.md` |
| 3 · Sistema (dati + stile) | fatto | `data/`, `data/LEGGIMI.md`, `css/handover.css`, ragionamento sezione 6 |
| 4 · Percorso completo | fatto | 7 pagine, commit `ecce72d` |
| 5 · Approfondimento | fatto in parte | meta, confronto, racconto sono a fondo; "Sul posto" resta generica (non abbiamo dati per città) |
| 6 · Verifica, critica, demo | fatto in parte | ragionamento sezione 9, `docs/DEMO.md` |

## Come aprire il sito

- In VS Code: tasto destro su `index.html` → **Open with Live Server**.
- Con il doppio clic non funziona (il browser blocca la lettura dei dati): compare un messaggio che lo spiega.
- Online: quando Filippo farà il push del ramo e lo unirà a `main`.

## Le 3 decisioni più importanti

1. **Il prodotto è "studenti come te", non la mappa né il percorso.** L'elenco delle mete e le tappe li ha già l'app
   ufficiale; nessuno invece dice com'è andata a chi è partito dalla tua università e dal tuo corso, esami compresi.
2. **Punti, non medie.** Ogni numero mostra tutti i racconti da cui nasce, quanti sono e di quando. È la regola di
   onestà e insieme il segno grafico (ha sostituito il biglietto, già usato da Studcasa).
3. **Il vuoto si dichiara.** Senza racconti il sito lo dice, allarga il cerchio un passo alla volta, e dà le domande
   da fare all'ufficio. Niente numeri inventati per riempire.

## Cosa NON è stato verificato

- **Clic e tastiera dal vivo.** In questa sessione non è stato possibile avviare un server locale né comandare un
  browser. Verifiche fatte: 19 situazioni con uno script di prova (logica e testi), 9 pagine aperte in Chrome senza
  errori di console, schermate a 1440 e 500 px, contrasti calcolati. **Non** provati cliccando: la frase iniziale,
  "Confronta", la borsa, le spunte, l'invio e lo scarico del racconto, il focus da tastiera.
- **390 px esatti**, Safari, Firefox, lettore di schermo.
- I file di ricerca di Elena, Renee, Maria, Sara, Siria, Giulia non erano nella cartella: **non letti**.
- ESNsurvey XVI: non risulta pubblicato.

## Cosa è rimasto del lavoro precedente

- Tutto il prototipo a 6 tappe è nel ramo `main` (commit `eb04484`) e nella cartella `archivio/versione-6-tappe/`
  (solo sul Mac, non pubblicata). Niente è stato cancellato.
- `CLAUDE.md` descrive ora il sito nuovo; la versione vecchia è in `archivio/versione-6-tappe/CLAUDE-6-tappe.md`.

## Prossimo passo

1. Filippo legge `docs/DIREZIONE.md`: se non è d'accordo su mappa, quiz o marchio, si torna indietro da `main`.
2. Giro di `docs/DEMO.md` con Live Server, segnando cosa non torna.
3. Se va bene: `git push -u origin rifondazione`, poi unire a `main` per pubblicare.
4. Dati veri: `data/LEGGIMI.md`.
