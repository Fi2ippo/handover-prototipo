/* =========================================================
   HANDOVER — Home: ricerca ↔ globo ↔ scheda città ↔ percorso.
   Una sola funzione cambia la città (scegli), qualunque sia la provenienza:
   ricerca, globo, pulsanti veloci, indirizzo (?citta=…), percorso.
   ========================================================= */
(async function () {
  const $ = (id) => document.getElementById(id);
  const { esc } = Dati;

  let DEST = [];
  try { DEST = await Contesto.destinazioni(); }
  catch (_) {
    $("contenuto").innerHTML = '<p class="dest-errore">Non riesco a leggere le destinazioni. Se hai aperto il file con il doppio clic, aprilo con <b>Live Server</b> da VS Code: il browser blocca la lettura dei dati dai file locali.</p>';
    return;
  }
  const perId = Object.fromEntries(DEST.map(d => [d.id, d]));
  const perPaese = new Map();
  for (const d of DEST) {
    if (!perPaese.has(d.codicePaese)) perPaese.set(d.codicePaese, []);
    perPaese.get(d.codicePaese).push(d);
  }
  const ordineCitta = new Intl.Collator("it", { sensitivity: "base" });
  for (const lista of perPaese.values()) lista.sort((a, b) => ordineCitta.compare(a.nome, b.nome));

  const principali = ["es-malaga", "es-madrid", "es-barcelona", "pt-lisbon", "cz-prague"]
    .map(id => perId[id]).filter(Boolean);
  const paesePannello = $("pannello-paese"), paeseCitta = $("paese-citta");
  const scheda = $("scelta");
  const desktop = matchMedia("(min-width: 861px)");
  const movimentoRidotto = matchMedia("(prefers-reduced-motion: reduce)");
  let citta = null;

  /* ——— Globo (con alternativa se il canvas non c'è) ——— */
  let globo = null;
  const tela = $("globo");
  if (tela.getContext && tela.getContext("2d")) {
    globo = Globo(tela, {
      destinazioni: DEST,
      principali,
      colonna: $("colonna-globo"),
      inquadratura: $("inquadratura-globo"),
      intero: true,
      onScelta: (id) => scegli(id, "globo"),
      onPaese: ({ codice }) => scegliPaese(codice)
    });
  } else { tela.hidden = true; $("globo-aiuto").hidden = true; $("globo-nota").hidden = false; }

  /* ——— Pulsanti veloci ——— */
  if ($("veloci")) $("veloci").innerHTML = principali.map(d =>
    `<button type="button" class="chip" data-id="${d.id}" aria-pressed="false"><span class="pin" aria-hidden="true"></span>${esc(d.nome)}</button>`).join("");
  if ($("veloci")) $("veloci").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) scegli(b.dataset.id, "veloce"); });

  /* ——— Ricerca ——— */
  const campo = $("campo");
  const ricerca = Ricerca($("ricerca"), DEST, {
    onScelta: id => scegli(id, "ricerca"),
    onPassaggio: id => globo?.vaiA(id),
    onSvuota: deseleziona
  });
  $("cerca-meta").addEventListener("click", () => campo.focus());

  for (const contenuto of [scheda.querySelector(".ant-contenuto"), paeseCitta]) {
    const scorrevole = contenuto.parentElement;
    const aggiornaSfumatura = () => {
      scorrevole.toggleAttribute("data-continua", scorrevole.scrollHeight - scorrevole.clientHeight - scorrevole.scrollTop > 1);
    };
    const misura = new ResizeObserver(aggiornaSfumatura);
    misura.observe(contenuto);
    misura.observe(scorrevole);
    scorrevole.addEventListener("scroll", aggiornaSfumatura, { passive: true });
  }

  function scegliPaese(codice, daIndirizzo = false) {
    const lista = perPaese.get(codice);
    if (!lista?.length || percorsoAperto) return;
    const nome = lista[0].paese;
    citta = null;
    Anteprima.nascondi();
    scheda.hidden = true;
    document.body.classList.add("in-anteprima");
    document.body.classList.remove("in-citta");
    Testata.mostra(perId[Contesto.leggi().citta]);
    ricerca.imposta("");
    $("paese-nome").textContent = nome;
    $("paese-descrizione").textContent = lista.length + (lista.length === 1 ? " destinazione Erasmus" : " destinazioni Erasmus");
    paeseCitta.innerHTML = lista.map(d =>
      `<li><button type="button" data-id="${esc(d.id)}">${esc(d.nome)}<span aria-hidden="true">›</span></button></li>`
    ).join("");
    paesePannello.hidden = false;
    paeseCitta.parentElement.scrollTop = 0;
    globo?.selezionaPaese(codice);
    if (daIndirizzo) globo?.vaiA((lista.find(d => d.capitale) ?? lista[0]).id);
    globo?.sposta(-1);
    history.replaceState(null, "", "?paese=" + encodeURIComponent(codice));
    if (!daIndirizzo) $("paese-nome").focus({ preventScroll: true });
  }

  paeseCitta.addEventListener("click", e => {
    const bottone = e.target.closest("button[data-id]");
    if (bottone) scegli(bottone.dataset.id, "paese");
  });

  /* ——— Scegliere una città (da qualunque parte) ——— */
  function scegli(id, da) {
    const d = perId[id]; if (!d) return;
    paesePannello.hidden = true;
    citta = id;
    if (da === "globo" || da === "ricerca" || da === "paese") Contesto.registraVista(id);
    Testata.mostra(perId[Contesto.leggi().citta] ?? d);
    ricerca.imposta(d.nome);
    document.querySelectorAll("#veloci .chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
    globo?.seleziona(id);
    Anteprima.mostra(d);
    document.body.classList.add("in-anteprima", "in-citta");
    if (!percorsoAperto) globo?.sposta(-1);
    scheda.hidden = percorsoAperto;
    if (da === "paese") $("scelta-chiudi").focus({ preventScroll: true });
    // La scelta della destinazione si salva dal pulsante «Scegli» della scheda.
    history.replaceState(null, "", "?citta=" + encodeURIComponent(id) + (percorsoAperto ? "&percorso=1" : ""));
    if (percorsoAperto) disegnaPassoAttuale();
    if (da === "globo" && !desktop.matches) scheda.scrollIntoView({ behavior: movimentoRidotto.matches ? "auto" : "smooth", block: "nearest" });
  }
  function deseleziona() {
    Anteprima.nascondi();
    citta = null;
    percorsoAperto = false;
    $("scoperta").hidden = false;
    $("percorso").hidden = true;
    paesePannello.hidden = scheda.hidden = true;
    globo?.pausa(false);
    globo?.sposta(0);
    document.body.classList.remove("in-anteprima", "in-citta");
    Testata.mostra(perId[Contesto.leggi().citta]);
    document.querySelectorAll("#veloci .chip").forEach(b => b.setAttribute("aria-pressed", "false"));
    globo?.seleziona(null);
    history.replaceState(null, "", location.pathname);
  }
  $("scelta-chiudi").addEventListener("click", () => { ricerca.imposta(""); deseleziona(); campo.focus(); });
  function chiudiPaese() {
    deseleziona();
    if (!tela.hidden) tela.focus({ preventScroll: true });
  }
  $("paese-chiudi").addEventListener("click", chiudiPaese);
  $("globo").setAttribute("data-pronto", "1");

  /* ——— Percorso: città → periodo → casa → riepilogo ——— */
  const UNIVERSITA = ["IULM · Milano", "Università di Bologna", "Politecnico di Milano", "Sapienza · Roma", "Università di Padova", "Università di Torino", "Altra università"];
  const AREE = ["Comunicazione", "Economia", "Design", "Ingegneria", "Giurisprudenza", "Lettere e lingue", "Altro"];
  const PASSI = [
    { chiave: "periodo", titolo: (d) => `Quando parti per ${d.nome}?`, perche: "Ti mostriamo le scadenze giuste e chi parte nel tuo stesso periodo.",
      opzioni: ["Primavera 2027", "Autunno 2027", "Anno intero 2027/28", "Non lo so ancora"] },
    { chiave: "origine", tipo: "origine", titolo: () => "Da dove parti?", perche: "Così leggi prima i racconti di chi ha fatto la tua stessa strada: stessa università, stesso corso." },
    { chiave: "casa", titolo: () => "Hai già una casa?", perche: "Se no, la guida alla casa diventa la prima cosa del tuo Erasmus.",
      opzioni: ["No, devo trovarla", "Sì, ho già una sistemazione", "Non lo so ancora"] }
  ];
  let percorsoAperto = false, passo = 0;   // 0, 1 = domande; 2 = riepilogo

  function apriPercorso(da) {
    if (!citta) return;
    Contesto.scegliCitta(citta);
    Testata.mostra(perId[citta]);
    percorsoAperto = true;
    const c = Contesto.leggi();
    passo = da != null ? da : (!c.periodo ? 0 : !c.origine ? 1 : !c.casa ? 2 : 3);
    $("scelta").hidden = true; $("scoperta").hidden = true; $("percorso").hidden = false; window.scrollTo(0, 0);
    globo?.pausa(true);
    history.replaceState(null, "", "?citta=" + encodeURIComponent(citta) + "&percorso=1");
    disegnaPassoAttuale();
    $("indietro").focus();
  }
  function chiudiPercorso() {
    percorsoAperto = false;
    $("percorso").hidden = true; $("scoperta").hidden = false; if (citta) $("scelta").hidden = false;
    globo?.pausa(false);
    history.replaceState(null, "", citta ? "?citta=" + encodeURIComponent(citta) : location.pathname);
    $("inizia").focus();
  }
  function disegnaPassoAttuale() {
    const d = perId[citta], c = Contesto.leggi();
    const totale = PASSI.length + 1;
    $("percorso-passo").textContent = passo < PASSI.length ? `Domanda ${passo + 1} di ${PASSI.length}` : "Riepilogo";
    $("barra").style.width = ((passo + 1) / totale * 100) + "%";
    // Riassunto: le risposte già date, ognuna si può cambiare
    const voci = [{ testo: d.nome, vai: "citta" }];
    if (c.periodo) voci.push({ testo: c.periodo, vai: 0 });
    if (c.origine) voci.push({ testo: c.origine, vai: 1 });
    if (c.casa) voci.push({ testo: c.casa === "No, devo trovarla" ? "Cerco casa" : c.casa, vai: 2 });
    $("riassunto").hidden = passo >= PASSI.length;   // nel riepilogo lo spazio va alla lista
    $("riassunto").innerHTML = voci.map(v => `<li><button type="button" data-vai="${v.vai}">${esc(v.testo)}</button></li>`).join("");

    const box = $("domanda");
    if (passo < PASSI.length && PASSI[passo].tipo === "origine") {
      const [uni, area] = (c.origine || " · ").split(" — ");
      const sel = (id, etichetta, lista, val) => `<label class="campo-sel" for="${id}"><span>${etichetta}</span><select id="${id}"><option value="">Scegli…</option>${lista.map(x => `<option${x === val ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
      box.innerHTML = `<h2>${esc(PASSI[passo].titolo(d))}</h2><p class="perche">${esc(PASSI[passo].perche)}</p>
        <div class="opzioni">${sel("sel-uni", "La tua università", UNIVERSITA, uni)}${sel("sel-area", "La tua area di studio", AREE, area)}
        <p class="errore" id="errore-origine" hidden>Scegli università e area per continuare.</p>
        <button type="button" class="btn btn-pieno" data-continua>Continua</button></div>`;
    } else if (passo < PASSI.length) {
      const p = PASSI[passo];
      box.innerHTML = `<h2 id="domanda-titolo">${esc(p.titolo(d))}</h2><p class="perche">${esc(p.perche)}</p>
        <div class="opzioni" role="group" aria-labelledby="domanda-titolo">${p.opzioni.map(o =>
          `<button type="button" class="opzione" data-risposta="${esc(o)}" aria-pressed="${c[p.chiave] === o}">${esc(o)}<span aria-hidden="true">→</span></button>`).join("")}</div>`;
    } else {
      const casa = c.casa === "No, devo trovarla";
      box.innerHTML = `<h2>Il tuo Erasmus a ${esc(d.nome)} è pronto.</h2>
        <p class="perche">Ecco le prime cose da fare. La lista si aggiorna mentre usi il sito.</p>
        <div class="checklist" id="checklist-riepilogo"></div>
        <div class="opzioni" style="margin-top:16px">
          <a class="btn btn-pieno" href="mio-erasmus.html">Apri il mio Erasmus</a>
          <a class="btn btn-linea" href="${casa ? "casa.html" : "destinazione.html?id=" + encodeURIComponent(d.id) + "#racconti"}">${casa ? "Guida alla casa" : "Leggi i racconti"}</a>
        </div>`;
      Checklist.disegna($("checklist-riepilogo"), d.nome, { compatta: true });
      box.insertAdjacentHTML("beforeend", `
        <p class="fine-nota">I progressi restano su questo dispositivo: non chiediamo telefono né email.</p>`);
    }
    $("indietro").textContent = passo === 0 ? "← Torna alla ricerca" : "← Indietro";
  }
  $("domanda").addEventListener("click", (e) => {
    if (e.target.closest("[data-continua]")) {
      const u = $("sel-uni").value, a = $("sel-area").value;
      if (!u || !a) { $("errore-origine").hidden = false; return; }
      Contesto.aggiorna({ origine: u + " — " + a }); passo++; disegnaPassoAttuale(); return;
    }
    const b = e.target.closest("[data-risposta]"); if (!b) return;
    Contesto.aggiorna({ [PASSI[passo].chiave]: b.dataset.risposta });
    Testata.mostra(perId[citta]);
    passo++; disegnaPassoAttuale();
    const primo = $("domanda").querySelector("button, a"); if (primo) primo.focus();
  });
  $("riassunto").addEventListener("click", (e) => {
    const b = e.target.closest("[data-vai]"); if (!b) return;
    if (b.dataset.vai === "citta") { chiudiPercorso(); campo.focus(); campo.select(); return; }
    passo = Number(b.dataset.vai); disegnaPassoAttuale();
  });
  $("indietro").addEventListener("click", () => { if (passo === 0) chiudiPercorso(); else { passo--; disegnaPassoAttuale(); } });
  $("esci").addEventListener("click", chiudiPercorso);
  $("inizia").addEventListener("click", () => apriPercorso());
  window.addEventListener("handover:scelta", ({ detail }) => {
    if (detail.azione === "ripristina") scegli(detail.destinazione.id, "ripristino");
    else {
      ricerca.imposta("");
      deseleziona();
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (percorsoAperto) chiudiPercorso();
    else if (!paesePannello.hidden) chiudiPaese();
  });

  /* ——— Partenza: dall'indirizzo o dal contesto salvato ——— */
  const par = new URLSearchParams(location.search);
  const iniziale = par.has("citta") ? Contesto.idCitta(par.get("citta")) : Contesto.leggi().citta;
  Testata.mostra(perId[Contesto.leggi().citta]);
  if (perPaese.has(par.get("paese"))) scegliPaese(par.get("paese"), true);
  else if (iniziale && perId[iniziale]) { scegli(iniziale, "indirizzo"); if (par.get("percorso") === "1") apriPercorso(); }

  window.addEventListener("pageshow", e => {
    if (e.persisted) Testata.mostra(perId[Contesto.leggi().citta] ?? perId[citta]);
  });

  // Per le prove automatiche
  window.__handover = { scegli, apriPercorso, chiudiPercorso, stato: () => ({ citta, percorsoAperto, passo, globo: globo && globo.stato() }) };
})();
