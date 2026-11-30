# Prompt per Codex: il titolo curvo della home diventa «DOVE VAI?»

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Nella home (`sito/index.html` e il suo CSS/JS) il titolo curvo sul globo è troppo lungo. Cambia **solo il testo e la dimensione**, il resto resta uguale. Il riferimento è l'immagine `riferimenti/percorso_prima_volta/schermate/10-home-titolo-dove-vai-corto.png`.

**Il testo e i colori.** Il titolo diventa «DOVE VAI?»: «DOVE VAI» in bianco, il «?» in arancione `#FF7A1A`. Niente più «IN ERASMUS».

**La curva.** È la stessa di prima: un arco con lo stesso centro del globo, appena sopra il bordo, con la scritta centrata in alto.

**La dimensione.** Il testo è più corto, quindi il carattere è più grande: circa 96 px a 1440 px di larghezza. Resta Archivo, peso 900, `font-stretch: 125%`, con la stessa ombra leggera. Le lettere sono vicine ma non si toccano.

**Da telefono (390 px)** la scritta è la stessa, a circa 44 px.

**L'accessibilità resta com'è.** Il titolo nascosto per i lettori di schermo dice ancora «Dove vai in Erasmus?», e anche il titolo della scheda del browser resta «HANDOVER · Dove vai in Erasmus?».

**Se il titolo curvo non c'è ancora**, applica prima `riferimenti/percorso_prima_volta/PROMPT_CODEX_TITOLO_HOME.md` con queste modifiche al testo e alla dimensione.

**Regole:**

- Non fare commit.
- Non cancellare file.
- Non toccare `data/` e `_da_eliminare/`.
- Niente librerie esterne.
- Non rompere il resto della home.

**Prova** a 1440, 1024 e 390 px, poi scrivimi cosa hai cambiato.
