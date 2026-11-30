/* Home: bando e destinazione, con ricerca per città o sul globo. */
(async function () {
  const $ = id => document.getElementById(id);
  const { esc } = Dati;
  const normalizza = testo => testo.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
  const bandi = ["Ingegneria", "Economia", "Lettere"].map(corso => ({
    universita: "Università di Padova", nomeBreve: "Padova", corso, anno: "2027/28",
    partenza: "it-padova", esempio: true,
  }));
  const pannelli = ["bando", "meta", "paese", "preparativi"];
  let aperto, bando, globo, ricerca, destinazioni = [];
  let cittaDaGlobo;

  function mostraPannello(quale, focus) {
    aperto = quale;
    pannelli.forEach(nome => { $("pannello-" + nome).hidden = nome !== quale; });
    for (const nome of ["bando", "meta"]) $("apri-" + nome).setAttribute("aria-expanded", String(nome === quale));
    globo?.pausa(Boolean(quale));
    if (quale !== "paese") globo?.selezionaPaese(null);
    if (focus) $(focus).focus();
    if (quale && focus && matchMedia("(max-width: 700px)").matches) {
      $("pannello-" + quale).scrollIntoView({ block: "nearest" });
    }
  }

  function sincronizzaBando() {
    bando = Contesto.leggi().bando;
    $("riepilogo-bando").textContent = bando ? Contesto.testoBando(bando) + " ✓" : "Scegli università e corso ▾";
    $("bando-stato").textContent = bando?.esempio ? " · esempio" : "";
    $("riepilogo-meta").textContent = bando ? "Una meta, o le mete del bando" : "Prima scegli il tuo bando";
    $("apri-meta").disabled = !bando;
    $("cerca").disabled = !bando || !ricerca;
  }

  function mostraBandi() {
    const q = normalizza($("cerca-bando").value);
    const visibili = bandi.filter(b => q.split(/\s+/).every(parola => normalizza(b.universita + " " + b.corso).includes(parola)));
    $("elenco-bandi").innerHTML = visibili.map(b => `
      <li><button type="button" data-bando="${bandi.indexOf(b)}"><strong>${esc(b.universita)}</strong> · ${esc(b.corso)}</button></li>
    `).join("");
    $("bando-esempio").hidden = !visibili.length;
    $("bando-vuoto").hidden = Boolean(visibili.length);
  }

  function apriBandi() {
    mostraBandi();
    mostraPannello("bando", "cerca-bando");
  }

  function salvaBando(scelta) {
    Contesto.aggiorna({ bando: scelta, origine: scelta.universita + " — " + scelta.corso });
    sincronizzaBando();
    if (cittaDaGlobo) {
      ricerca?.imposta(cittaDaGlobo.nome);
      $("vai-meta").disabled = false;
      cittaDaGlobo = null;
    }
    mostraPannello("meta", "titolo-meta");
  }

  $("cerca-bando").addEventListener("input", mostraBandi);
  $("cerca-bando").addEventListener("keydown", e => {
    const primo = $("elenco-bandi").querySelector("button");
    if (e.key === "ArrowDown" && primo) { e.preventDefault(); primo.focus(); }
    if (e.key === "Enter" && $("elenco-bandi").children.length === 1) primo.click();
  });
  $("elenco-bandi").addEventListener("click", e => {
    const scelta = e.target.closest("[data-bando]");
    if (scelta) salvaBando(bandi[scelta.dataset.bando]);
  });
  $("scrivi-bando").addEventListener("click", () => {
    const modulo = $("bando-personale");
    modulo.hidden = !modulo.hidden;
    $("scrivi-bando").setAttribute("aria-expanded", String(!modulo.hidden));
    if (!modulo.hidden) modulo.elements.universita.focus();
  });
  $("bando-personale").addEventListener("submit", e => {
    e.preventDefault();
    const campi = e.currentTarget.elements;
    const universita = campi.universita.value.trim(), corso = campi.corso.value.trim();
    const nome = normalizza(campi.partenza.value);
    if (!universita || !corso) {
      (universita ? campi.corso : campi.universita).focus();
      return;
    }
    const partenza = destinazioni.find(d => d.codicePaese === "IT" && normalizza(d.nome) === nome);
    salvaBando({ universita, corso, anno: campi.anno.value, partenza: partenza?.id });
  });
  $("apri-bando").addEventListener("click", () => {
    if (aperto === "bando") mostraPannello(null);
    else apriBandi();
  });
  $("apri-meta").addEventListener("click", () => {
    if (aperto === "meta") mostraPannello(null);
    else mostraPannello("meta", "campo");
  });
  $("cerca").addEventListener("click", () => {
    if (aperto === "meta" && $("campo").value.trim()) $("ricerca").requestSubmit();
    else mostraPannello("meta", "campo");
  });
  $("campo").addEventListener("input", () => { $("vai-meta").disabled = !$("campo").value.trim(); });
  $("paese-chiudi").addEventListener("click", () => mostraPannello(bando ? "meta" : null, "globo"));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.defaultPrevented || !aperto) return;
    const focus = { bando: "apri-bando", meta: "apri-meta", paese: "globo", preparativi: "apri-bando" };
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

  $("citta-partenza").innerHTML = destinazioni.filter(d => d.codicePaese === "IT")
    .map(d => `<option value="${esc(d.nome)}"></option>`).join("");
  const perId = new Map(destinazioni.map(d => [d.id, d]));
  const urlCitta = id => "destinazione.html?id=" + encodeURIComponent(id);

  function visita(id) {
    if (!perId.has(id)) return;
    if (!bando) {
      cittaDaGlobo = perId.get(id);
      apriBandi();
      return;
    }
    location.assign(urlCitta(id));
  }

  function scegliPaese(codice) {
    const lista = destinazioni.filter(d => d.codicePaese === codice).sort((a, b) => a.nome.localeCompare(b.nome, "it"));
    if (!lista.length) return;
    $("paese-nome").textContent = lista[0].paese;
    $("paese-citta").innerHTML = lista.map(d => `<li><button type="button" data-id="${esc(d.id)}">${esc(d.nome)}</button></li>`).join("");
    mostraPannello("paese", "paese-nome");
    globo?.selezionaPaese(codice);
  }

  ricerca = Ricerca($("ricerca"), destinazioni, { onScelta: visita, onPassaggio: id => globo?.vaiA(id) });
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
      onScelta: visita, onPaese: ({ codice }) => scegliPaese(codice),
    });
  } else {
    tela.hidden = true;
    $("globo-nota").hidden = false;
  }
  const malaga = perId.get("es-malaga");
  if (malaga) {
    const aggiornaLuce = () => {
      const giorno = Globo.inLuce(malaga);
      $("luce-globo").textContent = giorno
        ? "☀ È giorno a Málaga: la luce sul globo è quella vera."
        : "☾ È notte a Málaga: la luce sul globo è quella vera.";
    };
    aggiornaLuce();
    setInterval(aggiornaLuce, 60000);
  }

  function modificaPreparativi(citta) {
    const contesto = Contesto.scegliCitta(citta.id);
    const anni = [2027, ...new Set(String(contesto.periodo).match(/\b20\d{2}\b/g) ?? [])];
    const periodi = [...new Set(anni)].flatMap(anno => [`Primavera ${anno}`, `Autunno ${anno}`,
      `Anno intero ${anno}/${(Number(anno) + 1) % 100}`]);
    const form = $("modifica-preparativi");
    function opzioni(nome, valori) {
      const campo = form.elements[nome];
      campo.replaceChildren(...["", ...valori].map(valore => new Option(valore || "Scegli…", valore)));
      campo.value = contesto[nome];
    }
    opzioni("periodo", [...periodi, "Non lo so ancora"]);
    opzioni("casa", ["No, devo trovarla", "Sì, ho già una sistemazione", "Non lo so ancora"]);
    form.elements.origine.value = contesto.origine;
    $("titolo-preparativi").textContent = "Il tuo Erasmus a " + citta.nome;
    form.addEventListener("submit", e => {
      e.preventDefault();
      const dati = Object.fromEntries(new FormData(form));
      Contesto.aggiorna(dati);
      location.assign("mio-erasmus.html");
    });
    mostraPannello("preparativi", "modifica-preparativi");
  }

  const parametri = new URLSearchParams(location.search);
  const iniziale = perId.get(Contesto.idCitta(parametri.get("citta")));
  if (iniziale && parametri.get("percorso") === "1") modificaPreparativi(iniziale);
  else if (iniziale) location.replace(urlCitta(iniziale.id));
  else if (parametri.has("paese")) scegliPaese(parametri.get("paese"));
  else if (bando) mostraPannello("meta");

  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    sincronizzaBando();
    if (aperto !== "preparativi") mostraPannello(bando ? "meta" : null);
  });
})();
