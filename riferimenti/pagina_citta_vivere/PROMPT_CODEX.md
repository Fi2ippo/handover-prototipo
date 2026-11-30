# Prompt per Codex: pagina città, «Come un local», «Da assaggiare» e «Nel weekend»

Copia tutto quello che c'è sotto la riga e incollalo in Codex, con la cartella `Handover` aperta.

---

Lavora solo nella cartella `sito/`. Nella pagina città (`destinazione.html` e `js/destinazione.js`), **sotto «Il gruppo» e «Dicono gli studenti»**, aggiungi tre sezioni nuove: «Come un local», «Da assaggiare» e «Nel weekend».

L'idea guida del design: **ogni informazione ha la forma dello strumento che si usa per quella cosa**.

- Le feste stanno in un calendario.
- La giornata è un orologio.
- Il museo gratis è un biglietto d'ingresso.
- Il terral è un avviso meteo.
- Le parole sono una pagina di dizionario.
- Il cibo è il menu di un ristorante.
- Le gite sono un'agenda.

Fuori, la pagina resta quella di oggi: cielo, titoli bianchi delle sezioni e contenitori in vetro chiaro di `css/mondo.css`.

## Il riferimento

- Le immagini sono in `riferimenti/pagina_citta_vivere/schermate/`:
  - `00-pagina-intera.png` è la pagina completa;
  - `01`, `02` e `03` sono le tre sezioni nuove.
  - Sono vincolanti per layout, testi, colori e spaziature.
- `riferimenti/pagina_citta_vivere/sorgenti/pagina-malaga.html` è la stessa pagina in HTML, con i valori esatti.
  - Prendi i valori da lì, ma non copiare l'HTML: riscrivilo con le classi del sito, il CSS in `css/` e il JavaScript in `js/`.
  - La parte alta della pagina (mappa, «in breve», gruppo, racconti) esiste già nel sito: **non toccarla**. Aggiungi solo quello che c'è sotto.

## I dati

1. Copia `riferimenti/pagina_citta_vivere/vivere-citta.json` in `sito/data/vivere-citta.json`. È un file **nuovo**: non modificare gli altri file di `data/`.
2. I dati sono organizzati per città, con l'id della città (per esempio `es-malaga`). Se una città non ha dati, **le tre sezioni non compaiono**: niente sezioni vuote.
3. Gli eventi del gruppo devono essere gli stessi in tutta la pagina. Oggi la chat del gruppo, più in alto, mostra il Caminito il 7 febbraio e Granada il 14, mentre l'agenda li ha il 13 e il 20 (i sabati veri del 2027). Fai leggere anche alla chat gli eventi `tipo: "gruppo"` dell'agenda, così le date sono le stesse. La chat esiste già: cambia solo la fonte dei dati.
4. I contenuti segnati `prova` o `esempio` nel JSON mostrano l'etichetta «di prova» o «esempio», come nelle schermate.

## 1 · Come un local

Il titolo bianco è «Come un local», con il sottotitolo «quello che chi vive qui sa, e nessuno ti spiega».

**1 · Il tuo semestre: il calendario.**

- I mesi del semestre in piccoli calendari bianchi affiancati, con la settimana da lunedì a domenica. I giorni degli eventi sono colorati, e sabati e domeniche sono più chiari.
- I mesi seguono il semestre salvato in `Contesto` (vedi il prompt «A che punto sei?»). Se non c'è un semestre, mostra febbraio–giugno.
- Sotto, la legenda con il pallino colorato, il nome, le date e il testo.
- **«+ aggiungi al mio calendario» funziona davvero**: crea e scarica un file `.ics` con gli eventi del semestre. Scrivi il testo del file a mano, senza librerie, e chiamalo per esempio `malaga-semestre.ics`.

**2 · La giornata: l'orologio di 24 ore.**

- Un SVG generato dai dati: un cerchio con le tacche delle ore e le ore 0, 6, 12 e 18 scritte, e le fasce colorate di ogni momento.
- Accanto, la legenda con l'ora e il testo.

**3 · Gratis: il biglietto d'ingresso.**

- Un biglietto bianco con la parte sinistra blu notte e la scritta verticale «INGRESSO», le righe tratteggiate e il timbro arancione «GRATIS» in basso a destra, leggermente ruotato.
- Il nome del museo è scritto in serif: usa Georgia, che è già nel computer, quindi non serve scaricare font.

**4 · Il terral: l'avviso meteo.**

