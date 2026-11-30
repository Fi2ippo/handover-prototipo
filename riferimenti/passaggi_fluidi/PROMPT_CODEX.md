# Passaggi tra le pagine fluidi, non a scatti

Cartella: `riferimenti/passaggi_fluidi/`

---

Lavora in `sito/`. Quando si passa da una pagina all'altra (home → città → Preparati → Vivi → Torna, il menu «Il mio Erasmus», la barra delle tappe) il cambio è a scatti. La pagina sparisce di colpo, si vede un attimo di vuoto o di sfondo e poi i pezzi compaiono uno alla volta. Il passaggio deve essere morbido e professionale, come in un'app.

## Com'è oggi (già verificato)

- In `css/azzera.css` c'è `@view-transition { navigation: auto; }` e in `css/mondo.css` (righe ~543–560) ci sono le regole `view-transition-name: mondo`. Sono le transizioni tra pagine del browser.
- Funzionano solo in Chrome e Safari recenti. **Filippo usa Firefox**, che le ignora: lì il passaggio è un taglio secco.
- Anche dove funzionano, testata, barra delle tappe ed Erasmo non hanno un nome di transizione. Per questo si ricreano a ogni pagina e «saltano».

## Cosa fare

1. **Transizione di riserva, per tutti i browser.** Aggiungi `js/passaggio.js` e un piccolo `css/passaggio.css`, caricati in tutte le pagine HTML del sito (non in `versioni/`).
   - **All'arrivo:** il contenuto della pagina (`main` e le sezioni sotto la testata) entra con `opacity 0 → 1` e `translateY(8px → 0)`, in 280 ms, con la curva `cubic-bezier(.22, 1, .36, 1)`. Lo sfondo (cielo e globo) non deve lampeggiare: resta fermo, o entra solo in dissolvenza.
   - **All'uscita:** al clic su un link interno (stessa origine, senza `target`, senza tasti modificatori, non un `#`), il contenuto esce con `opacity 1 → 0` in 180 ms, poi si naviga. Se qualcosa va storto, si naviga lo stesso entro 400 ms.
   - **Torna indietro:** con il tasto indietro del browser (`pageshow` con `persisted`), la pagina deve tornare visibile subito, mai bianca.
   - **Niente doppioni:** se il browser supporta le view transition tra pagine (`'onpagereveal' in window` o `CSS.supports('view-transition-name: a')` più `navigation`), non fare la dissolvenza in JS: lasciala al browser.
2. **Elementi fissi che non saltano.** Dai un `view-transition-name` stabile alla testata (logo e «Il mio Erasmus»), alla barra delle tappe (`.percorso-tappe`), al palloncino e alla barra di Erasmo e allo sfondo del cielo. Così nei browser che lo supportano restano fermi mentre cambia solo il contenuto. Nella tua dissolvenza JS non devono muoversi: escludili dall'animazione.
3. **La pillola della tappa attiva** (lo sfondo bianco su «Preparati», «Vivi», ecc.) deve scivolare da una tappa all'altra invece di riapparire. Usa un `view-transition-name` sulla pillola dove è supportato; in Firefox basta che compaia in dissolvenza insieme al resto.
4. **Caricamento più veloce:**
   - aggiungi `<link rel="prefetch">` per le pagine delle tappe vicine (da Preparati prefetch di Vivi e Torna, ecc.) e una regola `speculationrules` di tipo prerender «moderate» per i link interni;
   - carica il font con `rel="preload"`, se non lo fa già;
   - le immagini grandi del cielo usano `decoding="async"`.
5. **Niente scatti dentro la pagina.** Controlla che all'arrivo i blocchi non cambino posizione mentre caricano i dati: riserva l'altezza minima di card e liste (`min-height` o scheletri leggeri), così la pagina non «balla».
6. **Movimento ridotto:** con `prefers-reduced-motion: reduce` niente traslazioni né dissolvenze lunghe. Il cambio può essere istantaneo, ma senza lampi bianchi.

## Regole

- Non fare commit.
- Non cancellare file.
- Non toccare `_da_eliminare/`, `versioni/` né `data/`.
- Niente librerie esterne.
- Tutto in italiano.
- Non rompere niente: i voli del globo verso la città (`mondo-ponte`, `mondo-istantanea`), Erasmo, «A che punto sei?», `?ora=` e `?demo=aula` devono funzionare come prima.

## Controllo finale

Fai lo stesso giro in **Firefox** e in **Chrome**: home → Málaga → Preparati → Vivi → Torna → indietro col browser → menu «Il mio Erasmus». Controlla che:
- non ci siano mai lampi bianchi o di sfondo;
- testata e tappe restino ferme;
- il contenuto entri morbido;
- il tasto indietro funzioni.

Fai la prova anche a 390 px. Non devono esserci errori in console.

Scrivimi in 4 righe cosa hai cambiato e se in Firefox resta qualcosa di diverso da Chrome.
