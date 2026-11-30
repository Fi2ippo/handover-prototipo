/* Città e risposte restano in questo browser. Le schede si caricano quando servono. */
const Contesto = (() => {
  const CHIAVE = "handover-contesto-v1";
  const precedenti = new Map([
    ["malaga", "es-malaga"],
    ["madrid", "es-madrid"],
    ["barcellona", "es-barcelona"],
    ["lisbona", "pt-lisbon"],
    ["praga", "cz-prague"],
  ]);
  const idCitta = (id) => precedenti.get(id) ?? id;
  const vuoto = () => ({ citta: "", periodo: "", origine: "", casa: "", fatti: {}, lette: [] });
  const leggi = () => {
    try {
      const contesto = Object.assign(vuoto(), JSON.parse(localStorage.getItem(CHIAVE)) || {});
      contesto.citta = idCitta(contesto.citta);
      return contesto;
    } catch (_) { return vuoto(); }
  };
  const scrivi = (c) => {
    try { localStorage.setItem(CHIAVE, JSON.stringify(c)); } catch (_) {}
  };

  async function json(percorso) {
    const risposta = await fetch(percorso);
    if (!risposta.ok) throw new Error("Impossibile leggere " + percorso);
    return risposta.json();
  }

  function cittaCorrente() {
    const parametri = new URLSearchParams(location.search);
    if (parametri.has("citta")) return idCitta(parametri.get("citta"));
    return idCitta(parametri.get("id")) || leggi().citta;
  }

  let catalogo, registro, idSchede;
  const schede = new Map();
  return {
    idCitta,
    cittaCorrente,
    leggi,
    aggiorna(parte) {
      const c = Object.assign(leggi(), parte);
      c.citta = idCitta(c.citta);
      scrivi(c);
      return c;
    },
    svuota() { scrivi(vuoto()); },
    destinazioni() {
      return catalogo ??= json("data/citta.json").then((dati) => {
        idSchede = new Set(dati.schede);
        return dati.citta;
      })
        .catch((errore) => { catalogo = null; throw errore; });
    },
    fonti() {
      return registro ??= json("data/fonti.json").then(({ fonti }) => new Map(fonti.map(f => [f.id, f])))
        .catch((errore) => { registro = null; throw errore; });
    },
    scheda(citta) {
      if (!idSchede?.has(citta.id)) return Promise.resolve(null);
      const id = citta.id;
      if (!schede.has(id)) {
        schede.set(id, json("data/schede/" + encodeURIComponent(id) + ".json")
          .catch((errore) => { schede.delete(id); throw errore; }));
      }
      return schede.get(id);
    },
    mostra(elemento, lista, id = cittaCorrente()) {
      if (!elemento) return;
      const personale = leggi();
      const d = lista.find(x => x.id === idCitta(id));
      const testata = elemento.closest("header");
      const menu = testata?.querySelector(".menu");
      const marchio = testata?.querySelector(".marchio");
      if (marchio && !testata.querySelector(".barra-home")) marchio.href = "index.html?citta=";
      if (menu) menu.hidden = !d;
      elemento.hidden = !d;
      if (!d) return;
      const query = "?citta=" + encodeURIComponent(d.id);
      for (const link of menu?.querySelectorAll("a") ?? []) {
        link.href = link.getAttribute("href").split(/[?#]/)[0] + query;
      }
      for (const link of document.querySelectorAll('footer a[href^="metodo.html"]')) link.href = "metodo.html" + query;
      const mio = personale.citta === d.id;
      const periodo = mio && personale.periodo ? " · " + personale.periodo : "";
      const punto = document.createElement("span");
      punto.className = "contesto-punto";
      punto.setAttribute("aria-hidden", "true");
      elemento.replaceChildren(punto, d.nome + periodo);
      elemento.href = mio ? "mio-erasmus.html" : "destinazione.html?id=" + encodeURIComponent(d.id);
      elemento.setAttribute("aria-label", mio ? "Il mio Erasmus a " + d.nome + periodo : "Pagina di " + d.nome);
    },
  };
})();
