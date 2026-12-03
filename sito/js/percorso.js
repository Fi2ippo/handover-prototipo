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

  const temiRacconto = [
    ["Casa", "La casa", "Dove hai cercato e cosa rifaresti?"],
    ["Primi giorni", "I primi giorni", "Cosa ti è servito nella prima settimana?"],
    ["Consiglio", "Un consiglio libero", "Quello che diresti a un amico che parte"],
  ];
  let praticaSelezionata;
  let pilota;

  function esami() {
    const totali = dati.esami.reduce((n, e) => n + e.crediti, 0);
    const riconosciuti = dati.esami.reduce((n, e) => n + (e.riconosciuto ? e.crediti : 0), 0);
    const facolta = contesto.bando?.facolta || contesto.bando?.corso || "facoltà di esempio";
    const universita = pilota?.universita || `${citta.nome} · università di esempio`;
    const lingua = pilota?.lingua || "spagnolo (esempio)";
    return `<p class="crediti"><b>${riconosciuti} su ${totali}</b><span>crediti già riconosciuti · di prova</span></p>
      <ul class="righe">${dati.esami.map(e => `<li class="esame mondo-vetro">
        <span>${esc(e.aMalaga)} → ${esc(e.aMilano)}</span>
        <span class="voto"><b>${esc(e.voto)}</b>
          <span class="stato${e.riconosciuto ? "" : " attesa"}">${e.riconosciuto ? "riconosciuto" : "in attesa"}</span>
        </span></li>`).join("")}</ul>
      <div class="cv"><h3>Nel tuo CV</h3>
        <p><b>Erasmus+ · ${esc(universita)}</b><br>
          ${esc(periodo)}${contesto.periodo ? "" : " (esempio)"} · ${totali} CFU in ${esc(lingua)} · ${esc(facolta)} · di prova</p>
        <a href="https://europa.eu/europass/it">Aggiungilo all'Europass ›</a></div>`;
  }

  async function torna() {
    pilota = await Contesto.pilota(citta.id).catch(() => null);
    const mese = Contesto.dataLunga(contesto.fine || Contesto.fineEsempio, { month: "long", year: "numeric" });
    const riga = contesto.fase === "torna" && !Contesto.tappaDemo()
      ? `${nome} · Erasmus concluso a ${esc(mese)}${contesto.dateEsempio ? " · data di esempio" : ""}`
      : esc(mese) + " · le ultime settimane · esempio";
    return `<div class="torna-foto">
        <figure><img src="${immagini}copertina.jpg" alt="Málaga dall’alto al tramonto">
          <figcaption>Foto: Willian Justen de Vasconcellos · Unsplash</figcaption></figure>
        <header class="mondo-contenitore colonna-semplice semplice-testa">
          <h1>Torna</h1>
          <p>Il tuo Erasmus a ${nome} sta finendo. Ti restano tre cose.</p>
          <p class="torna-periodo">${riga}</p>
        </header>
      </div>
      <div class="mondo-contenitore colonna-semplice">
        <section class="blocco" aria-labelledby="titolo-compiti">
          <div class="blocco-titolo"><span class="numero ora" aria-hidden="true">1</span>
            <h2 id="titolo-compiti">Chiudi</h2><p id="conta-compiti" aria-live="polite"></p></div>
          <article class="adesso" id="torna-scheda" aria-labelledby="torna-titolo"></article>
          <ul id="lista-compiti" class="righe" aria-label="Altre pratiche"></ul>
        </section>
        <section class="blocco" aria-labelledby="titolo-esami">
          <div class="blocco-titolo"><span class="numero" aria-hidden="true">2</span><h2 id="titolo-esami">Fai valere</h2></div>
          ${esami()}
        </section>
        <section class="blocco" aria-labelledby="titolo-scrittura">
          <div class="blocco-titolo"><span class="numero" aria-hidden="true">3</span><h2 id="titolo-scrittura">Passa il testimone</h2></div>
          <form id="pubblica-racconto" class="adesso">
            <p class="adesso-quando">Tre risposte brevi</p>
            <h3>Quello che avresti voluto sapere</h3>
            ${temiRacconto.map(([, etichetta, suggerimento], indice) => {
              const id = indice ? `racconto-testo-${indice}` : "racconto-testo";
              return `<div class="domanda">
                <label for="${id}">${etichetta}<span id="racconto-conta-${indice}">0 / 200</span></label>
                <textarea id="${id}" maxlength="200" rows="2" placeholder="${suggerimento}"
                  aria-describedby="racconto-conta-${indice}"></textarea></div>`;
            }).join("")}
            <div class="vista">
              <span>Così lo vedrà chi parte, nella pagina di ${nome}</span>
              <blockquote hidden>
                <em id="anteprima-tema"></em><p id="anteprima-frase"></p><footer id="anteprima-firma"></footer>
              </blockquote>
            </div>
            <div class="firma">
              <input type="text" name="nome" aria-label="Il tuo nome" autocomplete="given-name" maxlength="50" placeholder="Il tuo nome">
              <label><input type="checkbox" role="switch" name="anonimo"> Resta anonimo</label>
              <button class="fatto" type="submit">Pubblica</button>
            </div>
            <p id="racconto-esito" role="status"></p>
          </form>
        </section>
        <section class="fondo-semplice">
          <div><h2>Il cerchio si chiude</h2><p>Il tuo racconto comparirà nella pagina di ${nome}, prima per chi viene dalla tua università.</p></div>
          <a class="mondo-vetro" href="${paginaCitta}">Rivedi la pagina di ${nome}</a>
        </section>
      </div>`;
  }

  function aggiornaTorna(stato) {
    const pratiche = dati.torna;
    const { fatte, totale, prossimo } = Checklist.stato(pratiche, stato.fatti);
    const pratica = pratiche.find(voce => voce.id === praticaSelezionata) || prossimo || pratiche.at(-1);
    praticaSelezionata = pratica.id;
    const data = voce => Contesto.dataLunga(voce.scadenza, { day: "numeric", month: "long" });
    const quando = pratica.id === "transcript" ? "da metà marzo"
      : `${pratica.id === "certificato-fine" ? "prima di partire, " : ""}entro il ${esc(data(pratica))}`;
    const conta = `${fatte} di ${totale} pratiche`;
    if ($("conta-compiti").textContent !== conta) $("conta-compiti").textContent = conta;
    const scheda = $("torna-scheda");
    const contenuto = Checklist.scheda(pratica, {
      idTitolo: "torna-titolo", fatto: Boolean(stato.fatti[pratica.id]), quando, etichetta: "esempio",
      attributo: `data-conferma-pratica="${esc(pratica.id)}"`,
    });
    if (scheda.dataset.contenuto !== contenuto) {
      scheda.innerHTML = contenuto;
      scheda.dataset.contenuto = contenuto;
    }
    const altre = pratiche.filter(voce => voce.id !== pratica.id);
    $("lista-compiti").innerHTML = [
      ...altre.filter(voce => !stato.fatti[voce.id]),
      ...altre.filter(voce => stato.fatti[voce.id]),
    ].map(voce => Checklist.riga(voce.id, voce.titolo, voce.id === "transcript" ? '<span class="data-riga">da metà marzo</span>'
      : `<time datetime="${esc(voce.scadenza)}">${esc(data(voce))}</time>`, stato.fatti[voce.id], pratica.id)).join("");
  }

  const viste = { casa, vivi, torna };
  main.innerHTML = await viste[pagina]();
  const fondo = {
    vivi: () => Testata.fondo("A fine semestre", "ti aiutiamo a chiudere le pratiche e a far riconoscere gli esami.",
      { etichetta: "Avanti: Torna →", href: "torna.html", tappa: "torna" }),
  };
  if (fondo[pagina]) main.insertAdjacentHTML("beforeend", `<section class="percorso-fondo">${fondo[pagina]()}</section>`);
  main.append(annuncio);

  function aggiorna() {
    const stato = Contesto.leggi();
    if (pagina === "torna") {
      aggiornaTorna(stato);
      return;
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
    const pratica = e.target.closest("[data-conferma-pratica], [data-scegli-passo]");
    if (pagina === "torna" && pratica) {
      const { confermaPratica, scegliPasso } = pratica.dataset;
      if (scegliPasso) {
        praticaSelezionata = scegliPasso;
        aggiorna();
      } else {
        if (!Contesto.leggi().fatti[confermaPratica]) praticaSelezionata = undefined;
        const fatto = Contesto.spunta(confermaPratica);
        annuncio.textContent = fatto ? "Pratica segnata come fatta." : "Pratica da fare.";
      }
      $("torna-titolo").focus();
      return;
    }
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
    const { nome: firma, anonimo } = form.elements;
    const testi = Array.from(form.querySelectorAll("textarea"));
    const [prima] = testi;
    const esito = $("racconto-esito");
    const universita = contesto.bando?.nomeBreve || contesto.bando?.universita || "";
    const nomeFirma = () => anonimo.checked ? "Anonimo" : firma.value.trim() || "Anonimo";
    function aggiornaAnteprima() {
      testi.forEach((testo, indice) => {
        $("racconto-conta-" + indice).textContent = testo.value.length + " / 200";
        testo.closest(".domanda").classList.toggle("piena", Boolean(testo.value.trim()));
      });
      const indice = testi.findIndex(testo => testo.value.trim());
      const visibile = indice >= 0;
      form.querySelector("blockquote").hidden = !visibile;
      firma.disabled = anonimo.checked;
      if (!visibile) return;
      $("anteprima-tema").textContent = temiRacconto[indice][0];
      $("anteprima-frase").textContent = "«" + testi[indice].value.trim() + "»";
      $("anteprima-firma").textContent = [nomeFirma(), universita || "università di esempio",
        periodo + (contesto.periodo ? "" : " (esempio)")].join(" · ");
    }
    form.addEventListener("input", () => {
      prima.setCustomValidity("");
      esito.textContent = "";
      aggiornaAnteprima();
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const risposte = testi.map((testo, indice) => ({
        tema: temiRacconto[indice][0], frase: testo.value.trim(),
      })).filter(risposta => risposta.frase);
      if (!risposte.length) {
        prima.setCustomValidity("Scrivi almeno una risposta.");
        prima.reportValidity();
        return;
      }
      for (const risposta of risposte) {
        Contesto.pubblicaRacconto({ ...risposta, citta: citta.id, nome: nomeFirma(),
          periodo, uniPartenza: universita, uniArrivo: pilota?.universita || citta.nome });
      }
      testi.forEach(testo => { testo.value = ""; });
      aggiornaAnteprima();
      const messaggio = risposte.length === 1 ? "Racconto salvato" : `${risposte.length} racconti salvati`;
      esito.innerHTML = `${messaggio} su questo browser. <a href="${paginaCitta}#racconti">Leggi nella pagina di ${nome} →</a>`;
    });
    window.dispatchEvent(new Event("handover:percorso-pronto"));
    if (location.hash === "#racconto-testo") requestAnimationFrame(() => {
      prima.scrollIntoView({ block: "center" });
      prima.focus({ preventScroll: true });
    });
  }
})();
