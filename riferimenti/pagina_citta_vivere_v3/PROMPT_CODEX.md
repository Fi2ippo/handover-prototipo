# Pagina città Málaga · versione finale delle sezioni «Come un local», «Da assaggiare», «Nel weekend»

Cartella: `riferimenti/pagina_citta_vivere_v3/`

Dentro trovi:
- `00_pagina_completa.png`: la pagina finale intera (1440 px). È il riferimento visivo da rispettare.
- `01_semestre.png` … `07_nel_weekend.png`: i ritagli di ogni sezione.
- `pagina_malaga_finale.html`: l'HTML sorgente del disegno. Ti serve per misure, colori, ombre e testi esatti. Non copiarlo nel sito così com'è: è un disegno statico.
- `vivere-citta.json`: i dati aggiornati per Málaga.

---

Lavora nel sito in `sito/`. Le sezioni «Come un local», «Da assaggiare» e «Nel weekend» esistono già: le hai fatte tu in `js/vivere-citta.js`, `css/vivere-citta.css` e `data/vivere-citta.json`, e vengono montate da `js/destinazione.js` con `VivereCitta.monta(...)`. Ora vanno portate al disegno finale, che è stato approvato. Il risultato deve essere identico agli screenshot e deve funzionare tutto.

## 0. Regole (sempre)

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`.
- Non modificare `data/schede/` né altri file di `data/` tranne `data/vivere-citta.json`, che è tuo.
- Niente librerie esterne, niente font scaricati: usa i font che il sito ha già (Archivo, Inter).
- I dati non reali restano marcati «di prova» o «esempio», come negli screenshot.
- Tutto in italiano.
- Non rompere niente di quello che funziona già: Erasmo, il percorso, «A che punto sei?», il gruppo WhatsApp, lo stato in `Contesto`.

## 1. Dati

Sostituisci `sito/data/vivere-citta.json` con `riferimenti/pagina_citta_vivere_v3/vivere-citta.json`. Cosa cambia:
- `semestre.eventi` ha i nuovi campi `quando` (testo della data) ed `etichetta` (vuota o, per esempio, «festa»).
- `giornata` ha il nuovo `titolo` e nuove `fasce` con `nome`, `da`, `a`, `orario`, `colore`. Le ore dopo mezzanotte valgono 24 e oltre: 24.5 vuol dire 00:30.
- `terral` ha `ore` (una lista di ora e gradi) e `salita`.
- `parole` ora sono frasi: `dove`, `prima`, `parola`, `dopo`, `significato`, `nota`, `colore`.
- In `agenda` ogni voce può avere `festa` (il nome di un evento del semestre); ci sono anche `agenda_mese_iniziale` e `agenda_sottotitolo`.

Adatta il codice ai nuovi campi. Se una città non ha un campo, la sezione non deve rompersi: si nasconde.

## 2. Il tuo semestre (`01_semestre.png`)

Togli le griglie dei mesi. Al loro posto metti 4 card in fila, una per evento. Ogni card ha:
- a sinistra, un foglietto di calendario: una fascia in alto nel colore dell'evento con il mese abbreviato in maiuscolo (FEB, MAR, GIU), e sotto i giorni in grande in Archivo 900 (per esempio «6–9», «28», «21–28»);
- a destra, il nome in grassetto, la frase `quando` nel colore dell'evento, il `testo` in grigio e, se c'è, l'`etichetta` come pillola colorata.

In alto a destra c'è «+ aggiungi al mio calendario». Deve continuare a scaricare il file `.ics` con tutti gli eventi, usando il codice che hai già (`calendarioIcs`). Se lo studente ha scelto il semestre, mostra solo gli eventi di quel periodo, come fai già con `stato.semestre`.

## 3. La giornata (`02_giornata.png`)

Rifai l'orologio da zero in SVG, 240 px, così:
- Disco bianco con ombra morbida. Anello di raggio 84 e spessore 18, colore `#EEF2F8`.
- Ogni fascia è un arco sull'anello con le estremità tonde (`stroke-linecap: round`). Il bordo tondo deve finire esattamente sull'orario: accorcia l'arco di mezzo spessore a ogni estremità, cioè sposta inizio e fine di `TAPPO = (18/2) / 84 * 24 / (2π)` ore verso l'interno.
- Mezzanotte è in alto, si gira in senso orario, 24 ore in un giro.
- Dentro l'anello ci sono 24 tacche (più lunghe e scure ogni 6 ore) e i numeri ogni 3 ore a raggio 44: 0, 6, 12 e 18 grandi e scuri, gli altri piccoli e chiari. Al centro c'è un puntino.
- Niente pallini bianchi, niente puntini grigi, niente orari italiani.

A destra c'è la legenda: per ogni fascia una barretta verticale colorata, il nome e l'orario sotto. In basso: «Orari tipici, non regole · DI PROVA».

## 4. Gratis

Non cambiarla, va già bene.

