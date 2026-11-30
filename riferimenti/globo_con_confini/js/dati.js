/* Formati, attribuzioni e stati condivisi da anteprima e pagina città. */
const Dati = (() => {
  const mancante = "Dato non ancora disponibile";
  const stati = {
    official: "Ufficiale",
    verified: "Verificato",
    estimated: "Stima",
    experience_based: "Racconti",
    unverified: "Da verificare",
    unavailable: mancante,
  };
  const mesi = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  const nomiMesi = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto",
    "Settembre", "Ottobre", "Novembre", "Dicembre"];
  const nomiLingue = new Intl.DisplayNames(["it"], { type: "language", fallback: "code" });
  const formatoNumero = new Intl.NumberFormat("it-IT");
  const esc = (valore) => String(valore ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nomeMese = (mese) => nomiMesi[mesi.indexOf(mese)];
  const periodoEche = "Elenco aggiornato al 24/09/2026";
  const testoNonApprofondita = "Questa città non è ancora stata approfondita";

  function urlSicuro(valore) {
    try {
      const url = new URL(valore);
      if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    } catch (_) {}
    return "";
  }

  function fonte(registro, id) {
    const voce = registro?.get(id);
    if (!voce) return "";
    const url = urlSicuro(voce.url);
    return url ? `<a href="${esc(url)}">${esc(voce.nome)}</a>` : esc(voce.nome);
  }

  function metadati(dato, registro, compatto = false) {
    if (!dato || dato.verification_status === "unavailable") return "";
    const stato = stati[dato.verification_status];
    const voce = registro?.get(dato.source_id);
    const periodo = dato.reference_period ?? dato.periodo;
    if (compatto && voce) {
      const titolo = [voce.nome, periodo && !voce.nome.toLowerCase().includes(periodo.toLowerCase()) ? periodo : ""]
        .filter(Boolean).join(" · ");
      const url = urlSicuro(voce.url);
      const link = url ? `<a href="${esc(url)}" title="${esc(titolo)}" aria-label="${esc(titolo)}">Fonte</a>` : esc(titolo);
      return `<span class="fonte-dato">${[stato, link].filter(Boolean).join(" · ")}</span>`;
    }
    const periodoVisibile = periodo && !voce?.nome.toLowerCase().includes(periodo.toLowerCase()) ? periodo : "";
    return `<span class="fonte-dato">${[stato, fonte(registro, dato.source_id), esc(periodoVisibile)].filter(Boolean).join(" · ")}</span>`;
  }

  function misura(dato) {
    if (dato?.value == null || dato.verification_status === "unavailable") return mancante;
    if (!dato.unit) return typeof dato.value === "number" ? formatoNumero.format(dato.value) : dato.value;
    const [unita, periodo] = dato.unit.split("/");
    const valuta = unita === "EUR" ? "€" : unita;
    const valore = typeof dato.value === "number" ? formatoNumero.format(dato.value) : dato.value;
    return [valore, valuta, periodo ? "/ " + periodo : ""].filter(Boolean).join(" ");
  }

  function conteggio(citta, registro, compatto) {
    if (citta.universita == null) return mancante;
    return esc(formatoNumero.format(citta.universita)) + metadati({
      verification_status: "estimated", source_id: "eche_2026", reference_period: periodoEche,
    }, registro, compatto);
  }

  function lingue(citta) {
    if (!citta.lingue?.length) return mancante;
    const nomi = citta.lingue.map((codice) => nomiLingue.of(codice.split("-")[0]));
    return [...new Set(nomi)].join(", ");
  }

  function oraLocale(fuso) {
    if (!fuso) return mancante;
    return new Intl.DateTimeFormat("it-IT", { timeZone: fuso, hour: "2-digit", minute: "2-digit" }).format();
  }

  function invernoEstate(clima, registro, compatto) {
    if (!clima) return `<p>${mancante}.</p>`;
    const stagioni = [
      ["Inverno", clima.medie_stagionali_c?.inverno_dic_feb],
      ["Primavera", clima.medie_stagionali_c?.primavera_mar_mag],
      ["Estate", clima.medie_stagionali_c?.estate_giu_ago],
      ["Autunno", clima.medie_stagionali_c?.autunno_set_nov],
    ];
    const righe = stagioni.filter(([, valore]) => valore != null).map(([nome, valore]) =>
      `${nome} ${formatoNumero.format(valore)} °C`);
    const testo = righe.length ? righe.join(" · ") : "Medie stagionali: " + mancante.toLowerCase();
    return `<p>${esc(testo)}.</p><p class="grigio">Stazione ${esc(clima.stazione)}.</p>${metadati(clima, registro, compatto)}`;
  }

  function valigia(clima, registro, compatto) {
    const consigli = clima?.consigli_valigia;
    if (!consigli?.testi?.length) return `<p>${mancante}.</p>`;
    return `<ul class="consigli">${consigli.testi.map(testo => `<li>${esc(testo)}</li>`).join("")}</ul>
      ${metadati({ ...consigli, periodo: clima.periodo }, registro, compatto)}`;
  }

  return {
    mancante, stati, mesi, nomeMese, periodoEche, testoNonApprofondita, esc, urlSicuro, fonte, metadati,
    misura, conteggio, lingue, oraLocale, invernoEstate, valigia, formatoNumero,
  };
})();
