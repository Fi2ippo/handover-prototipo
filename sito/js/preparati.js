/* Preparazione alla partenza. */
const Preparati = (() => {
  const { esc } = Dati;

  function monta(main, { dati, citta }) {
    const nome = esc(citta.nome);
    const stato = Contesto.leggi();
    const partenza = stato.partenza || Contesto.partenzaEsempio;
    const compiti = dati.preparati.flatMap(gruppo => gruppo.compiti).map(voce => {
      if (voce.id === "tappa-partenza") {
        const data = Contesto.dataLunga(partenza, { day: "numeric", month: "long" });
        return { ...voce, scadenza: partenza, quando: "entro il " + data };
      }
      if (voce.id === "tappa-learning-agreement") {
        return { ...voce, link: { ...voce.link, href: "destinazione.html?id=" + encodeURIComponent(citta.id) + "#racconti" } };
      }
      return voce;
    });
    main.innerHTML = `<div class="mondo-contenitore colonna-semplice">
      <header class="semplice-testa preparati-testa">
        <h1>Preparati</h1>
        <p id="preparati-totale" aria-live="polite"></p>
      </header>
      <ol class="tappe blocco" aria-label="Tappe di Preparati"></ol>
      <section class="fondo-semplice"></section>
      <p class="nascosto" role="status"></p>
    </div>`;
    const totale = main.querySelector("#preparati-totale");
    const fondo = main.querySelector(".fondo-semplice");
    Checklist.fisarmonica(main.querySelector(".tappe"), compiti, {
      aggiunti: () => Contesto.compitiErasmo("preparati", citta.id),
      richiesta: new URLSearchParams(location.search).get("passo") ||
        (location.hash.startsWith("#compito-") ? location.hash.slice(9) : ""),
      annuncio: main.querySelector("[role=status]"),
      aggiornaAvanzamento({ fatte, totale: numero }) {
        const testo = `${fatte} di ${numero} tappe`;
        if (totale.textContent === testo) return;
        totale.textContent = testo;

        const mancanti = numero - fatte;
        fondo.innerHTML = mancanti ? `<div><h2>${mancanti === 1 ? "Ti manca 1 tappa" : `Ti mancano ${mancanti} tappe`}</h2>
          <p>Vivi si apre quando arrivi a ${nome}: i primi giorni, il gruppo e le uscite.</p></div>
          <a class="mondo-vetro" href="vivi.html">Guarda Vivi in anteprima</a>`
          : '<h2>Sei pronto a partire</h2><a class="mondo-btn mondo-primario" href="vivi.html" data-avanti="vivi">Avanti: Vivi →</a>';
      },
    });
  }

  return { monta };
})();
