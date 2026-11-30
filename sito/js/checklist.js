/* Avanzamento del percorso e controlli condivisi dai compiti. */
const Checklist = (() => {
  const { esc } = Dati;
  const stato = (lista, fatti) => ({
    fatte: lista.filter(v => fatti[v.id]).length,
    totale: lista.length,
    prossimo: lista.find(v => !fatti[v.id]),
  });
  const barra = ({ fatte, totale }) => `<progress class="percorso-avanza" value="${fatte}" max="${totale}"
    aria-label="${fatte} cose fatte su ${totale}"></progress>`;

  function casella(voce, fatta) {
    return `<button class="percorso-spunta" type="button" data-spunta="${esc(voce.id)}"
      aria-pressed="${Boolean(fatta)}" aria-label="Segna come fatto: ${esc(voce.titolo)}">
      <span aria-hidden="true">${fatta ? "✓" : ""}</span>
    </button>`;
  }

  function guida(voce, citta) {
    if (!voce.guida) return "";
    if (voce.guida.startsWith("destinazione.html") && citta) {
      return "destinazione.html?id=" + encodeURIComponent(citta) + "#racconti";
    }
    return voce.guida;
  }

  return { stato, barra, casella, guida };
})();