## 5. Il terral (`04_terral.png`)

È un widget meteo arancione (gradiente da `#FFA24A` a `#D8402A`):
- in alto «Málaga» e una pillola «⚠ terral»;
- poi «40°» grande e sottile con accanto «+16° in sei ore»;
- sotto, 6 barre orarie prese da `terral.ore`, alte in proporzione ai gradi. Le barre da 36° in su sono bianche piene, le altre semitrasparenti.

Sotto il widget vanno il testo, poi «Ore e gradi di esempio.», poi la fonte AEMET.

## 6. Parla come loro (`05_parla_come_loro.png`)

Il dizionario diventa 6 fumetti bianchi, in una griglia da 3 colonne. Ogni fumetto ha:
- un'etichetta piccola in maiuscolo con il luogo (`dove`);
- la frase spagnola grande, con la `parola` in grassetto, nel suo colore, sottolineata a evidenziatore;
- la coda del fumetto in basso a sinistra.

Sotto ogni fumetto vanno «parola = significato» e la `nota` in grigio.

Togli tutto il codice che legge le parole ad alta voce: ogni `speechSynthesis`, `voceSpagnola`, `aggiornaPronuncia`, il listener `voiceschanged` e i pulsanti 🔊.

## 7. Da assaggiare

La carta resta com'è.

## 8. Nel weekend (`07_nel_weekend.png`)

L'agenda diventa un quaderno ad anelli aperto su due pagine. Le pagine sono bianche, il testo è navy `#0F1E3A`, il font è Archivo, gli anelli grigi stanno al centro. Niente colore carta e niente font serif. Le pillole dei mesi spariscono.

**Pagine e mesi**
- A sinistra c'è un mese, a destra il successivo. Si parte da `agenda_mese_iniziale`; se lo studente ha scelto il semestre, si parte dal primo mese del semestre.
- «‹ mese prima» sulla pagina sinistra e «mese dopo ›» sulla destra spostano tutto di un mese.
- Mostra i nomi veri dei mesi («‹ gennaio», «aprile ›»). Non si va oltre i mesi del semestre.

**Righe di una pagina**
- Una riga per ogni sabato del mese. Ci vanno anche le voci in altri giorni (la domenica 28 febbraio) e quelle che durano più giorni (21–28 marzo, scritto «21–28» sopra e «mar» sotto).
- Un sabato che cade dentro una voce di più giorni non ha una riga sua.
- Un sabato senza niente mostra «libero» in grigio corsivo.
- A sinistra di ogni riga ci sono il giorno della settimana (SAB, DOM) e il numero grande.
- Se la voce ha `festa`, sopra va il nome della festa in maiuscolo piccolo, nel colore di quell'evento del semestre.

**Voci del gruppo**: riquadro verde chiaro con il cerchio «W», il titolo, la riga «come · extra» e il pulsante verde «Partecipa». «Partecipa» apre il gruppo WhatsApp della città, con lo stesso link e la stessa logica che usi già per il gruppo (`aggiornaGruppo`). Se lo studente non ha ancora il gruppo, il pulsante dice «Entra nel gruppo» e porta allo stesso posto.

**Voci idea**: «idea: **Titolo**», la riga `come` in grigio e a destra «+ salva» in arancione.
- Cliccando, la voce si salva in `Contesto` (per esempio una lista `gite_salvate` con data e titolo). Il testo diventa «✓ salvata» e resta così anche se ricarichi la pagina.
- Un secondo clic la toglie.

In alto a destra del titolo resta «Apri il gruppo →». Sotto l'agenda va la legenda: «gite del gruppo WhatsApp · DI PROVA», «idea: weekend liberi, da salvare» e, a destra, `agenda_nota`.

## 9. Mobile (390 px)

- Semestre: le 4 card vanno una sotto l'altra.
- Giornata, Gratis e Terral: uno sotto l'altro, con l'orologio centrato sopra la legenda.
- Fumetti: una colonna sola.
- Agenda: una pagina alla volta. Gli anelli vanno in alto, in orizzontale. «‹ ›» spostano di un mese.

Niente deve uscire dallo schermo in orizzontale.

## 10. Controllo finale

Apri `destinazione.html` di Málaga a 1440 px e a 390 px e confronta con `00_pagina_completa.png`. Controlla in particolare questi punti:
- Gli archi dell'orologio iniziano e finiscono esattamente sugli orari della legenda: la colazione va da 9 a 10, si esce va da 0:30 a 3.
- «+ aggiungi al mio calendario» scarica il `.ics`.
- «‹ ›» cambiano mese e i sabati vuoti dicono «libero».
- «+ salva» resta salvato dopo il ricaricamento.
- «Partecipa» apre il gruppo.
- In console non ci sono errori e nel codice non è rimasto nessun `speechSynthesis`.

Alla fine scrivimi in 5 righe cosa hai cambiato e quali file hai toccato.
