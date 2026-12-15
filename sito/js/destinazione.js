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
    pagina.innerHTML = '<p class="mondo-contenitore mondo-errore">No puedo leer los datos, abre el sitio con Live Server.</p>';
    return;
  }

  const id = Contesto.idCitta(parametri.get("id")) || Contesto.leggi().citta;
  const citta = destinazioni.find(d => d.id === id);
  if (!citta) {
    ZoomCitta.scopriMappa(true);
    rimuoviArrivo();
    pagina.innerHTML = '<p class="mondo-contenitore mondo-errore">No encuentro este destino. <a href="index.html">Volver a la búsqueda de ciudades</a>.</p>';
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
  const lingua = (scheda?.lingue?.etichetta || citta.lingue || datoInArrivo).toLocaleLowerCase("es-ES");
  const moneta = citta.valuta ? new Intl.DisplayNames("es-ES", { type: "currency" }).of(citta.valuta).toLocaleLowerCase("es-ES") : datoInArrivo;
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
    const testo = giorni < 0 ? "La fecha de salida ya ha pasado" : giorni === 0 ? "Te vas hoy" :
      "Te vas en " + formatoNumero.format(giorni) + (giorni === 1 ? " día" : " días");
    return `<span class="mondo-btn mondo-vetro-leggero mondo-conto">${testo}${stato.dateEsempio ? " · <small>Fecha de ejemplo</small>" : ""}</span>`;
  }

  function preparativi(stato) {
    const tappa = stato.fase && Contesto.tappa(stato);
    return stato.citta === id
      ? `<span class="mondo-btn mondo-vetro-leggero" id="meta-scelta" tabindex="-1">Destino elegido ✓</span>
        ${tappa === "vivi" || tappa === "torna" ? "" : countdown(stato)}`
      : `<button class="mondo-btn mondo-primario" id="scegli-meta" type="button">Elige ${nome}</button>
        <a class="mondo-btn mondo-vetro-leggero" href="shaker.html?confronto=1">Compara con otro destino</a>`;
  }

  function consiglioMeteo(massima, pioggia) {
    const consiglio = massima < 10 ? "Necesitamos un abrigo pesado, especialmente por la noche." :
      massima < 17 ? "Una chaqueta es suficiente para salir de día." :
      massima < 23 ? "Se está bien al aire libre: trae algo ligero para la noche." :
      "Ya es verano: mantén la ropa ligera a tu alcance.";
    return pioggia > 70 ? consiglio + " Trae un paraguas." : consiglio;
  }

  let filtroMeteo = "Aún no lo sé";
  function meteo(periodo) {
    const incerto = periodo === "Aún no lo sé";
    const filtri = incerto ? `<div class="mondo-meteo-filtri" role="group" aria-label="Meses del tiempo">
      ${[["Aún no lo sé", "Todo el año"], ["Otoño", "1.er semestre"], ["Primavera", "2.º semestre"]]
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
        <p class="mondo-nota">de día, ${Dati.meseCorto(tempo[0].mese)} → ${Dati.meseCorto(tempo.at(-1).mese)}</p></div>
      ${graficoTemperature(tempo, true)}
      </div>
      <p class="mondo-nota mondo-valigia"><b>En la maleta:</b> ${esc(consiglioMeteo(min, Math.max(...disponibili.map(t => t.pioggia ?? 0))))}</p>`;
  }

  function soldi() {
    const { affitto, spese, totale } = costi;
    const dettaglio = ripartizione ?? prova?.spese;
    const voci = Array.isArray(dettaglio) && dettaglio.length && spese &&
      dettaglio.every(voce => voce.nome && Number.isFinite(voce.valore)) &&
      dettaglio.reduce((somma, voce) => somma + voce.valore, 0) === spese.valore
      ? dettaglio.map(voce => [voce.nome, { valore: voce.valore, valuta: spese.valuta }]) : [["El resto", spese]];
    voci.unshift(["Alquiler", affitto]);
    return `<div class="mondo-breve-soldi">
      <strong class="mondo-cifra${totale ? "" : " mondo-cifra-assente"}">${esc(importo(totale))}</strong>
      ${totale ? '<span class="mondo-nota">al mes, todo incluido</span>' : ""}
      </div>
      ${barraCosti(voci.map(([, dato]) => dato), totale)}
      <ul class="mondo-breve-voci">${voci.map(([titolo, dato], i) =>
        `<li class="mondo-voce-${i % 5}">${esc(titolo)} <b>${esc(dato?.valuta === "EUR" ? importo(dato).replace(" €", "€") : importo(dato))}</b></li>`).join("")}</ul>`;
  }

  function casa() {
    const prezzati = zoneDiProva ? prova.zone : zoneConPrezzi;
    if (!prezzati.length) return `<strong class="mondo-cifra${costi.affitto ? "" : " mondo-cifra-assente"}">${esc(importo(costi.affitto))}</strong>
      <p class="mondo-nota">alquiler medio de una habitación por mes · pronto verás los barrios</p>`;
    return `<ul class="mondo-zone">${prezzati.map(zona => `<li>
      <b>${esc(zona.nome)}</b>${zona.nota ? `<span>${esc(zona.nota)}</span>` : ""}
      <strong>${esc(zona.prezzo)}</strong></li>`).join("")}</ul>
      <p class="mondo-nota">precio de una habitación por mes</p>`;
  }

  function temaRacconto({ tema, frase }) {
    if (tema) return tema;
    if (/learning agreement|convalidaci|horario/i.test(frase)) return "Trámites";
    if (/primera semana|whatsapp/i.test(frase)) return "Primeros días";
    return /alojamiento|alquiler|fianza/i.test(frase) ? "Alojamiento" : "Estudios";
  }

  function ordinaCitazioni(lista) {
    const temi = ["Alojamiento", "Primeros días", "Consejo", "Trámites"];
    const prime = temi.map(tema => lista.find(racconto => temaRacconto(racconto) === tema)).filter(Boolean);
    return [...new Set([...prime, ...lista])];
  }

  function citazione(racconto) {
    return `<button class="mondo-vetro mondo-citazione" type="button" data-racconto="${esc(racconto.id)}"${racconto.personale ? " data-personale" : ""}>
      <span class="mondo-etichetta">${racconto.personale ? "Tu experiencia · " : ""}${esc(temaRacconto(racconto))}</span>
      <strong>«${esc(racconto.frase)}»</strong><span class="mondo-nota"><b>${esc(racconto.nome)}</b> · ${esc(racconto.uniPartenzaBreve || racconto.uniPartenza)} · ${esc(racconto.periodo)}</span>
    </button>`;
  }

  const contesto = Contesto.leggi();
  const fatti = [["Idioma", lingua], ["Moneda", moneta], ["Zona horaria", fuso === "misma hora" ? "como en Italia" : fuso]];
  if (aeroporto) fatti.push(["Desde el aeropuerto", aeroporto, !aeroportoDocumentato]);
  const notaCosti = speseDiProva || zoneDiProva ? "Costes y alojamiento: cifras de prueba" :
    costi.affitto || costi.spese ? "Costes y alojamiento: estimaciones y datos disponibles" : "Costes y alojamiento: datos pendientes";
  const notaMeteo = meteoSemestre(scheda, pilota, contesto.periodo).some(t => Number.isFinite(t.massima))
    ? "Temperatura: medias indicativas" : "Temperaturas: datos entrantes";
  const haMeteo = meteoSemestre(scheda, pilota, contesto.periodo).some(t => Number.isFinite(t.massima));
  const haSoldi = Boolean(costi.affitto || costi.spese);
  pagina.innerHTML = `
    <section class="mondo-eroe" aria-labelledby="nome-citta">
      <div class="mondo-contenitore mondo-eroe-testo">
        <p class="mondo-etichetta" data-dettaglio="paese">${esc(riga)}</p>
        <h1 class="mondo-grande" id="nome-citta" data-dettaglio="nome">${nome}</h1>
        ${descrizione ? `<p class="mondo-intro" data-dettaglio="nome">${esc(descrizione)}${pilota?.frase ? "" : ' <small class="mondo-esempio">· ejemplo</small>'}</p>` : ""}
        <dl class="mondo-fatti" data-dettaglio="fatti">${fatti.map(([chiave, dato, esempio]) =>
          `<div><dt>${esc(chiave)}${esempio ? ' · ejemplo' : ""}</dt><dd>${esc(dato)}</dd></div>`).join("")}</dl>
        <div class="mondo-azioni" id="citta-azioni" data-dettaglio="azioni"></div>
      </div>
      <div class="mondo-mappa"><canvas id="citta-mappa" role="img"></canvas></div>
    </section>
    <div class="mondo-contenitore" data-dettaglio="breve">
      <section aria-labelledby="titolo-breve">
        <div class="mondo-sezione-testa">
          <h2 class="mondo-h2" id="titolo-breve">${nome} en breve</h2>
          <p class="mondo-nota">Lo que te preguntas antes de irte</p>
        </div>
        <div class="mondo-vetro mondo-breve">
          ${haMeteo ? '<section id="clima"><h3 class="mondo-etichetta">1 · El tiempo</h3><div id="meteo-citta"></div></section>' : ""}
          ${haSoldi ? `<section id="soldi"><h3 class="mondo-etichetta">2 · El dinero</h3>${soldi()}</section>` : ""}
          ${haSoldi ? `<section><h3 class="mondo-etichetta">3 · La casa</h3>${casa()}</section>` : ""}
          ${!haMeteo && !haSoldi ? `<p class="mondo-breve-vuoto"><strong>Estamos recogiendo los datos de ${nome}.</strong></p>` : ""}
        </div>
        ${haMeteo || haSoldi ? `<p class="mondo-nota mondo-fonti">${notaCosti} · ${notaMeteo}</p>` : ""}
      </section>
      <div class="mondo-studenti">
        ${CittaComune.gruppo({ citta, prova: VivereCitta.aggiornaGruppo(prova, vivere?.agenda), periodo: contesto.periodo })}
        <section id="racconti" aria-labelledby="titolo-racconti">
          <div class="mondo-sezione-testa"><h2 class="mondo-h2" id="titolo-racconti">Dicen los estudiantes</h2></div>
          <div id="racconti-citta"></div>
          <p class="mondo-nota mondo-fonti" id="racconti-nota" hidden>Experiencias de prueba</p>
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
        ? `<small class="mondo-nota">Convenio IULM–UMA · ${esc(accordo.stato)}. ${esc(accordo.testo)}</small>` : "");
    if ($("meteo-citta")) $("meteo-citta").innerHTML = meteo(c.periodo);
    const scelta = c.meta === id;
    if (scelta !== metaScelta) {
      metaScelta = scelta;
      fondo.innerHTML = scelta
        ? Testata.fondo(`Has elegido ${citta.nome}.`, "El siguiente paso es prepararte: te decimos qué hacer y cuándo.",
          { etichetta: "Siguiente: Prepárate →", href: "preparati.html", tappa: "preparati" })
        : Testata.fondo(`¿Te gusta ${citta.nome}?`, "Elige la meta para continuar.",
          { etichetta: "Elige tu meta para continuar", disabilitato: true });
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
    $("stato-invito").textContent = "Grupo de prueba · invitación no disponible.";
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
    $("racconti-citta").innerHTML = '<p class="mondo-nota">Las experiencias no están disponibles.</p>';
  }
  if (vivere) VivereCitta.monta(breve, citta, vivere);
  if (["#racconti", "#gruppo", "#soldi", "#clima", "#titolo-breve", "#come-un-local", "#da-assaggiare", "#nel-weekend"].includes(location.hash)) {
    $(location.hash.slice(1))?.scrollIntoView();
  }
  if (parametri.has("experiencia")) racconti?.apri(parametri.get("experiencia"));
  if (parametri.has("fonte-erasmo")) {
    const catalogo = await Contesto.catalogoErasmo().catch(() => null);
    const risposta = catalogo?.risposte.find(voce => voce.id === parametri.get("fonte-erasmo"));
    const racconto = risposta?.fonti[Number(parametri.get("numero")) - 1]?.racconto;
    if (racconto?.citta === id) Racconti.mostra(racconto);
  }
})();
