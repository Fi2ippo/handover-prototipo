/* Le tre pagine pratiche: prima-di-partire.html, sul-posto.html, rientro.html.
   Stessa struttura: la tua meta, una lista corta di cose da fare (le spunte si salvano), e accanto cosa dicono i racconti.
   Quale pagina è lo dice <body data-pagina="prima | posto | rientro">. Il modulo del racconto è in fondo a questo file. */
H.avvia(function (main) {
  const T = H.t, p = H.profilo, pagina = document.body.dataset.pagina, U = H.D.ufficiali;

  function disegna(fuoco) {
    if (!H.haProfilo()) {
      main.innerHTML = `<section class="apertura"><h1 class="titolo">${T(pagina + ".titoloVuoto")}</h1><p class="sotto">${T("comune.primaChiSei")}</p><div><a class="pulsante" href="index.html">${T("comune.vaiInizio")}</a></div></section>${pagina === "rientro" ? '<div id="zona-racconto"></div>' : ""}`;
      if (pagina === "rientro") racconto(main.querySelector("#zona-racconto"));
      return;
    }
    const acc = H.accordo(p.meta), mete = H.accordiPerMe();
    const sceltaMeta = `<label class="campo" style="max-width:320px"><span>${T("comune.qualeMeta")}</span><select id="meta"><option value="">${T("comune.scegli")}</option>${mete.map(a => `<option value="${a.id}"${a.id === p.meta ? " selected" : ""}>${H.esc(H.citta(a))}</option>`).join("")}</select></label>`;
    if (!acc) {
      main.innerHTML = `<section class="apertura"><h1 class="titolo">${T(pagina + ".titoloVuoto")}</h1><p class="sotto">${T(pagina + ".senzaMeta")}</p>${sceltaMeta}</section>${pagina === "rientro" ? '<div id="zona-racconto"></div>' : ""}`;
      ascoltaMeta();
      if (pagina === "rientro") racconto(main.querySelector("#zona-racconto"));
      return;
    }
    const nomeCitta = H.citta(acc), racc = H.raccontiSu(acc.a), a = H.uni(acc.a), da = H.uni(acc.da);
    const lista = H.D.guide[pagina], fatte = lista.filter(s => p.spunte[pagina + "-" + s.id]).length;

    // Quanti giorni mancano (solo "prima di partire")
    let conto = "";
    if (pagina === "prima") {
      const giorni = p.partenza ? Math.ceil((new Date(p.partenza + "T00:00") - new Date(new Date().toDateString())) / 864e5) : null;
      conto = `<div class="quando-parti"><label class="campo"><span>${T("prima.quando")}</span><input type="date" id="partenza" value="${H.esc(p.partenza || "")}"></label>
        <p class="esito" aria-live="polite">${giorni == null ? `<span>${T("prima.senzaData")}</span>` : giorni > 0 ? T("prima.mancano", { n: giorni }) : T("prima.partito")}</p></div>`;
    }

    main.innerHTML = `
      <section class="apertura">
        <p class="occhiello">${T(pagina + ".occhiello")}</p>
        <h1 class="titolo" id="titolo" tabindex="-1">${T(pagina + ".titolo", { citta: H.esc(nomeCitta) })}</h1>
        <p class="sotto">${T(pagina + ".sotto")}</p>
        ${conto}
        <p class="nota">${T("comune.conferma")} <a href="#cambia-meta">${T("comune.cambiaMeta")}</a></p>
      </section>
      <section class="domanda"><header><h2>${T(pagina + ".lista")}</h2><p class="fatte" id="fatte" aria-live="polite">${T("comune.fatte", { n: fatte, tot: lista.length })}</p></header>
        <div class="corpo"><ul class="passi">${lista.map(s => passo(s, acc, racc)).join("")}</ul></div></section>
      ${pagina === "posto" ? `
      <section class="domanda" id="aiuto"><header><h2>${T("posto.aiuto")}</h2></header>
        <div class="corpo"><ul class="aiuto">${H.D.guide.aiuto.map(v => `<li>${v.grande ? `<span class="grande">${H.esc(v.grande)}</span>` : ""}<b>${H.esc(v.titolo)}</b><p>${H.esc(v.testo)}</p>${v.numero ? H.numeroUfficiale((U.perPaese[a.paese] || {})[v.numero] || U.numeri[v.numero]) : ""}${v.fonte ? H.daUfficiale(v.fonte) : ""}</li>`).join("")}</ul></div></section>` : ""}
      ${pagina === "rientro" ? `
      <section class="domanda"><header><h2>${T("rientro.strano.titolo")}</h2></header>
        <div class="corpo"><div class="prosa">${T("rientro.strano.testo").map(x => `<p>${x}</p>`).join("")}</div>${H.daUfficiale("gaw00")}${H.daUfficiale("hess23")}</div></section>
      <div id="zona-racconto"></div>` : ""}
      <section class="domanda" id="cambia-meta"><header><h2>${T("comune.altraMeta")}</h2></header><div class="corpo">${sceltaMeta}
        <p><a href="meta.html?id=${acc.id}">${T("comune.tornaMeta", { citta: H.esc(nomeCitta) })}</a></p></div></section>`;

    main.querySelectorAll(".passo input").forEach(c => c.addEventListener("change", () => {
      p.spunte[c.id] = c.checked; H.salva();
      main.querySelector("#fatte").textContent = T("comune.fatte", { n: lista.filter(s => p.spunte[pagina + "-" + s.id]).length, tot: lista.length });
    }));
    const dataP = main.querySelector("#partenza");
    if (dataP) dataP.addEventListener("change", () => { p.partenza = dataP.value; H.salva(); disegna(); main.querySelector("#partenza").focus(); });
    ascoltaMeta();
    if (pagina === "rientro") racconto(main.querySelector("#zona-racconto"));
    if (fuoco) main.querySelector("#titolo").focus();
    if (location.hash && !fuoco) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  }
  function ascoltaMeta() {
    const s = main.querySelector("#meta");
    if (s) s.addEventListener("change", () => { if (!s.value) return; p.meta = s.value; if (!p.momento || p.momento === "scelgo") p.momento = "parto"; H.salva(); disegna(true); window.scrollTo(0, 0); });
  }

  // Una cosa da fare: spunta, chi la fa, perché, entro quando, il numero pubblico e cosa dicono i racconti.
  function passo(s, acc, racc) {
    const id = pagina + "-" + s.id, a = H.uni(acc.a);
    let scade = "";
    if (s.giorniPrima && p.partenza) {
      const d = new Date(p.partenza + "T00:00"); d.setDate(d.getDate() - s.giorniPrima);
      const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      scade = `<p class="scade">${T(d < new Date() ? "prima.scaduta" : "prima.entro", { quando: H.data(iso) })}</p>`;
    } else if (s.giorniPrima) scade = `<p class="scade">${T("prima.giorniPrima", { n: s.giorniPrima })}</p>`;
    const num = s.numero ? ((H.D.ufficiali.perPaese[a.paese] || {})[s.numero] || H.D.ufficiali.numeri[s.numero]) : null;
    return `<li class="passo"><input type="checkbox" id="${id}"${p.spunte[id] ? " checked" : ""}><label for="${id}">${H.esc(s.titolo)}</label>
      <div class="dett"><p class="chi-fa">${T("comune.chi")}: ${H.esc(s.chi)}</p>${scade}<p>${H.esc(s.testo)}</p>
        ${daiRacconti(s.racconti, acc, racc)}
        ${num ? H.numeroUfficiale(num) : ""}${s.fonte ? H.daUfficiale(s.fonte) : ""}
        ${s.link === "rientro" ? `<p><a href="rientro.html#racconto">${T("posto.vaiRacconto")}</a></p>` : s.link ? `<p><a href="meta.html?id=${acc.id}#${s.link}">${T("comune.vediRacconti", { citta: H.esc(a.citta) })}</a></p>` : ""}</div></li>`;
  }
  function daiRacconti(cosa, acc, racc) {
    if (!cosa) return "";
    const nomeCitta = H.citta(acc), breve = H.uni(acc.da).breve;
    let frase = "", c = null;
    if (cosa === "casa" && racc.length) {
      c = { lista: racc, tipo: "tutti" };
      frase = T("passi.casa", { citta: H.esc(nomeCitta), prima: racc.filter(r => r.casa_trovata === "prima").length, n: racc.length, truffe: racc.filter(r => r.truffa === "si" || r.truffa === "tentata").length });
    } else if (cosa === "borsa") {
      const un = racc.filter(r => r.stessaUni && r.borsa_mese != null);
      if (un.length) { c = { lista: un, tipo: "uni" }; frase = T("passi.borsa", { uni: H.esc(breve), citta: H.esc(nomeCitta), n: H.euro(H.mediana(un.map(r => r.borsa_mese))) }); }
    } else if (cosa === "spesa") {
      c = H.cerchio(racc, "spesa_mese"); const m = H.mediana(c.lista.map(r => r.spesa_mese));
      if (m != null) frase = T("passi.spesa", { citta: H.esc(nomeCitta), n: H.euro(m) }) + (p.borsa != null && m > p.borsa ? " " + T("passi.manca", { n: H.euro(m - p.borsa) }) : "");
    } else if (cosa === "crediti") {
      c = H.cerchio(racc.filter(r => r.stato === "tornato"), "crediti_convalidati", true);
      if (c.lista.length) frase = T("passi.crediti", { uni: H.esc(breve), citta: H.esc(nomeCitta), c: H.num(H.mediana(c.lista.map(r => r.crediti_convalidati))), p: H.num(H.mediana(c.lista.map(r => r.crediti_previsti))) });
    } else if (cosa === "corsi") {
      const r = racc.find(x => x.stessaUni && x.consiglio && /cors|esam|Learning/i.test(x.consiglio + x.avrei_voluto_sapere));
      if (r) { c = { lista: [r], tipo: r.comeTe ? "comeTe" : "uni" }; frase = `«${H.esc(r.avrei_voluto_sapere)}»`; }
    }
    if (!frase) return `<div class="dai-racconti"><p class="nota">${T("passi.nessuno", { citta: H.esc(nomeCitta) })}</p></div>`;
    return `<div class="dai-racconti"><p><strong>${frase}</strong></p>${H.daRacconti(c)}</div>`;
  }

  /* ---------- Il racconto: chi torna lo lascia a chi parte dopo ---------- */
  // I campi hanno gli stessi nomi delle colonne di data/racconti.csv (e delle domande del questionario del gruppo).
  function racconto(el) {
    const R = (k, v) => T("racconto." + k, v);
    const mioAcc = H.accordo(p.meta);
    const arrivi = H.D.universita.filter(u => H.D.accordi.some(a => a.a === u.id && (!p.uni || a.da === p.uni)));
    const scelte = (nome, voci, tipo) => `<div class="scelte">${voci.map(([v, n]) => `<label><input type="${tipo || "radio"}" name="${nome}" value="${v}">${H.esc(n)}</label>`).join("")}</div>`;
    const miei = p.racconti;
    el.innerHTML = `
      <section class="domanda" id="racconto"><header><p class="occhiello">${R("occhiello")}</p><h2>${R("titolo")}</h2>
        <p class="nota">${R("perche")}</p>${p.lette.length ? `<p><mark>${R(p.lette.length === 1 ? "lettoUno" : "letti", { n: p.lette.length })}</mark></p>` : ""}</header>
        <div class="corpo">
          <div id="fatto"></div>
          ${miei.length ? `<div class="blocco"><h3>${R("tuoi")}</h3><ul class="aiuto">${miei.map(r => `<li><b>${H.esc((H.uni(r.universita_arrivo) || {}).citta || "")} · ${H.esc(r.anno)}</b><p>${H.esc(r.avrei_voluto_sapere)}</p><p><button class="link-btn" data-scarica="${r.id}">${R("scarica")}</button> · <button class="link-btn" data-cancella="${r.id}">${R("cancella")}</button></p></li>`).join("")}</ul></div>` : ""}
          <form class="modulo" id="modulo" novalidate>
            <div class="due">
              <label class="campo"><span>${R("uniPartenza")}</span><select name="universita_partenza" required>${H.D.universita.filter(u => u.partenza).map(u => `<option value="${u.id}"${u.id === p.uni ? " selected" : ""}>${H.esc(u.nome)}</option>`).join("")}</select></label>
              <label class="campo"><span>${R("area")}</span><select name="area" required>${H.D.aree.map(x => `<option value="${x.id}"${x.id === p.area ? " selected" : ""}>${H.esc(x.nome)}</option>`).join("")}</select></label>
              <label class="campo"><span>${R("corso")}</span><input type="text" name="corso" maxlength="80" autocomplete="off"></label>
              <label class="campo"><span>${R("arrivo")}</span><select name="universita_arrivo" required><option value="">${T("comune.scegli")}</option>${arrivi.map(u => `<option value="${u.id}"${mioAcc && mioAcc.a === u.id ? " selected" : ""}>${H.esc(u.citta)} · ${H.esc(u.nome)}</option>`).join("")}</select></label>
              <label class="campo"><span>${R("anno")}</span><select name="anno" required>${["2026/27", "2025/26", "2024/25", "2023/24"].map((x, i) => `<option${i === 1 ? " selected" : ""}>${x}</option>`).join("")}</select></label>
              <fieldset class="campo"><legend>${R("semestre")}</legend>${scelte("semestre", [["1", R("primo")], ["2", R("secondo")]])}</fieldset>
            </div>
            <fieldset class="campo"><legend>${R("stato")}</legend>${scelte("stato", [["tornato", R("tornato")], ["in corso", R("inCorso")]])}</fieldset>

            <h3>${R("parteParole")}</h3>
            <label class="campo"><span>${R("avrei")}</span><small>${R("avreiAiuto")}</small><textarea name="avrei_voluto_sapere" maxlength="400" required></textarea></label>
            <label class="campo"><span>${R("consiglio")}</span><textarea name="consiglio" maxlength="300"></textarea></label>

            <h3>${R("parteSoldi")}</h3>
            <div class="due">
              <label class="campo"><span>${R("spesa")}</span><small>${R("spesaAiuto")}</small><input type="number" name="spesa_mese" inputmode="numeric" min="100" max="4000" required></label>
              <label class="campo"><span>${R("affitto")}</span><small>${R("affittoAiuto")}</small><input type="number" name="affitto_mese" inputmode="numeric" min="0" max="3000"></label>
              <label class="campo"><span>${R("borsa")}</span><small>${R("borsaAiuto")}</small><input type="number" name="borsa_mese" inputmode="numeric" min="0" max="2000"></label>
            </div>

            <h3>${R("parteCasa")}</h3>
            <fieldset class="campo"><legend>${R("casaTrovata")}</legend>${scelte("casa_trovata", [["prima", R("prima")], ["dopo", R("dopo")]])}</fieldset>
            <fieldset class="campo"><legend>${R("difficolta")}</legend>${scelte("casa_difficolta", [1, 2, 3, 4, 5].map(n => [String(n), n === 1 ? R("d1") : n === 5 ? R("d5") : String(n)]))}</fieldset>
            <fieldset class="campo"><legend>${R("truffa")}</legend>${scelte("truffa", [["no", R("truffaNo")], ["tentata", R("truffaTentata")], ["si", R("truffaSi")]])}</fieldset>

            <h3>${R("parteEsami")}</h3>
            <div class="due">
              <label class="campo"><span>${R("previsti")}</span><input type="number" name="crediti_previsti" inputmode="numeric" min="0" max="90"></label>
              <label class="campo"><span>${R("convalidati")}</span><small>${R("convalidatiAiuto")}</small><input type="number" name="crediti_convalidati" inputmode="numeric" min="0" max="90"></label>
            </div>

            <h3>${R("parteCitta")}</h3>
            <fieldset class="campo"><legend>${R("aspettavi")}</legend>${scelte("come_aspettavi", [1, 2, 3, 4, 5].map(n => [String(n), n === 1 ? R("a1") : n === 5 ? R("a5") : String(n)]))}</fieldset>
            <fieldset class="campo"><legend>${R("rifaresti")}</legend>${scelte("rifaresti", [["si", R("si")], ["forse", R("forse")], ["no", R("no")]])}</fieldset>

            <fieldset class="campo"><legend>${R("permesso")}</legend>${scelte("pubblicabile", [["si", R("permessoSi")]], "checkbox")}<small>${R("permessoAiuto")}</small></fieldset>
            <p class="errore" role="alert" id="errori"></p>
            <div><button class="pulsante" type="submit">${R("invia")}</button></div>
            <p class="nota">${R("dove")}</p>
          </form>
        </div></section>`;

    const modulo = el.querySelector("#modulo"), errori = el.querySelector("#errori");
    const COLONNE = ["id", "quando", "universita_partenza", "area", "corso", "universita_arrivo", "anno", "semestre", "stato", "contato", "dove_info", "avrei_voluto_sapere", "spesa_mese", "affitto_mese", "borsa_mese", "casa_trovata", "casa_difficolta", "truffa", "crediti_previsti", "crediti_convalidati", "come_aspettavi", "rifaresti", "consiglio", "pubblicabile"];
    const NUMERI = ["spesa_mese", "affitto_mese", "borsa_mese", "casa_difficolta", "crediti_previsti", "crediti_convalidati", "come_aspettavi"];

    modulo.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(modulo), r = {}, mancano = [];
      COLONNE.forEach(c => { r[c] = (f.get(c) || "").toString().trim(); });
      modulo.querySelectorAll("[aria-invalid]").forEach(x => x.removeAttribute("aria-invalid"));
      const serve = (nome, ok, chiave) => { if (!ok) { mancano.push(R("errori." + chiave)); const c = modulo.querySelector(`[name="${nome}"]`); if (c) c.setAttribute("aria-invalid", "true"); } };
      serve("universita_arrivo", r.universita_arrivo, "arrivo");
      serve("avrei_voluto_sapere", r.avrei_voluto_sapere.length >= 10, "avrei");
      serve("spesa_mese", +r.spesa_mese >= 100 && +r.spesa_mese <= 4000, "spesa");
      serve("crediti_convalidati", !r.crediti_convalidati || !r.crediti_previsti || +r.crediti_convalidati <= +r.crediti_previsti, "crediti");
      serve("pubblicabile", r.pubblicabile === "si", "permesso");
      if (mancano.length) { errori.innerHTML = R("errori.titolo") + " " + mancano.join(" · "); const primo = modulo.querySelector('[aria-invalid="true"]'); if (primo) primo.focus(); return; }
      NUMERI.forEach(c => { r[c] = r[c] === "" ? null : Number(r[c]); });
      r.id = "mio-" + Date.now(); r.quando = new Date().toISOString().slice(0, 7); r.contato = []; r.stato = r.stato || "tornato"; r.semestre = r.semestre || "";
      p.racconti.push(r);
      if (p.momento !== "sono-li") p.momento = r.stato === "in corso" ? "sono-li" : "tornato";
      H.salva();
      const u = H.uni(r.universita_arrivo), acc = H.D.accordi.find(a => a.a === r.universita_arrivo && a.da === r.universita_partenza);
      const quanti = H.D.racconti.concat(p.racconti).filter(x => x.universita_arrivo === r.universita_arrivo && x.universita_partenza === r.universita_partenza).length;
      racconto(el);
      const fatto = el.querySelector("#fatto");
      fatto.innerHTML = `<div class="fatto-box" tabindex="-1" id="fatto-box"><h3>${R("fatto.titolo")}</h3>
        <p>${R(quanti === 1 ? "fatto.primo" : "fatto.ennesimo", { n: quanti, citta: H.esc(u.citta), uni: H.esc(H.uni(r.universita_partenza).breve) })} <span class="pt mio"></span></p>
        <p>${R("fatto.dove")}</p>
        <div class="scelte">${acc ? `<a class="pulsante piccolo" href="meta.html?id=${acc.id}#parole">${R("fatto.vedi", { citta: H.esc(u.citta) })}</a>` : ""}<button class="pulsante secondo piccolo" data-scarica="${r.id}">${R("scarica")}</button></div></div>`;
      attivaMiei();
      el.querySelector("#fatto-box").focus();
    });

    function attivaMiei() {
      el.querySelectorAll("[data-scarica]").forEach(b => { b.onclick = () => {
        const r = p.racconti.find(x => x.id === b.dataset.scarica); if (!r) return;
        const cella = (v) => { v = v == null ? "" : Array.isArray(v) ? v.join("|") : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
        const csv = "﻿" + COLONNE.join(",") + "\n" + COLONNE.map(c => cella(r[c])).join(",") + "\n";
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        link.download = "handover-racconto-" + r.universita_arrivo + ".csv";
        document.body.appendChild(link); link.click(); link.remove();
      }; });
      el.querySelectorAll("[data-cancella]").forEach(b => { b.onclick = () => {
        if (!confirm(R("confermaCancella"))) return;
        p.racconti = p.racconti.filter(x => x.id !== b.dataset.cancella); H.salva(); racconto(el);
        el.querySelector("#racconto h2").tabIndex = -1; el.querySelector("#racconto h2").focus();
      }; });
    }
    attivaMiei();
  }

  disegna();
});
