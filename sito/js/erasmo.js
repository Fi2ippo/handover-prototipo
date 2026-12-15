/* Erasmo, la conversazione e le azioni del percorso. */
(() => {
  const corpo = document.body;
  const pagina = corpo.dataset.pagina || (corpo.classList.contains("mondo-home") ? "index"
    : corpo.classList.contains("mondo-shaker") ? "shaker" : "destinazione");
  const { esc } = Dati;
  const avatar = "img/mondo/mondino.svg";
  const dialogo = Contesto.dialogoErasmo;
  const ridotto = matchMedia("(prefers-reduced-motion: reduce)");
  const telefono = matchMedia("(max-width: 760px)");
  const attesa = ms => new Promise(risolvi => setTimeout(risolvi, ms));
  const nomeTappa = id => Contesto.tappe.find(([tappa]) => tappa === id)?.[1] || "";
  const query = new URLSearchParams(location.search);
  let catalogo, citta, inCorso = false, fase = "riposo", ricerca, volo;

  const partenza = document.createElement("button");
  partenza.type = "button";
  partenza.setAttribute("aria-label", "Pregúntale a Erasmo");
  partenza.setAttribute("aria-haspopup", "dialog");
  partenza.setAttribute("aria-controls", "erasmo-dialogo");
  partenza.innerHTML = `<span class="erasmo-ritratto"><img src="${avatar}" alt=""></span>
    <span class="erasmo-etichetta"><span class="erasmo-invito">Pregúntale a </span>Erasmo</span>`;
  const ritratto = partenza.querySelector("img");
  function posizionaPulsante() {
    partenza.classList.toggle("erasmo-riposo", telefono.matches);
    partenza.classList.toggle("erasmo-testata", !telefono.matches);
    if (telefono.matches) corpo.append(partenza);
    else Testata.aggiungiErasmo(partenza);
  }
  corpo.classList.add("con-erasmo");
  telefono.addEventListener("change", posizionaPulsante);
  posizionaPulsante();

  const modale = document.createElement("dialog");
  modale.id = "erasmo-dialogo";
  modale.className = "erasmo";
  modale.setAttribute("role", "dialog");
  modale.setAttribute("aria-labelledby", "erasmo-titolo");
  modale.innerHTML = `
    <section class="erasmo-card" aria-labelledby="erasmo-titolo">
      <header class="erasmo-testa">
        <b id="erasmo-titolo">Erasmo</b>
        <span class="erasmo-sottotitolo">responde con las experiencias y las fuentes</span>
        <span class="erasmo-contesto"></span>
        <button class="erasmo-chiudi" type="button" aria-label="Cerrar Erasmo">✕</button>
      </header>
      <div class="erasmo-scroll" tabindex="0" aria-label="Conversación con Erasmo">
        <div class="erasmo-messaggi"></div>
        <div class="erasmo-ricerca" role="status" hidden></div>
        <div class="erasmo-suggerimenti"></div>
        <div class="erasmo-quota"></div>
      </div>
    </section>
    <p class="nascosto erasmo-annuncio" aria-live="polite"></p>
    <div class="erasmo-binario">
      <form class="erasmo-barra">
        <img class="erasmo-avatar-barra" src="${avatar}" alt="">
        <label class="nascosto" for="erasmo-domanda">Pregunta a Erasmo</label>
        <input id="erasmo-domanda" name="domanda" maxlength="500" autocomplete="off" enterkeyhint="send" required>
        <button class="erasmo-invia" type="submit" aria-label="Enviar pregunta">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V3M4 9l6-6 6 6"/></svg>
        </button>
      </form>
    </div>
    <p class="erasmo-avvertenza">Erasmo responde con las experiencias y las fuentes de HANDOVER · puede equivocarse, siempre controla las fuentes</p>`;
  corpo.append(modale);

  const $ = selettore => modale.querySelector(selettore);
  const barra = $(".erasmo-barra");
  const figuraBarra = $(".erasmo-avatar-barra");
  const card = $(".erasmo-card");
  card.inert = barra.inert = true;
  const campo = barra.elements.domanda;
  const invia = $(".erasmo-invia");
  const chiudiBottone = $(".erasmo-chiudi");
  const scroll = $(".erasmo-scroll");
  const messaggi = $(".erasmo-messaggi");
  const rigaRicerca = $(".erasmo-ricerca");
  const spazioQuota = $(".erasmo-quota");

  function contestoDomanda() {
    const stato = Contesto.leggi();
    const meta = (pagina === "destinazione" && query.get("id")) || stato.meta || "es-malaga";
    const leggiCitta = id => citta?.find(voce => voce.id === id)?.nome;
    return { ...stato, pagina, tappa: Contesto.tappa(stato), idMeta: Contesto.idCitta(meta),
      meta: leggiCitta(Contesto.idCitta(meta)) || "Málaga",
      universita: stato.bando?.nomeBreve || stato.bando?.universita || stato.origine.split(" — ")[0] || "IULM",
      facolta: stato.bando?.facolta || stato.bando?.corso || stato.origine.split(" — ")[1] || "Ingeniería",
      sede: stato.bando?.citta || leggiCitta(stato.bando?.partenza) || "Padua" };
  }

  function aggiornaIntestazione() {
    const c = contestoDomanda();
    const { account, usate, limite } = Contesto.usoErasmo();
    let etichetta = c.meta;
    if (pagina === "index") etichetta = account ? `${usate} preguntas de hoy sobre ${limite}` : `${usate} preguntas de prueba sobre ${limite}`;
    if (pagina === "shaker") {
      const n = c.shaker.citta.length;
      etichetta = n === 0 ? "Compara los destinos" : n === 1 ? "Tu destino" : `Tus ${n} destinos`;
    }
    if (pagina === "preparati") {
      etichetta = "Prepárate";
      Contesto.percorso().then(dati => {
        const stato = Contesto.leggi();
        const aggiunti = Contesto.compitiErasmo(pagina, stato.meta || "es-malaga");
        const { prossimo } = Checklist.stato([...dati.preparati.flatMap(gruppo => gruppo.compiti), ...aggiunti], stato.fatti);
        $(".erasmo-contesto").textContent = prossimo ? "El siguiente paso: " + prossimo.titolo.replace(/^Firma el /, "") : "Prepárate";
      }).catch(() => {});
    }
    if (pagina === "vivi") {
      const giorni = Contesto.giorniDaArrivo(c);
      if (c.partenza && giorni >= 0) etichetta = `Llevas ${giorni} ${giorni === 1 ? "día" : "días"} en ${c.meta}`;
    }
    if (pagina === "torna") etichetta = "Tu experiencia";
    $(".erasmo-contesto").textContent = etichetta;
  }

  function aggiornaBarra() {
    const { account, usate, limite } = Contesto.usoErasmo();
    campo.readOnly = usate >= limite && !inCorso;
    campo.placeholder = campo.readOnly
      ? (account ? "Ya has usado las preguntas de hoy…" : "Crea una cuenta para continuar…")
      : dialogo.length ? "Escribe otra pregunta…"
        : pagina === "index" ? "Pregúntale a Erasmo dónde ir, cuánto cuesta..." : "Pregúntale a Erasmo por documentos, alojamiento, Málaga…";
    invia.disabled = campo.readOnly || inCorso;
  }

  function fondo() {
    let altezza = "";
    if ($(".erasmo-account")) {
      const ultimo = [...messaggi.querySelectorAll(".erasmo-utente:not(.erasmo-utente-scelta)")].at(-1);
      if (ultimo) altezza = Math.ceil(spazioQuota.getBoundingClientRect().bottom - ultimo.getBoundingClientRect().top) + "px";
    }
    scroll.style.maxHeight = altezza;
    scroll.scrollTop = scroll.scrollHeight;
  }

  function mostraSuggerimenti() {
    const spazio = $(".erasmo-suggerimenti");
    spazio.hidden = dialogo.length > 0 || Contesto.usoErasmo().usate >= Contesto.usoErasmo().limite;
    if (!catalogo || spazio.hidden || spazio.childElementCount) return;
    const id = catalogo.suggerimenti[pagina] || [];
    spazio.replaceChildren(...id.map(codice => {
      const voce = catalogo.risposte.find(risposta => risposta.id === codice && risposta.pagine.includes(pagina));
      if (!voce) return document.createTextNode("");
      const bottone = document.createElement("button");
      bottone.type = "button";
      bottone.className = "erasmo-azione";
      bottone.textContent = voce.domandaSuggerita;
      bottone.addEventListener("click", () => domanda(voce.domandaSuggerita));
      return bottone;
    }));
  }

  function mostraQuota() {
    const { account, usate, limite } = Contesto.usoErasmo();
    if (usate < limite || inCorso) spazioQuota.replaceChildren();
    else if (account) {
      spazioQuota.textContent = "Ya has usado las 20 preguntas de hoy. Puedes seguir mañana.";
    } else if (!spazioQuota.firstElementChild) {
      spazioQuota.innerHTML = `<div class="erasmo-account">
        <b>Crea tu cuenta para seguir preguntándome cosas.</b>
        <button class="erasmo-crea-account" type="button" data-apri-account>Crear cuenta</button>
        <button class="erasmo-tardi" type="button">Más tarde · puedes seguir usando el sitio incluso sin cuenta</button>
      </div>`;
      $(".erasmo-tardi").addEventListener("click", () => chiudi());
    }
  }

  function aggiorna() {
    aggiornaIntestazione();
    aggiornaBarra();
    mostraSuggerimenti();
    mostraQuota();
    const c = Contesto.leggi();
    for (const bottone of messaggi.querySelectorAll("[data-meta]")) {
      const presente = c.shaker.citta.includes(bottone.dataset.meta);
      bottone.textContent = presente ? "En la comparación ✓" : "+ Añadir a la comparación";
      bottone.disabled = presente || c.shaker.citta.length >= Contesto.massimoMete;
      bottone.setAttribute("aria-pressed", String(presente));
    }
    for (const bottone of messaggi.querySelectorAll("[data-completa]")) {
      const fatto = Boolean(c.fatti[bottone.dataset.completa]);
      bottone.disabled = fatto;
      bottone.textContent = fatto ? "Hecho ✓" : "Marcar como hecho ✓";
    }
    for (const bottone of messaggi.querySelectorAll("[data-aggiunta-erasmo]")) {
      const { aggiuntaErasmo: id, tappa, meta } = bottone.dataset;
      bottone.disabled = Contesto.compitiErasmo(tappa, meta).some(compito => compito.id === id);
    }
  }

  function misura(immagine) {
    const { left, top, width, height } = immagine.getBoundingClientRect();
    return {
      x: left + width / 2, y: top + height / 2,
      larghezza: immagine.offsetWidth, altezza: immagine.offsetHeight,
      rotazione: Number.parseFloat(getComputedStyle(immagine).rotate) || 0,
    };
  }

  function avviaVolo(indietro = false) {
    const inizio = misura(ritratto);
    const fine = misura(figuraBarra);
    const arco = Math.min(96, Math.abs(fine.x - inizio.x) * .18);
    const immagine = document.createElement("img");
    immagine.className = "erasmo-volo";
    immagine.src = avatar;
    immagine.alt = "";
    modale.append(immagine);
    const fotogrammi = Array.from({ length: 21 }, (_, i) => {
      const t = i / 20, resto = 1 - t;
      const x = inizio.x + (fine.x - inizio.x) * t;
      const y = resto ** 3 * inizio.y + 3 * resto ** 2 * t * (inizio.y - arco)
        + 3 * resto * t ** 2 * (fine.y - arco / 2) + t ** 3 * fine.y;
      return {
        width: `${inizio.larghezza * resto + fine.larghezza * t}px`,
        height: `${inizio.altezza * resto + fine.altezza * t}px`,
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%)
          rotate(${inizio.rotazione * resto + 12 * Math.sin(Math.PI * t)}deg)`,
      };
    });
    const animazione = immagine.animate(indietro ? fotogrammi.reverse() : fotogrammi, {
      duration: telefono.matches ? 450 : 700, easing: "cubic-bezier(.65,0,.35,1)", fill: "both",
    });
    volo = { immagine, animazione };
    return animazione.finished.catch(() => {});
  }

  function terminaVolo() {
    volo?.immagine.remove();
    volo = null;
  }

  function transizioni(elementi, proprieta) {
    return Promise.allSettled(elementi.flatMap(el => el.getAnimations({ subtree: true }))
      .filter(animazione => proprieta.includes(animazione.transitionProperty))
      .map(animazione => animazione.finished));
  }

  function sgombra(attivo) {
    corpo.classList.toggle("erasmo-sgombra", attivo);
    const barraRicerca = document.querySelector(".mondo-barra");
    const barre = [barraRicerca, telefono.matches ? partenza : null].filter(Boolean);
    return transizioni(barre, ["opacity", "translate"]);
  }

  async function apri() {
    if (fase !== "riposo") return;
    fase = "sgombra";
    aggiorna();
    modale.showModal();
    await sgombra(true);
    if (fase !== "sgombra") return;

    if (!ridotto.matches) {
      fase = "volo";
      const arrivo = avviaVolo();
      partenza.classList.add("erasmo-nascosto");
      await arrivo;
      if (fase !== "volo") return;
    } else {
      partenza.classList.add("erasmo-nascosto");
    }

    fase = "barra";
    modale.classList.add("erasmo-atterrato");
    terminaVolo();
    if (!ridotto.matches) {
      modale.classList.add("erasmo-barra-su");
      await transizioni([barra], ["width"]);
      if (fase !== "barra") return;
      modale.classList.add("erasmo-campo");
      await transizioni([barra], ["opacity"]);
      if (fase !== "barra") return;
    }
    modale.classList.add("erasmo-campo", "erasmo-aperto");
    await attesa(150);
    if (fase !== "barra") return;
    fase = "aperto";
    card.inert = barra.inert = false;
    (campo.readOnly ? $(".erasmo-crea-account") || chiudiBottone : campo).focus({ preventScroll: true });
    fondo();
  }

  async function chiudi(azione) {
    if (fase === "riposo" || fase === "ritorno") return;
    const passaggio = fase;
    fase = "ritorno";
    card.inert = barra.inert = true;
    if (modale.classList.contains("erasmo-aperto")) {
      modale.classList.remove("erasmo-aperto");
      if (ridotto.matches) modale.classList.remove("erasmo-campo", "erasmo-atterrato");
      await attesa(150);
    }

    if (modale.classList.contains("erasmo-campo")) {
      modale.classList.remove("erasmo-campo");
      await transizioni([barra], ["opacity"]);
    }
    if (modale.classList.contains("erasmo-barra-su")) {
      modale.classList.remove("erasmo-barra-su");
      await transizioni([barra], ["width"]);
    }

    if (volo) {
      volo.animazione.reverse();
      await volo.animazione.finished.catch(() => {});
    } else if (passaggio !== "sgombra" && !ridotto.matches) {
      const ritorno = avviaVolo(true);
      modale.classList.remove("erasmo-atterrato");
      await ritorno;
    }
    partenza.classList.remove("erasmo-nascosto");
    terminaVolo();
    modale.classList.remove("erasmo-atterrato");
    await sgombra(false);
    modale.close();
    fase = "riposo";
    partenza.focus({ preventScroll: true });
    azione?.();
  }

  // Per collegare il servizio, sostituire questa funzione mantenendo il formato delle risposte.
  async function chiedi(testo, contesto) {
    const dati = await Contesto.catalogoErasmo().catch(() => null);
    const normalizza = valore => valore.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const frase = " " + normalizza(testo) + " ";
    const contiene = parola => frase.includes(" " + normalizza(parola) + " ");
    let migliore, punteggioMigliore = 1;
    for (const risposta of dati?.risposte ?? []) {
      if (risposta.escludi?.some(contiene)) continue;
      if (risposta.meta && contesto.idMeta !== risposta.meta && !contiene("malaga") && !contiene("teatinos")) continue;
      const punteggio = risposta.parole.reduce((somma, parola) => somma + (contiene(parola)
        ? parola.includes(" ") ? 3 : parola.length >= 7 && !["transporte", "registro"].includes(parola) ? 2 : 1
        : 0), 0);
      if (punteggio < 2) continue;
      const totale = punteggio + (risposta.pagine.includes(contesto.pagina) ? .25 : 0);
      if (totale > punteggioMigliore) {
        migliore = risposta;
        punteggioMigliore = totale;
      }
    }
    if (migliore?.scenario === "aula") {
      const demo = await Contesto.demoAula().catch(() => null);
      if (demo) contesto = { ...contesto, ...valoriAula(demo) };
      else migliore = undefined;
    }
    if (!migliore) return {
      id: "ignoto", cerca: { fonti: 0, racconti: 0 }, fonti: [],
      testo: "No encontré una fuente segura en eso, así que pregúntale a la oficina de estudiantes de la UMA.",
      azioni: [{ testo: "Escribe a la oficina →", tipo: "apri", valore: dati?.ufficio || "mailto:incoming@uma.es" }]
    };
    return { ...migliore, testo: migliore.testo.replace(/\{(\w+)\}/g, (_, chiave) => contesto[chiave] || "") };
  }

  function valoriAula(demo) {
    const data = iso => Contesto.dataLunga(iso, { day: "numeric", month: "long", year: "numeric" });
    const dataVolo = iso => Contesto.dataLunga(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const [dal, al] = demo.universita_calendario.esami_1;
    const { andata, alternativa, dallaeroporto } = demo.volo;
    const iulm = demo.scadenze_iulm;
    const importo = valore => Dati.importo({ valore, valuta: demo.borsa.valuta });
    return {
      partenzaAula: dataVolo(demo.periodo.partenza), fineAula: data(demo.periodo.fine),
      esamiDal: Contesto.dataLunga(dal, { day: "numeric" }), esamiAl: data(al),
      primaLezione: data(demo.universita_calendario.inizio_lezioni),
      ultimaLezione: data(demo.universita_calendario.fine_lezioni),
      compagnia: andata.compagnia, aeroportoPartenza: andata.da, oraPartenza: andata.partenza,
      oraArrivo: andata.arrivo, durataVolo: andata.durata, alternativa, dallaeroporto,
      mensileBorsa: importo(demo.borsa.mensile), totaleBorsa: importo(demo.borsa.totale_stimato),
      testLingua: data(iulm.test_lingua), meseBando: iulm.bando,
      candidatura: data(iulm.candidatura.split(" ")[0]), graduatoria: data(iulm.graduatoria.split(" ")[0])
    };
  }

  function linkSicuro(valore) {
    try {
      const url = new URL(valore, location.href);
      return /^(https?:|mailto:)$/.test(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  }

  function testoRisposta(testo, id) {
    function formato(frase) {
      return esc(frase).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
        .replace(/ *\[(\d+)\]/g, (_, n) => `<a class="erasmo-citazione" href="#erasmo-fonte-${id}-${n}" aria-label="Fuente ${n}">${n}</a>`);
    }
    const righe = testo.split("\n");
    if (righe.length > 1 && righe.slice(1).every(riga => /^\d+\. /.test(riga))) {
      return formato(righe[0]) + `<ol class="erasmo-mosse">${righe.slice(1)
        .map(riga => `<li><span>${formato(riga.replace(/^\d+\. /, ""))}</span></li>`).join("")}</ol>`;
    }
    return righe.map(formato).join("<br>");
  }

  function rigaUtente(testo, classe = "") {
    const bolla = document.createElement("p");
    bolla.className = "erasmo-utente" + classe;
    bolla.textContent = testo;
    messaggi.append(bolla);
  }

  function statoRicerca(cerca, finita) {
    rigaRicerca.hidden = false;
    rigaRicerca.classList.toggle("erasmo-cercato", finita);
    rigaRicerca.innerHTML = `<span aria-hidden="true"></span>${finita ? "He buscado" : "Busco"} en ${cerca.fonti} ${cerca.fonti === 1 ? "fuente oficial" : "fuentes oficiales"} y ${cerca.racconti} ${cerca.racconti === 1 ? "experiencia" : "experiencias"}${finita ? "" : "…"}`;
    barra.classList.toggle("erasmo-sta-cercando", !finita);
    fondo();
  }

  function creaRisposta(voce) {
    const { risposta, numero } = voce;
    const riga = document.createElement("article");
    riga.className = "erasmo-risposta";
    const fonti = risposta.fonti.map((fonte, i) => `
      <a class="erasmo-fonte" id="erasmo-fonte-${numero}-${i + 1}" href="${esc(linkSicuro(fonte.link))}" target="_blank" rel="noopener">
        <span class="erasmo-numero">${i + 1}</span><span class="erasmo-tipo" data-tipo="${esc(fonte.tipo)}">${esc({ dati: "Datos", ufficiale: "Oficial", racconto: "Experiencia" }[fonte.tipo] ?? fonte.tipo)}</span>
        <span class="erasmo-fonte-testo"><b>${esc(fonte.titolo)}</b><small>${esc(fonte.dettaglio)}</small></span><span aria-hidden="true">↗</span>
      </a>`).join("");
    riga.innerHTML = `<span class="erasmo-autore" aria-hidden="true"><img src="${avatar}" alt=""></span>
      <div class="erasmo-risposta-corpo">
        <div class="erasmo-bolla"></div>
        ${risposta.bozze ? '<div class="erasmo-bozza"></div>' : ""}
        ${fonti ? '<div class="erasmo-fonti"><b>Fuentes</b>' + fonti + '</div>' : ""}
        ${risposta.mete ? '<div class="erasmo-mete"></div>' : ""}
        ${risposta.azioni.length ? '<div class="erasmo-azioni"></div>' : ""}
      </div>`;
    const bozza = riga.querySelector(".erasmo-bozza");
    if (bozza) bozza.textContent = voce.bozza;
    const mete = riga.querySelector(".erasmo-mete");
    for (const meta of risposta.mete || []) {
      const scheda = document.createElement("article");
      scheda.className = "erasmo-meta";
      scheda.innerHTML = `<div class="erasmo-meta-foto"><img alt="" src="img/citta/${esc(meta.id)}/copertina.jpg">
        <span>${esc(meta.etichetta)}</span></div>
        <div class="erasmo-meta-testo"><b>${esc(meta.nome)}</b><small>${esc(meta.paese)}</small>
          <p><b>${esc(meta.prezzo)}</b> al mes · ${esc(meta.temperature)}</p>
          <button type="button" data-meta="${esc(meta.id)}">+ Añadir a la comparación</button></div>`;
      scheda.querySelector("button").addEventListener("click", () => Contesto.aggiungiMetaConfronto(meta.id));
      mete.append(scheda);
    }
    for (const azione of risposta.azioni) {
      const bottone = document.createElement(azione.tipo === "apri" ? "a" : "button");
      bottone.className = "erasmo-azione";
      bottone.textContent = azione.testo;
      if (azione.tipo === "apri") {
        bottone.href = linkSicuro(azione.valore);
        if (bottone.origin !== location.origin && bottone.protocol !== "mailto:") {
          bottone.target = "_blank";
          bottone.rel = "noopener";
        } else if (bottone.hash && bottone.pathname === location.pathname && bottone.search === location.search) {
          bottone.addEventListener("click", evento => {
            evento.preventDefault();
            chiudi(() => document.getElementById(bottone.hash.slice(1))?.scrollIntoView());
          });
        }
      } else {
        bottone.type = "button";
        if (azione.tipo === "completa") bottone.dataset.completa = azione.valore;
        if (azione.tipo === "aggiungi") Object.assign(bottone.dataset, {
          aggiuntaErasmo: azione.valore.id, tappa: azione.valore.tappa, meta: voce.meta
        });
        bottone.addEventListener("click", () => esegui(azione, voce, riga, bottone));
      }
      riga.querySelector(".erasmo-azioni").append(bottone);
    }
    return riga;
  }

  async function rivela(voce) {
    const riga = creaRisposta(voce);
    const bolla = riga.querySelector(".erasmo-bolla");
    const extra = [...riga.querySelectorAll(".erasmo-bozza, .erasmo-fonti, .erasmo-fonte, .erasmo-mete, .erasmo-azione")];
    const html = testoRisposta(voce.risposta.testo, voce.numero);
    const anima = modale.open && !ridotto.matches;
    bolla.innerHTML = html;
    if (anima) {
      riga.inert = true;
      extra.forEach(el => { el.hidden = true; });
      const nodi = document.createTreeWalker(bolla, NodeFilter.SHOW_TEXT);
      const parole = [];
      while (nodi.nextNode()) {
        const nodo = nodi.currentNode;
        const frammenti = nodo.textContent.match(/\s*\S+\s*/g);
        if (frammenti) {
          for (const frammento of frammenti) parole.push([nodo, frammento]);
          nodo.textContent = "";
        }
      }
      messaggi.append(riga);
      const inizio = performance.now();
      let mostrate = 0;
      await new Promise(risolvi => {
        function fotogramma(ora) {
          const fino = Math.ceil(parole.length * Math.min(1, (ora - inizio) / 600));
          for (; mostrate < fino; mostrate++) {
            const [nodo, frammento] = parole[mostrate];
            nodo.appendData(frammento);
          }
          fondo();
          if (mostrate < parole.length) requestAnimationFrame(fotogramma);
          else risolvi();
        }
        requestAnimationFrame(fotogramma);
      });
      bolla.innerHTML = html;
      for (const el of extra) {
        el.hidden = false;
        fondo();
        await attesa(80);
      }
      riga.inert = false;
    } else messaggi.append(riga);
    $(".erasmo-annuncio").textContent = "Erasmo: " + voce.risposta.testo.replace(/\*\*|\[\d+\]/g, "");
    aggiorna();
    fondo();
  }

  async function domanda(testo) {
    testo = testo.trim();
    if (!testo || inCorso) return;
    inCorso = true;
    if (!Contesto.registraDomandaErasmo()) { inCorso = false; aggiorna(); return; }
    campo.value = "";
    campo.focus({ preventScroll: true });
    const contesto = contestoDomanda();
    const voce = { domanda: testo, numero: dialogo.length + 1 };
    dialogo.push(voce);
    rigaRicerca.hidden = true;
    rigaUtente(testo);
    messaggi.append(rigaRicerca);
    aggiorna();
    const risposta = await chiedi(testo, contesto);
    if (!dialogo.includes(voce)) { inCorso = false; aggiorna(); return; }
    voce.risposta = risposta;
    voce.meta = risposta.meta || contesto.idMeta;
    voce.bozza = risposta.bozze?.originale;
    ricerca = voce;
    statoRicerca(risposta.cerca, false);
    await attesa(900);
    if (!dialogo.includes(voce)) { inCorso = false; aggiorna(); return; }
    statoRicerca(risposta.cerca, true);
    if (risposta.id !== "arrivo") {
      setTimeout(() => { if (ricerca === voce) { rigaRicerca.hidden = true; fondo(); } }, 700);
    }
    await rivela(voce);
    inCorso = false;
    aggiorna();
    fondo();
  }

  function incollaBozza(campoRacconto, testo) {
    campoRacconto.value = testo.slice(0, campoRacconto.maxLength);
    campoRacconto.dispatchEvent(new Event("input", { bubbles: true }));
    campoRacconto.scrollIntoView({ block: "center", behavior: ridotto.matches ? "auto" : "smooth" });
    campoRacconto.focus({ preventScroll: true });
  }

  function esegui(azione, voce, riga, bottone) {
    const { tipo, valore } = azione;
    if (tipo === "domanda") domanda(valore);
    if (tipo === "completa") Contesto.completaCompito(valore);
    if (tipo === "ordina") {
      if (pagina === "shaker") chiudi(() => {
        window.dispatchEvent(new Event("handover:ordine-costo"));
        document.getElementById("sh-schede").scrollIntoView({ block: "nearest" });
      });
      else location.href = "shaker.html?confronto=1&ordine=costo";
    }
    if (tipo === "riscrivi") {
      voce.bozza = voce.risposta.bozze[valore];
      riga.querySelector(".erasmo-bozza").textContent = voce.bozza;
      fondo();
    }
    if (tipo === "incolla") {
      const racconto = document.getElementById("racconto-testo");
      if (racconto) chiudi(() => incollaBozza(racconto, voce.bozza));
      else {
        Contesto.bozzaErasmo(voce.bozza);
        location.href = "torna.html#racconto-testo";
      }
    }
    if (tipo === "aggiungi" && Contesto.aggiungiCompitoErasmo(valore, voce.meta)) {
      bottone.hidden = true;
      const conferma = document.createElement("div");
      conferma.className = "erasmo-conferma";
      conferma.innerHTML = `<span aria-hidden="true">✓</span><div role="status"><b>Añadido a tus tareas</b>
        <small>${esc(nomeTappa(valore.tappa))} · «${esc(valore.sezione)}» · ${esc(valore.titolo)}</small></div>
        <button type="button">Cancelar</button>`;
      rigaUtente(azione.testo, " erasmo-utente-scelta");
      const scelta = messaggi.lastElementChild;
      messaggi.append(conferma);
      conferma.querySelector("button").addEventListener("click", () => {
        Contesto.annullaCompitoErasmo(valore.id, voce.meta);
        conferma.remove();
        scelta.remove();
        bottone.hidden = false;
        bottone.focus();
        fondo();
      });
      conferma.querySelector("button").focus({ preventScroll: true });
      fondo();
    }
  }

  partenza.addEventListener("click", apri);
  chiudiBottone.addEventListener("click", () => chiudi());
  modale.addEventListener("cancel", evento => { evento.preventDefault(); chiudi(); });
  modale.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
      evento.preventDefault();
      evento.stopPropagation();
      chiudi();
    }
    if (evento.key !== "Tab") return;
    if (fase !== "aperto") { evento.preventDefault(); return; }
    const voci = [...modale.querySelectorAll("a[href], button, input, [tabindex='0']")]
      .filter(v => !v.disabled && !v.closest("[hidden], [inert]"));
    const arrivo = evento.shiftKey && document.activeElement === voci[0] ? voci.at(-1)
      : !evento.shiftKey && document.activeElement === voci.at(-1) ? voci[0] : null;
    if (arrivo) { evento.preventDefault(); arrivo.focus(); }
  });
  modale.addEventListener("click", evento => {
    if (evento.target === modale) chiudi();
    const citazione = evento.target.closest(".erasmo-citazione");
    if (!citazione) return;
    evento.preventDefault();
    modale.querySelector(citazione.hash)?.focus();
  });
  barra.addEventListener("submit", evento => { evento.preventDefault(); domanda(campo.value); });
  window.addEventListener("handover:contesto", () => {
    if (!dialogo.length) { messaggi.replaceChildren(); rigaRicerca.hidden = true; }
    aggiorna();
  });
  function spazioTastiera() {
    if (!window.visualViewport) return;
    const { height, offsetTop } = window.visualViewport;
    modale.style.setProperty("--erasmo-tastiera", Math.max(0, innerHeight - height - offsetTop) + "px");
    if (modale.open) fondo();
  }
  window.visualViewport?.addEventListener("resize", spazioTastiera);
  window.visualViewport?.addEventListener("scroll", spazioTastiera);
  Contesto.catalogoErasmo().then(dati => { catalogo = dati; mostraSuggerimenti(); }).catch(() => {});
  Contesto.destinazioni().then(dati => { citta = dati; aggiornaIntestazione(); }).catch(() => {});

  if (pagina === "torna" && location.hash === "#racconto-testo") {
    const preparaBozza = () => {
      const racconto = document.getElementById("racconto-testo");
      if (!racconto) return;
      window.removeEventListener("handover:percorso-pronto", preparaBozza);
      const testo = Contesto.bozzaErasmo();
      if (testo) incollaBozza(racconto, testo);
    };
    window.addEventListener("handover:percorso-pronto", preparaBozza);
    preparaBozza();
  }
})();
