/* City Preview accanto al globo. I collegamenti restano disponibili durante il caricamento. */
const Anteprima = (() => {
  const $ = (id) => document.getElementById(id);
  const { esc, mancante, metadati, formatoNumero } = Dati;
  const datoAssente = "Dato non disponibile";
  const pannello = $("scelta");
  const pulsante = $("ant-piu");
  const contenuto = $("ant-contenuto");
  const dettaglio = $("ant-dettagli");
  const corpo = $("ant-dettagli-corpo");
  let selezione = 0;

  const icone = {
    clima: '<path d="M8 10a4.5 4.5 0 0 1 8.5 2M12 2v2m7 .7-1.6 1.6M22 11h-2M5 5l1.5 1.5"/><path d="M6 21a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.3-.7A4.4 4.4 0 0 1 17.4 21Z"/>',
    inverno: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m-6 16 3-3 3 3M4.5 10.5l4-1-1-4m9 13  -1-4 4-1m-15 0 4 1-1 4m9-13-1 4 4 1"/>',
    primavera: '<path d="M12 21v-5m0 2C12 9 8 6 3 6c0 6 3 9 8.8 9M12 15c0-7 2.5-12 9-12 0 7-3 10-8.8 10"/>',
    estate: '<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    autunno: '<path d="M12 22v-5m0-15 2 3 2-.5-.3 5L19 8l.2 2 2.8-.4-1.2 4 1 .9-4.8 3L18 18H6l.9-1.8-4.7-3 .9-.8L2 9.6l2.8.4L5 8l3.3 1.5L8 4.5 10 5z"/>',
    trasporti: '<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 11h16M7 19l-2 3m12-3 2 3"/><path d="M8 15h.01M16 15h.01" stroke-width="2.8"/>',
    quartieri: '<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    vita: '<circle cx="8" cy="8" r="2.8"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20v-2a5.5 5.5 0 0 1 11 0v2m2-6a4.5 4.5 0 0 1 7 4v2"/>',
  };
  const icona = (nome) => `<svg class="ant-icona" viewBox="0 0 24 24" aria-hidden="true">${icone[nome]}</svg>`;

  function affitto(dato, registro, attesa = false) {
    const etichetta = '<span class="ant-num-et">Affitto di una stanza</span>';
    const valore = Dati.misura(dato);
    if (valore === mancante) {
      return etichetta + `<p class="ant-num-cosa ant-mancante">${attesa ? "Caricamento…" : datoAssente}</p>`;
    }
    const [importo, periodo] = valore.split(" / ");
    const indicazioni = [esc(dato.measure), metadati(dato, registro, true)].filter(Boolean).join(" · ");
    return etichetta + `<p class="ant-importo">${esc(importo)}${periodo ? ` <small>/${esc(periodo)}</small>` : ""}</p>
      <p class="ant-num-cosa">${indicazioni}</p>`;
  }

  function spese(dato, registro) {
    const valore = Dati.misura(dato);
    return valore === mancante ? `<strong>${datoAssente.toLowerCase()}</strong>`
      : `<strong>${esc(valore)}</strong> ${metadati(dato, registro, true)}`;
  }

  function clima(dato, registro) {
    const medie = dato?.medie_stagionali_c;
    const stagioni = [
      ["Inverno", "inverno", medie?.inverno_dic_feb],
      ["Primavera", "primavera", medie?.primavera_mar_mag],
      ["Estate", "estate", medie?.estate_giu_ago],
      ["Autunno", "autunno", medie?.autunno_set_nov],
    ];
    const haMedie = dato?.verification_status !== "unavailable" && stagioni.some(([, , media]) => Number.isFinite(media));
    const riquadri = haMedie ? `<ul class="ant-stagioni">
      ${stagioni.map(([nome, simbolo, media]) => `<li class="ant-stagione">
        ${icona(simbolo)}<span><span class="ant-stagione-nome">${nome}</span>
        ${Number.isFinite(media)
          ? `<strong>${formatoNumero.format(media)} °C</strong>`
          : `<strong><span aria-hidden="true">—</span><span class="nascosto">${datoAssente}</span></strong>`}</span>
      </li>`).join("")}
      </ul>` : `<p class="ant-mancante">${datoAssente}</p>`;
    return `<section class="ant-clima">
      <div class="ant-clima-testa">${icona("clima")}<h3>Clima</h3>${haMedie ? metadati(dato, registro, true) : ""}</div>
      ${riquadri}
    </section>`;
  }

  function riga(simbolo, titolo, dato, registro) {
    const valore = dato?.verification_status === "unavailable" ? null : dato?.value;
    const testo = Array.isArray(valore) ? valore.join(" · ") : valore;
    return `<div class="ant-riga">
      <dt>${icona(simbolo)}<span>${titolo}</span></dt>
      <dd>${testo ? esc(testo) + metadati(dato, registro, true) : `<span class="ant-mancante">${datoAssente}</span>`}</dd>
    </div>`;
  }

  function dettagli(scheda, registro) {
    const trasporti = scheda?.trasporti;
    const fonteTrasporti = [trasporti, trasporti?.abbonamento_mensile, trasporti?.agevolazione_studenti]
      .find(dato => dato?.source_id && dato.verification_status !== "unavailable");
    const mezzi = trasporti?.mezzi ?? trasporti?.ente?.replace(/\s*;\s*/g, " · ");
    return clima(scheda?.clima, registro) + `<dl class="ant-righe">
      ${riga("trasporti", "Trasporti", { ...fonteTrasporti, value: mezzi }, registro)}
      ${riga("quartieri", "Quartieri studenti", scheda?.quartieri_studenti, registro)}
      ${riga("vita", "Vita Erasmus", scheda?.vita_erasmus, registro)}
    </dl>`;
  }

  function espandi(aperta) {
    pulsante.setAttribute("aria-expanded", String(aperta));
    dettaglio.inert = !aperta;
    pannello.classList.toggle("aperta", aperta);
  }

  async function mostra(citta) {
    const attuale = ++selezione;
    espandi(false);
    contenuto.scrollTop = 0;
    $("scelta-paese").textContent = citta.paese;
    $("scelta-nome").textContent = citta.nome;
    $("scelta-valuta").textContent = citta.valuta ?? datoAssente;
    $("ant-piu-testo").textContent = "Di più su " + citta.nome;
    $("ant-numeri").innerHTML = affitto(null, null, citta.approfondita);
    $("ant-spese").innerHTML = spese();
    $("ant-universita").innerHTML = Dati.conteggio(citta, null, true);

    function mostraLingue(linguaLocale) {
      const singola = linguaLocale || citta.lingue?.length === 1;
      $("ant-etichetta-lingue").textContent = singola ? "Lingua" : "Lingue";
      $("ant-etichetta-lingue").title = linguaLocale ? "Lingua della città" : "Lingue del Paese";
      $("scelta-lingua").textContent = linguaLocale || Dati.lingue(citta);
    }
    mostraLingue();
    corpo.innerHTML = dettagli();

    const [esitoScheda, esitoFonti] = await Promise.allSettled([Contesto.scheda(citta), Contesto.fonti()]);
    if (attuale !== selezione) return;
    const scheda = esitoScheda.value;
    const registro = esitoFonti.value;
    mostraLingue(scheda?.indicatori?.lingua_locale);
    $("ant-universita").innerHTML = Dati.conteggio(citta, registro, true);
    $("ant-numeri").innerHTML = affitto(scheda?.costi?.affitto_stanza_condivisa, registro);
    $("ant-spese").innerHTML = spese(scheda?.costi?.costo_vita_senza_affitto, registro);
    corpo.innerHTML = dettagli(scheda, registro);
  }

  pulsante.addEventListener("click", () => espandi(pulsante.getAttribute("aria-expanded") !== "true"));

  function nascondi() {
    selezione++;
  }

  return { mostra, nascondi };
})();
