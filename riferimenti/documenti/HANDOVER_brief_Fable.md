# HANDOVER — Brief di rifondazione
*Per Claude Code. Da leggere tutto prima di iniziare. Autore del progetto: Filippo ("Fi2ippo"), studente di UX design.*

---

## Chi sei e cosa consegni

Lavori come **UX/UI designer senior e sviluppatore front-end**. Devi capire HANDOVER e il mondo a cui si rivolge, mettere in dubbio ciò che non regge, poi progettare e costruire il sito. Ogni elemento deve avere una ragione scritta.

**Regola d'oro: alla fine di ogni blocco di lavoro il sito deve funzionare.** Il tempo è limitato e la sessione può interrompersi in qualsiasi momento. Costruisci prima un percorso completo ma essenziale, poi approfondisci. Mai lasciare pagine rotte o a metà.

**A fine lavoro nella cartella devono esserci:**
1. **Il sito HANDOVER**: funzionante, pubblicabile su GitHub Pages, senza server.
2. **`docs/DIREZIONE.md`**: una pagina con la tesi del prodotto. Va scritta presto (blocco 2).
3. **`docs/HANDOVER_ragionamento.md`**: il perché di ogni scelta, scritto man mano. Serve anche per la presentazione al professore.
4. **`data/` + `data/LEGGIMI.md`**: tutti i contenuti in file separati dal codice. Il `LEGGIMI.md` spiega al gruppo come sostituire i dati di prova con quelli veri raccolti col questionario, senza toccare il codice.
5. **`docs/DEMO.md`**: il giro di 3 minuti da fare davanti al professore, clic per clic.
6. **`docs/STATO.md`**: il tuo diario. Cosa è fatto, cosa manca, prossimo passo. Se la sessione si interrompe, riparti da qui.

**Lingua: tutto in italiano** (sito, documenti, commit). Tieni però i testi dell'interfaccia separati dal codice, in modo che la traduzione in inglese, che si farà alla fine, sia semplice.

---

## 1. Fisso e in discussione

**Fisso:**
- il nome **HANDOVER**;
- la missione: aiutare lo studente in mobilità dal momento in cui decide *se e dove* andare fino al ritorno, unendo fonti ufficiali e racconti reali di chi c'è già stato, filtrati per università di partenza e corso di studio;
- il sito è **consultivo**: orienta, ma le pratiche restano a università e segreterie, e non deve mai sembrare un sito ufficiale;
- l'onestà sui dati (sezione 5);
- statico e pubblicabile su GitHub Pages.

**In discussione, tutto il resto**: le 6 tappe, la home, la mappa, il quiz, il marchio del biglietto strappato, palette, caratteri, l'intero sistema visivo.
- Puoi cambiare qualcosa solo con una motivazione scritta, basata sulla ricerca.
- Se tieni qualcosa che esiste già, scrivi anche perché lo tieni.

**Preferenze di Filippo.** Valgono salvo ragioni forti e documentate:
- sfondo bianco;
- il nero si usa solo per il testo;
- niente aria da sito di viaggi né da portale istituzionale;
- non deve sembrare "fatto da un'AI";
- estetica iconica, come i brand giovani e curati (es. Nude Project), coerente con diversità culturale e inclusione;
- essenziale e intuitivo: Filippo **non vuole roba inutile**.

---

## 2. Il mercato: cosa sappiamo già (punto di partenza, verificalo e allargalo)

Questa è una prima ricognizione fatta il 16 novembre 2026. Apri le fonti, controlla che sia ancora vero e cerca altri servizi.

**Studcasa (studcasa.com)** è il concorrente più vicino.
- Si presenta come "la chat di gruppo per andare in exchange" e dichiara circa 29.000 studenti e 290 città.
- Ogni città ha una pagina con una scheda a forma di **biglietto**: punteggio, costo mensile, lingua, università partner. Poi una guida in capitoli, recensioni di studenti (università di partenza → università di arrivo, semestre, voto, quartiere, affitto pagato), punteggi per università, alloggi di partner con codici sconto, offerte a commissione (eSIM, voli, assicurazioni) e il gruppo WhatsApp della città.
- Alle università vende lo slogan "Hand your students a boarding pass, not a PDF", con simulatore dei costi e assistente per il visto.

