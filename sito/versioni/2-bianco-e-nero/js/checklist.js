/* =========================================================
   Checklist del mio Erasmus: cinque cose, con barra di avanzamento.
   Alcune si spuntano da sole in base a quello che lo studente fa sul sito
   (sceglie la città, legge i racconti, dice di avere già casa);
   le altre le spunta lui. Tutto resta nel browser (Contesto).
   ========================================================= */
const Checklist = (() => {
  // auto: funzione che dice se è già fatta in base al contesto · manuale: si spunta a mano
  const voci = (c, nome) => {
    const preferenze = c.preferenzeChecklist?.citta === c.citta ? c.preferenzeChecklist : null;
    const budget = preferenze && new Intl.NumberFormat("it-IT", { useGrouping: "always" }).format(preferenze.budget);
    const lingue = preferenze?.lingue.map(l => l.lingua.toLowerCase() + " (" + l.livello.toLowerCase() + ")");
    const lingueNote = lingue?.length ? " Controlla i requisiti linguistici dei corsi tenendo conto delle lingue che hai indicato: " +
      new Intl.ListFormat("it").format(lingue) + "." : "";
    const ricercaCasa = budget ? "Cerca una stanza fino a " + budget + " € al mese." :
      "Chi è partito in primavera l'ha cercata tra ottobre e dicembre.";
    return [
      { id: "citta",  titolo: "Scegli la destinazione", testo: nome ? nome + " è la tua città." : "Cercala o trovala sul globo.", auto: () => !!c.citta, link: "index.html", azione: "Cambia città" },
      { id: "casa",   titolo: `Trova casa a ${nome || "destinazione"}`, testo: ricercaCasa, auto: () => c.casa === "Sì, ho già una sistemazione", link: "casa.html", azione: "Guida alla casa" },
      { id: "la",     titolo: "Prepara il Learning Agreement", testo: "Scegli gli esami guardando quelli già convalidati a chi è partito come te." + lingueNote, link: "destinazione.html#racconti", azione: "Vedi gli esami" },
      { id: "leggi",  titolo: "Leggi 3 esperienze di altri studenti", testo: null, auto: () => (c.lette || []).length >= 3, link: "destinazione.html#racconti", azione: "Leggi i racconti", conta: () => Math.min(3, (c.lette || []).length) },
      { id: "tessera",titolo: "Controlla la Tessera Sanitaria Europea", testo: "Deve essere valida per tutto il periodo all'estero." }
    ];
  };

  function stato(c, nome) {
    const lista = voci(c, nome).map(v => {
      const automatica = !!(v.auto && v.auto());
      return Object.assign(v, { fatta: automatica || !!(c.fatti || {})[v.id], automatica, manuale: !v.auto || v.id === "casa" });
    });
    return { lista, fatte: lista.filter(v => v.fatta).length, totale: lista.length };
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  // Disegna la checklist dentro un elemento; si ridisegna da sola quando si spunta qualcosa
  function disegna(el, nome, opz) {
    opz = opz || {};
    const c = Contesto.leggi(); const s = stato(c, nome);
    const perc = Math.round(s.fatte / s.totale * 100);
    el.innerHTML = `
      <div class="avanza-testa"><span class="avanza-titolo">${opz.titolo || "Il tuo avanzamento"}</span><span class="avanza-conta"><b>${s.fatte}</b> di ${s.totale}</span></div>
      <div class="avanza" role="progressbar" aria-valuemin="0" aria-valuemax="${s.totale}" aria-valuenow="${s.fatte}" aria-label="Cose fatte: ${s.fatte} di ${s.totale}"><span style="width:${perc}%"></span></div>
      <ul class="lista-fare">${s.lista.map(v => {
        const nota = v.id === "leggi" ? `${v.conta()} di 3 lette · si spunta da sola` : v.testo;
        const casella = v.manuale && !v.automatica
          ? `<button type="button" class="spunta${v.fatta ? " si" : ""}" data-spunta="${v.id}" aria-pressed="${v.fatta}" aria-label="${v.fatta ? "Segna come da fare" : "Segna come fatto"}: ${esc(v.titolo)}"></button>`
          : `<span class="spunta${v.fatta ? " si" : ""} auto" aria-hidden="true"></span>`;
        const link = v.link && !opz.compatta && !v.fatta ? `<a class="vai" href="${v.link}">${v.azione} →</a>` : "";
        return `<li class="fare${v.fatta ? " fatta" : ""}">${casella}<div><b>${esc(v.titolo)}</b>${nota && !opz.compatta ? `<p>${esc(nota)}</p>` : ""}${link}</div></li>`;
      }).join("")}</ul>`;
    el.onclick = (e) => {
      const b = e.target.closest("[data-spunta]"); if (!b) return;
      const fatti = Object.assign({}, Contesto.leggi().fatti); fatti[b.dataset.spunta] = !fatti[b.dataset.spunta];
      Contesto.aggiorna({ fatti }); disegna(el, nome, opz);
      const nuovo = el.querySelector(`[data-spunta="${b.dataset.spunta}"]`); if (nuovo) nuovo.focus();
      if (opz.dopo) opz.dopo();
    };
    return s;
  }

  return { stato, disegna };
})();
