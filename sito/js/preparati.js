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
        return { ...voce, scadenza: partenza, quando: "antes del " + data };
      }
      if (voce.id === "tappa-learning-agreement") {
        return { ...voce, link: { ...voce.link, href: "destinazione.html?id=" + encodeURIComponent(citta.id) + "#racconti" } };
      }
      return voce;
    });
    main.innerHTML = `<div class="mondo-contenitore colonna-semplice">
      <header class="semplice-testa preparati-testa">
        <h1>Prepárate</h1>
        <p id="preparati-totale" aria-live="polite"></p>
      </header>
      <ol class="tappe blocco" aria-label="Pasos de preparación"></ol>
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
        const testo = `${fatte} de ${numero} pasos`;
        if (totale.textContent === testo) return;
        totale.textContent = testo;

        const mancanti = numero - fatte;
        fondo.innerHTML = mancanti ? `<div><h2>${mancanti === 1 ? "Te falta 1 paso" : `Te faltan ${mancanti} pasos`}</h2>
          <p>Al llegar a ${nome}, en «Vive» te esperan los pasos de los primeros días, el grupo y los planes.</p></div>
          <a class="mondo-vetro" href="vivi.html">Ver Vive en vista previa</a>`
          : '<h2>Estás listo para irte</h2><a class="mondo-btn mondo-primario" href="vivi.html" data-avanti="vivi">Siguiente: Vive →</a>';
      },
    });
  }

  return { monta };
})();