Falle osservate su Studcasa:
- nessuna informazione sulla convalida degli esami o sul Learning Agreement;
- recensioni e alloggi non si filtrano per università di partenza o per corso;
- le recensioni visibili sono quasi tutte positive, senza un metodo dichiarato;
- prezzi incoerenti tra la guida e gli annunci;
- poco o nulla durante il soggiorno (emergenze, primi giorni) e nulla al rientro (crediti, shock del ritorno);
- modello commerciale poco trasparente.

**Erasmus+ App** (ufficiale, Commissione europea / European University Foundation).
- Inserisci università e facoltà di partenza e vedi le mete possibili; da lì ti candidi, firmi il Learning Agreement online e accedi al supporto linguistico.
- Ha un modulo alloggi con fornitori selezionati, un feed di consigli e racconti di studenti, una lista di cose da fare e i costi medi riportati dagli studenti.
- È strutturata come un percorso "prima, durante, dopo".
- Le recensioni sugli store lamentano problemi di accesso (login che non funziona, ad esempio con SPID).

**Conseguenza importante:** la "mappa delle mete per università e facoltà" e il "percorso a tappe" **esistono già nell'app ufficiale**. HANDOVER non può distinguersi su questo.

**Archivi di racconti delle università** (es. SoleMOVE in Finlandia, i "rapporti di esperienza" delle università tedesche) e siti di recensioni come iAgora.
- Hanno racconti strutturati per università, ma sono sparsi, spesso vecchi, in PDF o nella lingua locale, chiusi dentro ogni ateneo.

**Piattaforme per la casa** (Erasmus Play, Erasmusu, HousingAnywhere, Uniplaces, Spotahome).
- Vivono di commissioni sulle prenotazioni. Le recensioni di Erasmusu su Trustpilot sono molto divise (circa 2,9 su 5).

**Piattaforme "parla con uno studente"** (Unibuddy, The Ambassador Platform).
- Le università le pagano per far parlare i futuri studenti con studenti ambasciatori. Funzionano perché ci si fida dei pari, ma sono strumenti di marketing dell'ateneo.

**Canali informali** (gruppi WhatsApp e Facebook, Instagram ESN, Reddit r/Erasmus).
- Sono dove gli studenti chiedono davvero, ma le informazioni si perdono e non sono verificate.

**Ipotesi sullo spazio libero di HANDOVER (da verificare, non da dare per scontata):**
- quello che è successo davvero a **studenti come te**: stessa università di partenza, stesso corso;
- quali esami sono stati convalidati;
- quanto si spende davvero rispetto alla borsa che riceverai tu;
- i lati negativi detti chiaramente;
- con data e numero di racconti sempre visibili;
- e un giro che si chiude: chi torna passa il testimone a chi parte.

---

## 3. Domande scomode a cui devi rispondere

Rispondi per iscritto in `DIREZIONE.md`. Sono le falle del progetto attuale.

1. Se l'app ufficiale mostra già le mete per università e facoltà, **che cosa aggiunge la nostra mappa?** Serve una mappa, o serve un confronto onesto tra 2–3 mete?
2. Il biglietto strappato e la carta d'imbarco sono già usati da Studcasa e fanno pensare ai viaggi, che Filippo non vuole. **Il simbolo regge o va ripensato?** L'idea del "passaggio del testimone" si può esprimere in modo più proprio?
3. Le 6 tappe ricalcano il "prima, durante, dopo" dell'app ufficiale. **Lo studente ragiona per tappe o per domande?** ("Ce la faccio con i soldi?", "Mi convalidano gli esami?", "Troverò amici?")
4. Il quiz su clima e tempo libero produce un consiglio credibile? **Su quali dati si basa la classifica?** Se non è difendibile, va tolto o trasformato.
5. **Partenza a vuoto:** cosa vede lo studente quando per la sua combinazione università + corso + meta non esiste nessun racconto? Questo succederà spesso, ed è il problema principale di ogni piattaforma di racconti.
6. **Perché uno studente tornato dovrebbe scrivere?** Senza una motivazione vera (riconoscimento, senso, pochissimo sforzo) il giro non si chiude e il prodotto muore.
7. **Fiducia:** come mostri un dato in modo onesto? Con quanti racconti, di quando, la distribuzione invece della sola media, i lati negativi.
8. Durante la mobilità lo studente non ha bisogno di una barra con 6 tappe. **Di cosa ha bisogno davvero nelle prime settimane e nei momenti difficili?**
9. Il rientro: convalida dei crediti e shock del ritorno sono scoperti ovunque. **Come li tratta HANDOVER senza diventare un servizio di psicologia?**
10. Filippo ha chiesto solo desktop, ma gli studenti vivono sul telefono. **Cosa decidi e perché?** La presentazione sarà su desktop.

