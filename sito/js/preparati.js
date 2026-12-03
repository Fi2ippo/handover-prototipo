/* Preparazione alla partenza. */
const Preparati = (() => {
  const { esc, importo } = Dati;
  const badge = '<span class="preparati-prova">di prova</span>';

  function dettaglio(compito, demo) {
    if (compito === "volo" && demo?.volo) {
      const { andata, alternativa, dallaeroporto } = demo.volo;
      const data = Contesto.dataLunga(andata.data, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      return `<section class="preparati-extra">
        <h3>Il volo ${badge}</h3>
        <p><b>${esc(andata.compagnia)}</b> · ${esc(data)}</p>
        <p>${esc(andata.da)} ${esc(andata.partenza)} → ${esc(andata.a)} ${esc(andata.arrivo)} · ${esc(andata.durata)}</p>
        <p>${esc(alternativa)}. Dall’aeroporto: ${esc(dallaeroporto)}.</p>
      </section>`;
    }
    if (compito === "borsa" && demo?.borsa) {
      const { mensile, totale_stimato, valuta, fonte } = demo.borsa;
      return `<section class="preparati-extra">
        <h3>La borsa <span class="preparati-prova">stima</span></h3>
        <p>Circa <b>${importo({ valore: mensile, valuta })}</b> al mese, circa <b>${importo({ valore: totale_stimato, valuta })}</b> in tutto.</p>
        <p>${esc(fonte)}.</p>
      </section>`;
    }
    return "";
  }

  function scadenza(compito, breve = false) {
    if (!Contesto.dataValida(compito.scadenza)) return "";
    const mensile = compito.id === "bando";
    const formato = { month: "long" };
    if (!mensile) formato.day = "numeric";

    const data = Contesto.dataLunga(compito.scadenza, formato);
    const prefisso = breve ? "" : mensile ? "entro " : "entro il ";
    return `<time datetime="${mensile ? compito.scadenza.slice(0, 7) : compito.scadenza}">${prefisso}${esc(data)}</time>`;
  }

  function monta(main, { dati, citta, demo }) {
    const nome = esc(citta.nome);
    const malaga = citta.id === "es-malaga";
    const titolo = compito => {
      if (compito.id === "bando") return compito.titolo.replace(/\s+\d{4}\/\d{2}$/, "");
      if (!malaga && compito.id === "iscrizione") return "Iscriviti all’università ospitante";
      return compito.titolo;
    };
    const racconti = {
      "learning-agreement": dati.racconti.preparati[0], volo: dati.racconti.preparati[1], casa: dati.racconti.casa[0],
    };
    main.innerHTML = `<div class="mondo-contenitore colonna-semplice">
      <header class="semplice-testa">
        <h1>Preparati</h1>
        <div class="sotto"><p id="preparati-giorni"></p><p id="preparati-totale" aria-live="polite"></p></div>
        ${malaga ? "" : '<p>Compiti di prova per Málaga</p>'}
      </header>
      <article class="adesso blocco" id="preparati-scheda" aria-labelledby="preparati-titolo"></article>
      <ul class="righe" id="preparati-date" aria-label="Le date che contano"></ul>
      <button class="tutti-passi" type="button" aria-expanded="false" aria-controls="preparati-elenco"></button>
      <div id="preparati-elenco" hidden></div>
      <section id="preparati-fatti"></section>
      <section class="fondo-semplice" id="preparati-fondo"></section>
      <p class="nascosto" role="status"></p>
    </div>`;
    const cerca = selettore => main.querySelector(selettore);
    const scheda = cerca("#preparati-scheda");
    const elenco = cerca("#preparati-elenco");
    const tutti = cerca(".tutti-passi");
    const richiesta = new URLSearchParams(location.search).get("passo") ||
      (location.hash.startsWith("#compito-") ? location.hash.slice(9) : "");
    const partenza = "parti";
    let lista, selezione = richiesta;

    function aggiorna() {
      const stato = Contesto.leggi();
      const aggiunti = Contesto.compitiErasmo("preparati", citta.id);
      const fasi = [...dati.preparati];
      if (aggiunti.length) fasi.push({ fase: "Aggiunti con Erasmo", compiti: aggiunti });
      lista = fasi.flatMap(fase => fase.compiti);
      const { fatte, prossimo, totale } = Checklist.stato(lista, stato.fatti);
      const mancanti = totale - fatte;
      const dataPartenza = stato.partenza || Contesto.partenzaEsempio;
      const data = `<time datetime="${esc(dataPartenza)}">${esc(Contesto.dataLunga(dataPartenza))}</time>`;
      const compito = lista.find(voce => voce.id === selezione) || prossimo || lista[0];
      if (selezione !== partenza) selezione = compito.id;

      const giorni = Contesto.giorniAllaPartenza(stato);
      const durata = `${Math.abs(giorni)} ${Math.abs(giorni) === 1 ? "giorno" : "giorni"}`;
      cerca("#preparati-giorni").innerHTML = giorni === 0 ? `Parti oggi per ${nome}`
        : giorni < 0 ? `La partenza per ${nome} era ${durata} fa`
          : `${giorni === 1 ? "Manca" : "Mancano"} ${durata} a ${nome}`;
      const contatore = cerca("#preparati-totale");
      const avanzamento = `<b>${fatte}</b> di ${totale} passi fatti`;
      if (contatore.innerHTML !== avanzamento) contatore.innerHTML = avanzamento;

      const racconto = racconti[compito.id];
      const guida = Checklist.guida(compito, citta.id);
      const extra = dettaglio(compito.id, demo) +
        (guida ? `<p><a href="${esc(guida)}">Apri la guida →</a></p>` : "") +
        (racconto ? `<blockquote><b>${esc(racconto.nome)}, ${esc(racconto.universita)}</b>
          «${esc(racconto.frase)}» ${badge}</blockquote>` : "");
      const contenuto = selezione === partenza
        ? `<p class="adesso-quando">${data} ${stato.dateEsempio ? badge : ""}</p><h2 id="preparati-titolo" tabindex="-1">Parti</h2>`
        : Checklist.scheda(compito, {
          idTitolo: "preparati-titolo", livello: 2, titolo: titolo(compito), fatto: Boolean(stato.fatti[compito.id]),
          quando: scadenza(compito, false), extra, attributo: "data-conferma-passo",
          descrizione: !malaga && compito.id === "volo" ? "Dalla tua città alla destinazione" : compito.descrizione,
        });
      if (scheda.dataset.contenuto !== contenuto) {
        scheda.innerHTML = contenuto;
        scheda.dataset.contenuto = contenuto;
      }

      const riga = voce => Checklist.riga(voce.id, titolo(voce), scadenza(voce, true), stato.fatti[voce.id], selezione);
      const traguardi = dati.preparati.flatMap(fase => fase.compiti).filter(voce =>
        voce.traguardo && !stato.fatti[voce.id] && voce.id !== selezione);
      cerca("#preparati-date").innerHTML = traguardi.slice(0, 3).map(riga).join("") +
        Checklist.riga(partenza, "Parti", data, false, selezione);
      tutti.innerHTML = `Vedi tutti i ${totale} passi <span aria-hidden="true">›</span>`;
      elenco.innerHTML = fasi.map(fase => `<section class="blocco"><h2>${esc(fase.fase)}</h2>
        <ul class="righe">${fase.compiti.map(riga).join("")}</ul></section>`).join("");
      cerca("#preparati-fatti").innerHTML = fatte ? `<div class="blocco">
        <h2>Già fatti</h2><ul class="righe">${lista.filter(voce => stato.fatti[voce.id]).map(riga).join("")}</ul></div>` : "";
      cerca("#preparati-fondo").innerHTML = mancanti ? `<div><h2>${mancanti === 1 ? "Ti manca 1 passo" : `Ti mancano ${mancanti} passi`}</h2>
        <p>Vivi si apre quando arrivi a ${nome}: i primi giorni, il gruppo e le uscite.</p></div>
        <a class="mondo-vetro" href="vivi.html">Guarda Vivi in anteprima</a>`
        : '<h2>Sei pronto a partire</h2><a class="mondo-btn mondo-primario" href="vivi.html" data-avanti="vivi">Avanti: Vivi →</a>';
    }

    main.addEventListener("click", evento => {
      const bottone = evento.target.closest("button");
      if (!bottone) return;
      if (bottone === tutti) {
        elenco.hidden = !elenco.hidden;
        tutti.setAttribute("aria-expanded", String(!elenco.hidden));
      } else if (bottone.dataset.scegliPasso) {
        selezione = bottone.dataset.scegliPasso;
        aggiorna();
        cerca("#preparati-titolo").focus();
      } else if (bottone.hasAttribute("data-conferma-passo")) {
        const id = selezione;
        if (!Contesto.leggi().fatti[id]) selezione = "";
        const fatto = Contesto.spunta(id);
        cerca("[role=status]").textContent = fatto ? "Compito segnato come fatto." : "Compito da fare.";
        cerca("#preparati-titolo").focus();
      }
    });
    addEventListener("handover:contesto", aggiorna);
    addEventListener("pageshow", evento => { if (evento.persisted) aggiorna(); });
    aggiorna();
    if (location.hash.startsWith("#compito-") && selezione === richiesta) {
      requestAnimationFrame(() => scheda.scrollIntoView());
    }
  }

  return { monta };
})();
