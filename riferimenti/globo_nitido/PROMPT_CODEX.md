# Globo nitido anche mentre si sposta (bordo rotondo, niente grana)

Cartella: `riferimenti/globo_nitido/`

---

Lavora in `sito/`, in `js/globo.js`. Le luci notturne restano esattamente come sono adesso: non cambiare né le mappe `terra-luci*.webp` né i colori. Se nella cartella `riferimenti/` ci sono prompt su «luci minuscole» o «luci pulite», ignorali.

## Il problema

Quando trascino il globo (e un po' anche mentre gira) l'immagine sgrana tantissimo. Il bordo del globo non è più un cerchio liscio ma una scaletta di quadratini.

## Perché succede (già verificato)

1. La terra viene calcolata in JavaScript pixel per pixel (`disegnaTexture`). Il calcolo è pesante, quindi `adattaTexture` / `qualitaTexture` abbassano la risoluzione della tela (fino a 384–640 px) appena un fotogramma supera i 12 ms. Poi la tela viene ingrandita a tutto il globo, che a schermo è più di 2000 pixel reali.
2. In `aggiornaSfondo` tutta la tela di sfondo scende al 70% mentre il globo si muove (`giorno && textureInMovimento ? .7 : 1`).
3. Il bordo del cerchio è fatto dai pixel della tela piccola (`q > 1` → trasparente). Ingrandito, diventa una scaletta.

## La soluzione: disegnare la terra con WebGL

WebGL è già dentro il browser, quindi non serve nessuna libreria. La scheda grafica calcola tutti i pixel in parallelo, a risoluzione piena, anche mentre trascini. Così non serve più abbassare la qualità.

1. **Tela WebGL fuori schermo**: crea una seconda tela (`document.createElement("canvas")`) con contesto `webgl` e `premultipliedAlpha: true`. È grande quanto il globo a schermo in pixel reali: `2R × scalaTela`, al massimo 2400. Lì disegna un solo rettangolo che copre tutta la tela.

2. **Le due mappe come texture**: `terra-giorno.jpg` e `terra-luci.webp` (la 4096; le versioni 2048 e 1024 non servono più, perché ci pensano le mipmap). Impostale così:
   - filtro `LINEAR_MIPMAP_LINEAR` in rimpicciolimento e `LINEAR` in ingrandimento, poi `generateMipmap`;
   - in orizzontale `REPEAT`, in verticale `CLAMP_TO_EDGE`.

   WebGL 1 vuole misure potenza di 2 per le mipmap: le due immagini le hanno già (2048×1024 e 4096×2048).

3. **Il programma che colora ogni pixel (fragment shader)** fa per ogni pixel gli stessi calcoli di oggi:
   - coordinate nel disco `X, Y` da −1 a 1 e `q = X² + Y²`; dove `q > 1`, trasparente;
   - `Z = sqrt(1 − q)`, latitudine e longitudine con le stesse formule di `disegnaTexture`, usando `lat0` e `lon0` passati come uniform;
   - colore del giorno: texture giorno × `(.72 + .28 · Z^.6)`;
   - altezza del sole `s` con `posizioneSole()` (latitudine e longitudine del sole come uniform);
   - giorno/notte, crepuscolo, luci delle città e nucleo bianco con gli stessi numeri usati oggi nel ciclo JavaScript. Copiali da lì, così il risultato è identico a quello attuale.
   - **Bordo liscio**: moltiplica l'opacità per `1 − smoothstep(1 − 2/D, 1, sqrt(q))`, dove `D` è il diametro in pixel. Il bordo sfuma su circa un pixel e resta un cerchio perfetto.

4. **Nel disegno**: in `disegnaTexture`, se WebGL è disponibile, aggiorna gli uniform, disegna e poi fai `ctx.drawImage(telaWebGL, cx - R, cy - R, 2 * R, 2 * R)` come oggi con `tela`. Ridisegna solo quando cambiano `lon0`, `lat0`, lo zoom, la misura o il minuto. Confini, pin, etichette e atmosfera restano disegnati come adesso, sopra.

5. **Togli le riduzioni di qualità quando c'è WebGL**:
   - in `aggiornaSfondo`, niente `.7` mentre il globo si muove;
   - `adattaTexture` e `qualitaTexture` non servono più.

   Se WebGL non c'è (raro), resta tutto il codice di oggi come riserva, senza toccarlo.

6. **Sfondo nitido**: la tela di sfondo deve sempre avere la risoluzione dello schermo (`devicePixelRatio`), anche mentre ci si muove.

## Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` né `data/`.
- Niente librerie esterne: solo WebGL del browser.
- Tutto in italiano, commenti compresi.
- Non rompere niente: rotazione lenta sull'Europa, trascinamento con inerzia, volo verso la città, clic sui paesi, cielo di notte, «Il mondo adesso», `?ora=`, zoom sulla città, versione mobile.

## Controllo finale

Apri `index.html?ora=23`, poi trascina il globo velocemente in tutte le direzioni e lascialo girare. Controlla che:
- il bordo resti un cerchio liscio;
- la terra e le luci non sgranino mai, né da ferme né in movimento;
- tutto resti fluido (sotto i 16 ms a fotogramma);
- da fermo, l'aspetto sia uguale a prima.

Prova anche `?ora=12` e il telefono a 390 px. Non devono esserci errori in console.

Scrivimi in 4 righe cosa hai cambiato e quanti millisecondi impiega un fotogramma mentre trascini.
