/* Inizio (index.html): chi sei → le mete della tua università, con i racconti che hanno. */
H.avvia(function (main) {
  const T = H.t, p = H.profilo;
  let ordine = "racconti", avvisoSalva = "";
  const MOMENTI = ["scelgo", "parto", "sono-li", "tornato"];
  const PROSSIMA = { parto: "prima-di-partire.html", "sono-li": "sul-posto.html", tornato: "rientro.html" };

  // La frase da completare: tre scelte (più la meta, se l'hai già).
  function frase(bozza) {
    const scelta = (id, valore, voci, vuoto) => `<select id="${id}" aria-label="${T("inizio.campi." + id)}">${vuoto ? `<option value="">${vuoto}</option>` : ""}${voci.map(([v, n]) => `<option value="${v}"${v === valore ? " selected" : ""}>${H.esc(n)}</option>`).join("")}</select>`;
    const mete = H.D.accordi.filter(a => a.da === bozza.uni && a.aree.includes(bozza.area)).map(a => [a.id, H.citta(a)]);
    const haMeta = bozza.momento && bozza.momento !== "scelgo" && mete.length;
    const unito = (pezzo) => `<span class="unito">${pezzo}.</span>`;       // il punto non va mai a capo da solo
    return `${T("inizio.frase.studio")} ${unito(scelta("area", bozza.area, H.D.aree.map(a => [a.id, a.nome.toLowerCase()]), T("inizio.frase.vuotoArea")))} ` +
      `${T("inizio.frase.uni")} ${unito(scelta("uni", bozza.uni, H.D.universita.filter(u => u.partenza).map(u => [u.id, u.nome]), T("inizio.frase.vuotoUni")))} ` +
      (haMeta ? `${scelta("momento", bozza.momento, MOMENTI.map(m => [m, T("inizio.momenti." + m)]))} ${unito(scelta("meta", bozza.meta, mete, T("inizio.frase.vuotoMeta")))}`
              : unito(scelta("momento", bozza.momento, MOMENTI.map(m => [m, T("inizio.momenti." + m)]), T("inizio.frase.vuotoMomento"))));
  }
  // Ogni menu della frase è largo quanto la scelta fatta (di suo sarebbe largo quanto la voce più lunga).
  function adatta() {
    const metro = document.createElement("span");
    metro.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:-9999px";
    main.querySelectorAll("#frase select").forEach(s => {
      s.parentNode.appendChild(metro);
      metro.textContent = s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : "";
      const stile = getComputedStyle(s);
      s.style.width = Math.ceil(metro.getBoundingClientRect().width + parseFloat(stile.paddingLeft) + parseFloat(stile.paddingRight) + 2) + "px";
    });
    metro.remove();
  }
  function leggiFrase() {
    const v = (id) => (main.querySelector("#" + id) ? main.querySelector("#" + id).value : "");
    return { area: v("area"), uni: v("uni"), momento: v("momento"), meta: v("meta") };
  }
  function applica(b) {
    const cambiaChi = b.uni !== p.uni || b.area !== p.area;
    Object.assign(p, { uni: b.uni, area: b.area, momento: b.momento });
    const valide = H.accordiPerMe().map(a => a.id);
    p.meta = b.momento === "scelgo" ? "" : (valide.includes(b.meta) ? b.meta : "");
    if (cambiaChi) p.salvate = p.salvate.filter(id => valide.includes(id));
    H.salva();
  }

  /* ----- Primo accesso: solo la frase ----- */
  function primoAccesso(bozza, errore) {
    main.innerHTML = `
      <section class="apertura">
        <p class="occhiello">${T("inizio.promessa")}</p>
        <h1 class="frase" id="frase">${frase(bozza)}</h1>
        <p class="errore" role="alert">${errore || ""}</p>
        <div><button class="pulsante" id="vai">${T("inizio.vai")}</button></div>
      </section>
      <section class="patti">
        <div><h2>${T("inizio.trovi.titolo")}</h2><ul>${T("inizio.trovi.voci").map(v => `<li>${v}</li>`).join("")}</ul></div>
        <div><h2>${T("inizio.nonE.titolo")}</h2><ul>${T("inizio.nonE.voci").map(v => `<li>${v}</li>`).join("")}</ul></div>
      </section>`;
    adatta();
    main.querySelector("#frase").addEventListener("change", (e) => { const id = e.target.id; primoAccesso(leggiFrase()); main.querySelector("#" + id).focus(); });
    main.querySelector("#vai").addEventListener("click", () => {
      const b = leggiFrase();
      if (!b.area || !b.uni || !b.momento) return primoAccesso(b, T("inizio.errore"));
      if (b.momento !== "scelgo" && !b.meta) return primoAccesso(b, T("inizio.erroreMeta"));
      applica(b); elenco(true);
    });
  }

  /* ----- Con il profilo: le mete ----- */
  function riga(acc) {
    const racc = H.raccontiSu(acc.a), te = racc.filter(r => r.comeTe).length, u = H.uni(acc.a);
    const spesa = H.cerchio(racc, "spesa_mese"), tornati = H.cerchio(racc.filter(r => r.stato === "tornato"), "crediti_convalidati", true);
    return { acc, racc, te, u, spesa, tornati,
      mSpesa: H.mediana(spesa.lista.map(r => r.spesa_mese)),
      mCrediti: H.mediana(tornati.lista.map(r => r.crediti_convalidati)), mPrevisti: H.mediana(tornati.lista.map(r => r.crediti_previsti)) };
  }
  function elenco(fuoco) {
    const righe = H.accordiPerMe().map(riga);
    const ordini = {
      racconti: (a, b) => b.te - a.te || b.racc.length - a.racc.length,
      costo: (a, b) => (a.mSpesa == null) - (b.mSpesa == null) || a.mSpesa - b.mSpesa,
      crediti: (a, b) => (a.mCrediti == null) - (b.mCrediti == null) || b.mCrediti / b.mPrevisti - a.mCrediti / a.mPrevisti
    };
    righe.sort(ordini[ordine]);
    const nRacc = righe.reduce((s, r) => s + r.racc.length, 0), nTe = righe.reduce((s, r) => s + r.te, 0);
    const salvate = p.salvate.map(H.accordo).filter(Boolean);
    const metaMia = p.meta && H.accordo(p.meta);

    main.innerHTML = `
      <section class="apertura">
        <p class="frase piccola" id="frase">${frase(p)}</p>
        <h1 class="titolo" id="titolo" tabindex="-1">${T(righe.length === 1 ? "inizio.titoloUna" : "inizio.titolo", { n: righe.length })} ${nTe ? T("inizio.titoloTe", { n: nRacc, te: nTe }) : T("inizio.titoloNoTe", { n: nRacc })}</h1>
        ${H.legenda([])}
      </section>
      ${metaMia && PROSSIMA[p.momento] ? `<div class="adesso"><p>${T("inizio.adesso." + p.momento, { citta: H.esc(H.citta(metaMia)) })}</p><a class="pulsante piccolo" href="${PROSSIMA[p.momento]}">${T("inizio.adessoVai." + p.momento)}</a></div>` : ""}
      <div class="ordina" role="group" aria-label="${T("inizio.ordina.nome")}"><span>${T("inizio.ordina.nome")}</span>
        ${["racconti", "costo", "crediti"].map(o => `<button class="salva" data-ordine="${o}" aria-pressed="${o === ordine}">${T("inizio.ordina." + o)}</button>`).join("")}</div>
      <ul class="mete arriva">${righe.map(r => `
        <li class="meta-riga">
          <div><h3><a href="meta.html?id=${r.acc.id}">${H.esc(r.u.citta)}</a></h3>
            <p class="dove">${H.esc(r.u.nome)} · ${H.esc(H.paese(r.u.paese).nome)} · ${T("inizio.lezioni", { lingue: H.esc(r.acc.lingueLezioni) })}</p></div>
          <div class="fatti">
            <p class="fatto"><b>${r.mSpesa == null ? "—" : H.euro(r.mSpesa)}</b><span>${r.mSpesa == null ? T("inizio.nessunaSpesa") : T("inizio.spesa", { base: T("fiducia.baseBreve." + r.spesa.tipo, { n: r.spesa.lista.length, uni: H.uni(p.uni).breve }) })}</span></p>
            <p class="fatto"><b>${r.mCrediti == null ? "—" : T("inizio.creditiNumero", { c: H.num(r.mCrediti), p: H.num(r.mPrevisti) })}</b><span>${r.mCrediti == null ? T("inizio.nessunCredito", { uni: H.uni(p.uni).breve }) : T("inizio.crediti", { base: T("fiducia.baseBreve." + r.tornati.tipo, { n: r.tornati.lista.length, uni: H.uni(p.uni).breve }) })}</span></p>
            <p class="fatto racc">${H.fila(r.racc, 3)}<span style="display:block;margin-top:6px">${r.racc.length ? T(r.racc.length === 1 ? "inizio.raccontoUno" : "inizio.racconti", { n: r.racc.length, te: r.te }) : T("inizio.zeroRacconti")}</span></p>
          </div>
          <button class="salva" data-salva="${r.acc.id}" aria-pressed="${p.salvate.includes(r.acc.id)}" aria-label="${T(p.salvate.includes(r.acc.id) ? "inizio.togliDa" : "inizio.aggiungiA", { citta: H.esc(r.u.citta) })}">${T(p.salvate.includes(r.acc.id) ? "inizio.nelConfronto" : "inizio.confronta")}</button>
        </li>`).join("")}</ul>
      <p class="errore" role="status" style="margin-top:12px">${avvisoSalva}</p>
      <p class="nota" style="margin-top:12px">${T("inizio.notaMete")}</p>
      ${salvate.length ? `<div class="barra-confronto"><span>${T(salvate.length === 1 ? "inizio.barraUna" : "inizio.barra", { citta: salvate.map(a => H.esc(H.citta(a))).join(", ") })}</span>${salvate.length > 1 ? `<a class="pulsante piccolo" href="confronto.html">${T("inizio.barraVai")}</a>` : ""}</div>` : ""}`;
    avvisoSalva = "";
    adatta();

    main.querySelector("#frase").addEventListener("change", (e) => {
      const b = leggiFrase(), id = e.target.id;
      if (!b.area || !b.uni || !b.momento) return;
      applica(b); elenco(); const s = main.querySelector("#" + id); if (s) s.focus();
    });
    main.querySelectorAll("[data-ordine]").forEach(b => b.addEventListener("click", () => { ordine = b.dataset.ordine; elenco(); main.querySelector(`[data-ordine="${ordine}"]`).focus(); }));
    main.querySelectorAll("[data-salva]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.salva, i = p.salvate.indexOf(id);
      if (i >= 0) p.salvate.splice(i, 1);
      else if (p.salvate.length >= 3) avvisoSalva = T("inizio.massimo");
      else p.salvate.push(id);
      H.salva(); elenco(); main.querySelector(`[data-salva="${id}"]`).focus();
    }));
    if (fuoco) main.querySelector("#titolo").focus();
  }

  if (H.haProfilo() && p.momento) elenco(); else primoAccesso({ area: p.area, uni: p.uni, momento: p.momento, meta: p.meta });
});
