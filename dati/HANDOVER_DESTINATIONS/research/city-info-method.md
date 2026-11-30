# Dati per le City Preview: metodo (19/11/2026)

Tre file nuovi in `data/`. Gli ID delle città sono gli stessi di `cities.json`.

| File | Contenuto | Città |
|---|---|---|
| `city-languages.json` | Lingua principale e fino a due secondarie, con un'etichetta pronta da mostrare | tutte |
| `city-climate-seasons.json` | Temperatura media di inverno, primavera, estate e autunno, più la pioggia annua | quelle con una stazione WMO entro 30 km |
| `city-practical.json` | Trasporti in una riga, quartieri per studenti, vita Erasmus | tutte (i quartieri solo per 16 città) |

## Lingue

**Principale:** la lingua più usata in città.

**Secondarie:**
- al massimo due;
- solo se le parla abitualmente una parte rilevante della popolazione (indicativamente almeno il 10%), oppure se sono co-ufficiali e usate ogni giorno;
- l'inglese non viene aggiunto solo perché lo conoscono in molti.

**Stato del dato:**
- `verified`: c'è un dato statistico consultato e citato. Riguarda Barcellona, Bruxelles, Montréal, Hong Kong, Singapore e Miami.
- `estimated`: deduzione geografico-linguistica motivata. La regola generale è la lingua prevalente del paese. Le eccezioni sono documentate per Catalogna, Comunità Valenciana, Baleari, Paesi Baschi, Galizia, Svizzera francese e italiana, Belgio francofono, Bolzano, paesi baltici, Macedonia del Nord, Bosnia, città del Galles, province curde della Turchia, India, Cina meridionale e Sudafrica.

**Casi da leggere con la nota:**
- **Riga:** nel censimento 2011 il russo era la lingua usata in casa dal 55,8% degli abitanti. Dati comunali più recenti non esistono. In elenco è indicato prima il lettone, che è la lingua della vita pubblica.
- **Sudafrica:** l'ordine delle lingue non è verificato.

## Clima stagionale

**Fonte.** Normali WMO 1991–2020. Sono i file composti di temperatura media, massima, minima e pioggia dell'archivio NOAA NCEI 0253808, che contengono tutte le stazioni del mondo.

**Abbinamento.** Per ogni città si prende la stazione più vicina entro 30 km che ha tutti i 12 mesi. Se manca la temperatura media, si usa la media tra massime e minime, e la nota lo segnala.

**Controllo di quota.** Sono state scartate le stazioni di montagna non rappresentative della città: Col du Grand-Saint-Bernard per Aosta, Paganella per Trento, Izaña per La Orotava, Vârful Omu per Brașov e altre.

Al loro posto c'è una stazione alternativa quando ne esiste una a quota simile:
- **Bogotá:** El Dorado.
- **Almaty:** Almaty OGMS.
- **Clausthal-Zellerfeld:** Braunlage.
- **Wiesbaden:** Frankfurt/Main.

Altrimenti il dato manca.

**Stagioni.** Si usano quelle meteorologiche:
- inverno: dicembre–febbraio;
- primavera: marzo–maggio;
- estate: giugno–agosto;
- autunno: settembre–novembre.

Nell'emisfero sud le stagioni sono invertite.

**Lisbona.** Il Portogallo non è nell'archivio WMO. Per Lisbona si usa la tabella IPMA riportata da Wikipedia, con stato `unverified`.

**Bangor.** È stata corretta in Bangor (Galles), sede della Bangor University. La stazione usata è Valley, a 27 km.

## Trasporti in una riga

- **Metro e tram/metro leggera:** dagli elenchi Wikipedia dei sistemi esistenti, consultati il 19/11/2026. Stato `verified`, con fonte enciclopedica.
- **Autobus:** è una deduzione, perché ogni città universitaria ha autobus urbani.
- **Treni suburbani:** non inclusi.

## Quartieri per studenti

I quartieri sono raccolti solo per le 16 città approfondite.

- **Roma e Amsterdam (`verified`):** la fonte è la pagina dell'università (Sapienza, UvA).
- **Le altre 14 (`estimated`):** la fonte è una guida di settore (piattaforme di alloggi o blog universitari). Le guide sono commerciali e vanno confermate con i racconti degli studenti.

## Vita Erasmus

La frase è il numero di università con Carta Erasmus presenti in città, dall'elenco ufficiale ECHE del 24/09/2026. Il dato è verificabile e uguale per tutte le città.

Le associazioni ESN locali non sono state aggiunte: la pagina delle sezioni di esn.org blocca l'accesso automatico con un controllo anti-bot, che non è stato aggirato.
