/* Calendario, abitudini e gite nella pagina città. */
const VivereCitta = (() => {
  const { esc, mesi, nomeMese } = Dati;
  const giorni = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];
  const dataUtc = (anno, mese, giorno = 1) => new Date(Date.UTC(anno, mese, giorno));
  const iso = data => data.toISOString().slice(0, 10);
  const daIso = data => new Date(data + "T00:00:00Z");
  const annoDi = testo => Number(String(testo ?? "").match(/\b\d{4}\b/)?.[0]);
  const colore = valore => /^#[\da-f]{6}$/i.test(valore) ? valore : "#0F1E3A";
  const meseBreve = data => mesi[data.getUTCMonth()];
  const fonte = testo => `<p class="vivere-fonte">Fonte: ${esc(testo)}</p>`;
  const bollino = testo => `<span class="vivere-bollino">${esc(testo)}</span>`;
  const lista = dati => Array.isArray(dati) ? dati : [];
  const pallino = valore => `<i class="vivere-pallino" aria-hidden="true" style="--vivere-colore:${colore(valore)}"></i>`;

  function aggiornaGruppo(prova, agenda) {
    if (!prova?.uscite || !lista(agenda).length) return prova;
    const gite = new Map(agenda.filter(gita => gita?.tipo === "gruppo").map(gita => [gita.titolo, gita]));
    // La chat conserva le uscite mostrate nella sua anteprima e usa le date dell'agenda.
    return { ...prova, uscite: prova.uscite.map(uscita => {
      const gita = gite.get(uscita.titolo);
      const dal = typeof gita?.data === "string" ? gita.data.split("/")[0] : null;
      if (!Contesto.dataValida(dal)) return uscita;
      const data = daIso(dal);
      const giorno = giorni[(data.getUTCDay() + 6) % 7].slice(0, 3);
      return { titolo: gita.titolo, data: `${giorno} ${data.getUTCDate()} ${meseBreve(data)}`,
        luogo: gita.come, sottotitolo: gita.extra };
    }) };
  }

  function semestre(stato, riferimento) {
    const annoDati = riferimento.getUTCFullYear();
    const scelta = String(stato.semestre ?? "");
    const annoAccademico = annoDi(stato.annoAccademico);
    const periodo = stato.periodo || "";
    const annoPeriodo = annoDi(periodo);
    if (scelta === "1" || scelta === "anno") {
      const anno = annoAccademico || annoPeriodo || annoDati;
      return { anno, mese: 8, durata: scelta === "1" ? 5 : 10,
        titolo: scelta === "1" ? `1.er semestre ${anno}/${String(anno + 1).slice(-2)}` : `Curso completo ${anno}/${String(anno + 1).slice(-2)}` };
    }
    if (scelta === "2") {
      const anno = annoAccademico ? annoAccademico + 1 : annoPeriodo || annoDati;
      return { anno, mese: 1, durata: 5, titolo: `2.º semestre ${anno}` };
    }
    if (/^Otoño\b/i.test(periodo) || /^Curso completo\b/i.test(periodo)) {
      return { anno: annoPeriodo || annoDati, mese: 8, durata: /^Otoño\b/i.test(periodo) ? 5 : 10, titolo: periodo };
    }
    if (/^Primavera\b/i.test(periodo)) {
      return { anno: annoPeriodo || annoDati, mese: 1, durata: 5, titolo: periodo };
    }
    const meseDati = riferimento.getUTCMonth();
    const autunno = meseDati === 0 || meseDati >= 8;
    const anno = annoDati - Number(meseDati === 0), mese = autunno ? 8 : 1;
    return { anno, mese, durata: Math.max(5, meseDati - mese + 1), predefinito: true,
      titolo: autunno ? `1.er semestre ${anno}/${String(anno + 1).slice(-2)}` : `2.º semestre ${anno}` };
  }

  function riquadroData(evento) {
    const inizio = daIso(evento.dal), fine = daIso(evento.al);
    const intervallo = evento.dal !== evento.al;
    const stessoMese = inizio.getUTCMonth() === fine.getUTCMonth() && inizio.getUTCFullYear() === fine.getUTCFullYear();
    const numero = intervallo && stessoMese ? `${inizio.getUTCDate()}–${fine.getUTCDate()}` : inizio.getUTCDate();
    return `<time class="vivere-foglietto" datetime="${evento.dal}" aria-label="${esc(evento.quando || dateFesta(evento))}">
      <span aria-hidden="true">${meseBreve(inizio)}</span>
      <b aria-hidden="true" class="mondo-cifra${intervallo && stessoMese ? " vivere-foglietto-intervallo" : ""}">${numero}</b>
    </time>`;
  }

  function dateFesta(evento) {
    const inizio = daIso(evento.dal), fine = daIso(evento.al);
    if (evento.dal === evento.al) return `${inizio.getUTCDate()} ${meseBreve(inizio)}`;
    if (evento.dal.slice(0, 7) === evento.al.slice(0, 7)) return `${inizio.getUTCDate()}–${fine.getUTCDate()} ${meseBreve(fine)}`;
    return `${inizio.getUTCDate()} ${meseBreve(inizio)} – ${fine.getUTCDate()} ${meseBreve(fine)}`;
  }

  function calendario(dati, periodo, eventi) {
    return `<div class="vivere-card-testa vivere-testa-semestre">
      <h3 class="mondo-etichetta">1 · Tu semestre</h3>
      <p>${esc(periodo.predefinito && dati.titolo_destra ? dati.titolo_destra : periodo.titolo)}</p>
      ${eventi.length ? '<button class="vivere-azione" type="button" data-scarica-calendario>+ añadir a mi calendario</button>' : ""}
    </div>
    ${eventi.length ? `<ul class="vivere-feste">${eventi.map(evento => `
      <li style="--vivere-colore:${colore(evento.colore)}">
        ${riquadroData(evento)}
        <div class="vivere-festa-testo">
          <b>${esc(evento.nome)}</b>
          <p class="vivere-festa-quando">${esc(evento.quando || dateFesta(evento))}</p>
          <p class="vivere-nota">${esc(evento.testo)}</p>
          ${evento.etichetta ? `<span class="vivere-festa-tipo">${esc(evento.etichetta)}</span>` : ""}
        </div>
      </li>`).join("")}</ul>` : '<p class="mondo-nota">No hay eventos en el calendario para este período.</p>'}
    ${dati.fonte ? fonte(dati.fonte) : ""}`;
  }

  function calendarioIcs(citta, eventi) {
    const testoIcs = testo => String(testo).replace(/[\\,;]/g, "\\$&").replace(/\r\n|\n|\r/g, "\\n");
    const dataIcs = data => data.replaceAll("-", "");
    const slug = testo => testo.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const registrato = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
    const codifica = new TextEncoder();
    function piega(riga) {
      let risultato = "", byte = 0;
      for (const carattere of riga) {
        const quanti = codifica.encode(carattere).length;
        if (byte + quanti > 75) { risultato += "\r\n "; byte = 1; }
        risultato += carattere;
        byte += quanti;
      }
      return risultato;
    }
    const righe = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HANDOVER//Calendario Erasmus//ES", "CALSCALE:GREGORIAN"];
    eventi.forEach(evento => {
      const fine = daIso(evento.al);
      fine.setUTCDate(fine.getUTCDate() + 1);
      righe.push("BEGIN:VEVENT", `UID:${citta.id}-${evento.dal}-${slug(evento.nome)}@handover`, `DTSTAMP:${registrato}`,
        `DTSTART;VALUE=DATE:${dataIcs(evento.dal)}`, `DTEND;VALUE=DATE:${dataIcs(iso(fine))}`,
        `SUMMARY:${testoIcs(evento.nome)}`, `DESCRIPTION:${testoIcs(evento.testo)}`, "END:VEVENT");
    });
    righe.push("END:VCALENDAR");
    const collegamento = document.createElement("a");
    collegamento.download = `${slug(citta.nome)}-semestre.ics`;
    collegamento.href = URL.createObjectURL(new Blob([righe.map(piega).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }));
    document.body.append(collegamento);
    collegamento.click();
    collegamento.remove();
    setTimeout(() => URL.revokeObjectURL(collegamento.href), 10000);
  }

  function orologio(fasce) {
    const raggio = 84, spessore = 18;
    const TAPPO = (spessore / 2) / raggio * 24 / (2 * Math.PI);
    function punto(ora, r) {
      const angolo = ora * Math.PI / 12;
      return [120 + r * Math.sin(angolo), 120 - r * Math.cos(angolo)].map(n => n.toFixed(2));
    }
    const tacche = Array.from({ length: 24 }, (_, ora) => {
      const principale = ora % 6 === 0;
      const [x1, y1] = punto(ora, 69), [x2, y2] = punto(ora, principale ? 61 : 65);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${principale ? ' class="vivere-ora-principale"' : ""}/>`;
    }).join("");
    const ore = Array.from({ length: 8 }, (_, i) => {
      const ora = i * 3, [x, y] = punto(ora, 44);
      return `<text x="${x}" y="${y}"${ora % 6 === 0 ? ' class="vivere-ora-principale"' : ""}>${ora}</text>`;
    }).join("");
    const archi = fasce.map(fascia => {
      const da = fascia.da + TAPPO, a = fascia.a - TAPPO;
      if (a <= da) return "";
      return `<path d="M${punto(da, raggio).join(" ")} A${raggio} ${raggio} 0 ${a - da > 12 ? 1 : 0} 1 ${punto(a, raggio).join(" ")}"
        stroke="${colore(fascia.colore)}"/>`;
    }).join("");
    return `<svg class="vivere-orologio" viewBox="0 0 240 240" width="240" height="240" aria-hidden="true">
      <circle cx="120" cy="120" r="101" fill="#fff"/>
      <circle cx="120" cy="120" r="${raggio}" fill="none" stroke="#EEF2F8" stroke-width="${spessore}"/>
      <g fill="none" stroke-width="${spessore}" stroke-linecap="round">${archi}</g>
      <g stroke-linecap="round">${tacche}</g><g>${ore}</g>
      <circle cx="120" cy="120" r="3" fill="#0F1E3A" fill-opacity=".6"/>
    </svg>`;
  }

  function giornata(dati) {
    const fasce = lista(dati.fasce).filter(fascia =>
      fascia?.nome && fascia.orario && Number.isFinite(fascia.da) && Number.isFinite(fascia.a) && fascia.a > fascia.da);
    if (!dati.titolo || !fasce.length) return "";
    return `<article class="mondo-vetro vivere-card vivere-card-giornata">
      <h3 class="mondo-etichetta">2 · El día</h3>
      <p class="vivere-strumento-titolo">${esc(dati.titolo)}</p>
      <div class="vivere-giornata">${orologio(fasce)}
        <ul>${fasce.map(fascia => `<li style="--vivere-colore:${colore(fascia.colore)}">
          <div><b>${esc(fascia.nome)}</b><p>${esc(fascia.orario)}</p></div>
        </li>`).join("")}</ul>
      </div>
      <p class="vivere-fonte">${esc(dati.nota || "Horarios típicos, no reglas")}${dati.prova ? " · " + bollino("de prueba") : ""}</p>
    </article>`;
  }

  function biglietto(dati) {
    return `<article class="mondo-vetro vivere-card">
      <h3 class="mondo-etichetta">3 · Gratis</h3>
      <p class="vivere-strumento-titolo">El Museo Picasso no le paga</p>
      <div class="vivere-biglietto">
        <span class="vivere-biglietto-lato" aria-hidden="true"><span>ENTRADA</span></span>
        <div class="vivere-biglietto-corpo">
          <p class="mondo-etichetta">${esc(dati.luogo)}</p><p class="vivere-biglietto-titolo">Boleto de entrada</p>
          <dl>${dati.righe.map(([perChi, quando]) => `<div><dt>${esc(perChi)}</dt><dd>${esc(quando)}</dd></div>`).join("")}</dl>
          <p class="vivere-biglietto-timbro"><span>GRATIS</span></p>
        </div>
      </div>
      <p class="vivere-nota">${esc(dati.nota)}</p>
      ${fonte(dati.fonte)}
    </article>`;
  }

  function terral(citta, dati) {
    const ore = lista(dati.ore).filter(voce => voce?.ora != null && Number.isFinite(voce.gradi));
    if (!dati.titolo || !dati.salita || !ore.length || !Number.isFinite(dati.massima)) return "";
    const minima = Math.min(...ore.map(voce => voce.gradi));
    const ampiezza = Math.max(...ore.map(voce => voce.gradi)) - minima;
    return `<article class="mondo-vetro vivere-card">
      <h3 class="mondo-etichetta">4 · El terral</h3>
      <p class="vivere-strumento-titolo">${esc(dati.titolo)}</p>
      <div class="vivere-terral">
        <div class="vivere-terral-testa"><b>${esc(dati.citta || citta.nome)}</b><span>□ Terral</span></div>
        <div class="vivere-temperatura"><b>${dati.massima}°</b><span>${esc(dati.salita)}</span></div>
        <ul class="vivere-terral-ore">${ore.map(({ ora, gradi }) => {
          const altezza = ampiezza ? Math.round(15 + 55 * (gradi - minima) / ampiezza) : 70;
          return `<li aria-label="${esc(ora)}:00, ${gradi} gradi"${gradi >= 36 ? ' class="vivere-terral-caldo"' : ""}>
            <b aria-hidden="true">${gradi}°</b><span class="vivere-terral-barra" aria-hidden="true" style="--vivere-altezza:${altezza}px"></span>
            <small aria-hidden="true">${esc(ora)}</small>
          </li>`;
        }).join("")}</ul>
      </div>
      <p class="vivere-nota">${esc(dati.testo)}${dati.esempio ? ' <span class="vivere-esempio-terral">Horas y grados de ejemplo.</span>' : ""}</p>
      ${dati.fonte ? fonte(dati.fonte) : ""}
    </article>`;
  }

  function dizionario(parole, sottotitolo, attribuzione) {
    const frasi = parole.filter(voce => voce?.dove && voce.parola && voce.significato);
    if (!frasi.length) return "";
    return `<article class="mondo-vetro vivere-card vivere-dizionario">
      <div class="vivere-card-testa">
        <h3 class="mondo-etichetta">5 · Habla como ellos</h3>
        ${sottotitolo ? `<p>${esc(sottotitolo)}</p>` : ""}
      </div>
      <ul class="vivere-parole">${frasi.map(({ dove, prima, parola, dopo, significato, nota, colore: accento }) => `
        <li style="--vivere-colore:${colore(accento)}">
          <div class="vivere-fumetto">
            <p class="vivere-fumetto-luogo">${esc(dove)}</p>
            <p class="vivere-fumetto-frase" lang="es">${esc(prima)}<strong>${esc(parola)}</strong>${esc(dopo)}</p>
          </div>
          <p class="vivere-significato"><b lang="es">${esc(parola)}</b> <span>= ${esc(significato)}</span></p>
          ${nota ? `<p class="vivere-parola-nota">${esc(nota)}</p>` : ""}
        </li>`).join("")}</ul>
      ${attribuzione ? fonte(attribuzione) : ""}
    </article>`;
  }

  function testata(id, titolo, sottotitolo, destra = "") {
    return `<div class="mondo-sezione-testa"><h2 id="${id}-titolo" class="mondo-h2">${titolo}</h2>
      <p class="mondo-nota">${sottotitolo}</p>${destra}</div>`;
  }

  function menu(citta, sezioni) {
    function gruppo({ sezione, piatti }) {
      return `<section class="vivere-menu-gruppo"><h3>— ${esc(sezione)} —</h3><ul>${piatti.map(piatto => `<li>
        <div class="vivere-piatto-testa"><b lang="es">${esc(piatto.nome)}</b>
          ${piatto.consigliato ? '<span class="vivere-consigliato">El más recomendado</span>' : ""}
          <i aria-hidden="true"></i><em>${esc(piatto.quando)}</em></div>
        <p>${esc(piatto.descrizione)} <span>· ${esc(piatto.dove)}</span></p>
      </li>`).join("")}</ul></section>`;
    }
    const numero = sezioni.reduce((n, sezione) => n + sezione.piatti.length, 0);
    const sinistra = Math.floor(sezioni.length / 2);
    return `<section class="vivere-sezione" id="da-assaggiare" aria-labelledby="da-assaggiare-titolo">
      ${testata("da-assaggiare", "Para probar", `el menú de ${esc(citta.nome)}`, `<p class="vivere-destra">${numero} Cosas que ordenar</p>`)}
      <div class="vivere-menu">
        <header><p lang="es">${esc(citta.nome)}</p><b>La carta</b><p>qué pedir, cuándo y dónde</p></header>
        <div class="vivere-menu-colonne">
          <div>${sezioni.slice(0, sinistra).map(gruppo).join("")}</div>
          <div>${sezioni.slice(sinistra).map(gruppo).join("")}</div>
        </div>
        <p class="vivere-menu-piede">A la derecha la temporada correcta · abajo, donde los estudiantes se lo comen</p>
      </div>
    </section>`;
  }

  function dataAgenda(dal, al) {
    const inizio = daIso(dal);
    const plurale = dal !== al;
    const giorno = giorni[(inizio.getUTCDay() + 6) % 7].slice(0, 3);
    const opzioni = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
    const descrizione = Contesto.dataLunga(dal, opzioni) + (plurale ? " – " + Contesto.dataLunga(al, opzioni) : "");
    const fine = daIso(al);
    const stessoMese = dal.slice(0, 7) === al.slice(0, 7);
    const breve = stessoMese ? `${inizio.getUTCDate()}–${fine.getUTCDate()}` : dateFesta({ dal, al });
    return `<time class="vivere-data-agenda" datetime="${dal}"><span class="nascosto">${esc(descrizione)}</span>
      <span aria-hidden="true">${plurale ? breve : giorno}</span>
      <b aria-hidden="true" class="${plurale ? "vivere-intervallo" : ""}">${plurale ? meseBreve(inizio) : inizio.getUTCDate()}</b></time>`;
  }

  function rigaAgenda({ gita, indice, dal, al }, feste, gruppo) {
    const evento = gita?.festa && feste.get(gita.festa);
    const come = gita?.come ?? "";
    const dettagli = gita?.testo ? ` title="${esc(gita.testo)}"` : "";
    return `<li class="vivere-gita">
      ${dataAgenda(dal, al)}
      <div class="vivere-gita-testo">
        ${gita?.festa ? `<p class="vivere-gita-festa" style="--vivere-colore:${colore(evento?.colore)}">${esc(gita.festa)}</p>` : ""}
        ${!gita ? '<p class="vivere-gita-libera">libre</p>' : gita.tipo === "gruppo" ? `
          <div class="vivere-gita-gruppo">
            <span class="vivere-gita-w" aria-hidden="true">W</span>
            <div${dettagli}><b>${esc(gita.titolo)}</b><p>${[come, gita.extra].filter(Boolean).map(esc).join(" · ")}</p></div>
            ${gruppo ? `<a class="vivere-gita-partecipa" href="${esc(gruppo.href)}">${gruppo.testo}</a>` : ""}
          </div>` : `
          <div class="vivere-gita-idea">
            <span${dettagli}><i>idea:</i> <b>${esc(gita.titolo)}</b></span>
            <p>${esc(come)}</p>
            <button class="vivere-azione" type="button" data-gita="${indice}" aria-pressed="false">+ guardar</button>
          </div>`}
      </div>
    </li>`;
  }

  const daMese = indice => dataUtc(Math.floor(indice / 12), indice % 12);
  const indiceMese = data => data.getUTCFullYear() * 12 + data.getUTCMonth();

  function paginaAgenda(mese, uscite, feste, gruppo, nav) {
    const data = daMese(mese);
    const anno = data.getUTCFullYear(), numero = data.getUTCMonth();
    const fine = dataUtc(anno, numero + 1, 0);
    const dal = iso(data), al = iso(fine);
    const righe = uscite.filter(uscita => uscita.dal <= al && uscita.al >= dal);
    const primoSabato = 1 + (6 - data.getUTCDay() + 7) % 7;
    for (let giorno = primoSabato; giorno <= fine.getUTCDate(); giorno += 7) {
      const sabato = iso(dataUtc(anno, numero, giorno));
      if (!righe.some(uscita => uscita.dal <= sabato && sabato <= uscita.al)) righe.push({ dal: sabato, al: sabato });
    }
    righe.sort((a, b) => a.dal.localeCompare(b.dal));
    return `<article class="vivere-pagina-agenda">
      <header class="vivere-mese-testa">
        <h3>${nomeMese(mesi[numero])} <span>${anno}</span></h3>
        <div>${nav}</div>
      </header>
      <ul class="vivere-elenco-gite">${righe.map(riga => rigaAgenda(riga, feste, gruppo)).join("")}</ul>
    </article>`;
  }

  function agenda(citta, dati, gruppo, uscite) {
    return `<section class="vivere-sezione" id="nel-weekend" aria-labelledby="nel-weekend-titolo">
      ${testata("nel-weekend", "El fin de semana", esc(dati.agenda_sottotitolo || `la agenda de excursiones de ${citta.nome}`),
        gruppo ? '<a class="vivere-destra" href="#gruppo">Abrir grupo →</a>' : "")}
      <div class="vivere-agenda" id="vivere-pagine"></div>
      <p class="nascosto" aria-live="polite" id="vivere-agenda-periodo"></p>
      <div class="vivere-agenda-piede">
        ${uscite.some(({ gita }) => gita.tipo === "gruppo") ? `<p>${pallino("#25D366")} excursiones del grupo de WhatsApp · ${bollino("de prueba")}</p>` : ""}
        <p><i>idea:</i> Fin de semana libres, para salvar</p>
        ${dati.agenda_nota ? `<p class="vivere-agenda-nota">${esc(dati.agenda_nota)}</p>` : ""}
      </div>
    </section>`;
  }

  function monta(contenitore, citta, dati) {
    const sezioni = document.createElement("div");
    sezioni.className = "vivere-citta";
    const ricorrenze = lista(dati.semestre?.eventi).filter(evento =>
      evento?.nome && Contesto.dataValida(evento.dal) && Contesto.dataValida(evento.al) && evento.al >= evento.dal);
    const uscite = lista(dati.agenda).flatMap((gita, indice) => {
      if (!gita?.titolo || typeof gita.data !== "string") return [];
      const [dal, al = dal] = gita.data.split("/");
      return Contesto.dataValida(dal) && Contesto.dataValida(al) && al >= dal ? [{ gita, indice, dal, al }] : [];
    });
    const strumenti = [
      dati.giornata && giornata(dati.giornata),
      lista(dati.gratis?.righe).length && biglietto(dati.gratis),
      dati.terral && terral(citta, dati.terral)
    ].filter(Boolean);
    const parole = dizionario(lista(dati.parole), dati.parole_sottotitolo, dati.parole_fonte);
    const carta = lista(dati.menu).filter(sezione => sezione?.sezione && lista(sezione.piatti).length);
    const invito = document.querySelector("#gruppo a.mondo-whatsapp")?.getAttribute("href");
    const gruppo = document.getElementById("gruppo")
      ? { href: invito || "#gruppo", testo: invito ? "Partecipa" : "Entra en el grupo" } : null;
    const meseDati = `${dati.agenda_mese_iniziale ?? ""}-01`;
    const riferimento = daIso(Contesto.dataValida(meseDati) ? meseDati
      : ricorrenze[0]?.dal ?? uscite[0]?.dal ?? `${new Date().getFullYear()}-02-01`);

    sezioni.innerHTML = `${ricorrenze.length || strumenti.length || parole ? `
      <section class="vivere-sezione" id="come-un-local" aria-labelledby="come-un-local-titolo">
        ${testata("come-un-local", "Como la gente de aquí", "lo que los que viven aquí saben, y nadie te lo explica")}
        <div class="vivere-local">
          ${ricorrenze.length ? '<article class="mondo-vetro vivere-card vivere-semestre"></article>' : ""}
          ${strumenti.length ? `<div class="vivere-strumenti"${strumenti.length < 3 ? ' data-parziale' : ""}>${strumenti.join("")}</div>` : ""}
          ${parole}
        </div>
      </section>` : ""}${carta.length ? menu(citta, carta) : ""}${uscite.length ? agenda(citta, dati, gruppo, uscite) : ""}`;
    if (!sezioni.firstElementChild) return;
    contenitore.append(sezioni);

    const pannelloCalendario = sezioni.querySelector(".vivere-semestre");
    const pagine = sezioni.querySelector("#vivere-pagine");
    const schermoPiccolo = matchMedia("(max-width: 760px)");
    const feste = new Map(ricorrenze.map(evento => [evento.nome, evento]));
    let ultimoPeriodo, meseCorrente, primoMese, ultimoMese, eventi = [];

    function ultimoVisibile() {
      return schermoPiccolo.matches ? ultimoMese : Math.max(primoMese, ultimoMese - 1);
    }

    function aggiornaSalvataggi(stato) {
      pagine?.querySelectorAll("[data-gita]").forEach(bottone => {
        const salvata = Contesto.gitaSalvata(citta.id, dati.agenda[bottone.dataset.gita], stato);
        bottone.textContent = salvata ? "Se ha salvado" : "+ guardar";
        bottone.setAttribute("aria-pressed", String(salvata));
      });
    }

    function mostraAgenda() {
      if (!pagine) return;
      meseCorrente = Math.max(primoMese, Math.min(ultimoVisibile(), meseCorrente));
      const unaPagina = schermoPiccolo.matches || primoMese === ultimoMese;
      const successivo = meseCorrente + (unaPagina ? 1 : 2);
      const nomeAdiacente = indice => nomeMese(meseBreve(daMese(indice))).toLocaleLowerCase("es-ES");
      const prima = `<button type="button" data-mese-agenda="-1"${meseCorrente === primoMese ? " disabled" : ""}>‹ ${nomeAdiacente(meseCorrente - 1)}</button>`;
      const dopo = `<button type="button" data-mese-agenda="1"${meseCorrente >= ultimoVisibile() ? " disabled" : ""}>${nomeAdiacente(successivo)} ›</button>`;
      const anelli = '<div class="vivere-anelli" aria-hidden="true">' + "<span></span>".repeat(9) + "</div>";
      const sinistra = paginaAgenda(meseCorrente, uscite, feste, gruppo, prima + (unaPagina ? dopo : ""));
      const destra = unaPagina ? "" : paginaAgenda(meseCorrente + 1, uscite, feste, gruppo, dopo);
      pagine.innerHTML = sinistra + anelli + destra;
      sezioni.querySelector("#vivere-agenda-periodo").textContent = [...pagine.querySelectorAll("h3")]
        .map(titolo => titolo.textContent).join(" – ");
      aggiornaSalvataggi(Contesto.leggi());
    }

    function aggiorna() {
      const stato = Contesto.leggi();
      const periodo = semestre(stato, riferimento);
      const inizio = dataUtc(periodo.anno, periodo.mese);
      const chiave = `${iso(inizio)}/${periodo.durata}/${periodo.titolo}/${Boolean(periodo.predefinito)}`;
      if (chiave !== ultimoPeriodo) {
        ultimoPeriodo = chiave;
        const dal = iso(inizio), al = iso(dataUtc(periodo.anno, periodo.mese + periodo.durata, 0));
        eventi = ricorrenze.filter(evento => evento.dal <= al && evento.al >= dal);
        if (pannelloCalendario) pannelloCalendario.innerHTML = calendario(dati.semestre, periodo, eventi);
        primoMese = indiceMese(inizio);
        ultimoMese = primoMese + periodo.durata - 1;
        meseCorrente = periodo.predefinito ? indiceMese(riferimento) : primoMese;
        mostraAgenda();
      } else aggiornaSalvataggi(stato);
    }

    sezioni.addEventListener("click", e => {
      const bottone = e.target.closest("button");
      if (!bottone) return;
      const { scaricaCalendario, meseAgenda, gita } = bottone.dataset;
      if (scaricaCalendario !== undefined) calendarioIcs(citta, eventi);
      if (meseAgenda !== undefined) {
        meseCorrente += Number(meseAgenda);
        mostraAgenda();
        const prossimo = pagine.querySelector(`[data-mese-agenda="${meseAgenda}"]:enabled`) ??
          pagine.querySelector("[data-mese-agenda]:enabled");
        prossimo?.focus({ preventScroll: true });
      }
      if (gita !== undefined) {
        const voce = dati.agenda[gita];
        if (Contesto.gitaSalvata(citta.id, voce)) Contesto.rimuoviGita(citta.id, voce);
        else Contesto.salvaGita(citta.id, voce);
      }
    });
    if (pagine) schermoPiccolo.addEventListener("change", mostraAgenda);
    window.addEventListener("handover:contesto", aggiorna);
    window.addEventListener("pageshow", aggiorna);
    aggiorna();
  }

  return { aggiornaGruppo, monta };
})();
