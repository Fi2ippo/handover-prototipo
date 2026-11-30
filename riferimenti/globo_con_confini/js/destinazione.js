/* La città riunisce dati, racconti e accesso al percorso guidato. */
(async function () {
  const box = document.getElementById("contenuto");
  const { esc, mancante, metadati } = Dati;
  const parametri = new URLSearchParams(location.search);
  const contesto = Contesto.leggi();
  const id = Contesto.cittaCorrente();

  let catalogo;
  try { catalogo = await Contesto.destinazioni(); }
  catch (_) {
    box.innerHTML = '<p class="dest-errore">Non riesco a leggere le destinazioni. <a href="index.html">Torna alla ricerca</a>.</p>';
    return;
  }
  Contesto.mostra(document.getElementById("contesto"), catalogo);
  const d = catalogo.find(x => x.id === id);
  if (!d) {
    box.innerHTML = '<p class="dest-errore">Questa destinazione non è disponibile. <a href="index.html">Torna alla ricerca</a>.</p>';
    return;
  }

  document.title = "HANDOVER · " + d.nome;
  const mia = contesto.citta === d.id;
  const idUrl = encodeURIComponent(d.id);
  const raccontiUrl = "racconti.html?citta=" + idUrl;
  const risposte = mia ? [
    contesto.periodo, (contesto.origine || "").replace(" — ", " · "), contesto.casa === "No, devo trovarla" ? "Cerco casa" : contesto.casa,
  ].filter(Boolean) : [];

  box.innerHTML = `
    <div class="testa-pag testa-destinazione">
      <div>
        <p class="kicker">${esc(d.paese)}</p>
        <h1 class="h1">${esc(d.nome)}</h1>
        <div class="pillole" id="azione-citta"></div>
      </div>
    </div>

    <dl class="essenziale essenziale-citta">
      <div><dt>Università con Carta Erasmus</dt><dd id="numero-universita">${Dati.conteggio(d)}</dd></div>
      <div><dt id="etichetta-lingue">Lingue del paese</dt><dd id="lingue-citta">${esc(Dati.lingue(d))}</dd></div>
      <div><dt>Valuta</dt><dd>${esc(d.valuta ?? mancante)}</dd></div>
      <div><dt>Ora locale</dt><dd><time id="ora-citta">${esc(Dati.oraLocale(d.fuso))}</time></dd></div>
      <div><dt>Paese</dt><dd>${esc(d.paese)}</dd></div>
    </dl>
    <p id="stato-citta" class="grigio"${d.approfondita ? " hidden" : ""}>${Dati.testoNonApprofondita}</p>

    <section id="racconti" class="sezione" aria-labelledby="t-racconti">
      <div class="sezione-testa"><h2 class="h2" id="t-racconti">Chi c'è già stato</h2>
        <a class="vai" href="${raccontiUrl}">Tutti i racconti →</a></div>
      <div id="racconti-citta"></div>
    </section>
    <section id="dati-citta" class="sezione" aria-label="Dati della città" hidden></section>
    ${d.id === "es-malaga" ? `<section class="sezione due" aria-label="Casa e guida">
      <a class="scheda nera blocco" href="casa.html?citta=${idUrl}">
        <span class="etichetta">Casa a ${esc(d.nome)}</span>
        <span class="numero">Zone e affitti</span>
        <span class="grigio">Dove abitare, quanto si paga, quando cercare.</span>
        <span class="vai">Apri la guida alla casa →</span>
      </a>
      <div class="scheda">
        <div class="sezione-testa"><span class="etichetta">Guida della città</span><span class="prova">In arrivo</span></div>
        <ol class="capitoli"><li>La prima settimana</li><li>Muoversi in città</li><li>Soldi e conto</li><li>Università e lezioni</li><li>Vita da studente</li></ol>
      </div>
    </section>` : ""}
  `;

  function aggiornaAzione() {
    const azione = document.getElementById("azione-citta");
    if (!mia) {
      azione.innerHTML = `<a class="pillola nera" href="index.html?citta=${idUrl}&amp;percorso=1">Inizia il tuo Erasmus a ${esc(d.nome)} →</a>
        <span class="grigio invito-citta">Tre domande, nessun account</span>`;
      return;
    }
    const s = Checklist.stato(Contesto.leggi(), d.nome);
    azione.innerHTML = risposte.map(x => `<span class="pillola">${esc(x)}</span>`).join("") +
      `<a class="pillola nera" href="mio-erasmus.html">Il mio Erasmus · ${s.fatte} di ${s.totale} →</a>`;
  }

  aggiornaAzione();
  const orologio = document.getElementById("ora-citta");
  setInterval(() => { orologio.textContent = Dati.oraLocale(d.fuso); }, 1000);

  const visualizzaMisura = (titolo, dato, registro, descrizione) => `<div class="dato-citta">
    <h3 class="etichetta">${titolo}</h3>
    <p class="valore-dato">${esc(Dati.misura(dato))}</p>
    ${dato?.value != null && dato.verification_status !== "unavailable" ? `
      ${descrizione ? `<p class="grigio">${esc(descrizione)}</p>` : ""}
      ${metadati(dato, registro)}` : ""}
  </div>`;

  function tabellaClima(clima, registro) {
    const grandezze = [
      ["Media (°C)", clima.temperatura_media_c],
      ["Massima media (°C)", clima.temperatura_massima_c],
      ["Minima media (°C)", clima.temperatura_minima_c],
      ["Precipitazioni (mm)", clima.precipitazione_mm],
    ];
    return `<details class="dati-mensili">
      <summary>Dati mese per mese</summary>
      ${metadati(clima, registro)}
      <table class="tabella-clima">
        <thead><tr><th scope="col">Mese</th>${grandezze.map(([titolo]) => `<th scope="col">${titolo}</th>`).join("")}</tr></thead>
        <tbody>${Dati.mesi.map(mese => `<tr><th scope="row">${Dati.nomeMese(mese)}</th>
          ${grandezze.map(([, valori]) => `<td>${valori?.[mese] == null
            ? mancante : Dati.formatoNumero.format(valori[mese])}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </details>`;
  }

  function elencoUniversita(universita, registro) {
    const ufficiali = universita.filter(u => u.verification_status === "official");
    const elenco = (voci, ufficiale) => `<ul class="lista-universita">${voci.map(u => {
      const url = Dati.urlSicuro(u.sito);
      const nome = url ? `<a href="${esc(url)}">${esc(u.nome_legale)}</a>`
        : `${esc(u.nome_legale)} <span class="grigio">· Sito non riportato</span>`;
      return `<li>${nome}${u.erasmus_code ? `<span class="codice-erasmus">${esc(u.erasmus_code)}</span>` : ""}
        ${ufficiale ? "" : metadati(u, registro)}</li>`;
    }).join("")}</ul>`;

    if (ufficiali.length) return `
      <h2 class="h2">Università con Carta Erasmus <span class="sottotitolo-dato">(elenco ufficiale UE)</span></h2>
      ${metadati({ verification_status: "official", source_id: ufficiali[0].source_id,
        reference_period: Dati.periodoEche }, registro)}
      <p class="grigio">La classificazione degli istituti è una stima basata sul nome. Verifica gli accordi con la tua università.</p>
      ${elenco(ufficiali, true)}`;
    return `<h2 class="h2">Università con Carta Erasmus</h2><p>${mancante}.</p>
      ${universita.length ? '<h3 class="etichetta">Elenco redazionale da verificare</h3>' + elenco(universita, false) : ""}`;
  }

  async function mostraDati() {
    const [esitoScheda, esitoRegistro] = await Promise.allSettled([Contesto.scheda(d), Contesto.fonti()]);
    const scheda = esitoScheda.value;
    const registro = esitoRegistro.value;
    document.getElementById("numero-universita").innerHTML = Dati.conteggio(d, registro, true);
    const blocco = document.getElementById("dati-citta");
    if (!d.approfondita) {
      if (scheda?.universita.length && registro) {
        blocco.innerHTML = '<section class="scheda" id="universita">' + elencoUniversita(scheda.universita, registro) + '</section>';
        blocco.hidden = false;
      }
      return;
    }
    if (!scheda || !registro) {
      const stato = document.getElementById("stato-citta");
      stato.textContent = "Al momento la scheda della città non si carica.";
      stato.hidden = false;
      return;
    }
    const { clima, costi, trasporti, universita, indicatori } = scheda;
    if (indicatori?.lingua_locale) {
      document.getElementById("etichetta-lingue").textContent = "Lingua della città";
      document.getElementById("lingue-citta").textContent = indicatori.lingua_locale;
    }
    const affitto = costi.affitto_stanza_condivisa;
    const confronto = indicatori?.affitto_stanza_rispetto_a_malaga;
    const inverno = indicatori?.inverno?.valore;
    blocco.innerHTML = `
      <div class="due dati-pratici">
        <section class="scheda">
          <h2 class="h2">Costo della vita</h2>
          ${visualizzaMisura("Affitto di una stanza", affitto, registro, "Prezzo richiesto per una stanza in appartamento condiviso.")}
          ${confronto && d.id !== "es-malaga" ? `<p class="grigio">Rispetto a Málaga: ${esc(confronto)}.</p>` : ""}
          ${visualizzaMisura("Per vivere, senza affitto", costi.costo_vita_senza_affitto, registro)}
        </section>
        <section class="scheda">
          <h2 class="h2">Trasporti</h2>
          ${trasporti ? `<p class="grigio">${esc(trasporti.ente)}</p>
            ${visualizzaMisura("Abbonamento mensile", trasporti.abbonamento_mensile, registro, trasporti.abbonamento_mensile?.measure)}
            ${visualizzaMisura("Agevolazione studenti", trasporti.agevolazione_studenti, registro)}
            <p class="grigio"><b>Requisiti</b> · ${esc(trasporti.requisiti ?? mancante)}</p>
            <p class="grigio"><b>Per gli Erasmus</b> · ${esc(trasporti.valida_per_erasmus ?? mancante)}</p>` : `<p>${mancante}.</p>`}
        </section>
      </div>
      <div class="due dati-pratici sezione">
        <section class="scheda">
          <h2 class="h2">Clima</h2>
          ${inverno ? `<p>Inverno ${esc(inverno)}.</p>` : ""}
          ${Dati.invernoEstate(clima, registro)}
          ${clima ? tabellaClima(clima, registro) : ""}
        </section>
        <section class="scheda">
          <h2 class="h2">Cosa mettere in valigia</h2>
          ${Dati.valigia(clima, registro)}
        </section>
      </div>
      <section class="scheda sezione" id="universita">${elencoUniversita(universita, registro)}</section>
    `;
    blocco.hidden = false;
  }

  await Promise.all([
    mostraDati(),
    Racconti.disegna(document.getElementById("racconti-citta"), d.id, { max: 4, dopo: aggiornaAzione })
      .then(risultato => { if (parametri.has("racconto")) risultato.apri(parametri.get("racconto")); }),
  ]);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
