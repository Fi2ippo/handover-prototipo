# STUDCASA | Audit del prodotto e base funzionale per HANDOVER
## Sitemap, funzionalità, modello operativo ed economico — con piano di ricostruzione funzionale del sito

**Versione:** 3.0 — revisione del piano HANDOVER; audit Studcasa derivato dalla ricognizione V2  
**Ricognizione:** 18 novembre 2026  
**Fonte di partenza obbligatoria:** <https://www.studcasa.com/sitemap>  
**Destinazione:** progetto universitario HANDOVER, corso *Creación y Gestión de Empresas Informativas*, Universidad de Málaga  
**Perimetro:** audit di Studcasa, flussi, contenuti, modello economico e **baseline funzionale per ricostruire HANDOVER come sito web**. Design, colori, loghi, componenti grafici e differenziazione competitiva sono **fasi successive, non requisiti attuali**.

> **ATTENZIONE SULLA COMPLETEZZA.** La sitemap HTML di Studcasa risulta indicizzata con **296 città**, ma l'accesso diretto completo alla pagina ha restituito errore/cache miss durante questa ricognizione. Il motore di ricerca permette di leggere in modo affidabile le tre liste di voci (Sections, Exchange tools, Studcasa) e la parte iniziale del catalogo città; le altre città sotto riportate sono integrate *solo* quando compaiono su pagine Paese o pagine città pubblicamente recuperate. **Non affermiamo di aver letto ciascuna delle 296 schede né ricostruiamo URL non osservati**. Le città non coperte sono una lacuna dichiarata nel registro, non un insieme di voci inventate. La pagina HTML di sitemap, inoltre, non è un elenco esaustivo di tutte le route del prodotto: molte pagine operative esistono senza una voce specifica in quell'indice.

**Legenda delle evidenze:** `SITEMAP` = voce presente nell'indice indicizzato; `PAGINA` = contenuto indicizzato su pagina effettiva; `SCREENSHOT` = visibile nei materiali dell'utente; `RICOSTRUZIONE` = inferenza documentata; `BASELINE` = piano di riproduzione funzionale per il progetto; `ND` = non disponibile / non verificato. Le cifre aziendali e i dati di mercato di Studcasa sono dichiarazioni aziendali, non audit indipendenti.

---

> **DECISIONE DI PROGETTO V3.** Azzeriamo nel documento tutte le precedenti ipotesi distintive di HANDOVER (sei fasi, proposta editoriale autonoma, pass originale, nuove navigazioni, MVP centrato sulle sole recensioni, differenziazione per corso/università). **Studcasa è da ora il modello di riferimento per struttura dei servizi, navigazione, flussi, contesti, contenuti e logiche economiche.** Prima puntiamo a un sito web con **parità di comportamento nelle funzioni che decidiamo di riprodurre**; poi discuteremo branding originale e, soltanto dopo aver visto il risultato, la differenziazione. Nessun codice, dato o asset di Studcasa è autorizzato al riutilizzo solo perché il comportamento è osservabile. La modifica riguarda questo documento, **non elimina file o codice del prototipo esistente**.

---

## Indice della versione 3

1. Natura e limiti della sitemap
2. Schede delle quindici voci della sitemap
3. Route e prodotti osservabili oltre la sitemap
4. Inventario di contenuti e oggetti
5. Percorsi utente di Studcasa
6. Modello economico osservato di Studcasa
7. Criticità e limiti delle prove
8. **HANDOVER: nuova baseline di ricostruzione funzionale del sito**
9. Registro geografico verificato
10. Fonti prioritarie della ricognizione
11. Appendice: approfondimenti originali su Studcasa, ripuliti dalle vecchie strategie HANDOVER
12. Vincoli pratici, privacy e proprietà intellettuale
13. Bibliografia estesa e registro delle evidenze

---
## 1. Natura della sitemap e metodo di audit

