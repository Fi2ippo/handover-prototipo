/* HANDOVER — confronto delle mete del bando. */
(async function () {
  const $ = id => document.getElementById(id);
  const { esc, importo, costiMensili, periodoMeteo, meteoSemestre, graficoTemperature, barraCosti,
    oraItaliana, gradiInteri, medieStagionali } = Dati;
  const numero = new Intl.NumberFormat("es-ES", { useGrouping: "always" });
  const elenco = new Intl.ListFormat("es-ES");
  const livelli = ["Básico", "Intermedio", "Avanzado", "Fluido"];
  const climi = ["Cálido", "Suave", "Fresco", "Me da igual"];
  const sociali = ["Mucho", "Bastante", "Poco"];
  const spunta = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const tappe = [[2, "Destinos"], [3, "Preferencias"], [4, "Resultados"]];
  const pagine = new Map([...document.querySelectorAll("[data-passo]")]
    .map(pagina => [Number(pagina.dataset.passo), pagina]));
  let destinazioni, esempi;
  try {
    [destinazioni, esempi] = await Promise.all([
      Contesto.destinazioni(),
      fetch("data/shaker-esempio.json").then(r => r.ok ? r.json() : null).catch(() => null)
    ]);
  } catch (_) {
    $("sh-errore").hidden = false;
    return;
  }

  const perId = new Map(destinazioni.map(d => [d.id, d]));
  const separaLingue = valore => (valore || "").split("·").map(lingua => lingua.trim()).filter(Boolean);
  const lingue = [...new Set(destinazioni.flatMap(d => separaLingue(d.lingue))
    .map(lingua => lingua[0].toUpperCase() + lingua.slice(1)).filter(lingua => lingua !== "Italiano"))]
    .sort((a, b) => a.localeCompare(b, "es-ES"));
  const massimo = Contesto.massimoMete;
  const telaMappa = $("sh-mappa");
  const parametri = new URLSearchParams(location.search);
  let ordineCosto = parametri.get("ordine") === "costo";
  if (parametri.get("nuovo") === "1") {
    Contesto.aggiorna({ shaker: { ...Contesto.leggi().shaker, citta: [], passo: 1 } });
    history.replaceState(null, "", location.pathname);
  }
  let stato = Contesto.leggi().shaker, vista = 0, confronto = 0, passoVisibile, globo;
  let inserimento = false, secondaMappa, meteSecondaMappa = [], inPartenza = false;
  const mappa = telaMappa.getContext("2d") && Globo(telaMappa, { destinazioni, vicino: {} });
  if (!mappa) telaMappa.parentElement.hidden = true;
  const disponibile = id => stato.citta.length < massimo && !stato.citta.includes(id);
  const ricerca = Ricerca($("sh-ricerca"), destinazioni, { onScelta: aggiungiCitta, disponibile });

  function salva(parte) {
    stato = { ...stato, ...parte };
    Contesto.aggiorna({ shaker: stato });
  }

  function salvaPriorita(parte) {
    salva({ priorita: { ...stato.priorita, ...parte } });
  }

  function aggiungiCitta(id) {
    if (!perId.has(id) || !disponibile(id)) return;
    Contesto.aggiungiMetaConfronto(id);
    ricerca.imposta("");
    inserimento = stato.citta.length < massimo && inserimento;
    const focus = $("sh-ricerca").hidden ? $("sh-titolo") : $("sh-campo");
    focus.focus({ preventScroll: true });
  }

  function apriRicerca() {
    if (stato.citta.length >= massimo) return;
    inserimento = true;
    $("sh-ricerca").hidden = false;
    $("sh-apri-ricerca").setAttribute("aria-expanded", "true");
    $("sh-campo").focus();
  }

  function schedaVuota(i, arcoMesi, prima) {
    return `<article class="mondo-scheda ${prima ? "mondo-vetro mondo-scheda-prima" : "mondo-scheda-vuota"}">
      <div class="mondo-scheda-segnaposto">
        <span aria-hidden="true">${i + 1}</span>
        ${prima ? "<b>Tu primer destino</b>" : '<button class="mondo-link" type="button" data-aggiungi>+ Añadir un destino</button>'}
      </div>
      <p class="mondo-attesa">${prima ? "Aparecer aquí tan pronto como la escribas arriba." : ""}</p>
      <div class="mondo-scheletro-gruppo">
        <div class="mondo-etichetta">Al mes</div>
        <div class="mondo-scheletro mondo-scheletro-cifra" aria-hidden="true"></div>
        <div class="mondo-scheletro mondo-scheletro-costi" aria-hidden="true"></div>
      </div>
      <div class="mondo-scheletro-gruppo">
        <div class="mondo-etichetta">El tiempo, ${arcoMesi}</div>
        <div class="mondo-scheletro-clima" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      <div class="mondo-scheletro-pillole" aria-hidden="true"><i></i><i></i></div>
    </article>`;
  }

  function puntiDiForza(scelte) {
    const etichette = new Map();
    if (scelte.length < 2) return etichette;
    function minimo(chiave) {
      const valute = new Set(scelte.map(s => s[chiave]?.valuta).filter(Boolean));
      return s => valute.size === 1 ? s[chiave]?.valore : undefined;
    }
    const criteri = [
      ["la más económica en total", minimo("totale")],
      ["habitación más barata", minimo("alquiler")],
      ["gastos más bajos", minimo("gastos")],
      ["la más cálida", s => -s.tempo[0].massima],
    ];
    for (const [etichetta, valore] of criteri) {
      const migliore = scelte.filter(s => !etichette.has(s.d.id) && Number.isFinite(valore(s)))
        .sort((a, b) => valore(a) - valore(b))[0];
      if (migliore) etichette.set(migliore.d.id, etichetta);
    }
    return etichette;
  }

  function schedaMeta({ d, affitto, spese, totale, tempo, lingua }, arcoMesi, forza) {
    return `<article class="mondo-scheda mondo-vetro${forza === "la más económica en total" ? " mondo-scheda-minimo" : ""}">
      <div class="mondo-scheda-intestazione">
        <div class="mondo-scheda-testa"><h3 class="mondo-h2">${esc(d.nome)}</h3><span>${d.codicePaese === "CZ" ? "Rep. Checa" : esc(d.paese)}</span></div>
        ${forza ? `<span class="mondo-forza">✦ ${forza}</span>` : ""}
      </div>
      <div class="mondo-mensile">
        <div class="mondo-etichetta">Al mes</div>
        <strong class="mondo-cifra${totale ? "" : " mondo-cifra-assente"}">${esc(importo(totale))}</strong>
        ${barraCosti([affitto, spese], totale)}
        <div class="mondo-costi-voci"><span><b>${esc(importo(affitto))}</b> habitación</span><span><b>${esc(importo(spese))}</b> el resto</span></div>
      </div>
      <div>
        <div class="mondo-etichetta">El tiempo, ${arcoMesi}</div>
        ${tempo.some(({ massima }) => Number.isFinite(massima)) ? graficoTemperature(tempo) : '<p class="mondo-attesa">Dato pendiente</p>'}
      </div>
      <div class="mondo-scheda-pillole">
        <span><span aria-hidden="true">🗣</span> ${esc(lingua)}</span><span><span aria-hidden="true">🕐</span> ${oraItaliana(d.codicePaese)}</span>
      </div>
      <div class="mondo-scheda-azioni">
        <a class="mondo-link" data-vedi-citta="${esc(d.id)}" href="destinazione.html?id=${encodeURIComponent(d.id)}">Ver ${esc(d.nome)} →</a>
        <button class="mondo-tondo" type="button" data-rimuovi-citta="${esc(d.id)}" aria-label="Quitar ${esc(d.nome)}">×</button>
      </div>
    </article>`;
  }

  function inquadraMappa(partenza, scelte, notaPartenza) {
    if (!mappa) return;
    const principale = [], lontane = [];
    for (const citta of scelte) {
      const gruppo = mappa.centroComune([partenza, ...principale, citta].filter(Boolean)) ? principale : lontane;
      gruppo.push(citta);
    }
    const contenitore = telaMappa.parentElement;
    meteSecondaMappa = lontane.map(citta => citta.id);
    contenitore.classList.toggle("mondo-mappa-divisa", Boolean(lontane.length));
    const etichette = mete => mete.length ? ". Destinos: " + elenco.format(mete.map(d => d.nome)) : "";
    telaMappa.setAttribute("aria-label", (partenza ? "Mapa: " + partenza.nome + " · " + (notaPartenza || "Empieza desde aquí")
      : "Mapa de destinos") + etichette(principale));
    mappa.inquadra({ partenza, mete: principale.map(citta => ({ citta })),
      centro: principale.length ? null : partenza ?? { lat: 44, lon: 12 },
      paese: scelte.length ? null : partenza?.codicePaese, notaPartenza,
      ancora: scelte.length ? [.704, .53] : [.68, .47], limiteEst: .91, zoom: lontane.length ? 1.15 : 3.4 });
    if (!lontane.length) {
      if (secondaMappa) secondaMappa.tela.hidden = true;
      return;
    }
    if (!secondaMappa) {
      const tela = document.createElement("canvas");
      tela.setAttribute("role", "img");
      contenitore.append(tela);
      secondaMappa = { tela, globo: Globo(tela, { destinazioni, vicino: {} }) };
    }
    secondaMappa.tela.hidden = false;
    secondaMappa.tela.setAttribute("aria-label", "Segundo hemisferio" + etichette(lontane));
    secondaMappa.globo.inquadra({ partenza, includiPartenza: false, mete: lontane.map(citta => ({ citta })), zoom: 1.15 });
  }

  async function mostraCitta() {
    const turno = ++confronto;
    const contesto = Contesto.leggi();
    const { bando, periodo } = contesto;
    const origine = Contesto.partenza(destinazioni, contesto, null);
    const partenza = origine ?? (bando ? null : perId.get("it-padova"));
    const scelte = stato.citta.map(id => perId.get(id));
    const quanti = scelte.length;
    const pieno = quanti >= 2;
    $("sh-bando").textContent = bando ? "Universidad de origen · " + Contesto.testoBando(bando, ", ") + (bando.esempio ? " · ejemplo" : "") : "";
    $("sh-bando").hidden = !bando;
    $("sh-titolo").textContent = pieno ? `Tus ${quanti} destinos` : "¿Adónde puedes ir?";
    $("sh-intro").textContent = pieno
      ? "Las diferencias principales, ahora mismo. No hay cuestionario: si quieres, añade tus preferencias y la clasificación se ajusta a ti."
      : "Escribe los destinos que encuentras en la proscripción de tu universidad: las ponemos en el mapa y te las comparamos ahora mismo.";
    $("sh-azioni").hidden = !pieno;
    $("sh-apri-ricerca").disabled = quanti >= massimo;
    $("sh-apri-ricerca").setAttribute("aria-expanded", String(pieno && inserimento));
    $("sh-ricerca").hidden = quanti >= massimo || (pieno && !inserimento);
    $("sh-consiglio").hidden = pieno;
    $("sh-fonti").hidden = !quanti;
    $("sh-didascalia").textContent = pieno ? "una tarjeta por meta" : "Tan pronto como agregue una meta, su tarjeta se llena";
    const notaPartenza = origine ? (quanti ? "" : "Comience desde aquí · los destinos aparecerán en el mapa")
      : "Inicio de ejemplo" + (quanti ? "" : " · Los destinos aparecerán en el mapa");
    inquadraMappa(partenza, scelte, notaPartenza);
    $("sh-conta").textContent = quanti === 1 ? "1 destino añadido" : quanti + " destinos añadidos";
    const griglia = $("sh-schede");
    griglia.setAttribute("aria-busy", String(Boolean(quanti)));
    const mesi = periodoMeteo(periodo);
    $("sh-fonti").textContent = "Costes: estimaciones de fuentes verificadas · clima: medias indicativas de las máximas, de " +
      Dati.nomeMese(mesi[0]).toLowerCase() + " a " + Dati.nomeMese(mesi.at(-1)).toLowerCase();
    const arcoMesi = Dati.meseCorto(mesi[0]) + " → " + Dati.meseCorto(mesi.at(-1));
    const vuote = pieno ? "" : Array.from({ length: massimo - quanti }, (_, i) =>
      schedaVuota(i + quanti, arcoMesi, !quanti && !i)).join("");
    const dati = await Promise.all(scelte.map(async d => {
      const [scheda, pilota] = await Promise.allSettled([Contesto.scheda(d), Contesto.pilota(d.id)]);
      return { d, ...costiMensili(scheda.value, pilota.value), tempo: meteoSemestre(scheda.value, pilota.value, periodo),
        lingua: (scheda.value?.lingue?.etichetta || d.lingue || Dati.datoInArrivo).toLocaleLowerCase("es-ES") };
    }));
    if (turno !== confronto) return;
    if (ordineCosto && quanti) {
      const valute = new Set(dati.filter(s => s.totale).map(s => s.totale.valuta));
      const valuta = valute.size === 1 ? valute.values().next().value : "EUR";
      const valore = s => s.totale?.valuta === valuta ? s.totale.valore : Infinity;
      dati.sort((a, b) => valore(a) - valore(b));
      $("sh-didascalia").textContent = valute.size > 1
        ? "aumento del coste total de los destinos en euros" : "aumento del coste total";
    }
    const etichette = puntiDiForza(dati);
    if ([...etichette.values()].includes("la más económica en total")) $("sh-didascalia").textContent += " · Anotación la menos cara";
    griglia.innerHTML = dati.map(s => schedaMeta(s, arcoMesi, etichette.get(s.d.id))).join("") + vuote;
    griglia.setAttribute("aria-busy", "false");
  }

  function selettore(nome, etichetta, opzioni, scelta, classe) {
    return `<div class="selettore sh-opzioni ${classe}" role="radiogroup" aria-label="${esc(etichetta)}">
      ${opzioni.map(opzione => `<label><input class="nascosto" type="radio" name="${nome}" value="${esc(opzione)}"
        ${opzione === scelta ? "checked" : ""}><span>${esc(opzione)}</span></label>`).join("")}
    </div>`;
  }

  function mostraBudget() {
    const { budget } = stato.priorita;
    $("sh-budget").value = budget;
    $("sh-budget").setAttribute("aria-valuetext", numero.format(budget) + " Euros al mes");
    $("sh-progresso-budget").value = budget - 300;
    $("sh-importo").value = numero.format(budget) + " €";
  }

  function menuLingue(aperto) {
    $("sh-nuova-lingua").hidden = !aperto;
    $("sh-aggiungi-lingua").setAttribute("aria-expanded", String(aperto));
    if (aperto) $("sh-lingua").focus();
  }

  function mostraLingue() {
    $("sh-lingue").innerHTML = stato.priorita.lingue.map(({ lingua, livello }, i) => `
      <div class="sh-lingua-riga">
        <span>${esc(lingua)}</span>
        ${selettore("livello-" + i, "Nivel de " + lingua, livelli, livello, "sh-livelli")}
        <button class="sh-rimuovi" type="button" data-rimuovi-lingua="${i}" aria-label="Quitar ${esc(lingua)}">×</button>
      </div>`).join("");
    const libere = lingue.filter(lingua => !stato.priorita.lingue.some(l => l.lingua === lingua));
    $("sh-lingua").innerHTML = '<option value="">Elige un idioma</option>' +
      libere.map(lingua => `<option value="${esc(lingua)}">${esc(lingua)}</option>`).join("");
    $("sh-aggiungi-lingua").disabled = !libere.length;
  }

  function mostraPriorita() {
    const { clima, sociale } = stato.priorita;
    mostraBudget();
    $("sh-preferenze").innerHTML = `
      <div class="sh-preferenza"><b class="sh-etichetta">Clima</b>
        ${selettore("clima", "Clima", climi, clima, "sh-climi")}</div>
      <div class="sh-preferenza"><b class="sh-etichetta">Vida social</b>
        ${selettore("sociale", "Vida social", sociali, sociale, "sh-sociali")}</div>`;
    menuLingue(false);
    mostraLingue();
  }

  function risultato(etichetta, dato, nota, ok, compromesso) {
    return { etichetta, dato: dato ?? "—", nota, ok, compromesso };
  }

  function confrontaLingue(scheda, esempio, preferite) {
    const locali = separaLingue(scheda?.lingue?.etichetta);
    const conosciute = new Map(preferite.map(l => [l.lingua.toLowerCase(), livelli.indexOf(l.livello)]));
    conosciute.set("italiano", livelli.indexOf("Fluido"));
    const locale = locali.find(lingua => conosciute.get(lingua.toLowerCase()) >= livelli.indexOf("Intermedio"));
    const inglese = conosciute.get("inglés") >= livelli.indexOf("Avanzado");
    if (esempio?.corsi_in_inglese && inglese) return risultato("Idiomas", "Inglés", "en los cursos", true);
    if (locale) return risultato("Idiomas", locale, "idioma de la ciudad", true);
    if (!locali.length || (inglese && typeof esempio?.corsi_in_inglese !== "boolean")) {
      return risultato("Idiomas", null, "Dato pendiente", false, "falta de datos sobre idiomas");
    }
    if (esempio?.corsi_in_inglese) {
      return risultato("Idiomas", "Inglés", "en los cursos", false, "necesita al menos un inglés avanzado o un idioma intermedio de la ciudad");
    }
    return risultato("Idiomas", locali[0], "idioma de la ciudad", false, "necesita al menos un nivel intermedio en " + elenco.format(locali.map(l => l.toLowerCase())));
  }

  function confronta(d, scheda, pilota, priorita) {
    const esempio = esempi?.citta?.[d.id];
    const { affitto } = costiMensili(scheda, pilota);
    const costo = affitto?.valuta === "EUR" ? affitto.valore : null;
    const inverno = pilota?.clima ? medieStagionali(pilota.clima).inverno : scheda?.climaStagioni?.temperatura_media_c?.inverno;
    const annui = esempio?.erasmus_annui;
    const temperatura = Number.isFinite(inverno);
    const mite = inverno >= 8 && inverno <= 14;
    const caldo = inverno >= 14;
    const fascia = caldo && !(mite && priorita.clima === "Suave") ? "Cálido" : mite ? "Suave" : "Fresco";
    const climaOk = temperatura && (priorita.clima === "Me da igual" || priorita.clima === fascia);
    const socialeOk = Number.isFinite(annui) && (priorita.sociale === "Poco" || annui >= (priorita.sociale === "Mucho" ? 5000 : 2000));
    const gradi = temperatura ? (pilota ? gradiInteri(inverno) : numero.format(inverno)) + " °C en invierno" : "Dato pendiente";
    const carte = [
      risultato("Presupuesto", affitto ? importo(affitto) : null,
        affitto ? "al mes" : "Dato pendiente", costo !== null && costo <= priorita.budget,
        costo !== null ? "alquiler más allá del presupuesto" : affitto ? "alquiler en otra moneda" : "falta la información sobre el alquiler"),
      risultato("Clima", temperatura ? fascia : null, gradi,
        climaOk, temperatura ? "inverno " + fascia.toLowerCase() : "Faltan datos sobre el clima"),
      risultato("Vida social", Number.isFinite(annui) ? numero.format(annui) : null,
        Number.isFinite(annui) ? "Erasmus al año" : "Dato pendiente", socialeOk,
        Number.isFinite(annui) ? "menos estudiantes Erasmus de lo que buscas" : "falta el número de estudiantes Erasmus"),
      confrontaLingue(scheda, esempio, priorita.lingue)
    ];
    return { d, costo, carte, punti: carte.filter(carta => carta.ok).length };
  }

  function compromesso({ d, carte, punti }) {
    const mancano = carte.filter(carta => !carta.ok).map(carta => carta.compromesso);
    if (!mancano.length) return "Respeta tus cuatro prioridades.";
    const inizio = punti === 3 ? "Todo en línea, pero " :
      punti === 1 && carte[2].ok && esempi?.citta?.[d.id]?.erasmus_annui >= 5000
        ? "Mucha vida Erasmus, pero " : "A tener en cuenta: ";
    return inizio + elenco.format(mancano) + ".";
  }

  async function mostraClassifica(numeroVista, focus) {
    const pagina = pagine.get(4);
    pagina.innerHTML = '<p class="sh-caricamento" role="status">Cargando la clasificación...</p>';
    const scelte = stato.citta.map(id => perId.get(id));
    const priorita = stato.priorita;
    const dati = await Promise.all(scelte.map(d => Promise.allSettled([Contesto.scheda(d), Contesto.pilota(d.id)])));
    if (vista !== numeroVista) return;
    const classifica = scelte.map((d, i) => {
      const [scheda, pilota] = dati[i];
      return confronta(d, scheda.value, pilota.value, priorita);
    })
      .sort((a, b) => b.punti - a.punti || (a.costo ?? Infinity) - (b.costo ?? Infinity) || a.d.nome.localeCompare(b.d.nome, "es-ES"));
    const [prima, ...altre] = classifica;
    const nome = prima.d.nome;
    const classeNome = nome.length > 16 ? "molto-lungo" : nome.length > 7 ? "lungo" : "";
    pagina.innerHTML = `
      <div class="sh-vincitrice">
        <div class="sh-risultato">
          <p class="sh-classifica-intro">Entre los destinos de tu proscripción, la que más se parece a ti es</p>
          <h1 class="sh-titolo sh-vincitrice-nome ${classeNome}" tabindex="-1">${esc(nome)}.</h1>
          <p class="sh-sintesi">${prima.punti === 4 ? "Respeta tus cuatro prioridades." : `Rispetta ${prima.punti} De tus cuatro prioridades.`}</p>
          <div class="sh-carte">${prima.carte.map(carta => `
            <div class="sh-carta">
              <span>${carta.etichetta}</span><b>${esc(carta.dato)}</b><small>${esc(carta.nota)}</small>
              <span class="sh-segno ${carta.ok ? "pieno" : "tratteggiato"}" aria-hidden="true">${carta.ok ? spunta : "–"}</span>
              <span class="nascosto">${carta.ok ? "Cumplida" : "Sin cumplir"}</span>
            </div>`).join("")}</div>
          <div class="sh-azioni">
            <button class="btn btn-pieno" type="button" data-scegli="${esc(prima.d.id)}">Elige ${esc(nome)}</button>
            <a class="btn btn-linea" href="destinazione.html?id=${encodeURIComponent(prima.d.id)}">Ver la ciudad</a>
          </div>
        </div>
        <div class="sh-globo" id="sh-globo-classifica"></div>
      </div>
      <h2>Los demás destinos de tu convocatoria</h2>
      <ol class="sh-altre" start="2">${altre.map((r, i) => `
        <li>
          <span class="sh-posizione" aria-hidden="true">${i + 2}</span>
          <div class="sh-altra-meta">
            <div class="sh-nome-paese"><b>${esc(r.d.nome)}</b><span>${esc(r.d.paese)} · ${r.punti === 1 ? "1 prioridad" : r.punti + " priorità"} de 4</span></div>
            <p>${esc(compromesso(r))}</p>
          </div>
          <a class="sh-link" href="destinazione.html?id=${encodeURIComponent(r.d.id)}" aria-label="Ver la ciudad: ${esc(r.d.nome)}">Ver la ciudad</a>
          <button class="btn btn-linea" type="button" data-scegli="${esc(r.d.id)}" aria-label="Elige ${esc(r.d.nome)}">Elige</button>
        </li>`).join("")}</ol>
      ${esempi ? '<p class="sh-esempio"><span class="prova">Ejemplo de demostración</span></p>' : ""}`;
    mostraGlobo($("sh-globo-classifica"), prima.d, classifica.map(({ d }) => d.id));
    if (focus) pagina.querySelector("h1").focus({ preventScroll: true });
  }

  function mostraGlobo(contenitore, citta, soloCitta = [citta.id]) {
    const tela = document.createElement("canvas");
    tela.className = "globo";
    tela.tabIndex = 0;
    tela.setAttribute("role", "img");
    tela.setAttribute("aria-label", "Globo con " + citta.nome + " resaltado. Usa las flechas para girarlo.");
    contenitore.replaceChildren(tela);
    if (!tela.getContext("2d")) { contenitore.hidden = true; return; }
    globo = Globo(tela, { destinazioni, soloCitta, giorno: true, intero: true, evidenzaLaterale: true });
    globo.seleziona(citta.id);
  }

  async function scegli(id) {
    if (!stato.citta.includes(id)) return;
    const precedente = stato;
    const calendario = await Contesto.calendarioCitta(perId.get(id));
    if (stato !== precedente) return;
    const { budget, lingue } = stato.priorita;
    stato = { ...stato, passo: 5 };
    const fase = Contesto.leggi().fase;
    Contesto.scegliCitta(id, { ...(fase ? { fase: "prepara", arrivo: "" } : {}), shaker: stato,
      preferenzeChecklist: { citta: id, budget, lingue } }, calendario);
    mostraPasso(true);
  }

  function mostraPasso(focus = false) {
    const { citta } = Contesto.leggi();
    if (!pagine.has(stato.passo) || (stato.passo >= 3 && stato.citta.length < 2)) salva({ passo: 2 });
    if (stato.passo === 5 && !stato.citta.includes(citta)) salva({ passo: 4 });
    const passo = passoVisibile = stato.passo;
    vista++;
    globo?.distruggi();
    globo = null;
    ricerca.chiudi();
    for (const [num, pagina] of pagine) pagina.hidden = num !== passo;
    $("sh-passi").hidden = passo === 2 || passo === 5;
    $("sh-tappe").innerHTML = tappe.map(([num, titolo]) => {
      const fatto = num < passo;
      return `<li ${num === passo ? 'aria-current="step"' : fatto ? 'class="fatto"' : ""}>
        <span class="sh-segno" aria-hidden="true">${fatto ? spunta : num - 1}</span>
        <span>${titolo}${fatto ? '<span class="nascosto"> completato</span>' : ""}</span>
      </li>`;
    }).join("");
    if (focus) window.scrollTo(0, 0);
    if (passo === 4) { mostraClassifica(vista, focus); return; }
    if (passo === 2) mostraCitta();
    if (passo === 3) mostraPriorita();
    if (passo === 5) {
      const meta = perId.get(citta);
      $("sh-titolo-finale").textContent = "Se inicia para " + meta.nome;
      mostraGlobo($("sh-globo-finale"), meta);
    }
    if (focus) pagine.get(passo).querySelector("h1").focus({ preventScroll: true });
  }

  function vai(passo) {
    salva({ passo });
    mostraPasso(true);
  }

  window.addEventListener("handover:ordine-costo", () => {
    ordineCosto = true;
    if (passoVisibile === 2) mostraCitta();
    else vai(2);
  });

  $("sh-indietro").addEventListener("click", () => vai(passoVisibile - 1));
  $("sh-torna").addEventListener("click", e => { e.preventDefault(); vai(4); });
  $("sh-apri-ricerca").addEventListener("click", apriRicerca);
  $("sh-budget").addEventListener("input", e => {
    salvaPriorita({ budget: e.target.valueAsNumber });
    mostraBudget();
  });
  $("sh-preferenze").addEventListener("change", e => salvaPriorita({ [e.target.name]: e.target.value }));
  $("sh-lingue").addEventListener("change", e => {
    const indice = Number(e.target.name.split("-")[1]);
    salvaPriorita({ lingue: stato.priorita.lingue.map((l, i) => i === indice ? { ...l, livello: e.target.value } : l) });
  });
  $("sh-aggiungi-lingua").addEventListener("click", () => menuLingue($("sh-nuova-lingua").hidden));
  $("sh-lingua").addEventListener("change", e => {
    const lingua = e.target.value;
    if (!lingua) return;
    const indice = stato.priorita.lingue.length;
    salvaPriorita({ lingue: [...stato.priorita.lingue, { lingua, livello: "Básico" }] });
    menuLingue(false);
    mostraLingue();
    $("sh-lingue").querySelector(`[name="livello-${indice}"]:checked`).focus();
  });

  $("contenuto").addEventListener("click", e => {
    const link = e.target.closest("[data-vedi-citta]");
    if (link && !e.defaultPrevented && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey &&
      mappa && !ZoomCitta.movimentoRidotto.matches) {
      e.preventDefault();
      apriCittaDallaMappa(link);
      return;
    }
    const b = e.target.closest("button");
    if (!b) return;
    const { vai: prossimo, rimuoviCitta, rimuoviLingua, scegli: scelta } = b.dataset;
    if (prossimo) vai(Number(prossimo));
    if (b.hasAttribute("data-aggiungi")) apriRicerca();
    if (rimuoviCitta) {
      salva({ citta: stato.citta.filter(id => id !== rimuoviCitta) });
      inserimento = true;
      mostraCitta();
      $("sh-campo").focus();
    }
    if (rimuoviLingua !== undefined) {
      salvaPriorita({ lingue: stato.priorita.lingue.filter((_, i) => i !== Number(rimuoviLingua)) });
      mostraLingue();
      $("sh-aggiungi-lingua").focus();
    }
    if (scelta) scegli(scelta);
  });

  async function apriCittaDallaMappa(link) {
    if (inPartenza) return;
    inPartenza = true;
    const id = link.dataset.vediCitta;
    const seconda = meteSecondaMappa.includes(id);
    const tela = seconda ? secondaMappa.tela : telaMappa;
    const attiva = seconda ? secondaMappa.globo : mappa;
    const altra = seconda ? mappa : secondaMappa?.globo;
    await ZoomCitta.parti(perId.get(id), link.href, attiva, tela, "mondo-partenza-confronto", altra ? [altra] : []);
  }

  function aggiornaScelta() {
    stato = Contesto.leggi().shaker;
    const valide = [...new Set(stato.citta.map(Contesto.idCitta).filter(id => perId.has(id)))].slice(0, massimo);
    if (valide.join() !== stato.citta.join()) salva({ citta: valide });
    if (parametri.has("confronto")) {
      salva({ passo: 2 });
      parametri.delete("confronto");
      history.replaceState(null, "", location.pathname + (parametri.size ? "?" + parametri : ""));
    }
    mostraPasso();
  }
  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    inPartenza = false;
    ZoomCitta.ripristina();
    aggiornaScelta();
  });
  window.addEventListener("handover:contesto", () => {
    if (Contesto.leggi().shaker.citta.join() !== stato.citta.join()) aggiornaScelta();
  });
  aggiornaScelta();
})();
