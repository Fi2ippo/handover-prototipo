/* Pagina città: mappa, dati del semestre e scelta della meta. */
(async function () {
  const $ = id => document.getElementById(id);
  const { esc, gradiInteri, formatoNumero, datoInArrivo, costiMensili, importo, meteoSemestre,
    graficoTemperature, barraCosti, oraItaliana } = Dati;
  const pagina = $("contenuto");
  const parametri = new URLSearchParams(location.search);
  const motoRidotto = ZoomCitta.movimentoRidotto;
  const arrivo = parametri.get("arrivo") === "1" && !motoRidotto.matches &&
    performance.getEntriesByType("navigation")[0]?.type !== "reload";
  function rimuoviArrivo() {
    if (parametri.get("arrivo") !== "1") return;
    const url = new URL(location.href);
    url.searchParams.delete("arrivo");
    history.replaceState(history.state, "", url);
    parametri.delete("arrivo");
  }
  if (!arrivo) rimuoviArrivo();
  let destinazioni;
  try { destinazioni = await Contesto.destinazioni(); }
  catch (_) {
    ZoomCitta.scopriMappa(true);
    rimuoviArrivo();
    pagina.innerHTML = '<p class="mondo-contenitore mondo-errore">Non riesco a leggere i dati. Apri il sito con Live Server.</p>';
    return;
  }

  const id = Contesto.idCitta(parametri.get("id")) || Contesto.leggi().citta;
  const citta = destinazioni.find(d => d.id === id);
  if (!citta) {
    ZoomCitta.scopriMappa(true);
    rimuoviArrivo();
    pagina.innerHTML = '<p class="mondo-contenitore mondo-errore">Non trovo questa destinazione. <a href="index.html">Torna alla ricerca delle città</a>.</p>';
    return;
  }
  document.title = "HANDOVER · " + citta.nome;
  Contesto.registraVista(id);
  const [datiScheda, datiPilota, datiProva, datiVivere, datiAula] = await Promise.allSettled([
    Contesto.scheda(citta),
    Contesto.pilota(id),
    Contesto.esempiCitta(),
    Contesto.vivereCitta(id),
    id === "es-malaga" ? Contesto.demoAula() : null,
  ]);
  const scheda = datiScheda.value, pilota = datiPilota.value, prova = datiProva.value?.[id];
  const vivere = datiVivere.value;
  const demo = datiAula.value;
  const universita = pilota?.universita || scheda?.universita?.[0]?.nome_legale;
  const regione = pilota?.regione ?? citta.regione ?? scheda?.regione ?? prova?.regione;
  const descrizione = pilota?.frase ?? prova?.frase;
  const riga = [citta.paese, regione, universita].filter(Boolean).join(" · ");
  const lingua = (scheda?.lingue?.etichetta || citta.lingue || datoInArrivo).toLocaleLowerCase("it");
  const moneta = citta.valuta ? new Intl.DisplayNames("it", { type: "currency" }).of(citta.valuta).toLocaleLowerCase("it") : datoInArrivo;
  const fuso = oraItaliana(citta.codicePaese);
  const aeroportoDocumentato = pilota?.dall_aeroporto ?? scheda?.pratiche?.dall_aeroporto?.testo;
  const aeroporto = aeroportoDocumentato ?? prova?.aeroporto;
  const costi = costiMensili(scheda, pilota);
  const ripartizione = pilota?.spese_studente?.voci ?? scheda?.costi?.costo_vita_senza_affitto?.voci;
  const zone = pilota?.zone ?? scheda?.pratiche?.quartieri_studenti?.valori ?? [];
  const zoneConPrezzi = zone.filter(zona => zona?.nome && zona?.prezzo);
  const speseDiProva = !ripartizione && Boolean(prova?.spese);
  const zoneDiProva = !zoneConPrezzi.length && Boolean(prova?.zone);
  const nome = esc(citta.nome);

  function countdown(stato) {
    const giorni = Contesto.giorniAllaPartenza(stato);
    const testo = giorni < 0 ? "Data di partenza trascorsa" : giorni === 0 ? "Parti oggi" :
      "Parti tra " + formatoNumero.format(giorni) + (giorni === 1 ? " giorno" : " giorni");
    return `<span class="mondo-btn mondo-vetro-leggero mondo-conto">${testo}${stato.dateEsempio ? " · <small>data di esempio</small>" : ""}</span>`;
  }

  function preparativi(stato) {
    const tappa = stato.fase && Contesto.tappa(stato);
    return stato.citta === id
      ? `<span class="mondo-btn mondo-vetro-leggero" id="meta-scelta" tabindex="-1">Meta scelta ✓</span>
        ${tappa === "vivi" || tappa === "torna" ? "" : countdown(stato)}`
      : `<button class="mondo-btn mondo-primario" id="scegli-meta" type="button">Scelgo ${nome}</button>
        <a class="mondo-btn mondo-vetro-leggero" href="shaker.html?confronto=1">Confronta con un'altra meta</a>`;
  }

  function consiglioMeteo(massima, pioggia) {
    const consiglio = massima < 10 ? "Serve un cappotto pesante, soprattutto la sera." :
      massima < 17 ? "Una giacca basta per uscire di giorno." :
      massima < 23 ? "Si sta bene all'aperto: porta qualcosa di leggero per la sera." :
      "È già estate: tieni a portata di mano vestiti leggeri.";
    return pioggia > 70 ? consiglio + " Porta anche un ombrello." : consiglio;
  }

  let filtroMeteo = "Non lo so ancora";
  function meteo(periodo) {
    const incerto = periodo === "Non lo so ancora";
    const filtri = incerto ? `<div class="mondo-meteo-filtri" role="group" aria-label="Mesi del meteo">
      ${[["Non lo so ancora", "Tutto l’anno"], ["Autunno", "1° semestre"], ["Primavera", "2° semestre"]]
        .map(([valore, nome]) => `<button type="button" data-meteo="${valore}" aria-pressed="${valore === filtroMeteo}">${nome}</button>`).join("")}
      </div>` : "";
    const tempo = meteoSemestre(scheda, pilota, incerto ? filtroMeteo : periodo);
    const disponibili = tempo.filter(({ massima }) => Number.isFinite(massima));
    if (!disponibili.length) return filtri + `<p class="mondo-attesa">${datoInArrivo}</p>`;
    const massime = disponibili.map(t => t.massima);
    const min = Math.min(...massime), max = Math.max(...massime);
    const forbice = min === max ? gradiInteri(min) : gradiInteri(min) + "–" + gradiInteri(max);
    return filtri + `<div class="mondo-breve-meteo">
      <div><strong class="mondo-cifra">${forbice}°</strong>
        <p class="mondo-nota">di giorno, ${tempo[0].mese} → ${tempo.at(-1).mese}</p></div>
      ${graficoTemperature(tempo, true)}
      </div>
      <p class="mondo-nota mondo-valigia"><b>In valigia:</b> ${esc(consiglioMeteo(min, Math.max(...disponibili.map(t => t.pioggia ?? 0))))}</p>`;
  }

  function soldi() {
    const { affitto, spese, totale } = costi;
    const dettaglio = ripartizione ?? prova?.spese;
    const voci = Array.isArray(dettaglio) && dettaglio.length && spese &&
      dettaglio.every(voce => voce.nome && Number.isFinite(voce.valore)) &&
      dettaglio.reduce((somma, voce) => somma + voce.valore, 0) === spese.valore
      ? dettaglio.map(voce => [voce.nome, { valore: voce.valore, valuta: spese.valuta }]) : [["Il resto", spese]];
    voci.unshift(["Affitto", affitto]);
    return `<div class="mondo-breve-soldi">
      <strong class="mondo-cifra${totale ? "" : " mondo-cifra-assente"}">${esc(importo(totale))}</strong>
      ${totale ? '<span class="mondo-nota">al mese, tutto compreso</span>' : ""}
      </div>
      ${barraCosti(voci.map(([, dato]) => dato), totale)}
      <ul class="mondo-breve-voci">${voci.map(([titolo, dato], i) =>
        `<li class="mondo-voce-${i % 5}">${esc(titolo)} <b>${esc(dato?.valuta === "EUR" ? importo(dato).replace(" €", "€") : importo(dato))}</b></li>`).join("")}</ul>`;
  }

  function casa() {
    const prezzati = zoneDiProva ? prova.zone : zoneConPrezzi;
    if (!prezzati.length) return `<strong class="mondo-cifra${costi.affitto ? "" : " mondo-cifra-assente"}">${esc(importo(costi.affitto))}</strong>
      <p class="mondo-nota">affitto medio di una stanza al mese · zone in arrivo</p>`;
    return `<ul class="mondo-zone">${prezzati.map(zona => `<li>
      <b>${esc(zona.nome)}</b>${zona.nota ? `<span>${esc(zona.nota)}</span>` : ""}
      <strong>${esc(zona.prezzo)}</strong></li>`).join("")}</ul>
      <p class="mondo-nota">prezzo di una stanza al mese</p>`;
  }

  function temaRacconto({ tema, frase }) {
    if (tema) return tema;
    if (/learning agreement|convalidat|orari/i.test(frase)) return "Burocrazia";
    if (/prima settimana|whatsapp/i.test(frase)) return "Primi giorni";
    return /casa|affitto|cauzione/i.test(frase) ? "Casa" : "Studio";
  }

  function ordinaCitazioni(lista) {
    const temi = ["Casa", "Primi giorni", "Consiglio", "Burocrazia"];
    const prime = temi.map(tema => lista.find(racconto => temaRacconto(racconto) === tema)).filter(Boolean);
    return [...new Set([...prime, ...lista])];
  }

  function citazione(racconto) {
    return `<button class="mondo-vetro mondo-citazione" type="button" data-racconto="${esc(racconto.id)}"${racconto.personale ? " data-personale" : ""}>
      <span class="mondo-etichetta">${racconto.personale ? "Il tuo racconto · " : ""}${esc(temaRacconto(racconto))}</span>
      <strong>«${esc(racconto.frase)}»</strong><span class="mondo-nota"><b>${esc(racconto.nome)}</b> · ${esc(racconto.uniPartenzaBreve || racconto.uniPartenza)} · ${esc(racconto.periodo)}</span>
    </button>`;
  }

  const contesto = Contesto.leggi();
  const fatti = [["Lingua", lingua], ["Moneta", moneta], ["Fuso orario", fuso === "stessa ora" ? "come l'Italia" : fuso]];
  if (aeroporto) fatti.push(["Dall'aeroporto", aeroporto, !aeroportoDocumentato]);
  const notaCosti = speseDiProva || zoneDiProva ? "Soldi e casa: cifre di prova" :
    costi.affitto || costi.spese ? "Soldi e casa: stime e dati disponibili" : "Soldi e casa: dati in arrivo";
  const notaMeteo = meteoSemestre(scheda, pilota, contesto.periodo).some(t => Number.isFinite(t.massima))
    ? "temperature: medie indicative" : "temperature: dati in arrivo";
  const haMeteo = meteoSemestre(scheda, pilota, contesto.periodo).some(t => Number.isFinite(t.massima));
  const haSoldi = Boolean(costi.affitto || costi.spese);
  pagina.innerHTML = `
    <section class="mondo-eroe" aria-labelledby="nome-citta">
      <div class="mondo-contenitore mondo-eroe-testo">
        <p class="mondo-etichetta" data-dettaglio="paese">${esc(riga)}</p>
        <h1 class="mondo-grande" id="nome-citta" data-dettaglio="nome">${nome}</h1>
        ${descrizione ? `<p class="mondo-intro" data-dettaglio="nome">${esc(descrizione)}${pilota?.frase ? "" : ' <small class="mondo-esempio">· esempio</small>'}</p>` : ""}
        <dl class="mondo-fatti" data-dettaglio="fatti">${fatti.map(([chiave, dato, esempio]) =>
          `<div><dt>${esc(chiave)}${esempio ? ' · esempio' : ""}</dt><dd>${esc(dato)}</dd></div>`).join("")}</dl>
        <div class="mondo-azioni" id="citta-azioni" data-dettaglio="azioni"></div>
      </div>
      <div class="mondo-mappa"><canvas id="citta-mappa" role="img"></canvas></div>
    </section>
    <div class="mondo-contenitore" data-dettaglio="breve">
      <section aria-labelledby="titolo-breve">
        <div class="mondo-sezione-testa">
          <h2 class="mondo-h2" id="titolo-breve">${nome} in breve</h2>
          <p class="mondo-nota">quello che ti chiedi prima di partire</p>
        </div>
        <div class="mondo-vetro mondo-breve">
          ${haMeteo ? '<section id="clima"><h3 class="mondo-etichetta">1 · Il tempo</h3><div id="meteo-citta"></div></section>' : ""}
          ${haSoldi ? `<section id="soldi"><h3 class="mondo-etichetta">2 · I soldi</h3>${soldi()}</section>` : ""}
          ${haSoldi ? `<section><h3 class="mondo-etichetta">3 · La casa</h3>${casa()}</section>` : ""}
          ${!haMeteo && !haSoldi ? `<p class="mondo-breve-vuoto"><strong>Stiamo raccogliendo i dati su ${nome}.</strong></p>` : ""}
        </div>
        ${haMeteo || haSoldi ? `<p class="mondo-nota mondo-fonti">${notaCosti} · ${notaMeteo}</p>` : ""}
      </section>
      <div class="mondo-studenti">
        ${CittaComune.gruppo({ citta, prova: VivereCitta.aggiornaGruppo(prova, vivere?.agenda), periodo: contesto.periodo })}
        <section id="racconti" aria-labelledby="titolo-racconti">
          <div class="mondo-sezione-testa"><h2 class="mondo-h2" id="titolo-racconti">Dicono gli studenti</h2></div>
          <div id="racconti-citta"></div>
          <p class="mondo-nota mondo-fonti" id="racconti-nota" hidden>Racconti di prova</p>
        </section>
      </div>
    </div>
    <section class="percorso-fondo" id="fondo-tappa" data-dettaglio="breve"></section>`;

  const fondo = $("fondo-tappa");
  let mappa, metaScelta;
  function aggiorna() {
    const c = Contesto.leggi();
    const accordo = demo?.meta.accordo;
    $("citta-azioni").innerHTML = preparativi(c) +
      (accordo && c.bando?.codice === demo.studente.universita.codice && c.annoAccademico === demo.periodo.annoAccademico
        ? `<small class="mondo-nota">Accordo IULM–UMA · ${esc(accordo.stato)}. ${esc(accordo.testo)}</small>` : "");
    if ($("meteo-citta")) $("meteo-citta").innerHTML = meteo(c.periodo);
    const scelta = c.meta === id;
    if (scelta !== metaScelta) {
      metaScelta = scelta;
      fondo.innerHTML = scelta
        ? Testata.fondo(`Hai scelto ${citta.nome}.`, "Il prossimo passo è prepararti: ti diciamo cosa fare e quando.",
          { etichetta: "Avanti: Preparati →", href: "preparati.html", tappa: "preparati" })
        : Testata.fondo(`Ti piace ${citta.nome}?`, "Sceglila come meta per continuare.",
          { etichetta: "Scegli la tua meta per continuare", disabilitato: true });
    }
    if (mappa) mostraMappa(c.citta === id);
  }
  aggiorna();
  const titolo = $("nome-citta");
  function adattaTitolo() {
    titolo.style.fontSize = "";
    const spazio = titolo.clientWidth;
    const base = parseFloat(getComputedStyle(titolo).fontSize);
    const larghezza = titolo.scrollWidth;
    if (larghezza > spazio && spazio) titolo.style.fontSize = Math.floor(base * spazio / larghezza) + "px";
  }
  document.fonts?.ready.then(adattaTitolo); adattaTitolo();
  addEventListener("resize", adattaTitolo);
  $("citta-azioni").addEventListener("click", async e => {
    const bottone = e.target.closest("#scegli-meta");
    if (!bottone) return;
    bottone.disabled = true;
    const calendario = await Contesto.calendarioCitta(citta);
    Contesto.scegliCitta(id, { fase: "scegli", arrivo: "" }, calendario);
    const avevaFuoco = document.activeElement === bottone || document.activeElement === document.body;
    aggiorna();
    if (avevaFuoco) $("meta-scelta").focus({ preventScroll: true });
  });
  $("meteo-citta")?.addEventListener("click", e => {
    const bottone = e.target.closest("[data-meteo]");
    if (!bottone) return;
    filtroMeteo = bottone.dataset.meteo;
    $("meteo-citta").innerHTML = meteo(Contesto.leggi().periodo);
    $("meteo-citta").querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  });
  $("invito-gruppo")?.addEventListener("click", () => {
    $("stato-invito").textContent = "Gruppo di prova · invito non disponibile.";
  });
  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    if (pagina.dataset.arrivo) terminaArrivo();
    aggiorna();
    racconti?.ridisegna();
  });

  const tela = $("citta-mappa");
  function mostraMappa(scelta, avvicina = false) {
    mappa(scelta, avvicina ? { arrivo: true, durata: ZoomCitta.durataArrivo, dopo: mostraDettagli } : undefined);
  }

  const breve = pagina.querySelector('[data-dettaglio="breve"]');
  function terminaArrivo() {
    delete pagina.dataset.arrivo;
    $("citta-azioni").inert = breve.inert = fondo.inert = false;
    motoRidotto.removeEventListener("change", verificaMovimento);
    ZoomCitta.scopriMappa(true);
    rimuoviArrivo();
  }
  function verificaMovimento() {
    if (motoRidotto.matches) terminaArrivo();
  }
  function mostraDettagli() {
    if (motoRidotto.matches || !pagina.dataset.arrivo) { terminaArrivo(); return; }
    pagina.dataset.arrivo = "dettagli";
  }
  mappa = CittaComune.mappa(tela, { citta, destinazioni, contesto, regione, prova, demo });
  if (mappa) {
    const avvicina = arrivo && !motoRidotto.matches;
    if (avvicina) {
      const cornice = tela.parentElement;
      const mappaInPagina = cornice.getBoundingClientRect();
      const spostamento = (innerHeight - mappaInPagina.height) / 2 - mappaInPagina.top;
      cornice.style.setProperty("--mappa-spostamento", spostamento + "px");
      cornice.style.setProperty("--mappa-durata", ZoomCitta.durataArrivo + "ms");
      pagina.dataset.arrivo = "mappa";
      $("citta-azioni").inert = breve.inert = fondo.inert = true;
      breve.addEventListener("animationend", terminaArrivo, { once: true });
      motoRidotto.addEventListener("change", verificaMovimento);
    } else rimuoviArrivo();
    mostraMappa(contesto.citta === id, avvicina);
    requestAnimationFrame(() => ZoomCitta.scopriMappa(!avvicina));
  } else {
    tela.parentElement.hidden = true;
    ZoomCitta.scopriMappa(true);
    rimuoviArrivo();
  }

  let racconti;
  try {
    racconti = await Racconti.disegna($("racconti-citta"), id, {
      max: 3, compatti: true, classeElenco: "mondo-racconti", citazione, ordinaCitazioni, vetrina: prova?.racconti,
    });
    $("racconti-nota").hidden = !$("racconti-citta").querySelector("[data-racconto]:not([data-personale])");
  } catch (_) {
    $("racconti-citta").innerHTML = '<p class="mondo-nota">I racconti non sono disponibili.</p>';
  }
  if (vivere) VivereCitta.monta(breve, citta, vivere);
  if (["#racconti", "#gruppo", "#soldi", "#clima", "#titolo-breve", "#come-un-local", "#da-assaggiare", "#nel-weekend"].includes(location.hash)) {
    $(location.hash.slice(1))?.scrollIntoView();
  }
  if (parametri.has("racconto")) racconti?.apri(parametri.get("racconto"));
  if (parametri.has("fonte-erasmo")) {
    const catalogo = await Contesto.catalogoErasmo().catch(() => null);
    const risposta = catalogo?.risposte.find(voce => voce.id === parametri.get("fonte-erasmo"));
    const racconto = risposta?.fonti[Number(parametri.get("numero")) - 1]?.racconto;
    if (racconto?.citta === id) Racconti.mostra(racconto);
  }
})();
