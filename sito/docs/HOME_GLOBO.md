# Nuova Home: ricerca + globo + percorso (18 novembre 2026)

## A. Cosa non andava nella Home precedente
La Home del ramo `rifondazione` parte dalla frase "chi sei" (università e corso) e porta all'elenco delle mete:
è un altro prodotto rispetto al modello Studcasa (città prima di tutto). Non ha ricerca delle città, non ha
globo, non ha un contesto della destinazione che accompagni le altre pagine.

## B. File nuovi (nessun file esistente è stato cancellato)
| File | A cosa serve |
|---|---|
| `index.html` | La nuova Home. La precedente si conserva come `inizio-studenti.html` |
| `css/home.css` | Stile della Home e della pagina città. **Variabili in cima = palette provvisoria** |
| `js/marchio.js` | Il nome del marchio in un solo punto (per il rebranding) |
| `js/contesto.js` | Città + risposte salvate nel browser; pillola della città in testata |
| `js/globo.js` | Globo 3D su canvas, proiezione ortografica, nessuna libreria |
| `js/home.js` | Ricerca, selezione, scheda città, percorso |
| `destinazione.html`, `js/destinazione.js` | Pagina della città scelta |
| `data/destinazioni.json` | **Unica fonte** per ricerca, marcatori e pagine (5 città, solo fatti reali) |
| `data/terre-punti.json` | Le terre emerse del globo (da generare: vedi E) |

## C. Come aprirla
VS Code → tasto destro su `index.html` → Open with Live Server.
Indirizzi utili: `index.html?citta=malaga` (città già scelta) · `index.html?citta=malaga&percorso=1` (percorso aperto).

## D. Verificato davvero (Chrome automatico, 1440×900 e 390×844)
Caricamento senza errori JavaScript · rotazione automatica (ferma con riduzione del movimento) ·
trascinamento con il mouse · ricerca con suggerimenti, accenti ("malaga"), nomi alternativi ("lisboa", "prague"),
paese ("spagna" → 3 città), frecce + Invio, caso senza risultati · ricerca → il globo vola sulla città ·
clic su un marcatore del globo → ricerca e scheda si aggiornano · pulsanti rapidi · percorso: avanti, indietro,
modifica di una risposta, Esc per uscire · contesto conservato nella pagina città e al ritorno ·
nessun collegamento morto (tutti puntano a pagine esistenti).

**Non verificato**: trascinamento con il dito su un telefono vero (provato solo il tocco simulato), Safari,
lettore di schermo, il globo con le terre emerse (vedi E).

## E. Limiti
- **Le terre emerse non sono ancora nel progetto.** Il globo prova a leggere `data/terre-punti.json`; se manca le
  scarica online da world-atlas (Natural Earth); se è offline mostra solo meridiani e paralleli. Va generato il file
  locale.
- Le 5 città hanno solo dati reali (paese, lingua, valuta, coordinate): niente studenti, alloggi o gruppi.
- Alloggi, Offerte e Strumenti sono segnati "In arrivo" e non sono cliccabili.
- Il percorso non chiede telefono né email e non iscrive a gruppi: non esiste un backend.
- Le pagine vecchie (prima-di-partire, sul-posto…) hanno ancora la loro testata, non la pillola della città.
