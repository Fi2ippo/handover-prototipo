/* =========================================================
   Contesto della destinazione: la città scelta (e le risposte del percorso)
   restano nel browser e accompagnano tutte le pagine. Nessun dato va a un server.
   ========================================================= */
const Contesto = (() => {
  const CHIAVE = "handover-contesto-v1";
  const precedenti = new Map([
    ["malaga", "es-malaga"], ["madrid", "es-madrid"], ["barcellona", "es-barcelona"],
    ["lisbona", "pt-lisbon"], ["praga", "cz-prague"],
  ]);
  const idCitta = id => precedenti.get(id) ?? id;
  const shakerVuoto = () => ({
    passo: 1,
    controlli: [],
    citta: [],
    priorita: { budget: 600, clima: "Mite", sociale: "Conta molto",
      lingue: [{ lingua: "Inglese", livello: "Avanzato" }] }
  });
  const datiScelta = () => ({ citta: "", origine: "", casa: "", fatti: {}, lette: [], preferenzeChecklist: null });
  const vuoto = () => ({
    ...datiScelta(), periodo: "", viste: [], shaker: shakerVuoto()
  });
  const leggi = () => {
    try {
      const c = Object.assign(vuoto(), JSON.parse(localStorage.getItem(CHIAVE)) || {});
      c.citta = idCitta(c.citta);
      return c;
    } catch (_) { return vuoto(); }
  };
  const scrivi = (c) => { try { localStorage.setItem(CHIAVE, JSON.stringify(c)); } catch (_) {} };
  async function json(percorso) {
    const risposta = await fetch(percorso);
    if (!risposta.ok) throw new Error("Impossibile leggere " + percorso);
    return risposta.json();
  }
  let catalogo, registro, idSchede, piloti;
  const schede = new Map();
  return {
    idCitta,
    leggi,
    aggiorna(parte) { const c = Object.assign(leggi(), parte); scrivi(c); return c; },
    registraVista(id) {
      const c = leggi();
      c.viste = [id, ...c.viste.filter(vista => vista !== id)].slice(0, 5);
      scrivi(c);
    },
    scegliCitta(id, parte = {}) {
      const c = leggi();
      if (c.citta !== id) {
        Object.assign(c, { citta: id, casa: "", fatti: {}, lette: [], preferenzeChecklist: null });
        if (c.shaker.passo === 5) c.shaker.passo = 4;
      }
      Object.assign(c, parte);
      scrivi(c);
      return c;
    },
    annullaCitta() {
      const c = leggi();
      if (!c.citta) return null;
      const vuota = datiScelta();
      const precedente = Object.fromEntries(Object.keys(vuota).map(chiave => [chiave, c[chiave]]));
      scrivi({ ...c, ...vuota });
      return precedente;
    },
    svuota() { scrivi(vuoto()); },
    destinazioni() {
      return catalogo ??= json("data/citta.json").then(dati => {
        idSchede = new Set(dati.schede);
        return dati.citta;
      }).catch(errore => { catalogo = null; throw errore; });
    },
    fonti() {
      return registro ??= json("data/fonti.json").then(dati => new Map(dati.fonti.map(fonte => [fonte.id, fonte])))
        .catch(errore => { registro = null; throw errore; });
    },
    pilota(id) {
      piloti ??= json("data/citta-pilota.json").then(dati => new Map(Object.entries(dati.citta)))
        .catch(errore => { piloti = null; throw errore; });
      return piloti.then(citta => citta.get(idCitta(id)) ?? null);
    },
    scheda(citta) {
      const id = citta.id;
      if (!idSchede?.has(id)) return Promise.resolve(null);
      if (!schede.has(id)) {
        schede.set(id, json("data/schede/" + encodeURIComponent(id) + ".json")
          .catch(errore => { schede.delete(id); throw errore; }));
      }
      return schede.get(id);
    }
  };
})();