- Una card a gradiente arancione–rosso (`#FF9A3D` → `#E2462B`), con «Málaga · avviso terral», il numero grande «40°» e il disegno del vento sulle montagne.
- Sotto: «Vento caldo e secco dalle montagne» e «Max 40° · min 29° · umidità bassa».
- I valori sono d'esempio, ed è scritto sotto la card.

**5 · Parla come loro: la pagina di dizionario.**

- Un foglio color carta `#FFFBF2`, con il testo marrone scuro `#2B2116` in Georgia.
- Il titolo è «Diccionario malagueño — italiano», sottolineato. Le voci sono su 3 colonne, con le righe sottili tra le colonne.
- Ogni voce ha la parola in grassetto, il tipo in corsivo, la definizione e l'esempio in corsivo.
- **In più:** un piccolo pulsante 🔊 accanto a ogni parola la pronuncia con la voce del browser, cioè `speechSynthesis` con lingua `es-ES`. Se il browser non ha la voce, il pulsante non compare.

Ogni card finisce con la riga piccola «Fonte: …», presa dai dati.

## 2 · Da assaggiare: il menu

Il titolo bianco è «Da assaggiare», con «il menu di Málaga» e a destra «7 cose da ordinare».

- Il foglio è color carta, con la doppia cornice sottile.
- In alto, centrati: «MÁLAGA», «La carta» in corsivo e «cosa ordinare, quando e dove».
- Le sezioni sono su due colonne: «— DAL MARE —», «— FREDDI —», «— CALDI —», «— AL VOLO —», «— DA BERE —».
- Ogni piatto ha:
  - il nome in Georgia grassetto;
  - la riga puntinata;
  - a destra la stagione in corsivo, al posto del prezzo;
  - sotto, la descrizione e «· dove».
- Il piatto con `consigliato: true` ha il timbro arancione «IL PIÙ CONSIGLIATO».

## 3 · Nel weekend: l'agenda

Il titolo bianco è «Nel weekend», con «l'agenda delle gite da Málaga» e a destra «Apri il gruppo →», che porta alla sezione del gruppo.

Il foglio è bianco. In alto c'è «Febbraio – marzo 2027» e i 3 pulsanti «Feb – Mar», «Apr – Mag», «Giu».

- **I pulsanti funzionano:** mostrano solo le gite di quei mesi, e il titolo cambia.
- **Ogni riga:**
  - a sinistra la data: il giorno della settimana, il numero grande e il mese. Per la settimana di Siviglia c'è «sett. 21–28»;
  - al centro il titolo, il testo e il mezzo, con il tempo di viaggio;
  - a destra il resto.
- **Le gite del gruppo** hanno la barra verde a sinistra `#25D366`, la pillola verde «● Il gruppo ci va» e sotto gli iscritti.
- **Le idee** hanno la barra grigia, la pillola tratteggiata «Weekend libero · idea» e il link «+ salva nell'agenda».
  - Il link salva la gita in `Contesto` e diventa «✓ salvata».
- In fondo va la legenda e la nota sui tempi.

## Da telefono (390 px)

- I calendari scorrono in orizzontale.
- Orologio, biglietto e meteo vanno uno sotto l'altro.
- Il dizionario passa a 1 colonna, e il menu anche.
- Nell'agenda la data va sopra il titolo.

## Regole

- Tutto in italiano.
- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`, `data/schede/` e gli altri file già presenti in `data/`: puoi solo aggiungere `data/vivere-citta.json`.
- Niente librerie esterne e niente font scaricati: Georgia è già nel computer.
- Non rompere quello che funziona già: la parte alta della pagina città, i bottoni «Scelgo Málaga» e «Inizia a prepararti», Erasmo, il percorso.
- Accessibilità:
  - i calendari hanno il nome del mese e il testo degli eventi leggibile dai lettori di schermo;
  - l'orologio ha un `aria-label` con gli orari;
  - i pulsanti dell'agenda usano `aria-pressed`.

## Alla fine

1. Apri `destinazione.html` di Málaga a 1440 px e mettila accanto a `00-pagina-intera.png`. Correggi ogni differenza nelle tre sezioni nuove.
2. Prova:
   - «+ aggiungi al mio calendario»: il file `.ics` deve aprirsi nel Calendario del Mac;
   - il 🔊 su una parola;
   - i 3 pulsanti dell'agenda;
   - «+ salva nell'agenda»;
   - una città senza dati, dove le sezioni non devono comparire;
   - a 390 px.
3. Poi scrivimi quali file hai creato e quali hai cambiato.
