/* Avanzamento del percorso e controlli condivisi dai compiti. */
const Checklist = (() => {
  const { esc } = Dati;
  // Una scelta esplicita nella fisarmonica prevale sulla spunta ereditata.
  const fatta = (voce, fatti) => fatti[voce.id] ??
    Boolean(voce.comprende?.length && voce.comprende.every(id => fatti[id]));
  const stato = (lista, fatti) => ({
    fatte: lista.filter(v => fatta(v, fatti)).length,
    totale: lista.length,
    prossimo: lista.find(v => !fatta(v, fatti)),
  });
  const barra = ({ fatte, totale }) => `<progress class="percorso-avanza" value="${fatte}" max="${totale}"
    aria-label="${fatte} cosas hechas sobre ${totale}"></progress>`;

  function casella(voce, fatta) {
    return `<button class="percorso-spunta" type="button" data-spunta="${esc(voce.id)}"
      aria-pressed="${Boolean(fatta)}" aria-label="Marcar como hecho: ${esc(voce.titolo)}">
      <span aria-hidden="true">${fatta ? "✓" : ""}</span>
    </button>`;
  }

  function tappa(voce, { numero, completata, aperta }) {
    const id = "scheda-" + esc(voce.id);
    return `<li class="tappa${completata ? " fatta" : ""}${aperta ? " aperta" : ""}" data-tappa-compito="${esc(voce.id)}">
      <button class="tappa-testa" type="button" id="${id}-testa" aria-expanded="${aperta}" aria-controls="${id}">
        <span class="tappa-numero" aria-hidden="true" ${numero || completata ? "" : "hidden"}>${completata ? "✓" : numero ?? ""}</span>
        <span class="tappa-titolo">${esc(voce.titolo)}</span>
        <span class="tappa-quando">${completata ? "Hecho" : esc(voce.quando || "")}</span>
        <span class="tappa-freccia" aria-hidden="true">⌄</span>
      </button>
      <div class="tappa-corpo" id="${id}" role="region" aria-labelledby="${id}-testa"${aperta ? "" : " hidden"}>
        ${voce.descrizione ? `<p>${esc(voce.descrizione)}</p>` : ""}
        ${voce.passi?.length || voce.link ? `<details class="come"><summary>Cómo se hace</summary>
          ${voce.passi?.length ? `<ol>${voce.passi.map(passo => `<li>${esc(passo)}</li>`).join("")}</ol>` : ""}
          ${voce.link ? `<p><a href="${esc(voce.link.href)}">${esc(voce.link.testo)}</a></p>` : ""}
        </details>` : ""}
        <div class="adesso-azioni">
          <button class="fatto" type="button" data-conferma-tappa aria-pressed="${completata}">${completata ? "Hecho ✓" : "Hecho"}</button>
          <div class="fonte">${voce.fonte ? `<span>${esc(voce.fonte)}</span>` : ""}<span class="preparati-prova">de prueba</span></div>
        </div>
      </div>
    </li>`;
  }

  function fisarmonica(elenco, base, { aggiunti, richiesta, annuncio, aggiornaAvanzamento }) {
    const elementi = new Map();
    const numeri = new Map(base.map((voce, indice) => [voce.id, indice + 1]));
    let voci = [...base, ...aggiunti()];
    const richiestaVoce = voci.find(voce => voce.id === richiesta || voce.comprende?.includes(richiesta));
    let aperta = richiestaVoce?.id ?? stato(voci, Contesto.leggi().fatti).prossimo?.id;

    function sincronizza() {
      const fatti = Contesto.leggi().fatti;
      voci = [...base, ...aggiunti().filter(voce => !numeri.has(voce.id))];
      const presenti = new Set(voci.map(voce => voce.id));
      for (const [id, parti] of elementi) {
        if (presenti.has(id)) continue;
        parti.riga.remove();
        elementi.delete(id);
        if (aperta === id) aperta = undefined;
      }

      voci.forEach(voce => {
        const numero = numeri.get(voce.id);
        const completata = fatta(voce, fatti);
        const espansa = voce.id === aperta;
        if (!elementi.has(voce.id)) {
          elenco.insertAdjacentHTML("beforeend", tappa(voce, { numero, completata, aperta: espansa }));
          const riga = elenco.lastElementChild;
          elementi.set(voce.id, {
            riga, testa: riga.querySelector(".tappa-testa"), corpo: riga.querySelector(".tappa-corpo"),
            dettagli: riga.querySelector(".come"), cerchio: riga.querySelector(".tappa-numero"),
            data: riga.querySelector(".tappa-quando"), conferma: riga.querySelector("[data-conferma-tappa]"),
          });
        }
        const { riga, testa, corpo, dettagli, cerchio, data, conferma } = elementi.get(voce.id);
        if (corpo.hidden !== !espansa) {
          riga.classList.toggle("aperta", espansa);
          testa.setAttribute("aria-expanded", String(espansa));
          corpo.hidden = !espansa;
          if (!espansa && dettagli) dettagli.open = false;
        }
        if (riga.classList.contains("fatta") !== completata) {
          riga.classList.toggle("fatta", completata);
          cerchio.hidden = !numero && !completata;
          cerchio.textContent = completata ? "✓" : numero ?? "";
          data.textContent = completata ? "Hecho" : voce.quando || "";
          conferma.setAttribute("aria-pressed", String(completata));
          conferma.textContent = completata ? "Hecho ✓" : "Hecho";
        }
      });
      aggiornaAvanzamento(stato(voci, fatti));
    }

    function mostraIntestazione(testa) {
      const rettangolo = testa.getBoundingClientRect();
      const testata = document.querySelector(".testata");
      const barra = document.querySelector(".erasmo-riposo");
      const alto = Math.max(0, testata?.getBoundingClientRect().bottom ?? 0);
      const basso = Math.min(innerHeight, barra?.getBoundingClientRect().top ?? innerHeight);
      if (rettangolo.top < alto || rettangolo.bottom > basso) testa.scrollIntoView({ block: "nearest" });
    }

    elenco.addEventListener("click", evento => {
      const bottone = evento.target.closest(".tappa-testa, [data-conferma-tappa]");
      if (!bottone) return;
      const id = bottone.closest(".tappa").dataset.tappaCompito;
      if (bottone.matches(".tappa-testa")) {
        aperta = aperta === id ? undefined : id;
        sincronizza();
        mostraIntestazione(bottone);
        return;
      }

      const voce = voci.find(voce => voce.id === id);
      const fatti = Contesto.leggi().fatti;
      const completata = !fatta(voce, fatti);
      const indice = voci.indexOf(voce);
      const seguenti = [...voci.slice(indice + 1), ...voci.slice(0, indice)];
      aperta = completata ? stato(seguenti, fatti).prossimo?.id : id;
      Contesto.spunta(id, completata);
      annuncio.textContent = completata ? "Hecho: " + voce.titolo : "Pendiente: " + voce.titolo;
      const { testa } = elementi.get(aperta || id);
      testa.focus({ preventScroll: true });
      mostraIntestazione(testa);
    });

    addEventListener("handover:contesto", sincronizza);
    addEventListener("pageshow", evento => { if (evento.persisted) sincronizza(); });
    sincronizza();
    if (richiestaVoce) requestAnimationFrame(() => mostraIntestazione(elementi.get(richiestaVoce.id).testa));
  }

  return { fatta, stato, barra, casella, tappa, fisarmonica };
})();