---

## 4. Come lavorare: blocchi in ordine

**Blocco 0 · Preparazione**
- Leggi tutta la cartella: codice attuale, `CLAUDE.md`, eventuali file di ricerca del gruppo. Ogni ragazza ha approfondito una tappa: Elena, Renee, Maria (il suo file è in spagnolo), Sara, Siria, Giulia.
- Se la cartella è un repository git, fai un commit dello stato attuale e lavora sul branch `rifondazione`. Se non lo è, copia tutto in `_versione-precedente/`. Non cancellare nulla del lavoro di Filippo.
- Crea `docs/` e `docs/STATO.md`.

**Blocco 1 · Ricerca (circa 90 minuti, poi ti fermi)**
- Usa la ricerca web e apri davvero le pagine.
- Cosa cercare: i servizi della sezione 2 più quelli che trovi, compresi quelli per studenti fuorisede e internazionali fuori dall'Europa; le fonti sulla mobilità (ESNsurvey, controllando se la XVI edizione, quella del 2025, è uscita; il rapporto ESU-ESN sulla casa; dati della Commissione europea); la ricerca sull'adattamento (primi mesi, solitudine e senso di appartenenza, shock del rientro).
- Ogni affermazione va con link e anno. Se non verifichi qualcosa, scrivi "non verificato". **Non inventare mai fonti o numeri.**
- Cosa produrre:
  - tabella dei servizi esistenti: cosa fanno, come sono strutturati, dove falliscono;
  - bisogni pratici, emotivi e sociali per ogni momento;
  - 3 profili di studenti, con ogni tratto legato a una fonte;
  - percorso con i punti di dolore.

**Blocco 2 · Direzione (`docs/DIREZIONE.md`, una pagina)**
- La tesi in una frase: per chi, quale problema, perché HANDOVER e non Studcasa o l'app ufficiale.
- Le risposte alle domande della sezione 3.
- La struttura finale del sito.
- 5 principi di design ricavati dalla ricerca.
- **Cosa togli** rispetto a prima, e perché.
- Poi prosegui senza aspettare: Filippo la leggerà e, se non è d'accordo, ti fermerà.

**Blocco 3 · Sistema**
- **Modello dei dati.** È il cuore del prodotto. Città, università, accordo tra due università, corso, esame e sua convalida, racconto, costo, fonte, data di verifica. In formato JSON o CSV dentro `data/`. Fallo combaciare con le domande del questionario del gruppo (in appendice), così le risposte vere entrano nel sito senza toccare il codice.
- **Sistema visivo**: caratteri, colori, griglia, componenti, movimento, voce dei testi, con il perché di ognuno e i riferimenti reali da cui prendi spunto. **Non copiare Studcasa**: niente scheda-biglietto della città, niente gruppi chat, niente offerte.

**Blocco 4 · Percorso completo ed essenziale**
- Ogni pagina della nuova struttura esiste, funziona e si collega alle altre. Il contenuto è minimo ma vero.
- Commit. Da qui in poi il sito è presentabile.

