# Globo di notte con le luci delle città

Cartella: `riferimenti/globo_notte/`

Dentro trovi:
- `00_completa.png`: la schermata approvata intera.
- `01_home_notte.png`: la home alle 23:00. È il risultato da ottenere.
- `02_confronto.png`: com'è oggi (il velo scuro, da eliminare) e le due proposte (notte e tramonto).
- `03_dettaglio_europa.png`: l'Europa ingrandita, per vedere quanto devono essere fitte e calde le luci.
- `terra-luci.webp`: la mappa delle luci notturne (4096×2048, equirettangolare come `img/mondo/terra-giorno.jpg`). Nero vuol dire nessuna luce, bianco vuol dire una città piena.
- `cielo-notte.jpg`: lo sfondo del cielo di notte, con le stelle.
- `g-notte-luci.webp` e `g-sera-luci.webp`: il globo già disegnato alle 23:00 e alle 18:00, come confronto.
- `riferimento_render_notte.py`: lo script Python che ha disegnato i riferimenti. La funzione `globo()` contiene i colori e i passaggi esatti da replicare in JavaScript. Non va eseguito nel sito.

---

Lavora in `sito/`. Oggi, nella home, la parte del globo dove è notte è solo la terra del giorno coperta da un velo scuro (`disegnaNotte` in `js/globo.js`). Di sera non si vede niente ed è brutta. Va sostituita: dove è notte la terra si spegne quasi del tutto e si accendono le luci delle città, come nelle foto vere della Terra di notte. Il risultato deve essere identico a `01_home_notte.png` e `03_dettaglio_europa.png`.

## 0. Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`.
- Non modificare i file esistenti in `data/`.
- Niente librerie esterne, niente font scaricati.
- Tutto in italiano.
- Non rompere niente di quello che funziona già: rotazione (anche la nuova velocità variabile sull'Europa, se c'è già), trascinamento, volo verso la città, clic sui paesi, Erasmo, «A che punto sei?».

## 1. File nuovi

Copia `terra-luci.webp` in `sito/img/mondo/terra-luci.webp` e `cielo-notte.jpg` in `sito/img/mondo/cielo-notte.jpg`.

## 2. Il globo: notte con le luci (`js/globo.js`)

La terra vera è già disegnata pixel per pixel in `disegnaTexture`. La notte va calcolata lì dentro, pixel per pixel, e non più con l'ombra sfocata sopra.

1. **Carica la mappa delle luci** accanto a `terra-giorno.jpg`, nello stesso modo: `texture.luci` (Uint8, un valore per pixel, preso dal canale rosso), con le sue misure. Se non si carica, il globo funziona come oggi.

2. **Nella cache per pixel** (`texture.cache`) salva anche `sin(lat)` e `cos(lat)` di ogni pixel, che dipendono solo da zoom e latitudine come `riga` e `lonRel`. Salva anche la riga della mappa luci.

3. **A ogni fotogramma**, per ogni pixel:
   - Calcola la longitudine vera: `lon = lonRel + lon0`, come già fai con `offset`.
   - Calcola quanto è alto il sole su quel punto, con `posizioneSole()` (latitudine δ, longitudine λs):
     `s = sin(lat)·sin(δ) + cos(lat)·cos(δ)·cos(lon − λs)`.
     Per andare veloce, usa una tabella di coseni da 2048 voci, calcolata una volta.
   - Calcola il colore del giorno `G`: quello che fai già (texture × `luce` del bordo).
   - Calcola il colore della notte `N = min(G, 150) × (0.09, 0.12, 0.19) + (4, 9, 20)`. È la terra quasi spenta e blu scuro; si intravedono appena le coste.
   - Calcola quanto pesa il giorno: `giorno = smoothstep(−0.12, 0.10, s)`. Mescola `colore = G·giorno + N·(1 − giorno)`.
   - Aggiungi il crepuscolo, una sfumatura calda leggera sulla linea giorno/notte: `colore += (255, 150, 90) × 0.10 × exp(−((s + 0.02) / 0.07)²)`.
   - Aggiungi le luci delle città:
     - `L = mappaLuci[pixel] / 255 × 2.2`;
     - `buio = smoothstep(−0.02, −0.14, s)`, che vale 0 di giorno e 1 di notte piena;
     - `colore += L·buio × (255, 196, 110) × 0.95`;
     - `colore += max(L − 0.9, 0)·buio × (255, 245, 220) × 0.6`, cioè il centro bianco caldo delle città grandi.
   - Limita a 255.

   `smoothstep(a, b, x)` è il solito passaggio dolce: `t = clamp((x − a) / (b − a), 0, 1); t·t·(3 − 2t)`. Funziona anche con `a > b`.

