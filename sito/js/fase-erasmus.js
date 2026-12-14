/* Scelta della fase, del semestre e della città nella home. */
const FaseErasmus = (() => {
  const { esc } = Dati;
  const testi = {
    scegli: "Comparo los destinos de mi universidad", prepara: "Documentos, alojamiento y vuelo",
    vivi: "Los primeros días, el grupo y los planes", torna: "Las asignaturas y mi experiencia",
  };
  const icone = {
    scegli: '<circle cx="16" cy="16" r="11"/><path d="m20 12-2 6-6 2 2-6z" fill="currentColor" stroke="none"/>',
    prepara: '<rect x="6" y="10" width="20" height="15" rx="4"/><path d="M12 10V7h8v3M6 17h20"/>',
    vivi: '<circle cx="16" cy="16" r="4.8" fill="currentColor" stroke="none"/><path d="M16 4v3m0 18v3M4 16h3m18 0h3M8 8l2 2m12 12 2 2m0-16-2 2M10 22l-2 2"/>',
    torna: '<path d="M24 13a9 9 0 1 0 1 7m0-12v6h-6"/>',
  };
  const periodoNota = { 1: "de septiembre a enero", 2: "De febrero a junio", anno: "De septiembre a junio" };
  const icona = fase => `<span class="fase-icona" aria-hidden="true"><svg viewBox="0 0 32 32">${icone[fase]}</svg></span>`;
  const dataUtc = (anno, mese, giorno = 1) => new Date(Date.UTC(anno, mese, giorno));
  const iso = data => data.toISOString().slice(0, 10);

  function passo(fase) {
    return `<span>${icona(fase)}${Contesto.fasi[fase]}</span><button class="fase-link" type="button" data-cambia-fase>← Cambiar</button>`;
  }

  function crea(pannello, griglia, { onFase, onAggiorna, onCambia, onInvio }) {
    let destinazioni = [], fase, semestre, arrivo, citta, mese, ricerca, metaDati, occupato, revisione = 0;
    const $ = s => pannello.querySelector(s);
    const oggi = () => Contesto.dataLocale(new Date());
    const profilo = () => Contesto.profiloFase(fase, semestre === "?" ? null : semestre, arrivo || "");
    const bozza = () => ({ fase, citta, semestre, arrivo, pronta: pronta() && !occupato });
    function pronta() {
      if (fase === "scegli") return Boolean(semestre);
      return Boolean(citta && (fase === "vivi" ? Contesto.dataValida(arrivo) && arrivo <= oggi() : semestre));
    }
    griglia.innerHTML = Object.entries(Contesto.fasi).map(([id, titolo], i) => `<button type="button" class="fase-card" data-fase="${id}">
      <span class="fase-card-testa">${icona(id)}<small>Paso ${i + 1}</small></span>
      <strong>${titolo}</strong><span>${testi[id]}</span></button>`).join("");
    griglia.addEventListener("click", e => {
      const bottone = e.target.closest("[data-fase]");
      if (bottone) onFase(bottone.dataset.fase);
    });

    function scelte(titolo, sconosciuto) {
      const opzioni = Object.entries(Contesto.nomiSemestre);
      if (sconosciuto) opzioni.push(["?", "Aún no lo sé"]);
      return `<fieldset class="fase-semestri">
        <legend class="nascosto">${titolo}</legend>
        ${opzioni.map(([id, nome]) => `<label class="fase-semestre">
          <input type="radio" name="semestre" value="${id}"${id === semestre ? " checked" : ""}>
          <span><strong>${nome}</strong>
          <small>${id === "?" ? "Te enseñamos todo el año" : profilo().annoAccademico + " · " + periodoNota[id]}</small></span>
        </label>`).join("")}
      </fieldset>`;
    }

    function scegli() {
      return `<div class="fase-intestazione fase-quando-testa">
        <h2 id="titolo-quando" class="mondo-h2" tabindex="-1">¿Cuándo te gustaría irte?</h2>
        <p class="mondo-nota">sirve para el tiempo, las fiestas y los plazos adecuados</p>
      </div>
      ${scelte("¿Cuándo te gustaría irte?", true)}
      <div class="fase-dritta">${icona("vivi")}<div><b>¿Ya estás en Erasmus?</b>
        <p>Te llevaremos a tu ciudad: el grupo, los planes de esta semana, las cosas de los primeros días.</p></div>
        <button class="fase-link fase-arancio" type="button" data-vivi>Ya estoy allí →</button></div>
      <div class="fase-piede">
        <p>Las fechas exactas cambian de universidad a universidad: las tomamos de la meta.</p>
        <button class="mondo-btn mondo-primario" type="button" data-conferma>Siguiente →</button>
      </div>`;
    }

    function ricercaCitta(titolo) {
      return `<form class="fase-ricerca" role="search" aria-label="${titolo}">
        <div class="mondo-ricerca">
          <label class="nascosto" for="fase-campo">Escribe el nombre de tu ciudad</label>
          <input id="fase-campo" type="text" autocomplete="off" placeholder="Escribe el nombre de tu ciudad" role="combobox"
            aria-autocomplete="list" aria-controls="fase-suggerimenti" aria-expanded="false">
        </div>
        <ul class="suggerimenti" id="fase-suggerimenti" role="listbox" aria-label="Ciudades encontradas" hidden></ul>
      </form><button class="fase-citta-scelta" type="button" data-modifica-citta hidden></button>`;
    }

    function soggiorno() {
      const vivi = fase === "vivi", torna = fase === "torna";
      const cittaTitolo = vivi ? "¿Dónde estás?" : torna ? "¿Dónde has estado?" : "¿Adónde vas?";
      const dateTitolo = vivi ? "¿Desde cuándo?" : torna ? "¿Cuándo?" : "¿Cuándo te vas?";
      const nota = vivi ? "En <b>Vive</b> tienes los pasos de los primeros días, el grupo de WhatsApp y los planes de esta semana."
        : torna ? "Encuentra las asignaturas y dale un consejo a quien se vaya después de ti."
          : "En <b>Prepárate</b> tienes todo lo que necesitas antes de salir: documentos, alojamiento y vuelo.";
      return `<div class="fase-soggiorno">
        <div>
          <h2 id="titolo-quando" class="mondo-h2" tabindex="-1">${cittaTitolo}</h2>
          ${ricercaCitta(cittaTitolo)}<p class="fase-nota">${nota}</p>
        </div>
        <div>
          <div class="fase-intestazione fase-calendario-testa">
            <h3 class="mondo-h2">${dateTitolo}</h3>
            ${vivi ? `<div class="fase-calendario-nav">
              <button type="button" data-mese="-1" aria-label="Mes anterior">‹</button>
              <span id="fase-mese" aria-live="polite"></span>
              <button type="button" data-mese="1" aria-label="Mes siguiente">›</button>
              </div>` : ""}
          </div>
          ${vivi ? '<div class="fase-calendario" role="group" aria-labelledby="fase-mese"></div>' : scelte(dateTitolo, false)}
        </div>
      </div>
      ${vivi ? '<div class="fase-anteprime"></div>' : ""}
      <div class="fase-piede">
        <p id="fase-riepilogo" aria-live="polite"></p>
        ${vivi ? '<button class="mondo-btn fase-whatsapp" type="button" data-conferma="gruppo">Entra en el grupo</button>' : ""}
        <button class="mondo-btn mondo-primario" type="button" data-conferma></button>
      </div>`;
    }

    function disegnaCalendario() {
      const anno = mese.getUTCFullYear(), numero = mese.getUTCMonth();
      const dal = (mese.getUTCDay() + 6) % 7;
      const durata = dataUtc(anno, numero + 1, 0).getUTCDate();
      $("#fase-mese").textContent = Contesto.dataLunga(iso(mese), { month: "long", year: "numeric" });
      const prossimo = $("[data-mese='1']");
      prossimo.setAttribute("aria-disabled", String(iso(dataUtc(anno, numero + 1)) > oggi()));
      $(".fase-calendario").innerHTML = "<span aria-hidden='true'></span>".repeat(dal) +
        Array.from({ length: durata }, (_, i) => {
          const data = iso(dataUtc(anno, numero, i + 1));
          return `<button type="button" data-giorno="${data}" aria-pressed="${data === arrivo}"${data > oggi() ? " disabled" : ""}
            aria-label="${Contesto.dataLunga(data, { day: "numeric", month: "long", year: "numeric" })}">${i + 1}</button>`;
        }).join("");
    }

    function anteprime() {
      const prova = metaDati?.prova;
      const gite = metaDati?.vivere?.agenda?.filter(gita => gita.tipo === "gruppo") ?? [];
      const oggiUtc = new Date(oggi() + "T00:00:00Z");
      const scarto = (oggiUtc.getUTCDay() + 6) % 7;
      const lunedi = dataUtc(oggiUtc.getUTCFullYear(), oggiUtc.getUTCMonth(), oggiUtc.getUTCDate() - scarto);
      const domenica = dataUtc(lunedi.getUTCFullYear(), lunedi.getUTCMonth(), lunedi.getUTCDate() + 6);
      const vicine = gite.filter(gita => gita.data >= iso(lunedi) && gita.data <= iso(domenica));
      const uscite = vicine.length ? vicine : gite.slice(0, 3);
      $(".fase-anteprime").innerHTML = `<div>${prova?.uscite?.length ? '<span class="fase-wa-icona" aria-hidden="true">W</span>' : ""}
        <div><b>El Grupo Erasmus${citta ? " " + esc(citta.nome) : ""}</b>
        <p>${prova?.studenti ? prova.studenti + " estudiantes · de prueba" : citta && metaDati ? "Grupo pendiente" : "El grupo de tu ciudad"}</p></div></div>
        <div><div><b>${uscite.length ? (vicine.length ? (vicine.length === 1 ? "1 plan esta semana" : vicine.length + " planes esta semana")
          : uscite.length + " planes del grupo") : "Los planes de esta semana"}</b>
        <p>${uscite.length ? esc(uscite.slice(0, 2).map(gita => gita.titolo).join(" · ")) + " · de prueba" : "Las actividades de tu destino"}</p></div></div>
        <div><div><b>Los primeros días</b><p>certificado de llegada, tarjeta de autobús...</p></div></div>`;
    }

    function aggiorna() {
      if (fase !== "scegli") {
        const stato = profilo();
        const date = Contesto.dateSoggiorno(stato, metaDati?.calendario);
        const esempio = date.dateEsempio ? " · fecha de ejemplo" : "";
        let testo = "";
        let titolo = "Empieza a prepararte →";
        if (fase === "vivi") {
          const giorni = Contesto.giorniTra(arrivo, oggi());
          const fine = Contesto.dataLunga(date.fine, { month: "long", year: "numeric" });
          testo = `Estás ahí desde.. <b>${giorni} ${giorni === 1 ? "día" : "días"}</b> · hasta ${fine}${esempio}`;
          titolo = citta ? `Ir a ${citta.nome} →` : "Ir a «Vive» →";
          anteprime();
          $("[data-conferma='gruppo']").disabled = !citta || !metaDati?.prova?.uscite?.length || occupato;
        } else if (fase === "torna") {
          titolo = "Cuenta tu experiencia →";
          if (semestre) testo = `Período concluido a ${Contesto.dataLunga(date.fine, { month: "long", year: "numeric" })}${esempio}`;
        } else if (semestre) {
          const giorni = Contesto.giorniTra(oggi(), date.partenza);
          testo = (giorni < 0 ? "La fecha de salida ya ha pasado" : giorni === 0 ? "Te vas hoy"
            : `Te vas en <b>${giorni} ${giorni === 1 ? "día" : "días"}</b>`) + esempio;
        }
        $("#fase-riepilogo").innerHTML = testo;
        $("[data-conferma='']").textContent = titolo;
      }
      $("[data-conferma='']").disabled = !pronta() || occupato;
      onAggiorna();
    }

    function disegnaCitta() {
      $(".fase-ricerca").hidden = Boolean(citta);
      const bottone = $("[data-modifica-citta]");
      bottone.hidden = !citta;
      if (!citta) return;
      const universita = metaDati?.universita;
      bottone.innerHTML = `<span class="percorso-paese" data-paese="${esc(citta.codicePaese)}" aria-hidden="true"></span>
        <b>${esc(citta.nome)}</b><span class="fase-citta-dati">${esc([citta.paese, universita].filter(Boolean).join(" · "))}</span>
        <strong aria-hidden="true">✓</strong>`;
      bottone.setAttribute("aria-label", "Cambiar la ciudad, " + citta.nome);
    }

    async function impostaCitta(meta) {
      const turno = revisione;
      citta = meta;
      metaDati = null;
      disegnaCitta();
      aggiorna();
      if (!meta) return;
      const [esempi, vivere, scheda, pilota, calendario] = await Promise.allSettled([
        Contesto.esempiCitta(), Contesto.vivereCitta(meta.id), Contesto.scheda(meta), Contesto.pilota(meta.id),
        Contesto.calendarioCitta(meta),
      ]);
      if (revisione !== turno || citta !== meta) return;
      metaDati = { prova: esempi.value?.[meta.id], vivere: vivere.value, calendario: calendario.value,
        universita: pilota.value?.universita || scheda.value?.universita?.[0]?.nome_legale };
      disegnaCitta();
      aggiorna();
    }

    function apri(id, meta) {
      revisione++;
      ricerca?.distruggi();
      ricerca = null;
      const stato = Contesto.leggi();
      fase = id;
      semestre = stato.fase === id ? stato.semestre || (id === "scegli" ? "?" : "") : "";
      arrivo = id === "vivi" && stato.fase === id && stato.arrivo <= oggi() ? stato.arrivo || oggi() : oggi();
      mese = new Date(arrivo.slice(0, 7) + "-01T00:00:00Z");
      citta = null;
      metaDati = null;
      occupato = false;
      pannello.dataset.fase = id;
      pannello.innerHTML = `<div class="fase-passo">${passo(id)}</div>${id === "scegli" ? scegli() : soggiorno()}`;
      if (id !== "scegli") {
        ricerca = Ricerca($(".fase-ricerca"), destinazioni, { onScelta: scelta => {
          impostaCitta(destinazioni.find(voce => voce.id === scelta));
          $("[data-modifica-citta]").focus({ preventScroll: true });
        } });
        if (id === "vivi") disegnaCalendario();
        impostaCitta(meta);
      } else aggiorna();
    }

    pannello.addEventListener("change", e => {
      if (e.target.name !== "semestre") return;
      semestre = e.target.value;
      aggiorna();
    });
    pannello.addEventListener("click", e => {
      const bottone = e.target.closest("button");
      if (!bottone) return;
      if (bottone.hasAttribute("data-cambia-fase")) onCambia();
      if (bottone.hasAttribute("data-vivi")) onFase("vivi");
      if (bottone.hasAttribute("data-modifica-citta")) {
        const nome = citta.nome;
        impostaCitta(null);
        ricerca.imposta(nome);
        $("#fase-campo").focus();
        $("#fase-campo").select();
      }
      const { mese: direzione, giorno, conferma } = bottone.dataset;
      if (direzione !== undefined && bottone.getAttribute("aria-disabled") !== "true") {
        mese = dataUtc(mese.getUTCFullYear(), mese.getUTCMonth() + Number(direzione));
        disegnaCalendario();
      }
      if (giorno) {
        $(".fase-calendario [aria-pressed=true]")?.setAttribute("aria-pressed", "false");
        arrivo = giorno;
        bottone.setAttribute("aria-pressed", "true");
        aggiorna();
      }
      if (conferma !== undefined) invia(conferma);
    });

    async function invia(destinazione = "") {
      if (!pronta() || occupato) return;
      const turno = revisione;
      occupato = true;
      aggiorna();
      try { await onInvio(profilo(), citta, destinazione); }
      finally {
        if (turno === revisione) { occupato = false; aggiorna(); }
      }
    }
    return { apri, bozza, invia,
      destinazioni(lista) { destinazioni = lista; },
      chiudi() { ricerca?.chiudi(); }
    };
  }

  return { crea, passo };
})();
