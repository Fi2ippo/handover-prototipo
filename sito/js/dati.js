/* Formati, attribuzioni e stati condivisi da anteprima e pagina città. */
const Dati = (() => {
  const mancante = "Dato pendiente";
  const stati = {
    official: "oficial",
    verified: "verificado",
    estimated: "estimación",
    experience_based: "experiencias",
    unverified: "pendiente de comprobar",
    unavailable: mancante,
  };
  const mesi = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  const nomiMesi = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto",
    "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const formatoNumero = new Intl.NumberFormat("es-ES");
  const formatoIntero = new Intl.NumberFormat("es-ES", { useGrouping: "always", maximumFractionDigits: 0 });
  const euroInteri = valore => formatoIntero.format(valore) + " €";
  const gradiInteri = valore => formatoIntero.format(valore).replace("-", "−");
  const esc = (valore) => String(valore ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nomeMese = (mese) => nomiMesi[mesi.indexOf(mese)];
  const meseCorto = (mese) => nomeMese(mese)?.slice(0, 3).toLowerCase();
  const periodoEche = "Lista actualizada al 24/09/2026";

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
    const riferimento = periodo ?? (consultazione ? "Consultado el " + consultazione : "");
    const titolo = [voce?.nome, riferimento && !voce?.nome?.toLowerCase().includes(riferimento.toLowerCase()) ? riferimento : ""]
      .filter(Boolean).join(" · ");
    const url = urlSicuro(voce?.url);
    const etichetta = nomeFonte && voce?.nome ? esc(voce.nome) : "Fuente";
    const fonte = url ? `<a href="${esc(url)}" title="${esc(titolo)}" aria-label="${esc(titolo)}">${etichetta}</a>` : esc(titolo);
    return stato || fonte ? `<small class="ant-num-cosa">${[stato, fonte].filter(Boolean).join(" · ")}</small>` : "";
  }

  function misura(dato) {
    if (dato?.value == null || dato.verification_status === "unavailable") return mancante;
    if (!dato.unit) return typeof dato.value === "number" ? formatoNumero.format(dato.value) : dato.value;
    const [unita, periodo] = dato.unit.split("/");
    const valuta = unita === "EUR" ? "€" : unita;
    const valore = typeof dato.value === "number" ? formatoNumero.format(dato.value) : dato.value;
    return [valore, valuta, periodo ? "al " + periodo : ""].filter(Boolean).join(" ");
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

  const datoInArrivo = "Dato pendiente";
  const orari = { PT: "−1 hora", IE: "−1 hora", GB: "−1 hora", UK: "−1 hora",
    GR: "+1 hora", FI: "+1 hora", EE: "+1 hora", LV: "+1 hora",
    LT: "+1 hora", RO: "+1 hora", BG: "+1 hora", CY: "+1 hora" };

  function costo(valore, valuta = "EUR") {
    return Number.isFinite(valore) ? { valore, valuta } : null;
  }

  function costiMensili(scheda, pilota) {
    const daScheda = dato => dato?.verification_status !== "unavailable" && dato?.unit?.endsWith("/mes")
      ? costo(dato.value, dato.unit.split("/")[0]) : null;
    const affitto = costo(pilota?.affitto?.valore) ?? daScheda(scheda?.costi?.affitto_stanza_condivisa);
    const spese = costo(pilota?.spese_studente?.valore) ?? daScheda(scheda?.costi?.costo_vita_senza_affitto);
    const totale = affitto && spese && affitto.valuta === spese.valuta
      ? costo(affitto.valore + spese.valore, affitto.valuta) : null;
    return { affitto, spese, totale };
  }

  function importo(dato) {
    if (!dato) return datoInArrivo;
    return dato.valuta === "EUR" ? euroInteri(dato.valore) : formatoIntero.format(dato.valore) + " " + dato.valuta;
  }

  function periodoMeteo(periodo) {
    if (periodo === "Aún no lo sé") return mesi;
    if (/^Curso completo\b/i.test(periodo)) return [...mesi.slice(8), ...mesi.slice(0, 6)];
    if (/^Primavera\b/i.test(periodo)) return mesi.slice(1, 6);
    return [...mesi.slice(8), "gen"];
  }

  function meteoSemestre(scheda, pilota, periodo) {
    const clima = scheda?.clima?.verification_status === "unavailable" ? null : scheda?.clima;
    return periodoMeteo(periodo).map(mese => ({
      mese,
      massima: pilota?.clima?.temperatura_massima_c?.[mese] ?? clima?.temperatura_massima_c?.[mese],
      pioggia: pilota?.clima?.precipitazione_mm?.[mese] ?? clima?.precipitazione_mm?.[mese],
    }));
  }

  function graficoTemperature(temperature, esteso = false) {
    const colonne = temperature.map(({ mese, massima }) => {
      const nota = Number.isFinite(massima) ? gradiInteri(Math.round(massima)) + "°" : "—";
      const misura = esteso ? 20 + (massima - 17) * 4 : 1.4 * massima + 3;
      const altezza = Number.isFinite(massima) ? Math.max(5, Math.min(esteso ? 64 : 45, misura)) : 2;
      const tono = !Number.isFinite(massima) ? "assente" : massima < 12 ? "freddo" : massima < (esteso ? 20 : 18) ? "mite" : "caldo";
      return `<div aria-label="${nomeMese(mese)}: ${tono === "assente" ? datoInArrivo : nota}" role="img">
        <b aria-hidden="true">${nota}</b>
        <svg viewBox="0 0 28 ${altezza}" height="${altezza}" preserveAspectRatio="none" aria-hidden="true">
          <rect width="28" height="${altezza}" rx="4" class="mondo-temp-${tono}"/>
        </svg>
        <span aria-hidden="true">${nomeMese(mese)[0].toUpperCase()}</span>
      </div>`;
    });
    return `<div class="mondo-temperature${temperature.length > 5 ? " mondo-temperature-estese" : ""}">${colonne.join("")}</div>`;
  }

  function barraCosti(voci, totale) {
    if (!totale?.valore) return "";
    let x = 0;
    const segmenti = voci.map(({ valore }, i) => {
      const larghezza = 1000 * valore / totale.valore;
      const spazio = i < voci.length - 1 ? 5 : 0;
      const segmento = `<rect x="${x}" width="${Math.max(0, larghezza - spazio)}" height="10" class="mondo-costo-${i % 5}"/>`;
      x += larghezza;
      return segmento;
    });
    return `<svg class="mondo-costi-barra" viewBox="0 0 1000 10" preserveAspectRatio="none" aria-hidden="true">${segmenti.join("")}</svg>`;
  }

  function distanzaKm(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(Math.min(1, h)));
  }

  return {
    mancante, mesi, nomeMese, meseCorto, esc, metadati, misura, conteggio, valigia, formatoNumero,
    euroInteri, gradiInteri, medieStagionali, datoInArrivo, costiMensili, importo, periodoMeteo,
    meteoSemestre, graficoTemperature, barraCosti, distanzaKm, urlSicuro,
    oraItaliana: codice => orari[codice] ?? "misma hora",
  };
})();
