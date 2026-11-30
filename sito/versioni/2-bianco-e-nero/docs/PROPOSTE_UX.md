# HANDOVER — Modifiche UX del 19 novembre 2026 e decisioni aperte

## Fatto adesso (interventi circoscritti)
| Cosa | Dove | Perché |
|---|---|---|
| Tolto il box «Sei tornato? Passa il testimone» | `racconti.html` | Non riguarda chi parte. Resta solo una riga in fondo alla pagina per chi è già tornato |
| Checklist vera con barra di avanzamento | `js/checklist.js`, riepilogo del percorso, `mio-erasmus.html`, pagina città | Accompagna lo studente: si aggiorna da sola o con un clic |
| Pagina città come punto d'incontro | `destinazione.html`, `js/destinazione.js` | Come la pagina città di Studcasa: l'essenziale, i racconti, la casa, la guida, il tuo avanzamento |
| Racconti collegati a città, università, corso e periodo | `data/racconti-prova.json`, `js/racconti.js` | Filtri «Come te», «Stessa università», «Stesso periodo», «Tutti» |
| «Ho trovato casa» | `casa.html` | Spunta la voce nella checklist |

Non toccati: navbar, ricerca, globo, percorso guidato (a parte la lista nel riepilogo).

### Come si aggiorna la checklist
| Voce | Come si spunta |
|---|---|
| Scegli la destinazione | Da sola, quando scegli la città |
| Trova casa | Da sola se rispondi «Ho già una sistemazione»; altrimenti a mano o da «Ho trovato casa» |
| Learning Agreement | A mano |
| Leggi 3 esperienze | Da sola: conta i racconti che apri |
| Tessera Sanitaria | A mano |

Cambiando città la lista riparte da zero.

## Da decidere: accesso con email universitaria
**A cosa serve**: salvare i progressi (oggi restano solo in quel browser: se cambi computer o cancelli i dati del browser, si perdono) e firmare i racconti con un profilo riconoscibile.

**Fattibilità**: GitHub Pages ospita solo pagine statiche, quindi serve un servizio esterno (per esempio Supabase o Firebase) per gli account e i dati. Il modo più semplice è il «link magico»: scrivi l'email e ricevi un link per entrare, senza password.

**Cosa verifica davvero l'email universitaria**: che sei uno studente di quella università (es. `@studenti.iulm.it`). **Non** dimostra che hai fatto l'Erasmus a Málaga. Per i racconti si potrebbe chiedere, dopo il rientro, l'email dell'università di destinazione o una conferma a parte.

**Limiti**: alcune università danno email anche agli ex studenti; i domini cambiano da ateneo ad ateneo (servirebbe un elenco); bisogna rispettare il GDPR (informativa, consenso, poter cancellare tutto).

**Proposta a tappe**:
1. Ora: progressi sul dispositivo, detto chiaramente (già fatto).
2. Dopo: account con link magico, solo per salvare i progressi.
3. Poi: profilo verificato per firmare i racconti, con moderazione prima della pubblicazione.

## Da decidere: community della città
| | Gruppo WhatsApp | Chat sul sito |
|---|---|---|
| Costo | Nessuno | Alto (servono account, server e moderazione) |
| Controllo | Fuori dal sito | Nostro |
| Privacy | Il numero di telefono è visibile a tutti | Si può restare anonimi |
| Moderazione | Qualcuno del gruppo, a mano | Strumenti per segnalare e bloccare |
| Rischio | Doppione dei gruppi ESN già esistenti, truffe sulle case | Se è vuota, sembra un sito abbandonato |

**Proposta**: all'inizio niente chat nostra. Nella pagina città mettiamo i link ai gruppi ufficiali già esistenti (ESN, università) con la fonte. Una chat nostra solo quando ci saranno account e abbastanza studenti per città.
