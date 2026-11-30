/* Pagina città: mappa, dati del semestre e scelta della meta. */
(async function () {
  const $ = id => document.getElementById(id);
  const { esc, gradiInteri, formatoNumero, datoInArrivo, costiMensili, importo, meteoSemestre,
    graficoTemperature, barraCosti, distanzaKm, oraItaliana } = Dati;
  const pagina = $("contenuto");
  const parametri = new URLSearchParams(location.search);
  let destinazioni;
  try { destinazioni = await Contesto.destinazioni(); }
  catch (_) {
    pagina.innerHTML = '<p class="mondo-contenitore mondo-errore">Non riesco a leggere i dati. Apri il sito con Live Server.</p>';
    return;
  }

  const id = Contesto.idCitta(parametri.get("id")) || Contesto.leggi().citta;
  const citta = destinazioni.find(d => d.id === id);
  if (!citta) {
    pagina.innerHTML = '<p class="mondo-contenitore mondo-errore">Non trovo questa destinazione. <a href="index.html">Torna alla ricerca delle città</a>.</p>';
    return;
  }
  document.title = "HANDOVER · " + citta.nome;
  Contesto.registraVista(id);
  const [datiScheda, datiPilota, datiProva] = await Promise.allSettled([
    Contesto.scheda(citta),
    Contesto.pilota(id),
    fetch("data/pagina-citta-prova.json").then(r => r.ok ? r.json() : null),
  ]);
  const scheda = datiScheda.value, pilota = datiPilota.value, prova = datiProva.value?.[id];
  const universita = pilota?.universita || scheda?.universita?.[0]?.nome_legale;
  const regione = pilota?.regione ?? citta.regione ?? scheda?.regione;
  const descrizione = pilota?.frase;
  const riga = [citta.paese, regione, universita].filter(Boolean).join(" · ");
  const lingua = (scheda?.lingue?.etichetta || citta.lingue || datoInArrivo).toLocaleLowerCase("it");
  const moneta = citta.valuta ? new Intl.DisplayNames("it", { type: "currency" }).of(citta.valuta).toLocaleLowerCase("it") : datoInArrivo;
  const fuso = oraItaliana(citta.codicePaese);
  const aeroporto = pilota?.dall_aeroporto ?? scheda?.pratiche?.dall_aeroporto?.testo;
  const costi = costiMensili(scheda, pilota);
  const periodiPartenza = /^(Primavera|Autunno) (\d{4})$/i;
  const nome = esc(citta.nome);

  function countdown(periodo) {
    const annoBando = /^\d{4}/.exec(Contesto.leggi().bando?.anno)?.[0];
    const corrispondenza = periodiPartenza.exec(periodo || "Primavera " + (annoBando ?? "2027"));
    if (!corrispondenza) return "";
    const [, stagione, anno] = corrispondenza;
    const autunno = stagione.toLowerCase() === "autunno";
    const oggi = new Date();
    const giorni = (Date.UTC(Number(anno), autunno ? 8 : 1, autunno ? 15 : 1) -
      Date.UTC(oggi.getFullYear(), oggi.getMonth(), oggi.getDate())) / 86400000;
    const testo = giorni < 0 ? "Data di partenza trascorsa" : giorni === 0 ? "Parti oggi" :
      "Parti tra " + formatoNumero.format(giorni) + (giorni === 1 ? " giorno" : " giorni");
    return `<span class="mondo-btn mondo-vetro-leggero">${testo} · data di esempio</span>`;
  }

  function preparativi({ citta: scelta, periodo }) {
    return scelta === id
      ? `<a class="mondo-btn mondo-primario" href="mio-erasmus.html">Inizia a prepararti →</a>${countdown(periodo)}`
      : `<button class="mondo-btn mondo-primario" id="scegli-meta" type="button">Scelgo ${nome}</button>
        <a class="mondo-btn mondo-vetro-leggero" href="shaker.html?confronto=1">Confronta con un'altra meta</a>`;
  }

  function consiglioMeteo(massima, pioggia) {
    const consiglio = massima < 10 ? "Serve un cappotto pesante, soprattutto la sera." :
      massima < 17 ? "Una giacca basta per uscire di giorno." :
      massima < 23 ? "Si sta bene all'aperto: porta qualcosa di leggero per la sera." :
      "È già estate: tieni a portata di mano vestiti leggeri.";
    return pioggia > 70 ? consiglio + " Porta anche un ombrello." : consiglio;
  }

  function meteo(periodo) {
    const tempo = meteoSemestre(scheda, pilota, periodo);
    const disponibili = tempo.filter(({ massima }) => Number.isFinite(massima));
    if (!disponibili.length) return `<p class="mondo-attesa">${datoInArrivo}</p>`;
    const massime = disponibili.map(t => t.massima);
    const min = Math.min(...massime), max = Math.max(...massime);
    const forbice = min === max ? gradiInteri(min) : gradiInteri(min) + "–" + gradiInteri(max);
    return `<div class="mondo-breve-meteo">
      <div><strong class="mondo-cifra">${forbice}°</strong>
        <p class="mondo-nota">di giorno, ${tempo[0].mese} → ${tempo.at(-1).mese}</p></div>
      ${graficoTemperature(tempo)}
      </div>
      <p class="mondo-nota mondo-valigia"><b>In valigia:</b> ${esc(consiglioMeteo(min, Math.max(...disponibili.map(t => t.pioggia ?? 0))))}</p>`;
  }

  function soldi() {
    const { affitto, spese, totale } = costi;
    const dettaglio = pilota?.spese_studente?.voci ?? scheda?.costi?.costo_vita_senza_affitto?.voci;
    const voci = Array.isArray(dettaglio) && dettaglio.length && spese &&
      dettaglio.every(voce => voce.nome && Number.isFinite(voce.valore)) &&
      dettaglio.reduce((somma, voce) => somma + voce.valore, 0) === spese.valore
      ? dettaglio.map(voce => [voce.nome, { valore: voce.valore, valuta: spese.valuta }]) : [["Il resto", spese]];
    voci.unshift(["Affitto", affitto]);
    return `<div class="mondo-breve-soldi">
      <strong class="mondo-cifra${totale ? "" : " mondo-cifra-assente"}">${esc(importo(totale))}</strong>
      ${totale ? '<span class="mondo-nota">al mese, tutto compreso</span>' : ""}
      </div>
      ${barraCosti(voci.map(([, dato]) => dato), totale)}
      <ul class="mondo-breve-voci">${voci.map(([titolo, dato], i) =>
        `<li class="mondo-voce-${i % 5}">${esc(titolo)} <b>${esc(importo(dato))}</b></li>`).join("")}</ul>`;
  }

  function casa() {
    const quartieri = pilota?.zone ?? scheda?.pratiche?.quartieri_studenti?.valori ?? [];
    const prezzati = quartieri.filter(zona => zona?.nome && zona?.prezzo);
    if (!prezzati.length) return `<strong class="mondo-cifra${costi.affitto ? "" : " mondo-cifra-assente"}">${esc(importo(costi.affitto))}</strong>
      <p class="mondo-nota">affitto medio di una stanza al mese · zone in arrivo</p>`;
    return `<ul class="mondo-zone">${prezzati.map(zona => `<li>
      <b>${esc(zona.nome)}</b>${zona.nota ? `<span>${esc(zona.nota)}</span>` : ""}
      <strong>${esc(zona.prezzo)}</strong></li>`).join("")}</ul>
      <p class="mondo-nota">prezzo di una stanza al mese</p>`;
  }

  function gruppo(periodo) {
    if (!prova?.uscite?.length) return "";
    const anno = periodo.match(/\b20\d{2}\b/)?.[0] ?? "2027";
    const invito = Dati.urlSicuro(prova.invito);
    return `<section id="gruppo" aria-labelledby="titolo-gruppo">
      <div class="mondo-sezione-testa"><h2 class="mondo-h2" id="titolo-gruppo">Il gruppo</h2>
        <p class="mondo-nota">dove si organizza tutto</p></div>
      <div class="mondo-chat">
        <div class="mondo-chat-testa">
          <svg aria-hidden="true" viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#25D366"/>
            <path d="M22 10a12 12 0 0 0-10.4 18l-1.6 6 6.2-1.6A12 12 0 1 0 22 10Z" fill="#fff"/>
            <path d="m17 16 2-1 2 4-2 1c1 3 3 4 5 5l2-2 4 2-1 3c-3 3-10-2-12-6-2-3-2-5 0-6Z" fill="#075E54"/>
          </svg>
          <div><b>Erasmus ${nome} ${esc(anno)}</b>
            <span>${Number.isFinite(prova.studenti) ? formatoNumero.format(prova.studenti) + " partecipanti · di prova" : "Gruppo di prova"}</span>
          </div>
        </div>
        <div class="mondo-chat-messaggi">${prova.uscite.map(voce => `<article class="mondo-messaggio">
          <span>Admin del gruppo</span>
          <h3>📍 ${esc(voce.data)} · ${esc(voce.titolo)}</h3>
          <p>${[voce.luogo, voce.sottotitolo].filter(Boolean).map(esc).join(" — ")}</p>
        </article>`).join("")}</div>
        <div class="mondo-chat-piede">
          <span>Le uscite si organizzano qui.</span>
          ${invito ? `<a class="mondo-btn mondo-whatsapp" href="${esc(invito)}">Entra nel gruppo</a>` :
            '<button class="mondo-btn mondo-whatsapp" id="invito-gruppo" type="button">Entra nel gruppo</button>'}
          <p class="mondo-nota" id="stato-invito" role="status"></p>
        </div>
      </div>
    </section>`;
  }

  function temaRacconto({ tema, frase }) {
    if (tema) return tema;
    if (/learning agreement|convalidat|orari/i.test(frase)) return "Burocrazia";
    if (/prima settimana|whatsapp/i.test(frase)) return "Primi giorni";
    return /casa|affitto|cauzione/i.test(frase) ? "Casa" : "Studio";
  }

  function ordinaCitazioni(lista) {
    const temi = ["Casa", "Burocrazia", "Primi giorni"];
    const prime = temi.map(tema => lista.find(racconto => temaRacconto(racconto) === tema)).filter(Boolean);
    return [...new Set([...prime, ...lista])];
  }

  function citazione(racconto) {
    const autore = [racconto.nome, racconto.uniPartenza, racconto.periodo].filter(Boolean).join(" · ");
    return `<button class="mondo-vetro mondo-citazione" type="button" data-racconto="${esc(racconto.id)}">
      <span class="mondo-etichetta">${esc(temaRacconto(racconto))}</span>
      <strong>«${esc(racconto.frase)}»</strong><span class="mondo-nota">${esc(autore)}</span>
    </button>`;
  }

  const contesto = Contesto.leggi();
  const fatti = [["Lingua", lingua], ["Moneta", moneta], ["Fuso orario", fuso === "stessa ora" ? "come l'Italia" : fuso]];
  if (aeroporto) fatti.push(["Dall'aeroporto", aeroporto]);
  const notaCosti = costi.affitto || costi.spese ? "Soldi e casa: stime e dati disponibili" : "Soldi e casa: dati in arrivo";
  const notaMeteo = meteoSemestre(scheda, pilota, contesto.periodo).some(t => Number.isFinite(t.massima))
    ? "temperature: medie indicative" : "temperature: dati in arrivo";
  pagina.innerHTML = `
    <section class="mondo-eroe" aria-labelledby="nome-citta">
      <div class="mondo-contenitore mondo-eroe-testo">
        <p class="mondo-etichetta">${esc(riga)}</p>
      <h1 class="mondo-grande${citta.nome.length > 12 ? " mondo-nome-lungo" : ""}" id="nome-citta">${nome}</h1>
        ${descrizione ? `<p class="mondo-intro">${esc(descrizione)}</p>` : ""}
        <dl class="mondo-fatti">${fatti.map(([chiave, dato]) =>
          `<div><dt>${esc(chiave)}</dt><dd>${esc(dato)}</dd></div>`).join("")}</dl>
        <div class="mondo-azioni" id="citta-azioni"></div>
      </div>
      <div class="mondo-mappa"><canvas id="citta-mappa" role="img"></canvas></div>
    </section>
    <div class="mondo-contenitore">
      <section aria-labelledby="titolo-breve">
        <div class="mondo-sezione-testa">
          <h2 class="mondo-h2" id="titolo-breve">${nome} in breve</h2>
          <p class="mondo-nota">quello che ti chiedi prima di partire</p>
        </div>
        <div class="mondo-vetro mondo-breve">
          <section><h3 class="mondo-etichetta">1 · Il tempo</h3><div id="meteo-citta"></div></section>
          <section><h3 class="mondo-etichetta">2 · I soldi</h3>${soldi()}</section>
          <section><h3 class="mondo-etichetta">3 · La casa</h3>${casa()}</section>
        </div>
        <p class="mondo-nota mondo-fonti">${notaCosti} · ${notaMeteo}</p>
      </section>
      <div class="mondo-studenti">
        ${gruppo(contesto.periodo || "")}
        <section id="racconti" aria-labelledby="titolo-racconti">
          <div class="mondo-sezione-testa"><h2 class="mondo-h2" id="titolo-racconti">Dicono gli studenti</h2></div>
          <div id="racconti-citta"></div>
          <p class="mondo-nota mondo-fonti" id="racconti-nota" hidden>Racconti di prova</p>
        </section>
      </div>
    </div>`;

  function aggiorna() {
    const c = Contesto.leggi();
    $("citta-azioni").innerHTML = preparativi(c);
    $("meteo-citta").innerHTML = meteo(c.periodo);
  }
  aggiorna();
  $("citta-azioni").addEventListener("click", e => {
    if (!e.target.closest("#scegli-meta")) return;
    Contesto.scegliCitta(id);
    aggiorna();
    $("citta-azioni").querySelector("a").focus();
  });
  $("invito-gruppo")?.addEventListener("click", () => {
    $("stato-invito").textContent = "Gruppo di prova · invito non disponibile.";
  });
  window.addEventListener("pageshow", e => { if (e.persisted) aggiorna(); });

  const partenza = Contesto.partenza(destinazioni, contesto);
  let notaVolo = "";
  if (partenza && partenza.id !== id) {
    const minuti = Math.round((distanzaKm(partenza, citta) / 750 + .5) * 4) * 15;
    notaVolo = `✈ circa ${Math.floor(minuti / 60)}h${minuti % 60 || ""} dall'Italia`;
  }
  const vicine = destinazioni.filter(d => d.id !== id && d.id !== partenza?.id)
    .map(d => ({ d, km: distanzaKm(citta, d) })).filter(({ km }) => km > 28 && km < 900)
    .sort((a, b) => a.km - b.km);
  const riferimenti = [];
  const importanti = vicine.filter(({ d }) => d.capitale || d.universita >= 5);
  const nelloStessoPaese = importanti.filter(({ d }) => d.codicePaese === citta.codicePaese);
  for (const { d } of [...nelloStessoPaese, ...importanti, ...vicine]) {
    if (riferimenti.every(altra => distanzaKm(altra, d) > 100)) riferimenti.push(d);
    if (riferimenti.length === 3) break;
  }
  const tela = $("citta-mappa");
  tela.setAttribute("aria-label", `Mappa di ${citta.nome}, ${regione || citta.paese}.` +
    (partenza && notaVolo ? ` Da ${partenza.nome}: ${notaVolo}.` : "") +
    (riferimenti.length ? " Città di riferimento: " + riferimenti.map(d => d.nome).join(", ") + "." : ""));
  if (tela.getContext("2d")) Globo(tela, { destinazioni, vicino: { centro: citta } }).inquadra({
    centro: citta, partenza: notaVolo ? partenza : null, paese: citta.codicePaese, nomePaese: citta.paese,
    mete: [{ citta, nota: regione || citta.paese }], notaVolo, riferimenti, ancora: [.57, .70], zoom: 2.8,
  });
  else tela.parentElement.hidden = true;

  let racconti;
  try {
    racconti = await Racconti.disegna($("racconti-citta"), id, {
      max: 3, compatti: true, classeElenco: "mondo-racconti", citazione, ordinaCitazioni,
    });
    $("racconti-nota").hidden = !$("racconti-citta").querySelector("[data-racconto]");
  } catch (_) {
    $("racconti-citta").innerHTML = '<p class="mondo-nota">I racconti non sono disponibili.</p>';
  }
  if (location.hash === "#racconti" || location.hash === "#gruppo") $(location.hash.slice(1))?.scrollIntoView();
  if (parametri.has("racconto")) racconti?.apri(parametri.get("racconto"));
})();
