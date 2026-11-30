# Navigazione tra le tappe, account e modalità prova

Cartella: `riferimenti/navigazione_account/`

Le schermate di riferimento:
- `01`–`04`: il fondo delle pagine Scegli (pagina città), Preparati, Vivi e Torna. In alto c'è la barra fissa, in fondo un solo pulsante «Avanti».
- `05`: al primo «Avanti» si apre la finestra «Salviamo il tuo Erasmus?».
- `06`: la modalità prova. In alto a destra c'è l'etichetta «Stai provando», e quando segni una cosa come fatta compare un avviso.

**Attenzione.** Nelle schermate, il contenuto di Preparati è quello di una proposta nuova che non va implementata adesso. Il contenuto delle pagine resta com'è: questo prompt riguarda solo la barra, il pulsante in fondo, l'account e la modalità prova.

---

Lavora in `sito/`. Tre cose, che vanno insieme.

## 0. Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`, `versioni/` né `data/schede/`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente: Erasmo, «A che punto sei?», il globo, `?ora=`, `?demo=aula`, i passaggi fluidi tra le pagine.

## 1. Barra in alto sempre visibile

Sulle pagine città (`destinazione.html`), `preparati.html`, `casa.html`, `vivi.html`, `torna.html` e `mio-erasmus.html`, la testata con logo, tappe e «Il mio Erasmus» resta fissa in alto mentre si scorre (`position: sticky; top: 0`).
- **Appena si scorre:** la barra prende uno sfondo blu semitrasparente e sfocato, cioè `background: rgba(18,45,110,.55)`, `backdrop-filter: blur(18px)` e un'ombra leggera, come in `01`–`04`. In cima alla pagina resta trasparente come oggi.
- **Altezza:** circa 84 px su desktop e 64 px su telefono.
- **Contenuto:** non deve finire nascosto sotto la barra. Le ancore (`#gruppo`, `#racconti`…) usano `scroll-margin-top`.
- **Tappe:** quella attiva ha la pillola bianca, le tappe fatte hanno la spunta, le future sono più chiare. I trattini tra le tappe non ci sono più.

## 2. Un solo pulsante «Avanti» in fondo a ogni tappa

Alla fine di ogni pagina-tappa, dopo l'ultimo contenuto, aggiungi un blocco largo quanto il contenuto. A sinistra va una frase grande (Archivo, ~34 px) con una riga sotto (~19 px); a destra un pulsante bianco grande (altezza 76 px, testo 20 px). Niente pulsante «Indietro» in fondo: per tornare c'è la barra in alto.

| Pagina | Frase | Riga sotto | Pulsante → porta a |
|---|---|---|---|
| Città (Scegli), con meta scelta | «Hai scelto Málaga.» (nome città vero) | «Il prossimo passo è prepararti: ti diciamo cosa fare e quando.» | «Avanti: Preparati →» → `preparati.html` |
| Città, senza meta scelta | «Ti piace {città}?» | «Sceglila come meta per continuare.» | pulsante spento: «Scegli la tua meta per continuare» |
| Preparati | «Pronto a partire?» | «Quando arrivi a {città}, qui trovi i primi giorni, il gruppo e le uscite.» | «Avanti: Vivi →» → `vivi.html` |
| Vivi | «A fine semestre» | «ti aiutiamo a chiudere le pratiche e a far riconoscere gli esami.» | «Avanti: Torna →» → `torna.html` |
| Torna | «È l'ultima tappa.» | «Chiudi il cerchio: il tuo racconto aiuterà chi parte dopo di te.» | «Racconta il tuo Erasmus ✎» → scorre fino al modulo del racconto in `torna.html` |

Il pulsante del racconto si nasconde se lo studente ha già inviato il racconto.

Passando a una tappa con «Avanti», aggiorna anche la tappa raggiunta in `Contesto`, nello stesso modo della barra delle tappe.

## 3. Account simulato e modalità prova

Oggi l'account esiste solo per Erasmo (`Contesto.erasmo.account`, un'email). Diventa l'account di tutto il sito.

