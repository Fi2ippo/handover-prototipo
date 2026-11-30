# Barra della home: il campo da compilare non deve sembrare un errore

Cartella: `riferimenti/campo_attivo_colore/`
`01_oggi_rosso.png`: «Scegli università e facoltà ▾» è scritto in rosso-arancio scuro, e sembra un errore del modulo.

---

Lavora in `sito/`. Nella barra in basso della home, il campo da compilare in quel momento (`.mondo-barra-campo[data-attivo]`, all'inizio «Università di partenza») ha il testo in `#9f3c00`, un rosso-arancio scuro che fa pensare a un errore. Va cambiato.

1. In `css/fase-erasmus.css`, nella regola `.mondo-barra-campo[data-attivo]`:
   - sostituisci `color: #9f3c00;` con `color: var(--mondo-testo);` (il blu notte `#0F1E3A` del sito);
   - aggiungi `font-weight: 600;`.

   Il valore («Scegli università e facoltà ▾», poi gli altri) deve essere pieno: senza opacità, nero-blu, ben leggibile. Così si capisce che è il campo con cui interagire.
2. Lascia il bordo arancione `var(--mondo-arancio)` e lo sfondo bianco semitrasparente: sono loro a dire «compila questo».
3. L'etichetta sopra («UNIVERSITÀ DI PARTENZA») resta com'è.
4. La freccina «▾» prende lo stesso colore del testo.
5. Al passaggio del mouse, lo sfondo del campo attivo diventa un po' più bianco (`rgba(255,255,255,.85)`), con una transizione breve.
6. Controlla anche le altre regole che colorano il campo attivo, per esempio quelle per il cielo di notte in `css/mondo.css` (righe 143–147), e il CSS per mobile. Da nessuna parte deve restare `#9f3c00` o un altro rosso sul testo dei campi.
7. Il campo attivo si legge già bene su fondo chiaro, quindi di notte resta blu notte su bianco.

## Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/` né `data/`.
- Tutto in italiano.
- Non rompere niente.

## Controllo finale

Apri `index.html` di giorno e con `?ora=23`:
- «Scegli università e facoltà ▾» deve essere blu notte pieno, con il bordo arancione;
- quando scegli l'università e il campo attivo passa ad «A che punto sei?» e poi a «Dove vuoi andare?», anche loro devono avere lo stesso stile;
- controlla anche a 390 px.

Scrivimi in 2 righe cosa hai cambiato.