La [sitemap pubblica](https://www.studcasa.com/sitemap) è una **mappa di navigazione in HTML per esseri umani**, non una documentazione del database, né un inventario XML certo di tutte le route. La sua gerarchia osservabile è:

```text
SITEMAP
├─ Sections [4 voci]
│  ├─ Community
│  ├─ Housing
│  ├─ Deals
│  └─ Exchange tools
├─ Exchange tools [4 voci in evidenza]
│  ├─ Visa Wizard
│  ├─ Must-Have Apps
│  ├─ Weekend Getaways
│  └─ Local Cuisine
├─ Studcasa [7 voci]
│  ├─ What is Studcasa?
│  ├─ Work with Studcasa
│  ├─ Join the Team
│  ├─ Ambassadors
│  ├─ Creators
│  ├─ Alpa chatbot
│  └─ Leave feedback
└─ Cities [296 dichiarate]
   └─ Paese → elenco città (catalogo parzialmente recuperato)
```

**Due osservazioni essenziali:** (1) il fatto che una voce compaia nella sitemap non significa che sia una sezione principale del menu globale; (2) il fatto che una route non sia in sitemap non significa che non esista. Esempi verificati di pagine ulteriori sono Explore, la pagina Paese, la pagina città, università ospitanti, housing guide, housing insights, specifiche offerte partner, Lease Checker, Country Comparator, Cost Simulator, The First Week e education partners. Vedere [SM], [TOOL], [CITY], [UNI], [LEASE].

### 1.1 Conformità delle schede nel dossier

Per ogni voce viene documentato: **ID, collocazione, scopo, compito dello studente, ingresso, dati/filtri, azione, risultato, legame con la destinazione, implicazione economica, fonte e grado di osservazione**. I dati non recuperabili sono `ND`; non sono completati per analogia. Nel registro città la tabella è per nome (una riga per città verificata). Per ogni città non ispezionata, il **template funzionale** è analizzato a livello di tipologia, senza fingere una verifica del contenuto locale.

### 1.2 Indicatori numerici pubblicati, e perché non vanno fusi

| Misura | Valore osservato | Dove | Interpretazione corretta |
|---|---:|---|---|
| Città elencate nella Sitemap | **296** | [SM] | Conteggio dichiarato nell'indice; non equivale a 296 gruppi con uguale attività |
| Copertura promozionale nella home | **290+** | [HOME] | Claim generale aggiornabile |
| Copertura partner commerciali | **226 città / 65 paesi** | [PART] | Cifra di una pagina commerciale diversa; periodo o ambito non precisato |
| Studenti presentati nella pagina partner | **28.125** | [PART] | Claim commerciale, non utenti attivi mensili |
| Group students per singola città | variabile | [HOME], [SPA] | Valori live o aggiornati frequentemente, non confondere con recensioni |
| Recensioni per una città/università | spesso un campione piccolo | [CITY], [UNI] | Non trasformare pochi racconti in un giudizio universale |

La data di consultazione non implica che queste cifre siano state raccolte con lo stesso metodo o nello stesso istante. Anche le traduzioni possono differire o risultare meno recenti.

---
## 2. Audit di ogni voce nelle tre sezioni testuali della sitemap

La matrice qui sotto descrive **tutte le 15 voci non geografiche** che il motore restituisce dall'indice ufficiale. I dettagli sono confermati dagli screenshot e/o da pagine pubbliche collegate quando disponibili; i nomi dei link non permettono da soli di dedurre un form o un processo.

| ID | Gruppo sitemap | Voce | Scopo / risultato | Evidenza |
|---|---|---|---|---|
| SM-01 | Sections | **Community** | Pagina di ingresso verso destinazione e gruppi locali; Gruppo + student lead | https://www.studcasa.com/community |
| SM-02 | Sections | **Housing** | Catalogo degli alloggi per città; Traffico e lead partner | OSSERVATO + INDICIZZATO |
| SM-03 | Sections | **Deals** | Catalogo offerte pertinenti alla città; Referral / sponsorizzazioni, non sempre distinguibili | OSSERVATO + INDICIZZATO |
| SM-04 | Sections | **Exchange tools** | Indice di strumenti e assistenti; Valore e ritenzione; non monetizzazione diretta dimostrata | INDICIZZATO |
| SM-05 | Exchange tools | **Visa Wizard** | Guida condizionata a nazionalità/destinazione; Utilità pratica | INDICIZZATO |
| SM-06 | Exchange tools | **Must-Have Apps** | Checklist di app locali; Utilità e ritorno | OSSERVATO + INDICIZZATO |
| SM-07 | Exchange tools | **Weekend Getaways** | Scoperta viaggi dalla città base; Engagement; link esterni possibili | OSSERVATO + INDICIZZATO |
| SM-08 | Exchange tools | **Local Cuisine** | Esplorazione di cucina locale; Engagement | OSSERVATO + INDICIZZATO |
| SM-09 | Studcasa | **What is Studcasa?** | Proposta di valore e spiegazione funzionamento; Fiducia | INDICIZZATO |
| SM-10 | Studcasa | **Work with Studcasa** | Hub dei programmi di collaborazione; Acquisizione B2B o talent pipeline | INDICIZZATO |
| SM-11 | Studcasa | **Join the Team** | Reclutamento / opportunità di lavoro; Capacità operativa | SITEMAP SOLO NOME |
| SM-12 | Studcasa | **Ambassadors** | Programma di referente per destinazione; Costo / community operations | SITEMAP + DESCRIZIONE WORK |
| SM-13 | Studcasa | **Creators** | Creazione contenuti / KOL / UGC; Acquisizione e produzione contenuti | SITEMAP + DESCRIZIONE WORK |
| SM-14 | Studcasa | **Alpa chatbot** | Assistente conversazionale; Supporto e acquisizione | SITEMAP + OSSERVATO |
| SM-15 | Studcasa | **Leave feedback** | Canale feedback degli utenti; Qualità del prodotto | SITEMAP SOLO NOME |

### SM-01 — Community

**Gruppo nella sitemap:** Sections  
**Scopo:** Pagina di ingresso verso destinazione e gruppi locali  
**Utente e situazione:** Studente prospect  
**Oggetti/controlli osservabili o pubblicati:** Ricerca città, globo con indicatori, inizializzazione onboarding  
**Flusso logico:** Scelta città → periodo → necessità casa → dati contatto → verifica → accesso gruppo  
**Logica di servizio/economica:** Gruppo + student lead  
**Fonte/route:** https://www.studcasa.com/sitemap  
**Stato:** https://www.studcasa.com/community.

### SM-02 — Housing

**Gruppo nella sitemap:** Sections  
**Scopo:** Catalogo degli alloggi per città  
**Utente e situazione:** Studente che cerca alloggio  
**Oggetti/controlli osservabili o pubblicati:** Filtro vicinanza università, quartiere, budget, tipo, durata; schede e partner  
**Flusso logico:** Selezione filtri → lista → partner/annuncio  
**Logica di servizio/economica:** Traffico e lead partner  
**Fonte/route:** https://www.studcasa.com/housing  
**Stato:** OSSERVATO + INDICIZZATO.

### SM-03 — Deals

**Gruppo nella sitemap:** Sections  
**Scopo:** Catalogo offerte pertinenti alla città  
**Utente e situazione:** Studente in preparazione  
**Oggetti/controlli osservabili o pubblicati:** Filtri eSIM, travel, stays, housing, VPN; dettaglio servizio; affiliate disclosure  
**Flusso logico:** Selezione categoria → offerta → esterno  
**Logica di servizio/economica:** Referral / sponsorizzazioni, non sempre distinguibili  
**Fonte/route:** https://www.studcasa.com/deals  
**Stato:** OSSERVATO + INDICIZZATO.

### SM-04 — Exchange tools

**Gruppo nella sitemap:** Sections  
**Scopo:** Indice di strumenti e assistenti  
**Utente e situazione:** Studente prima/dopo arrivo  
**Oggetti/controlli osservabili o pubblicati:** Budget, documenti, app, prima settimana, gite, cucina; alcuni tool dipendono dal Paese  
**Flusso logico:** Selezione strumento → personalizza contesto → risultato  
**Logica di servizio/economica:** Valore e ritenzione; non monetizzazione diretta dimostrata  
**Fonte/route:** https://www.studcasa.com/exchange-tools  
**Stato:** INDICIZZATO.

### SM-05 — Visa Wizard

**Gruppo nella sitemap:** Exchange tools  
**Scopo:** Guida condizionata a nazionalità/destinazione  
**Utente e situazione:** Studente con dubbi sui documenti  
**Oggetti/controlli osservabili o pubblicati:** Raccoglie paese/passaporto e produce checklist contestuale; non sostituisce autorità  
**Flusso logico:** Domande → checklist → fonti istituzionali da confermare  
**Logica di servizio/economica:** Utilità pratica  
**Fonte/route:** https://www.studcasa.com/exchange-tools/visa-wizard  
**Stato:** INDICIZZATO.

### SM-06 — Must-Have Apps

**Gruppo nella sitemap:** Exchange tools  
**Scopo:** Checklist di app locali  
**Utente e situazione:** Studente in partenza  
**Oggetti/controlli osservabili o pubblicati:** Paese/città, categorie comunicazione/trasporto/banca ecc. e lista selezionabile  
**Flusso logico:** Selezione Paese → elenco → spunta / download  
**Logica di servizio/economica:** Utilità e ritorno  
**Fonte/route:** https://www.studcasa.com/exchange-tools/must-have-apps  
**Stato:** OSSERVATO + INDICIZZATO.

### SM-07 — Weekend Getaways

**Gruppo nella sitemap:** Exchange tools  
**Scopo:** Scoperta viaggi dalla città base  
**Utente e situazione:** Studente già sul posto  
**Oggetti/controlli osservabili o pubblicati:** Mappa, durata indicativa, destinazioni e schede descrittive  
**Flusso logico:** Selezione città → viaggi → dettaglio  
**Logica di servizio/economica:** Engagement; link esterni possibili  
**Fonte/route:** https://www.studcasa.com/exchange-tools/weekend-getaways  
**Stato:** OSSERVATO + INDICIZZATO.

### SM-08 — Local Cuisine

**Gruppo nella sitemap:** Exchange tools  
**Scopo:** Esplorazione di cucina locale  
**Utente e situazione:** Studente in loco  
**Oggetti/controlli osservabili o pubblicati:** Menu piatti tipici, orari, note culturali e lista da spuntare  
**Flusso logico:** Paese → piatti → spunta  
**Logica di servizio/economica:** Engagement  
**Fonte/route:** https://www.studcasa.com/exchange-tools/local-cuisine  
**Stato:** OSSERVATO + INDICIZZATO.

### SM-09 — What is Studcasa?

**Gruppo nella sitemap:** Studcasa  
**Scopo:** Proposta di valore e spiegazione funzionamento  
**Utente e situazione:** Studente, partner, ricercatore  
**Oggetti/controlli osservabili o pubblicati:** Problema, chi c’è dietro, come si usa, testimonianze, invito  
**Flusso logico:** Leggere → tornare a discovery/join  
**Logica di servizio/economica:** Fiducia  
**Fonte/route:** https://www.studcasa.com/what-is-studcasa  
**Stato:** INDICIZZATO.

### SM-10 — Work with Studcasa

**Gruppo nella sitemap:** Studcasa  
**Scopo:** Hub dei programmi di collaborazione  
**Utente e situazione:** Imprese, creator, università, studenti  
**Oggetti/controlli osservabili o pubblicati:** Paid Partners; KOL/UGC; Ambassadors; Internships; Education Partners  
**Flusso logico:** Scelta programma → modulo/pagina specifica  
**Logica di servizio/economica:** Acquisizione B2B o talent pipeline  
**Fonte/route:** https://www.studcasa.com/work-with-studcasa  
**Stato:** INDICIZZATO.

### SM-11 — Join the Team

**Gruppo nella sitemap:** Studcasa  
**Scopo:** Reclutamento / opportunità di lavoro  
**Utente e situazione:** Candidati  
**Oggetti/controlli osservabili o pubblicati:** Posizioni e candidatura: dettagli da verificare sulla route corrente  
**Flusso logico:** Consulta opportunità → candidatura  
**Logica di servizio/economica:** Capacità operativa  
**Fonte/route:** https://www.studcasa.com/sitemap  
**Stato:** SITEMAP SOLO NOME.

### SM-12 — Ambassadors

**Gruppo nella sitemap:** Studcasa  
**Scopo:** Programma di referente per destinazione  
**Utente e situazione:** Studenti locali  
**Oggetti/controlli osservabili o pubblicati:** Accoglienza, community, segnalazioni, eventi, benefici  
**Flusso logico:** Informarsi → candidarsi → eventuale selezione  
**Logica di servizio/economica:** Costo / community operations  
**Fonte/route:** https://www.studcasa.com/sitemap  
**Stato:** SITEMAP + DESCRIZIONE WORK.

### SM-13 — Creators

**Gruppo nella sitemap:** Studcasa  
**Scopo:** Creazione contenuti / KOL / UGC  
**Utente e situazione:** Creator  
**Oggetti/controlli osservabili o pubblicati:** Follower e qualità del contenuto; brief, compensi dichiarati  
**Flusso logico:** Informarsi → candidatura → brief  
**Logica di servizio/economica:** Acquisizione e produzione contenuti  
**Fonte/route:** https://www.studcasa.com/sitemap  
**Stato:** SITEMAP + DESCRIZIONE WORK.

### SM-14 — Alpa chatbot

**Gruppo nella sitemap:** Studcasa  
**Scopo:** Assistente conversazionale  
**Utente e situazione:** Visitatori  
**Oggetti/controlli osservabili o pubblicati:** Help, orientamento, chat; implementazione tecnica e qualità non verificate  
**Flusso logico:** Domanda → risposta / passaggio ad altra sezione  
**Logica di servizio/economica:** Supporto e acquisizione  
**Fonte/route:** https://www.studcasa.com/sitemap  
**Stato:** SITEMAP + OSSERVATO.

### SM-15 — Leave feedback

**Gruppo nella sitemap:** Studcasa  
**Scopo:** Canale feedback degli utenti  
**Utente e situazione:** Utenti  
**Oggetti/controlli osservabili o pubblicati:** Raccolta commenti su servizio; route e campi non ispezionati  
**Flusso logico:** Form → invio  
**Logica di servizio/economica:** Qualità del prodotto  
**Fonte/route:** https://www.studcasa.com/sitemap  
**Stato:** SITEMAP SOLO NOME.

### 2.1 Note qualitative trasversali alle quindici voci

- **Community** è un percorso di acquisizione e orientamento: la città è scelta prima dei dati di contatto; lo studente riceve una promessa concreta (gruppo di destinazione).
- **Housing** è una ricerca a faccette, non una guida generica: vicino all'università, quartiere, budget, tipo di sistemazione e durata. La copertura è legata a partner terzi; una lista di annunci non è automaticamente un inventario immobiliare verificato dal team Studcasa.
- **Deals** separa categoria, offerta, partner e benefit. La disclosure affiliazione su diverse pagine Paese impone di non assimilare tutti gli accordi alle sole tariffe sponsor.
- **Exchange tools** è una famiglia di prodotti interattivi: *Visa Wizard* è un questionario, *Must-Have Apps* una checklist, *Weekend Getaways* una mappa/lista, *Local Cuisine* una lista culturale/spuntabile. Il formato segue il compito, non una card generica.
- **What is Studcasa?** lavora sulla fiducia e sulla comprensione della proposta, mentre **Work with** crea più funnel B2B e di recruitment.
- **Join the Team, Ambassadors, Creators e Alpa** hanno ruoli differenti (organizzazione, operazioni community, produzione e assistenza). Non sono sinonimi di un unico onboarding studente.
- **Leave feedback:** la voce esiste ma non possiamo assicurare i campi e i sistemi del form, perché il relativo dettaglio non è stato ispezionato.

---
## 3. Registro di route e prodotti reali *oltre* le voci esplicite della sitemap

La seguente tabella è **fondamentale per non leggere la sitemap come se fosse l'intero prodotto**. I percorsi sono esempi pubblici di pagine di diverso tipo, non un censimento di ogni URL.

| ID | Tipo di pagina | Esempio di route | Informazioni/azioni principali | Rapporto con la sitemap |
|---|---|---|---|---|
| EX-01 | Explore | `/explore` | Regioni (Europe, Asia ecc.) → Paese → città; modalità complementare alla ricerca | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-02 | Country hub | `/spain` | Paese → elenco città → partner/deals → guida nazionale 11 capitoli → tool | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-03 | City hub | `/spain/malaga` | Città → panorama/costi/lingua → casa → guide → recensioni → università → gruppi | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-04 | University review | `/university/korea-university` | Università ospitante → voti, corsi/feedback, campione e periodo → città | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-05 | Housing guide | `/south-korea/seoul/housing-guide` | Storie e procedure per l’alloggio nel contesto di una città | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-06 | Student housing insights | `/student-housing/new-york` | Affitto realmente pagato, zone, n recensioni, errori, con etichette di campione | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-07 | Paid Partners | `/partners` | Tariffe tier / semestre / anno e lead form B2B | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-08 | Education Partners | `/education-partners` | Proposta Free e Campus con servizi e prezzo campus su preventivo | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-09 | Get started | `/get-started` | Onboarding e ingresso nella community locale | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-10 | Lease Checker | `/lease-checker` | Upload contratto, individuazione clausole e rischi, limiti giornalieri dichiarati | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-11 | Country Comparator | `/exchange-tools/country-comparator` | Confronto Paesi con dati sintetici; dettagli UX da verificare in interazione | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-12 | Cost Simulator | `/exchange-tools` | Budget ipotetico: stima costi localizzata; dati e metodo da verificare | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-13 | The First Week | `/exchange-tools` | Checklist/itinerario prima settimana; contenuto disponibile dal catalogo strumenti | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-14 | Tools by city | `/tools/spain/madrid` | Strumenti con contesto persistente city/country | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-15 | Partner singolo | `/it/south-korea/seoul/housing/enkostay-10ac40` | Scheda partner locale verificabile via URL; referral / benefit / sponsor | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-16 | Contact | `/contact` | Contatti distinti per partnerships, supporto e uffici | **non visibile come voce specifica** nelle tre liste della sitemap |
| EX-17 | Versioni lingua | `/it/philippines` | Prefissi lingua /it /es /fr /de; localizzazione dei contenuti e della navigazione | **non visibile come voce specifica** nelle tre liste della sitemap |

### 3.1 Le due grandi tassonomie sovrapposte

**Tassonomia A — Territoriale:** Regione → Paese → Città → Università/guide/alloggi/recensioni/partner. Si vede in `/explore`, nei country hub e nelle city landing. La città non è solo un attributo del contenuto: condiziona la scelta di alloggi, benefici commerciali, norme locali e strumenti.

**Tassonomia B — Per bisogno:** trovare persone → trovare casa → preparare documenti → vivere in città → risparmiare → raccontare la propria esperienza. Si vede nel menu globale e negli strumenti; le singole aree combinano gli stessi dati geografici con interazioni diverse.

Queste tassonomie non devono diventare due database duplicati. Sono **due modi di navigare lo stesso ecosistema**. È una deduzione architetturale, non una descrizione del codice proprietario.

### 3.2 Architettura dei Paesi, vista nelle pagine effettive

La pagina Paese contiene, quando disponibili: numero di città e studenti nel paese, elenco città e numero di studenti per località, mappa/country overview, partner pertinenti e deal con disclosure, **guida nazionale a 11 capitoli**, strumenti localizzati per i viaggiatori e CTA per entrare nel gruppo. Si vedono esempi coerenti in Spagna, Portogallo, Polonia, Norvegia, Svezia, Svizzera e Paesi Bassi. Alcune pagine mostrano sezioni parzialmente diverse quando non sono disponibili partner; un nuovo gruppo non equivale a un gruppo con studenti attivi. [SPA] [POR] [POL] [NO] [SWE] [CH] [NL]

**Indice nazionale pubblicato in Spagna/Polonia (11):** Why go; Student life; Money; Housing; Getting around; Universities; Visas; Food & culture; Best cities; Travel; Insider tips. I capitoli locali nelle city guide possono usare *Neighbourhoods* al posto di *Best cities*: **non trattare le due tassonomie come identiche**.

### 3.3 Architettura della pagina città

È il livello più prezioso. Nella pagina di Málaga e Madrid osserviamo: identità (città, paese, sigla aeroportuale e breve promessa), informazioni sintetiche (spesa indicativa, lingua, valuta, ecc.), collegamenti a gruppo, ricerca casa, esperienze, università, guida e partner. La stessa pagina presenta **recensioni aggregate e individuali**, che riportano anno/semestre, origine/destinazione e a volte importi effettivamente pagati, quartiere, pro e contro. Gli aggregati devono essere letti assieme al numero `n` delle testimonianze. [CITY]

**Pagine correlate che non sono la città:** le singole università ospitanti hanno racconti accademici e conteggi distinti; le *student housing insights* riaggregano informazioni di alloggio per città; le *housing guide* spiegano procedure e quartieri. Una pagina città non deve contenere per forza tutto il testo degli approfondimenti, ma deve collegarli.

### 3.4 Regole di interazione transversali

1. **Persistenza del contesto territoriale**: navigando in Housing, Deals e Tools si mantiene o seleziona la città pertinente. Osservabile via titoli e route contestuali; la persistenza esatta nel client/browser non è ispezionata.
2. **Modali e deep-link**: alcuni strumenti hanno apertura in finestra sovrapposta con possibilità di pagina completa, osservabile negli screenshot; per le interazioni mobile va verificato il corrispettivo su viewport piccola.
3. **Indici e filtri**: la guida ha un sommario; alloggi e deals hanno filtri; gli elenchi lunghi offrono ordinamento o ricerca.
4. **Dati progressivi**: nell'onboarding i dati già scelti diventano chip visibili; la richiesta di contatti compare dopo una promessa esplicita.
5. **Cross-linking**: la stessa città è raggiungibile dalla Home, dall'Explore, dalla pagina Paese e dal risultato di ricerca.
6. **Credibilità**: informazioni di fonte diversa convivono; partnership, recensioni e claim di "verifica" richiedono una lettura cauta.

---
## 4. Inventario dei contenuti: schema riutilizzabile per costruire il sito

| Oggetto informativo | Campi da distinguere | Originatore / aggiornamento | Dove appare | Rischio |
|---|---|---|---|---|
| Regione | nome, paese inclusi, descrizione | redazione/geografia | Explore | classificazione impropria |
| Paese | nome, valuta, lingua, diritto di ingresso, trasporti, città | fonti esterne/redazione | Country hub, tools | norme e prezzi scaduti |
| Città | paese, descrizione, coordinate, costo indicativo, anno | redazione + stime | Home, ricerca, City hub | dati fittizi scambiati per fatti |
| Gruppo studente | città, periodo, regole, accesso, numerosità | operazioni/community | Community, City hub | privacy, gruppi inattivi |
| Università ospitante | nome, città, corsi, campus, lingua | fonte ateneo + recensioni | City hub e scheda università | opinioni trattate come regole accademiche |
| Recensione | persona (con consenso), origini, destinazione, semestre, voti, costi, racconto | ex studente | City, University, Housing insights | sample bias e autenticità |
| Affitto reale riportato | cifra, valuta, periodo, zona, tipologia, n campione | recensione | Housing insights, City | apparente media rappresentativa |
| Annuncio immobiliare | provider, costo, tipologia, foto, periodo, disponibilità, link | partner esterno | Housing | aggiornamento, truffe, commissioni |
| Partner | ragione sociale, settore, città, offerta, stato verifica | azienda/accordi | Country, City, Deals | promozione confusa con raccomandazione |
| Deal | categoria, vantaggio, condizioni, periodo, codice e disclosure | commerciale | Deals e country hub | scadenza, claim ambiguo |
| Guida tematica | tema, paese/città, capitoli, fonti, revisione | redazione/partner/studenti | Guide, Tools e City | informazioni obsolete |
| Tool | input, logica, output, messaggi di cautela, paese | prodotto + redazione | Exchange tools | risultati errati o responsabilità |
| Account/lead | email, telefono, preferenze, consenso, verifiche | studente | Onboarding, community | GDPR e consenso |
| Programma partner | tipo, prezzo, periodo, placement, deliverables, contatto | operazioni B2B | Work with/Partners | confondere listino e vendite |

**Regola di modellazione importante:** città, università, recensione, guida, offerta e contenuto salvato sono entità diverse. Una recensione ha un legame verso una città e potenzialmente un'università; il dato "affitto pagato" deriva dalla recensione. Questo permette più percorsi di scoperta senza moltiplicare le fonti.

---
## 5. Percorsi utenti dettagliati ricostruiti

| Utente/intenzione | Ingresso | Scelte | Risultato atteso | Dipendenze / frizioni |
|---|---|---|---|---|
| Studente che cerca community | Home/Community | città → semestre → casa → contatti → verifica | ingresso gruppo | dati personali; contesto corretto |
| Studente con destinazione nota | Home/Explore | città → paese/città → sezioni locali | capire dove vivrà | localizzazione e profondità contenuti |
| Studente che cerca stanza | Housing | città → filtri → risultati → provider | identificare un alloggio | qualità dell'inventario e aggiornamento |
| Studente che cerca una convenzione | Deals | paese/città → categoria → dettaglio → esterno | beneficiare offerta | condizioni e disclosure |
| Studente che prepara documenti | Exchange tools | nazionale + dest. → wizard | checklist di orientamento | precisione normativa; nessuna sostituzione di consulenza |
| Studente che ha un contratto | Lease checker | paese/città → upload → analisi → domande | segnalare clausole critiche | privacy, limiti giornalieri, errori IA |
| Studente che vuole capire un paese | Country hub | indice capitoli → guida nazionale | contesto e consigli | generalizzazioni su scala nazionale |
| Studente che confronta racconti | City/university | stelle + recensioni → singolo racconto | testimonianza concreta | n piccolo, campioni non rappresentativi |
| Brand commerciale | Work with / Partners | programma → tier/città → contatto commerciale | proposta partnership | tariffa indicativa ≠ contratto |
| International office | Work with/Education | Free o Campus → contatto | servizio agli studenti | prezzo Campus non pubblico |
| Creator / ambassador | Work with | posizione → candidature → eventuali brief/eventi | partecipazione operativa | compensi e responsabilità da confermare |

### 5.1 Onboarding nei sei passaggi fotografati

1. Destinazione.
2. Periodo della mobilità (primavera, autunno, anno, opzione incerta a seconda della versione).
3. Necessità di supporto alloggio.
4. Numero WhatsApp.
5. Nome ed email (in una versione anche alternativa Google).
6. Codice di verifica.

Gli screenshot di giorni differenti mostrano due versioni visive/di copy non perfettamente identiche: **non assumiamo che la UI corrente corrisponda esattamente all'una o all'altra**. Il meccanismo invariato è l'acquisizione progressiva finalizzata a un gruppo reale; alcune interfacce mostrano il globo e il riepilogo delle scelte anche durante i passi.

---
## 6. Modello economico e operatività: schede verificate e classificazione delle entrate

**Non tutte le cinque categorie di Work with Studcasa sono modelli di monetizzazione.** Alcune acquisiscono aziende o scuole, altre sono canali di contenuti e operazioni. La distinzione è necessaria in un business plan.

| Programma | Cliente/partecipante | Scambio di valore | Tipo economico | Dato pubblico / ND |
|---|---|---|---|---|
| **Paid Partners** | Imprese interessate a studenti in un territorio | Visibilità locale contestuale, lead e placement | **Ricavo B2B possibile** | Listino T1–T4 disponibile [PART], ricavi effettivi ND |
| **KOL e UGC** | Creator con o senza community | Contenuti e distribuzione | **Costo di marketing/contenuti** | 60–150 € per brief pagato dichiarato [WORK], ritorno ND |
| **Ambassadors** | Studenti locali | Moderazione, primo incontro, aiuto gruppi | **Costo/operazione e retention** | Budget evento 150 € dichiarato nella pagina [WORK], non salario |
| **Internships** | Tirocinanti | Partnership & social media operations | **Costo/capacità operativa** | durata 4–6 mesi, pagato; importo ND [WORK] |
| **Education Partners** | Università, business school, agenzie | Link per studenti, guide, housing, ambassador, reviews | **Servizio B2U; monetizzazione Campus possibile** | Free e Campus annuale a preventivo [EDU] |

### 6.1 Tabella prezzi Paid Partners — listino, non fatturato

| Tier di città | Posizione nella domanda | EUR / anno / città | EUR / semestre / città | Elemento da non presumere |
|---|---|---:|---:|---|
| T1 · Top demand | 1–25 | 900 | 500 | n contratti venduti ND |
| T2 · High demand | 26–50 | 720 | 400 | n città effettivamente paganti ND |
| T3 · Medium-low demand | 51–75 | 540 | 300 | condizioni fiscali ND |
| T4 · Emerging demand | 76–100 | 450 | 250 | eventuali sconti reali ND |

La pagina Paid Partners specifica anche **pacchetti multi-city** Local (2–5 città), Regional (6–25), Global (25+) e country-wide su richiesta. Le tariffe cambiano con città e periodo, ma il sito non pubblica contratti né conversioni. [PART]

**Distinzione su commissioni:** la pagina *Partners* descrive un placement a tariffa fissa, senza revenue share nel programma; molte landing Paese riportano "may earn a commission" per altri accordi. Queste descrizioni non possono essere fuse in un singolo take rate senza prove; referral storico, affiliazioni e advertising possono coesistere o appartenere a fasi differenti.

### 6.2 Education Partners — ciò che cambia fra Free e Campus

| Servizio | Free | Campus | Evidenza |
|---|---|---|---|
| Accesso guide e strumenti | sì | sì | pagina education |
| Recensioni studenti al rientro | sì, annunciate | sì | pagina education |
| Housing verificato con accordi dedicati | non in proposta Free | sì, dichiarato | pagina education |
| Ambassador sul campus | non incluso | sì, dichiarato | pagina education |
| Welcome event | non incluso | sì, dichiarato | pagina education |
| Integrazione IT necessaria | il sito dichiara no | da verificare per casi specifici | pagina education |
| Prezzo | gratuito | annuale per scuola, **su richiesta** | non inventare listino |

I benefit annunciati da Studcasa sono da trattare come **offerta commerciale**, non come prova che ogni scuola o città li riceva oggi. Alcuni placeholder o note di conferma legale sono stati osservati nella descrizione del programma; non dedurre conformità privacy certificata. [EDU]

### 6.3 Modello di funzionamento economico di insieme (ipotesi, non bilancio)

```text
CONTENUTI + GRUPPI + GUIDE + TOOL
          ↓ valore percepito
STUDENTI → traffico/geolocalizzazione d'interesse
          ↓ segmenti città/periodo
IMPRESE → placement / referral dichiarato → eventuale ricavo Studcasa
SCUOLE → Free o Campus → eventuale canone/servizi
CREATOR + AMBASSADOR + STAFF → acquisizione/manutenzione → costi
```

Non sappiamo: ricavi totali, margini, CAC, LTV, conversion rate, numero contratti attivi, quota di commissioni, cloud/hosting effettivo, accordi formali con WhatsApp/Meta o banche, disponibilità reale nel tempo. Sarebbe scorretto derivarli dal numero di iscritti o dai listini.

---
## 7. Criticità emerse durante il confronto fra sitemap, pagine e screenshot

| ID issue | Osservazione | Perché conta per l'analisi | Accorgimento per un sito con le stesse funzioni |
|---|---|---|---|
| I-01 | Sitemap dichiara 296 città, home 290+, pagina partner 226 | KPI diversi per contesto/aggiornamento | un solo registro unico con definizione KPI |
| I-02 | La sitemap elenca 4 tool, gli indici ne mostrano almeno 6 e alcune route ulteriori | navigazione ≠ inventario totale | content inventory separato da navbar |
| I-03 | Pagina Paese ha guida a 11 capitoli; pagina città può avere indice non identico | tassonomie a livelli diversi | distinguere Country Guide e City Guide |
| I-04 | Alcune country page mostrano demo di tool riferite ad altri paesi | esempi riusati possono sembrare dati locali | etichette «esempio» e verifica delle variabili |
| I-05 | Alcune schede hanno pochissime recensioni ma visualizzano punteggi sintetici | rischio di generalizzare | mostrare campione, periodo e qualità evidenza |
| I-06 | Claims «verificato» sugli alloggi, ma non conosciamo processo audit | possibile ambiguità di garanzia | policy verifiche esplicita o evitare etichetta |
| I-07 | Percorso Community richiede contatti per join, ma consultazione rimane libera | confondere account con lettura | registrazione solo dove indispensabile |
| I-08 | Sponsorizzazioni e referral probabilmente convivono | rischio di modello finanziario sbagliato | tenere ricavi per linee separati |
| I-09 | Numeri per città variano fra pagine e lingue | possibili refresh asincroni | snapshot datato e definizione metrica |
| I-10 | Modal desktop molto ampi | rischio responsive | verificare mobile, non adattare solo con scala |
| I-11 | Prezzi tool e regole visti in pagine di viaggio possono diventare obsoleti | informazione ad alto rischio | fonte originale, data e disclaimer |
| I-12 | Sitemap HTML non permette la verifica diretta di tutte le route con gli strumenti disponibili | rischio di falsa esaustività | flagga singole righe e backlog |

---
## 8. HANDOVER — Nuovo punto di partenza: riprodurre il funzionamento di Studcasa

### 8.1 Decisione: ricominciamo dal prodotto, non dalla differenziazione

**Mandato attuale:** costruire **HANDOVER come sito web** che risponda agli stessi bisogni e segua, per quanto possibile nel progetto universitario, le stesse logiche operative di Studcasa. **Studcasa diventa un riferimento funzionale diretto**, non un concorrente da cui prendere soltanto alcune idee: vogliamo comprendere e implementare una struttura altrettanto integrata, navigabile, coerente e utile.

Di conseguenza, **non portiamo avanti** come requisiti progettuali le decisioni elaborate in precedenza per HANDOVER: divisione rigida nelle sei fasi Erasmus; architettura alternativa «Per te / Esplora / Guide / Pass»; specializzazione preliminare sulle storie degli alumni; posizionamento «trasferimento di conoscenza» come unico centro; quiz o mappa come feature identitaria; branding ticket/notebook/space/altro; tentativi di definire ora un elemento competitivo esclusivo. Questa documentazione resta storicamente esistita, ma **non ha più valore prescrittivo per il nuovo prodotto**. Anche il prototipo HTML già scritto non vincola la nuova sitemap o il nuovo comportamento: potrà essere riusato, riscritto o messo da parte in sede di sviluppo.

**Ordine di lavoro deciso:**

1. Studiare Studcasa in modo sistematico usando questa ricognizione e le schermate.
2. Riprodurne in HANDOVER la **logica del servizio**: ricerca città, contesto persistente, pagine territoriali, risorse, gruppi/contatti se implementabili, onboarding, housing, offerte, strumenti, recensioni e funnel B2B.
3. Ottenere un **primo sito web completo e coerente** per il perimetro del corso; distinguere ciò che funziona davvero da ciò che è una dimostrazione.
4. Solo dopo: progettare **un sistema di branding di HANDOVER originale** (logo, palette, componenti, art direction, voce, microinterazioni), senza copiare gli asset del competitor.
5. Solo dopo aver testato il risultato: decidere **se, dove e come differenziarci** per prodotto, target o modello economico. Nessuna differenza viene inventata come prerequisito.

Questa scelta è una **strategia di progettazione universitaria**, non un'affermazione secondo cui il sito altrui sia liberamente copiabile, né un'affiliazione con Studcasa.

### 8.2 Definizione precisa di «come Studcasa»: comportamento, non codice o contenuti

«Uguale nel funzionamento» significa che un utente possa svolgere **classi di attività equivalenti** e trovare la stessa continuità di contesto, non che si copino componenti pixel per pixel, testi, immagini, marchi, sorgenti, database di recensioni o materiale riservato.

| Livello | Benchmark Studcasa | Cosa ricostruiamo in HANDOVER | Non è dimostrato / non assumere |
|---|---|---|---|
| Architettura | Community, Housing, Deals, Tools; pagine Paese e città | Struttura web equivalente, con navigazione di livello globale e locale | Che il menu della sitemap coincida con tutte le route |
| Scoperta | Ricerca, globo, destinazioni | Ricerca + navigazione geografica + passaggio a città | Necessità di usare la stessa libreria o globo 3D |
| Contesto | Città e periodo accompagnano più servizi | Selezione del luogo conservata attraverso pagine e strumenti | Implementazione interna di Studcasa |
| Onboarding | Domande progressive collegate a community e alloggio | Flusso a step, possibilità di cambiare città e risposte, esito dichiarato | Integrazione reale WhatsApp o sistema login senza sviluppo |
| Community | Gruppi per destinazione e periodo | Punto di accesso contestuale a un gruppo reale **solo se autorizzato e disponibile**; altrimenti percorso demo esplicito | Che esistano gruppi HANDOVER attivi |
| Housing | Catalogo, filtri, annunci/partner, supporto | Area housing con ricerca e filtri, dataset originale o dati partner autorizzati | Annunci aggiornati o verificati senza provider |
| Deals | Catalogo offerte per città/categoria | Catalogo offerte con scheda, partner, beneficio e link, dati reali autorizzati oppure demo | Sconti negoziati o ricavi già esistenti |
| Tools | Controlli, simulatori, guide, liste e mappe | Pagine/strumenti con **interazione appropriata** al compito | Equivalenza legale di strumenti come Visa Wizard / Lease Checker |
| Review | Testimonianze collegate a città/università e dati concreti | Raccolta/lettura di recensioni originali o dichiaratamente dimostrative | Riutilizzo delle recensioni Studcasa senza consenso/licenza |
| Business | Paid Partners, Creator, Ambassador, Internship, Education | Area commerciale di presentazione con programmi e pricing **ipotetico**, distinta dalla ricerca sul listino Studcasa | Contratti, clienti, entrate e prezzi realmente approvati per HANDOVER |

### 8.3 Architettura di riferimento per il primo sito web

La sitemap di riferimento segue **il comportamento e i contenitori del competitor**. I nomi definitivi saranno decisi soltanto nella fase di branding/content design; qui i nomi restano descrittivi.

```text
HANDOVER — SITO WEB (BASELINE FUNZIONALE)
│
├── Home / Community
│   ├── Ricerca destinazione
│   ├── Esplora (mappa/globo o equivalente navigabile)
│   ├── Scelta città
│   ├── Onboarding contestuale: città → periodo → housing → contatto → verifica*
│   └── Esito: gruppo accessibile / interesse registrato / demo esplicita
│
├── Destinazioni [contenuto condiviso con tutte le aree]
│   ├── Regioni / Paesi
│   ├── Pagina Paese
│   └── Pagina Città
│       ├── Panoramica, costi e informazioni essenziali
│       ├── Housing locale
│       ├── Deals locali
│       ├── City Guide / risorse locali
│       ├── Recensioni degli studenti
│       ├── Università
│       └── Accesso a gruppo e strumenti pertinenti
│
├── Housing
│   ├── Risultati per città
│   ├── Filtri: università/zona/budget/tipologia/durata
│   ├── Scheda alloggio o offerta di partner
│   └── Supporto / link esterno (se esiste un partner reale)
│
├── Deals
│   ├── Catalogo per città
│   ├── Filtri per categoria
│   └── Scheda offerta → beneficio → partner → link
│
├── Tools
│   ├── Prima di partire
│   │   ├── Visa Wizard (orientamento e fonti)
│   │   └── Lease Checker (dimostrazione; nessuna garanzia legale)
│   ├── Quando sei lì
│   │   ├── City Guide / Country Guide
│   │   ├── Must-Have Apps (checklist)
│   │   ├── Weekend Getaways (mappa/elenco)
│   │   └── Local Cuisine (lista interattiva)
│   └── Ulteriori tool osservati
│       ├── Cost Simulator
│       ├── Country Comparator
│       └── The First Week
│
├── Recensioni e università [raggiungibili anche dalle città]
│   ├── Recensioni filtrabili
│   ├── Dettaglio esperienza
│   └── Pagina università ospitante
│
├── Work with HANDOVER [area B2B / collaborazioni]
│   ├── Paid Partners
│   ├── Creators / KOL / UGC
│   ├── Ambassadors
│   ├── Internships / Join the Team
│   └── Education Partners: Free / piano Campus ipotetico
│
└── Pagine di servizio
    ├── Chi siamo / Come funziona
    ├── Contatti e feedback
    ├── Informazioni legali / privacy
    └── Eventuale login e verifica solo se necessari

* Il contatto e la verifica vanno attivati realmente solo se esiste una finalità,
  una base adeguata per il trattamento e un backend; nel prototipo si può
  dimostrare il percorso senza raccogliere dati personali.
```

**Regola architetturale principale:** *destinazione* è una variabile di contesto comune, mentre Community, Housing, Deals e Tools sono famiglie di servizi. Il contenuto territoriale non va ricreato quattro volte. Una guida per Madrid, per esempio, deve essere raggiungibile dalla scheda Madrid, dal catalogo Tools e da una ricerca, ma restare **un unico contenuto**.

### 8.4 Inventario di parità funzionale: che cosa deve fare ogni area

Questa tabella è una **checklist di progettazione**, non una dichiarazione che le funzioni HANDOVER siano già disponibili.

| Area | Trigger dell'utente | Input minimo | Output minimo verificabile | Relazione con altre aree | Priorità di costruzione |
|---|---|---|---|---|---|
| Home/discovery | Apertura sito | Nessuno / ricerca | Lista di mete selezionabili | Apre città | Fase A |
| Esplora geografico | Clic area/mappa | Posizione/città | Città selezionata | Aggiorna contesto | Fase A |
| Pagina Paese | Clic Paese | Paese | Catalogo città + guide, se presenti | Apre città | Fase B |
| Pagina città | Scelta destinazione | Città | Panoramica e ingressi a servizi locali | Housing/Deals/Tools/Reviews/Uni | Fase A |
| Context manager | Cambio destinazione | Città/periodo | Contesto visibile, persistente e modificabile | Tutto il sito | Fase A |
| Onboarding | «Join» / «Inizia» | Città/semestre/needs | Riepilogo e stato finale reale o demo | Community, housing | Fase B |
| Community | Accesso gruppo | Città e periodo | Gruppo partner autorizzato o descrizione demo | Onboarding | Fase C |
| Housing | Cerca camera | Città, filtri | Lista filtrabile + dettaglio | Destinazione, offerte | Fase B |
| Housing support | Ho bisogno di aiuto | Città + richiesta | Contatto servizio reale o istruzione demo | Housing | Fase C |
| Deals | Cerca offerte | Città/categoria | Lista + dettaglio + link | Destinazione | Fase B |
| City Guide | Cerca consigli | Città/tema | Indice + capitoli navigabili | Tools, città | Fase B |
| Must-Have Apps | Preparazione pratica | Città/Paese | Checklist interattiva | Tools | Fase B |
| Weekend Getaways | Weekend libero | Città base | Mappa/elenco di viaggi | Tools | Fase C |
| Local Cuisine | Vita locale | Paese/città | Lista di specialità ed elementi selezionabili | Tools | Fase C |
| Visa Wizard | Visto e documenti | Paese/nazionalità | Orientamento + link ufficiali + avvertenze | Tools | Fase C |
| Lease Checker | Controllo preliminare | Testo o dati demo | Informazioni da controllare, non parere legale | Tools, housing | Fase C |
| Cost Simulator / Comparator | Confronto | Città e parametri | Calcolo/confronto con ipotesi esplicite | Tools | Fase C |
| Reviews | Cerca esperienza | Città/università | Lista + dettaglio di testimonianze autorizzate | Città, università | Fase B |
| Università | Contesto accademico | Città/università | Scheda con informazioni e recensioni | Città, reviews | Fase B |
| Work with | Candidato partner | Tipo collaboratore | Programmi, condizioni e contatto | Revenue e operations | Fase B |
| Education Partners | Ufficio internazionale | Ente/università | Piano gratuito/piano a preventivo, come proposta | B2B | Fase C |
| Feedback/contatti | Segnalazione | Testo | Conferma demo o canale reale | Tutto il sito | Fase B |

**Interpretazione delle fasi:** A = nucleo di navigazione; B = primi servizi completi; C = copertura estesa necessaria per avvicinarsi alla breadth di Studcasa. Una voce C non è concettualmente meno importante: richiede semplicemente più dati, integrazioni o manutenzione.

### 8.5 Percorsi modello che il sito deve sostenere

**Percorso 1 — Lo studente conosce già la città:** home → ricerca «Madrid» → pagina città → Housing/Deals/Tools/Reviews → contenuto specifico → ritorno alla pagina città mantenendo il contesto. La città deve restare selezionata anche quando cambia servizio.

**Percorso 2 — Lo studente vuole entrare nella community:** home → città → periodo Erasmus → esigenza alloggio → contatto e identificazione *solo se il flusso è reale e autorizzato* → pagina/gruppo del semestre. Nel prototipo universitario si mostra il comportamento e l'esito demo, senza promettere una community inesistente.

**Percorso 3 — Lo studente cerca casa:** menu Housing → città corrente → filtri → elenco risultati → dettaglio → collegamento al fornitore o messaggio che indica chiaramente un esempio di prototipo. Il filtro università deve operare sul dataset realmente disponibile, non restituire «verificato» senza fondamento.

**Percorso 4 — Lo studente sta organizzando la partenza:** Tools → Prima di partire → selezione di uno strumento → domande o checklist → risposta con fonte e contesto → ritorno a Tools o città.

**Percorso 5 — L'utente cerca informazioni su una città:** città → City Guide → indice → capitolo → collegamento a un altro contenuto pertinente → ritorno senza perdere punto di lettura.

**Percorso 6 — Partner o università:** Work with → selezione categoria (Paid Partner / Creator / Ambassador / Internship / Education) → condizioni, benefici e modalità di candidatura/contatto → modulo o link funzionante, oppure prototipo chiaramente segnalato.

### 8.6 Modello dati minimo per mantenere le relazioni osservate

| Entità | Campi necessari | Relazioni |
|---|---|---|
| `country` | ID, nome, regione, lingue, dati fonte | Contiene città, guide di Paese |
| `city` | ID, Paese, nome, coordinate, descrizione | Housing, guide, recensioni, università, gruppi, offerte |
| `university` | ID, nome, città, coordinate/indirizzo, fonte | Recensioni, filtri housing |
| `student_review` | ID, consenso, città, università, periodo, testi, eventuali spese | City/uni/topic; dati pubblicati con autorizzazione |
| `housing_listing` | ID, città, provider, zona, prezzo, tipo, URL, validità/fonte | Provider, università, filtri |
| `partner` | ID, tipo, riferimenti pubblici, città coperte | Deal, sponsor, education |
| `deal` | ID, partner, città, categoria, beneficio, condizioni, URL | Catalogo Deals e città |
| `guide` | ID, livello Paese/città, temi, capitoli, data revisione | Tools, pagine territoriali |
| `tool` | ID, tipo, contesto richiesto, schema input/output | Tools e città |
| `community_group` | ID, città, periodo, organizzatore, link e validità | Onboarding; pubblicare solo se autorizzato |
| `student_context` | Città, periodo, bisogno housing, preferenze facoltative | Personalizzazione e ripresa della navigazione |
| `commercial_program` | Categoria, destinatario, condizioni, modello tariffario | Work with / B2B |

**Regola:** non presentare un dataset fittizio come una rete reale di studenti, alloggi, partner o opportunità. Le schede demo restano etichettate. Non è necessario usare le stesse tecnologie interne del competitor: questa è una modellazione logica, non un reverse engineering del backend.

### 8.7 Come reinterpretare il modello economico senza inventare un'impresa già attiva

Vogliamo **poter proporre gli stessi canali di sostenibilità** osservati in Studcasa, non affermare di averli già attivati.

| Programma Studcasa | Ruolo nel loro ecosistema | Equivalente progettuale HANDOVER | Dato verificato o da dimostrare |
|---|---|---|---|
| Paid Partners | Placement/sponsorizzazione e servizi per partner locali | Area B2B + inventory di spazi e città + listino simulato | **250–500 €/semestre/città** è un listino Studcasa, **non** una tariffa HANDOVER verificata [S07] |
| Education Partners — Free | Distribuzione/benefici senza canone | Proposta per atenei e uffici internazionali | Presenza del piano Studcasa verificata [S08] |
| Education Partners — Campus | Pacchetto annuale premium | Piano a preventivo, con benefici da specificare | Prezzo Studcasa **non pubblico** [S08] |
| Ambassadors | Presidio locale e community | Programma di referenti per città, da attivare se sostenibile | Compensi/contratti reali non noti |
| Creators/KOL/UGC | Acquisizione pubblico e produzione contenuti | Programma di produzione e promozione | Condizioni da negoziare, non introiti certi |
| Internship | Apporto operativo e recruiting | Percorso di collaborazione solo se legalmente praticabile | Non trattare lavoro gratuito come risorsa infinita |
| Referral/affiliate | Possibili commissioni tramite servizi terzi | Canale opzionale con disclosure | Non sappiamo il tasso o il volume effettivo di Studcasa |

**Distinguere sempre:** programmi di monetizzazione (Paid Partners, Campus, eventuali affiliazioni) e programmi di organizzazione/acquisizione (ambassador, creator, internship), che possono essere **costi**, non entrate. Non trasformare il listino di Studcasa in previsioni di fatturato HANDOVER. Per la relazione universitaria usare scenari esplicitamente ipotetici e mostrare costi di mantenimento e acquisizione contenuti.

### 8.8 Sequenza di lavoro: prima prodotto, poi identità, poi differenziazione

| Fase | Risultato | Criterio di uscita |
|---|---|---|
| **0. Reverse engineering** | Sitemap, pagine-tipo, flussi e benchmark commerciale del presente documento | Ogni sezione chiave ha compito, input, output, dati e fonte |
| **A. Scheletro web** | Navigazione, ricerca, contesto città persistente, pagina Paese/città | Non si perde destinazione al cambio sezione |
| **B. Servizi principali** | Housing, Deals, City Guide, Reviews, University, indice Tools, Work with | Almeno un percorso per servizio è completabile end-to-end con contenuti propri o demo etichettate |
| **C. Servizi avanzati** | Onboarding, checklist, mappe, simulatori, community solo se effettiva, strumenti aggiuntivi | Risultato comprensibile; niente claim ingannevoli su backend, comunità o sicurezza |
| **D. Branding HANDOVER** | Sistema visivo e verbale **originale**, navigazione rifinita, component library | Identità coerente e distinta dagli asset di Studcasa, senza alterare le funzioni validate |
| **E. Differenziazione** | Eventuali nuove funzioni, nuove audience, miglioramenti e strategia propria | Si decide dopo confronto, prototipo funzionante e test utenti |

**Per la consegna del corso:** puntare a una **dimostrazione verticale convincente** (un insieme limitato di città, un esempio completo per famiglia di servizi) **non equivale a dichiarare parità di scala operativa** con Studcasa, che pubblica centinaia di città e richiede accordi e manutenzione non ricreabili in un elaborato universitario. Documentare cosa è implementato, cosa è simulato e cosa è proposto.

### 8.9 Checklist di completamento dell'architettura funzionale

- [ ] Dalla Home raggiungo una città via ricerca e via navigazione geografica.
- [ ] Il Paese e la città selezionati rimangono chiari e modificabili.
- [ ] Housing, Deals e Tools usano la stessa città senza chiedermela di nuovo.
- [ ] La pagina città collega tutti i contenuti territoriali disponibili.
- [ ] Le pagine Paese e città non vengono confuse e riusano i dati comuni.
- [ ] Le guide hanno indice, capitoli e un modo semplice per ritrovare il punto di consultazione.
- [ ] L'onboarding spiega il perché delle domande, permette di tornare indietro e mostra un esito verificabile o demo.
- [ ] Le liste filtrabili funzionano sul dataset presentato.
- [ ] Ogni tool è interattivo in modo coerente con il compito o dichiaratamente dimostrativo.
- [ ] Ogni recensione/annuncio/offerta mostra stato della fonte e natura reale/demo.
- [ ] Ogni programma Work with ha benefici, destinatari, condizioni e contatto (vero o demo).
- [ ] Il sito può essere usato senza account per i contenuti pubblici.
- [ ] I servizi esterni vengono collegati soltanto con URL autorizzati e pertinenti.
- [ ] Non usiamo codice, testi, immagini, marchi, database o testimonial di Studcasa senza diritti.
- [ ] **Non anticipiamo decisioni su branding o differenziazione** prima di disporre di una baseline funzionale.

### 8.10 Stato del progetto precedente

Le vecchie idee e interfacce HANDOVER sono **superate come piano di prodotto**. Questo non è un ordine di cancellazione degli asset presenti nel repository: è un azzeramento **concettuale**. La raccolta di informazioni su Studcasa dei capitoli 1–7, 9–13 e i riferimenti economici **rimane il fondamento documentale**. Non si reintroducono come decisioni operative le vecchie roadmap, sitemap alternative o il vecchio modello di business HANDOVER.

---
## 9. Registro geografico delle città documentate

**Totale pubblicato nella sitemap:** **296**.  
**Voci città che abbiamo potuto leggere e schedare da sitemap indicizzata o country page:** **281** su 62 Paesi/aree.  
**Differenza rispetto al totale dichiarato:** **15** nomi non recuperati/riconciliati in modo affidabile: **NON identificati, NON inventati**.  
Questa differenza non implica che manchino davvero dal prodotto; è una **lacuna del nostro accesso alle fonti**. Per questa ragione il registro non è etichettato come lista completa della sitemap. Le URL di singola città sono riportate solo se documentate.

**Come leggere ogni riga:**

- `S` = nome direttamente osservato nel frammento restituito della sitemap pubblica, fino al Messico.
- `P` = nome osservato nell'elenco della pagina Paese (o sua versione linguistica pubblica), quando il resto della sitemap non era recuperabile.
- `C` = nome verificato da pagina città o dalla home, senza riscontro diretto nell'estratto della sitemap.
- Una città nominata in una guida come alternativa turistica **non** è automaticamente una città inclusa nei gruppi e nella sitemap.

| Paese | N. città schedate | Stato delle evidenze | Fonte primaria consultabile |
|---|---:|---|---|
| Argentina | 3 | `S` | <https://www.studcasa.com/sitemap> |
| Australia | 5 | `S` | <https://www.studcasa.com/sitemap> |
| Austria | 5 | `S` | <https://www.studcasa.com/sitemap> |
| Azerbaijan | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Bahrain | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Belgium | 5 | `S` | <https://www.studcasa.com/sitemap> |
| Bolivia | 2 | `S` | <https://www.studcasa.com/sitemap> |
| Bosnia and Herzegovina | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Brazil | 5 | `S` | <https://www.studcasa.com/sitemap> |
| Cameroon | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Canada | 12 | `S` | <https://www.studcasa.com/sitemap> |
| Chile | 3 | `S` | <https://www.studcasa.com/sitemap> |
| China | 13 | `S` | <https://www.studcasa.com/sitemap> |
| Colombia | 3 | `S` | <https://www.studcasa.com/sitemap> |
| Costa Rica | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Croatia | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Cyprus | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Czech Republic | 4 | `S` | <https://www.studcasa.com/sitemap> |
| Denmark | 2 | `S` | <https://www.studcasa.com/sitemap> |
| Dominican Republic | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Ecuador | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Egypt | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Estonia | 2 | `S` | <https://www.studcasa.com/sitemap> |
| Finland | 7 | `S` | <https://www.studcasa.com/sitemap> |
| France | 14 | `S` | <https://www.studcasa.com/sitemap> |
| Germany | 13 | `S` | <https://www.studcasa.com/sitemap> |
| Ghana | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Greece | 2 | `S` | <https://www.studcasa.com/sitemap> |
| Hong Kong | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Hungary | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Iceland | 1 | `S` | <https://www.studcasa.com/sitemap> |
| India | 4 | `S` | <https://www.studcasa.com/sitemap> |
| Indonesia | 2 | `S` | <https://www.studcasa.com/sitemap> |
| Ireland | 4 | `S` | <https://www.studcasa.com/sitemap> |
| Italy | 21 | `S` | <https://www.studcasa.com/sitemap> |
| Japan | 6 | `S` | <https://www.studcasa.com/sitemap> |
| Kazakhstan | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Latvia | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Lithuania | 3 | `S` | <https://www.studcasa.com/sitemap> |
| Malaysia | 1 | `S` | <https://www.studcasa.com/sitemap> |
| Mexico | 6 | `S` | <https://www.studcasa.com/sitemap> |
| Netherlands | 4 | `P` | <https://www.studcasa.com/netherlands> |
| Norway | 6 | `P` | <https://www.studcasa.com/norway> |
| Poland | 8 | `P` | <https://www.studcasa.com/poland> |
| Portugal | 4 | `P` | <https://www.studcasa.com/portugal> |
| Spain | 25 | `P` | <https://www.studcasa.com/spain> |
| Sweden | 11 | `P` | <https://www.studcasa.com/sweden> |
| Switzerland | 8 | `P` | <https://www.studcasa.com/switzerland> |
| Thailand | 1 | `P` | <https://www.studcasa.com/thailand> |
| Vietnam | 2 | `P` | <https://www.studcasa.com/vietnam> |
| Turkey | 3 | `P` | <https://www.studcasa.com/turkey> |
| Singapore | 1 | `C` | <https://www.studcasa.com/singapore/singapore> |
| South Korea | 5 | `P` | <https://www.studcasa.com/south-korea> |
| United Kingdom | 15 | `P` | <https://www.studcasa.com/united-kingdom> |
| United States | 17 | `P` | <https://www.studcasa.com/united-states> |
| Taiwan | 1 | `C` | <https://www.studcasa.com/> |
| Morocco | 2 | `P` | <https://www.studcasa.com/morocco> |
| Tunisia | 1 | `P` | <https://www.studcasa.com/tunisia> |
| Uruguay | 1 | `C` | <https://www.studcasa.com/> |
| South Africa | 1 | `C` | <https://www.studcasa.com/> |
| Slovenia | 1 | `P` | <https://www.studcasa.com/slovenia> |
| Slovakia | 1 | `C` | <https://www.studcasa.com/> |

### 9.1 Registro analitico per città (una riga = una voce geografica effettivamente letta)

| ID | Paese | Città | Base di evidenza | Link verificato | Analisi standard del nodo |
|---|---|---|---|---|---|
| C001 | Argentina | Buenos Aires | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C002 | Argentina | Cordoba | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C003 | Argentina | Santa Fe | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C004 | Australia | Sydney | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C005 | Australia | Melbourne | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C006 | Australia | Brisbane | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C007 | Australia | Wollongong | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C008 | Australia | Adelaide | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C009 | Austria | Vienna | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C010 | Austria | Graz | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C011 | Austria | Innsbruck | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C012 | Austria | Linz | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C013 | Austria | Salzburg | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C014 | Azerbaijan | Baku | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C015 | Bahrain | Manama | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C016 | Belgium | Brussels | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C017 | Belgium | Antwerpen | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C018 | Belgium | Leuven | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C019 | Belgium | Liege | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C020 | Belgium | Gent | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C021 | Bolivia | La Paz | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C022 | Bolivia | Cochabamba | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C023 | Bosnia and Herzegovina | Sarajevo | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C024 | Brazil | Rio de Janeiro | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C025 | Brazil | Sao Paulo | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C026 | Brazil | Belo Horizonte | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C027 | Brazil | Ribeirao Preto | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C028 | Brazil | Curitiba | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C029 | Cameroon | Yaounde | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C030 | Canada | Montreal | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C031 | Canada | Toronto | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C032 | Canada | Vancouver | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C033 | Canada | Ottawa | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C034 | Canada | Québec City | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C035 | Canada | London (Ontario) | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C036 | Canada | Hamilton | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C037 | Canada | Edmonton | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C038 | Canada | Antigonish | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C039 | Canada | Waterloo (Ontario) | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C040 | Canada | Halifax | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C041 | Canada | St. Catharines | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C042 | Chile | Santiago | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C043 | Chile | Valparaiso / Vina del Mar | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C044 | Chile | Concepción | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C045 | China | Shanghai | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C046 | China | Beijing | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C047 | China | Macau | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C048 | China | Chengdu | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C049 | China | Suzhou | Sitemap indicizzata | <https://www.studcasa.com/china/suzhou> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C050 | China | Hangzhou | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C051 | China | Nanjing | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C052 | China | Guangzhou | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C053 | China | Wuhan | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C054 | China | Shenzhen | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C055 | China | Tianjin | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C056 | China | Hefei | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C057 | China | Zhuhai | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C058 | Colombia | Bogota | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C059 | Colombia | Cali | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C060 | Colombia | Medellin | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C061 | Costa Rica | San Jose | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C062 | Croatia | Zagreb | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C063 | Cyprus | Nicosia | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C064 | Czech Republic | Prague | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C065 | Czech Republic | Brno | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C066 | Czech Republic | Ostrava | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C067 | Czech Republic | Olomouc | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C068 | Denmark | Copenhagen | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C069 | Denmark | Odense | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C070 | Dominican Republic | Santo Domingo | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C071 | Ecuador | Quito | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C072 | Egypt | Cairo | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C073 | Estonia | Tallinn | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C074 | Estonia | Tartu | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C075 | Finland | Helsinki | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C076 | Finland | Jyvaskyla | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C077 | Finland | Turku | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C078 | Finland | Vaasa | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C079 | Finland | Oulu | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C080 | Finland | Kuopio | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C081 | Finland | Tampere | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C082 | France | Paris | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C083 | France | Lyon | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C084 | France | Lille | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C085 | France | Montpellier | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C086 | France | Toulouse | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C087 | France | Grenoble | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C088 | France | Rennes | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C089 | France | Aix-en-Provence | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C090 | France | Bordeaux | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C091 | France | Marseille | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C092 | France | Nice | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C093 | France | Reims | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C094 | France | Rouen | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C095 | France | Strasbourg | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C096 | Germany | Berlin | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C097 | Germany | Munich | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C098 | Germany | Frankfurt | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C099 | Germany | Cologne | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C100 | Germany | Dortmund | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C101 | Germany | Pforzheim | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C102 | Germany | Valendar | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C103 | Germany | Aachen | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C104 | Germany | Hamburg | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C105 | Germany | Leipzig | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C106 | Germany | Nuremberg | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C107 | Germany | Stuttgart | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C108 | Germany | Tübingen | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C109 | Ghana | Accra | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C110 | Greece | Athens | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C111 | Greece | Thessaloniki | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C112 | Hong Kong | Hong Kong | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C113 | Hungary | Budapest | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C114 | Iceland | Reykjavik | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C115 | India | Mumbai | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C116 | India | Bangalore | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C117 | India | Chennai | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C118 | India | Pune | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C119 | Indonesia | Jakarta | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C120 | Indonesia | Bandung | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C121 | Ireland | Dublin | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C122 | Ireland | Maynooth | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C123 | Ireland | Limerick | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C124 | Ireland | Galway | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C125 | Italy | Milan | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C126 | Italy | Rome | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C127 | Italy | Bologna | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C128 | Italy | Turin | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C129 | Italy | Padova | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C130 | Italy | Naples | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C131 | Italy | Trento | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C132 | Italy | Parma | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C133 | Italy | Bari | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C134 | Italy | Castellanza | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C135 | Italy | Bergamo | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C136 | Italy | Lecce | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C137 | Italy | Cagliari | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C138 | Italy | Florence | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C139 | Italy | Genoa | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C140 | Italy | Modena | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C141 | Italy | Pavia | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C142 | Italy | Pisa | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C143 | Italy | Rimini | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C144 | Italy | Venice | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C145 | Italy | Verona | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C146 | Japan | Tokyo | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C147 | Japan | Kyoto | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C148 | Japan | Nagoya | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C149 | Japan | Beppu | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C150 | Japan | Fukuoka | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C151 | Japan | Kobe | Sitemap indicizzata | <https://www.studcasa.com/japan/kobe> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C152 | Kazakhstan | Almaty | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C153 | Latvia | Riga | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C154 | Lithuania | Vilnius | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C155 | Lithuania | Kaunas | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C156 | Lithuania | Klaipėda | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C157 | Malaysia | Kuala Lumpur | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C158 | Mexico | Mexico City | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C159 | Mexico | Monterrey | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C160 | Mexico | Guadalajara | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C161 | Mexico | Puebla | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C162 | Mexico | Queretaro | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C163 | Mexico | Leon | Sitemap indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C164 | Netherlands | Amsterdam | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C165 | Netherlands | Groningen | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C166 | Netherlands | Maastricht | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C167 | Netherlands | Breukelen | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C168 | Norway | Oslo | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C169 | Norway | Bergen | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C170 | Norway | Kristiansand | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C171 | Norway | Lillehammer | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C172 | Norway | Molde | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C173 | Norway | Trondheim | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C174 | Poland | Warsaw | Pagina Paese indicizzata | <https://www.studcasa.com/poland/warsaw> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C175 | Poland | Krakow | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C176 | Poland | Wroclaw | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C177 | Poland | Poznan | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C178 | Poland | Lodz | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C179 | Poland | Gdańsk | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C180 | Poland | Lublin | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C181 | Poland | Szczecin | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C182 | Portugal | Lisbon | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C183 | Portugal | Porto | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C184 | Portugal | Braga | Pagina Paese indicizzata | <https://www.studcasa.com/portugal/braga> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C185 | Portugal | Coimbra | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C186 | Spain | Madrid | Pagina Paese indicizzata | <https://www.studcasa.com/spain/madrid> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C187 | Spain | Barcelona | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C188 | Spain | Valencia | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C189 | Spain | Seville | Pagina Paese indicizzata | <https://www.studcasa.com/spain/seville> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C190 | Spain | Malaga | Pagina Paese indicizzata | <https://www.studcasa.com/spain/malaga> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C191 | Spain | Bilbao | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C192 | Spain | Cordoba | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C193 | Spain | Granada | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C194 | Spain | Pamplona | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C195 | Spain | Oviedo | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C196 | Spain | San Sebastian | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C197 | Spain | Murcia | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C198 | Spain | A Coruna | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C199 | Spain | Alcalá de Henares | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C200 | Spain | Alicante | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C201 | Spain | Cadiz | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C202 | Spain | Castelló de la Plana | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C203 | Spain | Huelva | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C204 | Spain | Jaén | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C205 | Spain | Las Palmas de Gran Canaria | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C206 | Spain | Palma | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C207 | Spain | Salamanca | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C208 | Spain | Santander | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C209 | Spain | Valladolid | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C210 | Spain | Zaragoza | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C211 | Sweden | Stockholm | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C212 | Sweden | Uppsala | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C213 | Sweden | Lund | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C214 | Sweden | Vasteras | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C215 | Sweden | Jonkoping | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C216 | Sweden | Skovde | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C217 | Sweden | Kalmar | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C218 | Sweden | Gothenburg | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C219 | Sweden | Karlskrona | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C220 | Sweden | Trollhättan | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C221 | Sweden | Umeå | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C222 | Switzerland | Zurich | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C223 | Switzerland | Lausanne | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C224 | Switzerland | Geneva | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C225 | Switzerland | St Gallen | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C226 | Switzerland | Bern | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C227 | Switzerland | Basel | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C228 | Switzerland | Winterthur | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C229 | Switzerland | Olten | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C230 | Thailand | Bangkok | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C231 | Vietnam | Hanoi | Pagina Paese indicizzata | <https://www.studcasa.com/vietnam/hanoi> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C232 | Vietnam | Ho Chi Minh City | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C233 | Turkey | Ankara | Pagina Paese indicizzata | <https://www.studcasa.com/turkey/ankara> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C234 | Turkey | Istanbul | Pagina Paese indicizzata | <https://www.studcasa.com/turkey/istanbul> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C235 | Turkey | Izmir | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C236 | Singapore | Singapore | Pagina città/home verificata | <https://www.studcasa.com/singapore/singapore> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C237 | South Korea | Seoul | Pagina Paese indicizzata | <https://www.studcasa.com/south-korea/seoul> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C238 | South Korea | Daejeon | Pagina Paese indicizzata | <https://www.studcasa.com/south-korea/daejeon> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C239 | South Korea | Suwon | Pagina Paese indicizzata | <https://www.studcasa.com/south-korea/suwon> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C240 | South Korea | Daegu | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C241 | South Korea | Incheon | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C242 | United Kingdom | London | Pagina Paese indicizzata | <https://www.studcasa.com/united-kingdom/london> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C243 | United Kingdom | Glasgow | Pagina Paese indicizzata | <https://www.studcasa.com/united-kingdom/glasgow> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C244 | United Kingdom | Nottingham | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C245 | United Kingdom | Edinburgh | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C246 | United Kingdom | Manchester | Pagina Paese indicizzata | <https://www.studcasa.com/united-kingdom/manchester> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C247 | United Kingdom | Belfast | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C248 | United Kingdom | Cardiff (Wales) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C249 | United Kingdom | Newcastle | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C250 | United Kingdom | Sheffield | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C251 | United Kingdom | Lancaster | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C252 | United Kingdom | Durham | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C253 | United Kingdom | Hatfield | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C254 | United Kingdom | Guildford | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C255 | United Kingdom | Sunderland | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C256 | United Kingdom | Coventry | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C257 | United States | New York | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C258 | United States | Los Angeles | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C259 | United States | Boston | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C260 | United States | San Diego | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C261 | United States | Miami | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C262 | United States | Bloomington | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C263 | United States | Raleigh | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C264 | United States | Columbia (South Carolina) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C265 | United States | New Orleans (Louisiana) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C266 | United States | Blacksburg (VA) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C267 | United States | Buffalo (NY) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C268 | United States | Charleston (SC) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C269 | United States | Fort Lauderdale (Florida) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C270 | United States | Orlando | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C271 | United States | Philadelphia (PA) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C272 | United States | El Paso (TX) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C273 | United States | Wilmington (North Carolina) | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C274 | Taiwan | Taipei | Pagina città/home verificata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C275 | Morocco | Casablanca | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C276 | Morocco | Rabat | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C277 | Tunisia | Tunis | Pagina Paese indicizzata | ND: percorso singolo non letto | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C278 | Uruguay | Montevideo | Pagina città/home verificata | <https://www.studcasa.com/uruguay/montevideo> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C279 | South Africa | Cape Town | Pagina città/home verificata | <https://www.studcasa.com/it/south-africa/cape-town> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C280 | Slovenia | Ljubljana | Pagina Paese indicizzata | <https://www.studcasa.com/slovenia/ljubljana> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |
| C281 | Slovakia | Bratislava | Pagina città/home verificata | <https://www.studcasa.com/slovakia/bratislava> | nodo city: contenuti pertinenti a città; profondità del singolo nodo **non** verificata |

### 9.2 Cosa significa «analizzare ogni città» a livello architetturale

Per ciascuna città il **posto nella tassonomia** è `Paese → Città`. Non si può dedurre, dalla sola esistenza nel catalogo, che la città abbia effettivamente alloggi verificati, un numero minimo di studenti, guide originali, recensioni o partner. Gli attributi da controllare quando si apre una scheda sono: route e lingua, modalità di ingresso, quantità delle recensioni e loro periodi, università collegate, dati economici, appartamenti/partner disponibili, call-to-action gruppo, eventuali tool locali, fonti, data ultimo aggiornamento. **Questa check-list è il protocollo per le 296 verifiche individuali, non il risultato fittizio di averle già svolte.**

### 9.3 Esempi controllati del modello città (per profondità)

| Città/route | Elementi pubblici distintivi | Tipo di prova | Limite |
|---|---|---|---|
| Málaga `/spain/malaga` | pagina città, housing, deals, city guide, reviews, università; campione di recensioni e affitti espliciti | screenshot + pagina indicizzata | campione piccolo, valori tempo-variabili |
| Madrid `/spain/madrid` | contesto persistente su tools, housing, deals, guide, recensioni | screenshot + pagina indicizzata | offerte e listing dinamici |
| Seoul `/south-korea/seoul` | city + housing guide, università e partner specifici | pagine indicizzate | non confondere verified partner con garanzia universale |
| Singapore `/singapore/singapore` | pagina città, partner local, recensioni università | pagina indicizzata | recensioni universitarie per n ridotto |
| Londra `/united-kingdom/london` | pagina città, housing e riferimenti al gruppo | pagina indicizzata | prezzo locale non trasferibile ad altri |
| Suzhou `/china/suzhou` | testimonianze ospitanti e partner locali | pagina indicizzata | audit partner non accessibile |

---
## 10. Bibliografia prioritaria per il nuovo audit

**Fonti istituzionali e pagina index:**
- **[SM]** <https://www.studcasa.com/sitemap>
- **[HOME]** <https://www.studcasa.com/>
- **[EXP]** <https://www.studcasa.com/explore>
- **[CITY]** <https://www.studcasa.com/spain/malaga>
- **[SPA]** <https://www.studcasa.com/spain>
- **[POL]** <https://www.studcasa.com/poland>
- **[POR]** <https://www.studcasa.com/portugal>
- **[SWE]** <https://www.studcasa.com/sweden>
- **[CH]** <https://www.studcasa.com/switzerland>
- **[NL]** <https://www.studcasa.com/netherlands>
- **[NO]** <https://www.studcasa.com/norway>
- **[GB]** <https://www.studcasa.com/de/united-kingdom>
- **[US]** <https://www.studcasa.com/fr/united-states>
- **[KR]** <https://www.studcasa.com/de/south-korea>
- **[VN]** <https://www.studcasa.com/vietnam>
- **[MA]** <https://www.studcasa.com/morocco>
- **[TN]** <https://www.studcasa.com/tunisia>
- **[UY]** <https://www.studcasa.com/uruguay/montevideo>
- **[ZA]** <https://www.studcasa.com/it/south-africa/cape-town>
- **[SI]** <https://www.studcasa.com/slovenia/ljubljana>
- **[SK]** <https://www.studcasa.com/slovakia/bratislava>
- **[TH]** <https://www.studcasa.com/thailand>
- **[WORK]** <https://www.studcasa.com/work-with-studcasa>
- **[PART]** <https://www.studcasa.com/partners>
- **[EDU]** <https://www.studcasa.com/education-partners>
- **[TOOL]** <https://www.studcasa.com/exchange-tools>
- **[TOOL_CITY]** <https://www.studcasa.com/tools/spain/madrid>
- **[LEASE]** <https://www.studcasa.com/lease-checker?city=istanbul&country=turkey>
- **[UNI]** <https://www.studcasa.com/university/korea-university>
- **[HOUSING]** <https://www.studcasa.com/student-housing/new-york>
- **[GUIDE]** <https://www.studcasa.com/south-korea/seoul/housing-guide>

**Materiali di osservazione diretta:** serie di schermate Studcasa del 16/11/2026 (Málaga, reviews, ticket, onboarding) e del 18/11/2026 (home/globo, onboarding di Madrid, housing, deals, tools, modali, libro, app, viaggi e cucina), fornite nel progetto. In esse alcuni testi possono essere rimasti invariati mentre l'interfaccia live cambia. Lo screenshot non dimostra i dati server o i tassi di conversione.

**Riferimenti contestuali conservati nel dossier originale:** LinkedIn dei fondatori, Reddit, testimonianze esterne, report ESNsurvey ed Erasmus+ UE. Il dossier del 18/11/2026 viene conservato integralmente nella parte seguente come registro di ricerca storico, non come conferma automatica di ogni dato attuale.

---

## 11. Appendice A — Approfondimenti Studcasa dalla ricerca precedente

Questa appendice conserva l'analisi estesa di **Studcasa**: posizionamento, storia, strumenti, tipologie di pagina, contenuti, funnel, operatività, canali economici e rischi. **Non contiene più il precedente piano strategico HANDOVER**, che è stato sostituito integralmente dal capitolo 8. Le classificazioni originali delle evidenze rimangono valide, con priorità alla ricognizione più puntuale della sitemap nei capitoli 1–7. Alcuni dati e strumenti possono essere cambiati dopo la ricognizione del 18 novembre 2026.

### A.01 — Metodo, attendibilità e limiti

#### A.01.1 — Materiali utilizzati

- **Fonte primaria, prodotto:** home Studcasa, *What is Studcasa*, esplorazione delle destinazioni, pagine città e Paese, pagine università, housing, tools, partnership, *Work with Studcasa*, education partners, recensioni e guide specifiche. Le fonti sono elencate in fondo con URL esatti [S01]–[S24].
- **Fonte primaria, osservazione:** le schermate del sito condivise dall'utente, tra cui il globo interattivo, i passaggi dell'onboarding per Madrid, Housing, Deals, Tools e i modali dedicati ad app, guide, gite e cucina. La documentazione delle schermate risale al **18/11/2026**; quelle della pagina Málaga e dell'onboarding precedente al **16/11/2026**. Sono screenshot di interfaccia, **non prove del funzionamento del back-end**.
- **Dichiarazioni dei fondatori e dell'azienda:** post LinkedIn e pagine ufficiali: utili per comprendere intenzioni, storia e ipotesi di ricavo, ma da distinguere da risultati finanziari controllati [S14]–[S17].
- **Evidenza esterna:** commenti su Reddit e testimonianze di un'organizzazione partner, con note sui limiti di rappresentatività [S18]–[S21].
- **Materiale un sito analogo:** `un sito analogo x chat.md`, `README.md` e file del prototipo HTML/CSS/JS allegati al progetto. Tutti i dati del prototipo corrente sono dichiarati **fittizi** [H01]–[H02].
- **Fonti di contesto:** ESNsurvey XV ed Erasmus+ della Commissione europea [E01]–[E03].

#### A.01.2 — Legenda del livello di evidenza

| Etichetta | Significato | Esempio |
|---|---|---|
| **[OSSERVATO]** | Visibile negli screenshot o nelle pagine del prodotto | Filtri di ricerca per alloggi |
| **[DICHIARATO]** | Scritto da Studcasa o dai suoi fondatori, senza verifica indipendente | Numero di studenti, impression social |
| **[ESTERNO]** | Riscontro proveniente da altra persona/organizzazione | Commento pubblico su Reddit |
| **[INFERENZA]** | Ricostruzione plausibile, non prova dell'implementazione | Possibile database condiviso tra pagine |
| **[PROPOSTA]** | Scelta progettuale nuova per un sito analogo | Tassonomia e sito riprogettati |
| **[SCENARIO]** | Esempio di economia simulata, non ricavo reale | Sponsorizzazioni ipotetiche per il prototipo |

#### A.01.3 — Problemi di coerenza fra le fonti

Non bisogna cancellarli: **sono parte dell'analisi**.

1. Il sito presenta in vari punti **25.000+, 28.000+ o 28.125 studenti**, e **220+, 226, 290+ o 300+ città**. Sono cifre di marketing e/o rilevazioni di pagine aggiornate in momenti diversi; non necessariamente la stessa metrica. La pagina *Partners* riporta esplicitamente 28.125 studenti, 65 Paesi e 226 città in un suo prospetto geografico; *Work with Studcasa* parla di 28.000+ studenti e 300+ città. **Non trattarle come un'unica serie storica controllata** [S01][S07][S09].
2. La comunicazione recente promette **accesso gratuito agli studenti** e non richiede un account per la consultazione, ma i flussi di ingresso nella community possono chiedere **numero WhatsApp, nome, email e codice di verifica**. «Senza sign-up» è una promessa di marketing che non equivale a «nessun dato personale raccolto» [S01][S02]; vedi screenshot onboarding.
3. La pagina dedicata ai partner dice che i **pacchetti pubblicitari** non prendono commissioni sulle conversioni, mentre diverse pagine locali dichiarano che Studcasa **può guadagnare commissioni** su alcuni deal e un fondatore racconta un precedente modello di referral immobiliare. Le tre affermazioni possono riferirsi a **prodotti, contratti o periodi differenti**; senza contratti non possiamo riconciliarle completamente [S07][S15][S22].
4. Il materiale «Education Partners» contiene ancora avvisi **«to confirm»** relativi a questioni legali/privacy. Non li presenteremo come conformità GDPR certificata [S08].
5. Il percorso commerciale e i nomi/ruoli delle persone sono cambiati nel tempo. Per la storia useremo date e fonti, evitando di attribuire un ruolo presente a un fondatore soltanto per un suo post del 2025 [S02][S14].

**Conclusione metodologica:** sappiamo ricostruire con precisione l'offerta, i contenuti, molte interazioni e i prezzi di listino; **non sappiamo** il fatturato, i margini, le conversioni, i contratti effettivi, il codice del sistema, la copertura reale dei controlli sugli alloggi o la retention.

---

### A.02 — Sintesi esecutiva

**Che cos'è Studcasa.** Una piattaforma web rivolta agli studenti in mobilità internazionale che organizza servizi e contenuti attorno alla **città di destinazione**. La promessa è arrivare in una nuova città con contatti, alloggi e indicazioni pratiche, attraverso gruppi WhatsApp, racconti di ex studenti, guide, risorse e accordi con partner [S01][S02].

**Come è strutturata.** La navigazione pubblica osservata nelle schermate distingue **Community, Housing, Deals e Tools**. Al di sotto esistono città, università, recensioni, guide, strumenti di confronto e pagine partner; la stessa città mantiene la pertinenza delle diverse sezioni. È quindi una **piattaforma city-centric**, non una sequenza obbligatoria di fasi amministrative.

**Come acquisisce gli studenti.** Home con domanda sulla destinazione e globo/mappa; ricerca immediata; contenuti pubblici senza blocco iniziale; invito ad accedere al gruppo della destinazione tramite onboarding progressivo. Il valore promesso dall'onboarding è la community effettiva, non la creazione di un profilo fine a sé stesso.

**Come rende utili le informazioni.** Cambia forma a seconda del compito: filtri per gli alloggi, offerte comparabili, guida con capitoli, checklist di app, procedure guidate per visti, mini-itinerari e contenuti gastronomici interattivi. Le testimonianze sono legate a città/università e spesso includono dati concreti su affitti e vita quotidiana.

**Come può generare ricavi.** L'offerta pubblica include **Paid Partners** con prezzi espliciti per città e periodo, **Education Partners** con piano Free e Campus su preventivo, possibili accordi di referral/affiliazione e attività commerciali. **UGC/KOL, Ambassadors e Internship non sono automaticamente ricavi:** sono anche meccanismi di acquisizione, produzione di contenuti e costi operativi. La pagina *Work with Studcasa* distingue **cinque** piste, non quattro: Paid Partners, KOL & UGC, Ambassadors, Internships, Education Partners [S06].


---

### A.03 — Identità del prodotto, target e problema

#### A.03.1 — Proposta di valore di Studcasa

Studcasa si descrive, in sostanza, come un accompagnamento amichevole che mette lo studente in contatto con persone e informazioni utili **prima** dell'arrivo: futuro gruppo, esperienze degli alumni, casa, strumenti e guide. La pagina *What is Studcasa* sintetizza il processo in **scegli città → entra nel gruppo → preparati e arriva con informazioni** [S02].

Da osservare: l'obiettivo commerciale ha due lati. Allo studente si offre un'esperienza gratuita e focalizzata; ai partner si offre accesso a un pubblico **già intenzionato a trasferirsi in una città**, per il quale alloggi, SIM, banche e altri servizi sono immediatamente pertinenti [S07].

#### A.03.2 — Target diretto

- Studenti Erasmus+ e di programmi di scambio bilaterale.
- Studenti internazionali che si trasferiscono per un semestre o per l'anno accademico.
- In alcune pagine, persone in mobilità per studio o tirocinio.
- Studenti **prima dell'arrivo**, il momento di maggior bisogno e intenzione di ricerca.
- Studenti **già in loco**, che possono usare community, guide, app e suggerimenti locali.
- Ex studenti, preziosi come produttori di testimonianze e dati.

#### A.03.3 — Attori indiretti

| Attore | Cosa vuole | Che cosa Studcasa offre o promette |
|---|---|---|
| Ufficio internazionale | Meno richieste ripetitive, studenti informati | Accesso alle risorse, eventuale piano Campus |
| Università ospitante | Supportare gli incoming | Guide locali, ambassador, risorse |
| Fornitore di alloggi | Raggiungere chi deve affittare per pochi mesi | Visibilità contestuale e contatto diretto |
| Brand di servizi | Acquisire studenti all'arrivo | Placement nelle guide e pacchetti territoriali |
| Ambassador | Rete, responsabilità, riconoscimento | Ruolo locale, benefici, budget eventi |
| Creator | Pubblico, incarichi, compensi/perk | Collaborazioni KOL o UGC |
| Tirocinante | Esperienza professionale | Ruoli operativi con indennità dichiarata |

#### A.03.4 — Bisogni che motivano il prodotto

Le ricerche indipendenti sulla mobilità confermano il bisogno di informazioni economiche e pratiche: l'ESNsurvey XV indica che il **35,63%** segnalava insufficienza del contributo rispetto al costo della vita, il **35,5%** problemi nel trovare un alloggio economicamente accessibile e il **62,7%** ricezione della borsa **solo dopo la partenza** [E01]. Questi dati riguardano la popolazione e il metodo del sondaggio ESN, **non** gli utenti Studcasa né risultati ottenuti dalla piattaforma.

Studcasa concentra l'offerta su bisogni frequenti e abbastanza specifici da consentire contenuti utili: scegliere dove vivere, trovare una stanza, capire quanto spendere, orientarsi all'arrivo, conoscere persone e ricevere dritte da chi è già stato lì.

---

### A.04 — Storia, crescita e posizionamento

#### A.04.1 — Evoluzione raccontata pubblicamente

- **2024, origine dichiarata:** la pagina *What is Studcasa* attribuisce a Guilhem e Robin la creazione dei primi gruppi per studenti in partenza. Un successivo racconto dei fondatori ricorda che il problema nacque dall'esperienza di mobilità e dall'attività nelle associazioni studentesche [S02][S14].
- **2024–2025, validazione iniziale:** raccolta di recensioni da ex studenti, primi accordi con fornitori di alloggi, sito e flussi WhatsApp. Il post di lancio menziona specificamente l'uso di **n8n per automazioni**, oltre a sito e WhatsApp, nella fase iniziale. Questo **non prova** che l'architettura tecnica attuale sia identica [S14].
- **2025, estensione commerciale:** la ricostruzione di un fondatore descrive esperimenti successivi con referral immobiliari, vendite a università e accesso a pagamento per gli studenti. Non pubblica ricavi verificabili: li indica con una lettera segnaposto [S15].
- **2026, posizionamento pubblico aggiornato:** nella storia ufficiale si parla di un lancio globale nel luglio 2026, sito ampliato, strumenti e una piattaforma gratuita per gli studenti; emergono anche pacchetti partner e piani per istituzioni [S02][S06][S08][S16].

**Attenzione:** un post o una pagina del passato non descrive necessariamente il modello attualmente in vigore. Il fatto che Studcasa abbia **provato un paywall** è diverso dal dire che oggi tutti gli utenti pagano un abbonamento.

#### A.04.2 — Crescita e metriche pubblicate: lettura critica

| Indicatore | Numero visibile in una fonte | Interpretazione corretta |
|---|---:|---|
| Utenti/studenti | 25.000+ nella pagina istituzionale | Dichiarazione aziendale, periodo non uniformato |
| Utenti/studenti | 28.000+ nella pagina Work with | Dichiarazione commerciale, possibile aggiornamento |
| Studenti nella vista partner | 28.125 | Contatore pubblicato, non DAU/MAU verificati |
| Città | 300+ in marketing/home | Copertura promessa nel catalogo |
| Città nella vista partner | 226 | Conteggio visualizzato in una specifica dashboard promozionale |
| Paesi | 60+, 65+ | Valori comunicati in pagine diverse |
| Impression social annue | 50 milioni+ | Claim rivolto ai creator, **non ricavo** né utenti unici |

[S01][S02][S06][S07][S16].

Possibili definizioni diverse: città con contenuto editoriale, città con un gruppo attivo, città del catalogo, città coperte da partner; iscritti ai gruppi, utenti del sito e studenti raggiunti via social. **Non sappiamo quale definizione sia applicata in ciascun contatore.**

#### A.04.3 — Posizionamento nei confronti dei concorrenti

Rispetto a un elenco di annunci, Studcasa aggiunge community e guide. Rispetto a una piattaforma solo social, aggiunge casa, dati e strumenti. Rispetto a una guida editoriale, aggiunge contatto con coetanei e strumenti di decisione. Questa combinazione è il suo **vantaggio di prodotto osservabile**, non una prova automatica di superiorità sui concorrenti.

---

### A.05 — Mappa completa dell'architettura informativa di Studcasa

#### A.05.1 — Distinzione fra navigazione e architettura

Le schermate del **18/11/2026** mostrano nel menu superiore **Community · Housing · Deals · Tools**, oltre a logo, ricerca/ingresso e invito a unirsi. Altre pagine e screenshot precedenti presentano anche menu *Explore*, *Exchange Tools* e *What is Studcasa?*. Lo stesso servizio sembra avere **diverse iterazioni di navigazione** e varie pagine raggiungibili direttamente. Non dobbiamo trattare un singolo screenshot come prova di tutte le rotte attive [S01][S03].

#### A.05.2 — Sitemap ricostruita (logica, non filesystem del server)

```text
STUDCASA
│
├── HOME / COMMUNITY / GET STARTED
│   ├── Ricerca città
│   ├── Globo / mappa con città, indicatori e community
│   ├── Scelta destinazione
│   ├── Onboarding gruppo
│   │   ├── Semestre / durata
│   │   ├── Situazione casa
│   │   ├── Recap delle scelte
│   │   ├── Contatto WhatsApp
│   │   ├── Nome / email / login terzo
│   │   └── Verifica → invito al gruppo
│   └── Pagina destinazione
│       ├── Contesto città + indicatori
│       ├── Housing / strumenti / deals / guide
│       ├── Testimonianze degli studenti
│       └── Università associate
│
├── EXPLORE
│   ├── Continente / regione
│   ├── Paese
│   ├── Città
│   ├── Scelta guidata delle mete (quiz)
│   └── Comparatore di Paesi
│
├── HOUSING
│   ├── Selezione città
│   ├── Elenco annunci
│   ├── Filtri: vicino all'università, quartiere, budget,
│   │          tipo alloggio, durata
│   ├── Ordinamento, conteggio e mappa
│   ├── Scheda annuncio e collegamento al partner
│   └── Servizi di housing support
│
├── DEALS
│   ├── Selezione città
│   ├── Filtri: housing, eSIM, travel e altre categorie
│   ├── Catalogo offerte / coupon / partner
│   └── Dettaglio offerta + link esterno
│
├── TOOLS / EXCHANGE TOOLS
│   ├── Prima di partire
│   │   ├── Cost Simulator
│   │   ├── Visa Wizard
│   │   ├── Lease Checker (osservato negli screenshot)
│   │   └── The First Week (preparazione e arrivo)
│   └── Quando sei lì
│       ├── City Guide: indice, capitoli e lettura
│       ├── Must-Have Apps: checklist
│       ├── Weekend Getaways: mappa e itinerari
│       └── Local Cuisine: cibi e spunte
│
├── CONTENUTI TRASVERSALI
│   ├── Student Reviews: elenco, filtri e singola recensione
│   ├── Università: scheda, ratings e feedback accademici
│   ├── Housing guides specifiche per città
│   ├── Guide per regione / Paese
│   └── Risorse per chi parte e per chi arriva
│
├── WORK WITH STUDCASA
│   ├── Paid Partners → Partners / listino / lead commerciali
│   ├── KOL & UGC Creators
│   ├── Ambassadors
│   ├── Internships
│   └── Education Partners → Free / Campus / iscrizione scuola
│
└── ISTITUZIONALE E ACCOUNT
    ├── What is Studcasa / missione / team
    ├── FAQ / Contatti
    ├── Sign in / eventuale area personale
    ├── Privacy / Cookie / Termini
    └── Canali social
```

Le ramificazioni sono **entità informative e percorsi**, non necessariamente menu annidati o URL nella medesima gerarchia.

#### A.05.3 — Regola base: separare la pagina dal contesto

Studcasa fa almeno tre cose insieme:

1. conserva la **destinazione** scelta dall'utente;
2. permette di passare fra **tipi di attività** (casa, guide, offerte, gruppo);
3. offre approfondimenti che, anche se disponibili da più punti, si riferiscono a **un unico contenuto** (recensione, guida, offerta).

Da qui la fluidità percepita: un'interfaccia di discovery, una di ricerca annunci e una di consultazione editoriale possono differire, ma parlano della **stessa Madrid**.

---

### A.06 — Inventario delle pagine, sezioni e strumenti

#### A.06.1 — Home e discovery geografica

**[OSSERVATO]** La home del 18 novembre usa una domanda diretta sulla destinazione, ricerca testuale e un **globo interattivo** con punti geografici e segnalazioni delle città, talvolta con conteggi degli studenti. Il menu invita a entrare nella community. Le pagine *Explore* conducono da macroregioni a Paesi e città [S01][S03][S04].

**Lavoro che fa per l'utente:** orientamento immediato («so la città») e scoperta libera («non so la città»). La ricerca è un percorso rapido; il globo un percorso esplorativo. Il numero di studenti è un indizio di attività sociale, non un punteggio di qualità della città.

**Estensioni pubbliche:** quiz *Where do you wanna go?*, comparatore di Paesi, pagine regionali con guide e panoramiche. Il quiz promette una rosa ristretta di Paesi sulla base di poche domande; questo non è equivalente a verificare un accordo Erasmus con la propria università [S01][S03][S04].

#### A.06.2 — Pagina Paese e pagina città

La pagina Paese ha funzione di **sintesi territoriale**: informazioni generali, città coperte, budget indicativi, lingua, università, trasporti, documenti, suggerimenti. La pagina città è il centro operativo. Esempi: [Madrid](https://www.studcasa.com/spain/madrid), [Málaga](https://www.studcasa.com/spain/malaga), [Praga](https://www.studcasa.com/czech-republic/prague) [S05][S10][S11].

Strati presenti nelle pagine città (ordine e disponibilità possono variare):

| Strato | Contenuto | Relazione con il compito |
|---|---|---|
| Identificazione | Nome, Paese, testo di orientamento | Riconoscere la destinazione |
| Contesto | Budget stimato, lingua, zona oraria, valuta | Valutare fattibilità |
| Call to action | Entra nel gruppo / salva / continua | Attivare una scelta |
| Housing | Annunci, prezzi, consigli, partner | Cercare casa |
| Deals | Servizi e vantaggi correlati | Acquisire servizi all'arrivo |
| City Guide | Capitoli di orientamento | Approfondire |
| Student Reviews | Punteggi e racconti individuali | Verificare aspettative |
| Universities | Atenei della città e feedback | Capire la vita accademica |

**Nota:** il design a biglietto è una scelta di presentazione del contenuto, non la struttura informativa da replicare. Nel nostro dossier non adottiamo le sue scelte visive.

#### A.06.3 — Housing: catalogo, filtri e servizio

Nelle schermate di Madrid sono visibili [OSSERVATO]:

1. titolo «Housing in Madrid» e supporto contestuale;
2. filtri per università di riferimento, quartiere, budget, tipo di alloggio e durata;
3. ordinamento e accesso a mappa;
4. lista di alloggi con fotografia, prezzo mensile, tipo e marchio del fornitore;
5. azioni esterne verso partner di prenotazione;
6. offerta di supporto abitativo aggiuntivo (es. servizio Insidoor) e codici promozionali.

Il sito pubblica anche guide abitative tematiche, come quella di Lisbona e quella di Roma, che insegnano a controllare caparre, quartieri e piattaforme [S12][S23]. **Ciò che osserviamo non dimostra** se ogni singolo immobile sia stato ispezionato, quanto sia aggiornato o chi sia responsabile di eventuali controversie: «verified housing» è una promessa del servizio da verificare contrattualmente.

#### A.06.4 — Deals: comparazione delle offerte

Nelle schermate di Madrid le offerte sono organizzate con **filtri per categoria** e un **dettaglio a fianco** dell'elenco (fra le categorie osservate: Housing, eSIM, Travel). Ogni offerta comprende almeno partner, categoria, vantaggio e azione di uscita. I badge/etichette commerciali hanno funzione di segnalare la partnership e il possibile sconto.

Dal punto di vista del modello dei contenuti, un'offerta ha un ciclo di vita: attiva/scaduta, città o Paese di pertinenza, termini, link e partner responsabile. Non sappiamo se questi campi siano memorizzati precisamente così nel loro database: è la struttura **necessaria** per gestirli in modo affidabile [INFERENZA].

#### A.06.5 — Tools: strumenti con interazioni differenti

| Strumento | Input o gesto osservabile | Output o utilità | Livello di evidenza |
|---|---|---|---|
| **Cost Simulator** | Luogo, assunzioni di spesa o parametri economici | Budget indicativo | Dichiarato nelle pagine tools |
| **Visa Wizard** | Domande su contesto di viaggio/studio | Indicazione orientativa del percorso documentale | Dichiarato nelle pagine tools |
| **Lease Checker** | Contratto/questioni abitative | Supporto preliminare all'analisi | Screenshot del 18/11; metodologia interna sconosciuta |
| **City Guide** | Apertura indice/capitolo, avanzamento | Guida approfondita per città | Screenshot del 18/11 |
| **Must-Have Apps** | Spunta di applicazioni utili | Lista e progressione personale | Screenshot del 18/11 |
| **The First Week** | Selezione dei giorni e dei compiti | Piano di arrivo | Pagine pubbliche |
| **Weekend Getaways** | Mappa e selezione località | Gite e trasporti da una base | Screenshot del 18/11 |
| **Local Cuisine** | Lettura menu e spunta piatti | Suggerimenti di cucina locale | Screenshot del 18/11 |
| **Quiz mete** | Risposte a poche preferenze | Possibili destinazioni da approfondire | Pagine Explore |
| **Country Comparator** | Due Paesi da confrontare | Differenze per la scelta | Pagine Explore |

[S01][S04].

**Lezione di IA:** non si tratta di una biblioteca di articoli. Ogni bisogno viene associato a un **pattern di interazione adeguato**: simulare, confrontare, spuntare, leggere, navigare una mappa, chiedere supporto.

#### A.06.6 — City Guide: tassonomia editoriale osservata

Nella guida di Madrid aperta dagli screenshot il sommario presenta **11 capitoli**:

1. Why go.
2. Student life.
3. Money.
4. Housing.
5. Getting around.
6. Universities.
7. Visas.
8. Food & culture.
9. Neighbourhoods.
10. Travel.
11. Insider tips.

La rappresentazione «libro digitale» fornisce orientamento tramite indice, sequenza di capitoli e posizione nella lettura. Ma l'utente può saltare al tema desiderato. **La metafora grafica è separabile dalla tassonomia**: La stessa tassonomia può essere mantenuta con una diversa interfaccia editoriale.

#### A.06.7 — Recensioni degli studenti

Le pagine città aggregano punteggi generali e sotto-punteggi (casa, socialità, università, viaggi), con card di studenti: nome, anno/semestre, università di partenza e ospitante, testo del racconto; i dettagli approfonditi possono contenere tipo di alloggio, quartiere, affitto realmente pagato, corsi ed esperienze specifiche. La pagina di Madrid mostra decine di racconti; altre città ne hanno pochi [S10][S11].

#### A.06.8 — Pagine università e guide housing specifiche

Studcasa dispone di pagine **università individuali**: raccolgono recensioni della struttura ospitante e rimandano alla città e alle informazioni di alloggio (es. Universidad de Deusto) [S13]. Le pagine **student housing** possono derivare statistiche direttamente dai questionari dei precedenti studenti: mediana affitti, distribuzione per tipologia di abitazione, quartieri menzionati e numero di risposte. Rientra fra i bisogni rilevanti per studenti in mobilità [S12].

#### A.06.9 — Pagine istituzionali e di contatto

Accanto al prodotto per studenti esiste un vero **sito di vendita e acquisizione di partner**: *Work with Studcasa*, *Partners*, *Education Partners*, pagine per ambassador/creator/tirocinanti, contatti, e i documenti legali. Questa distinzione tra **interfaccia di servizio** e **interfaccia commerciale** è strutturale e va considerata nella progettazione di un sito analogo [S06]–[S09].

---
### A.07 — Percorsi utente e onboarding

#### A.07.1 — Il percorso tipico «so già dove andrò»

```text
Home / globo
  → cerca «Madrid»
  → seleziona Madrid
  → vede servizi e informazioni su Madrid
  → sceglie «entra nel gruppo»
  → indica semestre e bisogni di casa
  → inserisce contatto e completa gli eventuali passaggi di verifica
  → riceve/visualizza l'accesso alla community
  → consulta guide, alloggi, recensioni e altri servizi locali
```

**[OSSERVATO]** Il sistema evita di raccogliere inizialmente università, corso, budget, preferenze e documenti se non servono al compito immediato. Negli screenshot il flusso più recente mostrato ha **sei step**, che comprendono semestre, housing, WhatsApp, nome/email e codice. Il testo del sito «due tap» è una semplificazione della promessa, non un conteggio tecnico rigoroso dei campi [S01][S02].

#### A.07.2 — Il percorso «non so ancora dove andare»

```text
Home
  → Explore (continente / Paese / città)
      oppure Quiz destinazioni / Country Comparator
  → confronto di alcune alternative
  → apertura pagina della città
  → valutazione di budget, alloggi, vita studentesca, esperienze
  → scelta del prossimo passo
```

**[INFERENZA sul comportamento]** Non abbiamo analytics che dimostrino quanti utenti seguono realmente questo percorso; è ciò che l'architettura rende possibile.

#### A.07.3 — Il percorso «cerco casa»

```text
Housing in Madrid
  → sceglie università vicina / quartiere / prezzo / durata / tipologia
  → consulta risultati filtrati e mappa
  → apre/segue un annuncio partner
  → se necessario richiede servizio locale di supporto
```

È un flusso diverso dal precedente: qui contano **comparabilità e riduzione del rischio**, non il racconto aspirazionale della città. Importante distinguere annunci pubblicitari, disponibilità effettiva e consigli redazionali.

#### A.07.4 — Il percorso «voglio capire»

```text
Tools / City Guide
  → cerca tema: alloggio, costi, app, documenti, città
  → apre un contenuto specifico
  → svolge un'azione (calcola, spunta, legge, confronta)
  → ritorna al contesto originale / apre dettaglio completo
```

Gli screenshot mostrano modali/finestre di approfondimento che preservano il contesto di provenienza e un'azione per aprire il contenuto completo. Sui dispositivi mobili il pattern può essere diverso; **non abbiamo fatto un audit completo del sito su iPhone**.

#### A.07.5 — Il percorso «sono un'università o un'impresa»

```text
Work with Studcasa
  → scelgo la mia categoria
  → leggo il beneficio e i requisiti
  → per l'impresa: listino + proposta + richiesta contatto
  → per l'università: piano Free oppure richiesta Campus
  → l'organizzazione riceve indicazioni per attivare il servizio
```

Qui l'utente non è uno studente. È un **buyer o un partner**. La gerarchia mette al centro dimensione dell'audience, copertura, prodotti offerti, prezzo, condizioni e CTA.

#### A.07.6 — Perché l'onboarding non è fine a sé stesso

Nelle schermate l'utente:

- parte da una **città selezionata**: niente profilazione astratta;
- visualizza il **progresso** in una serie di step;
- riceve richieste di dati collegate a un motivo: semestre → gruppo pertinente; housing → consigli/servizio dedicato;
- mantiene visibili **alcune risposte precedenti** e l'azione per cambiare città;
- arriva a un risultato chiaramente comunicato: l'accesso alla community.

La consultazione dei contenuti pubblici e l’accesso ai gruppi sono **due funnel differenti**; la necessità di registrazione va valutata in funzione del servizio effettivamente richiesto.

#### A.07.7 — Principi UX astratti ricostruiti

| Principio | Prova visibile | Implicazione per una ricostruzione funzionale |
|---|---|---|
| Contesto prima del contenuto | La città selezionata ricorre in diversi strumenti | Memorizzare il contesto senza imporre l'account |
| Progressive disclosure | Le domande arrivano una per volta | Chiedere il minimo indispensabile |
| Due modalità di scoperta | Ricerca + globo | Offrire ricerca diretta e navigazione curiosa |
| Strumento adatto al compito | Filtri, checklist, guida, simulatore | Evitare che tutto sia un articolo o una card |
| Approfondimento reversibile | Finestre e modali con chiusura | Non perdere il punto di partenza |
| Fiducia situata | Recensione con luogo, anno e università | Conservare provenienza e limiti dei consigli |
| Conversazione verso un risultato | Onboarding con meta esplicita | Non obbligare a una procedura se non c'è un beneficio |

---

### A.08 — La città come centro del modello dati

#### A.08.1 — Oggetti concettuali che sembrano necessari

**[INFERENZA]** Per offrire le funzioni osservate, una piattaforma di questo tipo deve avere — in un database, CMS, file o combinazione di sistemi — informazioni riconducibili a questi oggetti:

| Entità | Campi ragionevoli | Relazioni osservabili |
|---|---|---|
| **Region** | ID, nome, Paesi | Una regione comprende Paesi |
| **Country** | ID, nome, lingua, valuta, città | Un Paese comprende città |
| **City** | ID, nome, Paese, coordinate, testo, budget | Una città ha guide, gruppi, alloggi, recensioni |
| **CityCommunity** | ID città, eventuale semestre, accesso WhatsApp, referente | Gruppo relativo alla destinazione |
| **University** | ID, nome, città, eventuali descrizioni | Un'università ospita esperienze |
| **Review** | ID, autore, periodo, provenienza, destinazione, ratings, testi | Collega studente, università, città e tema |
| **HousingReport** | Tipo, prezzo, quartiere, periodo, recensione | Dato quantitativo riconducibile a una risposta |
| **Listing** | Prezzo, durata, zona, provider, link, stato | Annuncio di partner locale |
| **Offer/Deal** | Partner, categoria, luogo, codice, condizioni, durata | Offerta di servizio commerciale |
| **Guide** | Titolo, tema, città/Paese, data, sezioni | Contenuto editoriale navigabile |
| **Tool** | Tipo, input, output, contesto | Calcolo o checklist operativa |
| **Partner** | Impresa, città coperte, placement, contratto | Alimenta alloggi e offerte |
| **SchoolPartner** | Organizzazione, piano, studenti, servizi attivati | Rapporto B2B istituzionale |
| **Ambassador** | Città, periodo, incarico e contatto | Supporto locale e moderazione |
| **StudentProfile** | Città, semestre, contatti e consensi | Accesso ai gruppi e funzioni private |

Questo **non** è un dump del database di Studcasa e non identifica la sua tecnologia. È una **mappa delle entità informative** che spiega come più interfacce possano attingere agli stessi contenuti.

#### A.08.2 — Le relazioni più importanti

```text
Paese 1—N Città
Città 1—N Università ospitanti
Città 1—N Guide / Gruppi / Offerte / Alloggi
Città 1—N Recensioni
Recensione N—1 Università di partenza
Recensione N—1 Università ospitante
Recensione 1—N osservazioni (casa, costi, vita, studio...)
Partner N—N Città (con accordi/posizionamenti distinti)
Studente/Community N—1 città e/o periodo
```

#### A.08.3 — Perché serve un contenuto «riutilizzabile»

Supponiamo che un ex studente abbia inserito 510 € al mese come affitto a Madrid, insieme a tipo di stanza, quartiere e anno. Quel dato può apparire:

1. nella **recensione originale**;
2. nel riepilogo delle **spese reali** della città;
3. in una pagina **housing** aggregata;
4. in una guida sul quartiere;
5. come risultato filtrato per università/semestre.

La regola corretta è **un'unica fonte del dato**, collegata a una testimonianza e a un periodo; non cinque valori copiati a mano. È un requisito logico per la coerenza del contenuto indipendentemente dalla soluzione tecnica.

#### A.08.4 — Livelli di localizzazione dei contenuti

- **Globale:** che cosa è Erasmus, strumenti generali, navigazione, account, FAQ.
- **Regione/Paese:** informazioni macroeconomiche, cultura, spostamenti, regole e valuta.
- **Città:** alloggio, trasporti, quartieri, campus, vita quotidiana, esperienze locali.
- **Università:** corsi, sedi, didattica, feedback accademico.
- **Profilo studente:** percorso di origine, semestre e pertinenza dei racconti.

**Limite del city-centric:** non tutto appartiene solo alla città. Requisiti Erasmus, riconoscimento esami e accordi sono spesso relativi a **università di partenza, corso, bando e anno**. Studcasa li affronta in modo informativo; un sito analogo deve evitare di fingere che il semplice nome della città basti a definire l'accessibilità accademica.

---

### A.09 — Struttura dei contenuti, recensioni e fiducia

#### A.09.1 — Struttura della testimonianza osservata

Un racconto può esporre:

- chi scrive e quando è stato in mobilità;
- università di partenza e università ospitante;
- punteggio complessivo (per esempio /10);
- valutazioni per casa, vita sociale, università e viaggio;
- racconto libero o sezioni estese;
- prezzo della casa effettivamente pagato, area e tipo di sistemazione;
- corsi consigliati/sconsigliati e altre indicazioni personali.

Le pagine università sono un ulteriore punto d'ingresso ai medesimi racconti; la pagina Deusto esplicita che i dati provengono da un numero determinato di recensioni e da un intervallo di anni [S13].

#### A.09.2 — Esempio di aggregazione e problema del campione

Nella pagina *Student housing in Cordoba* Studcasa distingue **cinque recensioni complessive** da **tre studenti che hanno comunicato l'affitto**; la mediana dichiarata è **444 € al mese** e l'intervallo osservato **250–463 €**. Questo è un buon esempio di disclosure della numerosità del campione, ma **tre affitti non sono una stima robusta del prezzo di mercato della città** [S12].

Il sito mostra altrove valori diversi perché **sono dati di città diverse**, relativi a studenti e periodi differenti. È importante non confondere:

| Tipo di dato | Interpretazione |
|---|---|
| Affitto dichiarato da Giulia | Esperienza individuale, valida nel suo contesto |
| Mediana di 3 studenti | Statistica del campione, non della popolazione |
| Fascia editoriale «budget mensile» | Stima indicativa, metodo da esplicitare |
| Prezzo di un annuncio | Offerta commerciale, soggetta a disponibilità |
| Prezzo del partner | Prezzo dell'azienda, non esperienza studente |
| Punteggio città | Aggregazione di giudizi, non qualità oggettiva |

#### A.09.3 — Vantaggi del sistema di racconti

- Aumenta la **specificità** delle decisioni: non solo «Madrid costa molto», ma quanto un singolo studente ha pagato e dove.
- Favorisce il **passaggio generazionale** delle informazioni.
- Offre **molte entry point**: una storia può partire da città, università o argomento.
- Produce contenuti **potenzialmente cumulativi**: ogni coorte può aggiungere esperienze.
- Può differenziare una piattaforma rispetto ai portali che pubblicano soltanto descrizioni turistiche.

#### A.09.4 — Limiti e possibili errori

- **Self-selection bias:** tende a rispondere chi è molto soddisfatto o molto insoddisfatto.
- **Recency bias:** esperienze di un anno diverso potrebbero non rappresentare prezzi, procedure o offerta didattica attuali.
- **Campioni piccoli:** un singolo 10/10 non equivale a una valutazione affidabile dell'università.
- **Ambiguità dei prezzi:** con o senza utenze, camera individuale o appartamento intero, conversioni di valuta e spese accessorie.
- **Conflitti commerciali:** raccomandazioni di partner sponsorizzati vicine alle recensioni editoriali.
- **Identità e autenticità:** non è possibile verificare dal solo sito come venga validata ogni testimonianza.

#### A.09.5 — Provenienza delle informazioni: requisito generale di verificabilità

Studcasa pubblica recensioni con contesti temporali e accademici, e alcune statistiche basate su campioni piccoli. Quando si ricostruisce la stessa funzione, bisogna poter distinguere dichiarazioni aziendali, dati ufficiali, informazioni fornite da un partner, stime elaborate e testimonianze individuali. La presenza di questa distinzione come meccanismo interno uniforme di Studcasa **non è stata verificata**.

### A.10 — Come funziona il prodotto a livello operativo

#### A.10.1 — Un servizio con componenti complementari

La qualità percepita del sito non discende soltanto dal software. Dipende dall'interazione di **cinque motori operativi**:

1. **Distribuzione:** sito indicizzato e contenuti ricercabili per Paese/città/università.
2. **Raccolta dati:** recensioni ex studenti, prezzi, guide e informazioni contestuali.
3. **Community:** gruppi WhatsApp e moderazione locale.
4. **Rete commerciale:** partner di housing e servizi, offerte e referral/placement.
5. **Assistenza e istituzioni:** ambassador, supporto, uffici internazionali, eventuale onboarding di scuole.

Questa è una scomposizione del business osservabile, **non** l'organigramma interno dell'azienda [INFERENZA].

#### A.10.2 — Automazioni: cosa sappiamo e cosa no

Un post pubblico di Robin Bauswein racconta che nelle prime versioni erano stati messi insieme **sito web, automazioni n8n e flussi WhatsApp** [S14]. È la miglior informazione pubblica individuata sulla tecnologia iniziale. Da sola **non prova**:

- quale framework o database utilizzi Studcasa nel novembre 2026;
- se la gestione WhatsApp avvenga tramite strumenti ufficiali, terzi o operazioni manuali;
- se e come i dati degli utenti vengano sincronizzati;
- che tutte le funzioni viste siano frutto di sistemi AI/cloud avanzati;
- i costi di hosting e gestione.

Un design scorrevole può derivare da buone scelte di struttura, contenuti, caching e microinterazioni tanto quanto da tecnologia sofisticata. Le due cose non sono sinonimi.

#### A.10.3 — Produzione e manutenzione dei contenuti

Per funzionare, una piattaforma con centinaia di città dovrebbe gestire:

- **copertura iniziale** delle schede città (da dati e contenuti editoriali);
- **aggiornamenti** su prezzi, trasporti, alloggi, documenti e servizi;
- **raccolta testimonianze** di ogni coorte;
- **moderazione** di recensioni e gruppi;
- **controllo link esterni**, coupon e partner;
- **localizzazione delle lingue** (esistono URL per versioni in inglese, italiano, spagnolo, francese e tedesco su alcune pagine);
- **controllo qualità e fonti** di statistiche e stime;
- **rimozione** di contenuti scaduti o non più affidabili.

**[INFERENZA]** L'ampiezza delle pagine locali suggerisce un uso intensivo di **template riutilizzabili e dati strutturati**. Ma non sappiamo quanta parte della redazione sia automatizzata, manuale o assistita da AI; non va attribuito un processo senza documentazione.

#### A.10.4 — Dove si concentra il lavoro umano

| Attività | Perché non basta il sito web | Chi può svolgerla |
|---|---|---|
| Moderazione gruppi | Spamming, annunci falsi, conflitti, sicurezza | Team + ambassador formati |
| Verifica alloggi | Il link non garantisce qualità o disponibilità | Partner/provider + controlli documentati |
| Relazioni con università | Approvazioni, accordi, bisogni differenti | Partnership/operations |
| Commerciale B2B | Proposte, fatture, rinnovi, targeting | Partnership manager |
| Recensioni | Consensi, qualità, duplicati, contenuti offensivi | Content ops |
| Aggiornamento guide | Costo della vita e norme cambiano | Redattori + fonti |
| Assistenza utenti | Casi specifici, escalation | Supporto e referenti |

#### A.10.5 — Ciclo di aggiornamento: considerazioni operative

Una piattaforma con centinaia di destinazioni, annunci, offerte e guide ha bisogno di responsabilità editoriali, revisione dei link e aggiornamento temporale. I processi interni effettivi di Studcasa restano **ND**; la necessità di manutenzione è un'inferenza operativa, non una descrizione del loro organigramma.

### A.11 — Modello economico: quadro generale

#### A.11.1 — La struttura del business

**Utenti del servizio:** studenti in mobilità; accesso attualmente presentato come gratuito.  
**Clienti paganti potenziali/espliciti:** operatori immobiliari e marchi che acquistano visibilità; istituzioni che acquistano il piano Campus; possibili fornitori che remunerano l'acquisizione di clienti, quando la specifica partnership lo prevede.  
**Partner operativi:** ambassador, creator, università, service provider.  
**Costi principali:** tecnologia, vendite, contenuti, supporto, ambassador/eventi, creator, tirocinanti, acquisizione e moderazione.

Non tutte le persone «che lavorano con Studcasa» generano ricavi per Studcasa. **Work with** è contemporaneamente una pagina di **sales**, **recruiting** e **community operations**.

#### A.11.2 — Le cinque piste pubblicate nella sezione Work with

| Pista | Natura del rapporto | Entrata di Studcasa? | Uscita/impegno di Studcasa? |
|---|---|---|---|
| **Paid Partners** | Acquisto B2B di visibilità | **Sì, listino pubblicato** | Placement e rendicontazione/servizio commerciale |
| **KOL & UGC Creators** | Produzione e distribuzione media | Non direttamente garantita | Brief retribuiti e perk |
| **Local Ambassadors** | Gestione e attivazione locale | Non direttamente garantita | Budget eventi, kit, supporto |
| **Internships** | Reclutamento del team | **No: generalmente un costo** | Indennità e tutoring |
| **Education Partners** | Servizio per università/scuole | Free: no; Campus: potenzialmente sì | Contenuti, housing/ambassador, report |

**[DICHIARATO]** La pagina *Work with Studcasa* espone esplicitamente cinque programmi [S06]. L'utente aveva inizialmente riconosciuto quattro categorie: la quinta è **KOL & UGC Creators**.

#### A.11.3 — Ipotesi di valore scambiato

```text
Studenti in mobilità
   ├── ricevono info, community, guide e strumenti
   ├── generano traffico e potenziale domanda per servizi locali
   └── alcuni lasciano recensioni / producono contenuti

Fornitori commerciali ── pagano sponsorizzazioni ──► Studcasa
Studcasa ── distribuisce offerte pertinenti ──────► Studenti

Università ── piano gratuito oppure Campus ───────► Studcasa
Studcasa ── contenuti e servizi per gli studenti ─► Università

Creator / ambassador / tirocinanti ◄── benefici o compensi ─ Studcasa
                         └──────── contenuti e attività ───► piattaforma
```

Questo è un **ecosistema multi-attore**, con una domanda studentesca gratuita che può aumentare l'attrattiva commerciale. Non significa che ogni utente venga monetizzato, né che ogni partner sia pagante.

---

### A.12 — Paid Partners: pricing pubblicato, servizi e vendita

Questa è la sezione **più verificabile economicamente**: la pagina ufficiale [S07] pubblica prezzi distinti per fasce di domanda.

#### A.12.1 — Clienti target

- Fornitori di stanze, coliving, residenze e agenzie di alloggi.
- SIM/eSIM e operatori di telefonia/dati.
- Servizi finanziari e banche destinati a studenti internazionali.
- Palestre, scuole di lingua, assicurazioni e servizi per il primo mese.
- Potenzialmente altre attività locali coerenti con l'intenzione di acquisto.

#### A.12.2 — Cosa viene venduto

Sulla pagina commerciale l'offerta di fondo è la **visibilità selettiva verso studenti già interessati a una specifica città**, attraverso scheda nella guida, collegamento diretto, presenza nell'ecosistema locale e, in una versione di *Work with*, anche pin nel gruppo ed eventi [S06][S07].

Qui c'è una **discrepanza di copy**: la pagina *Partners* afferma che l'inserimento avviene nella guida e *non all'interno dei gruppi*, mentre *Work with* descrive anche offerte appuntate nei gruppi. Possibili spiegazioni sono offerte differenti o copy non sincronizzato. **Senza una conferma commerciale non possiamo definire il placement effettivamente venduto per ciascun pacchetto.**

#### A.12.3 — Listino ufficialmente pubblicato

| Fascia commerciale | Posizione dichiarata nella graduatoria della domanda | Prezzo annuale per città | Prezzo per semestre per città |
|---|---|---:|---:|
| **T1 — Top demand** | Prime 25 città | **900 €** | **500 €** |
| **T2 — High demand** | Posizioni 26–50 | **720 €** | **400 €** |
| **T3 — Medium-low demand** | Posizioni 51–75 | **540 €** | **300 €** |
| **T4 — Emerging demand** | Posizioni 76–100 | **450 €** | **250 €** |

Fonte diretta: pagina [Studcasa for Partners](https://www.studcasa.com/partners) [S07], consultata tramite ricerca pubblica a novembre 2026. La pagina *Work with* sintetizza il punto di partenza come **250 €/semestre** [S06].

**Interpretazioni corrette:**

- Sono **prezzi di listino**, non fatture pagate o ricavi effettivi.
- La classificazione T1–T4 è un ordinamento **commerciale** per domanda/città, non un ranking di qualità dell'Erasmus.
- Il prezzo è riferito a **una città per un periodo**, non a un singolo studente.
- Non sappiamo se i prezzi siano comprensivi di IVA, se esistano sconti negoziati o quali spazi di placement siano inclusi in ogni contratto.
- Il listino annuo implica una convenienza rispetto alla somma di due semestri: ad esempio T1 900 € annui contro 1.000 € per due semestri acquistati separatamente.

#### A.12.4 — Pacchetti multisede e nazionali

La pagina commerciale distingue volumi:

| Pacchetto | Numero città | Prezzo pubblicato |
|---|---:|---|
| **Local** | 2–5 città | **Su preventivo** |
| **Regional** | 6–25 città | **Su preventivo** |
| **Global** | 25+ città | **Su preventivo** |
| **Country Pack** | Tutte le città pertinenti in uno o più Paesi | **Su preventivo** |

Si dichiara una progressione di sconti all'aumentare del numero di città, ma **non** sono pubblicati valori percentuali o formule contrattuali [S07].

#### A.12.5 — Processo di vendita verso un'impresa

1. L'impresa consulta il sito e identifica le città interessanti.
2. Esamina copertura, posizionamenti e prezzi orientativi.
3. Compila un form (azienda, email, sito, Paese/città, settore, note).
4. Richiede una proposta; il sito promette una risposta commerciale in circa due giorni lavorativi.
5. Se l'accordo va a buon fine, l'offerta/brand appare nell'area concordata.
6. La landing del partner o il codice promozionale permettono almeno potenzialmente di misurare traffico e richieste.

Le ultime due fasi sono un **normale processo di delivery commerciale [INFERENZA]**: non abbiamo visto contratti, report reali o dashboard cliente.

#### A.12.6 — Come viene argomentato il prezzo

Studcasa non vende genericamente «pubblicità online»: vende **accesso all'intenzione di acquisto in un territorio e in un momento precisi**. Lo studente diretto a Madrid inizia a cercare stanza, dati mobili, assicurazione e strumenti di trasporto prima ancora di arrivare. Ciò rende il pubblico commercialmente più mirato di un'audience social generica [S07].

#### A.12.7 — No-commission pubblicizzato e affiliate disclosure

[S07] specifica che nei **Paid Partners** non viene prelevata una commissione sulle performance/conversioni: il partner acquista visibilità, non cede una percentuale del venduto. Diverse pagine editoriali, però, contengono avvertenze che Studcasa **può ricevere commissioni** per alcuni accordi [S22]; il racconto storico del fondatore conferma l'esistenza di un modello di **referral immobiliare** in una fase precedente [S15].

**La lettura rigorosa è questa:** possono coesistere un prodotto di placement a tariffa fissa e altri programmi di affiliazione/referral, oppure pagine che descrivono condizioni di momenti diversi. **Non sappiamo il peso economico relativo** di ciascuno. Non è corretto scrivere che Studcasa vive *solo* di abbonamenti pubblicitari o che riceve una commissione da ogni stanza prenotata.

#### A.12.8 — Cosa richiederebbe operativamente un programma di Paid Partners

Un programma equivalente richiederebbe un inventario chiaro di posizionamenti, copertura geografica, condizioni di vendita, gestione delle richieste, disclosure pubblicitaria e misurazione. I prezzi di Studcasa sono un benchmark di listino, non una prova di domanda o marginalità per altre organizzazioni.

### A.13 — KOL, UGC Creators, Ambassadors e Internship

Queste tre piste sono spesso confuse perché compaiono tutte sotto *Work with Studcasa*. Hanno però **economiche e responsabilità differenti**.

#### A.13.1 — KOL e UGC: due modalità di content marketing

La pagina [S06] distingue:

- **KOL (Key Opinion Leader):** persone con un pubblico proprio; soglia pubblicata **almeno 1.000 follower**.
- **UGC Creator (User Generated Content):** persone capaci di realizzare contenuti utilizzabili dal brand; **nessuna soglia minima di follower**.

Il sito dichiara **50 milioni+ di impression annue** sui propri canali, una distribuzione periodica di brief e **60–150 € per brief pagato**, oltre a eventuali inviti a viaggi/eventi e vantaggi [S06].

**Valenza economica:** il compenso per brief è **un costo dell'operatore**, non un ricavo di Studcasa. I contenuti potrebbero rafforzare i social, attrarre studenti e aumentare l'appeal per sponsor, ma non sappiamo il rapporto fra costo del brief e utenti acquisiti. Gli «impressions» aggregati non sono un numero di studenti diversi, né persone che prenotano.

**Per ricostruire questo processo:** per un prototipo universitario potremmo chiedere a 3–5 studenti già tornati di registrare **testimonianze brevi, volontarie e consenzienti**. Se il progetto diventasse commerciale, l'uso dei loro contributi per campagne di sponsor richiederebbe accordi chiari su compensi, diritti d'uso e possibilità di revoca nei termini consentiti.

#### A.13.2 — Ambassador locali

La sezione [S06] descrive **uno o due ambassador per città**, idealmente studenti già sul posto, con compiti di:

1. accogliere i nuovi membri;
2. mantenere attiva la chat locale;
3. organizzare almeno un primo incontro/attività;
4. segnalare truffe e problemi;
5. collegare studenti, informazioni e servizi locali.

**Impegno dichiarato:** circa **2–3 ore a settimana**, più una serata di evento nel semestre.  
**Benefici pubblicizzati:** badge/kit, merchandising, vantaggi con partner, lettera di referenza.  
**Budget pubblicizzato:** **150 € per evento**.  
**Copertura:** il sito indicava un certo numero di città in ricerca di ambassador; è un dato operativo variabile, non una capacità garantita in tutte le città.

**Distinzione cruciale:** i **150 € sono presentati come budget per l'evento**, non come uno stipendio mensile o una retribuzione fissa dell'ambassador. Non abbiamo visto condizioni contrattuali, rimborsi, assicurazione, disponibilità di assistenza o obblighi formali. Non si dovrebbe trasformare un claim promozionale in una tariffa del personale.

**Per la ricostruzione funzionale:** un programma di «student contributor» può funzionare anche senza chat o eventi: un referente per città raccoglie racconti, controlla link, aggiorna guide e segnala discrepanze. Ma occorrono linee guida editoriali, riconoscimento del lavoro e responsabilità circoscritte; non affidiamo ad ambasciatori improvvisati consulenza legale o sicurezza personale.

#### A.13.3 — Internships

Secondo [S06] l'offerta pubblica prevedeva **due posizioni**:

- *Partnerships Development Assistant*;
- *Social Media Assistant*.

Le caratteristiche dichiarate sono **4–6 mesi**, possibilità di ingresso **gennaio o settembre**, lavoro **da remoto negli orari europei**, **stipendio/indennità pagata** e **settimana di prova retribuita**. L'importo del compenso **non è pubblicato** nella pagina esaminata.

**Valenza economica:** i tirocini servono a produrre lavoro su accordi commerciali, contenuti e crescita, ma sono un **costo e un onere di gestione**, non un canale di fatturato. Il possibile ritorno è indiretto e dipende dai risultati.

**Per la ricostruzione funzionale:** in ambito universitario il team di progetto assume ruoli di ricerca, contenuti, sviluppo e presentazione senza simulare una società che già assume personale. Se il modello diventa reale, definire attività, tutor, indennità, leggi applicabili e diritti sugli output.

#### A.13.4 — Cosa differenzia creator, ambassador e tirocinante

| Profilo | Prodotto del lavoro | Lavoro ricorrente | Compenso/benefit pubblici | KPI appropriato |
|---|---|---|---|---|
| Creator KOL/UGC | Video/foto/contenuti promozionali | Per brief | 60–150 € per paid brief; perk | Contenuti utilizzabili, reach qualificata |
| Ambassador | Accoglienza, moderazione, eventi | 2–3 ore/settimana | Kit/benefit/lettera, 150 € budget evento | Attività locale e problemi gestiti |
| Intern | Supporto operativo business/content | 4–6 mesi | Indennità pagata, importo ignoto | Output verificabili, qualità del lavoro |

Questa distinzione è utile nella presentazione: **una rete di ambassador è una capacità operativa**, non «un secondo modello di ricavi».

---

### A.14 — Education Partners: Free e Campus

Questa è, insieme ai Paid Partners, una delle aree commerciali più rilevanti nella presentazione pubblica del prodotto.

#### A.14.1 — A chi si rivolge

La pagina [S08] prende di mira:

- uffici relazioni internazionali di università;
- business school;
- scuole di lingue e istituti con mobilità internazionale;
- agenzie di studio all'estero;
- organizzazioni che ricevono o inviano studenti.

L'obiettivo dichiarato è offrire risorse su destinazione, casa e vita studentesca **senza che la scuola debba costruire un portale dedicato o caricare manualmente l'elenco degli studenti**.

#### A.14.2 — Valore per l'ufficio internazionale

Studcasa promette una **riduzione delle domande ripetitive** ricevute dagli uffici (per esempio alloggi, come muoversi, cosa fare all'arrivo) e un collegamento con studenti delle coorti precedenti. Sostiene che basti condividere un link con gli studenti **outgoing e incoming** [S08].

Questo è un posizionamento B2B significativo: invece di vendere «una bella piattaforma», vende un **risultato amministrativo e di servizio**. Tuttavia non abbiamo misure pubbliche verificate del tempo effettivamente risparmiato agli uffici.

#### A.14.3 — Il piano Free

La tabella dei piani [S08] presenta **Free — 0 € per sempre**, con:

- guide prima della partenza e strumenti per tutte le destinazioni;
- recensioni degli ex studenti relative alle università partner;
- accesso ai gruppi WhatsApp della città;
- riepilogo/digest periodico per l'istituzione;
- **non** include housing verificato e ambassador dedicati del pacchetto Campus.

**Interpretazione:** il Free facilita l'adozione istituzionale e la distribuzione del prodotto, ma non genera di per sé una tariffa per scuola. Può creare domanda futura per servizi premium e contatti commercialmente rilevanti, senza che questo sia garantito.

#### A.14.4 — Il piano Campus

La stessa pagina descrive **Campus — per istituto, per anno**, senza pubblicare un importo:

- tutto ciò che è già compreso nel Free;
- housing selezionato con eventuale codice riservato alla scuola;
- ambassador presso alcune destinazioni principali;
- ambassador nel campus della scuola per gli studenti incoming;
- report sulla destinazione/coorte per ogni semestre.

**Prezzo effettivo:** **SU PREVENTIVO**, non «0 €» e non «250 €». I **250 €/semestre** della pagina *Work with* si riferiscono alla proposta di **Paid Partners commerciali**, non al piano Campus per università. Mescolare i due valori costituirebbe un errore serio nella presentazione [S06][S07][S08].

#### A.14.5 — Tabella comparativa da usare nel corso

| Caratteristica | Free | Campus |
|---|---|---|
| Prezzo | **0 €** | **Non pubblicato, annuale per scuola** |
| Guide e strumenti | Sì | Sì |
| Recensioni post-scambio | Sì | Sì |
| Gruppi per città | Sì | Sì |
| Digest periodico | Sì | Sì |
| Housing selezionato/codice scuola | No | Sì |
| Ambassador nelle destinazioni | No come servizio dedicato | Sì, per le città principali |
| Ambassador per incoming nel campus | No come servizio dedicato | Sì |
| Report semestrale | Non dichiarato nel Free | Sì |
| Contratto/personalizzazione | Accesso gratuito dichiarato | Da concordare |

#### A.14.6 — Come si attiva una scuola

Secondo la landing [S08]:

1. la scuola compila un modulo con organizzazione, contatto, ruolo e volume studenti;
2. specifica se lavora con **outgoing, incoming o entrambi**;
3. Studcasa crea un contesto/workspace e condivide un link;
4. l'ufficio inoltra il link agli studenti, che partecipano volontariamente;
5. per Campus, la scuola tratta a parte i servizi locali e i report.

Il sito dichiara un tempo di risposta operativo breve. **Non sappiamo** se i workspace individuali per tutte le università siano già attivati, né che cosa includa il loro pannello interno; la descrizione commerciale va letta come offerta.

#### A.14.7 — Dati personali, privacy e rapporto con Erasmus

Punto da documentare con precisione:

- la landing afferma **nessuna integrazione IT obbligatoria** e **nessun upload massivo dei dati studenti** da parte della scuola;
- la pagina dichiara reporting aggregato, ad esempio conteggio di studenti entrati in un gruppo;
- una FAQ afferma che la moderazione coinvolge Studcasa e ambassador formati;
- **alcuni blocchi legali appaiono con placeholder tipo «to confirm»** relativi a GDPR, hosting e condivisione dati [S08].

Un'affermazione commerciale su «no data upload» **non equivale** all'assenza di raccolta dei dati direttamente dagli studenti. I flussi osservati chiedono contatti. Il trattamento e i ruoli privacy andrebbero esaminati con legali/organizzazioni prima di proporre un accordo reale.

La pagina chiarisce inoltre che Studcasa si posiziona come **complemento** al processo ufficiale: le domande e la selezione Erasmus restano in capo alle istituzioni. È coerente con un servizio di supporto agli studenti [S08][E02].

#### A.14.8 — Precondizioni operative del servizio Education Partners

Un piano simile richiederebbe accordi con gli istituti, ruoli, responsabilità sul trattamento dei dati e un servizio documentabile per le università. **Non è noto** il prezzo del piano Campus né il tasso di adesione.

### A.15 — Altre fonti di monetizzazione e storia delle sperimentazioni

#### A.15.1 — Una fonte pubblica particolarmente importante

Robin Bauswein ha pubblicato un post sulla **storia dei ricavi Studcasa** [S15]. Riassunto fedele, senza attribuirgli importi non divulgati:

1. **Referral housing:** primi introiti attraverso fornitori di alloggi selezionati, grazie al passaggio di studenti verso tali fornitori.
2. **Vendita alle università (B2U):** tentativo di trasformare la community e i servizi in un prodotto per le istituzioni.
3. **Paywall per studenti:** sperimentazione di accesso a pagamento; nel post viene descritto come funzionante in un certo momento.
4. **Difficoltà:** lo stesso autore riflette sulla lentezza dei cicli B2B universitari e sul fatto che il progetto non avesse ancora raggiunto una dimensione economica molto significativa.

Il post **non pubblica i fatturati**: scrive valori indicati come «X €». Non è lecito ricavarne un business plan numerico reale.

#### A.15.2 — Perché il modello appare cambiato

Nella comunicazione più recente l'azienda sottolinea nuovamente la **gratuità per gli studenti**, insieme ai pacchetti a pagamento per imprese e istituzioni [S01][S06][S16]. È quindi ragionevole parlare di **evoluzione o sperimentazione del modello**, non di un'unica politica di prezzo costante.

Non si può stabilire dal solo web se l'accesso a pagamento sia stato completamente eliminato da ogni flusso o se esistano test non pubblici. Possiamo però affermare che **la proposta pubblica corrente è «free for students»**.

#### A.15.3 — Affiliate/referral e relazioni di prezzo

Diverse pagine locali riportano una disclosure del tipo: la piattaforma **potrebbe ricevere una commissione** sui deal di partner, senza costo aggiuntivo dichiarato per lo studente [S22]. Un referral può teoricamente pagare:

- una quota per contatto qualificato;
- una quota per registrazione completata;
- una quota per acquisto/prenotazione;
- un importo pattuito per una campagna.

**[INFERENZA ESEMPLIFICATIVA]** Sono modelli comuni del settore; **non** è stato verificato quale formula contrattuale usi oggi ciascun partner di Studcasa. Nel dossier la scelta di evitare il «no commission» generalizzato è intenzionale.

#### A.15.4 — Limiti dei dati pubblici sulla redditività

Le sperimentazioni di modello narrate dal fondatore non documentano profitti, margini o la loro quota nel mix di entrate attuale. Si tratta di evidenze storiche utili, non di un bilancio.

### A.16 — Funnel, metriche e unit economics

#### A.16.1 — Funnel utente di Studcasa: ricostruzione analitica

```text
Ricerca Google / social / università / passaparola
     ↓
Visita sito o pagina città
     ↓
Selezione destinazione
     ↓
Lettura guide / housing / recensioni
     ↓
Azione di interesse:
  - ingresso WhatsApp
  - apertura annuncio/partner
  - utilizzo tool
  - recensione lasciata
     ↓
Possibile ritorno, nuova coorte, referral ad altro studente
```

L'esistenza di queste azioni è osservabile; i **tassi di passaggio** fra uno step e il successivo non sono pubblici.

#### A.16.2 — Funnel commerciale

```text
Partner trova Studcasa
   → individua target (città e categoria)
   → consulta fasce prezzo e copertura
   → invia richiesta
   → riceve proposta
   → firma/attiva, se interessato
   → riceve traffico o contatti
   → rinnova o amplia città, se il valore è dimostrato
```

#### A.16.3 — Metriche da distinguere

| Area | Metrica corretta | Cosa non significa |
|---|---|---|
| Copertura | Città con guida aggiornata | Non significa città con gruppo attivo |
| Community | Membri del gruppo per città/semestre | Non significa utenti unici mensili del sito |
| SEO | Visite organiche per pagina città | Non equivale a studenti che useranno il servizio |
| Acquisizione | % che sceglie una destinazione | Non è un fatturato |
| Engagement | Tool usati / guide lette / contenuti salvati | Non indica necessariamente soddisfazione |
| Recensioni | N storie complete e utili per città | Non equivale a un campione rappresentativo |
| Housing | Click qualificati e contatti partner | Non indica prenotazione riuscita |
| Partner | Contratti attivi e ricavo medio per città | Non equivale al listino teorico |
| Istituzioni | Scuole attive e rinnovi | Non equivale a iscrizioni di studenti |
| Fiducia | Fonti aggiornate, reclami, segnalazioni | Non equivale a score medi alti |

#### A.16.4 — Scomposizione semplificata dei ricavi commerciali

**Formula concettuale (non ricavo Studcasa verificato):**

```text
Ricavi Paid Partners in un periodo
    = Σ (città vendute × prezzo effettivo per città)
      ± sconti, prorata, IVA/condizioni contrattuali

Ricavi Campus
    = Σ (scuole con Campus × prezzo annuale effettivo)

Ricavi commissioni/referral
    = Σ (eventi effettivamente remunerati × fee contrattuale)
```

Il fatturato complessivo **non si può calcolare** moltiplicando «300 città» per «500 €»: non sappiamo quante città abbiano contratti, con quanti partner, per quanti mesi e a quale prezzo negoziato.

#### A.16.5 — Esempi trasparenti usando il listino pubblico (NON risultati reali)

| Esempio [SCENARIO] | Operazione | Ricavo lordo ipotetico |
|---|---|---:|
| Un partner T4 per un semestre | 1 × 250 € | **250 €** |
| Tre partner T3 per un semestre, uno per città | 3 × 300 € | **900 €** |
| Quattro città con un contratto annuale T2 ciascuna | 4 × 720 € | **2.880 €** |
| Dieci partner in città T1 per un semestre | 10 × 500 € | **5.000 €** |

Questi esempi **non** rappresentano contratti esistenti, tasso di occupazione degli slot o capacità commerciale dimostrata.

#### A.16.6 — Costo commerciale e acquisizione: ciò che manca

Per stimare davvero un'impresa occorrerebbero almeno:

- numero di inserzionisti paganti;
- costo di acquisizione di ciascun partner (tempo vendite incluso);
- quota dei partner che rinnova;
- costo di una città attiva (contenuti, supporto, eventuale community);
- commissioni/fee effettive per partner e costi di pagamento;
- costo dei creator e degli ambassador;
- rapporto fra traffico, lead inviati e contratti ottenuti;
- costo di moderazione e gestione privacy;
- costo di eventuali contenziosi e rimborsi.

Senza questi dati, il **margine reale Studcasa** non è ricostruibile. Questo è un limite sostanziale che va dichiarato apertamente nell'elaborato universitario.

---

### A.17 — Testimonianze, riscontri esterni e limiti delle prove

L'utente ha chiesto di «cercare testimonianze online»: le abbiamo cercate separando **testimonial pubblicati dall'azienda** e **voci esterne**.

#### A.17.1 — Le testimonianze dentro Studcasa

Le pagine *What is Studcasa*, Madrid, Praga e le pagine università riportano racconti in cui gli studenti descrivono alloggi, socialità, studio e consigli. Alcuni includono critiche molto specifiche a case, corsi o piattaforme, non soltanto elogi. **Prova che il prodotto pubblica testimonianze con diversi livelli di dettaglio**, ma **non verifica da sola** l'identità degli autori, l'assenza di editing o la rappresentatività dell'insieme [S02][S10][S11][S13].

**Esempio di struttura utile:** una recensione relativa alla casa può indicare un importo pagato, un quartiere e se consiglierebbe la struttura; una recensione accademica può citare corsi specifici. La ricchezza di campi è più importante del punteggio medio.

#### A.17.2 — Riscontri indipendenti su forum e Reddit

- In una discussione di **r/Erasmus** sul sentirsi soli, un utente suggerisce Studcasa come risorsa per trovare gruppi WhatsApp internazionali nella città di destinazione [S18]. È un **segnale spontaneo di riconoscibilità** del servizio, non una valutazione sistematica di successo.
- In un'altra discussione di **r/Erasmus**, un utente domanda se abbia senso unirsi al gruppo Studcasa di una città più grande quando quella in cui vive ha pochi internazionali [S19]. Il commento segnala un **problema di copertura delle città piccole**, non prova che tutte le chat siano molto attive.
- In post promozionali su Reddit sono gli stessi creatori/utenti coinvolti nel progetto a raccontare l'esistenza della piattaforma e i vantaggi dei gruppi. Non vanno trattati come recensioni indipendenti [S21].

**Conclusione della ricerca utenti online:** abbiamo trovato **menzioni e casi d'uso**, ma **non** un corpus ampio e indipendente di valutazioni misurabili. Non è giustificato scrivere «la maggioranza degli utenti ama Studcasa» o «i gruppi risolvono l'isolamento» sulla base di questi esempi.

#### A.17.3 — Relazioni esterne e partnership

- Ambassia ha pubblicato un comunicato sul proprio profilo LinkedIn relativo a una collaborazione con Studcasa nell'ambito dell'attivazione di ambassador [S20]. È una **dichiarazione del partner**, utile per sostenere che il programma non è soltanto una voce di menu, ma non documenta fatturato o risultati.
- Esistono comunicazioni pubbliche dei fondatori su accordi iniziali con fornitori immobiliari e alcune scuole europee [S14][S15]. Sono **dichiarazioni dei fondatori**, da non trasformare in contratti documentati con nomi e importi che non conosciamo.

#### A.17.4 — Valutazione del livello di prova

| Affermare che... | Stato |
|---|---|
| Studcasa permette di cercare città e leggere guide | **Verificato dal sito** |
| Le città hanno recensioni con dati accademici e abitativi | **Verificato su esempi del sito** |
| È presente una proposta commerciale a prezzo fisso | **Verificato dai listini pubblici** |
| Esiste una collaborazione comunicata da Ambassia | **Riscontro esterno pubblico** |
| Alcune persone consigliano o menzionano Studcasa su Reddit | **Riscontro esterno limitato** |
| Tutti gli alloggi partner sono sicuri/controllati | **Non verificato autonomamente** |
| Tutti i gruppi sono attivi e ben moderati | **Non verificato** |
| 50M di impression si traducono in utenti/acquisti | **Non dimostrato** |
| Il prodotto è profittevole | **Non noto** |
| Il modello sarebbe ugualmente redditizio per un nuovo operatore | **Non dimostrato** |

---

### A.18 — Punti di forza, criticità e opportunità

#### A.18.1 — Punti forti osservabili

1. **Città come contesto persistente**: modifica le informazioni senza richiedere di reiniziare l'esperienza.
2. **Doppio ingresso ricerca/scoperta**: serve sia chi sa già dove andare sia chi vuole esplorare.
3. **Contenuti riutilizzabili**: recensioni e dati incontrati in più percorsi.
4. **Strumenti orientati al compito**: il simulatore risponde a un calcolo, la checklist a un'azione, la guida a un approfondimento.
5. **Funnel comprensibile**: scegliere città, trovare il gruppo, usare risorse.
6. **Modello B2B presentato chiaramente**: territorio, audience, periodo, prezzo.
7. **Rete distribuita**: alumni, community e ambassador contribuiscono a reperire informazioni locali.
8. **Acquisizione organica possibile**: molte pagine specifiche per città/università possono intercettare ricerche sul web.

#### A.18.2 — Debolezze e rischi

1. **Dati dichiarati non uniformi** nelle pagine commerciali; serve definizione delle metriche.
2. **Copertura eterogenea**: alcune città hanno molte recensioni, altre una sola; il sito può apparire ugualmente completo.
3. **Conflitto fra informazione e promozione** se un partner pubblicitario sembra una raccomandazione editoriale imparziale.
4. **Rischio immobiliare**: fake listing, caparre, differenze fra promessa di verifica e controlli effettivi.
5. **Moderazione costosa** al crescere dei gruppi e delle città.
6. **Sostenibilità degli ambassador** se i vantaggi non riflettono responsabilità e continuità.
7. **Precisione delle informazioni legali**: visti, permessi e contratti variano per nazionalità, anno e circostanze.
8. **Privacy degli studenti**: il percorso di ingresso raccoglie contatti e potenzialmente informazioni sensibili su destinazione e periodo.
9. **Granularità accademica**: la città da sola non indica l'eleggibilità per una mobilità Erasmus.
10. **Molta ampiezza editoriale** significa molti costi di aggiornamento anche se il sito web resta leggero.

#### A.18.3 — Limiti dell'inferenza competitiva

Le criticità osservate non equivalgono a prova che uno studente preferisca automaticamente un'altra soluzione. L'eventuale posizionamento distintivo di un sito analogo resta volutamente fuori dal perimetro di questa versione e verrà discusso **soltanto dopo** la ricostruzione del funzionamento di base.


## 12. Limiti applicativi, privacy, sicurezza e proprietà intellettuale

### 12.1 Proprietà intellettuale e riproduzione funzionale

Assumere Studcasa come riferimento per un **sito con servizi e percorsi equivalenti** non autorizza la copia integrale di testi, immagini, asset, marchio, codice, archivi di annunci o database di recensioni; il progetto deve:

- scrivere testi e strutture propri;
- utilizzare dati acquisiti legittimamente e citarne la fonte;
- non importare interi database di recensioni senza permessi o verifiche di licenza;
- non riprodurre loghi, fotografie o testimonial come se fossero HANDOVER;
- riconoscere Studcasa come benchmark nella relazione per il corso.

### 12.2 Dati personali e consenso

Se il nuovo sito raccoglie esperienze autentiche, deve definire almeno:

- quali dati personali sono necessari e quali facoltativi;
- chi può leggere nome, università e contatti;
- consenso/licenza di pubblicazione della storia e delle fotografie;
- come correggere, aggiornare e richiedere rimozione del contenuto;
- modalità di contatto, sicurezza e conservazione;
- moderazione dei racconti, contenuti diffamatori e informazioni personali di terzi;
- eventuali servizi di terze parti (form, analytics, hosting).

Il progetto universitario non dovrebbe pubblicare numeri telefonici, email personali o dettagli identificativi di altri studenti senza una base appropriata e autorizzazione.

### 12.3 Informazioni ad alto rischio

- **Visa Wizard:** uno strumento può orientare verso le fonti competenti, non garantire un esito legale.
- **Lease Checker:** un controllo automatico non certifica che un contratto sia sicuro o giuridicamente valido.
- **Housing:** non assegnare «verified» senza definire il processo di verifica.
- **Learning Agreement:** il documento ufficiale dipende dall'istituzione e dalle regole Erasmus [E02][E03].
- **Costi:** separare prezzo richiesto da un annuncio, testimonianza di una spesa e stima costruita.

### 12.4 Conflitto di interessi e pubblicità

Se il sito riceve un corrispettivo da un fornitore, bisogna distinguerlo chiaramente dall’informazione redazionale. Una raccomandazione sponsorizzata di alloggio non può essere presentata come «la scelta migliore» soltanto perché paga la piattaforma.

### 12.5 Limitazioni del modello economico universitario

Per il corso si possono proporre *ipotetici* pacchetti per scuole e sponsor senza simulare clienti realmente acquisiti. Nella presentazione devono rimanere separate:

- **offerta concorrente osservata**;
- **assunzione di mercato non verificata**;
- **ipotesi economica del nuovo sito**;
- **funzionalità effettivamente realizzata**;
- **funzionalità futura**.

Questa distinzione aumenta credibilità e qualità del lavoro.

---

## 13. Fonti, link e registro delle evidenze

### 13.1 Fonti Studcasa — prodotto e contenuti

- **[S01]** Studcasa, home, claims, accesso, search, tool e navigazione: <https://www.studcasa.com/>. **Primaria; pagina dinamica, numeri variabili.**
- **[S02]** Studcasa, *What is Studcasa?*, proposta, storia, team, percorso utente e testimonial: <https://www.studcasa.com/what-is-studcasa>. **Primaria dichiarativa.**
- **[S03]** Studcasa, *Explore the world* (regioni e Paesi): <https://www.studcasa.com/explore>. **Primaria.**
- **[S04]** Studcasa, *Exchange Tools*: versione localizzata verificabile <https://www.studcasa.com/es/exchange-tools>; nei tuoi screenshot compare anche il percorso strumenti contestuale per Madrid. **Primaria; inventario funzionale. L’URL generale inglese non è stato verificato direttamente in questa ricognizione.**
- **[S05]** Studcasa, panoramica Spagna e città: <https://www.studcasa.com/spain> e <https://www.studcasa.com/spain/malaga>. **Primaria.**
- **[S10]** Studcasa, pagina Madrid: <https://www.studcasa.com/spain/madrid>. **Primaria; mostra contenuti e recensioni, aggiornabili.**
- **[S11]** Studcasa, pagina Praga: <https://www.studcasa.com/czech-republic/prague>. **Primaria; esempio di testimonianze con prezzi.**
- **[S12]** Studcasa, *Student Housing in Cordoba*: <https://www.studcasa.com/student-housing/cordoba>. **Primaria; esempio esplicito di campione, mediana e range.**
- **[S13]** Studcasa, *Universidad de Deusto — Exchange Reviews*: <https://www.studcasa.com/university/universidad-de-deusto>. **Primaria; scheda accademica e note sul campione.**
- **[S22]** Studcasa, pagina Spagna, disclosure partner: <https://www.studcasa.com/spain>. **Primaria; nota sulle commissioni potenziali.**
- **[S23]** Studcasa, guida abitativa Lisbona: <https://www.studcasa.com/portugal/lisbon/housing-guide>. **Primaria; esempio di guida contestuale.**
- **[S24]** Studcasa, recensioni dettagliate Suzhou: <https://www.studcasa.com/china/suzhou>. **Primaria; esempio di struttura del feedback.**

### 13.2 Fonti Studcasa — business e operazioni

- **[S06]** Studcasa, *Work with Studcasa* (le cinque piste e importi sintetici): <https://www.studcasa.com/work-with-studcasa>. **Primaria commerciale; alcune sezioni sono state recuperate dal risultato indicizzato poiché l'apertura diretta della pagina è intermittente.**
- **[S07]** Studcasa, *Become a Partner* (listino per città T1–T4, pacchetti multi-city, condizioni promozionali): <https://www.studcasa.com/partners>. **Primaria commerciale; prezzo di listino, non fatturato.**
- **[S08]** Studcasa, *For Education Partners* (Free/Campus e benefit): <https://www.studcasa.com/education-partners>. **Primaria commerciale; alcuni testi «to confirm» su aspetti legali.**
- **[S09]** Studcasa, *Contact*: <https://www.studcasa.com/contact>. **Primaria; canali di contatto e distinzione delle audience.**
- **[S14]** Robin Bauswein, racconto del lancio e degli strumenti iniziali (sito, n8n, WhatsApp): <https://www.linkedin.com/posts/robinbwn_studcasa-is-officially-launching-activity-7329095374952960000-oVI0>. **Dichiarazione di fondatore, riferita a una fase precedente.**
- **[S15]** Robin Bauswein, riflessione pubblica sui modelli di ricavo sperimentati: <https://www.linkedin.com/posts/robinbwn_how-do-we-make-money-at-studcasa-this-is-activity-7404964776096776192-KEER>. **Dichiarazione di fondatore; nessun importo di ricavi verificabile.**
- **[S16]** Profilo aziendale Studcasa su LinkedIn e posizionamento recente: <https://www.linkedin.com/company/studcasa>. **Dichiarazione aziendale.**
- **[S17]** Post aziendale su nuovo capitolo/prodotto e gratuità: <https://www.linkedin.com/posts/studcasa_a-new-chapter-starts-today-bigger-team-activity-7485676878738014208-mWRs>. **Dichiarazione aziendale; conferma del messaggio free al momento del post.**

### 13.3 Fonti esterne, testimonianze e partnership

- **[S18]** Reddit, r/Erasmus, discussione *Alone*, menzione Studcasa da un utente: <https://www.reddit.com/r/Erasmus/comments/1qskmic/alone/>. **Evidenza esterna aneddotica; non campione statistico.**
- **[S19]** Reddit, r/Erasmus, *Getting to know people*, domanda sulla copertura delle città: <https://www.reddit.com/r/Erasmus/comments/1scear4/getting_to_know_people/>. **Evidenza esterna aneddotica.**
- **[S20]** Ambassia, annuncio di collaborazione con Studcasa: <https://fr.linkedin.com/posts/ambassia_une-collaboration-qui-a-du-sens-chez-activity-7298313869393842178-HJ_l>. **Dichiarazione di partner esterno.**
- **[S21]** Reddit, r/studcasa, spiegazione promozionale del progetto: <https://www.reddit.com/r/studcasa/comments/1pn6n5r/built_a_tool_i_wish_existed_before_my_exchange/>. **Testimonianza di parte, non recensione indipendente.**

### 13.4 Ricerca e fonti pubbliche Erasmus

- **[E01]** ESNsurvey XV, risultati e report Erasmus Student Network: <https://esnsurvey.org/>; report completo <https://www.esn.org/sites/default/files/news/xv-esnsurvey_final-report.pdf>. **Fonte indipendente sul bisogno, non sull'efficacia Studcasa.**
- **[E02]** Commissione europea, Erasmus+ *Learning Agreements*: <https://erasmus-plus.ec.europa.eu/resources-and-tools/mobility-and-learning-agreements/learning-agreements>. **Fonte ufficiale.**
- **[E03]** Commissione europea, *Erasmus Student Charter*: <https://erasmus-plus.ec.europa.eu/resources-and-tools/erasmus-student-charter-0>. **Fonte ufficiale.**

### 13.5 Materiali interni di progetto (archivio non prescrittivo)

- **[H01]** `Handover x chat.md`, archivio del precedente concept: **non definisce più requisiti del nuovo sito**.
- **[H02]** `README.md` e file HTML/CSS/JS/JSON del prototipo precedente: archivio tecnico non vincolante; dati dichiaratamente fittizi.
- **[H03]** Screenshot Studcasa forniti dall'utente nei giorni 16 e 18 novembre 2026. **Osservazione dell'interfaccia, non prova del codice/contratti.**

### 13.6 Registro finale: cosa NON abbiamo verificato

1. Fatturato, utile, margini, numero di contratti sponsor attivi o CAC/LTV di Studcasa.
2. Prezzo del piano Campus per università e valore economico reale dei contratti B2U.
3. Esatto programma di affiliazione in uso oggi presso ogni housing provider.
4. Ricavi della sperimentazione storica con paywall.
5. Conversione dei 50M di impression dichiarati in visite, iscrizioni o ricavi.
6. Numero effettivo di studenti attivi per mese, tasso di retention o churn.
7. Processo di verifica di ogni singolo annuncio e quota effettivamente verificata.
8. Contratti di ambassador, stipendio dei tirocinanti e compensi totali dei creator.
9. Architettura software attuale, database, sistemi cloud, API e hosting completo.
10. Efficacia del prodotto in uno studio indipendente controllato.
11. Conformità privacy di ogni componente: alcuni testi commerciali richiedono ancora conferma.
12. Disponibilità dei posti Erasmus per una università/corso specifici: Studcasa non è il bando ufficiale.

---

## Conclusione operativa per il corso

**Studcasa è la base funzionale di riferimento del nuovo HANDOVER.** Non dobbiamo cercare adesso un modo di «essere diversi» da un prodotto che già svolge gran parte delle funzioni immaginate. Dobbiamo prima capire, documentare e riprodurre **il sistema di navigazione, l'ecosistema per città, i servizi, i tool, l'onboarding e la struttura commerciale** entro il perimetro possibile di un sito universitario.

Il traguardo immediato è un **sito web dimostrativo, credibile e navigabile**, con un flusso completo dalla scelta di una destinazione all'uso dei servizi contestuali. La complessità tecnica, i dati live e i processi commerciali che non esistono realmente vanno dichiarati come *demo* o *proposta*, non simulati come operativi. Il report mantiene i listini e i programmi economici reali di Studcasa come benchmark, **non come fatturato o domanda acquisita da HANDOVER**.

**Solo a risultato raggiunto** lavoreremo su una nuova identità visiva e poi su eventuali opportunità di differenziazione, senza conservare come vincoli le strategie o le interfacce HANDOVER discusse prima.

*Fonte di partenza: sitemap pubblica di Studcasa e schermate fornite, ricognizione 18 novembre 2026. Documento di ricerca non affiliato a Studcasa; la ricostruzione riguarda i comportamenti osservabili, non il codice o i contratti interni.*
