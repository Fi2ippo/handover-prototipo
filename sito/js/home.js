/* Home: bando e destinazione, con ricerca per città o sul globo. */
(async function () {
  const $ = id => document.getElementById(id);
  if (new URLSearchParams(location.search).get("demo") === "aula") {
    try { if (await Contesto.avviaAula()) return; }
    catch (_) {
      $("home-errore").textContent = "Non riesco a caricare lo scenario della demo.";
      $("home-errore").hidden = false;
    }
  }
  const parametri = new URLSearchParams(location.search);
  disponiTitolo();
  const { esc } = Dati;
  const pannelli = ["bando", "fase", "quando", "meta", "paese", "preparativi"];
  let aperto, bando, globo, ricerca, destinazioni = [];
  let cittaInAttesa, inPartenza = false, perId = new Map(), revisioneFase = 0;
  const universita = Universita.pannello({
    onScelta: salvaBando,
    onTogli: togliBando,
    onAnnulla: () => mostraPannello(null, "apri-bando"),
  });
  const faseErasmus = FaseErasmus.crea($("pannello-quando"), $("scelte-fase"), {
    onFase: apriQuando, onAggiorna: sincronizzaBando, onCambia: apriFase, onInvio: confermaFase,
  });

  const oraRichiesta = parametri.get("ora");
  const oraSimulata = /^(?:[01]?\d|2[0-3])$/.test(oraRichiesta) ? Number(oraRichiesta) : null;
  const zonaMalaga = { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
  const formatoOra = new Intl.DateTimeFormat("it-IT", zonaMalaga);
  const formatoData = oraSimulata === null ? null : new Intl.DateTimeFormat("it-IT",
    { ...zonaMalaga, year: "numeric", month: "numeric", day: "numeric" });

  function oraSole() {
    const adesso = new Date();
    if (oraSimulata === null) return adesso;
    const parti = data => Object.fromEntries(formatoData.formatToParts(data).map(({ type, value }) => [type, Number(value)]));
    const oggi = parti(adesso);
    const desiderata = Date.UTC(oggi.year, oggi.month - 1, oggi.day, oraSimulata);
    const fuso = istante => {
      const locale = parti(new Date(istante));
      return Date.UTC(locale.year, locale.month - 1, locale.day, locale.hour, locale.minute) - istante;
    };
    // Ricontrolla il fuso all'ora simulata, anche nei giorni del cambio d'ora.
    return new Date(desiderata - fuso(desiderata - fuso(desiderata)));
  }

  async function disponiTitolo() {
    const svg = $("titolo-arco");
    const arco = $("arco-globo");
    const tela = $("globo");
    const riserva = $("globo-riserva");
    const testo = svg.querySelector("textPath");
    const parti = [...testo.children];
    const titolo = parti.map(parte => parte.textContent);
    try { await document.fonts.load("900 96px Archivo", titolo.join("")); } catch (_) {}

    function disponi() {
      const area = svg.getBoundingClientRect();
      const globo = (tela.hidden ? riserva : tela).getBoundingClientRect();
      const diametro = Math.min(globo.width, globo.height);
      if (!diametro) return;

      const x = globo.left - area.left + globo.width / 2;
      const y = globo.top - area.top + globo.height / 2;
      const raggio = diametro / 2 + Math.min(30, diametro * 30 / 980);
      const font = parseFloat(getComputedStyle(svg).fontSize);
      const spazio = Math.min(x, area.width - x) - 10;
      if (spazio <= 0) return;
      // L'arco resta entro 120°, con spazio ai lati anche sopra la linea di base.
      const semiarco = Math.min(Math.PI / 3, Math.asin(Math.min(1, spazio / (raggio + font))));
      const dx = raggio * Math.sin(semiarco);
      const alto = y - raggio * Math.cos(semiarco);
      arco.setAttribute("d", `M ${x - dx} ${alto} A ${raggio} ${raggio} 0 0 1 ${x + dx} ${alto}`);

      // Con il carattere da 96 px, la scritta occupa circa 500 px lungo l'arco.
      testo.setAttribute("textLength", Math.min(font * 5.25, 2 * semiarco * raggio));

      // Alcuni motori centrano il testo prima di applicare textLength.
      parti[0].removeAttribute("dx");
      const inizio = testo.getStartPositionOfChar(0);
      const fine = testo.getEndPositionOfChar(testo.getNumberOfChars() - 1);
      const angolo = punto => Math.atan2(punto.x - x, y - punto.y);
      const correzione = -(angolo(inizio) + angolo(fine)) * raggio / 2;
      if (Math.abs(correzione) > 1) parti[0].setAttribute("dx", correzione);
    }

    function preparaEntrata() {
      const entra = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      const passi = titolo.join("").replaceAll(" ", "").length - 1;
      let indice = 0, ultima;
      parti.forEach((parte, i) => {
        parte.replaceChildren(...[...titolo[i]].map(carattere => {
          if (carattere === " ") return document.createTextNode(carattere);
          const lettera = document.createElementNS(svg.namespaceURI, "tspan");
          lettera.textContent = carattere;
          if (entra) lettera.style.setProperty("--ritardo", `${380 * indice++ / passi}ms`);
          ultima = lettera;
          return lettera;
        }));
      });
      if (entra) {
        svg.setAttribute("data-entrata", "");
        ultima.addEventListener("animationend", () => svg.removeAttribute("data-entrata"), { once: true });
      }
    }
    preparaEntrata();
    const osservatore = new ResizeObserver(disponi);
    for (const elemento of [svg, tela, riserva]) osservatore.observe(elemento);
    window.addEventListener("resize", disponi);
    disponi();
  }

  function mostraPannello(quale, focus) {
    if (inPartenza) return;
    if (aperto === "bando" && quale !== "bando") {
      universita.chiudi();
      cittaInAttesa = null;
    }
    if (aperto === "meta" && quale !== "meta") ricerca?.chiudi();
    if (aperto === "quando" && quale !== "quando") {
      revisioneFase++;
      faseErasmus.chiudi();
    }
    aperto = quale;
    pannelli.forEach(nome => { $("pannello-" + nome).hidden = nome !== quale; });
    for (const nome of ["bando", "fase", "meta"]) $("apri-" + nome).setAttribute("aria-expanded",
      String(nome === quale || (quale === "quando" &&
        (nome === "fase" || (nome === "meta" && faseErasmus.bozza().fase !== "scegli")))));
    globo?.pausa(Boolean(quale));
    if (quale !== "paese") globo?.selezionaPaese(null);
    if (focus) $(focus).focus();
    if (quale && focus && matchMedia("(max-width: 700px)").matches) {
      $("pannello-" + quale).scrollIntoView({ block: "nearest" });
    }
    sincronizzaBando();
  }

  function sincronizzaBando() {
    const stato = Contesto.leggi();
    bando = stato.bando;
    const riepilogo = $("riepilogo-bando");
    riepilogo.textContent = bando ? Contesto.testoBando(bando) + " ✓" : "Scegli università e facoltà ▾";
    if (bando) riepilogo.title = [bando.universita, bando.corso].join(" · ");
    else riepilogo.removeAttribute("title");
    $("bando-stato").textContent = bando?.esempio ? " · esempio" : "";
    const bozza = aperto === "quando" ? faseErasmus.bozza() : null;
    const fase = bozza?.fase || stato.fase;
    const meta = bozza ? bozza.citta : perId.get(stato.meta);
    const semestre = bozza && fase !== "vivi" ? bozza.semestre : stato.semestre;
    const arrivo = bozza?.arrivo || stato.arrivo;
    const faseCompilata = bozza ? fase === "vivi" || Boolean(bozza.semestre) : Boolean(fase);
    const nomeSemestre = Contesto.nomiSemestre[semestre] || (semestre === "?" ? "Non lo so ancora" : "");
    $("riepilogo-fase").textContent = aperto === "fase" ? "Scegli qui sopra" : fase && faseCompilata
      ? Contesto.fasi[fase] + (nomeSemestre && fase === "scegli" ? " · " + nomeSemestre : "") + " ✓"
      : bando ? "Scegli qui sopra" : "Prima scegli la tua università";
    $("etichetta-meta").textContent = fase === "vivi" ? "Dove sei?" : fase === "torna" ? "Dove sei stato?" : "Dove vuoi andare?";
    const data = fase === "vivi" && arrivo ? " · dal " + Contesto.dataLunga(arrivo) : "";
    $("riepilogo-meta").textContent = meta ? meta.nome + data + " ✓" : !faseCompilata ? "Prima dicci a che punto sei"
      : fase === "scegli" ? "Una meta, o più mete da confrontare" : "Scegli la città";
    $("apri-fase").disabled = !bando && !stato.fase && aperto !== "fase" && aperto !== "quando";
    $("apri-meta").disabled = !fase || (!stato.fase && !bozza?.pronta);
    $("cerca").disabled = bozza ? (!bozza.pronta || fase === "scegli") : !fase || !ricerca;
    const attivo = aperto === "bando" || (!bando && !aperto && !fase) ? "bando"
      : aperto === "fase" || !faseCompilata ? "fase" : meta && fase !== "scegli" && (!bozza || bozza.pronta) ? "" : "meta";
    for (const campo of ["bando", "fase", "meta"]) $("apri-" + campo).toggleAttribute("data-attivo", campo === attivo);
  }

  function apriFase() { mostraPannello("fase", "titolo-fase"); }

  function apriQuando(fase) {
    revisioneFase++;
    faseErasmus.apri(fase, perId.get(Contesto.leggi().meta));
    mostraPannello("quando", "titolo-quando");
  }

  function apriMeta(focus = "titolo-meta") {
    const fase = Contesto.leggi().fase;
    if (!fase) { apriFase(); return; }
    if (fase !== "scegli") {
      if (aperto === "quando") $("fase-campo")?.focus();
      else apriQuando(fase);
      return;
    }
    const passo = $("fase-nella-meta");
    passo.hidden = false;
    passo.innerHTML = FaseErasmus.passo(fase);
    mostraPannello("meta", focus);
  }

  async function confermaFase(profilo, citta, destinazione) {
    const revisione = revisioneFase;
    const meta = citta || perId.get(Contesto.leggi().meta);
    const calendario = await Contesto.calendarioCitta(meta);
    if (revisione !== revisioneFase) return;
    if (profilo.fase === "scegli") {
      Contesto.aggiorna({ ...profilo, ...Contesto.dateSoggiorno(profilo, calendario) });
      apriMeta();
      return;
    }
    Contesto.scegliCitta(citta.id, profilo, calendario);
    if (destinazione === "gruppo") Passaggio.vai(urlCitta(citta.id) + "#gruppo");
    else if (profilo.fase === "torna") Passaggio.vai("torna.html#racconto-testo");
    else Passaggio.vai(Contesto.urlTappa(Contesto.tappa()));
  }

  function apriBandi() {
    mostraPannello("bando", universita.apri(Contesto.leggi().bando));
  }

  function salvaBando(scelta) {
    Contesto.aggiorna({ bando: scelta, origine: scelta.universita + " — " + scelta.corso });
    sincronizzaBando();
    if (cittaInAttesa) {
      ricerca?.imposta(cittaInAttesa.nome, cittaInAttesa.id);
      $("vai-meta").disabled = false;
      cittaInAttesa = null;
    }
    apriFase();
  }

  function togliBando() {
    const { bando, origine } = Contesto.leggi();
    if (!bando) return;
    const derivata = bando.universita + " — " + bando.corso;
    Contesto.aggiorna({ bando: null, origine: origine === derivata ? "" : origine });
    sincronizzaBando();
  }

  $("apri-bando").addEventListener("click", () => {
    if (aperto === "bando") mostraPannello(null);
    else apriBandi();
  });
  $("apri-fase").addEventListener("click", apriFase);
  $("fase-nella-meta").addEventListener("click", e => { if (e.target.closest("[data-cambia-fase]")) apriFase(); });
  document.addEventListener("click", e => {
    const percorso = e.composedPath();
    if (aperto === "bando" && !percorso.includes($("pannello-paese")) &&
      !percorso.includes($("pannello-bando")) && !percorso.includes($("apri-bando"))) mostraPannello(null);
  });
  $("apri-meta").addEventListener("click", () => {
    if (aperto === "quando") {
      const bozza = faseErasmus.bozza();
      if (bozza.fase === "scegli") faseErasmus.invia();
      else ($("fase-campo")?.closest("form").hidden
        ? $("pannello-quando").querySelector("[data-modifica-citta]") : $("fase-campo"))?.focus();
    } else if (aperto === "meta") mostraPannello(null);
    else apriMeta("campo");
  });
  $("cerca").addEventListener("click", () => {
    if (aperto === "quando") faseErasmus.invia();
    else if (aperto === "meta" && $("campo").value.trim()) $("ricerca").requestSubmit();
    else apriMeta("campo");
  });
  $("campo").addEventListener("input", () => { $("vai-meta").disabled = !$("campo").value.trim(); });
  $("paese-chiudi").addEventListener("click", () => mostraPannello(null, "globo"));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.defaultPrevented || !aperto) return;
    if (aperto === "quando") { apriFase(); return; }
    if (aperto === "meta") { apriQuando("scegli"); return; }
    if (aperto === "fase" && bando) { apriBandi(); return; }
    const focus = { bando: "apri-bando", fase: "apri-bando", paese: "globo", preparativi: "apri-bando" };
    mostraPannello(null, focus[aperto]);
  });

  sincronizzaBando();
  try { destinazioni = await Contesto.destinazioni(); }
  catch (_) {
    $("home-errore").textContent = "Non riesco a leggere le destinazioni. Apri il sito con Live Server.";
    $("home-errore").hidden = false;
    $("globo-nota").hidden = false;
    return;
  }

  perId = new Map(destinazioni.map(d => [d.id, d]));
  faseErasmus.destinazioni(destinazioni);
  const urlCitta = id => "destinazione.html?id=" + encodeURIComponent(id);

  async function visita(id, origine) {
    if (inPartenza || aperto === "bando" || !perId.has(id)) return;
    if (!bando && origine !== "globo") {
      cittaInAttesa = perId.get(id);
      apriBandi();
      return;
    }
    inPartenza = true;
    ricerca.chiudi();
    await ZoomCitta.parti(perId.get(id), urlCitta(id), globo, $("globo"), "mondo-partenza-globo");
  }

  function scegliPaese(codice) {
    if (aperto === "bando") return;
    const lista = destinazioni.filter(d => d.codicePaese === codice).sort((a, b) => a.nome.localeCompare(b.nome, "it"));
    if (!lista.length) return;
    $("paese-nome").textContent = lista[0].paese;
    $("paese-citta").innerHTML = lista.map(d => `<li><button type="button" data-id="${esc(d.id)}">${esc(d.nome)}</button></li>`).join("");
    mostraPannello("paese", "paese-nome");
    globo?.selezionaPaese(codice);
  }

  const formRicerca = $("ricerca");
  const pannelloMeta = $("pannello-meta");
  const lista = $("suggerimenti");
  function orientaSuggerimenti() {
    if (lista.hidden || pannelloMeta.hidden) return;
    const corpo = pannelloMeta.querySelector(".mondo-meta-corpo");
    delete pannelloMeta.dataset.suggerimenti;
    const viewport = window.visualViewport;
    const fondo = viewport ? viewport.offsetTop + viewport.height : innerHeight;
    if (lista.getBoundingClientRect().bottom <= fondo) return;
    pannelloMeta.dataset.suggerimenti = "sopra";
    corpo.scrollTop += formRicerca.getBoundingClientRect().bottom - corpo.getBoundingClientRect().bottom;
    if (formRicerca.getBoundingClientRect().bottom > fondo) formRicerca.scrollIntoView({ block: "nearest" });
  }
  ricerca = Ricerca(formRicerca, destinazioni, {
    onScelta: visita, conferma: true, onMostra: orientaSuggerimenti,
    onChiudi: () => { delete pannelloMeta.dataset.suggerimenti; },
  });
  window.addEventListener("resize", orientaSuggerimenti);
  window.visualViewport?.addEventListener("resize", orientaSuggerimenti);
  $("campo").disabled = false;
  sincronizzaBando();
  $("paese-citta").addEventListener("click", e => {
    const bottone = e.target.closest("[data-id]");
    if (bottone) visita(bottone.dataset.id);
  });
  const principali = ["es-malaga", "pt-lisbon", "es-barcelona", "gr-athens", "cz-prague", "de-berlin", "dk-copenhagen"]
    .map(id => perId.get(id)).filter(Boolean);
  const tela = $("globo");
  if (tela.getContext("2d")) {
    globo = Globo(tela, {
      destinazioni, principali, giorno: true, centro: { lon: -4, lat: 29 }, intero: true,
      luciNotturne: true, oraSole,
      onScelta: visita, onPaese: ({ codice }) => scegliPaese(codice),
    });
  } else {
    tela.hidden = true;
    $("globo-riserva").hidden = false;
    $("globo-nota").hidden = false;
  }
  const malaga = perId.get("es-malaga");
  if (malaga) {
    const aggiornaLuce = () => {
      const ora = oraSole();
      const s = Globo.altezzaSole(malaga, ora);
      const opacita = sfumaLuce(.05, -.10, s);
      document.body.style.setProperty("--opacita-cielo-notte", opacita);
      document.body.toggleAttribute("data-cielo-notte", opacita >= .5);
      $("luce-globo").textContent = `${s < 0 ? "☾" : "☀"} Sono le ${formatoOra.format(ora)} a Málaga.`;
      $("luce-notte").hidden = s >= 0;
    };
    aggiornaLuce();
    setTimeout(() => {
      aggiornaLuce();
      setInterval(aggiornaLuce, 60000);
    }, 60000 - Date.now() % 60000);
    window.addEventListener("pageshow", aggiornaLuce);
  }

  async function modificaPreparativi(citta) {
    const calendario = await Contesto.calendarioCitta(citta);
    const contesto = Contesto.scegliCitta(citta.id, {}, calendario);
    const annoEsempio = Number(Contesto.partenzaEsempio.slice(0, 4));
    const anni = new Set([annoEsempio, ...[...String(contesto.periodo).matchAll(/\b20\d{2}\b/g)].map(v => Number(v[0]))]);
    const periodi = [...anni].flatMap(anno => [`Autunno ${anno}`, `Primavera ${anno + 1}`,
      `Anno intero ${anno}/${(anno + 1) % 100}`]);
    const form = $("modifica-preparativi");
    function opzioni(nome, valori) {
      const campo = form.elements[nome];
      campo.replaceChildren(...["", ...valori].map(valore => new Option(valore || "Scegli…", valore)));
      campo.value = contesto[nome];
    }
    opzioni("periodo", [...new Set([...periodi, contesto.periodo || `Autunno ${annoEsempio}`, "Non lo so ancora"])]);
    if (!contesto.periodo) form.elements.periodo.value = `Autunno ${annoEsempio}`;
    opzioni("casa", ["No, devo trovarla", "Sì, ho già una sistemazione", "Non lo so ancora"]);
    form.elements.origine.value = contesto.origine;
    $("titolo-preparativi").textContent = "Il tuo Erasmus a " + citta.nome;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const dati = Object.fromEntries(new FormData(form));
      const anno = Number(dati.periodo.match(/\b\d{4}\b/)?.[0]);
      if (anno) {
        const primavera = dati.periodo.startsWith("Primavera");
        const annoInizio = primavera ? anno - 1 : anno;
        const semestre = primavera ? "2" : dati.periodo.startsWith("Autunno") ? "1" : "anno";
        Contesto.scegliCitta(citta.id, { ...dati, semestre, annoAccademico: annoInizio + "/" + String(annoInizio + 1).slice(-2),
          ...(contesto.fase ? { fase: "prepara", arrivo: "" } : {}) }, calendario);
      } else Contesto.aggiorna(dati);
      Passaggio.vai("mio-erasmus.html");
    });
    mostraPannello("preparativi", "modifica-preparativi");
  }

  const iniziale = perId.get(Contesto.idCitta(parametri.get("citta")));
  if (iniziale && parametri.get("percorso") === "1") modificaPreparativi(iniziale);
  else if (iniziale) location.replace(urlCitta(iniziale.id));
  else if (parametri.get("bando") === "1") apriBandi();
  else if (parametri.get("fase") === "1") apriFase();
  else if (parametri.has("paese")) scegliPaese(parametri.get("paese"));
  else if (bando || Contesto.leggi().fase) apriMeta();

  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    inPartenza = false;
    ZoomCitta.ripristina();
    sincronizzaBando();
    if (aperto !== "preparativi") {
      if (bando || Contesto.leggi().fase) apriMeta();
      else mostraPannello(null);
    }
  });
})();