**Blocco 5 · Approfondimento, in ordine di priorità**
- Approfondisci partendo da ciò che la ricerca indica come più importante. Filippo finora aveva come priorità la scelta della meta, la preparazione e i primi tempi sul posto.
- Per ogni pagina, prima di costruirla, scrivi nel documento: **bisogno → problema → come la pagina risponde → contenuti → interazioni → stati (vuoto, primo accesso, nessun racconto, errore) → accessibilità → come capiremmo che funziona.**
- Meglio **poche mete raccontate a fondo** (4–6) che 40 schede vuote. Motiva il numero.
- Commit dopo ogni pagina.

**Blocco 6 · Verifica, autocritica, demo**
- Avvia il sito in locale. Percorri ogni flusso con ciascun profilo, a 1440 px e a 390 px.
- Controlla: nessun errore nella console, nessun link morto, tutto usabile da tastiera, contrasti misurati. Se hai un browser automatizzato disponibile usalo; non installare strumenti pesanti solo per questo.
- Fai una **critica severa**, come un professore di UX all'esame. Scrivila, poi correggi i punti deboli.
- Scrivi `docs/DEMO.md` e il riepilogo finale in `STATO.md`: cosa hai fatto, come aprire il sito, le 3 decisioni più importanti e il loro perché.

---

## 5. Standard di qualità

**Essenziale.**
- Ogni elemento deve guadagnarsi il posto con un bisogno documentato; se non ce l'ha, va tolto.
- Meno pagine e più profonde.
- Una sola azione principale per schermata.
- Niente funzioni che in un sito statico sarebbero finte: niente accesso con account, chat, prenotazioni o marketplace.

**Funziona davvero.**
- Il profilo dello studente (università, corso, date, mete salvate, cose spuntate) si salva nel browser.
- Filtri, confronti e calcoli lavorano sui dati veri del prototipo.
- Il racconto di chi torna si compila e compare nel sito (in locale).
- Nessuna pagina "in costruzione", nessun pulsante che non fa niente.

**Dati onesti.**
- I dati pubblici verificabili si mostrano con fonte, data ed etichetta.
- Tutto il resto è dimostrativo ma credibile, segnalato in modo discreto nell'interfaccia e raccolto in `data/`.
- Ogni numero mostra su quanti racconti si basa e di quando è.
- **Mai un dato inventato presentato come vero.**

**Non "da AI".** Da evitare:
- sfumature viola o blu, effetto vetro;
- emoji come icone, icone decorative ovunque;
- griglie di card tutte uguali;
- la solita apertura con titolo, sottotitolo e due pulsanti;
- testi generici ("Scopri di più", "Il tuo viaggio inizia qui");
- gli stessi angoli arrotondati su tutto, ombre pesanti, testo segnaposto.

Serve un'idea visiva forte e propria. I testi devono parlare come uno studente che c'è già passato: diretti e concreti, mai da ufficio.

**Accessibilità (WCAG 2.2 AA).**
- contrasto almeno 4,5:1;
- tutto usabile da tastiera, con il focus visibile;
- aree cliccabili di almeno 44 px;
- struttura corretta della pagina e testi alternativi;
- rispetto di "riduci movimento";
- lingua impostata sull'italiano.

**Tecnica.**
- HTML, CSS e JavaScript, con dipendenze leggere e motivate.
- Se usi uno strumento di preparazione del codice, il risultato deve girare su GitHub Pages senza server.

---

## 6. `docs/HANDOVER_ragionamento.md`

Si aggiorna man mano. Italiano semplice, frasi brevi, nessun termine tecnico senza spiegazione.

1. Sintesi in una pagina.
2. Ricerca e fonti.
3. Bisogni e profili.
4. Servizi esistenti e spazio di HANDOVER.
5. Struttura: cosa è cambiato rispetto a prima e perché.
6. Sistema visivo e perché.
7. Ogni pagina motivata (lo schema del blocco 5).
8. Cosa è vero e cosa è dimostrativo.
9. Limiti e prossimi passi per il gruppo.
10. Fonti.

---

## 7. Da non fare

