/* HANDOVER — confronto delle mete del bando. */
(async function () {
  const $ = id => document.getElementById(id);
  const { esc, importo, costiMensili, periodoMeteo, meteoSemestre, graficoTemperature, barraCosti,
    oraItaliana, gradiInteri, medieStagionali } = Dati;
  const numero = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
  const elenco = new Intl.ListFormat("it");
  const livelli = ["Base", "Intermedio", "Avanzato", "Fluente"];
  const climi = ["Caldo", "Mite", "Fresco", "Indifferente"];
  const sociali = ["Conta molto", "Abbastanza", "Poco"];
  const spunta = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const tappe = [[2, "Mete"], [3, "Priorità"], [4, "Classifica"]];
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
    .sort((a, b) => a.localeCompare(b, "it"));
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
        ${prima ? "<b>La prima meta</b>" : '<button class="mondo-link" type="button" data-aggiungi>+ Aggiungi una meta</button>'}
      </div>
      <p class="mondo-attesa">${prima ? "Compare qui appena la scrivi sopra." : ""}</p>
      <div class="mondo-scheletro-gruppo">
        <div class="mondo-etichetta">Al mese</div>
        <div class="mondo-scheletro mondo-scheletro-cifra" aria-hidden="true"></div>
        <div class="mondo-scheletro mondo-scheletro-costi" aria-hidden="true"></div>
      </div>
      <div class="mondo-scheletro-gruppo">
        <div class="mondo-etichetta">Il tempo, ${arcoMesi}</div>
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
      ["la meno cara in tutto", minimo("totale")],
      ["stanza più economica", minimo("affitto")],
      ["spese più basse", minimo("spese")],
      ["la più calda", s => -s.tempo[0].massima],
    ];
    for (const [etichetta, valore] of criteri) {
      const migliore = scelte.filter(s => !etichette.has(s.d.id) && Number.isFinite(valore(s)))
        .sort((a, b) => valore(a) - valore(b))[0];
      if (migliore) etichette.set(migliore.d.id, etichetta);
    }
    return etichette;
  }

  function schedaMeta({ d, affitto, spese, totale, tempo, lingua }, arcoMesi, forza) {
    return `<article class="mondo-scheda mondo-vetro${forza === "la meno cara in tutto" ? " mondo-scheda-minimo" : ""}">
      <div class="mondo-scheda-intestazione">
        <div class="mondo-scheda-testa"><h3 class="mondo-h2">${esc(d.nome)}</h3><span>${d.codicePaese === "CZ" ? "Rep. Ceca" : esc(d.paese)}</span></div>
        ${forza ? `<span class="mondo-forza">✦ ${forza}</span>` : ""}
      </div>
      <div class="mondo-mensile">
        <div class="mondo-etichetta">Al mese</div>
        <strong class="mondo-cifra${totale ? "" : " mondo-cifra-assente"}">${esc(importo(totale))}</strong>
        ${barraCosti([affitto, spese], totale)}
        <div class="mondo-costi-voci"><span><b>${esc(importo(affitto))}</b> stanza</span><span><b>${esc(importo(spese))}</b> il resto</span></div>
      </div>
      <div>
        <div class="mondo-etichetta">Il tempo, ${arcoMesi}</div>
        ${tempo.some(({ massima }) => Number.isFinite(massima)) ? graficoTemperature(tempo) : '<p class="mondo-attesa">dato in arrivo</p>'}
      </div>
      <div class="mondo-scheda-pillole">
        <span><span aria-hidden="true">🗣</span> ${esc(lingua)}</span><span><span aria-hidden="true">🕐</span> ${oraItaliana(d.codicePaese)}</span>
      </div>
      <div class="mondo-scheda-azioni">
        <a class="mondo-link" data-vedi-citta="${esc(d.id)}" href="destinazione.html?id=${encodeURIComponent(d.id)}">Vedi ${esc(d.nome)} →</a>
        <button class="mondo-tondo" type="button" data-rimuovi-citta="${esc(d.id)}" aria-label="Rimuovi ${esc(d.nome)}">×</button>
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
    const etichette = mete => mete.length ? ". Mete: " + elenco.format(mete.map(d => d.nome)) : "";
    telaMappa.setAttribute("aria-label", (partenza ? "Mappa: " + partenza.nome + " · " + (notaPartenza || "parti da qui")
      : "Mappa delle mete") + etichette(principale));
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
    secondaMappa.tela.setAttribute("aria-label", "Secondo emisfero" + etichette(lontane));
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
    $("sh-bando").textContent = bando ? "Università di partenza · " + Contesto.testoBando(bando, ", ") + (bando.esempio ? " · esempio" : "") : "";
    $("sh-bando").hidden = !bando;
    $("sh-titolo").textContent = pieno ? `Le tue ${quanti} mete` : "Dove puoi andare?";
    $("sh-intro").textContent = pieno
      ? "Le differenze principali, subito. Nessun questionario: se vuoi, aggiungi le tue preferenze e la classifica si adatta a te."
      : "Scrivi le mete che trovi nel bando della tua università: le mettiamo sulla mappa e te le confrontiamo subito.";
    $("sh-azioni").hidden = !pieno;
    $("sh-apri-ricerca").disabled = quanti >= massimo;
    $("sh-apri-ricerca").setAttribute("aria-expanded", String(pieno && inserimento));
    $("sh-ricerca").hidden = quanti >= massimo || (pieno && !inserimento);
    $("sh-consiglio").hidden = pieno;
    $("sh-fonti").hidden = !quanti;
    $("sh-didascalia").textContent = pieno ? "una scheda per meta" : "appena aggiungi una meta, la sua scheda si riempie";
    const notaPartenza = origine ? (quanti ? "" : "parti da qui · le mete compariranno sulla mappa")
      : "partenza di esempio" + (quanti ? "" : " · le mete compariranno sulla mappa");
    inquadraMappa(partenza, scelte, notaPartenza);
    $("sh-conta").textContent = quanti === 1 ? "1 meta aggiunta" : quanti + " mete aggiunte";
    const griglia = $("sh-schede");
    griglia.setAttribute("aria-busy", String(Boolean(quanti)));
    const mesi = periodoMeteo(periodo);
    $("sh-fonti").textContent = "Costi: stime da fonti verificate · clima: medie indicative delle massime, da " +
      Dati.nomeMese(mesi[0]).toLowerCase() + " a " + Dati.nomeMese(mesi.at(-1)).toLowerCase();
    const arcoMesi = mesi[0] + " → " + mesi.at(-1);
    const vuote = pieno ? "" : Array.from({ length: massimo - quanti }, (_, i) =>
      schedaVuota(i + quanti, arcoMesi, !quanti && !i)).join("");
    const dati = await Promise.all(scelte.map(async d => {
      const [scheda, pilota] = await Promise.allSettled([Contesto.scheda(d), Contesto.pilota(d.id)]);
      return { d, ...costiMensili(scheda.value, pilota.value), tempo: meteoSemestre(scheda.value, pilota.value, periodo),
        lingua: (scheda.value?.lingue?.etichetta || d.lingue || Dati.datoInArrivo).toLocaleLowerCase("it") };
    }));
    if (turno !== confronto) return;
    if (ordineCosto && quanti) {
      const valute = new Set(dati.filter(s => s.totale).map(s => s.totale.valuta));
      const valuta = valute.size === 1 ? valute.values().next().value : "EUR";
      const valore = s => s.totale?.valuta === valuta ? s.totale.valore : Infinity;
      dati.sort((a, b) => valore(a) - valore(b));
      $("sh-didascalia").textContent = valute.size > 1
        ? "costo totale crescente per le mete in euro" : "costo totale crescente";
    }
    const etichette = puntiDiForza(dati);
    if ([...etichette.values()].includes("la meno cara in tutto")) $("sh-didascalia").textContent += " · bordata la meno cara";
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
    $("sh-budget").setAttribute("aria-valuetext", numero.format(budget) + " euro al mese");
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
        ${selettore("livello-" + i, "Livello di " + lingua, livelli, livello, "sh-livelli")}
        <button class="sh-rimuovi" type="button" data-rimuovi-lingua="${i}" aria-label="Rimuovi ${esc(lingua)}">×</button>
      </div>`).join("");
    const libere = lingue.filter(lingua => !stato.priorita.lingue.some(l => l.lingua === lingua));
    $("sh-lingua").innerHTML = '<option value="">Scegli una lingua</option>' +
      libere.map(lingua => `<option value="${esc(lingua)}">${esc(lingua)}</option>`).join("");
    $("sh-aggiungi-lingua").disabled = !libere.length;
  }

  function mostraPriorita() {
    const { clima, sociale } = stato.priorita;
    mostraBudget();
    $("sh-preferenze").innerHTML = `
      <div class="sh-preferenza"><b class="sh-etichetta">Clima</b>
        ${selettore("clima", "Clima", climi, clima, "sh-climi")}</div>
      <div class="sh-preferenza"><b class="sh-etichetta">Vita sociale</b>
        ${selettore("sociale", "Vita sociale", sociali, sociale, "sh-sociali")}</div>`;
    menuLingue(false);
    mostraLingue();
  }

  function risultato(etichetta, dato, nota, ok, compromesso) {
    return { etichetta, dato: dato ?? "—", nota, ok, compromesso };
  }

  function confrontaLingue(scheda, esempio, preferite) {
    const locali = separaLingue(scheda?.lingue?.etichetta);
    const conosciute = new Map(preferite.map(l => [l.lingua.toLowerCase(), livelli.indexOf(l.livello)]));
    conosciute.set("italiano", livelli.indexOf("Fluente"));
    const locale = locali.find(lingua => conosciute.get(lingua.toLowerCase()) >= livelli.indexOf("Intermedio"));
    const inglese = conosciute.get("inglese") >= livelli.indexOf("Avanzato");
    if (esempio?.corsi_in_inglese && inglese) return risultato("Lingue", "Inglese", "nei corsi", true);
    if (locale) return risultato("Lingue", locale, "lingua della città", true);
    if (!locali.length || (inglese && typeof esempio?.corsi_in_inglese !== "boolean")) {
      return risultato("Lingue", null, "Dato mancante", false, "mancano i dati sulle lingue");
    }
    if (esempio?.corsi_in_inglese) {
      return risultato("Lingue", "Inglese", "nei corsi", false, "serve almeno un inglese avanzato o una lingua della città a livello intermedio");
    }
    return risultato("Lingue", locali[0], "lingua della città", false, "serve almeno un livello intermedio in " + elenco.format(locali.map(l => l.toLowerCase())));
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
    const fascia = caldo && !(mite && priorita.clima === "Mite") ? "Caldo" : mite ? "Mite" : "Fresco";
    const climaOk = temperatura && (priorita.clima === "Indifferente" || priorita.clima === fascia);
    const socialeOk = Number.isFinite(annui) && (priorita.sociale === "Poco" || annui >= (priorita.sociale === "Conta molto" ? 5000 : 2000));
    const gradi = temperatura ? (pilota ? gradiInteri(inverno) : numero.format(inverno)) + " °C in inverno" : "Dato mancante";
    const carte = [
      risultato("Budget", affitto ? importo(affitto) : null,
        affitto ? "al mese" : "Dato mancante", costo !== null && costo <= priorita.budget,
        costo !== null ? "affitto oltre il budget" : affitto ? "affitto in altra valuta" : "manca il dato sull’affitto"),
      risultato("Clima", temperatura ? fascia : null, gradi,
        climaOk, temperatura ? "inverno " + fascia.toLowerCase() : "mancano i dati sul clima"),
      risultato("Vita sociale", Number.isFinite(annui) ? numero.format(annui) : null,
        Number.isFinite(annui) ? "Erasmus all'anno" : "Dato mancante", socialeOk,
        Number.isFinite(annui) ? "meno studenti Erasmus di quanto cerchi" : "manca il numero di studenti Erasmus"),
      confrontaLingue(scheda, esempio, priorita.lingue)
    ];
    return { d, costo, carte, punti: carte.filter(carta => carta.ok).length };
  }

  function compromesso({ d, carte, punti }) {
    const mancano = carte.filter(carta => !carta.ok).map(carta => carta.compromesso);
    if (!mancano.length) return "Rispetta tutte e quattro le tue priorità.";
    const inizio = punti === 3 ? "Tutto in linea, ma " :
      punti === 1 && carte[2].ok && esempi?.citta?.[d.id]?.erasmus_annui >= 5000
        ? "Tanta vita Erasmus, ma " : "Da considerare: ";
    return inizio + elenco.format(mancano) + ".";
  }

  async function mostraClassifica(numeroVista, focus) {
    const pagina = pagine.get(4);
    pagina.innerHTML = '<p class="sh-caricamento" role="status">Caricamento della classifica…</p>';
    const scelte = stato.citta.map(id => perId.get(id));
    const priorita = stato.priorita;
    const dati = await Promise.all(scelte.map(d => Promise.allSettled([Contesto.scheda(d), Contesto.pilota(d.id)])));
    if (vista !== numeroVista) return;
    const classifica = scelte.map((d, i) => {
      const [scheda, pilota] = dati[i];
      return confronta(d, scheda.value, pilota.value, priorita);
    })
      .sort((a, b) => b.punti - a.punti || (a.costo ?? Infinity) - (b.costo ?? Infinity) || a.d.nome.localeCompare(b.d.nome, "it"));
    const [prima, ...altre] = classifica;
    const nome = prima.d.nome;
    const classeNome = nome.length > 16 ? "molto-lungo" : nome.length > 7 ? "lungo" : "";
    pagina.innerHTML = `
      <div class="sh-vincitrice">
        <div class="sh-risultato">
          <p class="sh-classifica-intro">Tra le mete del tuo bando, quella che ti somiglia di più è</p>
          <h1 class="sh-titolo sh-vincitrice-nome ${classeNome}" tabindex="-1">${esc(nome)}.</h1>
          <p class="sh-sintesi">${prima.punti === 4 ? "Rispetta tutte e quattro le tue priorità." : `Rispetta ${prima.punti} delle tue 4 priorità.`}</p>
          <div class="sh-carte">${prima.carte.map(carta => `
            <div class="sh-carta">
              <span>${carta.etichetta}</span><b>${esc(carta.dato)}</b><small>${esc(carta.nota)}</small>
              <span class="sh-segno ${carta.ok ? "pieno" : "tratteggiato"}" aria-hidden="true">${carta.ok ? spunta : "–"}</span>
              <span class="nascosto">${carta.ok ? "Rispettata" : "Non rispettata"}</span>
            </div>`).join("")}</div>
          <div class="sh-azioni">
            <button class="btn btn-pieno" type="button" data-scegli="${esc(prima.d.id)}">Scegli ${esc(nome)}</button>
            <a class="btn btn-linea" href="destinazione.html?id=${encodeURIComponent(prima.d.id)}">Vedi la città</a>
          </div>
        </div>
        <div class="sh-globo" id="sh-globo-classifica"></div>
      </div>
      <h2>Le altre mete del tuo bando</h2>
      <ol class="sh-altre" start="2">${altre.map((r, i) => `
        <li>
          <span class="sh-posizione" aria-hidden="true">${i + 2}</span>
          <div class="sh-altra-meta">
            <div class="sh-nome-paese"><b>${esc(r.d.nome)}</b><span>${esc(r.d.paese)} · ${r.punti === 1 ? "1 priorità" : r.punti + " priorità"} su 4</span></div>
            <p>${esc(compromesso(r))}</p>
          </div>
          <a class="sh-link" href="destinazione.html?id=${encodeURIComponent(r.d.id)}" aria-label="Vedi la città: ${esc(r.d.nome)}">Vedi la città</a>
          <button class="btn btn-linea" type="button" data-scegli="${esc(r.d.id)}" aria-label="Scegli ${esc(r.d.nome)}">Scegli</button>
        </li>`).join("")}</ol>
      ${esempi ? '<p class="sh-esempio"><span class="prova">Esempio dimostrativo</span></p>' : ""}`;
    mostraGlobo($("sh-globo-classifica"), prima.d, classifica.map(({ d }) => d.id));
    if (focus) pagina.querySelector("h1").focus({ preventScroll: true });
  }

  function mostraGlobo(contenitore, citta, soloCitta = [citta.id]) {
    const tela = document.createElement("canvas");
    tela.className = "globo";
    tela.tabIndex = 0;
    tela.setAttribute("role", "img");
    tela.setAttribute("aria-label", "Globo con " + citta.nome + " evidenziata. Usa le frecce per ruotarlo.");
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
      $("sh-titolo-finale").textContent = "Si parte per " + meta.nome;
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
    salvaPriorita({ lingue: [...stato.priorita.lingue, { lingua, livello: "Base" }] });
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
