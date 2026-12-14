/* City Preview condivisa da Home e Shaker. */
const Anteprima = (() => {
  const $ = id => document.getElementById(id);
  const { esc, metadati, euroInteri, gradiInteri, medieStagionali } = Dati;
  const card = $("scelta");
  const numero = new Intl.NumberFormat("es-ES", { useGrouping: "always" });
  const elenco = new Intl.ListFormat("es-ES");
  const stagioni = { inverno: "Invierno", primavera: "Primavera", estate: "Verano", autunno: "Otoño" };
  const icone = {
    lingua: '<path d="M5 6.5h14v9H10l-4 3v-3H5z"/>',
    ora: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    metro: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="13.5" r=".8"/><circle cx="15" cy="13.5" r=".8"/>',
    tram: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M6 12h12M9 2.5h6M12 2.5V6M8.5 21l1.5-3M15.5 21 14 18"/>',
    bus: '<rect x="4" y="4" width="16" height="13" rx="2.5"/><path d="M4 10.5h16M7.5 20v-3M16.5 20v-3"/>',
    quartiere: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
  };
  const icona = tipo => `<svg aria-hidden="true" viewBox="0 0 24 24">${icone[tipo]}</svg>`;
  const testo = valore => typeof valore === "string" ? valore.trim() : "";
  const disponibile = dato => dato?.verification_status !== "unavailable";

  card.innerHTML = `
    <div class="ant-riepilogo">
      <div class="ant-corpo">
        <div class="ant-contenuto">
          <div class="ant-testa">
            <span class="ant-etichetta" id="scelta-paese"></span>
            <button class="chiudi" id="scelta-chiudi" type="button" aria-label="Cerrar la ficha">×</button>
          </div>
          <div class="ant-identita">
            <h2 class="ant-nome" id="scelta-nome"></h2>
            <p class="ant-desc" id="ant-desc" hidden></p>
          </div>
          <div class="ant-griglia" id="ant-numeri" hidden></div>
          <div id="ant-contesto" hidden>
            <div class="ant-riga" id="ant-lingue" hidden>
              ${icona("lingua")}<strong id="scelta-lingua"></strong><span id="ant-corsi" hidden></span>
            </div>
            <div class="ant-riga" id="ant-orario" hidden>
              ${icona("ora")}<strong id="ant-fuso"></strong><span id="ant-ora"></span>
            </div>
          </div>
          <button type="button" class="ant-piu" id="ant-piu" aria-expanded="false" aria-controls="ant-dettagli" hidden>
            <span id="ant-piu-testo"></span><span class="ant-freccia" aria-hidden="true">↓</span>
          </button>
          <div class="ant-dettagli" id="ant-dettagli" role="region" aria-label="Detalles de la ciudad" hidden>
            <div class="ant-dettagli-contenuto"></div>
          </div>
        </div>
      </div>
      <div class="ant-azioni">
        <button class="btn btn-pieno" id="inizia" type="button"></button>
        <a class="btn btn-linea" id="apri" href="#">Ver la ciudad</a>
      </div>
    </div>`;
  const corpo = card.querySelector(".ant-corpo");
  const piu = $("ant-piu");
  const dettagli = $("ant-dettagli");
  const contenutoDettagli = dettagli.firstElementChild;
  const contenuto = dettagli.parentElement;
  const inHome = card.closest(".scena") !== null;
  const inLarghezza = matchMedia("(min-width: 1100px)");
  const affiancata = () => inHome && inLarghezza.matches;
  let orologio, selezione = 0, medie = {}, nomeCitta = "";
  let usaDatiPilota = false;

  function aggiornaPulsante() {
    const aperta = !dettagli.hidden;
    $("ant-piu-testo").textContent = (aperta ? "Menos sobre " : "Más sobre ") + nomeCitta;
    piu.querySelector(".ant-freccia").textContent = affiancata() ? "←" : aperta ? "↑" : "↓";
  }

  function disponiDettagli() {
    const destinazione = affiancata() ? card : contenuto;
    const focus = dettagli.contains(document.activeElement) ? document.activeElement : null;
    if (dettagli.parentElement !== destinazione) destinazione.append(dettagli);
    if (affiancata()) dettagli.tabIndex = 0;
    else dettagli.removeAttribute("tabindex");
    if (focus && document.activeElement !== focus) {
      (focus === dettagli && !affiancata() ? piu : focus).focus({ preventScroll: true });
    }
    aggiornaPulsante();
  }

  if (inHome) inLarghezza.addEventListener("change", disponiDettagli);
  disponiDettagli();

  function ora(fuso) {
    const adesso = new Date();
    const scarto = zona => {
      const parti = new Intl.DateTimeFormat("es-ES", {
        timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(adesso);
      const ore = parti.find(p => p.type === "hour").value;
      const minuti = parti.find(p => p.type === "minute").value;
      return { hhmm: ore + ":" + minuti, minuti: Number(ore) * 60 + Number(minuti) };
    };
    const locale = scarto(fuso);
    const qui = scarto(Intl.DateTimeFormat().resolvedOptions().timeZone);
    const diff = (locale.minuti - qui.minuti + 2160) % 1440 - 720;
    if (diff === 0) return { confronto: "La misma hora que en Italia", hhmm: locale.hhmm };
    const ore = Math.floor(Math.abs(diff) / 60), minuti = Math.abs(diff) % 60;
    const durata = [ore === 1 ? "Un'ora" : ore && ore + " ore", minuti === 1 ? "1 minuto" : minuti && minuti + " minuti"]
      .filter(Boolean).join(" e ");
    return { confronto: durata + (diff > 0 ? " avanti" : " indietro"), hhmm: locale.hhmm };
  }

  function aggiornaOra(fuso) {
    try {
      const { confronto, hhmm } = ora(fuso);
      $("ant-fuso").textContent = confronto;
      $("ant-ora").textContent = "Ahora son las " + hhmm;
      $("ant-orario").hidden = false;
      $("ant-contesto").hidden = false;
    } catch (_) { $("ant-orario").hidden = true; }
  }

  function riquadro(etichetta, valore, nota) {
    return `<div class="ant-quadretto"><span class="ant-etichetta">${etichetta}</span>
      ${valore}<span class="ant-nota-dato">${esc(nota)}</span></div>`;
  }

  const cifra = valore => `<strong class="ant-valore">${esc(valore)}</strong>`;

  function costo(dato, etichetta, nota) {
    if (!disponibile(dato) || !Number.isFinite(dato?.value)) return "";
    const unita = dato.unit?.split("/")[0] || "EUR";
    const importo = usaDatiPilota ? euroInteri(dato.value) :
      numero.format(dato.value) + " " + (unita === "EUR" ? "€" : unita);
    return riquadro(etichetta, cifra(importo), nota);
  }

  function trasporti(dato) {
    if (!disponibile(dato)) return "";
    const voci = testo(dato?.riga).toLowerCase().split(/\s*(?:·|,|\be\b)\s*/);
    const mezzi = [
      ["metro", /^metro(?:politana)?$/],
      ["tram", /^(?:tranvía\b|metro ligero$)/],
      ["bus", /^(?:autobús|bus)\b/]
    ].filter(([, regola]) => voci.some(voce => regola.test(voce))).map(([nome]) => nome);
    if (!mezzi.length) return "";
    return riquadro("Cómo moverte", `<span class="ant-mezzi">${mezzi.map(icona).join("")}</span>`, elenco.format(mezzi.map(mezzo => ({ tram: "tranvía", bus: "autobús" }[mezzo] ?? mezzo))));
  }

  function quartieri(dato) {
    if (!disponibile(dato) || !Array.isArray(dato?.valori)) return "";
    const righe = dato.valori.map(voce => {
      const [nome, carattere] = typeof voce === "string" ? voce.split(" — ", 2) : [voce?.nome, voce?.carattere];
      return testo(nome) ? `<li class="ant-riga">${icona("quartiere")}
        <strong>${esc(testo(nome))}</strong>${testo(carattere) ? `<span>${esc(testo(carattere))}</span>` : ""}</li>` : "";
    }).join("");
    return righe ? `<section class="ant-quartieri"><h3 class="ant-etichetta">Dónde viven los estudiantes</h3>
      <ul>${righe}</ul></section>` : "";
  }

  function riquadroStagioni() {
    const disponibili = Object.entries(stagioni).filter(([chiave]) => Number.isFinite(medie[chiave]));
    if (!disponibili.length) return "";
    return `<section class="ant-clima" aria-label="Clima">
      <div class="selettore ant-stagioni" role="tablist" aria-label="Temporada">
        ${disponibili.map(([chiave, nome]) => `<button type="button" id="ant-tab-${chiave}" role="tab"
          data-stagione="${chiave}" aria-selected="false" aria-controls="ant-stagione" tabindex="-1">${nome}</button>`).join("")}
      </div>
      <div id="ant-stagione" role="tabpanel" tabindex="0" aria-live="polite" aria-atomic="true"></div>
    </section>`;
  }

  function fraseStagione(gradi) {
    if (gradi < 8) return "Abrigo, bufanda y paraguas siempre en la bolsa.";
    if (gradi < 14) return "Días frescos: se vive en capas.";
    if (gradi <= 20) return "Clima suave, pero guarda una sudadera por la noche.";
    return "Hace calor: ropa ligera y agua siempre contigo.";
  }

  function mostraStagione(tab, spostaFocus = false) {
    if (!tab || tab.getAttribute("aria-selected") === "true") return;
    const selettore = tab.parentElement;
    for (const t of selettore.children) {
      t.setAttribute("aria-selected", String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    }
    const valore = medie[tab.dataset.stagione];
    const gradi = usaDatiPilota ? valore : Math.round(valore);
    const temperatura = usaDatiPilota ? gradiInteri(valore) : numero.format(gradi);
    const pannello = $("ant-stagione");
    pannello.setAttribute("aria-labelledby", tab.id);
    pannello.innerHTML = `<div class="ant-meteo">
      <div class="ant-temperatura"><strong>${temperatura}°</strong><span>media</span></div>
      <p>${fraseStagione(gradi)}</p></div>`;
    if (spostaFocus) tab.focus();
  }

  function stagioneIniziale() {
    const periodo = testo(Contesto.leggi().periodo).toLowerCase();
    if (periodo.startsWith("curso completo")) return "autunno";
    return Object.keys(stagioni).find(chiave => periodo.startsWith(stagioni[chiave].toLowerCase())) ?? "inverno";
  }

  function espandi(aperta) {
    piu.setAttribute("aria-expanded", String(aperta));
    dettagli.hidden = !aperta;
    card.classList.toggle("aperta", aperta);
    aggiornaPulsante();
    if (aperta) {
      dettagli.scrollTop = 0;
      const tab = $("ant-tab-" + stagioneIniziale()) ?? dettagli.querySelector("[role='tab']");
      mostraStagione(tab);
    }
  }

  function riempi(citta, scheda, registro, pilota) {
    usaDatiPilota = Boolean(pilota);
    const fonti = [];
    function conFonte(html, etichetta, dato) {
      const attribuzione = html && metadati(dato, registro, { nomeFonte: true });
      if (attribuzione) fonti.push(`<li><strong>${etichetta}</strong> ${attribuzione}</li>`);
      return html;
    }
    const descrizione = scheda?.descrizione ?? citta.descrizione;
    const carattere = disponibile(descrizione) ? testo(descrizione?.testo ?? descrizione) : "";
    $("ant-desc").textContent = carattere;
    $("ant-desc").hidden = !carattere;
    conFonte(carattere, "Descrizione", descrizione);

    const fontePilota = (dato, stato) => ({
      verification_status: stato, periodo: dato.periodo, fonte: { nome: dato.fonte },
    });
    const costoPilota = dato => ({ ...fontePilota(dato, "estimated"), value: dato.valore, unit: "EUR/mes" });
    const affitto = pilota ? costoPilota(pilota.affitto) : scheda?.costi?.affitto_stanza_condivisa;
    const resto = pilota ? costoPilota(pilota.spese_studente) : scheda?.costi?.costo_vita_senza_affitto;
    const soldi = conFonte(costo(affitto, "Tu habitación", "por mes, en apartamento compartido"), "Alquiler de la habitación", affitto) +
      conFonte(costo(resto, "Los demás gastos del mes", "compra, transporte y planes"), "Gastos sin alquiler", resto);
    $("ant-numeri").innerHTML = soldi;
    $("ant-numeri").hidden = !soldi;

    const lingue = scheda?.lingue;
    const locale = disponibile(lingue) ? testo(lingue?.etichetta).toLowerCase() : "";
    const corsi = lingue?.corsi ?? scheda?.lingua_corsi;
    const linguaCorsi = disponibile(corsi) ? testo(corsi?.etichetta ?? corsi).toLowerCase() : "";
    $("scelta-lingua").textContent = locale ? "Se habla " + locale : "";
    $("ant-corsi").textContent = linguaCorsi ? (linguaCorsi === locale ? "también en las clases" : "clases en " + linguaCorsi) : "";
    $("ant-corsi").hidden = !locale || !linguaCorsi;
    $("ant-lingue").hidden = !locale;
    $("ant-contesto").hidden = !locale && $("ant-orario").hidden;
    conFonte(locale, "Lengua de la ciudad", lingue);
    conFonte(locale && linguaCorsi, "Lengua de los cursos", corsi);
    if (scheda?.fonti?.includes("geonames")) {
      conFonte(citta.paese, $("ant-orario").hidden ? "País" : "País y zona horaria", { source_id: "geonames" });
    }

    const climaPilota = pilota?.clima;
    const clima = climaPilota ? fontePilota(climaPilota, climaPilota.stato === "ufficiale" ? "official" : "verified") :
      scheda?.climaStagioni;
    medie = climaPilota ? medieStagionali(climaPilota) : disponibile(clima) ? clima?.temperatura_media_c ?? {} : {};
    const riquadroClima = conFonte(riquadroStagioni(), "Temperatura media estacional", clima);
    const pratiche = scheda?.pratiche;
    const vita = pratiche?.vita_erasmus;
    const conteggio = disponibile(vita) ? /^\s*(\d+)\s+universidad(?:es)?\b/.exec(testo(vita?.testo))?.[1] : undefined;
    const universita = conteggio === undefined ? citta.universita : Number(conteggio);
    const cartaErasmus = Number.isFinite(universita) ? riquadro("Hay más gente de Erasmus", cifra(numero.format(universita)), "Universidad Erasmus") : "";
    const info = conFonte(cartaErasmus, "Universidad Erasmus", conteggio === undefined
      ? { source_id: "eche_2026", verification_status: "estimated" } : vita) +
      conFonte(trasporti(pratiche?.trasporti), "Transporte", pratiche?.trasporti);
    const zone = conFonte(quartieri(pratiche?.quartieri_studenti), "Barrios de estudiantes", pratiche?.quartieri_studenti);
    const elencoFonti = fonti.length ? `<div class="ant-fonti">
      <a href="#ant-elenco-fonti" aria-expanded="false" aria-controls="ant-elenco-fonti">
        ${icona("info")}<span>Fuentes y fiabilidad de los datos</span></a>
      <ul id="ant-elenco-fonti" hidden>${fonti.join("")}</ul></div>` : "";

    contenutoDettagli.innerHTML = riquadroClima + (info ? `<div class="ant-griglia">${info}</div>` : "") + zone + elencoFonti;
    piu.hidden = !contenutoDettagli.firstElementChild;
  }

  async function mostra(citta) {
    const attuale = ++selezione;
    clearInterval(orologio);
    nomeCitta = citta.nome;
    espandi(false);
    corpo.scrollTop = 0;
    for (const id of ["ant-desc", "ant-numeri", "ant-orario", "ant-lingue", "ant-contesto", "ant-piu"]) $(id).hidden = true;
    contenutoDettagli.replaceChildren();
    $("scelta-paese").textContent = citta.paese;
    $("scelta-nome").textContent = citta.nome;
    $("inizia").textContent = "Elige " + citta.nome;
    $("apri").href = "destinazione.html?id=" + encodeURIComponent(citta.id);
    if (citta.fuso) {
      const aggiorna = () => aggiornaOra(citta.fuso);
      aggiorna();
      orologio = setInterval(aggiorna, 20000);
    }
    const [scheda, fonti, pilota] = await Promise.allSettled([
      Contesto.scheda(citta), Contesto.fonti(), Contesto.pilota(citta.id),
    ]);
    if (attuale === selezione) riempi(citta, scheda.value, fonti.value, pilota.value);
  }

  piu.addEventListener("click", () => {
    const apri = dettagli.hidden;
    espandi(apri);
    if (affiancata()) {
      piu.focus({ preventScroll: true });
      return;
    }
    if (!apri || !inHome) return;
    const spazio = Math.min(112, dettagli.offsetHeight);
    const scarto = dettagli.getBoundingClientRect().top + spazio - corpo.getBoundingClientRect().bottom;
    if (scarto > 0) {
      corpo.scrollBy({ top: scarto, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  });
  dettagli.addEventListener("click", e => {
    const link = e.target.closest(".ant-fonti > a");
    if (link) {
      e.preventDefault();
      const lista = $("ant-elenco-fonti");
      link.setAttribute("aria-expanded", String(lista.hidden));
      lista.hidden = !lista.hidden;
      return;
    }
    mostraStagione(e.target.closest("[data-stagione]"));
  });
  dettagli.addEventListener("keydown", e => {
    const tab = e.target.closest("[data-stagione]");
    if (!tab) return;
    const tabs = [...tab.parentElement.children];
    const indice = tabs.indexOf(tab);
    const prossima = {
      ArrowLeft: (indice + tabs.length - 1) % tabs.length,
      ArrowRight: (indice + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[e.key];
    if (prossima === undefined) return;
    e.preventDefault();
    mostraStagione(tabs[prossima], true);
  });

  function nascondi() {
    selezione++;
    clearInterval(orologio);
    espandi(false);
  }

  return { mostra, nascondi };
})();
