/* =========================================================
   Racconti degli studenti: elenco con filtri + finestra di lettura.
   Ogni racconto è collegato a: città · università di partenza · area · periodo.
   I filtri partono dal profilo dello studente (Contesto): "Come te" = stessa
   università e stessa area. Aprire un racconto lo segna come letto (checklist).
   ========================================================= */
const Racconti = (() => {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  let tutti = null;
  async function carica() {
    if (!tutti) { const r = await fetch("data/racconti-prova.json"); tutti = (await r.json()).racconti; }
    return tutti;
  }
  const stagione = (p) => String(p || "").split(" ")[0];

  function filtri(c, lista) {
    const [uni, area] = (c.origine || "").split(" — ");
    const f = [
      { id: "come", nome: "Como tú", nota: uni && area ? `${uni} · ${area}` : "", prova: r => uni && r.uniPartenza === uni && r.area === area },
      { id: "uni", nome: "La misma universidad", nota: uni || "", prova: r => uni && r.uniPartenza === uni },
      { id: "periodo", nome: "El mismo período", nota: c.periodo ? stagione(c.periodo) : "", prova: r => c.periodo && stagione(r.periodo) === stagione(c.periodo) },
      { id: "tutti", nome: "Todas", nota: "", prova: () => true }
    ];
    return f.map(x => Object.assign(x, { n: lista.filter(x.prova).length })).filter(x => x.id === "tutti" || x.n > 0);
  }

  function scheda(r, c) {
    const [uni, area] = (c.origine || "").split(" — ");
    const comeTe = uni && r.uniPartenza === uni && r.area === area;
    const letto = (c.lette || []).includes(r.id);
    return `<button type="button" class="racconto${comeTe ? " tuo" : ""}" data-racconto="${r.id}">
      <span class="autore"><span class="avatar${letto ? " vuoto" : ""}">${esc(r.nome[0])}</span><span><b>${esc(r.nome)}</b><span>${esc(r.uniPartenza)} · ${esc(r.area)} · ${esc(r.periodo)}</span></span>${comeTe ? '<span class="pillola nera mini">Como tú</span>' : ""}${letto ? '<span class="pillola mini">Leída</span>' : ""}</span>
      <span class="frase">“${esc(r.frase)}”</span>
      <span class="fatti"><span><b>${r.affitto} €</b><span>alquiler al mes</span></span><span><b>${r.esami[0]} de ${r.esami[1]}</b><span>asignaturas convalidadas</span></span><span><b>${esc(r.aspettative)}</b><span>de lo previsto</span></span></span>
    </button>`;
  }

  function citazione(r, nomeCitta) {
    const percorso = [r.area, r.uniPartenza].filter(Boolean).join(", ") + (nomeCitta ? " → " + nomeCitta : "");
    return `<button type="button" class="citta-racconto" data-racconto="${esc(r.id)}">
      <span class="citta-citazione">«${esc(r.frase)}»</span>
      <span class="citta-autore">Experiencia de prueba · ${esc(percorso)}</span>
    </button>`;
  }

  function finestra(r) {
    const velo = document.createElement("div");
    velo.className = "velo"; velo.setAttribute("role", "dialog"); velo.setAttribute("aria-modal", "true"); velo.setAttribute("aria-label", "Experiencia de " + r.nome);
    velo.innerHTML = `<div class="finestra">
      <div class="finestra-testa"><span>Experiencia · ${esc(r.uniArrivo)}</span><button class="chiudi" type="button" data-chiudi aria-label="Cerrar">×</button></div>
      <div class="finestra-corpo">
        <div class="autore"><span class="avatar grande">${esc(r.nome[0])}</span><span><b style="font-size:18px">${esc(r.nome)}</b><span>${[r.uniPartenza, r.area].filter(Boolean).map(esc).join(" · ")} → ${esc(r.uniArrivo)} · ${esc(r.periodo)}</span></span><span class="prova" style="margin-left:auto">${r.personale ? "Tu experiencia" : "experiencia de prueba"}</span></div>
        <h2 class="h1" style="font-size:40px;margin-top:22px">“${esc(r.frase)}”</h2>
        ${r.esami ? `<div class="sezioni-racconto">
          <div class="scheda"><div class="etichetta">Presupuesto</div><div class="numero" style="font-size:44px;margin-top:8px">${r.spesa} € al mes</div><p class="grigio" style="font-size:14px;margin:8px 0 0">De los cuales: ${r.affitto} € de alquiler.</p></div>
          <div class="scheda"><div class="etichetta">Asignaturas</div><div class="numero" style="font-size:44px;margin-top:8px">${r.esami[0]} de ${r.esami[1]} convalidadas</div><p class="grigio" style="font-size:14px;margin:8px 0 0">${esc(r.esamiNota)}</p></div>
          <div class="scheda"><div class="etichetta">Alojamiento</div><p style="font-size:16px;font-weight:700;margin:8px 0 0">${esc(r.casa)}</p></div>
          <div class="scheda"><div class="etichetta">Expectativas</div><p style="font-size:16px;font-weight:700;margin:8px 0 0">${esc(r.aspettative)} de lo que esperaba</p></div>
        </div>` : ""}
      </div></div>`;
    const prima = document.activeElement;
    const chiudi = () => { velo.remove(); document.removeEventListener("keydown", tasto); if (prima) prima.focus(); };
    const tasto = (e) => { if (e.key === "Escape") chiudi(); };
    velo.addEventListener("click", (e) => { if (e.target === velo || e.target.closest("[data-chiudi]")) chiudi(); });
    document.addEventListener("keydown", tasto);
    document.body.appendChild(velo);
    velo.querySelector("[data-chiudi]").focus();
    return chiudi;
  }

  // Disegna l'elenco completo o le citazioni della pagina città.
  async function disegna(el, citta, opz) {
    opz = opz || {};
    const personali = () => (opz.compatti ? Contesto.leggi().racconti : []).filter(r => r.citta === citta);
    const lista = (await carica().catch(errore => {
      if (personali().length) return [];
      throw errore;
    })).filter(r => Contesto.idCitta(r.citta) === citta);
    const vetrina = opz.vetrina?.map(voce => ({
      ...lista.find(r => r.id === voce.id), ...voce,
    })).filter(r => r.nome && r.frase);
    let attivo = null;
    function ridisegna() {
      const c = Contesto.leggi(); const f = filtri(c, lista);
      if (opz.compatti) {
        const preferiti = f[0].prova;
        const ordinati = vetrina?.length ? vetrina :
          opz.ordinaCitazioni?.(lista) ?? [...lista.filter(preferiti), ...lista.filter(r => !preferiti(r))];
        const tutti = [...personali(), ...ordinati];
        const mostrati = opz.max ? tutti.slice(0, opz.max) : tutti;
        el.innerHTML = mostrati.length
          ? `<div class="${opz.classeElenco ?? "citta-griglia"}">${mostrati.map(r =>
            opz.citazione ? opz.citazione(r) : citazione(r, opz.nomeCitta)).join("")}</div>`
          : '<p class="citta-nota">Aún no hay historias de estudiantes aquí.</p>';
        return;
      }
      if (!attivo || !f.find(x => x.id === attivo)) attivo = f[0].id;
      const scelto = f.find(x => x.id === attivo);
      const visibili = lista.filter(scelto.prova);
      const mostrati = opz.max ? visibili.slice(0, opz.max) : visibili;
      el.innerHTML = `<div class="filtri" role="group" aria-label="Filtrar historias">${f.map(x =>
          `<button type="button" class="filtro${x.id === attivo ? " attivo" : ""}" data-filtro="${x.id}" aria-pressed="${x.id === attivo}">${x.nome}${x.nota ? ` <small>${esc(x.nota)}</small>` : ""} <small>${x.n}</small></button>`).join("")}
          <span class="prova" style="margin-left:auto;align-self:center">experiencias de prueba</span></div>
        <div class="racconti">${mostrati.map(r => scheda(r, c)).join("")}</div>
        ${opz.max && visibili.length > opz.max ? `<p style="margin:18px 0 0"><a class="vai" href="racconti.html">Las ${visibili.length} experiencias →</a></p>` : ""}`;
    }
    function apri(id, dalPulsante = false) {
      const r = personali().find(x => x.id === id) ?? vetrina?.find(x => x.id === id) ?? lista.find(x => x.id === id);
      if (!r) return;
      const lette = Contesto.leggi().lette || [];
      if (!lette.includes(r.id)) Contesto.aggiorna({ lette: lette.concat(r.id) });
      if (!opz.compatti) {
        ridisegna();
        if (dalPulsante) {
          [...el.querySelectorAll("[data-racconto]")].find(b => b.dataset.racconto === id)?.focus({ preventScroll: true });
        }
      }
      finestra(r);
      opz.dopo?.();
    }
    el.addEventListener("click", (e) => {
      const fb = e.target.closest("[data-filtro]"); if (fb) { attivo = fb.dataset.filtro; ridisegna(); return; }
      const rb = e.target.closest("[data-racconto]"); if (rb) apri(rb.dataset.racconto, true);
    });
    ridisegna();
    return { apri, ridisegna };
  }
  return { disegna, carica, mostra: finestra };
})();
