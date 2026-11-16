/* Come leggere i dati (metodo.html): le etichette, il cerchio, cosa è vero e cosa è di prova, le fonti, i tuoi dati. */
H.avvia(function (main) {
  const T = H.t, M = (k, v) => T("metodo." + k, v);
  const lista = (voci) => `<ul>${voci.map(v => `<li>${v}</li>`).join("")}</ul>`;
  const es = { comeTe: true }, altro = {}, mio = { mio: true };
  const finto = (r) => H.punto(Object.assign({ universita_partenza: "", anno: "" }, r)).replace(/ title="[^"]*"/, "");

  main.innerHTML = `
    <section class="apertura"><h1 class="titolo">${M("titolo")}</h1><p class="sotto">${M("sotto")}</p></section>

    <section class="domanda"><header><h2>${M("punti.titolo")}</h2></header><div class="corpo"><div class="prosa">
      <p>${M("punti.testo")}</p>
      <p>${finto(es)} <strong>${T("punti.comeTe")}</strong>: ${M("punti.comeTe")}</p>
      <p>${finto(altro)} <strong>${T("punti.altri")}</strong>: ${M("punti.altri")}</p>
      <p>${finto(mio)} <strong>${T("punti.mio")}</strong>: ${M("punti.mio")}</p>
      <p><span class="pt posto"></span> <strong>${M("punti.vuotoNome")}</strong>: ${M("punti.vuoto")}</p>
    </div></div></section>

    <section class="domanda"><header><h2>${M("cerchio.titolo")}</h2></header><div class="corpo"><div class="prosa">${M("cerchio.testo").map(x => `<p>${x}</p>`).join("")}</div></div></section>

    <section class="domanda"><header><h2>${M("etichette.titolo")}</h2></header><div class="corpo"><div class="prosa">
      <p class="da"><b>${T("fiducia.ufficiale")}</b></p><p>${M("etichette.ufficiale")}</p>
      <p class="da racconti"><b>${T("fiducia.racconti")}</b></p><p>${M("etichette.racconti")}</p>
      <p class="da"><span class="prova">${T("fiducia.dimostrativo")}</span></p><p>${M("etichette.dimostrativo")}</p>
    </div></div></section>

    <section class="domanda"><header><h2>${M("vero.titolo")}</h2></header><div class="corpo">
      <div class="blocco"><h3>${M("vero.veri")}</h3><div class="prosa">${lista(M("vero.veriVoci"))}</div></div>
      <div class="blocco"><h3>${M("vero.prova")}</h3><div class="prosa">${lista(M("vero.provaVoci"))}</div></div>
    </div></section>

    <section class="domanda" id="fonti"><header><h2>${M("fonti.titolo")}</h2><p class="nota">${M("fonti.nota")}</p></header><div class="corpo">
      <ul class="fonti">${H.D.ufficiali.fonti.map(f => `<li id="fonte-${f.id}"><b>${H.esc(f.sigla)}</b><span>${H.esc(f.autore)}${f.anno ? " (" + H.esc(f.anno) + ")" : ""}. ${H.esc(f.titolo)}.${f.campione ? " " + H.esc(f.campione) + "." : ""}</span>
        <span class="nota"><a href="${H.esc(f.url)}" rel="noopener">${H.esc(f.url.replace(/^https?:\/\//, ""))}</a> · ${T("fiducia.controllato", { quando: H.data(f.controllato) })}</span></li>`).join("")}</ul></div></section>

    <section class="domanda"><header><h2>${M("chi.titolo")}</h2></header><div class="corpo"><div class="prosa">${M("chi.testo").map(x => `<p>${x}</p>`).join("")}</div></div></section>

    <section class="domanda"><header><h2>${M("tuoi.titolo")}</h2></header><div class="corpo"><div class="prosa"><p>${M("tuoi.testo")}</p></div>
      <div><button class="pulsante secondo" id="cancella">${M("tuoi.cancella")}</button></div><p class="errore" role="status" id="esito"></p></div></section>`;

  main.querySelector("#cancella").addEventListener("click", () => {
    if (!confirm(M("tuoi.conferma"))) return;
    H.cancellaTutto(); main.querySelector("#esito").textContent = M("tuoi.fatto");
  });
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
});
