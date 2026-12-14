/* Mappa e chat condivise dalla città e dal percorso. */
const CittaComune = (() => {
  const { esc, distanzaKm, formatoNumero } = Dati;

  function mappa(tela, { citta, destinazioni, contesto, regione, prova, demo, inPreparati = false }) {
    if (!tela.getContext("2d")) { tela.parentElement.hidden = true; return null; }
    const id = citta.id;
    const partenza = Contesto.partenza(destinazioni, contesto, inPreparati ? "it-milan" : "it-rome");
    let notaVolo = "";
    if (partenza && partenza.id !== id && partenza.codicePaese !== citta.codicePaese) {
      const minuti = Math.round((distanzaKm(partenza, citta) / 750 + .5) * 4) * 15;
      const ore = Math.floor(minuti / 60), resto = minuti % 60;
      notaVolo = "✈ Aprox. " + (ore ? ore + "h" + (resto ? String(resto).padStart(2, "0") : "") : resto + " min") +
        " de vuelo desde " + partenza.nome;
      const volo = demo?.volo;
      if (volo && id === demo.meta.citta && partenza.id === demo.studente.universita.partenza) {
        notaVolo = `✈ ${volo.andata.durata} de Bérgamo · ejemplo`;
      }
    }
    const vicine = destinazioni.filter(d => d.id !== id && d.id !== partenza?.id)
      .map(d => ({ d, km: distanzaKm(citta, d) })).filter(({ km }) => km > 60 && km < 450)
      .sort((a, b) => a.km - b.km);
    const riferimenti = (prova?.riferimenti ?? [])
      .map(id => destinazioni.find(d => d.id === id)).filter(d => d && d.id !== partenza?.id);
    const importanti = vicine.filter(({ d }) => d.capitale || d.universita >= 5);
    const nelloStessoPaese = importanti.filter(({ d }) => d.codicePaese === citta.codicePaese);
    for (const { d } of [...nelloStessoPaese, ...importanti, ...vicine]) {
      if (riferimenti.length >= 2) break;
      if (riferimenti.every(altra => distanzaKm(altra, d) > 100)) riferimenti.push(d);
    }
    tela.setAttribute("aria-label", `Mapa de ${citta.nome}, ${regione || citta.paese}.` +
      (notaVolo ? " " + notaVolo + "." : "") +
      (riferimenti.length ? " Ciudad de referencia: " + riferimenti.map(d => d.nome).join(", ") + "." : ""));
    const globo = Globo(tela, { destinazioni, vicino: { centro: citta } });
    return (scelta, animazione) => globo.inquadra({
      centro: citta, partenza: notaVolo ? partenza : null, paese: citta.codicePaese, nomePaese: citta.paese,
      mete: [{ citta, nota: prova?.notaMappa || regione || citta.paese, notaSotto: scelta }],
      notaVolo, riferimenti, ancora: [.56, .743], zoom: 3.1, scalaLarghezza: 1.5, fisso: true,
    }, Boolean(animazione), animazione);
  }

  function gruppo({ citta, prova, periodo = "", inVivi = false }) {
    if (!prova?.uscite?.length) return "";
    const nome = esc(citta.nome);
    const anno = periodo.match(/\b20\d{2}\b/)?.[0] ?? Contesto.partenzaEsempio.slice(0, 4);
    const invito = Dati.urlSicuro(prova.invito);
    return `<section id="gruppo" aria-labelledby="titolo-gruppo">
      <div class="mondo-sezione-testa"><h2 class="mondo-h2" id="titolo-gruppo">${inVivi ? "Esta semana" : "El grupo de WhatsApp"}</h2>
        <p class="mondo-nota">${inVivi ? "en el grupo de WhatsApp" : "donde se organiza todo"}</p></div>
      <div class="mondo-chat">
        <div class="mondo-chat-testa">
          <svg aria-hidden="true" viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#25D366"/>
            <path d="M22 10a12 12 0 0 0-10.4 18l-1.6 6 6.2-1.6A12 12 0 1 0 22 10Z" fill="#fff"/>
            <path d="m17 16 2-1 2 4-2 1c1 3 3 4 5 5l2-2 4 2-1 3c-3 3-10-2-12-6-2-3-2-5 0-6Z" fill="#075E54"/>
          </svg>
          <div><b>Erasmus ${nome} ${esc(anno)}</b>
            <span>${Number.isFinite(prova.studenti) ? formatoNumero.format(prova.studenti) + " participantes · de prueba" : "Grupo de prueba"}</span>
          </div>
          ${inVivi ? '<span class="percorso-chat-stato" aria-label="Estás dentro, estado de prueba">Estás dentro ✓</span>' : ""}
        </div>
        <div class="mondo-chat-messaggi">${prova.uscite.map(voce => `<article class="mondo-messaggio">
          <span>Admin del grupo</span>
          <h3>📍 ${esc(voce.data)} · ${esc(voce.titolo)}</h3>
          <p>${[voce.luogo, voce.sottotitolo].filter(Boolean).map(esc).join(" — ")}</p>
        </article>`).join("")}</div>
        ${inVivi ? "" : `<div class="mondo-chat-piede">
          <span>Los planes se organizan aquí.</span>
          ${invito ? `<a class="mondo-btn mondo-whatsapp" href="${esc(invito)}">Entra en el grupo</a>` :
            '<button class="mondo-btn mondo-whatsapp" id="invito-gruppo" type="button">Entra en el grupo</button>'}
          <p class="mondo-nota" id="stato-invito" role="status"></p>
        </div>`}
      </div>
    </section>`;
  }

  return { mappa, gruppo };
})();
