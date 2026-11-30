/* Pagina città: preparativi, vita quotidiana e dati della destinazione. */
(async function () {
  const $ = id => document.getElementById(id);
  const { esc, nomeMese, formatoNumero, euroInteri, gradiInteri } = Dati;
  const pagina = $("contenuto");
  const parametri = new URLSearchParams(location.search);
  let destinazioni;
  try { destinazioni = await Contesto.destinazioni(); }
  catch (_) {
    pagina.innerHTML = '<p class="citta-contenitore dest-errore">Non riesco a leggere i dati. Apri il sito con Live Server.</p>';
    return;
  }

  const id = Contesto.idCitta(parametri.get("id")) || Contesto.leggi().citta;
  const citta = destinazioni.find(d => d.id === id);
  if (!citta) {
    pagina.innerHTML = '<p class="citta-contenitore dest-errore">Non trovo questa destinazione. <a href="index.html">Torna alla ricerca delle città</a>.</p>';
    return;
  }
  document.title = "HANDOVER · " + citta.nome;

  const [datiScheda, datiProva, datiPilota, datiFoto] = await Promise.allSettled([
    Contesto.scheda(citta),
    fetch("data/pagina-citta-prova.json").then(r => {
      if (!r.ok) throw new Error("Contenuti di prova non disponibili");
      return r.json();
    }),
    Contesto.pilota(id),
    fetch("data/foto-citta.json").then(r => r.ok ? r.json() : null),
  ]);
  const scheda = datiScheda.value;
  const pilota = datiPilota.value;
  const prova = datiProva.value?.[id] ?? datiProva.value?.predefinita;
  const percorso = "index.html?citta=" + encodeURIComponent(id) + "&amp;percorso=1";
  const cartellaFoto = "img/citta/" + encodeURIComponent(id) + "/";
  const crediti = new Map((datiFoto.value?.foto ?? []).filter(foto => foto.citta === id && foto.unsplash)
    .map(foto => [foto.posizione, foto]));
  const universita = scheda?.universita?.[0]?.nome_legale;
  const quartiere = scheda?.pratiche?.quartieri_studenti?.valori?.[0];
  const segnaposti = {
    citta: citta.nome,
    universita: universita || "Il campus",
    zona: (typeof quartiere === "string" ? quartiere : quartiere?.nome) || "il centro",
  };
  const esempio = testo => esc(String(testo ?? "").replace(/\{(citta|universita|zona)\}/g, (_, chiave) => segnaposti[chiave]));
  const periodoScelto = c => typeof c.periodo === "string" ? c.periodo.trim() : "";

  function foto(file, principale = false) {
    const credito = crediti.get(file);
    const segnaposto = '<span class="citta-segnaposto">Foto da inserire</span>';
    if (!credito) return segnaposto;
    return `<img class="citta-immagine" src="${cartellaFoto}${file}.jpg" alt=""
      ${principale ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      ${segnaposto}
      <a class="citta-credito" href="${esc(credito.urlFoto)}">Foto di ${esc(credito.autore)} su Unsplash</a>`;
  }

  function fotoConDidascalia(voce, file, etichetta) {
    return `<figure class="citta-foto">
      ${foto(file)}
      <figcaption class="citta-didascalia">
        <span class="citta-etichetta">${esempio(voce.quando ?? etichetta)}</span>
        <strong>${esempio(voce.titolo)}</strong>
        <span>${esempio(voce.sottotitolo)}</span>
      </figcaption>
    </figure>`;
  }

  function partenza(periodo) {
    const corrispondenza = /^(Primavera|Autunno) (\d{4})$/i.exec(periodo);
    if (!corrispondenza) return "";
    const [, stagione, anno] = corrispondenza;
    const autunno = stagione.toLowerCase() === "autunno";
    const ora = new Date();
    const oggi = Date.UTC(ora.getFullYear(), ora.getMonth(), ora.getDate());
    const giorni = (Date.UTC(Number(anno), autunno ? 8 : 1, autunno ? 15 : 1) - oggi) / 86400000;
    const numero = giorni < 0 ? "<strong>Data di partenza trascorsa</strong>" :
      `<span class="citta-giorni"><strong>${formatoNumero.format(giorni)}</strong>
        <span>${giorni === 1 ? "giorno" : "giorni"} alla partenza</span></span>`;
    return `<div class="citta-partenza">${numero}<small>data di esempio</small></div>`;
  }

  function preparativi(contesto) {
    if (contesto.citta !== id) {
      return `<h2>Inizia il tuo Erasmus a ${esc(citta.nome)}</h2>
        <a class="btn citta-azione-bianca" href="${percorso}">Inizia a prepararti</a>`;
    }
    const { lista, fatte, totale } = Checklist.stato(contesto, citta.nome);
    const prossima = lista.find(voce => !voce.fatta);
    return `${partenza(periodoScelto(contesto))}
      <div class="citta-prossima">
        <span>${prossima ? "Prossima cosa: <strong>" + esc(prossima.titolo) + "</strong>" : "<strong>Preparativi completati</strong>"}</span>
        <strong>${fatte} di ${totale}</strong>
      </div>
      <div class="citta-progressi" role="progressbar" aria-label="Preparativi completati"
        aria-valuemin="0" aria-valuenow="${fatte}" aria-valuemax="${totale}">
        ${lista.map((_, i) => `<span${i < fatte ? ' class="citta-passo-fatto"' : ""}></span>`).join("")}
      </div>
      <a class="btn citta-azione-bianca" href="mio-erasmus.html">Continua a prepararti</a>`;
  }

  function consiglioMeteo(massima, pioggia) {
    const consiglio = massima < 10 ? "Serve un cappotto pesante, soprattutto la sera." :
      massima < 17 ? "Una giacca basta per uscire di giorno." :
      massima < 23 ? "Si sta bene all'aperto: porta qualcosa di leggero per la sera." :
      "È già estate: tieni a portata di mano vestiti leggeri.";
    return pioggia > 70 ? consiglio + " Porta anche un ombrello." : consiglio;
  }

  function meteo(periodo) {
    const clima = pilota?.clima ?? scheda?.clima;
    if (!clima || clima.verification_status === "unavailable") return "";
    const mesi = /^Autunno\b/i.test(periodo) ? ["set", "nov", "gen"] : ["feb", "apr", "giu"];
    const fasi = ["Quando arrivi", "A metà semestre", "Prima di tornare"];
    const valori = mesi.map((mese, i) => ({
      fase: fasi[i], mese: nomeMese(mese).toLowerCase(),
      massima: clima.temperatura_massima_c?.[mese],
      minima: clima.temperatura_minima_c?.[mese],
      pioggia: clima.precipitazione_mm?.[mese],
    }));
    if (valori.some(({ massima, minima }) => !Number.isFinite(massima) || !Number.isFinite(minima))) return "";
    const gradi = valore => (pilota ? gradiInteri(valore) : formatoNumero.format(Math.round(valore) || 0)) + "°";
    return `
      <div class="citta-sezione-testa">
        <h2 id="citta-titolo-meteo">Che tempo trovi</h2>
        <span class="citta-nota">dal tuo arrivo alla partenza · medie storiche</span>
      </div>
      <div class="citta-griglia">${valori.map(({ fase, mese, massima, minima, pioggia }) => `
        <article class="citta-tempo">
          <div class="citta-tempo-testa"><h3>${fase}</h3><span>${mese}</span></div>
          <p class="citta-temperature"><strong>${gradi(massima)}</strong><span>di giorno<br>${gradi(minima)} la sera</span></p>
          <p>${consiglioMeteo(massima, pioggia)}</p>
        </article>`).join("")}</div>`;
  }

  function costi() {
    const leggiCosto = dato => dato?.verification_status !== "unavailable" && Number.isFinite(dato?.value)
      ? { valore: dato.value, valuta: dato.unit?.split("/")[0] || "EUR" } : null;
    const affittoReale = pilota ? { valore: pilota.affitto.valore, valuta: "EUR" } :
      leggiCosto(scheda?.costi?.affitto_stanza_condivisa);
    const speseReali = pilota ? { valore: pilota.spese_studente.valore, valuta: "EUR" } :
      leggiCosto(scheda?.costi?.costo_vita_senza_affitto);
    const affitto = affittoReale ?? { valore: 450, valuta: "EUR" };
    const spese = speseReali ?? affitto;
    const importo = ({ valore, valuta }) => pilota ? euroInteri(valore) :
      formatoNumero.format(valore) + " " + (valuta === "EUR" ? "€" : valuta);
    const totale = affitto.valuta === spese.valuta
      ? importo({ valore: pilota?.totale_mese ?? affitto.valore + spese.valore, valuta: affitto.valuta }) : null;
    const etichetta = pilota ? "stima" : affittoReale && speseReali ? "" : "dati di prova";
    const voci = [
      ["Affitto", affitto, "stanza in appartamento condiviso"],
      ["Spese di tutti i giorni", spese, "spesa, uscite, bus e telefono"],
    ];
    return `<section class="citta-sezione" aria-labelledby="citta-titolo-spese">
      <div class="citta-sezione-testa">
        <h2 id="citta-titolo-spese">Quanto spendi al mese</h2>
        ${etichetta ? `<span class="prova">${etichetta}</span>` : ""}
      </div>
      <div class="citta-griglia citta-griglia-spese">${voci.map(([titolo, costo, nota]) => `
        <div class="citta-costo">
          <h3 class="citta-etichetta">${titolo}</h3>
          <strong>≈ ${esc(importo(costo))}</strong>
          <span>${nota}</span>
        </div>`).join("")}</div>
      ${totale ? `<p class="citta-nota">In media circa ${esc(totale)} al mese in tutto.</p>` : ""}
    </section>`;
  }

  function giornata() {
    if (!prova?.scene?.length) return "";
    const momenti = [["mattina", "Mattina"], ["pomeriggio", "Pomeriggio"], ["sera", "Sera"]];
    return `<section class="citta-sezione" aria-labelledby="citta-titolo-giorno">
      <div class="citta-sezione-testa">
        <div class="citta-titolo-con-prova">
          <h2 id="citta-titolo-giorno">Un giorno a ${esc(citta.nome)}</h2>
          <span class="prova">di esempio</span>
        </div>
        ${prova.uscite?.length ? `<a class="vai" href="#gruppo">Vivilo con il gruppo di ${esc(citta.nome)} →</a>` : ""}
      </div>
      <div class="citta-griglia">${prova.scene.slice(0, momenti.length).map((voce, i) =>
        fotoConDidascalia(voce, ...momenti[i])).join("")}</div>
    </section>`;
  }

  function gruppo() {
    if (!prova?.uscite?.length) return "";
    const hash = [...id].reduce((valore, lettera) => (Math.imul(valore, 31) + lettera.codePointAt(0)) >>> 0, 0);
    const [minimo, massimo] = prova.intervalloStudenti ?? [80, 400];
    const studenti = prova.studenti ?? minimo + hash % (massimo - minimo + 1);
    return `<section class="citta-sezione" id="gruppo" aria-labelledby="citta-titolo-gruppo">
      <div class="citta-sezione-testa">
        <h2 id="citta-titolo-gruppo">Prossime uscite del gruppo</h2>
        <div class="citta-studenti" aria-describedby="citta-gruppo-prova">
          <span class="citta-avatar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
          <span><strong>${formatoNumero.format(studenti)} studenti</strong> in partenza o già lì</span>
        </div>
      </div>
      <div class="citta-griglia citta-griglia-uscite">${prova.uscite.map((voce, i) =>
        fotoConDidascalia(voce, "uscita-" + (i + 1), voce.data)).join("")}</div>
      <div class="citta-gruppo-azione">
        <a class="btn btn-pieno" href="#">Entra nel gruppo WhatsApp</a>
        <small id="citta-gruppo-prova">Numeri ed esperienze di esempio</small>
      </div>
    </section>`;
  }

  const titolo = citta.nome.endsWith(".") ? citta.nome : citta.nome + ".";
  pagina.innerHTML = `
    <section class="citta-copertina" aria-labelledby="citta-nome">
      ${foto("copertina", true)}
      <div class="citta-contenitore citta-primo-piano">
        <div class="citta-identita">
          <p class="citta-etichetta">Il tuo Erasmus a</p>
          <h1 id="citta-nome" style="--citta-caratteri:${[...titolo].length}">${esc(titolo)}</h1>
        </div>
        <div class="citta-preparativi" id="citta-preparativi"></div>
      </div>
    </section>
    <div class="citta-contenitore citta-contenuto">
      <div class="citta-intro">
        ${prova?.frase ? `<p class="citta-frase">${esempio(prova.frase)} <span class="prova">di esempio</span></p>` : ""}
        <div class="citta-pillole" id="citta-pillole"></div>
      </div>
      ${giornata()}
      <section class="citta-sezione" id="citta-meteo" aria-labelledby="citta-titolo-meteo" hidden></section>
      ${costi()}
      ${gruppo()}
      <section class="citta-sezione" id="racconti" aria-labelledby="citta-titolo-racconti">
        <div class="citta-sezione-testa">
          <h2 id="citta-titolo-racconti">Dicono gli studenti</h2>
          <a class="vai" href="racconti.html">Leggi tutti i racconti →</a>
        </div>
        <div id="racconti-citta"></div>
      </section>
    </div>`;

  for (const immagine of pagina.querySelectorAll(".citta-immagine")) {
    const caricata = () => immagine.parentElement.classList.add("citta-con-foto");
    immagine.addEventListener("load", caricata, { once: true });
    if (immagine.complete && immagine.naturalWidth) caricata();
  }

  function aggiornaContesto() {
    const c = Contesto.leggi();
    Testata.mostra(destinazioni.find(d => d.id === c.citta));
    const periodo = periodoScelto(c);
    const origine = typeof c.origine === "string" && c.origine.trim() ? "Da " + c.origine.replace(" — ", " · ") : "";
    const pillole = [citta.paese, periodo !== "Non lo so ancora" ? periodo : "", origine].filter(Boolean);
    $("citta-pillole").innerHTML = pillole.map(testo => `<span class="pillola">${esc(testo)}</span>`).join("") +
      `<a class="pillola linea" href="${percorso}">Modifica</a>`;
    $("citta-preparativi").innerHTML = preparativi(c);
    const tempo = meteo(periodo);
    $("citta-meteo").innerHTML = tempo;
    $("citta-meteo").hidden = !tempo;
  }
  aggiornaContesto();
  window.addEventListener("handover:scelta", aggiornaContesto);
  window.addEventListener("pageshow", e => { if (e.persisted) aggiornaContesto(); });

  let racconti;
  try {
    racconti = await Racconti.disegna($("racconti-citta"), id, {
      max: 3, compatti: true, nomeCitta: citta.nome,
      dopo: () => { $("citta-preparativi").innerHTML = preparativi(Contesto.leggi()); },
    });
  } catch (_) {
    $("racconti-citta").innerHTML = '<p class="citta-nota">I racconti non sono disponibili.</p>';
  }
  if (location.hash === "#racconti" || location.hash === "#gruppo") {
    $(location.hash.slice(1))?.scrollIntoView();
  }
  if (parametri.has("racconto")) racconti?.apri(parametri.get("racconto"));
})();
