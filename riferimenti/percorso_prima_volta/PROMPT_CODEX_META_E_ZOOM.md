# Prompt per Codex: campo della città pulito e zoom verso la città

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Lavora in `sito/` (`index.html`, `js/home.js`, `js/globo.js`, `js/destinazione.js`, `css/mondo.css`). Nel pannello «Hai già una meta?» della home ci sono tre problemi.

## 1. Niente bordo blu storto sul campo «Scrivi la tua città»

Quando il campo è attivo compare un bordo blu (il `focus` del browser o di `--fuoco`). È più grande del campo, non è allineato alla sua forma e copre il pulsante «Vai →». **Toglilo.**

Al suo posto, quando si scrive, tutta la pillola del campo (campo + «Vai →») mostra un bordo arancione `#FF7A1A` di 2 px **dentro** la sua forma arrotondata, con lo stesso raggio. Usa `:focus-within` sul contenitore e niente `outline` sull'`input`. Fai lo stesso per tutti i campi di ricerca del sito, che devono essere uguali. Guarda il campo nella schermata `riferimenti/percorso_prima_volta/schermate/04_confronto_vuoto.png`.

Il focus da tastiera deve restare visibile (accessibilità): il bordo arancione basta, ma deve comparire anche quando si arriva con Tab.

## 2. I suggerimenti non devono coprire il titolo

Scrivendo «Mala», la lista delle città si apre **verso l'alto** e copre «Hai già una meta?». Deve aprirsi **verso il basso**, sotto il campo, e stare sopra il resto del pannello e della barra. Ha:
- la larghezza del campo;
- il bordo arrotondato;
- l'ombra del vetro;
- al massimo 5 righe visibili, che si scorrono.

Se sotto non c'è spazio (schermi bassi), si apre verso l'alto ma **senza** coprire il titolo del pannello: in quel caso il pannello scorre.

Correggi anche il testo del secondo riquadro, che dice ancora «Metti le mete del tuo bando». Deve dire: «Scrivi le mete che puoi scegliere: te le confrontiamo subito, senza questionari.».

## 3. Lo zoom dal globo alla città

Oggi, scelta una città (es. Málaga) e premuto «Vai →», la pagina cambia di colpo. Deve esserci **un solo movimento continuo di telecamera**, come se si scendesse dal globo sulla città:

1. **Nella home**, durante circa 0,9 s:
   - il pannello e la barra spariscono con una dissolvenza (0,25 s);
   - il globo gira fino a portare la città al centro (usa `vaiA` / `volo` che ci sono già);
   - il globo si ingrandisce finché la città riempie lo schermo (aumenta lo zoom fino al massimo, con un'accelerazione morbida);
   - il segnaposto della città resta visibile e cresce un po'.
2. **Poi si apre `destinazione.html?id=…&arrivo=1`.** Il parametro `arrivo=1` dice alla pagina che si arriva dallo zoom.
3. **Nella pagina città, con `arrivo=1`:**
   - la mappa parte **più lontana**: per esempio con `scala` a metà di quella finale e centrata sulla città;
   - in circa 0,9 s si avvicina fino all'inquadratura finale, con l'animazione `viaggio` che c'è già in `inquadra`;
   - **solo dopo**, i dettagli entrano uno dopo l'altro, ognuno con una dissolvenza e un piccolo spostamento dal basso (12 px, 0,35 s, 80 ms di distanza tra uno e l'altro): la riga del paese, il nome della città, i fatti, i pulsanti, l'etichetta «Málaga · Spagna», la linea del volo, poi «Málaga in breve»;
   - a fine animazione togli `arrivo=1` dall'indirizzo con `history.replaceState`, così ricaricando la pagina non riparte.
4. **Senza `arrivo=1`** (link diretto o ricarica) la pagina si apre come adesso, senza animazione.
5. **Con `prefers-reduced-motion: reduce`**, niente zoom e niente entrate: si cambia pagina subito.

Lo stesso zoom vale anche:
- da «Vedi <città> →» nel confronto: lì la mappa da vicino si avvicina alla città prima di cambiare pagina;
- da un clic su una città direttamente sul globo.

## Regole

- Tutto in italiano.
- Non toccare `sito/data/schede/`, `_da_eliminare/` e i file in `riferimenti/`. Non cancellare file.
- Nessuna libreria esterna. Animazioni con `requestAnimationFrame` e CSS.
- Non rompere il globo con la texture, la notte sfumata, la rotazione, la scelta dell'università e il confronto.
- Prova tutto nel browser:
  - scrivi «Mala», scegli Málaga, premi «Vai →» e guarda tutto lo zoom fino ai dettagli;
  - fai lo stesso da «Vedi Málaga →» nel confronto;
  - ricarica la pagina città;
  - usa solo la tastiera, controllando che il bordo arancione si veda;
  - attiva «riduci movimento» nel sistema;
  - guarda la pagina a 390 px.
- Non fare commit.
- Alla fine scrivimi cosa hai cambiato e il risultato delle prove.
