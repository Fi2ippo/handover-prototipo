/* Meta (meta.html?id=iulm-nova): com'è andata a chi c'è stato. Quattro domande: soldi, esami, casa, aspettative. */
H.avvia(function (main) {
  const T = H.t, p = H.profilo;
  const acc = H.accordo(new URLSearchParams(location.search).get("id"));
  if (!acc) {
    main.innerHTML = `<section class="apertura"><h1 class="titolo">${T("meta.nonTrovata.titolo")}</h1><p class="sotto">${T("meta.nonTrovata.testo")}</p><div><a class="pulsante" href="index.html">${T("meta.nonTrovata.vai")}</a></div></section>`;
    return;
  }
  // Arrivi da un link senza aver detto chi sei: guardi la pagina come uno studente di quell'università.
  let ospite = false;
  if (!H.haProfilo() || p.uni !== acc.da || !acc.aree.includes(p.area)) {
    ospite = true;
    if (!H.haProfilo()) { p.uni = acc.da; p.area = acc.aree[0]; }
  }
  const da = H.uni(acc.da), a = H.uni(acc.a), nomeCitta = a.citta, pa = H.paese(a.paese);
  const racc = H.raccontiSu(acc.a), nTe = racc.filter(r => r.comeTe).length, nUni = racc.filter(r => r.stessaUni).length;
  document.title = nomeCitta + " · HANDOVER";

  // segno i racconti come letti: al rientro il sito ricorda quanti ne hai letti prima di partire
  const nuovi = racc.filter(r => !r.mio && !p.lette.includes(r.id)).map(r => r.id);
  if (nuovi.length && !ospite) { p.lette.push(...nuovi); H.salva(); }

  const numero = (testo, unita) => `<p class="numero">${testo}${unita ? `<small>${unita}</small>` : ""}</p>`;
  const nessuno = (chiave) => `<p class="numero nessuno">${T(chiave || "meta.nessuno")}</p>`;
  const U = H.D.ufficiali;

  /* ----- Soldi ----- */
  const cSpesa = H.cerchio(racc, "spesa_mese"), mSpesa = H.mediana(cSpesa.lista.map(r => r.spesa_mese));
  const forbice = H.forbiceBorsa(acc);
  const borsaDichiarata = H.mediana(racc.filter(r => r.stessaUni).map(r => r.borsa_mese));
  const esempio = U.borsa.esempi.find(e => e.paese === da.paese);
  const soldi = `
    <section class="domanda" id="soldi"><header><p class="occhiello">01</p><h2>${T("meta.soldi.domanda")}</h2></header>
      <div class="corpo">
        <div class="blocco">${mSpesa == null ? nessuno() : numero(H.euro(mSpesa), T("meta.soldi.unita"))}${H.daRacconti(cSpesa)}</div>
        <div class="blocco"><h3>${T("meta.soldi.tutti")}</h3><div id="striscia-spesa"></div>${racc.length ? H.legenda(racc) : ""}</div>
        <div class="conti">
          <div class="riga-borsa">
            <label class="campo"><span>${T("meta.soldi.borsaTua")}</span><input type="number" id="borsa" inputmode="numeric" min="0" max="2000" step="10" value="${p.borsa == null ? "" : p.borsa}" aria-describedby="borsa-aiuto"></label>
            ${borsaDichiarata != null ? `<button class="link-btn" id="usa-borsa">${T("meta.soldi.usa", { n: H.euro(borsaDichiarata), uni: H.esc(da.breve) })}</button>` : ""}
          </div>
          <p class="esito" id="esito-borsa" aria-live="polite"></p>
          <div class="blocco" id="borsa-aiuto">
            <p class="nota">${T("meta.soldi.nonUnica")} ${forbice ? T("meta.soldi.forbice", { da: H.esc(H.paese(da.paese).nome), a: H.esc(pa.nome), min: forbice.min, max: forbice.max, tipo: T("meta.soldi.tipo." + forbice.tipo) }) : ""}</p>
            ${forbice ? H.daUfficiale(U.borsa.fonte) : ""}
            ${esempio ? `<p class="nota">${H.esc(esempio.testo)}</p>${H.daUfficiale(esempio.fonte)}` : ""}
          </div>
        </div>
        ${H.numeroUfficiale(U.numeri.borsaDopo)}
      </div></section>`;

  /* ----- Esami (solo chi è partito dalla tua università: la convalida la decide lei) ----- */
  const tornati = racc.filter(r => r.stato === "tornato" && r.crediti_convalidati != null && r.crediti_previsti);
  tornati.forEach(r => { const q = r.crediti_convalidati / r.crediti_previsti; r._quota = q >= 1 ? "tutti" : q >= 0.8 ? "quasi" : "meno"; });
  const cEsami = H.cerchio(tornati, "crediti_convalidati", true);
  const delMioAteneo = tornati.filter(r => r.stessaUni);
  const perId = Object.fromEntries(racc.map(r => [r.id, r]));
  const gruppi = {};
  H.D.esami.forEach(e => {
    const r = perId[e.id_racconto]; if (!r || !r.stessaUni) return;
    const g = gruppi[e.esame_casa] || (gruppi[e.esame_casa] = { casa: e.esame_casa, arrivo: new Set(), esiti: { "convalidato": 0, "in parte": 0, "non convalidato": 0 }, te: false, crediti: e.crediti });
    g.arrivo.add(e.esame_arrivo); g.esiti[e.esito] = (g.esiti[e.esito] || 0) + 1; if (r.comeTe) g.te = true;
  });
  const righeEsami = Object.values(gruppi).sort((x, y) => y.te - x.te || x.casa.localeCompare(y.casa));
  const SEGNI = { "convalidato": "si", "in parte": "parte", "non convalidato": "no" };
  const tabellaEsami = righeEsami.length ? `
    <table class="esami"><caption>${T("meta.esami.tabella", { uni: H.esc(da.breve) })}</caption>
      <thead><tr><th scope="col">${T("meta.esami.colCasa", { uni: H.esc(da.breve) })}</th><th scope="col">${T("meta.esami.colArrivo", { citta: H.esc(nomeCitta) })}</th><th scope="col">${T("meta.esami.colEsito")}</th></tr></thead>
      <tbody>${righeEsami.map(g => `<tr><th scope="row">${H.esc(g.casa)}${g.te ? "" : `<small>${T("meta.esami.altroCorso")}</small>`}</th><td>${[...g.arrivo].map(H.esc).join("<br>")}<small>${g.crediti} ${T("meta.esami.crediti")}</small></td>
        <td>${Object.keys(SEGNI).filter(k => g.esiti[k]).map(k => `<span class="esito-esame"><span class="segno-e ${SEGNI[k]}" aria-hidden="true"></span>${T("meta.esami.esiti." + SEGNI[k], { n: g.esiti[k] })}</span>`).join("")}</td></tr>`).join("")}</tbody></table>
    <p class="da racconti"><b>${T("fiducia.racconti")}</b><span>${T("meta.esami.tabellaBase", { uni: H.esc(da.breve) })}</span>${H.prova()}</p>` : "";
  const esami = `
    <section class="domanda" id="esami"><header><p class="occhiello">02</p><h2>${T("meta.esami.domanda")}</h2></header>
      <div class="corpo">
        ${cEsami.tipo === "nessuno" ? `
          <div class="blocco">${nessuno("meta.esami.nessuno")}</div>
          <div class="vuoto-box"><p><strong>${T("meta.esami.vuotoTitolo", { uni: H.esc(da.breve), citta: H.esc(nomeCitta) })}</strong></p><p>${T("meta.vuoto.chiedi")}</p><ul>${H.D.guide.domandePerUfficio.map(d => `<li>${H.esc(d)}</li>`).join("")}</ul></div>` : `
          <div class="blocco">${numero(T("meta.esami.numero", { c: H.num(H.mediana(cEsami.lista.map(r => r.crediti_convalidati))), p: H.num(H.mediana(cEsami.lista.map(r => r.crediti_previsti))) }), T("meta.esami.unita"))}${H.daRacconti(cEsami)}</div>
          <div class="blocco"><h3>${T("meta.esami.quanti")}</h3>${H.conteggi(delMioAteneo, "_quota", [{ v: "tutti", nome: T("meta.esami.tutti") }, { v: "quasi", nome: T("meta.esami.quasi") }, { v: "meno", nome: T("meta.esami.meno") }])}</div>
          ${tabellaEsami}`}
        <div class="blocco"><p class="nota">${T("meta.esami.lingua", { lingue: H.esc(acc.lingueLezioni), livello: H.esc(acc.livelloRichiesto) })}</p>${H.daBando(acc)}</div>
        ${H.numeroUfficiale(U.numeri.corsiCambiati)}
      </div></section>`;

  /* ----- Casa ----- */
  const cAffitto = H.cerchio(racc, "affitto_mese"), mAffitto = H.mediana(cAffitto.lista.map(r => r.affitto_mese));
  const delPaese = (U.perPaese[a.paese] || {}).truffe || U.numeri.truffe;
  const casa = `
    <section class="domanda" id="casa"><header><p class="occhiello">03</p><h2>${T("meta.casa.domanda")}</h2></header>
      <div class="corpo">
        <div class="blocco">${mAffitto == null ? nessuno() : numero(H.euro(mAffitto), T("meta.casa.unita"))}${H.daRacconti(cAffitto)}</div>
        <div class="blocco"><h3>${T("meta.casa.tutti")}</h3><div id="striscia-affitto"></div></div>
        ${racc.length ? `
        <div class="blocco"><h3>${T("meta.casa.truffa")}</h3>${H.conteggi(racc, "truffa", [{ v: "no", nome: T("meta.casa.truffe.no") }, { v: "tentata", nome: T("meta.casa.truffe.tentata") }, { v: "si", nome: T("meta.casa.truffe.si") }])}</div>
        <div class="blocco"><h3>${T("meta.casa.quando")}</h3>${H.conteggi(racc, "casa_trovata", [{ v: "prima", nome: T("meta.casa.prima") }, { v: "dopo", nome: T("meta.casa.dopo") }])}</div>
        <div class="blocco"><h3>${T("meta.casa.difficolta")}</h3>${H.scala(racc, "casa_difficolta", T("meta.casa.facile"), T("meta.casa.difficile"))}
          <p class="da racconti"><b>${T("fiducia.racconti")}</b><span>${T("fiducia.base.tutti", { n: racc.length })} · ${H.anni(racc)}</span>${H.prova()}</p></div>` : ""}
        ${H.numeroUfficiale(delPaese)}
        ${H.numeroUfficiale(U.numeri.caparra)}
      </div></section>`;

  /* ----- Aspettative ----- */
  const cRif = H.cerchio(racc, "rifaresti"), siRif = cRif.lista.filter(r => r.rifaresti === "si").length;
  const aspettative = `
    <section class="domanda" id="aspettative"><header><p class="occhiello">04</p><h2>${T("meta.aspettative.domanda")}</h2></header>
      <div class="corpo">
        ${racc.length ? `
        <div class="blocco">${numero(T("meta.aspettative.numero", { si: siRif, n: cRif.lista.length }), T("meta.aspettative.unita"))}${H.daRacconti(cRif)}</div>
        <div class="blocco"><h3>${T("meta.aspettative.come")}</h3>${H.scala(racc, "come_aspettavi", T("meta.aspettative.diversa"), T("meta.aspettative.uguale"))}</div>
        <div class="blocco"><h3>${T("meta.aspettative.rifaresti")}</h3>${H.conteggi(racc, "rifaresti", [{ v: "si", nome: T("meta.aspettative.si") }, { v: "forse", nome: T("meta.aspettative.forse") }, { v: "no", nome: T("meta.aspettative.no") }])}
          <p class="da racconti"><b>${T("fiducia.racconti")}</b><span>${T("fiducia.base.tutti", { n: racc.length })} · ${H.anni(racc)}</span>${H.prova()}</p></div>` : `
        <div class="blocco">${nessuno()}</div>
        <div class="vuoto-box"><p><strong>${T("meta.vuoto.titolo", { citta: H.esc(nomeCitta) })}</strong></p><p>${T("meta.vuoto.testo")}</p><p><a href="rientro.html#racconto">${T("meta.vuoto.scrivi", { citta: H.esc(nomeCitta) })}</a></p></div>`}
        ${H.numeroUfficiale(U.numeri.integrazione)}
      </div></section>`;

  /* ----- Le parole ----- */
  const firma = (r) => `${H.punto(r)} <span>${r.mio ? `<mark>${T("meta.parole.tuo")}</mark> · ` : r.comeTe ? `<strong>${T("punti.comeTe")}</strong> · ` : ""}${H.esc(r.corso || (H.area(r.area) || {}).nome || "")} · ${H.esc((H.uni(r.universita_partenza) || {}).breve || r.universita_partenza)} → ${H.esc(nomeCitta)} · ${H.esc(r.anno)}, ${T("meta.parole.semestre", { n: r.semestre })}${r.stato === "in corso" ? " · " + T("meta.parole.inCorso") : ""}</span>`;
  const parole = racc.length ? `
    <section class="domanda" id="parole"><header><p class="occhiello">${T("meta.parole.occhiello", { n: racc.length })}</p><h2>${T("meta.parole.domanda")}</h2><p class="nota">${T("meta.parole.nota")}${H.prova()}</p></header>
      <div class="corpo"><ul class="parole">${racc.map(r => `
        <li class="parola">
          ${r.avrei_voluto_sapere ? `<p class="lab">${T("meta.parole.avrei")}</p><blockquote>${r.comeTe || r.mio ? `<mark>${H.esc(r.avrei_voluto_sapere)}</mark>` : H.esc(r.avrei_voluto_sapere)}</blockquote>` : ""}
          ${r.consiglio ? `<p class="cons"><span class="lab">${T("meta.parole.consiglio")}</span><br>${H.esc(r.consiglio)}</p>` : ""}
          <p class="firma">${firma(r)}</p>
        </li>`).join("")}</ul></div></section>` : "";

  /* ----- Pagina ----- */
  const salvata = () => p.salvate.includes(acc.id);
  main.innerHTML = `
    <section class="apertura">
      <p><a href="index.html">${T("meta.indietro")}</a></p>
      <h1 class="titolo rotta"><span class="da-uni">${H.esc(da.breve)} →</span> <span>${H.esc(nomeCitta)}</span></h1>
      <p class="sotto">${H.esc(a.nome)}, ${H.esc(pa.nome)}</p>
      ${ospite ? `<p class="nota"><mark>${T("meta.ospite", { uni: H.esc(H.uni(p.uni).breve), area: H.esc(H.area(p.area).nome.toLowerCase()) })}</mark> <a href="index.html">${T("meta.ospiteCambia")}</a></p>` : ""}
      <dl class="scheda-uff">
        <div><dt>${T("meta.scheda.posti")}</dt><dd>${acc.posti}</dd></div>
        <div><dt>${T("meta.scheda.durata")}</dt><dd>${T("meta.scheda.mesi", { n: acc.mesi })}</dd></div>
        <div><dt>${T("meta.scheda.lezioni")}</dt><dd>${H.esc(acc.lingueLezioni)}</dd></div>
        <div><dt>${T("meta.scheda.richiesto")}</dt><dd>${H.esc(acc.livelloRichiesto)}</dd></div>
      </dl>
      ${H.daBando(acc)}
      <div class="cerchio arriva">
        <p><strong>${racc.length ? T(racc.length === 1 ? "meta.cerchio.uno" : "meta.cerchio.titolo", { n: racc.length, citta: H.esc(nomeCitta) }) : T("meta.cerchio.zero", { citta: H.esc(nomeCitta) })}</strong>
          ${racc.length ? T("meta.cerchio.dettaglio", { te: nTe, uni: nUni - nTe, altri: racc.length - nUni, nomeUni: H.esc(H.uni(p.uni).breve) }) : T("meta.cerchio.zeroTesto")}</p>
        <p>${H.fila(racc, 5)}</p>
        ${racc.length ? H.legenda(racc) : ""}
        ${racc.length && !nTe ? `<p class="nota">${T("meta.cerchio.allargato")}</p>` : ""}
      </div>
      <nav class="indice" aria-label="${T("meta.indice")}">${["soldi", "esami", "casa", "aspettative"].map(s => `<a href="#${s}">${T("meta." + s + ".breve")}</a>`).join("")}${racc.length ? `<a href="#parole">${T("meta.parole.breve")}</a>` : ""}</nav>
    </section>
    ${soldi}${esami}${casa}${aspettative}${parole}
    <div class="azioni">
      <button class="pulsante" id="salva"></button>
      <button class="link-btn" id="scelgo">${T("meta.azioni.scelgo", { citta: H.esc(nomeCitta) })}</button>
      <p class="errore" role="status" id="avviso-salva"></p>
    </div>`;

  /* ----- Comportamenti ----- */
  const segniSpesa = () => [{ v: mSpesa, testo: T("meta.soldi.segnoMediana", { n: H.euro(mSpesa) }) }].concat(p.borsa != null ? [{ v: p.borsa, testo: T("meta.soldi.segnoBorsa", { n: H.euro(p.borsa) }), tu: true }] : []);
  const disegnaSpesa = () => H.striscia(main.querySelector("#striscia-spesa"), racc, "spesa_mese", { unita: "€", segni: mSpesa == null ? [] : segniSpesa() });
  function conti() {
    const el = main.querySelector("#esito-borsa");
    if (mSpesa == null) el.innerHTML = `<span>${T("meta.soldi.esitoVuoto")}</span>`;
    else if (p.borsa == null) el.innerHTML = `<span>${T("meta.soldi.esitoChiedi")}</span>`;
    else {
      const manca = Math.round(mSpesa - p.borsa);
      el.innerHTML = manca > 0 ? T("meta.soldi.esitoManca", { mese: H.euro(manca), totale: H.euro(manca * acc.mesi), mesi: acc.mesi }) : T("meta.soldi.esitoBasta");
    }
  }
  const campoBorsa = main.querySelector("#borsa");
  campoBorsa.addEventListener("input", () => {
    const n = parseFloat(campoBorsa.value);
    p.borsa = Number.isFinite(n) && n >= 0 && n <= 2000 ? n : null;
    H.salva(); conti(); disegnaSpesa();
  });
  const usa = main.querySelector("#usa-borsa");
  if (usa) usa.addEventListener("click", () => { campoBorsa.value = borsaDichiarata; campoBorsa.dispatchEvent(new Event("input")); campoBorsa.focus(); });
  conti(); disegnaSpesa();
  H.striscia(main.querySelector("#striscia-affitto"), racc, "affitto_mese", { unita: "€", segni: mAffitto == null ? [] : [{ v: mAffitto, testo: T("meta.soldi.segnoMediana", { n: H.euro(mAffitto) }) }] });

  const bSalva = main.querySelector("#salva"), avviso = main.querySelector("#avviso-salva");
  const scriviSalva = () => { bSalva.textContent = salvata() ? T("meta.azioni.vaiConfronto") : T("meta.azioni.confronta", { citta: nomeCitta }); };
  scriviSalva();
  bSalva.addEventListener("click", () => {
    if (salvata()) { location.href = "confronto.html"; return; }
    if (p.salvate.length >= 3) { avviso.textContent = T("inizio.massimo"); return; }
    p.salvate.push(acc.id); H.salva(); scriviSalva(); avviso.textContent = T("meta.azioni.aggiunta");
  });
  main.querySelector("#scelgo").addEventListener("click", () => {
    p.meta = acc.id; if (!p.momento || p.momento === "scelgo") p.momento = "parto";
    H.salva(); location.href = "prima-di-partire.html";
  });
});
