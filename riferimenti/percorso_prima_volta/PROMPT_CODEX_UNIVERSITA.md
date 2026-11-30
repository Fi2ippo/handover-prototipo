# Prompt per Codex: rifare la scelta dell'università di partenza

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Lavora in `sito/` e in `strumenti/`. Devi rifare il pannello «La tua università di partenza» della home (`index.html`, `js/home.js`, `css/mondo.css`).

Oggi:
- mancano molte università;
- a campo vuoto propone università a caso;
- è lento e salta;
- una volta scelta un'opzione, non si torna indietro.

Guarda come deve apparire: `riferimenti/percorso_prima_volta/schermate/02_scegli_il_bando.png`.

## 1. I dati: tutte le università, ritrovabili anche con le sigle

- **Sorgente:** la lista ufficiale `dati/fonti_originali/ECHE_holders_2026-09-24.csv`, con 6564 istituti di **tutti i paesi**, non solo l'Italia. Gli studenti possono partire anche da un'università straniera.
- **Generatore:** riscrivi `strumenti/genera-universita.py`. Deve creare `sito/data/universita.json`, una voce per istituto con:
  - `codice` (Erasmus code), `nome` leggibile, `nomeBreve`, `citta`, `paese` (codice ISO), `tipo` (università oppure altro istituto);
  - `alias`: sigle e nomi comuni;
  - `partenza`: l'id della città in `sito/data/citta.json`, se c'è.
- **Attenzione alle colonne del CSV:** in alcune righe sono spostate. Per esempio, nella riga di `E  MALAGA01` (Universidad de Málaga) la città non è dove dovrebbe. Leggi il file con il modulo `csv` e controlla che città e paese siano giusti, aiutandoti con il codice Erasmus (le lettere iniziali indicano il paese e la città).
- **Nomi leggibili:** dal MAIUSCOLO a lettere normali, con gli accenti italiani («UNIVERSITA» → «Università»). Correggi i nomi rotti dell'elenco, per esempio «MARIA SANTISSIMAASSUNTA» → «Maria Santissima Assunta».
- **Alias:** crea un file a parte, `strumenti/alias-universita.json`, con le sigle e i nomi con cui gli studenti cercano davvero. Il generatore lo unisce ai dati. Come minimo:
  - LUMSA → `I  ROMA04` (Libera Università Maria Santissima Assunta)
  - UMA → `E  MALAGA01` (Universidad de Málaga)
  - Sapienza, Tor Vergata, Roma Tre, LUISS, Bocconi, Cattolica, Polimi / Politecnico di Milano, Statale di Milano, Bicocca, IULM, Ca' Foscari, Federico II, Alma Mater / Unibo, Unipd, Unito, Polito, Unifi, Unipi, Unina, Unime, Unical, Normale di Pisa.
  
  Per ognuno trova il codice Erasmus giusto nel CSV.
- Rilancia il generatore e controlla che «lumsa», «uma», «malaga», «sapienza» e «bocconi» trovino la voce giusta al primo posto.

## 2. La ricerca: veloce, tollerante, senza proposte a caso

- **Campo vuoto:** nessuna lista, solo la frase «Scrivi il nome, la sigla o la città della tua università».
- **I risultati compaiono da 2 lettere in su**, mentre scrivi, senza ritardi visibili. Prepara in anticipo un indice di testo normalizzato e cerca su quello.
- **Ricerca tollerante:**
  - ignora maiuscole, accenti, apostrofi e punteggiatura;
  - «universita», «università», «universidad», «university» e «univ» valgono come la stessa parola;
  - ogni parola scritta può essere l'inizio di una parola del nome, della città, del paese o di un alias.
- **Ordine dei risultati:**
  1. alias uguale a quello che hai scritto;
  2. nome che inizia così;
  3. parola che inizia così;
  4. città.
  
  A parità, prima le università, prima l'Italia, poi in ordine alfabetico.
- **Massimo 8 risultati.** La lista ha altezza fissa, così il pannello non salta. In ogni riga:
  - nome in grassetto, con la parte cercata evidenziata;
  - sotto, in piccolo, «città · paese».
- **Nessun risultato:** «Nessuna università trovata con "…"», più il link «Scrivila tu» che apre il modulo manuale (università, facoltà, città).
- **Tastiera completa:** ↑ e ↓ si muovono tra i risultati, Invio sceglie, Esc chiude. Usa `role="combobox"`, `role="listbox"` e `aria-activedescendant`.

## 3. I due passi e come tornare indietro

1. **Scegli l'università:** il campo si svuota e, in alto nel pannello, compare l'università scelta come pillola, con la ✕ per toglierla, più il link «Cambia».
2. **Scegli la facoltà:**
   - lo stesso campo ora cerca tra le facoltà;
   - campo vuoto: le facoltà più comuni come pillole cliccabili;
   - se la facoltà non c'è, la riga «Usa "…"» con il testo scritto.

**Tornare indietro deve essere sempre possibile:**
- la ✕ sulla pillola o «Cambia» riportano al passo 1;
- Esc, oppure un clic fuori dal pannello, chiudono **senza salvare niente** se la scelta non è finita;
- il pulsante «Annulla» in basso nel pannello fa lo stesso;
- la scelta si salva in `Contesto` **solo** quando c'è anche la facoltà;
- riaprendo il pannello quando una scelta è già salvata, si vede la scelta attuale, con «Cambia» e «Togli». «Togli» cancella la scelta e la barra torna a «Scegli università e facoltà ▾».

## 4. Dopo la scelta

- La barra in basso mostra «Nome breve · Facoltà ✓», senza anno. Se il nome è lungo, va su una riga con i puntini, e il nome completo è nel `title`.
- La città dell'università diventa il punto di partenza sulla mappa: `bando.partenza` deve funzionare anche per città straniere.
  - La linea del volo nella pagina città dice «circa Xh di volo da <città di partenza>», non più «dall'Italia».
  - Se la città di partenza e la meta sono nello stesso paese, la linea non c'è.

## Regole

- Tutto in italiano.
- Non toccare `sito/data/schede/`, `_da_eliminare/` e i file in `riferimenti/`. Non cancellare file.
- Nessuna libreria esterna.
- Non rompere il resto: il globo con la texture, la notte sfumata, la rotazione, il confronto che riparte vuoto con `?nuovo=1`.
- Prova tutto nel browser:
  - cerca «lumsa», «uma», «sapienza», «poli», «málaga» e «xyz»;
  - scegli e annulla in tutti i modi (✕, Cambia, Esc, clic fuori, Annulla, Togli);
  - ricarica la pagina a metà;
  - usa solo la tastiera;
  - guarda la pagina a 390 px.
- Non fare commit.
- Alla fine scrivimi cosa hai fatto, quanti istituti ci sono nel file e il risultato delle prove.
