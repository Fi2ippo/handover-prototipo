/* Navigazione condivisa delle pagine del sito. */
const Testata = (() => {
  const testata = document.querySelector(".testata");
  if (testata.hasAttribute("data-mondo")) {
    const { esc } = Dati;
    const barra = testata.querySelector(".barra");
    const tappaDemo = Contesto.tappaDemo();
    const pagina = location.pathname.split("/").at(-1) || "index.html";
    const avvioAula = (document.body.classList.contains("mondo-home") || document.body.dataset.pagina === "preparati") &&
      new URLSearchParams(location.search).get("demo") === "aula";
    if (tappaDemo && !avvioAula && document.body.dataset.pagina !== "reindirizza") {
      const url = new URL(Contesto.urlTappa(tappaDemo), location.href);
      const attuale = new URL(location.href);
      if (url.pathname !== attuale.pathname && !(tappaDemo === "preparati" && pagina === "casa.html")) {
        url.searchParams.set("tappa", tappaDemo);
        location.replace(url);
      }
    }
    const tappe = Contesto.tappe;
    const nomiMenu = ["Elige destino", "Prepárate", "Vive", "Vuelve"];
    const primaScelta = ["", "Documentos, casa, vuelo: se abre cuando eliges la meta",
      "Los primeros días, el grupo y los planes", "Convalidación de asignaturas y tu experiencia"];
    const foto = "img/citta/es-malaga/copertina.jpg";
    barra.insertAdjacentHTML("beforeend", `
      ${testata.dataset.tappa ? '<nav class="percorso-tappe mondo-vetro-leggero" aria-label="Pasos de tu Erasmus"></nav>' : ""}
      <button class="mondo-btn mondo-vetro-leggero percorso-apri-menu" type="button"
        aria-controls="mondo-menu" aria-haspopup="dialog" aria-expanded="false">
        <span class="percorso-apri-testo">Mi Erasmus</span><span class="percorso-menu-icona" aria-hidden="true"></span>
      </button>
    `);
    document.body.insertAdjacentHTML("beforeend", `
      <dialog class="percorso-menu" id="mondo-menu" aria-labelledby="titolo-mondo-menu">
        <div class="percorso-menu-testa"><h2 class="mondo-h2" id="titolo-mondo-menu">Mi Erasmus</h2>
          <button class="mondo-tondo percorso-menu-chiudi" type="button" aria-label="Cerrar Mi Erasmus" autofocus>✕</button>
        </div>
        <div class="percorso-menu-account"></div>
        <div class="percorso-menu-corpo"></div>
        <nav class="percorso-menu-fondo" aria-label="Información e idioma">
          <a href="#">Cómo funciona HANDOVER</a><a href="#">¿Quiénes somos?</a><a href="#">Español ▾</a>
        </nav>
      </dialog>
    `);
    const menu = document.getElementById("mondo-menu");
    const corpo = menu.querySelector(".percorso-menu-corpo");
    const apri = barra.querySelector(".percorso-apri-menu");
    const chiudi = menu.querySelector(".percorso-menu-chiudi");
    const navigazione = barra.querySelector(".percorso-tappe");
    const rigaAccount = menu.querySelector(".percorso-menu-account");
    const etichettaMenu = apri.querySelector(".percorso-apri-testo");
    const iconaMenu = apri.querySelector(".percorso-menu-icona");
    let dati, destinazioni = [], universitaMeta, statoTappe, statoAccount, turno = 0;
    const classiStato = (i, attiva, raggiunta = attiva) =>
      i === attiva ? "attiva" : i < raggiunta ? "passata" : "futura";
    const numero = (i, attiva, raggiunta = attiva) => `<span class="percorso-numero" aria-hidden="true">
      ${i < raggiunta && i !== attiva ? "✓" : i + 1}</span>`;
    const titolo = testo => `<h3 class="mondo-etichetta">${testo}</h3>`;
    const descrizione = testo => `<small>${esc(testo)}</small>`;

    function aggiornaTappe(c) {
      if (!navigazione) return;
      const paginaTappa = testata.dataset.tappa === "corrente" ? Contesto.tappa(c) : testata.dataset.tappa;
      const attiva = tappe.findIndex(([id]) => id === (tappaDemo || paginaTappa));
      const raggiunta = Math.max(attiva, tappe.findIndex(([id]) => id === Contesto.tappa(c)));
      const stato = JSON.stringify([c.meta, attiva, raggiunta]);
      if (statoTappe === stato) return;
      statoTappe = stato;
      navigazione.innerHTML = tappe.map(([id, nome], i) => {
        const link = c.meta || i === 0 || attiva > 0 ? `href="${Contesto.urlTappa(id, c)}" data-raggiungi-tappa="${id}"` : 'aria-disabled="true"';
        return `<a class="${classiStato(i, attiva, raggiunta)}" ${link} aria-label="${nome}"${i === attiva ? ' aria-current="step"' : ""}>
          ${numero(i, attiva, raggiunta)}<span class="percorso-nome-tappa">${nome}</span>
        </a>`;
      }).join("");
    }

    function aggiornaAccount(c) {
      const stato = c.account || c.modalita || "";
      if (statoAccount === stato) return;
      statoAccount = stato;
      const prova = c.modalita === "prova";
      apri.classList.toggle("percorso-apri-prova", prova);
      apri.classList.toggle("percorso-apri-account", Boolean(c.account));
      etichettaMenu.textContent = prova ? "Modo de prueba" : "Mi Erasmus";
      iconaMenu.textContent = c.account ? c.account[0].toLocaleUpperCase("es-ES") : "";
      rigaAccount.innerHTML = c.account
        ? `<span>Guardado como <b>${esc(c.account)}</b></span><button type="button" data-esci-account>Cerrar sesión</button>`
        : `${prova ? "<span>Modo de prueba ·</span>" : ""}
          <button type="button" data-apri-account>${prova ? "Crea tu cuenta para guardar todo" : "Crear su cuenta"}</button>`;
    }

    function vaiAllaTappa(evento) {
      const link = evento.target.closest("a[data-raggiungi-tappa]");
      if (!link || evento.defaultPrevented || evento.button !== 0 ||
          evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
      evento.preventDefault();
      Contesto.raggiungiTappa(link.dataset.raggiungiTappa);
      Passaggio.vai(link.href);
    }

    function partenza(c) {
      const { bando } = c;
      const sigla = bando?.nomeBreve || bando?.universita?.match(/\b[A-Z]{2,6}\b/)?.[0];
      return `<section class="percorso-menu-sezione">
        <div class="mondo-riga">${titolo("Partes de")}<a class="percorso-link-arancio" href="index.html?bando=1" data-cambia-bando>${bando ? "Cambiar" : "Elige"}</a></div>
        ${bando ? `<div class="percorso-menu-universita"><span class="percorso-sigla">${sigla?.length <= 7 ? esc(sigla) : "UNI"}</span>
          <div><b>${esc(bando.universita)}${bando.citta && !bando.universita.includes(bando.citta) ? " · " + esc(bando.citta) : ""}</b>
          ${descrizione(bando.corso + (bando.esempio ? " · ejemplo" : ""))}</div></div>` : '<p class="mondo-nota">Elige tu universidad y facultad.</p>'}
      </section>`;
    }

    function mete(c) {
      const lista = c.shaker.citta.map(id => destinazioni.find(d => d.id === id)).filter(Boolean);
      if (!lista.length) return "";
      return `<section class="percorso-menu-sezione">
        ${titolo("Los destinos que estás valorando")}
        <ul class="percorso-menu-mete">${lista.map(d => `<li>
          <span class="percorso-paese" data-paese="${esc(d.codicePaese)}" aria-hidden="true"></span><b>${esc(d.nome)}</b>
          ${descrizione(d.paese)}<button type="button" data-togli-meta="${esc(d.id)}" aria-label="Quitar ${esc(d.nome)} de la comparación">✕</button>
        </li>`).join("")}</ul>
        <a class="mondo-btn mondo-primario percorso-menu-confronta" href="shaker.html">Compáralos →</a>
      </section>`;
    }

    function fase(c) {
      return `<section class="percorso-menu-sezione percorso-menu-fase">
        <div><b>¿En qué punto estás?</b><p>${esc(Contesto.fasi[c.fase] || "Pendiente de elegir")}</p></div>
        <a class="percorso-link-arancio" href="index.html?fase=1">Cambiar</a>
      </section>`;
    }

    function copertina(c, citta) {
      const giorni = Contesto.giorniAllaPartenza(c);
      const origine = c.bando?.nomeBreve || c.bando?.universita;
      const universita = [origine, universitaMeta].filter(Boolean).map(esc).join(" → ");
      return `<section class="percorso-menu-meta">
        ${citta.id === "es-malaga" ? `<img src="${foto}" alt="">` : ""}
        <div>${titolo("Tu destino")}<strong>${esc(citta.nome)}</strong>${universita ? descrizione(universita) : ""}</div>
        ${giorni >= 0 && (!c.fase || c.fase === "prepara") ? `<div class="percorso-menu-giorni"><b>${giorni}</b><small>días para salir</small>${c.dateEsempio ? "<small>ejemplo</small>" : ""}</div>` : ""}
      </section>`;
    }

    function legami(c, citta) {
      const paginaCitta = Contesto.urlTappa("scegli", c);
      return `<nav class="percorso-menu-legami" aria-label="Tu destino">
        <a href="${paginaCitta}">La página de ${esc(citta.nome)} <span aria-hidden="true">→</span></a>
        <a href="${paginaCitta}#gruppo">El Grupo Erasmus ${esc(citta.nome)} <span aria-hidden="true">→</span></a>
        <button type="button" data-cambia-meta>Cambiar de destino <span aria-hidden="true">→</span></button>
      </nav>`;
    }

    function disegna(c = Contesto.leggi()) {
      const attivo = corpo.contains(document.activeElement) && document.activeElement;
      const hrefAttivo = attivo?.getAttribute?.("href");
      const metaAttiva = attivo?.dataset?.togliMeta;
      const cambioAttivo = attivo?.hasAttribute?.("data-cambia-meta");
      const citta = destinazioni.find(d => d.id === c.meta);
      const attiva = tappe.findIndex(([id]) => id === Contesto.tappa(c));
      const compiti = [
        ...(dati?.preparati.flatMap(g => g.compiti) ?? []),
        ...Contesto.compitiErasmo("preparati", c.meta),
      ];
      const avanzamento = Checklist.stato(compiti, c.fatti);
      const prossimo = avanzamento.prossimo;
      const sottotitoli = citta ? [
        citta.nome + (c.sceltaIl ? ", elegir el " + Contesto.dataLunga(c.sceltaIl) : ""),
        avanzamento.totale ? avanzamento.fatte + " de " + avanzamento.totale + " etapas" : "",
        "Desde el " + Contesto.dataLunga(c.arrivo || c.partenza) + (c.arrivo ? "" : ", cuando llegues" + (c.dateEsempio ? " · ejemplo" : "")),
        "A " + Contesto.dataLunga(c.fine, { month: "long" }) + ": convalidación de asignaturas y tu experiencia" + (c.dateEsempio ? " · ejemplo" : "")
      ] : [...primaScelta];
      if (!citta && c.shaker.citta.length) sottotitoli[0] = c.shaker.citta.length === 1
        ? "Estás valorando un destino" : "Estás comparando " + c.shaker.citta.length + " destinos";
      corpo.innerHTML = `
        ${citta ? copertina(c, citta) : partenza(c)}
        ${fase(c)}
        <section class="percorso-menu-sezione">
          ${titolo("Tu ruta")}
          <ol class="percorso-menu-tappe">${tappe.map(([id], i) => {
            const testo = `${numero(i, attiva)}<span><b>${nomiMenu[i]}</b>${sottotitoli[i] ? descrizione(sottotitoli[i]) : ""}
              ${citta && i === 1 && avanzamento.totale ? Checklist.barra(avanzamento) : ""}</span>`;
            return `<li class="${classiStato(i, attiva)}">${citta || i === 0
              ? `<a href="${Contesto.urlTappa(id, c)}" data-raggiungi-tappa="${id}"${i === attiva ? ' aria-current="step"' : ""}>${testo}</a>`
              : `<div aria-disabled="true">${testo}</div>`}</li>`;
          }).join("")}</ol>
        </section>
        ${citta ? `${prossimo ? `<section class="percorso-menu-prossimo">
          <div>${titolo("El siguiente paso")}<b>${esc(prossimo.titolo)}</b>
            ${prossimo.id === "tappa-partenza" && c.partenza
              ? descrizione("antes del " + Contesto.dataLunga(c.partenza) + (c.dateEsempio ? " · ejemplo" : ""))
              : prossimo.quando ? descrizione(prossimo.quando + " · ejemplo") : ""}
          </div><a class="mondo-btn mondo-primario"
            href="preparati.html?passo=${encodeURIComponent(prossimo.id)}">Abrir</a>
        </section>` : ""}${legami(c, citta)}` : mete(c)}
      `;
      if (attivo) {
        const successivo = [...corpo.querySelectorAll("a, button")].find(el =>
          (hrefAttivo && el.getAttribute("href") === hrefAttivo) ||
          (metaAttiva && el.dataset.togliMeta === metaAttiva) ||
          (cambioAttivo && el.hasAttribute("data-cambia-meta")));
        (successivo ?? chiudi).focus({ preventScroll: true });
      }
    }

    async function aggiornaMenu() {
      const c = Contesto.leggi();
      const revisione = ++turno;
      if (!menu.open) return;
      disegna(c);
      const [compiti, elenco, pilota, scheda] = await Promise.allSettled([
        Contesto.percorso(),
        Contesto.destinazioni(),
        c.meta && Contesto.pilota(c.meta),
        c.meta && Contesto.destinazioni().then(lista => {
          const meta = lista.find(d => d.id === c.meta);
          return meta && Contesto.scheda(meta);
        }),
      ]);
      if (turno !== revisione || !menu.open) return;
      dati = compiti.value;
      destinazioni = elenco.value ?? [];
      universitaMeta = pilota.value?.universita || scheda.value?.universita?.[0]?.nome_legale;
      disegna(c);
    }

    function aggiorna() {
      const c = Contesto.leggi();
      aggiornaTappe(c);
      aggiornaAccount(c);
      if (menu.open) aggiornaMenu();
    }

    if (navigazione) {
      const aggiornaScorrimento = () => testata.classList.toggle("testata-scorsa", scrollY > 0);
      addEventListener("scroll", aggiornaScorrimento, { passive: true });
      addEventListener("pageshow", aggiornaScorrimento);
      aggiornaScorrimento();
      navigazione.addEventListener("click", vaiAllaTappa);
    }
    menu.addEventListener("click", vaiAllaTappa);
    apri.addEventListener("click", () => {
      menu.showModal();
      apri.setAttribute("aria-expanded", "true");
      chiudi.focus();
      aggiornaMenu();
    });
    chiudi.addEventListener("click", () => menu.close());
    menu.addEventListener("close", () => {
      apri.setAttribute("aria-expanded", "false");
      apri.focus({ preventScroll: true });
    });
    menu.addEventListener("click", e => {
      if (e.target.closest("[data-esci-account]")) {
        Contesto.esciAccount();
        rigaAccount.querySelector("[data-apri-account]").focus({ preventScroll: true });
      }
      const r = menu.getBoundingClientRect();
      if (e.target === menu && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
        menu.close();
      }
      if (e.target.closest("[data-cambia-meta]") && confirm("¿Quieres cambiar de destino?")) {
        menu.close();
        Contesto.annullaCitta();
        location.assign("index.html");
      }
      const togli = e.target.closest("[data-togli-meta]");
      if (togli) {
        const { shaker } = Contesto.leggi();
        Contesto.aggiorna({ shaker: { ...shaker, citta: shaker.citta.filter(id => id !== togli.dataset.togliMeta) } });
        (menu.querySelector("[data-togli-meta]") ?? chiudi).focus();
      }
    });
    menu.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        menu.close();
        return;
      }
      if (e.key !== "Tab") return;
      const voci = [...menu.querySelectorAll("a[href], button")].filter(el => el.getClientRects().length && !el.disabled);
      const estremo = e.shiftKey ? voci[0] : voci.at(-1);
      if (document.activeElement !== estremo) return;
      e.preventDefault();
      (e.shiftKey ? voci.at(-1) : voci[0]).focus();
    });
    window.addEventListener("handover:contesto", aggiorna);
    window.addEventListener("pageshow", aggiorna);
    aggiorna();
    function fondo(titolo, riga, { etichetta, href, tappa, disabilitato }) {
      return `<div class="percorso-fondo-interno">
        <div><h2>${esc(titolo)}</h2><p>${esc(riga)}</p></div>
        ${disabilitato ? `<button class="percorso-avanti" type="button" disabled>${esc(etichetta)}</button>`
          : `<a class="percorso-avanti" href="${href}"${tappa ? ` data-avanti="${tappa}"` : ""}>${esc(etichetta)}</a>`}
      </div>`;
    }
    function aggiungiErasmo(bottone) {
      barra.insertBefore(bottone, barra.querySelector(".percorso-apri-menu"));
    }
    return { mostra: aggiorna, fondo, aggiungiErasmo };
  }
  const compatta = testata.classList.contains("testata-compatta");
  const menuSempre = testata.hasAttribute("data-menu-sempre");
  const inHome = document.body.classList.contains("pagina-home");
  const chiaveAnnullamento = "handover-scelta-annullata";
  testata.querySelector(".barra").insertAdjacentHTML("beforeend", `
    <nav class="menu" aria-label="Principal">
      <a href="shaker.html">Compara los destinos</a>
      <a href="mio-erasmus.html">Mi Erasmus</a>
    </nav>
    <div class="spazio-contesto" aria-hidden="true">
      <button class="contesto" type="button" aria-describedby="contesto-aiuto">
        <span class="contesto-icona" aria-hidden="true"></span><span class="contesto-testo"></span>
      </button>
      <span class="contesto-aiuto" id="contesto-aiuto" role="tooltip">Cancelar la opción</span>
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
      avviso.innerHTML = '<span>Selección cancelada ·</span> <button type="button">Restaurar</button>';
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
      pillola.setAttribute("aria-label", "Elige un destino");
      testo.textContent = "Elige un destino";
      return;
    }

    const periodo = typeof salvato.periodo === "string" && (!salvato.citta || salvato.citta === meta.id)
      ? salvato.periodo.trim() : "";
    testo.textContent = periodo && (compatta || periodo !== "Aún no lo sé") ? meta.nome + " · " + periodo : meta.nome;
    pillola.setAttribute("aria-label", "Cancelar la selección de " + meta.nome);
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
