/* Navigazione condivisa delle pagine del sito. */
const Testata = (() => {
  const testata = document.querySelector(".testata");
  const compatta = testata.classList.contains("testata-compatta");
  const menuSempre = testata.hasAttribute("data-menu-sempre");
  const inHome = document.body.classList.contains("pagina-home");
  const chiaveAnnullamento = "handover-scelta-annullata";
  testata.querySelector(".barra").insertAdjacentHTML("beforeend", `
    <nav class="menu" aria-label="Principale">
      <a href="shaker.html">Confronta le mete</a>
      <a href="mio-erasmus.html">Il mio Erasmus</a>
    </nav>
    <div class="spazio-contesto" aria-hidden="true">
      <button class="contesto" type="button" aria-describedby="contesto-aiuto">
        <span class="contesto-icona" aria-hidden="true"></span><span class="contesto-testo"></span>
      </button>
      <span class="contesto-aiuto" id="contesto-aiuto" role="tooltip">Annulla la scelta</span>
    </div>
  `);

  const mio = testata.querySelector('.menu a[href="mio-erasmus.html"]');
  const spazio = testata.querySelector(".spazio-contesto");
  const pillola = spazio.querySelector(".contesto");
  const testo = pillola.querySelector(".contesto-testo");
  const avviso = document.createElement("div");
  avviso.className = "avviso-scelta";
  avviso.setAttribute("aria-live", "polite");
  avviso.setAttribute("aria-atomic", "true");
  document.body.append(avviso);
  if (location.pathname.endsWith("/mio-erasmus.html")) mio.setAttribute("aria-current", "page");

  if (!compatta) {
    new ResizeObserver(() => {
      spazio.style.setProperty("--larghezza-contesto", pillola.offsetWidth + "px");
    }).observe(pillola);
  }

  function leggiAnnullamento() {
    try { return JSON.parse(sessionStorage.getItem(chiaveAnnullamento)); }
    catch (_) { return null; }
  }

  let destinazione, timer;
  let annullamento = leggiAnnullamento();
  function salvaAnnullamento(valore) {
    annullamento = valore;
    try {
      if (valore) sessionStorage.setItem(chiaveAnnullamento, JSON.stringify(valore));
      else sessionStorage.removeItem(chiaveAnnullamento);
    } catch (_) { /* La conferma può restare nella pagina corrente. */ }
  }

  function aggiornaAvviso() {
    clearTimeout(timer);
    const restante = (annullamento?.scadenza ?? 0) - Date.now();
    if (restante > 0) {
      avviso.innerHTML = '<span>Scelta annullata ·</span> <button type="button">Ripristina</button>';
      timer = setTimeout(aggiornaAvviso, restante);
    } else {
      if (annullamento?.scadenza) salvaAnnullamento({});
      if (avviso.contains(document.activeElement)) pillola.focus({ preventScroll: true });
      avviso.replaceChildren();
    }
  }

  function mostra(meta) {
    if (meta && annullamento) {
      salvaAnnullamento(null);
      aggiornaAvviso();
    }
    destinazione = meta;
    const salvato = Contesto.leggi();
    const inAttesa = !meta && Boolean(annullamento);
    const visibile = Boolean(meta) || inAttesa;
    if (compatta && !menuSempre) testata.classList.toggle("testata-semplice", !visibile);
    mio.href = meta && !salvato.citta
      ? "index.html?citta=" + encodeURIComponent(meta.id) + "&percorso=1"
      : "mio-erasmus.html";

    spazio.setAttribute("aria-hidden", String(!visibile));
    pillola.classList.toggle("contesto-vuoto", inAttesa);
    pillola.tabIndex = visibile ? 0 : -1;
    if (!meta) {
      pillola.removeAttribute("aria-describedby");
      pillola.setAttribute("aria-label", "Scegli una meta");
      testo.textContent = "Scegli una meta";
      return;
    }

    const periodo = typeof salvato.periodo === "string" && (!salvato.citta || salvato.citta === meta.id)
      ? salvato.periodo.trim() : "";
    testo.textContent = periodo && (compatta || periodo !== "Non lo so ancora") ? meta.nome + " · " + periodo : meta.nome;
    pillola.setAttribute("aria-label", "Annulla la scelta di " + meta.nome);
    pillola.setAttribute("aria-describedby", "contesto-aiuto");
  }

  function comunica(azione, meta) {
    window.dispatchEvent(new CustomEvent("handover:scelta", { detail: { azione, destinazione: meta } }));
  }

  pillola.addEventListener("click", () => {
    if (!destinazione) {
      if (inHome) {
        comunica("annulla");
        document.getElementById("campo")?.focus();
      } else location.assign("index.html");
      return;
    }
    const meta = destinazione;
    salvaAnnullamento({
      meta: { id: meta.id, nome: meta.nome },
      dati: Contesto.annullaCitta(),
      scadenza: Date.now() + 5000
    });
    mostra(null);
    aggiornaAvviso();
    comunica("annulla", meta);
  });

  avviso.addEventListener("click", e => {
    if (!e.target.closest("button")) return;
    if (!annullamento?.meta || Date.now() >= annullamento.scadenza || Contesto.leggi().citta) {
      if (annullamento?.scadenza) salvaAnnullamento({});
      aggiornaAvviso();
      return;
    }
    const { dati, meta } = annullamento;
    if (dati) Contesto.aggiorna(dati);
    salvaAnnullamento(null);
    if (!dati && !inHome) {
      location.assign("index.html?citta=" + encodeURIComponent(meta.id));
      return;
    }
    mostra(meta);
    aggiornaAvviso();
    comunica("ripristina", meta);
  });

  function mostraSalvata() {
    if (!testata.hasAttribute("data-contesto-salvato")) return;
    Contesto.destinazioni().then(lista => mostra(lista.find(d => d.id === Contesto.leggi().citta))).catch(() => {});
  }

  if (annullamento && Contesto.leggi().citta) salvaAnnullamento(null);
  mostra(null);
  aggiornaAvviso();
  mostraSalvata();

  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    annullamento = leggiAnnullamento();
    if (annullamento && !Contesto.leggi().citta) {
      mostra(null);
      comunica("annulla");
    }
    aggiornaAvviso();
    mostraSalvata();
  });

  return { mostra };
})();