4. **Ridisegno**: oggi la texture si ridisegna solo quando cambia `lon0`. Ridisegnala anche quando cambia il minuto: c'è già `ultimaLuce` che segna `versioneSfondo = -1`. Così la linea della notte si muove con l'ora vera.

5. **Togli il vecchio velo**: quando la texture è pronta, `disegnaNotte` non va più chiamato. Lascialo solo come riserva quando la texture non c'è.

6. **L'atmosfera** (l'alone azzurro attorno al globo) di notte va abbassata a circa un terzo, come nel riferimento.

7. **Prestazioni**: il disegno deve restare fluido a 60 fotogrammi anche mentre il globo gira e si trascina. Se serve, durante il movimento usa la cache a risoluzione ridotta che hai già (`textureInMovimento`).

## 3. Le mete di notte

Se la meta principale (Málaga, Lisbona, Barcellona, Atene, Praga, Berlino, Copenaghen, cioè `principali`) è al buio (`s < −0.02`):
- il pallino diventa una luce calda, bianco crema `#FFF4D6` con un alone arancione `rgba(255,170,70,.75)`;
- il nome va scritto in `#FFE7BF` con un'ombra scura leggera, come in `01_home_notte.png`.

Di giorno restano come sono oggi.

## 4. Il cielo e la home di notte

Il cielo della home segue l'ora vera di Málaga (lat 36.72, lon −4.42), calcolata con la stessa formula `s`:
- **Notte** (`s < −0.10`): sfondo `img/mondo/cielo-notte.jpg` al posto di `cielo-giorno.jpg` (`--mondo-cielo` in `css/mondo.css`).
- **Fra −0.10 e 0.05**: dissolvenza fra i due sfondi, con due livelli sovrapposti e l'opacità che cambia.
- Il cielo si aggiorna ogni minuto, senza ricaricare la pagina.

Testi, titolo «DOVE VAI?», barra di ricerca, menu ed Erasmo restano uguali: sono già bianchi o in vetro e si leggono bene anche sul blu notte. Controlla però il contrasto: dove un testo diventa illeggibile sul cielo scuro, sistemalo.

Accanto al globo, a sinistra, c'è il blocchetto «Il mondo adesso». Di notte scrive «☾ Sono le 23:00 a Málaga.» (con l'ora vera) e sotto «Le luci sono quelle delle città, nell'ora vera.». Di giorno scrive «☀ Sono le 12:00 a Málaga.». Se il blocchetto esiste già, aggiorna solo i testi; se non esiste, crealo come nello screenshot (piccolo, bianco, discreto).

## 5. Prova a qualsiasi ora

Aggiungi un parametro solo per le prove: `index.html?ora=23` (o `?ora=18`) finge che a Málaga siano quell'ora. Serve a controllare notte e tramonto senza aspettare. Senza parametro si usa l'ora vera.

## 6. Controllo finale

Confronta `index.html?ora=23` con `01_home_notte.png` e con il globo centrale di `02_confronto.png`, poi `index.html?ora=18` con il globo a destra. Controlla che:
- l'Europa sia una rete fitta di luci calde e il mare blu scurissimo;
- non resti traccia del vecchio velo grigio;
- di giorno (`?ora=12`) il globo sia identico a prima.

Prova il trascinamento, la rotazione, il clic su un paese e il volo su Málaga, a 1440 px e a 390 px. Non devono esserci errori in console né scatti.

Alla fine scrivimi in 5 righe cosa hai cambiato e quali file hai toccato.
