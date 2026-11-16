/* Confronto (confronto.html): 2 o 3 mete fianco a fianco, sulle stesse domande. Decide lo studente, non un punteggio. */
H.avvia(function (main) {
  const T = H.t, p = H.profilo;

  function disegna() {
    const scelte = p.salvate.map(H.accordo).filter(Boolean);
    if (!H.haProfilo()) {
      main.innerHTML = `<section class="apertura"><h1 class="titolo">${T("confronto.titolo")}</h1><p class="sotto">${T("comune.primaChiSei")}</p><div><a class="pulsante" href="index.html">${T("comune.vaiInizio")}</a></div></section>`;
      return;
    }
    if (scelte.length < 2) {
      const altre = H.accordiPerMe();
      main.innerHTML = `
        <section class="apertura"><h1 class="titolo">${T("confronto.titolo")}</h1>
          <p class="sotto">${T(scelte.length ? "confronto.vuotoUna" : "confronto.vuoto", { citta: scelte.length ? H.esc(H.citta(scelte[0])) : "" })}</p></section>
        <div class="scelte" role="group" aria-label="${T("confronto.scegli")}">${altre.map(a => `<button class="salva" data-salva="${a.id}" aria-pressed="${p.salvate.includes(a.id)}">${H.esc(H.citta(a))}</button>`).join("")}</div>`;
      attiva(); return;
    }

    const col = scelte.map(acc => {
      const racc = H.raccontiSu(acc.a);
      const cS = H.cerchio(racc, "spesa_mese"), cA = H.cerchio(racc, "affitto_mese"), cR = H.cerchio(racc, "rifaresti");
      const cE = H.cerchio(racc.filter(r => r.stato === "tornato"), "crediti_convalidati", true);
      const mS = H.mediana(cS.lista.map(r => r.spesa_mese));
      return { acc, racc, cS, cA, cR, cE, mS, u: H.uni(acc.a),
        mA: H.mediana(cA.lista.map(r => r.affitto_mese)),
        mC: H.mediana(cE.lista.map(r => r.crediti_convalidati)), mP: H.mediana(cE.lista.map(r => r.crediti_previsti)),
        truffe: racc.filter(r => r.truffa === "si" || r.truffa === "tentata").length,
        si: cR.lista.filter(r => r.rifaresti === "si").length,
        manca: mS != null && p.borsa != null ? Math.round(mS - p.borsa) : null };
    });
    const base = (c) => (c.lista.length ? `<span class="base">${T("fiducia.baseBreve." + c.tipo, { n: c.lista.length, uni: H.uni(p.uni).breve })}${c.lista.length < H.D.impostazioni.sogliaPochiRacconti ? " · " + T("fiducia.pochi") : ""}</span>` : "");
    const cella = (c, grande, sotto, parole) => `<div class="c-cella"><span class="chi">${H.esc(c.u.citta)}</span><b${parole ? ' class="parole-b"' : ""}>${grande}</b>${sotto || ""}</div>`;
    const riga = (titolo, nota, celle) => `<div class="c-riga"><h3>${titolo}${nota ? `<small>${nota}</small>` : ""}</h3>${celle.join("")}</div>`;
    const vuoto = `<span class="base">${T("confronto.nessuno")}</span>`;

    main.innerHTML = `
      <section class="apertura"><h1 class="titolo" id="titolo" tabindex="-1">${T("confronto.titolo")}</h1>
        <p class="sotto">${T("confronto.sotto")}</p>${H.legenda([])}</section>
      <div class="confronto arriva" style="--colonne:${col.length}">
        <div class="c-riga c-testa"><h3><span class="sr">${T("confronto.voce")}</span></h3>${col.map(c => `
          <div class="c-cella"><h2><a href="meta.html?id=${c.acc.id}">${H.esc(c.u.citta)}</a></h2><span class="base">${H.esc(c.u.nome)}</span>
            <p style="margin-top:8px">${H.fila(c.racc, 3)}</p><span class="base">${c.racc.length ? T(c.racc.length === 1 ? "inizio.raccontoUno" : "inizio.racconti", { n: c.racc.length, te: c.racc.filter(r => r.comeTe).length }) : T("inizio.zeroRacconti")}</span>
            <button class="link-btn" data-togli="${c.acc.id}" aria-label="${T("inizio.togliDa", { citta: H.esc(c.u.citta) })}">${T("confronto.togli")}</button></div>`).join("")}</div>
        ${riga(T("confronto.spesa"), T("confronto.spesaNota"), col.map(c => cella(c, c.mS == null ? "—" : H.euro(c.mS), c.mS == null ? vuoto : base(c.cS))))}
        ${riga(T("confronto.manca"), p.borsa == null ? T("confronto.mancaChiedi") : T("confronto.mancaNota", { borsa: H.euro(p.borsa) }), col.map(c => cella(c, c.manca == null ? "—" : c.manca > 0 ? H.euro(c.manca) : T("confronto.basta"), c.manca != null && c.manca > 0 ? `<span class="base">${T("confronto.mancaTotale", { totale: H.euro(c.manca * c.acc.mesi), mesi: c.acc.mesi })}</span>` : (c.mS == null ? vuoto : ""), c.manca != null && c.manca <= 0)))}
        ${riga(T("confronto.crediti"), T("confronto.creditiNota", { uni: H.esc(H.uni(p.uni).breve) }), col.map(c => cella(c, c.mC == null ? "—" : T("inizio.creditiNumero", { c: H.num(c.mC), p: H.num(c.mP) }), c.mC == null ? vuoto : base(c.cE))))}
        ${riga(T("confronto.affitto"), "", col.map(c => cella(c, c.mA == null ? "—" : H.euro(c.mA), c.mA == null ? vuoto : base(c.cA))))}
        ${riga(T("confronto.truffe"), T("confronto.truffeNota"), col.map(c => cella(c, c.racc.length ? T("confronto.suN", { si: c.truffe, n: c.racc.length }) : "—", c.racc.length ? `<span class="base">${T("fiducia.chi.tutti")}</span>` : vuoto)))}
        ${riga(T("confronto.rifarebbero"), "", col.map(c => cella(c, c.cR.lista.length ? T("confronto.suN", { si: c.si, n: c.cR.lista.length }) : "—", c.cR.lista.length ? `<span class="base">${T("fiducia.chi." + c.cR.tipo, { uni: H.uni(p.uni).breve })}</span>` : vuoto)))}
        ${riga(T("confronto.lezioni"), T("confronto.lezioniNota"), col.map(c => cella(c, H.esc(c.acc.lingueLezioni), `<span class="base">${T("confronto.richiesto", { livello: H.esc(c.acc.livelloRichiesto) })}</span>`, true)))}
        <div class="c-riga"><h3>${T("confronto.decidi")}</h3>${col.map(c => `<div class="c-cella"><button class="pulsante ${p.meta === c.acc.id ? "" : "secondo"} piccolo" data-scelgo="${c.acc.id}">${T(p.meta === c.acc.id ? "confronto.scelta" : "confronto.scelgo", { citta: H.esc(c.u.citta) })}</button></div>`).join("")}</div>
      </div>
      <label class="campo" style="max-width:260px;margin-top:28px"><span>${T("meta.soldi.borsaTua")}</span><input type="number" id="borsa" inputmode="numeric" min="0" max="2000" step="10" value="${p.borsa == null ? "" : p.borsa}"><small>${T("confronto.borsaAiuto")}</small></label>
      <p class="nota" style="margin-top:20px">${T("confronto.nota")}${H.prova()}</p>
      ${col.length < 3 ? `<p style="margin-top:12px"><a href="index.html">${T("confronto.aggiungi")}</a></p>` : ""}`;
    attiva();
  }

  function attiva() {
    main.querySelectorAll("[data-salva]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.salva, i = p.salvate.indexOf(id);
      if (i >= 0) p.salvate.splice(i, 1); else if (p.salvate.length < 3) p.salvate.push(id);
      H.salva(); disegna();
      const dopo = main.querySelector(`[data-salva="${id}"]`) || main.querySelector("#titolo"); if (dopo) dopo.focus();
    }));
    main.querySelectorAll("[data-togli]").forEach(b => b.addEventListener("click", () => {
      p.salvate = p.salvate.filter(id => id !== b.dataset.togli); H.salva(); disegna();
      const tit = main.querySelector("#titolo") || main.querySelector("h1"); if (tit) { tit.tabIndex = -1; tit.focus(); }
    }));
    main.querySelectorAll("[data-scelgo]").forEach(b => b.addEventListener("click", () => {
      p.meta = b.dataset.scelgo; if (!p.momento || p.momento === "scelgo") p.momento = "parto";
      H.salva(); location.href = "prima-di-partire.html";
    }));
    const borsa = main.querySelector("#borsa");
    if (borsa) borsa.addEventListener("change", () => { const n = parseFloat(borsa.value); p.borsa = Number.isFinite(n) && n >= 0 && n <= 2000 ? n : null; H.salva(); disegna(); main.querySelector("#borsa").focus(); });
  }
  disegna();
});
