/* =========================================================
   HANDOVER — base comune a tutte le pagine.
   1. carica i dati (cartella /data)            4. i punti (ogni punto = un racconto)
   2. testi dell'interfaccia: t("chiave")       5. etichette di fiducia (da dove viene un dato)
   3. profilo dello studente (nel browser)      6. testata, menu e piè di pagina
   Le pagine chiamano H.avvia(function () { ... }) e trovano tutto pronto.
   ========================================================= */
const H = (() => {
  const CHIAVE = "handover-profilo-v2";
  const D = {};                 // tutti i dati letti dai file
  let testi = {};
  let profilo = null;

  /* ---------- 1. Dati ---------- */

  // Legge un file CSV (anche quello esportato da Google Fogli): virgole o punti e virgola, testi tra virgolette.
  function leggiCsv(testo) {
    testo = testo.replace(/^﻿/, "");
    const primaRiga = testo.slice(0, testo.indexOf("\n") < 0 ? testo.length : testo.indexOf("\n"));
    const sep = (primaRiga.match(/;/g) || []).length > (primaRiga.match(/,/g) || []).length ? ";" : ",";
    const righe = [[]]; let campo = "", dentro = false;
    for (let i = 0; i < testo.length; i++) {
      const c = testo[i];
      if (dentro) {
        if (c === '"' && testo[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') dentro = false;
        else campo += c;
      } else if (c === '"') dentro = true;
      else if (c === sep) { righe[righe.length - 1].push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && testo[i + 1] === "\n") i++;
        righe[righe.length - 1].push(campo); campo = ""; righe.push([]);
      } else campo += c;
    }
    righe[righe.length - 1].push(campo);
    const nomi = righe.shift().map(n => n.trim());
    return righe.filter(r => r.some(v => v.trim() !== ""))
      .map(r => Object.fromEntries(nomi.map((n, i) => [n, (r[i] || "").trim()])));
  }

  const CAMPI_NUMERO = ["spesa_mese", "affitto_mese", "borsa_mese", "casa_difficolta", "crediti_previsti", "crediti_convalidati", "come_aspettavi"];
  function sistemaRacconto(r) {
    CAMPI_NUMERO.forEach(c => { const n = parseFloat(String(r[c]).replace(",", ".")); r[c] = Number.isFinite(n) ? n : null; });
    r.contato = r.contato ? String(r.contato).split("|").map(s => s.trim()).filter(Boolean) : [];
    return r;
  }

  async function carica() {
    const file = (nome) => fetch("data/" + nome).then(r => { if (!r.ok) throw new Error(nome); return nome.endsWith(".csv") ? r.text() : r.json(); });
    const [imp, uni, acc, uff, guide, tx, racc, esami] = await Promise.all(
      ["impostazioni.json", "universita.json", "accordi.json", "ufficiali.json", "guide.json", "testi.it.json", "racconti.csv", "esami.csv"].map(file));
    Object.assign(D, { impostazioni: imp, aree: uni.aree, paesi: uni.paesi, universita: uni.universita, accordi: acc.accordi, ufficiali: uff, guide });
    testi = tx;
    D.racconti = leggiCsv(racc).map(sistemaRacconto).filter(r => (r.pubblicabile || "si").toLowerCase() !== "no");
    D.esami = leggiCsv(esami);
  }

  /* ---------- 2. Testi ---------- */

  // t("meta.soldi.domanda", { citta: "Lisbona" }) → cerca la frase in data/testi.it.json e riempie {citta}.
  function t(chiave, valori) {
    let v = chiave.split(".").reduce((o, k) => (o == null ? o : o[k]), testi);
    if (v == null) { console.warn("Testo mancante:", chiave); return "[" + chiave + "]"; }
    if (valori && typeof v === "string") v = v.replace(/\{(\w+)\}/g, (_, k) => (valori[k] != null ? valori[k] : ""));
    return v;
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // 1050 → "1.050" · 25.5 → "25,5" (scritto a mano: non tutti i browser mettono il punto alle migliaia in italiano)
  const num = (n) => { const [i, d] = String(Math.round(n * 10) / 10).split("."); return i.replace(/\B(?=(\d{3})+$)/g, ".") + (d ? "," + d : ""); };
  const euro = (n) => num(Math.round(n)) + " €";
  const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  function data(iso) {            // "2026-11-16" → "16 nov 2026" · "2026-11" → "nov 2026"
    const [a, m, g] = String(iso).split("-").map(Number);
    return (g ? g + " " : "") + MESI[(m || 1) - 1] + " " + a;
  }

  /* ---------- 3. Profilo (resta nel browser dello studente) ---------- */

  const profiloVuoto = () => ({ uni: "", area: "", momento: "", meta: "", partenza: "", borsa: null, salvate: [], spunte: {}, lette: [], racconti: [] });
  function leggiProfilo() {
    try { return Object.assign(profiloVuoto(), JSON.parse(localStorage.getItem(CHIAVE)) || {}); } catch (e) { return profiloVuoto(); }
  }
  function salva() {
    try { localStorage.setItem(CHIAVE, JSON.stringify(profilo)); } catch (e) { /* navigazione privata: il sito funziona lo stesso, senza ricordare */ }
    disegnaTestata();
  }
  function cancellaTutto() { try { localStorage.removeItem(CHIAVE); } catch (e) {} profilo = profiloVuoto(); disegnaTestata(); }
  const haProfilo = () => !!(profilo.uni && profilo.area && uni(profilo.uni));

  /* ---------- Modello: università, accordi, racconti ---------- */

  const uni = (id) => D.universita.find(u => u.id === id);
  const area = (id) => D.aree.find(a => a.id === id);
  const paese = (codice) => D.paesi[codice] || { nome: codice, gruppoErasmus: null };
  const accordo = (id) => D.accordi.find(a => a.id === id);
  const accordiPerMe = () => D.accordi.filter(a => a.da === profilo.uni && a.aree.includes(profilo.area));
  const citta = (acc) => uni(acc.a).citta;

  // Tutti i racconti su una meta (università di arrivo), con tre segni:
  // comeTe = stessa università di partenza e stessa area · stessaUni = stessa università · mio = scritto su questo dispositivo
  function raccontiSu(idArrivo) {
    const miei = profilo.racconti.map(r => Object.assign({}, r, { mio: true }));
    return D.racconti.concat(miei).filter(r => r.universita_arrivo === idArrivo).map(r => Object.assign({}, r, {
      stessaUni: r.universita_partenza === profilo.uni,
      comeTe: r.universita_partenza === profilo.uni && r.area === profilo.area
    })).sort((a, b) => (b.mio ? 4 : 0) + (b.comeTe ? 2 : 0) + (b.stessaUni ? 1 : 0) - ((a.mio ? 4 : 0) + (a.comeTe ? 2 : 0) + (a.stessaUni ? 1 : 0)) || String(b.anno).localeCompare(String(a.anno)));
  }

  // "Il cerchio": su quali racconti si calcola un numero. Si parte da chi è come te; se sono meno di 3 si allarga,
  // e l'etichetta lo dice sempre. soloUni = non uscire dalla tua università (per gli esami: la convalida la decide lei).
  function cerchio(racc, campo, soloUni) {
    const con = racc.filter(r => (typeof campo === "function" ? campo(r) : r[campo]) != null && (typeof campo === "function" ? campo(r) : r[campo]) !== "");
    const te = con.filter(r => r.comeTe), un = con.filter(r => r.stessaUni);
    if (te.length >= 3) return { lista: te, tipo: "comeTe" };
    if (un.length >= 3 || soloUni) return { lista: un, tipo: un.length ? "uni" : "nessuno" };
    return { lista: con, tipo: con.length ? "tutti" : "nessuno" };
  }
  function mediana(numeri) {
    const n = numeri.filter(v => v != null).sort((a, b) => a - b);
    if (!n.length) return null;
    return n.length % 2 ? n[(n.length - 1) / 2] : (n[n.length / 2 - 1] + n[n.length / 2]) / 2;
  }
  function anni(racc) {           // "dal 2023 al 2026"
    const a = racc.map(r => parseInt(r.anno, 10)).filter(Boolean);
    if (!a.length) return "";
    const min = Math.min(...a), max = Math.max(...a) + 1;
    return t("fiducia.anni", { da: min, a: max });
  }

  // La forbice ufficiale della borsa dipende dai gruppi di costo dei due paesi (Guida Erasmus+ 2026).
  function forbiceBorsa(acc) {
    const g1 = paese(uni(acc.da).paese).gruppoErasmus, g2 = paese(uni(acc.a).paese).gruppoErasmus;
    if (!g1 || !g2) return null;
    const tipo = g2 < g1 ? "piuCaro" : g2 > g1 ? "menoCaro" : "simile";      // gruppo 1 = più caro
    return Object.assign({ tipo }, D.ufficiali.borsa.forbici[tipo]);
  }

  /* ---------- 4. I punti ---------- */

  const classePunto = (r) => (r.mio ? "mio" : r.comeTe ? "te" : "altri");
  const chiE = (r) => (r.mio ? t("punti.mio") : r.comeTe ? t("punti.comeTe") : t("punti.altri")) + " · " + esc(uni(r.universita_partenza) ? uni(r.universita_partenza).breve : r.universita_partenza) + ", " + esc(r.anno);
  const punto = (r, i) => `<span class="pt ${classePunto(r) === "te" ? "" : classePunto(r)}" style="--i:${i || 0}" title="${chiE(r)}"></span>`;
  function fila(racc, postiVuoti) {
    if (!racc.length) return `<span class="fila" aria-hidden="true">${"<span class=\"pt posto\"></span>".repeat(postiVuoti || 0)}</span>`;
    return `<span class="fila" aria-hidden="true">${racc.map(punto).join("")}</span>`;
  }
  function legenda(racc) {
    const voci = [];
    if (racc.some(r => r.mio)) voci.push(`<span><span class="pt mio"></span>${t("punti.mio")}</span>`);
    voci.push(`<span><span class="pt"></span>${t("punti.comeTe")}</span>`, `<span><span class="pt altri"></span>${t("punti.altri")}</span>`);
    return `<p class="legenda">${voci.join("")}</p>`;
  }

  // Disegna una striscia: ogni racconto è un punto messo sul suo valore (es. la spesa al mese).
  // opz.segni = righe verticali con una scritta, es. la mediana o "la tua borsa".
  function striscia(el, racc, campo, opz) {
    opz = opz || {};
    const disegna = () => {
      const W = Math.max(280, el.clientWidth), R = W < 480 ? 7 : 8, PASSO = 2 * R + 3;
      const dati = racc.filter(r => r[campo] != null);
      const segni = (opz.segni || []).filter(s => s.v != null);
      if (!dati.length) {
        el.innerHTML = `<svg class="punti" viewBox="0 0 ${W} 44" role="img" aria-label="${esc(t("punti.nessuno"))}"><line class="vuoto" x1="4" x2="${W - 4}" y1="16" y2="16"/><text x="0" y="40">${esc(t("punti.nessuno"))}</text></svg>`;
        return;
      }
      const tutti = dati.map(r => r[campo]).concat(segni.map(s => s.v));
      let min = Math.floor(Math.min(...tutti) / 50) * 50, max = Math.ceil(Math.max(...tutti) / 50) * 50;
      if (max - min < 200) { min -= 50; max += 50; }
      if (min < 0) min = 0;
      const M = R + 4, x = (v) => M + (v - min) / (max - min) * (W - 2 * M);
      const messi = [];
      dati.slice().sort((a, b) => a[campo] - b[campo]).forEach(r => {
        const px = x(r[campo]); let liv = 0;
        while (messi.some(p => p.liv === liv && Math.abs(p.px - px) < 2 * R + 2)) liv++;
        messi.push({ r, px, liv });
      });
      const livelli = Math.max(...messi.map(p => p.liv)) + 1;
      const ALTO = segni.length * 19 + 8, base = ALTO + livelli * PASSO, H2 = base + 34;
      let svg = `<line class="asse" x1="0" x2="${W}" y1="${base + 6}" y2="${base + 6}"/>`;
      segni.forEach((s, i) => {
        const sx = x(s.v), aDestra = sx > W * 0.62, ty = 13 + i * 19;
        svg += `<line class="${s.tu ? "segno-tu" : "segno"}" x1="${sx}" x2="${sx}" y1="${ty - 11}" y2="${base + 6}"/>`;
        if (s.tu) { const lw = s.testo.length * 7.1 + 10; svg += `<rect class="sfondo-tu" x="${aDestra ? sx - lw - 4 : sx + 4}" y="${ty - 12}" width="${lw}" height="17"/>`; }
        svg += `<text class="forte" x="${aDestra ? sx - 8 : sx + 8}" y="${ty}" text-anchor="${aDestra ? "end" : "start"}">${esc(s.testo)}</text>`;
      });
      messi.forEach((p, i) => {
        svg += `<circle class="p-${classePunto(p.r)}" style="--i:${i}" cx="${p.px.toFixed(1)}" cy="${base - R - p.liv * PASSO}" r="${p.r.comeTe || p.r.mio ? R : R - 1}"><title>${chiE(p.r)}: ${p.r[campo]} ${esc(opz.unita || "")}</title></circle>`;
      });
      svg += `<text x="0" y="${base + 26}">${min} ${esc(opz.unita || "")}</text><text x="${W}" y="${base + 26}" text-anchor="end">${max} ${esc(opz.unita || "")}</text>`;
      const valori = dati.map(r => r[campo]);
      const voce = t("punti.riassunto", { n: dati.length, min: Math.min(...valori), max: Math.max(...valori), unita: opz.unita || "", mediana: mediana(valori) });
      el.innerHTML = `<svg class="punti" viewBox="0 0 ${W} ${H2}" width="${W}" height="${H2}" role="img" aria-label="${esc(voce)}">${svg}</svg>`;
    };
    disegna();
    if (window.ResizeObserver) { let largo = el.clientWidth; new ResizeObserver(() => { if (Math.abs(el.clientWidth - largo) > 4) { largo = el.clientWidth; disegna(); } }).observe(el); }
  }

  // Conteggi a categorie: [{ v: "si", nome: "Sì" }, ...] → una riga per categoria, con i punti e il numero.
  function conteggi(racc, campo, categorie) {
    return `<ul class="conteggi">${categorie.map(c => {
      const q = racc.filter(r => String(r[campo]) === String(c.v));
      return `<li><span class="cosa">${esc(c.nome)}</span><span class="quanti"><span class="n ${q.length ? "" : "zero"}">${q.length}</span>${fila(q)}</span></li>`;
    }).join("")}</ul>`;
  }
  // Scala da 1 a 5 (es. "era come te l'aspettavi?"): cinque caselle, i punti dentro la loro.
  function scala(racc, campo, nomeMin, nomeMax) {
    const celle = [1, 2, 3, 4, 5].map(v => `<div>${racc.filter(r => r[campo] === v).map(punto).join("")}</div>`).join("");
    const m = mediana(racc.map(r => r[campo]));
    return `<div role="img" aria-label="${esc(t("punti.scala", { n: racc.length, min: nomeMin, max: nomeMax, mediana: m == null ? "–" : m }))}"><div class="scala">${celle}</div><div class="scala-nomi"><span>${esc(nomeMin)}</span><span>${esc(nomeMax)}</span></div></div>`;
  }

  /* ---------- 5. Etichette di fiducia ---------- */

  const prova = () => (D.impostazioni.datiDimostrativi ? ` <span class="prova">${t("fiducia.dimostrativo")}</span>` : "");
  // "RACCONTI · 4 di studenti come te · dal 2023 al 2026"
  function daRacconti(c) {
    if (!c.lista.length) return "";
    const pochi = c.lista.length < D.impostazioni.sogliaPochiRacconti ? " · " + t("fiducia.pochi") : "";
    return `<p class="da racconti"><b>${t("fiducia.racconti")}</b><span>${t("fiducia.base." + c.tipo, { n: c.lista.length, uni: esc(haProfilo() ? uni(profilo.uni).breve : "") })} · ${anni(c.lista)}${pochi}</span>${prova()}</p>`;
  }
  // "UFFICIALE · ESNsurvey XV · controllato il 16 nov 2026"
  function daUfficiale(idFonte) {
    const f = D.ufficiali.fonti.find(x => x.id === idFonte);
    if (!f) return "";
    return `<p class="da"><b>${t(f.tipo === "ricerca" ? "fiducia.ricerca" : "fiducia.ufficiale")}</b><span><a href="metodo.html#fonte-${f.id}">${esc(f.sigla)}</a>${f.campione ? " · " + esc(f.campione) : ""} · ${t("fiducia.controllato", { quando: data(f.controllato) })}</span></p>`;
  }
  function daBando(acc) {
    return `<p class="da"><b>${t("fiducia.ufficiale")}</b><span>${t("fiducia.bando", { uni: esc(uni(acc.da).breve) })} · ${t("fiducia.controllatoMese", { quando: data(acc.verificato) })}</span>${prova()}</p>`;
  }
  function numeroUfficiale(n) {     // un numero pubblico con la sua frase e la sua fonte
    return `<div class="ufficiale"><p><strong>${esc(n.valore)}</strong> ${esc(n.testo)}.</p>${daUfficiale(n.fonte)}</div>`;
  }

  /* ---------- 6. Testata, menu, piè di pagina ---------- */

  const PAGINE = [["index.html", "menu.mete"], ["confronto.html", "menu.confronto"], ["prima-di-partire.html", "menu.prima"], ["sul-posto.html", "menu.posto"], ["rientro.html", "menu.rientro"]];
  const paginaAttuale = () => (location.pathname.split("/").pop() || "index.html");
  function disegnaTestata() {
    const el = document.getElementById("testata"); if (!el) return;
    const qui = paginaAttuale() === "meta.html" ? "index.html" : paginaAttuale();
    const nSalvate = profilo.salvate.filter(id => accordo(id)).length;
    el.innerHTML = `
      <p class="avviso">${t("avviso.testo")} <a href="metodo.html">${t("avviso.link")}</a></p>
      <header class="testata">
        <a class="marchio" href="index.html" aria-label="${t("menu.casa")}">
          <svg viewBox="0 0 34 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="var(--rosso)"/><circle class="m-vuoto" cx="26" cy="9" r="6.75" fill="var(--carta)" stroke="var(--rosso)" stroke-width="2.5"/></svg>HANDOVER</a>
        <nav class="menu" aria-label="${t("menu.nome")}">${PAGINE.map(([file, k]) =>
          `<a href="${file}"${file === qui ? ' aria-current="page"' : ""}>${t(k)}${file === "confronto.html" && nSalvate ? `<span class="conta" aria-label="${t("menu.salvate", { n: nSalvate })}">${nSalvate}</span>` : ""}</a>`).join("")}</nav>
      </header>`;
  }
  function disegnaPiede() {
    const el = document.getElementById("piede"); if (!el) return;
    el.innerHTML = `<footer class="piede"><div><span>${t("piede.firma")}</span><span>${t("piede.non")} · <a href="metodo.html">${t("piede.metodo")}</a></span></div></footer>`;
  }

  function avvia(pagina) {
    profilo = leggiProfilo();
    const main = document.getElementById("contenuto");
    carica().then(() => {
      // pulizia: mete salvate o scelte che non esistono più nei dati
      profilo.salvate = profilo.salvate.filter(id => accordo(id));
      if (profilo.meta && !accordo(profilo.meta)) profilo.meta = "";
      disegnaTestata(); disegnaPiede();
      pagina(main);
    }).catch((e) => {
      console.error(e);
      main.innerHTML = `<div class="apertura"><h1 class="titolo">Non riesco a leggere i dati.</h1><p class="sotto">${location.protocol === "file:"
        ? "Hai aperto la pagina con un doppio clic: il browser blocca la lettura dei file. Aprila con <strong>Live Server</strong> in VS Code, oppure dal sito online."
        : "Ricarica la pagina. Se continua, manca un file nella cartella <code>data</code> (guarda la console)."}</p></div>`;
    });
  }

  return {
    avvia, t, esc, euro, num, data, D,
    get profilo() { return profilo; }, salva, cancellaTutto, haProfilo,
    uni, area, paese, accordo, accordiPerMe, citta, raccontiSu, cerchio, mediana, anni, forbiceBorsa,
    punto, fila, legenda, striscia, conteggi, scala,
    daRacconti, daUfficiale, daBando, numeroUfficiale, prova
  };
})();