- Non pubblicare e non fare push: lo fa Filippo.
- Non cancellare file fuori dal progetto.
- Non chiedere conferme a ogni passo: lavora in autonomia, salvo azioni irreversibili.
- Non scrivere in inglese.
- Non copiare struttura, testi o grafica dei concorrenti.
- Non usare foto di persone reali.

---

## Appendice — Da dove arriva il progetto (contesto, non vincoli)

**Il corso.** Progetto per *Creación y Gestión de Empresas Informativas*, Universidad de Málaga. Gruppo di 7 persone. Approccio internazionale, per tutte le università.

**Problema.** Le informazioni sull'Erasmus sono sparse, generiche (per paese, non per città, università e corso) e spesso vecchie. Gli studenti scelgono per sentito dire o per un'idea di stile di vita che non corrisponde alla realtà (FOMO, aspettativa contro realtà).

**Promessa attuale.** "Quello che avrei voluto sapere prima dell'Erasmus." Il giro: chi torna racconta, chi parte sceglie meglio.

**Struttura attuale.** Una linea in 6 momenti; ognuno entra dal punto in cui si trova:
- 01 Dove posso andare? (mappa delle mete per università e corso)
- 02 Quale fa per me? (quiz)
- 03 Candidatura
- 04 Preparazione (casa, Learning Agreement, borsa: senza un ordine fisso)
- 05 Vivere lì
- 06 Rientro e racconto

In home ogni tappa è descritta anche con una situazione in cui riconoscersi: non ho ancora deciso · ho qualche idea · devo candidarmi · mi hanno preso · sono già lì · sono tornato.

**Fiducia.** Tre etichette: Ufficiale, Verificato (dal gruppo, con data), Esperienza (racconto con università e corso). Pulsante "È cambiato qualcosa?".

**Marchio attuale.** Biglietto strappato in due, sul modello della carta d'imbarco di Apple Wallet: una metà resta a te, l'altra passa a chi parte dopo. Palette: rosso #E8573A, giallo #E3A72F, azzurro #3AA6C9, testo #111114; carattere Inter Tight. Una palette oltremare/zafferano è già stata scartata perché ricordava Ryanair.

**Dati, con le correzioni.**
- *ESNsurvey XV* (raccolta 2023, rapporto pubblicato a novembre 2024, circa 23.000 risposte). Nella scelta della meta contano, in ordine: costo della città, convalida degli esami, lingua delle lezioni, consigli di altri studenti. Problemi segnalati: borsa insufficiente, borsa ricevuta dopo la partenza, fatica a trovare casa, riconoscimento incompleto dei crediti. Verifica le percentuali sul rapporto prima di mostrarle.
- *Truffe sulla casa.* Il dato "1 su 4" viene dal rapporto ESU-ESN sulla casa (2023, indagine di fine 2022, circa 9.000 risposte), non dall'ESNsurvey. Con forti differenze tra paesi: oltre il 38% per chi andava in Italia, il 10% per chi andava in Finlandia.
- *Borse.* **Non esiste una cifra unica.** L'importo mensile dipende dal gruppo di costo del paese di arrivo, ma lo fissa l'agenzia nazionale del paese di **partenza**; in Spagna, dal 2024-25, ogni università lo sceglie dentro una forbice. Le cifre "400 € / 350 €" usate finora sono sbagliate come dato generale: il sito deve chiedere o spiegare questa variabilità, non inventarla.

**Questionario del gruppo** (Google Moduli, 7 lingue). Raccoglie:
- università di partenza, corso, città e università di arrivo, se si è lì o tornati;
- le 3 cose che hanno contato nella scelta, dove si sono trovate le informazioni, cosa si sarebbe voluto sapere prima;
- spesa mensile, quanto copriva la borsa, difficoltà e truffe sulla casa, esami convalidati, se la città era come ce la si aspettava;
- se si rifarebbe la scelta, un consiglio in una frase (con permesso di pubblicarlo in forma anonima).

**Transizioni pensate.** Il contenuto entra dalla direzione del percorso; l'elemento cliccato diventa la pagina successiva; durata 350–450 ms, nel rispetto di "riduci movimento".
