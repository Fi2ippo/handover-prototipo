/* Formati, attribuzioni e stati condivisi da anteprima e pagina città. */
const Dati = (() => {
  const mancante = "Dato non ancora disponibile";
  const stati = {
    official: "ufficiale",
    verified: "verificato",
    estimated: "stima",
    experience_based: "racconti",
    unverified: "da verificare",
    unavailable: mancante,
  };
  const mesi = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  const nomiMesi = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto",
    "Settembre", "Ottobre", "Novembre", "Dicembre"];
  const formatoNumero = new Intl.NumberFormat("it-IT");
  const formatoIntero = new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 0 });
  const euroInteri = valore => formatoIntero.format(valore) + " €";
  const gradiInteri = valore => formatoIntero.format(valore).replace("-", "−");
  const esc = (valore) => String(valore ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nomeMese = (mese) => nomiMesi[mesi.indexOf(mese)];
  const periodoEche = "Elenco aggiornato al 24/09/2026";

  function medieStagionali(clima) {
    const { temperatura_massima_c: massime, temperatura_minima_c: minime } = clima;
    const stagioni = {
      inverno: ["dic", "gen", "feb"],
      primavera: ["mar", "apr", "mag"],
      estate: ["giu", "lug", "ago"],
      autunno: ["set", "ott", "nov"],
    };
    const medie = {};
    for (const [stagione, mesi] of Object.entries(stagioni)) {
      const temperature = mesi.flatMap(mese => [massime?.[mese], minime?.[mese]]);
      if (temperature.every(Number.isFinite)) {
        medie[stagione] = temperature.reduce((somma, valore) => somma + valore, 0) / temperature.length;
      }
    }
    return medie;
  }

  function urlSicuro(valore) {
    try {
      const url = new URL(valore);
      if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    } catch (_) {}
    return "";
  }

  function metadati(dato, registro, { nomeFonte = false } = {}) {
    if (!dato || dato.verification_status === "unavailable") return "";
    const stato = stati[dato.verification_status];
    const voce = dato.fonte ?? registro?.get(dato.source_id);
    const periodo = dato.reference_period ?? dato.periodo;
    const consultazione = dato.consultata ?? voce?.consultata;
    const riferimento = periodo ?? (consultazione ? "Consultata il " + consultazione : "");
    const titolo = [voce?.nome, riferimento && !voce?.nome?.toLowerCase().includes(riferimento.toLowerCase()) ? riferimento : ""]
      .filter(Boolean).join(" · ");
    const url = urlSicuro(voce?.url);
    const etichetta = nomeFonte && voce?.nome ? esc(voce.nome) : "Fonte";
    const fonte = url ? `<a href="${esc(url)}" title="${esc(titolo)}" aria-label="${esc(titolo)}">${etichetta}</a>` : esc(titolo);
    return stato || fonte ? `<small class="ant-num-cosa">${[stato, fonte].filter(Boolean).join(" · ")}</small>` : "";
  }

  function misura(dato) {
    if (dato?.value == null || dato.verification_status === "unavailable") return mancante;
    if (!dato.unit) return typeof dato.value === "number" ? formatoNumero.format(dato.value) : dato.value;
    const [unita, periodo] = dato.unit.split("/");
    const valuta = unita === "EUR" ? "€" : unita;
    const valore = typeof dato.value === "number" ? formatoNumero.format(dato.value) : dato.value;
    return [valore, valuta, periodo ? "/ " + periodo : ""].filter(Boolean).join(" ");
  }

  function conteggio(citta, registro) {
    if (citta.universita == null) return mancante;
    return esc(formatoNumero.format(citta.universita)) + " · " + metadati({
      verification_status: "estimated", source_id: "eche_2026", reference_period: periodoEche,
    }, registro);
  }

  function valigia(clima, registro) {
    const consigli = clima?.consigli_valigia;
    if (!consigli?.testi?.length) return `<p>${mancante}.</p>`;
    return `<ul class="consigli">${consigli.testi.map(testo => `<li>${esc(testo)}</li>`).join("")}</ul>
      ${metadati({ ...consigli, periodo: clima.periodo }, registro)}`;
  }

  return {
    mancante, mesi, nomeMese, esc, metadati, misura, conteggio, valigia, formatoNumero,
    euroInteri, gradiInteri, medieStagionali,
  };
})();
