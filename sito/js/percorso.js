/* Le tappe dopo la scelta e la guida casa. */
(async () => {
  const pagina = document.body.dataset.pagina;
  if (pagina === "reindirizza") {
    const url = new URL(Contesto.urlTappa(Contesto.tappa()), location.href);
    if (Contesto.tappaDemo()) url.searchParams.set("tappa", Contesto.tappaDemo());
    location.replace(url);
    return;
  }
  if (pagina === "preparati" && new URLSearchParams(location.search).get("demo") === "aula") {
    const tappa = Contesto.tappaDemo() || pagina;
    const fatti = tappa === pagina ? { "test-lingua-iulm": true } : {};
    try { if (await Contesto.avviaAula({ tappa, fatti })) return; }
    catch (_) { /* Mostra il percorso disponibile se la demo non si carica. */ }
  }
  const $ = id => document.getElementById(id);
  const { esc } = Dati;
  const main = $("contenuto");
  let dati, destinazioni;
  try { [dati, destinazioni] = await Promise.all([Contesto.percorso(), Contesto.destinazioni()]); }
  catch (_) {
    main.innerHTML = '<p class="mondo-contenitore mondo-errore">No se ha podido cargar tu itinerario. <a href="index.html">Volver al inicio</a></p>';
    return;
  }
  const contesto = Contesto.leggi();
  const citta = destinazioni.find(d => d.id === (contesto.meta || "es-malaga"));
  if (!citta) { location.replace("index.html"); return; }
  if (pagina === "preparati") {
    Preparati.monta(main, { dati, citta });
    return;
  }
  const malaga = citta.id === "es-malaga";
  const demo = malaga ? await Contesto.demoAula().catch(() => null) : null;
  const nome = esc(citta.nome);
  const periodo = contesto.periodo || "Otoño " + Contesto.partenzaEsempio.slice(0, 4);
  const paginaCitta = "destinazione.html?id=" + encodeURIComponent(citta.id);
  const immagini = "img/citta/es-malaga/";
  const t = (id, titolo, nota = "", azione = "") => `<div class="mondo-sezione-testa">
    <h2 id="${id}" class="mondo-h2">${titolo}</h2>${nota ? `<p class="mondo-nota">${nota}</p>` : ""}${azione}</div>`;
  const prova = '<span class="percorso-esempio">de prueba</span>';
  const aiutiAperti = new Set();
  const annuncio = document.createElement("p");
  annuncio.className = "nascosto";
  annuncio.setAttribute("role", "status");

  function date() {
    const partenza = contesto.partenza || Contesto.partenzaEsempio;
    const fine = contesto.fine || Contesto.fineEsempio;
    return `${dataCompleta(partenza)} – ${dataCompleta(fine)}`;
  }

  const dataCompleta = data => Contesto.dataLunga(data, { day: "numeric", month: "long", year: "numeric" });
  const esamiDemo = demo?.universita_calendario.esami_1;
  const periodoEsami = esamiDemo ? `Del ${Contesto.dataLunga(esamiDemo[0], { day: "numeric" })} al ${dataCompleta(esamiDemo[1])} · estimación` : "";
  const stimeDemo = new Set(["candidatura", "graduatoria", "borsa", "nomina", "iscrizione",
    "learning-agreement", "inizio-lezioni", "esami", "transcript", "riconoscimento"]);

  function scadenza(compito) {
    if (!Contesto.dataValida(compito.scadenza)) return "";
    const id = compito.id;
    const stato = demo && (id === "test-lingua-iulm" || id === "bando") ? "" :
      demo && stimeDemo.has(id) ? "estimación" : "ejemplo";
    const testo = demo && ({ bando: demo.scadenze_iulm.bando, nomina: demo.scadenze_uma.nomination,
      transcript: demo.scadenze_uma.transcript, esami: periodoEsami })[id];
    return `<time class="percorso-scadenza" datetime="${compito.scadenza}">
      ${esc(testo || dataCompleta(compito.scadenza))}${stato && (id !== "esami" || !testo) ? " · " + stato : ""}
    </time>`;
  }

  function eroe(titolo, riga, frase, extra = "", visivo = "") {
    return `<section class="mondo-eroe percorso-eroe" aria-labelledby="titolo-pagina">
      <div class="mondo-contenitore mondo-eroe-testo">
        <p class="mondo-etichetta">${riga}</p>
        <h1 class="mondo-grande" id="titolo-pagina">${titolo}</h1>
        <p class="mondo-intro">${frase}</p>
        ${extra}
      </div>${visivo}
    </section>`;
  }

  function fotoEroe(file, alt, credito) {
    return `<figure class="percorso-foto-eroe">
      <img src="${immagini + file}" alt="${alt}" decoding="async">
      <figcaption>Foto: ${credito} · Unsplash</figcaption>
    </figure>`;
  }

  function citazioni(tappa) {
    return dati.racconti[tappa].map(r => `<figure class="percorso-citazione">
      ${r.tema ? `<p class="mondo-etichetta">${esc(r.tema)}</p>` : ""}
      <blockquote>«${esc(r.frase)}»</blockquote>
      <figcaption>
        ${tappa === "vivi" ? `<span class="percorso-avatar" aria-hidden="true">${esc(r.nome[0])}</span>` : ""}
        <span><b>${esc(r.nome)}</b> · ${esc(r.universita)} · ${esc(r.periodo)}</span>
      </figcaption>
    </figure>`).join("");
  }

  function rigaCompito(v, fatti, prossimo) {
    const fatta = Boolean(fatti[v.id]);
    const attuale = prossimo?.id === v.id;
    const apriAiuto = aiutiAperti.has(v.id);
    const titolo = v.id === "iscrizione" && !malaga ? "Suscríbete a la universidad anfitriona" : v.titolo;
    return `<li id="compito-${esc(v.id)}" class="percorso-compito${fatta ? " fatta" : ""}${attuale ? " prossimo" : ""}">
      ${Checklist.casella({ ...v, titolo }, fatta)}
      <div class="percorso-compito-testo">
        <b>${esc(titolo)}</b>
        <p>${esc(v.descrizione)}</p>
        ${scadenza(v)}
        ${pagina === "vivi" && attuale ? `<button class="percorso-link-arancio percorso-aiuto" type="button"
          data-aiuto="${esc(v.id)}" aria-expanded="${apriAiuto}" aria-controls="aiuto-${esc(v.id)}">Cómo se hace →</button>
          <p class="percorso-compito-aiuto" id="aiuto-${esc(v.id)}"${apriAiuto ? "" : " hidden"}>
            ${esc(v.approfondimento || "Pregúntale a la oficina de los estudiantes que vienen cómo completar este paso.")}</p>` : ""}
      </div>
    </li>`;
  }

  function casa() {
    const zone = [
      ["Teatinos", "350–450 €", "Cerca del campus, lleno de estudiantes."],
      ["Centro", "450–600 €", "A pie de todo, vivo por la noche, más caro."],
      ["El Palo", "400–500 €", "En el mar, barrio de pescadores, lejos del campus."],
    ];
    const passi = [
      ["Busca desde lejos, pero no pagues", "Mira los anuncios en los sitios de alquiler de estudiantes y grupos Erasmus."],
      ["Reserva 2 semanas en el albergue", "Muchas personas llegan, visitan 4?5 habitaciones en vivo y eligen en pocos días."],
      ["Firmar un contrato escrito", "Con la duración, el depósito (normalmente un mes) y qué se incluye: luz, agua, internet."],
    ];
    return `<div class="mondo-contenitore">
      <section class="percorso-casa-eroe" aria-labelledby="titolo-pagina">
        <div><a href="preparati.html?passo=casa" class="percorso-indietro">← Prepárate</a>
          <h1 class="mondo-grande" id="titolo-pagina">Buscar alojamiento</h1>
          <p class="mondo-intro">Según otros estudiantes, esta es la parte más difícil. Descubre en qué barrios buscar, cómo encontrar piso y qué conviene evitar.</p>
        </div>
        <div class="percorso-casa-tempo">
          <div class="mondo-vetro-leggero"><small>por lo general se busca · ejemplo</small><b>6 a 3 semanas antes</b></div>
          <button type="button" class="mondo-btn mondo-primario" id="segna-casa" data-fatto="casa">Marcar como hecho ✓</button>
        </div>
      </section>
      <section class="percorso-zone" aria-labelledby="titolo-zone">
        <div class="percorso-zone-testa"><p class="mondo-etichetta">Paso 1 <span></span> Seleccione la zona</p>
          <h2 id="titolo-zone" class="mondo-grande">Dónde vivir</h2>
          <p>Tres zonas, tres maneras de vivir Málaga. Precio mensual de una habitación.</p>${prova}</div>
        <img class="percorso-zone-mappa" src="img/mondo/zone-malaga.svg" alt="Mapa ilustrado con el campus en el oeste, el puerto en el centro y el mar en el sur">
        <ul>${zone.map(([zona, prezzo, testo], i) => `<li class="percorso-zona">
          <span class="percorso-zona-pin" aria-hidden="true"></span><div>
          <div class="mondo-riga"><h3 class="mondo-h2">${zona}</h3><b>${prezzo}</b></div><p>${testo}</p>
          ${i === 0 ? '<small>★ La más opción</small>' : ""}</div>
        </li>`).join("")}</ul>
        <p class="percorso-zone-nota">Mapa simplificado, no a escala</p>
      </section>
      <div class="percorso-griglia percorso-casa-sotto percorso-testo-scuro">
        <section aria-labelledby="titolo-come">
          ${t("titolo-come", "Cómo buscar", "los pasos después de la zona")}
          <ol class="percorso-carta-bianca percorso-come" start="2">${passi.map(([titolo, testo], i) =>
            `<li><span class="percorso-sigla" aria-hidden="true">${i + 2}</span><div><b>${titolo}</b><p>${testo}</p></div></li>`).join("")}</ol>
        </section>
        <section aria-labelledby="titolo-studenti">
          ${t("titolo-studenti", "Dicen los estudiantes", "sobre la casa en Málaga", prova)}
          <div class="percorso-citazioni-casa">${citazioni("casa")}</div>
          <aside class="percorso-avviso-casa"><h3><span aria-hidden="true">!</span> Cuidado con las estafas</h3>
          <p>No envíes dinero para una casa que nadie te haya mostrado. Si el precio es demasiado bajo o el propietario está en el extranjero .</p></aside>
        </section>
      </div></div>`;
  }

  async function vivi() {
    const esempi = await Contesto.esempiCitta();
    const uscite = dati.uscite.map(u => `<article class="percorso-uscita percorso-carta-bianca">
      <figure><img src="${immagini + esc(u.foto)}" alt="${esc(u.titolo)}" loading="lazy">
        <figcaption>Foto: ${esc(u.credito)}</figcaption><span>${esc(u.tipo)}</span></figure>
      <div><h3>${esc(u.titolo)}</h3><p>${esc(u.descrizione)}</p></div>
    </article>`).join("");
    const giorni = Contesto.giorniDaArrivo(contesto);
    const durata = `${giorni} ${giorni === 1 ? "día" : "días"}`;
    const riga = contesto.arrivo && !Contesto.tappaDemo()
      ? `Llevas ${durata} en ${nome}${contesto.fine ? " · hasta " + Contesto.dataLunga(contesto.fine, { month: "long", year: "numeric" }) +
        (contesto.dateEsempio ? " · fin de ejemplo" : "") : ""}`
      : `${nome} · ${date()} · Fechas de ejemplo`;
    return eroe("Vive", riga, "Las cosas de los primeros días, el grupo, los planes y los consejos de aquellos que vivieron en Málaga antes que tú.",
      `<div class="mondo-azioni"><a class="mondo-btn mondo-primario" href="#primi-giorni">Las cosas de los primeros días ↓</a>
        <a class="mondo-btn mondo-vetro-leggero" href="#gruppo">El grupo de WhatsApp</a></div>`,
      fotoEroe("pomeriggio.jpg", "La playa de Malagueta en Málaga", "Victor Rosario")) +
      `<div class="mondo-contenitore">
        <section id="primi-giorni" aria-labelledby="titolo-compiti">
          ${t("titolo-compiti", "Los primeros días", '<span id="conta-compiti"></span>',
            '<small class="percorso-nota-pratica">Verificar con tu universidad</small>')}
          <ul id="lista-compiti" class="percorso-primi-giorni" aria-label="Tareas de los primeros días"></ul>
        </section>
        <div class="percorso-griglia percorso-vivi-sotto percorso-testo-scuro">
          ${CittaComune.gruppo({ citta, prova: esempi?.[citta.id],
            periodo, inVivi: true }) || '<p id="gruppo" class="mondo-nota">El grupo de prueba no está disponible.</p>'}
          <section aria-labelledby="titolo-uscite">
            ${t("titolo-uscite", "Planes para no perderte", "recomendados por estudiantes")}
            <div class="percorso-uscite">${uscite}</div>
            <div class="percorso-emergenze percorso-carta-bianca">
              <b>112</b><div><strong>Si tienes un problema</strong>
              <p>112 para las emergencias en toda Europa · ESN y la oficina UMA para todo lo demás</p></div>
            </div>
          </section>
        </div>
        <section class="percorso-vivi-racconti percorso-testo-scuro" aria-labelledby="titolo-studenti">
          ${t("titolo-studenti", "Dicen los estudiantes", "de Málaga",
            '<a class="percorso-tutti-racconti" href="destinazione.html?id=es-malaga#racconti">Todas las experiencias →</a>')}
          <div class="percorso-citazioni-vivi">${citazioni("vivi")}</div>
          <p class="mondo-nota percorso-racconti-prova">Experiencias y eventos de prueba</p>
        </section>
      </div>`;
  }

  const temiRacconto = [
    ["Alojamiento", "El alojamiento", "¿Dónde buscaste y qué harías de nuevo?"],
    ["Primeros días", "Los primeros días", "¿Qué te sirvió la primera semana?"],
    ["Consejo", "Un consejo libre", "Lo que le dirías a un amigo que se va"],
  ];
  let pilota;

  function esami() {
    const totali = dati.esami.reduce((n, e) => n + e.crediti, 0);
    const riconosciuti = dati.esami.reduce((n, e) => n + (e.riconosciuto ? e.crediti : 0), 0);
    const facolta = contesto.bando?.facolta || contesto.bando?.corso || "facultad de ejemplo";
    const universita = pilota?.universita || `${citta.nome} · Universidades de ejemplo`;
    const lingua = pilota?.lingua || "español (ejemplo)";
    return `<p class="crediti"><b>${riconosciuti} de ${totali}</b><span>créditos ya reconocidos · de prueba</span></p>
      <ul class="righe">${dati.esami.map(e => `<li class="esame mondo-vetro">
        <span>${esc(e.aMalaga)} → ${esc(e.aMilano)}</span>
        <span class="voto"><b>${esc(e.voto)}</b>
          <span class="stato${e.riconosciuto ? "" : " attesa"}">${e.riconosciuto ? "Convalidada" : "Pendiente"}</span>
        </span></li>`).join("")}</ul>
      <div class="cv"><h3>En tu CV</h3>
        <p><b>Erasmus+ · ${esc(universita)}</b><br>
          ${esc(periodo)}${contesto.periodo ? "" : " (ejemplo)"} · ${totali} ECTS en ${esc(lingua)} · ${esc(facolta)} · de prueba</p>
        <a href="https://europa.eu/europass/it">Añadirlo a Europass ›</a></div>`;
  }

  async function torna() {
    pilota = await Contesto.pilota(citta.id).catch(() => null);
    const mese = Contesto.dataLunga(contesto.fine || Contesto.fineEsempio, { month: "long", year: "numeric" });
    const riga = contesto.fase === "torna" && !Contesto.tappaDemo()
      ? `${nome} · Erasmus concluido a ${esc(mese)}${contesto.dateEsempio ? " · fecha de ejemplo" : ""}`
      : esc(mese) + " · las últimas semanas · ejemplo";
    return `<div class="torna-foto">
        <figure><img src="${immagini}copertina.jpg" alt="Vista de Málaga al atardecer">
          <figcaption>Foto: Willian Justen de Vasconcellos · Unsplash</figcaption></figure>
        <header class="mondo-contenitore colonna-semplice semplice-testa">
          <h1>Vuelve</h1>
          <p>Tu Erasmus en ${nome} está a punto de terminar. Te quedan tres cosas.</p>
          <p class="torna-periodo">${riga}</p>
        </header>
      </div>
      <div class="mondo-contenitore colonna-semplice">
        <section class="blocco" aria-labelledby="titolo-compiti">
          <div class="blocco-titolo"><span class="numero ora" aria-hidden="true">1</span>
            <h2 id="titolo-compiti">Cierra los trámites</h2><p id="conta-compiti" aria-live="polite"></p></div>
          <ol class="tappe" id="tappe-rientro" aria-label="Pasos para la vuelta"></ol>
        </section>
        <section class="blocco" aria-labelledby="titolo-esami">
          <div class="blocco-titolo"><span class="numero" aria-hidden="true">2</span><h2 id="titolo-esami">Convalida tus asignaturas</h2></div>
          ${esami()}
        </section>
        <section class="blocco" aria-labelledby="titolo-scrittura">
          <div class="blocco-titolo"><span class="numero" aria-hidden="true">3</span><h2 id="titolo-scrittura">Cuenta tu experiencia</h2></div>
          <form id="pubblica-racconto" class="adesso">
            <p class="adesso-quando">Tres respuestas breves</p>
            <h3>Lo que querías saber</h3>
            ${temiRacconto.map(([, etichetta, suggerimento], indice) => {
              const id = indice ? `racconto-testo-${indice}` : "racconto-testo";
              return `<div class="domanda">
                <label for="${id}">${etichetta}<span id="racconto-conta-${indice}">0 / 200</span></label>
                <textarea id="${id}" maxlength="200" rows="2" placeholder="${suggerimento}"
                  aria-describedby="racconto-conta-${indice}"></textarea></div>`;
            }).join("")}
            <div class="vista">
              <span>Así lo verá quien sale, en la página de ${nome}</span>
              <blockquote hidden>
                <em id="anteprima-tema"></em><p id="anteprima-frase"></p><footer id="anteprima-firma"></footer>
              </blockquote>
            </div>
            <div class="firma">
              <input type="text" name="nome" aria-label="Tu nombre" autocomplete="given-name" maxlength="50" placeholder="Tu nombre">
              <label><input type="checkbox" role="switch" name="anonimo"> Publicar de forma anónima</label>
              <button class="fatto" type="submit">Publicar</button>
            </div>
            <p id="racconto-esito" role="status"></p>
          </form>
        </section>
        <section class="fondo-semplice">
          <div><h2>El círculo se cierra</h2><p>Tu experiencia aparecerá en la página de ${nome}. La verán primero quienes salgan de tu universidad.</p></div>
          <a class="mondo-vetro" href="${paginaCitta}">Vuelve a ver la página de ${nome}</a>
        </section>
      </div>`;
  }

  const viste = { casa, vivi, torna };
  main.innerHTML = await viste[pagina]();
  const fondo = {
    vivi: () => Testata.fondo("Al final del semestre", "Te ayudamos a cerrar los papeles y a que reconozcas las asignaturas.",
      { etichetta: "Siguiente: Vuelve →", href: "torna.html", tappa: "torna" }),
  };
  if (fondo[pagina]) main.insertAdjacentHTML("beforeend", `<section class="percorso-fondo">${fondo[pagina]()}</section>`);
  main.append(annuncio);

  function aggiorna() {
    const stato = Contesto.leggi();
    if (pagina === "casa") {
      const casa = Boolean(stato.fatti.casa);
      const bottone = $("segna-casa");
      bottone.textContent = casa ? "Hecho ✓" : "Marcar como hecho ✓";
      bottone.setAttribute("aria-pressed", String(casa));
      return;
    }
    const elenco = $("lista-compiti");
    const fuoco = elenco.contains(document.activeElement) && document.activeElement.dataset;
    const aggiunti = Contesto.compitiErasmo(pagina, citta.id);
    const compiti = [...(dati[pagina] ?? []), ...aggiunti];
    const { fatte, totale, prossimo } = Checklist.stato(compiti, stato.fatti);
    $("conta-compiti").textContent = fatte + (fatte === 1 ? " hecho sobre " : " Hechos en ") + totale;
    elenco.innerHTML = compiti.map(v => rigaCompito(v, stato.fatti, prossimo)).join("");
    const id = fuoco?.spunta || fuoco?.aiuto;
    if (id) {
      const attributo = fuoco.spunta ? "spunta" : "aiuto";
      (elenco.querySelector(`[data-${attributo}="${CSS.escape(id)}"]`) ??
        elenco.querySelector(".prossimo [data-spunta]"))?.focus({ preventScroll: true });
    }
  }

  main.addEventListener("click", e => {
    const bottone = e.target.closest("[data-spunta], [data-fatto]");
    if (bottone) {
      const id = bottone.dataset.spunta || bottone.dataset.fatto;
      const fatto = Contesto.spunta(id);
      annuncio.textContent = fatto ? "La tarea está marcada como hecho." : "Estoy ocupado.";
    }
    const aiuto = e.target.closest("[data-aiuto]");
    if (aiuto) {
      const id = aiuto.dataset.aiuto;
      if (aiutiAperti.has(id)) aiutiAperti.delete(id);
      else aiutiAperti.add(id);
      aiuto.setAttribute("aria-expanded", String(aiutiAperti.has(id)));
      $("aiuto-" + id).hidden = !aiutiAperti.has(id);
    }
  });
  if (pagina === "torna") {
    const contatore = $("conta-compiti");
    Checklist.fisarmonica($("tappe-rientro"), dati.torna, {
      aggiunti: () => Contesto.compitiErasmo("torna", citta.id),
      annuncio,
      aggiornaAvanzamento({ fatte, totale }) {
        const testo = fatte + " de " + totale;
        if (contatore.textContent !== testo) contatore.textContent = testo;
      },
    });
  } else {
    window.addEventListener("handover:contesto", aggiorna);
    window.addEventListener("pageshow", e => { if (e.persisted) aggiorna(); });
    aggiorna();
  }
  const ancora = location.hash.slice(1);
  if (ancora && ancora !== "racconto-testo") requestAnimationFrame(() => $(ancora)?.scrollIntoView());

  if (pagina === "torna") {
    const form = $("pubblica-racconto");
    const { nome: firma, anonimo } = form.elements;
    const testi = Array.from(form.querySelectorAll("textarea"));
    const [prima] = testi;
    const esito = $("racconto-esito");
    const universita = contesto.bando?.nomeBreve || contesto.bando?.universita || "";
    const nomeFirma = () => anonimo.checked ? "Anónimo" : firma.value.trim() || "Anónimo";
    function aggiornaAnteprima() {
      testi.forEach((testo, indice) => {
        $("racconto-conta-" + indice).textContent = testo.value.length + " / 200";
        testo.closest(".domanda").classList.toggle("piena", Boolean(testo.value.trim()));
      });
      const indice = testi.findIndex(testo => testo.value.trim());
      const visibile = indice >= 0;
      form.querySelector("blockquote").hidden = !visibile;
      firma.disabled = anonimo.checked;
      if (!visibile) return;
      $("anteprima-tema").textContent = temiRacconto[indice][0];
      $("anteprima-frase").textContent = "«" + testi[indice].value.trim() + "»";
      $("anteprima-firma").textContent = [nomeFirma(), universita || "Universidades de ejemplo",
        periodo + (contesto.periodo ? "" : " (ejemplo)")].join(" · ");
    }
    form.addEventListener("input", () => {
      prima.setCustomValidity("");
      esito.textContent = "";
      aggiornaAnteprima();
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const risposte = testi.map((testo, indice) => ({
        tema: temiRacconto[indice][0], frase: testo.value.trim(),
      })).filter(risposta => risposta.frase);
      if (!risposte.length) {
        prima.setCustomValidity("Escribe al menos una respuesta.");
        prima.reportValidity();
        return;
      }
      for (const risposta of risposte) {
        Contesto.pubblicaRacconto({ ...risposta, citta: citta.id, nome: nomeFirma(),
          periodo, uniPartenza: universita, uniArrivo: pilota?.universita || citta.nome });
      }
      testi.forEach(testo => { testo.value = ""; });
      aggiornaAnteprima();
      const messaggio = risposte.length === 1 ? "Experiencia guardada" : `${risposte.length} experiencias guardadas`;
      esito.innerHTML = `${messaggio} en este navegador. <a href="${paginaCitta}#racconti">Leer en la página de ${nome} →</a>`;
    });
    window.dispatchEvent(new Event("handover:percorso-pronto"));
    if (location.hash === "#racconto-testo") requestAnimationFrame(() => {
      prima.scrollIntoView({ block: "center" });
      prima.focus({ preventScroll: true });
    });
  }
})();
