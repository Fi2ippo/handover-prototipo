# HANDOVER — Direzione

*16 novembre 2026. Una pagina. Le fonti [F…] sono in `HANDOVER_ragionamento.md`, sezione 10.*

## La tesi

**Per chi sta scegliendo o preparando l'Erasmus, HANDOVER mostra com'è andata a studenti come lui — stessa università,
stesso corso, stessa meta — su soldi, esami e casa, con ogni racconto contato e datato; l'app ufficiale dice dove puoi
andare, Studcasa ti vende l'arrivo, HANDOVER ti dice come va davvero e non vende niente.**

## Le dieci domande scomode

1. **La mappa.** Non aggiunge niente: l'elenco delle mete per università c'è già nell'app ufficiale [F15]. **Tolta.**
   Al suo posto un elenco delle mete della tua università, e il **confronto onesto tra 2–3 mete**.
2. **Il biglietto.** Non regge: Studcasa usa già scheda-biglietto e "boarding pass" [F14], e parla di viaggi.
   **Ripensato.** Il testimone diventa **un punto**: ogni punto è uno studente che c'è stato. Pieno se è "come te",
   vuoto se è di un altro corso. Il marchio sono due punti: uno pieno (chi è tornato) e uno vuoto (tu, che lo riempirai).
3. **Tappe o domande?** Per scegliere, **domande**: costo, esami e lingua sono i primi tre fattori [F1]. Dopo la
   scelta contano le **scadenze**, quindi tre pagine pratiche in ordine di tempo. Niente barra a 6 tappe.
4. **Il quiz.** Non è difendibile: clima e tempo libero non sono tra i fattori principali [F1] e l'affinità in
   percentuale non poggia su dati. **Tolto.** Lo sostituisce il confronto, dove decide lo studente guardando i fatti.
5. **Nessun racconto.** Il sito lo dice e allarga il cerchio un passo alla volta: *come te* → *stessa meta, altri
   corsi* → *solo dati ufficiali + le domande da fare al tuo ufficio*. La fila di punti resta, vuota. Una meta senza
   racconti è nel prototipo apposta.
6. **Perché scrivere.** Perché il sito gli serve proprio in quel momento (i passi per la convalida), perché bastano
   3 minuti con le stesse domande del questionario, perché vede subito dove finisce il suo punto ("sei il 5° da IULM
   su Lisbona"), e perché il sito gli ricorda quanti racconti ha letto lui prima di partire. I racconti arrivano se
   chiesti al momento giusto (lezione di Abroad101 [F19]).
7. **Fiducia.** Tutti i punti invece della media; quanti e di quali anni; mediana, non media; avviso sotto i 5
   racconti; "cosa avrei voluto sapere" in evidenza; nessun voto in stelle [F13]; tre etichette: *Ufficiale*,
   *Racconti*, *Dimostrativo*.
8. **Durante.** Nelle prime settimane servono tre cose: le scadenze strette (il 42% deve cambiare corsi [F1]), chi
   chiamare, e sapere che l'inizio è il momento più duro per quasi tutti [F9]. Una pagina sola: "Sul posto".
9. **Rientro.** Due parti pratiche (i passi per i crediti; il racconto) e poche righe che dicono che riabituarsi è
   normale [F11] e che parlarne con chi c'è passato aiuta [F12]. Per il resto si rimanda ai servizi dell'università.
   Scrivere il racconto è il nostro modo di "parlarne".
10. **Telefono.** Le pagine si adattano da 390 a 1440 px con lo stesso codice. Costa poco perché il sito è a colonna
    singola con righe, non griglie. La presentazione resta su desktop.

## La struttura

| Pagina | Domanda a cui risponde |
|---|---|
| **Inizio** (`index.html`) | Chi sei? → le mete della tua università, con quanti racconti hanno |
| **Meta** (`meta.html`) | Com'è andata a chi c'è stato? Soldi · Esami · Casa · Aspettative |
| **Confronto** (`confronto.html`) | Tra queste 2–3, quale? |
| **Prima di partire** (`prima-di-partire.html`) | Cosa devo fare, e in che ordine? |
| **Sul posto** (`sul-posto.html`) | Cosa conta nelle prime settimane, e se va storto? |
| **Rientro** (`rientro.html`) | I crediti, e il mio racconto per chi parte dopo |
| **Come leggere i dati** (`metodo.html`) | Posso fidarmi? Cosa è vero e cosa è di prova |

## Cinque principi

1. **Come te, prima di tutto.** Ogni dato parte da chi ha la tua università e il tuo corso; se si allarga, lo dice. [F1: 63% vuole sentire i pari]
2. **Punti, non medie.** Ogni numero mostra tutti i racconti da cui nasce, con quanti sono e di quando. [F13]
3. **Il vuoto si dichiara.** "Nessun racconto" è un'informazione, non un errore da nascondere.
4. **I soldi sono i tuoi.** La borsa cambia per paese e ateneo [F5]: il sito la chiede, non la inventa.
5. **Si orienta, non si sostituisce.** Le pratiche restano all'università; HANDOVER dice cosa chiedere e quando.

## Cosa tolgo, e perché

- **Mappa d'Europa e d3**: duplica l'app ufficiale; rispondeva a "dov'è", non a "come va".
- **Quiz e affinità**: classifica non difendibile.
- **Barra a 6 tappe e pagina "Candidatura"**: la candidatura è una pratica dell'università; i suoi dati utili (posti,
  lingua richiesta) stanno nella testata della meta.
- **Biglietto strappato, vetro liquido, sfumature delle bandiere**: già usati da altri o esclusi dal brief.
- **Voce "Un pasto", etichette tipo "Vivace", clima mese per mese**: nessun bisogno documentato.
- **Pulsanti neri**: il nero resta solo al testo.

## Cosa tengo, e perché

- **Il nome, il giro che si chiude, il filtro università + corso**: sono la tesi.
- **Dato ufficiale accanto a dato raccontato**: era già la regola chiave del progetto.
- **Contenuti in file separati, niente framework**: il gruppo deve poter cambiare i dati senza toccare il codice.
- **Rosso e giallo**: erano nella palette di Filippo; cambia il ruolo (rosso = racconti, giallo = evidenziatore).
- Il lavoro precedente resta intero nel ramo `main` e nella cartella `archivio/`.