1. **In `js/contesto.js`:**
   - aggiungi `account` (email o `null`) e `modalita` («prova» o «account»);
   - `Contesto.haAccount()` dice se c'è un account;
   - `Contesto.creaAccount(email)` salva l'email, imposta `modalita: "account"` e collega l'account di Erasmo, che quindi non deve chiederlo di nuovo;
   - `Contesto.continuaPerProvare()` imposta `modalita: "prova"`;
   - se c'era già `erasmo.account`, all'avvio diventa l'account del sito.
2. **La finestra «Salviamo il tuo Erasmus?»** (`05`) è un nuovo `js/account.js` con il suo CSS. Si apre:
   - **al primo «Avanti» del sito** (da Scegli a Preparati) se non c'è account e la modalità non è ancora «prova»;
   - **da «Salvalo con un account»** nell'avviso della modalità prova;
   - **da «Il mio Erasmus»**, nella voce «Crea il tuo account» del menu.

   Contiene: il palloncino di Erasmo, il titolo «Salviamo il tuo Erasmus?», la frase «Con un account ritrovi meta, scadenze e cose fatte su ogni dispositivo. Basta la tua email dell'università.», il campo «Email universitaria» con il segnaposto `nome.cognome@studenti.iulm.it` (il dominio cambia con l'università scelta, se è noto), il pulsante arancione «Ricevi il link per entrare» e la nota «Niente password: ti mandiamo un link via email.». Sotto una linea ci sono «Vuoi solo provare?», «Vai avanti senza account: i progressi restano solo su questo browser.» e il pulsante «Continua per provare».

   - **Ricevi il link per entrare:** è simulato. Controlla che l'email sia valida, mostra per 1 secondo «Link inviato · di prova», poi chiama `creaAccount` e continua verso la pagina richiesta.
   - **Continua per provare:** chiama `continuaPerProvare` e continua verso la pagina richiesta.
   - **✕ ed Esc:** chiudono la finestra senza navigare.

   Gestisci la tastiera come nelle altre finestre del sito.
3. **Modalità prova** (`06`):
   - **In alto a destra:** il pulsante «Il mio Erasmus» diventa un'etichetta arancione «Stai provando», sempre con il menu.
   - **Quando lo studente segna una cosa come fatta** (Preparati, Vivi, Torna, casa): compare in alto, sotto la barra, un avviso bianco a pillola. Dice «Fatto. Per ora lo ricordiamo solo su questo browser.», ha il pulsante scuro «Salvalo con un account» e sparisce dopo 5 secondi. Mostralo al massimo una volta ogni 3 azioni, così non dà fastidio.
   - **Nel menu «Il mio Erasmus»:** in cima va una riga «Stai provando · Crea il tuo account per salvare tutto».
4. **Con account:**
   - il pulsante in alto torna «Il mio Erasmus», con un piccolo cerchio con l'iniziale dell'email al posto dell'icona;
   - nel menu va una riga «Salvato come nome.cognome@…» con «Esci». «Esci» toglie solo l'account: i dati restano nel browser.
5. **Erasmo:** la regola resta «3 domande senza account, poi serve l'account». Il pulsante «Crea account» di Erasmo deve aprire la stessa finestra di `account.js`.
6. **«Azzera»** toglie anche l'account e la modalità.
7. **`?demo=aula`** parte senza account e senza modalità: al primo «Avanti» compare la finestra, così si può mostrare in aula.

## Controllo finale

1. Apri `index.html?demo=aula`, scegli Málaga e scorri fino in fondo alla pagina città. La barra resta in alto e c'è «Hai scelto Málaga · Avanti: Preparati →».
2. Clicca «Avanti»: si apre la finestra. Prova «Continua per provare»: arrivi su Preparati con «Stai provando» in alto.
3. Segna una cosa come fatta: compare l'avviso. Da lì apri la finestra, crea l'account con un'email IULM: in alto compare l'iniziale.
4. Vai avanti fino a Torna con i pulsanti in fondo. L'ultimo dice «Racconta il tuo Erasmus» e porta al modulo.
5. Chiedi tre cose a Erasmo con l'account: non deve chiederti di nuovo l'account.

Fai il giro a 1440 px e a 390 px, in Firefox e in Chrome. Non devono esserci errori in console.

Scrivimi in 6 righe cosa hai cambiato e quali file hai aggiunto.
