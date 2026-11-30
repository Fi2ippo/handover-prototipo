/* Timeline, scheda e passi di Preparati. */
const Preparati = (() => {
  const { esc, importo } = Dati;
  const nomiBrevi = {
    "test-lingua-iulm": "Test di lingua IULM", bando: "Leggi il bando", candidatura: "Invia la candidatura",
    graduatoria: "Controlla la graduatoria", borsa: "Accetta la borsa", nomina: "Nomina IULM",
    iscrizione: "Iscriviti alla UMA", volo: "Prenota il volo", "learning-agreement": "Learning Agreement",
    "test-ols": "Test di lingua online", documenti: "Controlla i documenti", casa: "Trova casa",
    assicurazione: "Assicurazione", whatsapp: "Gruppo WhatsApp", pagamenti: "Scegli come pagare", valigia: "Prepara la valigia",
  };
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
    if (!breve) formato.year = "numeric";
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
    const nomeBreve = compito => !malaga && compito.id === "iscrizione" ? "Iscriviti all’università"
      : nomiBrevi[compito.id] || titolo(compito);
    const racconti = {
      "learning-agreement": dati.racconti.preparati[0], volo: dati.racconti.preparati[1], casa: dati.racconti.casa[0],
    };
    main.innerHTML = `<div class="mondo-contenitore preparati-a3">
      <section class="preparati-intro" aria-labelledby="titolo-pagina">
        <div><h1 id="titolo-pagina">Preparati</h1><p class="preparati-giorni"></p>
          ${malaga ? "" : '<span class="preparati-prova">Compiti di prova per Málaga</span>'}</div>
        <p class="preparati-totale" aria-live="polite"></p>
      </section>
      <section class="preparati-strada" aria-labelledby="titolo-strada">
        <div class="preparati-strada-testa"><h2 id="titolo-strada">La strada fino a ${nome}</h2>
          <p>tocca un pallino per vedere quel passo</p></div>
        <div class="preparati-corridoio"></div>
      </section>
      <div class="preparati-colonne">
        <article class="preparati-scheda" id="preparati-scheda" aria-labelledby="preparati-titolo"></article>
        <section class="preparati-elenco" aria-labelledby="preparati-fase"></section>
      </div>
      <p class="nascosto" role="status"></p>
    </div>
    <section class="percorso-fondo">${Testata.fondo("Pronto a partire?",
      `Quando arrivi a ${citta.nome}, qui trovi i primi giorni, il gruppo e le uscite.`,
      { etichetta: "Avanti: Vivi →", href: "vivi.html", tappa: "vivi" })}</section>`;
    const cerca = selettore => main.querySelector(selettore);
    const corridoio = cerca(".preparati-corridoio");
    const scheda = cerca(".preparati-scheda");
    const elenco = cerca(".preparati-elenco");
    const giorni = cerca(".preparati-giorni");
    const totale = cerca(".preparati-totale");
    const annuncio = cerca("[role=status]");
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)");
    const richiesta = new URLSearchParams(location.search).get("passo") ||
      (location.hash.startsWith("#compito-") ? location.hash.slice(9) : "");
    const contenuti = new WeakMap();
    let gruppi, lista, selezione = richiesta, ultimo, animazione;

    function scrivi(elemento, html) {
      if (contenuti.get(elemento) === html) return;
      contenuti.set(elemento, html);
      elemento.innerHTML = html;
    }

    function statoVisivo(compito, fatti) {
      return `${compito.id === selezione ? " selezionato" : ""}${fatti[compito.id] ? " completato" : ""}`;
    }

    function pallino(fatto) {
      return `<span class="preparati-punto" aria-hidden="true">${fatto ? "✓" : ""}</span>`;
    }

    function strada(stato) {
      const partenza = stato.partenza || Contesto.partenzaEsempio;
      return gruppi.map(gruppo => `<div class="preparati-tratto${gruppo.compiti.some(compito => compito.id === selezione) ? " tratto-attivo" : ""}"
        style="--numero-passi:${gruppo.compiti.length}">
        <button class="preparati-tratto-titolo" type="button" data-fase="${gruppo.indice}">
          <b>${esc(gruppo.fase)}</b>${gruppo.mesi ? `<span>${esc(gruppo.mesi)}</span>` : ""}
        </button>
        <ol class="preparati-pallini" aria-label="${esc(gruppo.fase)}">${gruppo.compiti.map(compito => {
          const attivo = compito.id === selezione;
          const fatto = Boolean(stato.fatti[compito.id]);
          return `<li><button class="preparati-pallino${statoVisivo(compito, stato.fatti)}" type="button"
            data-pallino data-scegli-passo="${esc(compito.id)}" aria-controls="preparati-scheda" aria-pressed="${attivo}"
            aria-label="${esc(`Passo ${compito.numero} di ${lista.length}: ${titolo(compito)}, ${fatto ? "fatto" : "da fare"}`)}"
            tabindex="${attivo ? 0 : -1}">${pallino(fatto)}
            ${attivo ? `<span class="preparati-pillola" aria-hidden="true">${esc(nomeBreve(compito))}</span>` : ""}</button></li>`;
        }).join("")}</ol>
      </div>`).join("") + `<div class="preparati-arrivo">
        <span aria-hidden="true">✈</span><b>${nome}</b>
        <time datetime="${esc(partenza)}">${esc(Contesto.dataLunga(partenza))}</time>${stato.dateEsempio ? badge : ""}
      </div>`;
    }

    function dettaglioCompito(compito, stato, prossimo) {
      const fatto = Boolean(stato.fatti[compito.id]);
      const fascia = fatto ? "Fatto" : prossimo?.id === compito.id ? "Adesso" : "Più avanti";
      const testo = !malaga && compito.id === "volo" ? "dalla tua città alla destinazione" : compito.descrizione;
      const guida = Checklist.guida(compito, citta.id);
      const racconto = racconti[compito.id];
      const limite = scadenza(compito);
      return `<div id="compito-${esc(compito.id)}">
        <p class="preparati-stato" data-stato="${fascia}">${fascia} · passo ${compito.numero} di ${lista.length}</p>
        <h2 id="preparati-titolo" tabindex="-1">${esc(titolo(compito))}</h2>
        ${testo ? `<p class="preparati-descrizione">${esc(testo[0].toLocaleUpperCase("it") + testo.slice(1))}</p>` : ""}
        ${compito.passi?.length ? `<ul class="preparati-microazioni" aria-label="Passi del compito">${compito.passi.map((passo, indice) =>
          `<li><label><input type="checkbox" data-microazione="${indice}"${stato.passiPreparati[compito.id]?.includes(indice) ? " checked" : ""}>
            <span>${esc(passo)}</span></label></li>`).join("")}</ul>` : ""}
        ${dettaglio(compito.id, demo)}
        ${guida ? `<a class="preparati-guida" href="${esc(guida)}">Apri la guida →</a>` : ""}
        <div class="preparati-azioni">
          <button class="preparati-fatto" type="button" data-conferma-passo aria-pressed="${fatto}">${fatto ? "Fatto ✓" : "Fatto"}</button>
          <div class="preparati-meta">${limite}${compito.fonte ? `<small>${esc(compito.fonte)}</small>` : ""}${limite ? badge : ""}</div>
          <div class="preparati-frecce">
            <button type="button" data-salta="-1" aria-label="Passo precedente"${compito.numero === 1 ? " disabled" : ""}>‹</button>
            <button type="button" data-salta="1" aria-label="Passo successivo"${compito.numero === lista.length ? " disabled" : ""}>›</button>
          </div>
        </div>
        ${racconto ? `<figure class="preparati-racconto"><blockquote><b>${esc(racconto.nome)}, ${esc(racconto.universita)}:</b>
          «${esc(racconto.frase)}» ${badge}</blockquote></figure>` : ""}
      </div>`;
    }

    function tratto(gruppo, fatti) {
      const dopo = gruppi[gruppo.indice + 1];
      const mese = dopo?.mesi?.split(" – ")[0];
      const { fatte, totale } = Checklist.stato(gruppo.compiti, fatti);
      return `<div class="preparati-elenco-testa"><h2 id="preparati-fase">${esc(gruppo.fase)}</h2><p>${fatte} di ${totale} fatte</p></div>
        <ol>${gruppo.compiti.map(compito => `<li><button class="preparati-riga${statoVisivo(compito, fatti)}" type="button"
          data-riga data-scegli-passo="${esc(compito.id)}" aria-pressed="${compito.id === selezione}"
          aria-label="${esc(`${titolo(compito)}, ${fatti[compito.id] ? "fatto" : "da fare"}`)}">
          ${pallino(fatti[compito.id])}<span>${esc(nomeBreve(compito))}</span>${scadenza(compito, true)}</button></li>`).join("")}</ol>
        ${dopo ? `<button class="preparati-poi" data-scegli-passo="${esc(dopo.compiti[0].id)}" type="button"><span>Poi</span>
          <b>${esc(dopo.fase)} · ${dopo.compiti.length} passi${mese ? " da " + esc(mese) : ""}</b><span aria-hidden="true">›</span></button>` : ""}`;
    }

    function mostraPallino() {
      const attivo = corridoio.querySelector("[data-pallino].selezionato");
      if (!attivo || corridoio.scrollWidth <= corridoio.clientWidth) return;
      const cornice = corridoio.getBoundingClientRect();
      const punto = attivo.getBoundingClientRect();
      if (punto.left >= cornice.left + 8 && punto.right <= cornice.right - 8) return;
      const riquadro = attivo.closest(".preparati-tratto").getBoundingClientRect();
      const spostamento = riquadro.width <= cornice.width ? riquadro.left - cornice.left
        : punto.left - cornice.left - cornice.width / 2;
      corridoio.scrollLeft += spostamento;
    }

    function aggiorna() {
      const stato = Contesto.leggi();
      const aggiunti = Contesto.compitiErasmo("preparati", citta.id);
      const fasi = aggiunti.length ? [...dati.preparati, { fase: "Aggiunti con Erasmo", compiti: aggiunti }] : dati.preparati;
      lista = [];
      gruppi = fasi.map((gruppo, indice) => ({
        ...gruppo, indice, compiti: gruppo.compiti.map(compito => {
          const voce = { ...compito, numero: lista.length + 1, gruppo: indice };
          lista.push(voce);
          return voce;
        }),
      }));
      const { fatte, prossimo } = Checklist.stato(lista, stato.fatti);
      const compito = lista.find(voce => voce.id === selezione) || prossimo || lista[0];
      selezione = compito.id;
      const mancanti = Contesto.giorniAllaPartenza(stato);
      const durata = `<b>${Math.abs(mancanti)} ${Math.abs(mancanti) === 1 ? "giorno" : "giorni"}</b>`;
      scrivi(giorni, mancanti === 0 ? `Parti oggi per ${nome}.`
        : mancanti < 0 ? `La partenza per ${nome} era ${durata} fa.`
          : `${mancanti === 1 ? "Manca" : "Mancano"} ${durata} a ${nome}.`);
      scrivi(totale, `<b>${fatte}</b> di ${lista.length} fatte`);

      const fuoco = document.activeElement;
      const controlli = fuoco.dataset;
      const scorrimento = corridoio.scrollLeft;
      scrivi(corridoio, strada(stato));
      corridoio.scrollLeft = scorrimento;
      scrivi(scheda, dettaglioCompito(compito, stato, prossimo));
      scrivi(elenco, tratto(gruppi[compito.gruppo], stato.fatti));
      if (!fuoco.isConnected) {
        let prossimoFuoco;
        if ("pallino" in controlli) prossimoFuoco = cerca("[data-pallino].selezionato");
        else if ("riga" in controlli || "scegliPasso" in controlli) prossimoFuoco = cerca("[data-riga].selezionato");
        else if ("fase" in controlli) prossimoFuoco = cerca(".tratto-attivo [data-fase]");
        else if ("microazione" in controlli) prossimoFuoco = cerca(`[data-microazione="${controlli.microazione}"]`);
        else if ("confermaPasso" in controlli) prossimoFuoco = cerca("[data-conferma-passo]");
        else if ("salta" in controlli) prossimoFuoco = cerca(`[data-salta="${controlli.salta}"]:enabled`) || cerca("[data-salta]:enabled");
        prossimoFuoco?.focus({ preventScroll: true });
      }
      if (ultimo !== selezione) {
        mostraPallino();
        if (ultimo && !ridotto.matches) {
          animazione?.cancel();
          animazione = scheda.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
        }
        ultimo = selezione;
      }
    }

    function seleziona(id) {
      if (!id || id === selezione) return;
      selezione = id;
      aggiorna();
    }

    main.addEventListener("click", evento => {
      const bottone = evento.target.closest("button");
      if (!bottone) return;
      const { scegliPasso, fase, salta } = bottone.dataset;
      const indice = lista.findIndex(compito => compito.id === selezione);
      if (scegliPasso) seleziona(scegliPasso);
      else if (fase !== undefined) {
        const compiti = gruppi[Number(fase)].compiti;
        const { prossimo } = Checklist.stato(compiti, Contesto.leggi().fatti);
        seleziona((prossimo || compiti[0]).id);
      } else if (salta) seleziona(lista[indice + Number(salta)]?.id);
      else if (bottone.hasAttribute("data-conferma-passo")) {
        const id = selezione;
        const { fatti } = Contesto.leggi();
        if (!fatti[id]) {
          const successivo = [...lista.slice(indice + 1), ...lista.slice(0, indice)].find(voce => !fatti[voce.id]);
          selezione = successivo?.id || id;
        }
        const fatto = Contesto.spunta(id);
        annuncio.textContent = fatto ? "Compito segnato come fatto." : "Compito da fare.";
      }
    });
    corridoio.addEventListener("keydown", evento => {
      if (!evento.target.matches("[data-pallino]") || !["ArrowLeft", "ArrowRight"].includes(evento.key)) return;
      evento.preventDefault();
      const indice = lista.findIndex(compito => compito.id === selezione);
      seleziona(lista[indice + (evento.key === "ArrowRight" ? 1 : -1)]?.id);
      cerca("[data-pallino].selezionato").focus({ preventScroll: true });
    });
    scheda.addEventListener("change", evento => {
      const casella = evento.target.closest("[data-microazione]");
      if (casella) Contesto.spuntaPassoPreparati(selezione, Number(casella.dataset.microazione), casella.checked);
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
