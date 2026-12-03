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

  function scheda(compito, { idTitolo, livello = 3, titolo = compito.titolo, fatto,
    quando, extra = "", attributo, descrizione = compito.descrizione, etichetta = "di prova" }) {
    const passi = compito.passi ?? [];
    return `<p class="adesso-quando">${fatto ? "Fatto" : "Adesso"}${quando ? " · " + quando : ""}</p>
      <h${livello} id="${idTitolo}" tabindex="-1">${esc(titolo)}</h${livello}>
      ${descrizione ? `<p>${esc(descrizione[0].toLocaleUpperCase("it") + descrizione.slice(1))}</p>` : ""}
      ${passi.length || extra ? `<details class="come"><summary>Come si fa</summary>
        ${passi.length ? `<ol>${passi.map(passo => `<li>${esc(passo)}</li>`).join("")}</ol>` : ""}${extra}</details>` : ""}
      <div class="adesso-azioni">
        <button class="fatto" type="button" ${attributo} aria-pressed="${fatto}">${fatto ? "Fatto ✓" : "L'ho fatto"}</button>
        <div class="fonte">${compito.fonte ? `<span>${esc(compito.fonte)}</span>` : ""}
          ${quando ? `<span class="preparati-prova">${esc(etichetta)}</span>` : ""}</div>
      </div>`;
  }

  function riga(id, titolo, data, fatto, selezione) {
    return `<li class="${fatto ? "fatta" : ""}"><button type="button" class="mondo-vetro" data-scegli-passo="${esc(id)}"
      aria-pressed="${id === selezione}"><span>${esc(titolo)}</span>${data}</button></li>`;
  }

  return { stato, barra, casella, guida, scheda, riga };
})();
