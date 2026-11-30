/* Le tappe dopo la scelta e la guida casa. */
(async () => {
  const pagina = document.body.dataset.pagina;
  if (pagina === "reindirizza") {
    const url = new URL(Contesto.urlTappa(Contesto.tappa()), location.href);
    if (Contesto.tappaDemo()) url.searchParams.set("tappa", Contesto.tappaDemo());
    location.replace(url);
    return;
  }
  if (pagina === "preparati" && new URLSearchParams(location.search).get("demo") === "aula") {
    const tappa = Contesto.tappaDemo() || pagina;
    const fatti = tappa === pagina ? { "test-lingua-iulm": true } : {};
    try { if (await Contesto.avviaAula({ tappa, fatti })) return; }
    catch (_) { /* Mostra il percorso disponibile se la demo non si carica. */ }
  }
  const $ = id => document.getElementById(id);
  const { esc } = Dati;
  const main = $("contenuto");
  let dati, destinazioni;
  try { [dati, destinazioni] = await Promise.all([Contesto.percorso(), Contesto.destinazioni()]); }
  catch (_) {
    main.innerHTML = '<p class="mondo-contenitore mondo-errore">Non riesco a caricare il percorso. <a href="index.html">Torna alla home</a></p>';
    return;
  }
  const contesto = Contesto.leggi();
  const citta = destinazioni.find(d => d.id === (contesto.meta || "es-malaga"));
  if (!citta) { location.replace("index.html"); return; }
  const malaga = citta.id === "es-malaga";
  const demo = malaga ? await Contesto.demoAula().catch(() => null) : null;
  if (pagina === "preparati") {
    Preparati.monta(main, { dati, citta, demo });
    return;
  }
  const nome = esc(citta.nome);
  const periodo = contesto.periodo || "Autunno " + Contesto.partenzaEsempio.slice(0, 4);
  const paginaCitta = "destinazione.html?id=" + encodeURIComponent(citta.id);
  const immagini = "img/citta/es-malaga/";
  const t = (id, titolo, nota = "", azione = "") => `<div class="mondo-sezione-testa">
    <h2 id="${id}" class="mondo-h2">${titolo}</h2>${nota ? `<p class="mondo-nota">${nota}</p>` : ""}${azione}</div>`;
  const prova = '<span class="percorso-esempio">di prova</span>';
  const aiutiAperti = new Set();
  const annuncio = document.createElement("p");
  annuncio.className = "nascosto";
  annuncio.setAttribute("role", "status");

  function date() {
    const partenza = contesto.partenza || Contesto.partenzaEsempio;
    const fine = contesto.fine || Contesto.fineEsempio;
    return `${dataCompleta(partenza)} – ${dataCompleta(fine)}`;
  }

  const dataCompleta = data => Contesto.dataLunga(data, { day: "numeric", month: "long", year: "numeric" });
  const esamiDemo = demo?.universita_calendario.esami_1;
  const periodoEsami = esamiDemo ? `Dal ${Contesto.dataLunga(esamiDemo[0], { day: "numeric" })} al ${dataCompleta(esamiDemo[1])} · stima` : "";
  const stimeDemo = new Set(["candidatura", "graduatoria", "borsa", "nomina", "iscrizione",
    "learning-agreement", "inizio-lezioni", "esami", "transcript", "riconoscimento"]);

  function scadenza(compito) {
    if (!Contesto.dataValida(compito.scadenza)) return "";
    const id = compito.id;
    const stato = demo && (id === "test-lingua-iulm" || id === "bando") ? "" :
      demo && stimeDemo.has(id) ? "stima" : "esempio";
    const testo = demo && ({ bando: demo.scadenze_iulm.bando, nomina: demo.scadenze_uma.nomination,
      transcript: demo.scadenze_uma.transcript, esami: periodoEsami })[id];
    return `<time class="percorso-scadenza" datetime="${compito.scadenza}">
      ${esc(testo || dataCompleta(compito.scadenza))}${stato && (id !== "esami" || !testo) ? " · " + stato : ""}
    </time>`;
  }

  function eroe(titolo, riga, frase, extra = "", visivo = "") {
    return `<section class="mondo-eroe percorso-eroe" aria-labelledby="titolo-pagina">
      <div class="mondo-contenitore mondo-eroe-testo">
        <p class="mondo-etichetta">${riga}</p>
        <h1 class="mondo-grande" id="titolo-pagina">${titolo}</h1>
        <p class="mondo-intro">${frase}</p>
        ${extra}
      </div>${visivo}
    </section>`;
  }

  function fotoEroe(file, alt, credito) {
    return `<figure class="percorso-foto-eroe">
      <img src="${immagini + file}" alt="${alt}" decoding="async">
      <figcaption>Foto: ${credito} · Unsplash</figcaption>
    </figure>`;
  }

  function citazioni(tappa) {
    return dati.racconti[tappa].map(r => `<figure class="percorso-citazione">
      ${r.tema ? `<p class="mondo-etichetta">${esc(r.tema)}</p>` : ""}
      <blockquote>«${esc(r.frase)}»</blockquote>
      <figcaption>
        ${tappa === "vivi" ? `<span class="percorso-avatar" aria-hidden="true">${esc(r.nome[0])}</span>` : ""}
        <span><b>${esc(r.nome)}</b> · ${esc(r.universita)} · ${esc(r.periodo)}</span>
      </figcaption>
    </figure>`).join("");
  }

  function rigaCompito(v, fatti, prossimo) {
    const fatta = Boolean(fatti[v.id]);
    const attuale = prossimo?.id === v.id;
    const apriAiuto = aiutiAperti.has(v.id);
    const titolo = v.id === "iscrizione" && !malaga ? "Iscriviti all’università ospitante" : v.titolo;
    return `<li id="compito-${esc(v.id)}" class="percorso-compito${fatta ? " fatta" : ""}${attuale ? " prossimo" : ""}">
      ${Checklist.casella({ ...v, titolo }, fatta)}
      <div class="percorso-compito-testo">
        <b>${esc(titolo)}</b>
        <p>${esc(v.descrizione)}</p>
        ${scadenza(v)}
        ${pagina === "vivi" && attuale ? `<button class="percorso-link-arancio percorso-aiuto" type="button"
          data-aiuto="${esc(v.id)}" aria-expanded="${apriAiuto}" aria-controls="aiuto-${esc(v.id)}">Come si fa →</button>
          <p class="percorso-compito-aiuto" id="aiuto-${esc(v.id)}"${apriAiuto ? "" : " hidden"}>
            ${esc(v.approfondimento || "Chiedi all’ufficio per gli studenti in arrivo come completare questo passaggio.")}</p>` : ""}
      </div>
    </li>`;
  }

  function casa() {
    const zone = [
      ["Teatinos", "350–450 €", "Vicino al campus, pieno di studenti. Tranquillo."],
      ["Centro", "450–600 €", "A piedi da tutto, vivo di sera. Più caro."],
      ["El Palo", "400–500 €", "Sul mare, quartiere di pescatori. Lontano dal campus."],
    ];
    const passi = [
      ["Cerca da lontano, ma non pagare", "Guarda gli annunci sui siti di affitti per studenti e nei gruppi Erasmus. Fissa videochiamate per vedere la casa."],
      ["Prenota 2 settimane in ostello", "Molti arrivano, visitano 4–5 stanze dal vivo e scelgono in pochi giorni."],
      ["Firma un contratto scritto", "Con la durata, la caparra (di solito un mese) e cosa è incluso: luce, acqua, internet."],
    ];
    return `<div class="mondo-contenitore">
      <section class="percorso-casa-eroe" aria-labelledby="titolo-pagina">
        <div><a href="preparati.html?passo=casa" class="percorso-indietro">← Preparati</a>
          <h1 class="mondo-grande" id="titolo-pagina">Trovare casa</h1>
          <p class="mondo-intro">Il passo più difficile, dicono gli studenti. Qui trovi le zone, come cercare e cosa evitare, con i consigli di chi c'è stato.</p>
        </div>
        <div class="percorso-casa-tempo">
          <div class="mondo-vetro-leggero"><small>di solito si cerca · esempio</small><b>da 6 a 3 settimane prima</b></div>
          <button type="button" class="mondo-btn mondo-primario" id="segna-casa" data-fatto="casa">Segna come fatto ✓</button>
        </div>
      </section>
      <section class="percorso-zone" aria-labelledby="titolo-zone">
        <div class="percorso-zone-testa"><p class="mondo-etichetta">Passo 1 <span></span> Scegli la zona</p>
          <h2 id="titolo-zone" class="mondo-grande">Dove abitare</h2>
          <p>Tre zone, tre modi di vivere Málaga. Prezzo di una stanza al mese.</p>${prova}</div>
        <img class="percorso-zone-mappa" src="img/mondo/zone-malaga.svg" alt="Mappa illustrata con il campus a ovest, il porto al centro e il mare a sud">
        <ul>${zone.map(([zona, prezzo, testo], i) => `<li class="percorso-zona">
          <span class="percorso-zona-pin" aria-hidden="true"></span><div>
          <div class="mondo-riga"><h3 class="mondo-h2">${zona}</h3><b>${prezzo}</b></div><p>${testo}</p>
          ${i === 0 ? '<small>★ La più scelta</small>' : ""}</div>
        </li>`).join("")}</ul>
        <p class="percorso-zone-nota">Mappa semplificata, non in scala</p>
      </section>
      <div class="percorso-griglia percorso-casa-sotto percorso-testo-scuro">
        <section aria-labelledby="titolo-come">
          ${t("titolo-come", "Come cercare", "i passi dopo la zona")}
          <ol class="percorso-carta-bianca percorso-come" start="2">${passi.map(([titolo, testo], i) =>
            `<li><span class="percorso-sigla" aria-hidden="true">${i + 2}</span><div><b>${titolo}</b><p>${testo}</p></div></li>`).join("")}</ol>
        </section>
        <section aria-labelledby="titolo-studenti">
          ${t("titolo-studenti", "Dicono gli studenti", "sulla casa a Málaga", prova)}
          <div class="percorso-citazioni-casa">${citazioni("casa")}</div>
          <aside class="percorso-avviso-casa"><h3><span aria-hidden="true">!</span> Attenzione alle truffe</h3>
          <p>Non mandare soldi per una casa che nessuno ti ha mostrato. Se il prezzo è troppo basso o il proprietario «è all’estero», è quasi sempre una truffa.</p></aside>
        </section>
      </div></div>`;
  }

  async function vivi() {
    const esempi = await Contesto.esempiCitta();
    const uscite = dati.uscite.map(u => `<article class="percorso-uscita percorso-carta-bianca">
      <figure><img src="${immagini + esc(u.foto)}" alt="${esc(u.titolo)}" loading="lazy">
        <figcaption>Foto: ${esc(u.credito)}</figcaption><span>${esc(u.tipo)}</span></figure>
      <div><h3>${esc(u.titolo)}</h3><p>${esc(u.descrizione)}</p></div>
    </article>`).join("");
    const giorni = Contesto.giorniDaArrivo(contesto);
    const durata = `${giorni} ${giorni === 1 ? "giorno" : "giorni"}`;
    const riga = contesto.arrivo && !Contesto.tappaDemo()
      ? `Sei a ${nome} da ${durata}${contesto.fine ? " · fino a " + Contesto.dataLunga(contesto.fine, { month: "long", year: "numeric" }) +
        (contesto.dateEsempio ? " · fine di esempio" : "") : ""}`
      : `${nome} · ${date()} · date di esempio`;
    return eroe("Vivi", riga, "Le cose dei primi giorni, il gruppo, le uscite e i consigli di chi ha vissuto Málaga prima di te.",
      `<div class="mondo-azioni"><a class="mondo-btn mondo-primario" href="#primi-giorni">Le cose dei primi giorni ↓</a>
        <a class="mondo-btn mondo-vetro-leggero" href="#gruppo">Il gruppo WhatsApp</a></div>`,
      fotoEroe("pomeriggio.jpg", "La spiaggia della Malagueta a Málaga", "Victor Rosario")) +
      `<div class="mondo-contenitore">
        <section id="primi-giorni" aria-labelledby="titolo-compiti">
          ${t("titolo-compiti", "I primi giorni", '<span id="conta-compiti"></span>',
            '<small class="percorso-nota-pratica">Da verificare con la tua università</small>')}
          <ul id="lista-compiti" class="percorso-primi-giorni" aria-label="Compiti dei primi giorni"></ul>
        </section>
        <div class="percorso-griglia percorso-vivi-sotto percorso-testo-scuro">
          ${CittaComune.gruppo({ citta, prova: esempi?.[citta.id],
            periodo, inVivi: true }) || '<p id="gruppo" class="mondo-nota">Il gruppo di prova non è disponibile.</p>'}
          <section aria-labelledby="titolo-uscite">
            ${t("titolo-uscite", "Le uscite da non perdere", "consigliate dagli studenti")}
            <div class="percorso-uscite">${uscite}</div>
            <div class="percorso-emergenze percorso-carta-bianca">
              <b>112</b><div><strong>Se hai un problema</strong>
              <p>112 per le emergenze in tutta Europa · ESN e l'ufficio UMA per tutto il resto</p></div>
            </div>
          </section>
        </div>
        <section class="percorso-vivi-racconti percorso-testo-scuro" aria-labelledby="titolo-studenti">
          ${t("titolo-studenti", "Dicono gli studenti", "di Málaga",
            '<a class="percorso-tutti-racconti" href="destinazione.html?id=es-malaga#racconti">Tutti i racconti →</a>')}
          <div class="percorso-citazioni-vivi">${citazioni("vivi")}</div>
          <p class="mondo-nota percorso-racconti-prova">Racconti ed eventi di prova</p>
        </section>
      </div>`;
  }

  function esami() {
    const totali = dati.esami.reduce((n, e) => n + e.crediti, 0);
    const riconosciuti = dati.esami.reduce((n, e) => n + (e.riconosciuto ? e.crediti : 0), 0);
    return `<div class="mondo-vetro percorso-esami">
      <table aria-label="Esami di esempio da Málaga a Milano">
        <thead><tr><th scope="col">A Málaga</th><th scope="col" class="percorso-esami-freccia"><span class="nascosto">Conversione</span></th>
          <th scope="col">A Milano</th><th scope="col">Crediti</th><th scope="col">Voto</th><th scope="col">Stato</th></tr></thead>
        <tbody>${dati.esami.map(e => `<tr><th scope="row">${esc(e.aMalaga)}</th>
          <td class="percorso-esami-freccia" aria-hidden="true">→</td><td>${esc(e.aMilano)}</td><td>${e.crediti} cfu</td>
          <td><b>${esc(e.voto)}</b></td><td><span class="${e.riconosciuto ? "riconosciuto" : "in-attesa"}">${e.riconosciuto ? "riconosciuto" : "in attesa"}</span></td></tr>`).join("")}</tbody>
      </table>
      <p class="percorso-crediti"><b class="mondo-cifra">${riconosciuti} su ${totali}</b><span>crediti già riconosciuti</span>${prova}</p>
    </div>`;
  }

  function torna() {
    const mese = Contesto.dataLunga(contesto.fine || Contesto.fineEsempio, { month: "long", year: "numeric" });
    const temi = ["Casa", "Burocrazia", "Primi giorni", "Uscite", "Soldi", "Esami"];
    const universita = contesto.bando?.nomeBreve || contesto.bando?.universita;
    const frase = "Il prossimo studente" + (universita ? " di " + esc(universita) : "") +
      " che sceglie " + nome + " lo leggerà nella pagina della città. Un consiglio vero vale più di dieci guide.";
    const riga = contesto.fase === "torna" && !Contesto.tappaDemo()
      ? `${nome} · Erasmus concluso a ${esc(mese)}${contesto.dateEsempio ? " · data di esempio" : ""}`
      : esc(mese) + " · le ultime settimane · esempio";
    return eroe("Torna", riga,
      "Chiudi le pratiche, fai riconoscere gli esami e lascia il tuo racconto a chi partirà dopo di te.",
      "", fotoEroe("copertina.jpg", "Málaga dall'alto al tramonto", "Willian Justen de Vasconcellos")) +
      `<div class="mondo-contenitore">
        <div class="percorso-griglia percorso-rientro">
          <section aria-labelledby="titolo-compiti">
            ${t("titolo-compiti", "Prima di lasciare " + nome, '<span id="conta-compiti"></span>')}
            <ul id="lista-compiti" class="mondo-vetro percorso-lista"></ul>
          </section>
          <section aria-labelledby="titolo-esami">${t("titolo-esami", "I tuoi esami", periodoEsami || "dalla UMA alla IULM")}${esami()}</section>
        </div>
        <section class="percorso-scrittura" aria-labelledby="titolo-scrittura">
          <div class="percorso-scrittura-intro">
            <p class="mondo-etichetta">L'ultimo passo</p>
            <h2 id="titolo-scrittura" class="mondo-grande">Lascia il tuo racconto</h2>
            <p>${frase}</p>
            <p class="percorso-scrittura-nota">HANDOVER esiste grazie ai racconti di chi è già tornato.</p>
          </div>
          <form id="pubblica-racconto" class="percorso-carta-bianca">
            <fieldset class="percorso-temi"><legend class="mondo-etichetta">Di cosa parli?</legend>
              ${temi.map((tema, i) => `<label><input class="nascosto" type="radio" name="tema" value="${tema}"${i === 0 ? " checked" : ""}><span>${tema}</span></label>`).join("")}
            </fieldset>
            <label for="racconto-testo" class="mondo-etichetta">Il tuo consiglio</label>
            <textarea id="racconto-testo" name="racconto" required maxlength="280" rows="3" aria-describedby="racconto-conta"
              placeholder="Il contratto fatelo sempre scritto: io l'avevo solo a voce e la caparra me l'hanno resa a metà."></textarea>
            <p id="racconto-conta">0 / 280</p>
            <div class="percorso-firma">
              <span class="percorso-avatar" id="iniziale-firma" aria-hidden="true">E</span>
              <div>
                <div class="percorso-firma-dati"><input name="nome" aria-label="Il tuo nome" autocomplete="given-name" maxlength="50" placeholder="Il tuo nome">
                  <span>${esc([universita, periodo].filter(Boolean).join(" · "))}${contesto.periodo ? "" : " · esempio"}</span></div>
                <label class="percorso-anonimo"><input type="checkbox" role="switch" name="anonimo"> Puoi restare anonimo</label>
              </div>
              <button class="mondo-btn mondo-primario" type="submit">Pubblica</button>
            </div>
            <p id="racconto-esito" role="status" hidden></p>
          </form>
        </section>
      </div>`;
  }

  const viste = { casa, vivi, torna };
  main.innerHTML = await viste[pagina]();
  const fondo = {
    vivi: () => Testata.fondo("A fine semestre", "ti aiutiamo a chiudere le pratiche e a far riconoscere gli esami.",
      { etichetta: "Avanti: Torna →", href: "torna.html", tappa: "torna" }),
    torna: () => Testata.fondo("È l'ultima tappa.", "Chiudi il cerchio: il tuo racconto aiuterà chi parte dopo di te.",
      { etichetta: "Racconta il tuo Erasmus ✎", href: "#racconto-testo" }),
  };
  if (fondo[pagina]) main.insertAdjacentHTML("beforeend", `<section class="percorso-fondo">${fondo[pagina]()}</section>`);
  main.append(annuncio);

  function aggiorna() {
    const stato = Contesto.leggi();
    if (pagina === "torna") {
      main.querySelector(".percorso-avanti").hidden = stato.racconti.some(racconto => racconto.citta === citta.id);
    }
    if (pagina === "casa") {
      const casa = Boolean(stato.fatti.casa);
      const bottone = $("segna-casa");
      bottone.textContent = casa ? "Fatto ✓" : "Segna come fatto ✓";
      bottone.setAttribute("aria-pressed", String(casa));
      return;
    }
    const elenco = $("lista-compiti");
    const fuoco = elenco.contains(document.activeElement) && document.activeElement.dataset;
    const aggiunti = Contesto.compitiErasmo(pagina, citta.id);
    const compiti = [...(dati[pagina] ?? []), ...aggiunti];
    const { fatte, totale, prossimo } = Checklist.stato(compiti, stato.fatti);
    $("conta-compiti").textContent = fatte + (fatte === 1 ? " fatta su " : " fatte su ") + totale;
    elenco.innerHTML = compiti.map(v => rigaCompito(v, stato.fatti, prossimo)).join("");
    const id = fuoco?.spunta || fuoco?.aiuto;
    if (id) {
      const attributo = fuoco.spunta ? "spunta" : "aiuto";
      (elenco.querySelector(`[data-${attributo}="${CSS.escape(id)}"]`) ??
        elenco.querySelector(".prossimo [data-spunta]"))?.focus({ preventScroll: true });
    }
  }

  main.addEventListener("click", e => {
    const bottone = e.target.closest("[data-spunta], [data-fatto]");
    if (bottone) {
      const id = bottone.dataset.spunta || bottone.dataset.fatto;
      const fatto = Contesto.spunta(id);
      annuncio.textContent = fatto ? "Compito segnato come fatto." : "Compito da fare.";
    }
    const aiuto = e.target.closest("[data-aiuto]");
    if (aiuto) {
      const id = aiuto.dataset.aiuto;
      if (aiutiAperti.has(id)) aiutiAperti.delete(id);
      else aiutiAperti.add(id);
      aiuto.setAttribute("aria-expanded", String(aiutiAperti.has(id)));
      $("aiuto-" + id).hidden = !aiutiAperti.has(id);
    }
  });
  window.addEventListener("handover:contesto", aggiorna);
  window.addEventListener("pageshow", e => { if (e.persisted) aggiorna(); });
  aggiorna();
  const ancora = location.hash.slice(1);
  if (ancora && ancora !== "racconto-testo") requestAnimationFrame(() => $(ancora)?.scrollIntoView());

  if (pagina === "torna") {
    const form = $("pubblica-racconto");
    const { nome: firma, anonimo, racconto: testo } = form.elements;
    const anteprimaFirma = () => {
      firma.disabled = anonimo.checked;
      $("iniziale-firma").textContent = anonimo.checked ? "A" : firma.value.trim()[0]?.toUpperCase() || "E";
    };
    firma.addEventListener("input", anteprimaFirma);
    anonimo.addEventListener("change", anteprimaFirma);
    testo.addEventListener("input", () => {
      testo.setCustomValidity("");
      $("racconto-conta").textContent = testo.value.length + " / 280";
    });
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!testo.value.trim()) {
        testo.setCustomValidity("Scrivi il tuo consiglio.");
        testo.reportValidity();
        return;
      }
      const invia = form.querySelector("[type=submit]");
      invia.disabled = true;
      const contenuto = { citta: citta.id, nome: anonimo.checked ? "Anonimo" : firma.value,
        tema: form.elements.tema.value, frase: testo.value, periodo,
        uniPartenza: contesto.bando?.nomeBreve || contesto.bando?.universita || "" };
      try {
        const pilota = await Contesto.pilota(citta.id).catch(() => null);
        const r = Contesto.pubblicaRacconto({ ...contenuto, uniArrivo: pilota?.universita || citta.nome });
        if (!r) return;
        testo.value = "";
        $("racconto-conta").textContent = "0 / 280";
        $("racconto-esito").hidden = false;
        $("racconto-esito").innerHTML = `Racconto salvato su questo browser. <a href="${paginaCitta}#racconti">Leggi il tuo racconto →</a>`;
      } finally { invia.disabled = false; }
    });
    window.dispatchEvent(new Event("handover:percorso-pronto"));
    if (location.hash === "#racconto-testo") requestAnimationFrame(() => {
      testo.scrollIntoView({ block: "center" });
      testo.focus({ preventScroll: true });
    });
  }
})();
