/* =========================================================
   HANDOVER — Home: ricerca ↔ globo ↔ Paese ↔ città ↔ percorso.
   Una sola funzione cambia la città (scegli), qualunque sia la provenienza:
   ricerca, globo, elenco del Paese o indirizzo (?citta=…).
   ========================================================= */
(async function () {
  const $ = (id) => document.getElementById(id);
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const { esc } = Dati;

  let DEST = [];
  try { DEST = await Contesto.destinazioni(); }
  catch (_) {
    $("contenuto").innerHTML = '<p class="dest-errore" style="padding:60px 0">Non riesco a leggere le destinazioni. Se hai aperto il file con il doppio clic, aprilo con <b>Live Server</b> da VS Code: il browser blocca la lettura dei dati dai file locali.</p>';
    return;
  }
  const perId = new Map(DEST.map(d => [d.id, d]));
  const desktop = matchMedia("(min-width: 861px)");
  const perPaese = new Map();
  for (const d of DEST) {
    if (!perPaese.has(d.codicePaese)) perPaese.set(d.codicePaese, {
      codice: d.codicePaese, nome: d.paese, citta: [], centro: d,
    });
    const gruppo = perPaese.get(d.codicePaese);
    gruppo.citta.push(d);
    if (d.capitale || (!gruppo.centro.capitale && (d.universita ?? 0) > (gruppo.centro.universita ?? 0))) gruppo.centro = d;
  }
  for (const gruppo of perPaese.values()) {
    gruppo.citta.sort((a, b) => a.nome.localeCompare(b.nome, "it", { sensitivity: "base" }) || a.id.localeCompare(b.id));
  }
  let citta = null, paese = null;
  let sequenza = 0, chiusuraScheda;
  const movimento = matchMedia("(prefers-reduced-motion: reduce)");
  const pannello = $("scelta"), pannelloPaese = $("pannello-paese"), elencoPaese = $("paese-citta");
  const comandi = $("comandi-selezione"), riapri = $("riapri-scheda");
  const barra = $("barra-home"), voci = $("voci-testata"), menuEsteso = $("menu-esteso");
  const marchio = barra.querySelector(".marchio");
  function misuraMenu(sistemaRiga = false) {
    const larghezza = Math.ceil(menuEsteso.getBoundingClientRect().width);
    voci.style.setProperty("--larghezza-menu", larghezza + "px");
    if (desktop.matches) return;
    if (sistemaRiga) {
      const stile = getComputedStyle(barra);
      const spazio = barra.clientWidth - parseFloat(stile.paddingLeft) - parseFloat(stile.paddingRight);
      barra.classList.toggle("menu-a-capo", larghezza + marchio.offsetWidth > spazio);
    }
    barra.style.setProperty("--altezza-menu", menuEsteso.offsetHeight + "px");
  }
  new ResizeObserver(() => misuraMenu()).observe(menuEsteso);
  window.addEventListener("resize", () => misuraMenu(true));

  /* ——— Globo (con alternativa se il canvas non c'è) ——— */
  let globo = null;
  const tela = $("globo");
  if (tela.getContext && tela.getContext("2d")) {
    globo = Globo(tela, {
      destinazioni: DEST,
      onScelta: (id) => scegli(id, "globo"),
      onPaese: (voce) => scegliPaese(voce, "globo")
    });
  } else { tela.hidden = true; $("globo-aiuto").hidden = true; $("globo-nota").hidden = false; }

  /* ——— Ricerca ——— */
  const campo = $("campo"), lista = $("suggerimenti"), svuota = $("svuota");
  let risultati = [], attivo = -1;

  function cerca(q) {
    const n = norm(q); if (!n) return [];
    const cittaTrovate = DEST.map(d => {
      const nomi = [d.nome, d.nomeUfficiale].map(norm);
      const paesi = [d.paese, d.codicePaese].map(norm);
      let punti = 0;
      if (nomi.includes(n)) punti = 4;
      else if (nomi.some(x => x.startsWith(n))) punti = 3;
      else if (nomi.some(x => x.includes(n))) punti = 2;
      else if (paesi.some(x => x.startsWith(n) || x.includes(n))) punti = 1;
      return { d, punti };
    }).filter(r => r.punti);
    if (desktop.matches) {
      for (const p of perPaese.values()) {
        const nome = norm(p.nome);
        const esatto = nome === n || norm(p.codice) === n;
        if (esatto || (n.length > 1 && nome.startsWith(n))) {
          cittaTrovate.push({
            d: { id: "paese-" + p.codice, nome: p.nome, paese: "", gruppo: p },
            punti: esatto ? 5 : 2.5,
          });
        }
      }
    }
    return cittaTrovate.sort((a, b) => b.punti - a.punti || a.d.nome.localeCompare(b.d.nome, "it"))
      .slice(0, 8).map(r => r.d);
  }

  function confermaRisultato(voce) {
    if (!voce) return;
    if (voce.gruppo) scegliPaese(voce.gruppo, "ricerca");
    else scegli(voce.id, "ricerca");
  }

  function evidenzia(testo, q) {
    const i = norm(testo).indexOf(norm(q));
    if (i < 0 || !q.trim()) return esc(testo);
    return esc(testo.slice(0, i)) + "<mark>" + esc(testo.slice(i, i + q.trim().length)) + "</mark>" + esc(testo.slice(i + q.trim().length));
  }
  function mostraLista() {
    const q = campo.value;
    svuota.hidden = !q;
    if (!q.trim()) { risultati = []; attivo = -1; chiudiLista(); return; }
    risultati = cerca(q); attivo = risultati.length ? 0 : -1;
    if (!risultati.length) {
      lista.innerHTML = `<li class="vuoto" role="option" aria-disabled="true">Nessuna destinazione per «${esc(q)}».</li>`;
    } else {
      lista.innerHTML = risultati.map((d, i) =>
        `<li id="opz-${d.id}" role="option" data-id="${d.id}" aria-selected="${i === attivo}"><span class="pin" aria-hidden="true"></span><span class="nome">${evidenzia(d.nome, q)}</span><span class="paese">${d.gruppo ? "Paese" : evidenzia(d.paese, q)}</span></li>`).join("");
    }
    lista.hidden = false; campo.setAttribute("aria-expanded", "true");
    aggiornaAttivo();
  }
  function aggiornaAttivo() {
    [...lista.querySelectorAll("[data-id]")].forEach((li, i) => li.setAttribute("aria-selected", i === attivo));
    const d = risultati[attivo];
    if (d) campo.setAttribute("aria-activedescendant", "opz-" + d.id);
    else campo.removeAttribute("aria-activedescendant");
  }
  function chiudiLista() { lista.hidden = true; campo.setAttribute("aria-expanded", "false"); campo.removeAttribute("aria-activedescendant"); }

  campo.addEventListener("input", mostraLista);
  campo.addEventListener("focus", () => { if (campo.value.trim() && !citta) mostraLista(); });
  campo.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (lista.hidden) { mostraLista(); e.preventDefault(); return; }
      if (!risultati.length) return;
      e.preventDefault();
      attivo = (attivo + (e.key === "ArrowDown" ? 1 : -1) + risultati.length) % risultati.length;
      aggiornaAttivo();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const d = lista.hidden ? cerca(campo.value)[0] : risultati[attivo];
      confermaRisultato(d);
    } else if (e.key === "Escape" && !lista.hidden) {
      e.preventDefault();
      chiudiLista();
    }
  });
  lista.addEventListener("mousedown", (e) => e.preventDefault());       // il campo non perde il focus
  lista.addEventListener("click", e => {
    const li = e.target.closest("[data-id]");
    if (li) confermaRisultato(risultati.find(d => d.id === li.dataset.id));
  });
  document.addEventListener("click", (e) => { if (!$("ricerca").contains(e.target)) chiudiLista(); });
  svuota.addEventListener("click", ricomincia);

  /* La navbar entra insieme alla scheda dopo l'arrivo del globo. */
  function mostraMenu(d) {
    Contesto.mostra($("contesto"), DEST, d.id);
    misuraMenu(voci.inert);
    if (voci.inert) voci.scrollLeft = 0;
    barra.classList.add("barra-completa");
    voci.inert = false;
  }

  function chiudiMenu() {
    voci.inert = true;
    barra.classList.remove("barra-completa");
  }

  function apriScheda(d) {
    clearTimeout(chiusuraScheda);
    Anteprima.mostra(d);
    pannello.classList.remove("anteprima-uscita");
    pannello.hidden = false;
    pannello.inert = false;
    document.body.classList.remove("scheda-chiusa");
    riapri.hidden = true;
    riapri.setAttribute("aria-controls", pannello.id);
    comandi.hidden = false;
  }

  function mostraAnteprima(d, da) {
    apriScheda(d);
    if (voci.inert) mostraMenu(d);
    $("stato-destinazione").textContent = d.nome + " selezionata.";
    if (da === "globo" && matchMedia("(max-width: 860px)").matches) {
      pannello.scrollIntoView({ behavior: movimento.matches ? "instant" : "smooth", block: "nearest" });
    }
  }

  function nascondiAnteprima(animata = true) {
    clearTimeout(chiusuraScheda);
    Anteprima.nascondi();
    pannello.inert = true;
    if (pannello.hidden || !animata || movimento.matches) {
      pannello.hidden = true;
      pannello.classList.remove("anteprima-uscita");
      return;
    }
    pannello.classList.add("anteprima-uscita");
    chiusuraScheda = setTimeout(() => {
      pannello.hidden = true;
      pannello.classList.remove("anteprima-uscita");
    }, 180);
  }

  function chiudiScheda() {
    if (paese) {
      if (pannelloPaese.hidden) return;
      pannelloPaese.hidden = true;
    } else {
      if (!citta || pannello.inert || pannello.hidden) return;
      nascondiAnteprima();
    }
    document.body.classList.add("scheda-chiusa");
    riapri.hidden = false;
    riapri.focus({ preventScroll: true });
  }

  function riapriScheda() {
    if (riapri.hidden) return;
    if (paese) {
      apriPannelloPaese();
      $("paese-chiudi").focus({ preventScroll: true });
    } else if (citta) {
      apriScheda(perId.get(citta));
      $("scelta-chiudi").focus({ preventScroll: true });
    }
  }

  function apriPannelloPaese() {
    pannelloPaese.hidden = false;
    document.body.classList.remove("scheda-chiusa");
    riapri.hidden = true;
    riapri.setAttribute("aria-controls", pannelloPaese.id);
    comandi.hidden = false;
  }

  function chiudiPaese() {
    if (!paese) return;
    paese = null;
    pannelloPaese.hidden = true;
  }

  function scegliPaese(info, da) {
    if (!desktop.matches || percorsoAperto) return;
    const { codice } = info;
    const gruppo = perPaese.get(codice);
    const nome = gruppo?.nome ?? info.nome;
    const punto = info.punto ?? gruppo?.centro;
    if (!punto) return;

    const token = ++sequenza;
    nascondiAnteprima(false);
    citta = null;
    chiudiMenu();
    comandi.hidden = true;
    riapri.hidden = true;
    document.body.classList.remove("in-anteprima", "scheda-chiusa");
    paese = codice;
    chiudiLista();
    campo.value = da === "ricerca" ? nome : "";
    svuota.hidden = !campo.value;

    const cittaPaese = gruppo?.citta ?? [];
    $("paese-nome").textContent = nome;
    $("paese-descrizione").textContent = cittaPaese.length
      ? cittaPaese.length + (cittaPaese.length === 1 ? " destinazione Erasmus" : " destinazioni Erasmus")
      : "Destinazioni Erasmus";
    elencoPaese.innerHTML = cittaPaese.map(d =>
      `<li><button type="button" data-id="${esc(d.id)}">${esc(d.nome)}<span aria-hidden="true">›</span></button></li>`
    ).join("");
    elencoPaese.hidden = !cittaPaese.length;
    $("paese-vuoto").hidden = !elencoPaese.hidden;
    pannelloPaese.hidden = true;
    history.replaceState(null, "", "?paese=" + encodeURIComponent(codice) + "&citta=");
    $("stato-destinazione").textContent = nome + " selezionato.";
    const arrivo = () => {
      if (sequenza !== token || percorsoAperto) return;
      apriPannelloPaese();
      elencoPaese.scrollTop = 0;
      if (da === "ricerca") $("paese-nome").focus({ preventScroll: true });
    };
    if (globo) globo.selezionaPaese(codice, punto, da !== "globo", arrivo);
    else arrivo();
  }

  elencoPaese.addEventListener("click", e => {
    const bottone = e.target.closest("button[data-id]");
    if (bottone) scegli(bottone.dataset.id, "paese");
  });
  $("paese-chiudi").addEventListener("click", chiudiScheda);

  function scegli(id, da) {
    const d = perId.get(id);
    if (!d || percorsoAperto) return;
    chiudiLista();
    campo.value = d.nome;
    svuota.hidden = false;
    if (citta === id) { riapriScheda(); return; }
    chiudiPaese();

    const token = ++sequenza;
    if (citta) nascondiAnteprima();
    riapri.hidden = true;
    document.body.classList.remove("scheda-chiusa");
    citta = id;
    document.body.classList.add("in-anteprima");
    if (!voci.inert) mostraMenu(d);
    $("apri").href = "destinazione.html?id=" + encodeURIComponent(id);
    history.replaceState(null, "", "?citta=" + encodeURIComponent(id));
    if (d.approfondita) Contesto.scheda(d).catch(() => {});
    Contesto.fonti().catch(() => {});
    const arrivo = () => {
      if (sequenza === token && !percorsoAperto) mostraAnteprima(d, da);
    };
    if (globo) globo.seleziona(id, arrivo);
    else arrivo();
  }

  function deseleziona() {
    if (!citta && !paese) return;
    chiudiPaese();
    sequenza++;
    citta = null;
    nascondiAnteprima(!desktop.matches);
    chiudiMenu();
    comandi.hidden = true;
    riapri.hidden = true;
    document.body.classList.remove("in-anteprima", "scheda-chiusa");
    globo?.torna();
    $("stato-destinazione").textContent = "Destinazione rimossa.";
    history.replaceState(null, "", Contesto.leggi().citta ? "?citta=" : location.pathname);
  }

  function ricomincia() {
    campo.value = "";
    svuota.hidden = true;
    chiudiLista();
    deseleziona();
    campo.focus({ preventScroll: true });
  }

  $("scelta-chiudi").addEventListener("click", chiudiScheda);
  $("torna-esplorazione").addEventListener("click", ricomincia);
  riapri.addEventListener("click", riapriScheda);
  marchio.addEventListener("click", e => {
    if ((!citta && !paese) || percorsoAperto || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    ricomincia();
  });
  tela.setAttribute("data-pronto", "1");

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
  let percorsoAperto = false, passo = 0;

  function apriPercorso(da) {
    if (!citta) return;
    const prima = Contesto.leggi();
    Contesto.aggiorna(prima.citta === citta ? { citta } : { citta, periodo: "", casa: "", fatti: {}, lette: [] });
    mostraMenu(perId.get(citta));
    percorsoAperto = true;
    const c = Contesto.leggi();
    passo = da != null ? da : (!c.periodo ? 0 : !c.origine ? 1 : !c.casa ? 2 : 3);
    nascondiAnteprima(false);
    comandi.hidden = true;
    $("scoperta").hidden = true; $("percorso").hidden = false; window.scrollTo(0, 0);
    if (globo) { globo.pausa(true); if (!matchMedia("(max-width: 860px)").matches) globo.sposta(-0.16); }
    history.replaceState(null, "", "?citta=" + encodeURIComponent(citta) + "&percorso=1");
    disegnaPassoAttuale();
    $("indietro").focus();
  }
  function chiudiPercorso() {
    percorsoAperto = false;
    $("percorso").hidden = true; $("scoperta").hidden = false;
    const token = sequenza;
    const tornaAllaScheda = () => {
      if (!citta || sequenza !== token || percorsoAperto) return;
      mostraAnteprima(perId.get(citta));
      $("inizia").focus({ preventScroll: true });
    };
    if (globo) {
      globo.pausa(false);
      globo.sposta(0, Boolean(citta), tornaAllaScheda);
    } else tornaAllaScheda();
    history.replaceState(null, "", citta ? "?citta=" + encodeURIComponent(citta) : location.pathname);
  }
  function disegnaPassoAttuale() {
    const d = perId.get(citta), c = Contesto.leggi();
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
      const cercaCasa = c.casa === "No, devo trovarla";
      const guidaCasa = cercaCasa && d.id === "es-malaga";
      const paginaCitta = "destinazione.html?id=" + encodeURIComponent(d.id);
      const urlSecondario = guidaCasa ? "casa.html" : paginaCitta + (cercaCasa ? "" : "#racconti");
      const testoSecondario = guidaCasa ? "Guida alla casa" : cercaCasa ? "Torna alla città" : "Leggi i racconti";
      box.innerHTML = `<h2>Il tuo Erasmus a ${esc(d.nome)} è pronto.</h2>
        <p class="perche">Ecco le prime cose da fare. La lista si aggiorna mentre usi il sito.</p>
        <div class="checklist" id="checklist-riepilogo"></div>
        <div class="opzioni" style="margin-top:16px">
          <a class="btn btn-pieno" href="mio-erasmus.html">Apri il mio Erasmus</a>
          <a class="btn btn-linea" href="${urlSecondario}">${testoSecondario}</a>
        </div>`;
      Checklist.disegna($("checklist-riepilogo"), d.nome, { compatta: true });
      box.insertAdjacentHTML("beforeend", `
        <p class="fine-nota">I progressi restano su questo dispositivo: non chiediamo telefono né email.</p>`);
    }
    $("indietro").textContent = passo === 0 ? "← Torna alla ricerca" : "← Indietro";
  }
  $("domanda").addEventListener("change", () => {
    const avviso = $("errore-origine");
    if (avviso && $("sel-uni").value && $("sel-area").value) avviso.hidden = true;
  });
  $("domanda").addEventListener("click", (e) => {
    if (e.target.closest("[data-continua]")) {
      const u = $("sel-uni").value, a = $("sel-area").value;
      if (!u || !a) { $("errore-origine").hidden = false; return; }
      Contesto.aggiorna({ origine: u + " — " + a }); passo++; disegnaPassoAttuale(); return;
    }
    const b = e.target.closest("[data-risposta]"); if (!b) return;
    Contesto.aggiorna({ [PASSI[passo].chiave]: b.dataset.risposta });
    mostraMenu(perId.get(citta));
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
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    if (percorsoAperto) chiudiPercorso();
    else chiudiScheda();
  });

  /* ——— Partenza: dall'indirizzo o dal contesto salvato ——— */
  const par = new URLSearchParams(location.search);
  const iniziale = Contesto.cittaCorrente();
  const paeseIniziale = perPaese.get(par.get("paese"));
  if (paeseIniziale && !par.get("citta")) scegliPaese(paeseIniziale, "indirizzo");
  else if (iniziale && perId.has(iniziale)) { scegli(iniziale, "indirizzo"); if (par.get("percorso") === "1") apriPercorso(); }

  // Per le prove automatiche
  window.__handover = { scegli, apriPercorso, chiudiPercorso, stato: () => ({ citta, paese, percorsoAperto, passo, globo: globo && globo.stato() }) };
})();
