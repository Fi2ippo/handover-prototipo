/* HANDOVER — confronto delle mete del bando. */
(async function () {
  const $ = id => document.getElementById(id);
  const { esc, euroInteri, gradiInteri, medieStagionali } = Dati;
  const numero = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
  const elenco = new Intl.ListFormat("it");
  const livelli = ["Base", "Intermedio", "Avanzato", "Fluente"];
  const climi = ["Caldo", "Mite", "Fresco", "Indifferente"];
  const sociali = ["Conta molto", "Abbastanza", "Poco"];
  const spunta = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const persona = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  const controlli = [
    ["Verifica l'accordo per il tuo corso", "Area di studio e posti disponibili"],
    ["Controlla i requisiti", "Lingua, crediti, anno di corso"],
    ["Confronta gli esami", "Ti serviranno per il Learning Agreement"],
    ["Segna le scadenze", "Domanda, graduatorie, risposta"],
    ["Salva le fonti ufficiali", "Bando, pagina della meta, ufficio Erasmus"]
  ];
  const tappe = ["Bando", "Città", "Priorità", "Classifica"];
  const pagine = [...document.querySelectorAll("[data-passo]")];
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
  const anteprima = $("sh-anteprima");
  let stato = Contesto.leggi().shaker, vista = 0, passoVisibile, globo, inAnteprima;
  const disponibile = id => stato.citta.length < 7 && !stato.citta.includes(id);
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
    salva({ citta: [...stato.citta, id] });
    ricerca.imposta("");
    mostraCitta();
    ($("sh-campo").disabled ? $("sh-continua-citta") : $("sh-campo")).focus();
  }

  function mostraBando() {
    $("sh-controlli").innerHTML = controlli.map(([testo, nota], i) => `
      <label class="sh-controllo">
        <input class="nascosto" type="checkbox" value="${i}" ${stato.controlli.includes(i) ? "checked" : ""}
          aria-labelledby="sh-controllo-${i}" aria-describedby="sh-nota-${i}">
        <span class="sh-segno" aria-hidden="true">${spunta}</span>
        <b id="sh-controllo-${i}">${esc(testo)}</b><small id="sh-nota-${i}">${esc(nota)}</small>
      </label>`).join("");
  }

  function mostraCitta() {
    const quanti = stato.citta.length;
    const lista = $("sh-citta");
    lista.hidden = !quanti;
    lista.innerHTML = stato.citta.map(id => {
      const d = perId.get(id);
      const annui = esempi?.citta?.[id]?.erasmus_annui;
      return `<li class="sh-citta-riga">
        <span class="sh-nome-paese"><b>${esc(d.nome)}</b><span>${esc(d.paese)}</span></span>
        <span class="sh-erasmus" title="Studenti Erasmus che arrivano in città ogni anno">${persona}
          ${Number.isFinite(annui) ? numero.format(annui) + " Erasmus" : "—"}</span>
        <button class="sh-rimuovi" type="button" data-rimuovi-citta="${esc(id)}" aria-label="Rimuovi ${esc(d.nome)}">×</button>
      </li>`;
    }).join("");
    const viste = Contesto.leggi().viste.filter(id => perId.has(id) && !stato.citta.includes(id));
    $("sh-viste").hidden = !viste.length;
    $("sh-viste").innerHTML = viste.length ? `<span class="sh-viste-testo">Già viste sul globo:</span>${viste.map(id => {
      const d = perId.get(id);
      return `<button class="chip" type="button" data-aggiungi-citta="${esc(id)}" ${quanti === 7 ? "disabled" : ""}>
        ${esc(d.nome)}<span>${esc(d.paese)}</span><span aria-hidden="true">+</span></button>`;
    }).join("")}` : "";
    $("sh-pallini").innerHTML = Array.from({ length: 7 }, (_, i) => `<i${i < quanti ? ' class="pieno"' : ""}></i>`).join("");
    $("sh-conta").textContent = quanti + " città · " + (quanti === 7 ? "hai raggiunto il massimo"
      : quanti === 6 ? "puoi aggiungerne un’altra" : "puoi aggiungerne altre " + (7 - quanti));
    $("sh-campo").disabled = quanti === 7;
    $("sh-continua-citta").disabled = quanti < 3;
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
    const affitto = scheda?.costi?.affitto_stanza_condivisa;
    const mensile = pilota?.affitto.valore ?? affitto?.value;
    const costo = Number.isFinite(mensile) ? mensile : null;
    const inverno = pilota ? medieStagionali(pilota.clima).inverno : scheda?.climaStagioni?.temperatura_media_c?.inverno;
    const annui = esempio?.erasmus_annui;
    const temperatura = Number.isFinite(inverno);
    const mite = inverno >= 8 && inverno <= 14;
    const caldo = inverno >= 14;
    const fascia = caldo && !(mite && priorita.clima === "Mite") ? "Caldo" : mite ? "Mite" : "Fresco";
    const climaOk = temperatura && (priorita.clima === "Indifferente" || priorita.clima === fascia);
    const socialeOk = Number.isFinite(annui) && (priorita.sociale === "Poco" || annui >= (priorita.sociale === "Conta molto" ? 5000 : 2000));
    const unita = affitto?.unit?.split("/")[0];
    const importo = costo === null ? null : pilota ? euroInteri(costo) :
      numero.format(costo) + " " + (unita === "EUR" ? "€" : unita || "€");
    const gradi = temperatura ? (pilota ? gradiInteri(inverno) : numero.format(inverno)) + " °C in inverno" : "Dato mancante";
    const carte = [
      risultato("Budget", importo,
        costo === null ? "Dato mancante" : "al mese", costo !== null && costo <= priorita.budget,
        costo === null ? "manca il dato sull’affitto" : "affitto oltre il budget"),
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
    const pagina = pagine[3];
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
            <button class="btn btn-linea" type="button" data-vedi="${esc(prima.d.id)}">Vedi la città</button>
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
          <button class="sh-link" type="button" data-vedi="${esc(r.d.id)}" aria-label="Vedi la città: ${esc(r.d.nome)}">Vedi la città</button>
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
    globo = Globo(tela, { destinazioni, soloCitta, intero: true, evidenzaLaterale: true });
    globo.seleziona(citta.id);
  }

  function scegli(id) {
    if (!stato.citta.includes(id)) return;
    if (anteprima.open) anteprima.close();
    const { budget, lingue } = stato.priorita;
    stato = { ...stato, passo: 5 };
    Contesto.scegliCitta(id, { shaker: stato, preferenzeChecklist: { citta: id, budget, lingue } });
    mostraPasso(true);
  }

  function mostraPasso(focus = false) {
    const { citta } = Contesto.leggi();
    if (stato.passo >= 3 && stato.citta.length < 3) salva({ passo: 2 });
    const passo = passoVisibile = stato.passo === 5 && !stato.citta.includes(citta) ? 4 : stato.passo;
    vista++;
    globo?.distruggi();
    globo = null;
    ricerca.chiudi();
    pagine.forEach(pagina => { pagina.hidden = Number(pagina.dataset.passo) !== passo; });
    $("sh-passi").hidden = passo === 5;
    Testata.mostra(passo === 5 ? perId.get(citta) : null);
    $("sh-tappe").innerHTML = tappe.map((titolo, i) => {
      const fatto = i + 1 < passo;
      return `<li ${i + 1 === passo ? 'aria-current="step"' : fatto ? 'class="fatto"' : ""}>
        <span class="sh-segno" aria-hidden="true">${fatto ? spunta : i + 1}</span>
        <span>${titolo}${fatto ? '<span class="nascosto"> completato</span>' : ""}</span>
      </li>`;
    }).join("");
    if (focus) window.scrollTo(0, 0);
    if (passo === 4) { mostraClassifica(vista, focus); return; }
    if (passo === 1) mostraBando();
    if (passo === 2) mostraCitta();
    if (passo === 3) mostraPriorita();
    if (passo === 5) {
      const meta = perId.get(citta);
      $("sh-titolo-finale").textContent = "Si parte per " + meta.nome;
      mostraGlobo($("sh-globo-finale"), meta);
    }
    if (focus) pagine[passo - 1].querySelector("h1").focus({ preventScroll: true });
  }

  function vai(passo) {
    salva({ passo });
    mostraPasso(true);
  }

  $("sh-indietro").addEventListener("click", () => {
    if (passoVisibile === 1) location.href = "index.html";
    else vai(passoVisibile - 1);
  });
  $("sh-torna").addEventListener("click", e => { e.preventDefault(); vai(4); });
  $("sh-controlli").addEventListener("change", () => {
    salva({ controlli: [...$("sh-controlli").querySelectorAll("input:checked")].map(input => Number(input.value)) });
  });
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
    const b = e.target.closest("button");
    if (!b) return;
    const { vai: prossimo, aggiungiCitta: aggiungi, rimuoviCitta, rimuoviLingua, scegli: scelta, vedi } = b.dataset;
    if (prossimo) vai(Number(prossimo));
    if (aggiungi) aggiungiCitta(aggiungi);
    if (rimuoviCitta) {
      salva({ citta: stato.citta.filter(id => id !== rimuoviCitta) });
      mostraCitta();
      $("sh-campo").focus();
    }
    if (rimuoviLingua !== undefined) {
      salvaPriorita({ lingue: stato.priorita.lingue.filter((_, i) => i !== Number(rimuoviLingua)) });
      mostraLingue();
      $("sh-aggiungi-lingua").focus();
    }
    if (scelta) scegli(scelta);
    if (vedi) {
      inAnteprima = vedi;
      const d = perId.get(vedi);
      Anteprima.mostra(d);
      anteprima.showModal();
      $("scelta-chiudi").focus();
    }
  });
  $("scelta-chiudi").addEventListener("click", () => anteprima.close());
  $("inizia").addEventListener("click", () => scegli(inAnteprima));
  anteprima.addEventListener("click", e => { if (e.target === anteprima) anteprima.close(); });
  anteprima.addEventListener("close", Anteprima.nascondi);

  function aggiornaScelta() {
    if (anteprima.open) anteprima.close();
    stato = Contesto.leggi().shaker;
    mostraPasso();
  }
  window.addEventListener("handover:scelta", aggiornaScelta);
  window.addEventListener("pageshow", e => { if (e.persisted) aggiornaScelta(); });
  const valide = [...new Set(stato.citta.filter(id => perId.has(id)))].slice(0, 7);
  if (valide.length !== stato.citta.length) salva({ citta: valide });
  mostraPasso();
})();
