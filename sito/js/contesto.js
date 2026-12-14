/* =========================================================
   Contesto della destinazione: la città scelta (e le risposte del percorso)
   restano nel browser e accompagnano tutte le pagine. Nessun dato va a un server.
   ========================================================= */
const Contesto = (() => {
  const CHIAVE = "handover-contesto-v1";
  const CHIAVE_AULA = "handover-demo-aula";
  const precedenti = new Map([
    ["malaga", "es-malaga"], ["madrid", "es-madrid"], ["barcellona", "es-barcelona"],
    ["lisbona", "pt-lisbon"], ["praga", "cz-prague"],
  ]);
  const idCitta = id => precedenti.get(id) ?? id;
  const tappe = [["scegli", "Elige"], ["preparati", "Prepárate"], ["vivi", "Vive"], ["torna", "Vuelve"]];
  const giorno = 86400000;
  const pad = numero => String(numero).padStart(2, "0");
  const dataLocale = data => [data.getFullYear(), pad(data.getMonth() + 1), pad(data.getDate())].join("-");
  const istante = data => Date.parse(data + "T00:00:00Z");
  const partenzaEsempio = "2027-09-05";
  const fineEsempio = "2028-01-31";
  const fasi = {
    scegli: "Estoy eligiendo", prepara: "Ya me han seleccionado", vivi: "Ya estoy allí", torna: "Ya he vuelto",
  };
  const periodiItaliani = { Autunno: "Otoño", "Anno intero": "Curso completo", "Non lo so ancora": "Aún no lo sé" };
  const preferenzeItaliane = { Mite: "Suave", Caldo: "Cálido", Indifferente: "Me da igual", "Conta molto": "Mucho", Abbastanza: "Bastante", Base: "Básico", Avanzato: "Avanzado", Fluente: "Fluido", Inglese: "Inglés" };
  const tappaFase = { scegli: "scegli", prepara: "preparati", vivi: "vivi", torna: "torna" };
  const nomiSemestre = { 1: "1.er semestre", 2: "2.º semestre", anno: "Curso completo" };
  const annoAccademico = anno => `${anno}/${pad((anno + 1) % 100)}`;
  const annoInCorso = oggi => oggi.getFullYear() - Number(oggi.getMonth() < 8);
  const giorniTra = (da, a) => (istante(a) - istante(da)) / giorno;
  const dataValida = data => /^\d{4}-\d{2}-\d{2}$/.test(data) && Number.isFinite(istante(data))
    && new Date(istante(data)).toISOString().slice(0, 10) === data;

  function periodoErasmus(semestre, anno) {
    const inizio = Number(String(anno).slice(0, 4));
    if (semestre === "1") return "Otoño " + inizio;
    if (semestre === "2") return "Primavera " + (inizio + 1);
    return semestre === "anno" ? "Curso completo " + anno : "Aún no lo sé";
  }

  function profiloFase(fase, semestre, arrivo = "", oggi = new Date()) {
    let anno = annoInCorso(oggi) + (fase === "torna" ? -1 : 1);
    if (fase === "vivi" && dataValida(arrivo)) {
      const [annoD, mese] = arrivo.split("-").map(Number);
      anno = mese >= 7 ? annoD : annoD - 1;
      semestre = mese >= 7 && mese < 9 ? "anno" : mese >= 9 || mese === 1 ? "1" : "2";
    }
    const accademico = annoAccademico(anno);
    return { fase, semestre, annoAccademico: accademico, arrivo: fase === "vivi" ? arrivo : "",
      periodo: periodoErasmus(semestre, accademico) };
  }

  function dateSoggiorno({ semestre, annoAccademico: accademico, arrivo }, calendario) {
    const anno = Number(/^\d{4}/.exec(accademico)?.[0]);
    if (!anno || !semestre) return { partenza: arrivo || partenzaEsempio, fine: fineEsempio, dateEsempio: true };
    const periodo = semestre;
    const annuale = calendario?.[accademico];
    const dati = semestre && (annuale?.[periodo] ?? (periodo === "anno" && {
      inizio: annuale?.["1"]?.inizio, fine: annuale?.["2"]?.fine
    }));
    const partenza = periodo === "2" ? `${anno + 1}-02-01` : `${anno}-09-01`;
    const fine = periodo === "1" ? `${anno + 1}-01-31` : `${anno + 1}-06-30`;
    if (dataValida(dati?.inizio) && dataValida(dati?.fine) && dati.inizio <= dati.fine && (!arrivo || arrivo <= dati.fine)) {
      return { partenza: arrivo || dati.inizio, fine: dati.fine, dateEsempio: annuale.stato === "stima" };
    }
    return { partenza: arrivo || partenza, fine, dateEsempio: true };
  }
  function tappaDemo() {
    const richiesta = new URLSearchParams(location.search).get("tappa");
    return tappe.some(([id]) => id === richiesta) ? richiesta : null;
  }
  const shakerVuoto = () => ({
    passo: 1,
    controlli: [],
    citta: [],
    priorita: { budget: 600, clima: "Suave", sociale: "Mucho",
      lingue: [{ lingua: "Inglés", livello: "Avanzado" }] }
  });
  const datiScelta = () => ({ meta: "", citta: "", sceltaIl: "", partenza: "", fine: "", dateEsempio: true, arrivo: "", origine: "",
    casa: "", fatti: {}, passiPreparati: {}, lette: [], preferenzeChecklist: null });
  const provaErasmo = 3;
  const quotaErasmo = 20;
  const massimoMete = 4;
  const dialogoErasmo = [];
  const erasmoVuoto = () => ({ domande: 0, account: null, data: "", oggi: 0, compiti: [] });
  const vuoto = () => ({
    ...datiScelta(), periodo: "", fase: null, semestre: null, annoAccademico: "", bando: null, viste: [], shaker: shakerVuoto(), racconti: [], erasmo: erasmoVuoto(),
    giteSalvate: [], account: null, modalita: null, azioniProva: 0
  });
  let aulaVolatile = null;
  function leggiAula() {
    try { return aulaVolatile ?? sessionStorage.getItem(CHIAVE_AULA); }
    catch (_) { return aulaVolatile; }
  }
  const leggi = () => {
    try {
      const salvato = JSON.parse(leggiAula() ?? localStorage.getItem(CHIAVE)) || {};
      const c = Object.assign(vuoto(), salvato);
      c.account ||= c.erasmo?.account || null;
      c.periodo = (c.periodo || "").replace(/^(Autunno|Anno intero|Non lo so ancora)\b/, nome => periodiItaliani[nome]);
      const priorita = c.shaker?.priorita ?? shakerVuoto().priorita;
      const preferenza = valore => Object.hasOwn(preferenzeItaliane, valore) ? preferenzeItaliane[valore] : valore;
      c.shaker = { ...shakerVuoto(), ...c.shaker, priorita: { ...priorita,
        clima: preferenza(priorita.clima), sociale: preferenza(priorita.sociale),
        lingue: (priorita.lingue ?? shakerVuoto().priorita.lingue).map(({ lingua, livello }) => ({ lingua: preferenza(lingua), livello: preferenza(livello) })) } };
      if (c.casa === "Sì, ho già una sistemazione") c.casa = "Sí, ya tengo alojamiento";
      c.erasmo = { ...erasmoVuoto(), ...c.erasmo, account: c.account };
      c.modalita = c.account ? "account" : c.modalita === "prova" ? "prova" : null;
      c.meta = c.citta = idCitta(salvato.meta ?? salvato.citta ?? "");
      if (c.meta) {
        c.partenza ||= partenzaEsempio;
        c.fine ||= fineEsempio;
        if (c.casa === "Sí, ya tengo alojamiento" && !Object.hasOwn(c.fatti, "casa")) c.fatti.casa = true;
      }
      if (c.fatti.la && !Object.hasOwn(c.fatti, "learning-agreement")) c.fatti["learning-agreement"] = true;
      return c;
    } catch (_) { return vuoto(); }
  };
  const scrivi = (c, inAula = leggiAula() !== null) => {
    const valore = JSON.stringify(c);
    if (inAula) {
      try { sessionStorage.setItem(CHIAVE_AULA, valore); aulaVolatile = null; }
      catch (_) { aulaVolatile = valore; }
    } else {
      try { localStorage.setItem(CHIAVE, valore); } catch (_) {}
    }
    window.dispatchEvent(new Event("handover:contesto"));
  };
  window.addEventListener("storage", e => {
    if (e.key === CHIAVE) window.dispatchEvent(new Event("handover:contesto"));
  });
  document.addEventListener("prerenderingchange", () => window.dispatchEvent(new Event("handover:contesto")));
  function salvaCompito(c, id, fatto) {
    c.fatti[id] = fatto;
    const inProva = fatto && c.modalita === "prova";
    if (inProva) c.azioniProva++;
    scrivi(c);
    if (inProva && c.azioniProva % 3 === 1) window.dispatchEvent(new Event("handover:compito-prova"));
    return fatto;
  }
  async function json(percorso) {
    const risposta = await fetch(percorso);
    if (!risposta.ok) throw new Error("No se puede leer " + percorso);
    return risposta.json();
  }
  let catalogo, registro, idSchede, piloti, percorso, esempiCitta, datiErasmo, datiVivere, datiAula;
  const demoAula = () => datiAula ??= json("data/demo-aula.json").catch(errore => { datiAula = null; throw errore; });
  const schede = new Map();
  const stessaGita = (salvata, citta, gita) =>
    salvata.citta === citta && salvata.data === gita.data && salvata.titolo === gita.titolo;
  function usoErasmo(erasmo) {
    const usate = erasmo.account ? (erasmo.data === dataLocale(new Date()) ? erasmo.oggi : 0) : erasmo.domande;
    return { account: erasmo.account, usate, limite: erasmo.account ? quotaErasmo : provaErasmo };
  }
  return {
    idCitta, tappe, tappaDemo, partenzaEsempio, fineEsempio, massimoMete, fasi, nomiSemestre,
    dataLocale, dataValida, giorniTra, profiloFase, dateSoggiorno,
    leggi,
    demoAula,
    async avviaAula({ tappa = tappaDemo(), fatti = {} } = {}) {
      const url = new URL(location.href);
      if (url.searchParams.get("demo") !== "aula") return false;
      const demo = await demoAula();
      const { studente, periodo } = demo;
      const uni = studente.universita;
      const bando = { codice: uni.codice, universita: uni.nome, nomeBreve: uni.breve, citta: uni.citta,
        partenza: uni.partenza, facolta: studente.facolta, corso: studente.corso };
      const stato = { ...vuoto(), ...periodo, bando, fatti, origine: uni.nome + " — " + studente.corso };
      if (tappa && tappa !== "scegli") {
        stato.meta = stato.citta = demo.meta.citta;
        stato.fase = Object.keys(tappaFase).find(fase => tappaFase[fase] === tappa);
        if (tappa === "vivi" || tappa === "torna") stato.arrivo = periodo.partenza;
      }
      scrivi(stato, true);
      url.searchParams.delete("demo");
      history.replaceState(history.state, "", url);
      if (!stato.meta) return false;
      const destinazione = new URL(this.urlTappa(tappa, stato), url);
      if (destinazione.pathname === url.pathname) return false;
      url.pathname = destinazione.pathname;
      location.replace(url);
      return true;
    },
    tappa(c = leggi(), oggi = new Date()) {
      const demo = tappaDemo();
      if (demo) return demo;
      if (Object.hasOwn(tappaFase, c.fase)) return tappaFase[c.fase];
      if (!c.meta) return "scegli";
      const data = istante(dataLocale(oggi));
      if (data < istante(c.partenza)) return "preparati";
      return data >= istante(c.fine) - 20 * giorno ? "torna" : "vivi";
    },
    urlTappa(tappa, c = leggi()) {
      if (tappa === "scegli") return c.meta ? "destinazione.html?id=" + encodeURIComponent(c.meta) : "index.html";
      return tappa + ".html";
    },
    raggiungiTappa(id) {
      const c = leggi();
      const fase = Object.keys(tappaFase).find(voce => tappaFase[voce] === id);
      const indice = tappa => tappe.findIndex(([voce]) => voce === tappa);
      if (!c.meta || !fase || indice(id) <= indice(tappaFase[c.fase] || "scegli")) return;
      c.fase = fase;
      scrivi(c);
    },
    giorniAllaPartenza(c = leggi(), oggi = new Date()) {
      return Math.round((istante(c.partenza || partenzaEsempio) - istante(dataLocale(oggi))) / giorno);
    },
    giorniDaArrivo(c = leggi(), oggi = new Date()) {
      return giorniTra(c.arrivo || c.partenza || partenzaEsempio, dataLocale(oggi));
    },
    dataLunga(data, opzioni = { day: "numeric", month: "long" }) {
      return data && Number.isFinite(istante(data))
        ? new Intl.DateTimeFormat("es-ES", { ...opzioni, timeZone: "UTC" }).format(istante(data)) : "";
    },
    testoBando(bando, separatore = " · ") {
      return bando ? [bando.nomeBreve || bando.universita, bando.corso].join(separatore) : "";
    },
    partenza(destinazioni, contesto = leggi(), predefinita = "it-rome") {
      const perId = id => destinazioni.find(d => d.id === id);
      if (contesto.bando) return perId(contesto.bando.partenza) ?? null;
      const origine = (contesto.origine || "").split(" — ")[0];
      const cittaOrigine = origine.split(" · ").at(-1);
      return (cittaOrigine && destinazioni.find(d => d.codicePaese === "IT" && (
          d.nome.toLowerCase() === cittaOrigine.toLowerCase() ||
          origine.toLowerCase().endsWith(" di " + d.nome.toLowerCase())
        ))) || perId(predefinita);
    },
    aggiorna(parte) {
      const c = Object.assign(leggi(), parte);
      if ("meta" in parte || "citta" in parte) c.meta = c.citta = idCitta(parte.meta ?? parte.citta);
      scrivi(c);
      return c;
    },
    spunta(id, fatto) {
      const c = leggi();
      return salvaCompito(c, id, fatto ?? !c.fatti[id]);
    },
    completaCompito(id) {
      const c = leggi();
      if (c.fatti[id]) return;
      salvaCompito(c, id, true);
    },
    spuntaPassoPreparati(id, indice, fatto) {
      const c = leggi();
      const passi = c.passiPreparati[id] || [];
      const aggiornati = fatto ? [...new Set([...passi, indice])] : passi.filter(passo => passo !== indice);
      c.passiPreparati[id] = aggiornati;
      scrivi(c);
    },
    aggiungiMetaConfronto(id) {
      const c = leggi();
      if (c.shaker.citta.includes(id) || c.shaker.citta.length >= massimoMete) return false;
      c.shaker.citta.push(id);
      scrivi(c);
      return true;
    },
    catalogoErasmo() {
      return datiErasmo ??= json("data/erasmo-prova.json").catch(errore => { datiErasmo = null; throw errore; });
    },
    dialogoErasmo,
    usoErasmo() { return usoErasmo(leggi().erasmo); },
    registraDomandaErasmo() {
      const c = leggi();
      const { account, usate, limite } = usoErasmo(c.erasmo);
      if (usate >= limite) return false;
      if (account) {
        c.erasmo.data = dataLocale(new Date());
        c.erasmo.oggi = usate + 1;
      } else c.erasmo.domande++;
      scrivi(c);
      return true;
    },
    haAccount() { return Boolean(leggi().account); },
    creaAccount(email) {
      const c = leggi();
      c.account = c.erasmo.account = email.trim();
      c.modalita = "account";
      scrivi(c);
    },
    continuaPerProvare() {
      const c = leggi();
      if (c.account) return;
      c.modalita = "prova";
      scrivi(c);
    },
    esciAccount() {
      const c = leggi();
      c.account = c.erasmo.account = c.modalita = null;
      scrivi(c);
    },
    bozzaErasmo(testo) {
      const c = leggi();
      const bozza = c.erasmo.bozza;
      if (testo) c.erasmo.bozza = testo;
      else if (bozza) delete c.erasmo.bozza;
      if (testo || bozza) scrivi(c);
      return bozza;
    },
    compitiErasmo(tappa, meta) {
      return leggi().erasmo.compiti.filter(compito => compito.tappa === tappa && compito.meta === meta);
    },
    aggiungiCompitoErasmo(compito, meta) {
      const c = leggi();
      if (c.erasmo.compiti.some(voce => voce.id === compito.id && voce.meta === meta)) return false;
      c.erasmo.compiti.push({ ...compito, meta });
      scrivi(c);
      return true;
    },
    annullaCompitoErasmo(id, meta) {
      const c = leggi();
      c.erasmo.compiti = c.erasmo.compiti.filter(compito => compito.id !== id || compito.meta !== meta);
      if (!c.meta || c.meta === meta) delete c.fatti[id];
      scrivi(c);
    },
    pubblicaRacconto({ citta, nome, uniPartenza, uniArrivo, periodo, tema, frase }) {
      const testo = frase.trim();
      if (!testo || testo.length > 280) return null;
      const c = leggi();
      const id = "mio-" + Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join("-");
      const racconto = { id, citta, nome: nome.trim() || "Estudiante Erasmus", uniPartenza, uniArrivo, periodo,
        tema, frase: testo, personale: true };
      c.racconti.unshift(racconto);
      scrivi(c);
      return racconto;
    },
    percorso() {
      return percorso ??= json("data/percorso-prova.json").catch(errore => { percorso = null; throw errore; });
    },
    esempiCitta() {
      return esempiCitta ??= json("data/pagina-citta-prova.json").catch(() => null);
    },
    vivereCitta(id) {
      datiVivere ??= json("data/vivere-citta.json").catch(() => { datiVivere = null; return {}; });
      return datiVivere.then(dati => dati[idCitta(id)]);
    },
    gitaSalvata(citta, gita, stato = leggi()) {
      return stato.giteSalvate.some(salvata => stessaGita(salvata, citta, gita));
    },
    salvaGita(citta, gita) {
      const c = leggi();
      if (c.giteSalvate.some(salvata => stessaGita(salvata, citta, gita))) return;
      c.giteSalvate.push({ ...gita, citta });
      scrivi(c);
    },
    rimuoviGita(citta, gita) {
      const c = leggi();
      const indice = c.giteSalvate.findIndex(salvata => stessaGita(salvata, citta, gita));
      if (indice < 0) return;
      c.giteSalvate.splice(indice, 1);
      scrivi(c);
    },
    registraVista(id) {
      const c = leggi();
      c.viste = [id, ...c.viste.filter(vista => vista !== id)].slice(0, 5);
      scrivi(c);
    },
    async calendarioCitta(citta) {
      if (!citta) return null;
      const demo = citta.id === "es-malaga" ? await demoAula().catch(() => null) : null;
      let calendario = citta.calendario_accademico;
      if (!calendario) {
        const [scheda, pilota] = await Promise.allSettled([this.scheda(citta), this.pilota(citta.id)]);
        calendario = scheda.value?.calendario_accademico ?? pilota.value?.calendario_accademico ?? null;
      }
      if (!demo) return calendario;
      const anno = demo.periodo.annoAccademico;
      return { ...calendario, [anno]: { ...demo.calendario[anno], stato: demo.universita_calendario.stato } };
    },
    scegliCitta(id, parte = {}, calendario) {
      const c = leggi();
      const cambia = c.meta !== id;
      if (cambia) {
        Object.assign(c, { meta: id, citta: id, sceltaIl: dataLocale(new Date()), partenza: partenzaEsempio,
          fine: fineEsempio, dateEsempio: true, casa: "", fatti: {}, passiPreparati: {}, lette: [], preferenzeChecklist: null });
        if (c.shaker.passo === 5) c.shaker.passo = 4;
      }
      if (parte.annoAccademico || (c.annoAccademico && (calendario !== undefined || cambia))) {
        Object.assign(c, dateSoggiorno({ ...c, ...parte }, calendario));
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
      Object.assign(precedente, { fase: c.fase });
      scrivi({ ...c, ...vuota, fase: c.fase ? "scegli" : null });
      return precedente;
    },
    svuota() {
      dialogoErasmo.length = 0;
      aulaVolatile = null;
      try { sessionStorage.removeItem(CHIAVE_AULA); } catch (_) {}
      scrivi(vuoto());
    },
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
