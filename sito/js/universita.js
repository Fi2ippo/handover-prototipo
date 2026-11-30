/* Indice ECHE e selettore dell'università di partenza. */
const Universita = (() => {
  const { esc } = Dati;
  const parole = /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:[’'ʼ][\p{L}\p{N}\p{M}]+)*/gu;
  const sinonimi = new Set(["universita", "universidad", "university", "univ"]);
  const ordine = new Intl.Collator("it", { sensitivity: "base" });
  const nomiPaesi = new Intl.DisplayNames("it", { type: "region" });

  function normalizza(testo) {
    const termini = testo.normalize("NFD").toLowerCase().replace(/\p{M}/gu, "")
      .replace(/[’'ʼ]/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];
    if (termini.length > 1 && termini.every(t => t.length === 1)) return termini.join("");
    return termini.map(t => sinonimi.has(t) ? "universita" : t).join(" ");
  }

  const chiaveCorso = testo => normalizza(testo).replace(/ /g, "");

  function indicizza(istituti, citta) {
    const perId = new Map(citta.map(d => [d.id, d]));
    return istituti.map(istituto => {
      const paese = nomiPaesi.of(istituto.paese);
      const sede = perId.get(istituto.partenza);
      const nomi = [istituto.nome, istituto.nomeBreve].map(normalizza);
      const alias = istituto.alias.map(normalizza);
      const vocaboli = testo => testo.flatMap(t => t.split(" "));
      const paroleNome = [...new Set([
        ...vocaboli([...nomi, ...alias]),
        ...vocaboli([istituto.nome, ...istituto.alias].map(t => normalizza(t.replace(/[’'ʼ]/gu, " ")))),
      ])];
      const altreCitta = sede && normalizza(sede.nome) === normalizza(istituto.citta)
        ? [sede.nomeUfficiale, ...sede.alias] : [];
      const paroleLuogo = vocaboli([istituto.citta, paese, istituto.paese, ...altreCitta.filter(Boolean)].map(normalizza));
      return { istituto, paese, nomi, alias, paroleNome, paroleLuogo };
    }).sort((a, b) => (a.istituto.tipo !== "universita") - (b.istituto.tipo !== "universita")
      || (a.istituto.paese !== "IT") - (b.istituto.paese !== "IT")
      || ordine.compare(a.istituto.nome, b.istituto.nome) || ordine.compare(a.istituto.codice, b.istituto.codice));
  }

  function cerca(indice, query) {
    const termini = query.split(" ");
    const gruppi = [[], [], [], []];
    for (const voce of indice) {
      let priorita;
      if (voce.alias.includes(query)) priorita = 0;
      else if (voce.nomi.some(nome => nome.startsWith(query))) priorita = 1;
      else {
        const nomi = termini.map(t => voce.paroleNome.some(p => p.startsWith(t)));
        if (!termini.every((t, i) => nomi[i] || voce.paroleLuogo.some(p => p.startsWith(t)))) continue;
        priorita = nomi.some(Boolean) ? 2 : 3;
      }
      if (gruppi[priorita].length < 8) gruppi[priorita].push(voce);
      if (gruppi[0].length === 8) break;
    }
    return gruppi.flat().slice(0, 8);
  }

  function evidenzia(testo, termini) {
    let html = "", inizio = 0;
    for (const parola of testo.matchAll(parole)) {
      const normalizzata = normalizza(parola[0]);
      const termine = termini.find(t => normalizzata.startsWith(t));
      if (!termine) continue;
      const lettere = Array.from(parola[0]);
      let fine = lettere.length;
      if (!sinonimi.has(normalizzata)) {
        fine = lettere.findIndex((_, i) => normalizza(lettere.slice(0, i + 1).join("")).length >= termine.length) + 1;
        while (/\p{M}/u.test(lettere[fine] ?? "")) fine++;
      }
      html += esc(testo.slice(inizio, parola.index)) + "<mark>" + esc(lettere.slice(0, fine).join("")) + "</mark>";
      inizio = parola.index + lettere.slice(0, fine).join("").length;
    }
    return html + esc(testo.slice(inizio));
  }

  function rigaUniversita(voce, query) {
    const { istituto, paese, alias } = voce;
    const termini = query.split(" ").sort((a, b) => b.length - a.length);
    const nome = evidenzia(istituto.nome, termini);
    const luogo = evidenzia(istituto.citta + " · " + paese, termini);
    const i = alias.findIndex(a => a === query || a.startsWith(query));
    const sigla = i >= 0 && !nome.includes("<mark>") && !luogo.includes("<mark>")
      ? " · " + evidenzia(istituto.alias[i], termini) : "";
    return `<strong title="${esc(istituto.nome)}">${nome}${sigla}</strong><small>${luogo}</small>`;
  }

  function pannello({ onScelta, onTogli, onAnnulla }) {
    const $ = id => document.getElementById(id);
    const campo = $("cerca-bando"), elenco = $("elenco-bandi"), manuale = $("bando-personale");
    const risultatiFacolta = $("risultati-facolta"), elencoFacolta = $("elenco-facolta");
    const istruzione = $("bando-vuoto"), scrivi = $("scrivi-bando"), stato = $("stato-universita");
    const istruzioneIniziale = "Scrivi il nome, la sigla o la città della tua università";
    let modo = "istituto", attivo = -1, risultati = [], aperto = false;
    let indice, carico, errore = false, scelto, salvato, catalogoCitta = [];
    let aree, caricoFacolta, erroreFacolta = false, timerCorso;
    const citta = Contesto.destinazioni().catch(() => []);

    citta.then(lista => {
      catalogoCitta = lista;
      $("citta-partenza").replaceChildren(...lista.map(d => new Option(d.nome + " · " + d.paese)));
    });

    function carica() {
      errore = false;
      carico ??= Promise.all([
        fetch("data/universita.json").then(r => {
          if (!r.ok) throw new Error("Elenco ECHE non disponibile");
          return r.json();
        }),
        citta,
      ]).then(([dati, luoghi]) => {
        indice = indicizza(dati.istituti, luoghi);
      }).catch(() => {
        errore = true;
        carico = null;
      }).then(() => { if (aperto && modo === "istituto") mostra(); });
    }

    function caricaFacolta() {
      if (aree || caricoFacolta) return;
      erroreFacolta = false;
      caricoFacolta = fetch("data/facolta.json").then(r => {
        if (!r.ok) throw new Error("Elenco delle facoltà non disponibile");
        return r.json();
      }).then(dati => {
        aree = dati.map(({ nome, corsi }) => ({ nome, corsi: corsi.map(corso => ({ corso, chiave: chiaveCorso(corso) })) }));
      }).catch(() => {
        erroreFacolta = true;
      }).finally(() => {
        caricoFacolta = null;
        if (aperto && modo === "facolta") mostraFacolta(!campo.value.trim());
      });
    }

    function selezionaRiga(i) {
      attivo = i;
      for (const [n, opzione] of [...elenco.children].entries()) {
        opzione.setAttribute("aria-selected", String(i === n));
      }
      const opzione = elenco.children[i];
      if (opzione) {
        campo.setAttribute("aria-activedescendant", opzione.id);
        const { top, bottom } = opzione.getBoundingClientRect();
        const limiti = elenco.getBoundingClientRect();
        if (top < limiti.top) elenco.scrollTop += top - limiti.top;
        if (bottom > limiti.bottom) elenco.scrollTop += bottom - limiti.bottom;
      } else campo.removeAttribute("aria-activedescendant");
    }

    function mostra() {
      if (modo === "facolta") { mostraFacolta(); return; }
      const ricerca = campo.value.trim();
      const query = normalizza(ricerca);
      let messaggio = "", manualeDisponibile = false;
      risultati = [];
      if (modo === "istituto") {
        if (query.replace(/ /g, "").length < 2) {
          messaggio = ricerca ? "Scrivi almeno due lettere" : istruzioneIniziale;
        } else if (!indice) {
          messaggio = errore ? "L’elenco delle università non è disponibile." : "Caricamento delle università…";
          manualeDisponibile = errore;
        } else {
          risultati = cerca(indice, query).map(voce => ({
            istituto: voce.istituto, html: rigaUniversita(voce, query),
          }));
          if (!risultati.length) {
            messaggio = `Nessuna università trovata con "${ricerca}"`;
            manualeDisponibile = true;
          }
        }
      }
      elenco.innerHTML = risultati.map((r, i) =>
        `<li id="universita-opzione-${i}" role="option" aria-selected="false" data-indice="${i}">${r.html}</li>`).join("");
      elenco.hidden = !risultati.length;
      elenco.scrollTop = 0;
      campo.setAttribute("aria-expanded", String(Boolean(risultati.length)));
      selezionaRiga(-1);
      istruzione.textContent = messaggio;
      istruzione.hidden = !messaggio;
      scrivi.hidden = !manualeDisponibile;
      stato.textContent = messaggio || (ricerca && risultati.length ? risultati.length + (risultati.length === 1 ? " risultato" : " risultati") : "");
    }

    function annullaCorso() {
      clearTimeout(timerCorso);
      timerCorso = null;
    }

    function aggiornaSfumatura() {
      risultatiFacolta.classList.toggle("scorso", elencoFacolta.scrollTop > 0);
    }

    function mostraFacolta(raggiungiSalvato = false) {
      annullaCorso();
      const ricerca = campo.value.trim(), query = chiaveCorso(ricerca);
      const corsoSalvato = scelto === salvato ? salvato?.corso : null;
      const chiaveSalvata = corsoSalvato ? chiaveCorso(corsoSalvato) : null;
      const esiste = chiave => (aree ?? []).some(area => area.corsi.some(c => c.chiave === chiave));
      const pillola = (corso, testo = corso) => `<button class="mondo-facolta-pillola" type="button"
        data-corso="${esc(corso)}" aria-pressed="${chiaveSalvata === chiaveCorso(corso)}">${esc(testo)}</button>`;
      const usaTesto = Boolean(ricerca && (aree || erroreFacolta) && !esiste(query));
      const mostraSalvato = corsoSalvato && !esiste(chiaveSalvata) && chiaveSalvata.includes(query) &&
        !(usaTesto && query === chiaveSalvata);
      const scorciatoie = [
        usaTesto ? pillola(ricerca, `Usa "${ricerca}"`) : "",
        mostraSalvato ? pillola(corsoSalvato) : "",
      ].filter(Boolean);
      const gruppi = (aree ?? []).map(({ nome, corsi }, i) => {
        const visibili = corsi.filter(c => c.chiave.includes(query));
        if (!visibili.length) return "";
        return `<div class="mondo-facolta-area" role="group" aria-labelledby="facolta-area-${i}">
          <h3 class="mondo-etichetta" id="facolta-area-${i}">${esc(nome)}</h3>
          <div class="mondo-facolta-pillole">${visibili.map(({ corso }) => pillola(corso)).join("")}</div>
        </div>`;
      });
      const messaggio = aree ? "" : erroreFacolta
        ? "Elenco non disponibile. Puoi scrivere la tua facoltà." : "Caricamento delle facoltà…";
      elencoFacolta.innerHTML = (scorciatoie.length ? `<div class="mondo-facolta-pillole">${scorciatoie.join("")}</div>` : "") +
        gruppi.join("") + (messaggio ? `<p class="mondo-nota">${messaggio}</p>` : "");
      elencoFacolta.scrollTop = 0;
      aggiornaSfumatura();
      const quanti = elencoFacolta.querySelectorAll("button").length;
      stato.textContent = messaggio || (ricerca ? quanti + (quanti === 1 ? " scelta disponibile" : " scelte disponibili") : "");

      const evidenziata = raggiungiSalvato && elencoFacolta.querySelector('[aria-pressed="true"]');
      if (evidenziata) requestAnimationFrame(() => {
        if (!aperto || modo !== "facolta" || !evidenziata.isConnected) return;
        elencoFacolta.scrollTop = evidenziata.offsetTop - (elencoFacolta.clientHeight - evidenziata.offsetHeight) / 2;
        aggiornaSfumatura();
      });
    }

    function vista(prossimo) {
      annullaCorso();
      modo = prossimo;
      const facolta = modo === "facolta";
      const rivedeScelta = facolta && scelto === salvato;
      const ricerca = modo === "istituto" || facolta;
      $("ricerca-universita").hidden = !ricerca;
      $("risultati-universita").hidden = facolta;
      risultatiFacolta.hidden = !facolta;
      $("bando-esempio").hidden = modo !== "istituto";
      $("scelta-universita").hidden = !facolta;
      $("universita-scelta-nome").textContent = scelto?.universita ?? "";
      $("universita-scelta-corso").hidden = !rivedeScelta;
      $("universita-scelta-corso").textContent = salvato?.corso ?? "";
      $("rimuovi-bozza-universita").hidden = !facolta || rivedeScelta;
      $("togli-universita").hidden = !rivedeScelta;
      manuale.hidden = modo !== "manuale";
      $("torna-ricerca-universita").hidden = modo !== "manuale";
      campo.placeholder = facolta ? "Cerca o scrivi la tua facoltà" : "Nome, sigla o città";
      $("etichetta-cerca-bando").textContent = facolta ? "Cerca o scrivi la tua facoltà" : "Cerca università";
      campo.setAttribute("aria-controls", facolta ? "elenco-facolta" : "elenco-bandi");
      if (facolta) {
        for (const attributo of ["role", "aria-autocomplete", "aria-expanded", "aria-activedescendant"]) {
          campo.removeAttribute(attributo);
        }
        caricaFacolta();
        mostraFacolta(rivedeScelta);
      } else {
        campo.setAttribute("role", "combobox");
        campo.setAttribute("aria-autocomplete", "list");
        mostra();
      }
    }

    function ricomincia() {
      scelto = null;
      campo.value = "";
      vista("istituto");
      campo.focus();
    }

    function conferma(risultato) {
      if (!risultato || modo !== "istituto") return;
      const { nome: universita, nomeBreve, citta, paese, partenza, codice } = risultato.istituto;
      scelto = { universita, nomeBreve, citta, paese, partenza, codice };
      campo.value = "";
      vista("facolta");
      campo.focus();
    }

    campo.addEventListener("input", e => { if (!e.isComposing) mostra(); });
    campo.addEventListener("compositionend", mostra);
    campo.addEventListener("keydown", e => {
      if (e.isComposing) return;
      if (modo === "facolta") {
        if (e.key !== "ArrowDown") return;
        const prima = [...elencoFacolta.querySelectorAll("button")].find(pillola =>
          pillola.offsetTop + pillola.offsetHeight > elencoFacolta.scrollTop);
        if (prima) {
          e.preventDefault();
          prima.focus();
        }
        return;
      }
      if (!risultati.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const avanti = e.key === "ArrowDown";
        const i = attivo < 0 ? (avanti ? 0 : risultati.length - 1)
          : (attivo + (avanti ? 1 : -1) + risultati.length) % risultati.length;
        selezionaRiga(i);
      } else if (e.key === "Enter") {
        e.preventDefault();
        conferma(risultati[Math.max(0, attivo)]);
      }
    });
    elenco.addEventListener("mousedown", e => e.preventDefault());
    elenco.addEventListener("click", e => conferma(risultati[e.target.closest("[data-indice]")?.dataset.indice]));
    elencoFacolta.addEventListener("scroll", aggiornaSfumatura, { passive: true });
    elencoFacolta.addEventListener("click", e => {
      const pillola = e.target.closest("[data-corso]");
      if (!pillola || modo !== "facolta" || timerCorso) return;
      elencoFacolta.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
      pillola.setAttribute("aria-pressed", "true");
      const scelta = { ...scelto, corso: pillola.dataset.corso };
      const attesa = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160;
      timerCorso = setTimeout(() => {
        timerCorso = null;
        onScelta(scelta);
      }, attesa);
    });
    $("rimuovi-bozza-universita").addEventListener("click", ricomincia);
    $("torna-universita").addEventListener("click", ricomincia);
    $("togli-universita").addEventListener("click", () => {
      onTogli();
      salvato = null;
      ricomincia();
    });
    $("annulla-universita").addEventListener("click", onAnnulla);
    $("torna-ricerca-universita").addEventListener("click", () => {
      vista("istituto");
      campo.focus();
    });
    scrivi.addEventListener("click", () => {
      manuale.reset();
      manuale.elements.universita.value = campo.value.trim();
      vista("manuale");
      manuale.elements.universita.focus();
    });
    manuale.addEventListener("submit", e => {
      e.preventDefault();
      const campi = manuale.elements;
      const obbligatori = [campi.universita, campi.corso, campi.partenza];
      const mancanti = obbligatori.find(c => !c.value.trim());
      if (mancanti) { mancanti.focus(); return; }
      const [universita, corso, luogo] = obbligatori.map(c => c.value.trim());
      const nome = normalizza(luogo);
      const esatta = catalogoCitta.find(d => normalizza(d.nome + " · " + d.paese) === nome);
      const omonime = catalogoCitta.filter(d => [d.nome, d.nomeUfficiale, ...d.alias].some(n => n && normalizza(n) === nome));
      const partenza = esatta ?? (omonime.length === 1 ? omonime[0] : null);
      onScelta({ universita, nomeBreve: universita, corso, citta: partenza?.nome ?? luogo,
        paese: partenza?.codicePaese ?? null, partenza: partenza?.id ?? null });
    });

    carica();
    caricaFacolta();
    return {
      apri(bando) {
        aperto = true;
        scelto = salvato = bando;
        campo.value = "";
        manuale.reset();
        vista(bando ? "facolta" : "istituto");
        if (!indice && !carico) carica();
        return bando ? "torna-universita" : "cerca-bando";
      },
      chiudi() {
        aperto = false;
        annullaCorso();
        scelto = salvato = null;
        risultati = [];
        campo.removeAttribute("aria-activedescendant");
        campo.setAttribute("aria-expanded", "false");
      },
    };
  }

  return { pannello };
})();
