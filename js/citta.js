/* HANDOVER — pagina della città

   Due tipi di indirizzo:
   - citta.html?id=lisbona                 → meta del quiz (mete.json): per ora solo la testata;
   - citta.html?id=12&da=0&corso=Economia  → meta del momento 01 (università 12 di universita.json, partenza 0,
     area di studio): testata, gli stessi numeri della scheda della mappa, vita in città, racconti.
     Partenza e corso servono perché i numeri "raccontati" e la distanza dipendono da loro (js/mete-fittizie.js).
   Dove manca qualcosa la pagina scrive "Racconti in arrivo": mai sezioni vuote, mai dati inventati qui. */

const parametri = new URLSearchParams(location.search);
const id = parametri.get("id");
const daMomento01 = /^\d+$/.test(id || "");
const box = document.getElementById("citta");
const IN_ARRIVO = '<p class="in-arrivo">Racconti in arrivo</p>';
const carica = file => fetch(file).then(r => { if (!r.ok) throw new Error(file); return r.json(); });
const tinta = c => "color-mix(in srgb, " + c + " 38%, white)";   // come la testata della scheda nel momento 01

// "Torna": se arrivo proprio da quella pagina torno indietro nella cronologia (così la mappa resta com'era),
// altrimenti il link apre la pagina normalmente
function ritorno(file, testo) {
  return '<a class="scopri" id="torna" href="' + file + '">← ' + testo + '</a>';
}
function attivaRitorno() {
  const torna = document.getElementById("torna");
  if (!torna) return;
  torna.addEventListener("click", e => {
    let prima = "";
    try { prima = new URL(document.referrer).pathname.split("/").pop(); } catch (_) {}
    if (prima === torna.getAttribute("href") && history.length > 1) { e.preventDefault(); history.back(); }
  });
}

function testata(paese, citta, universita, riga) {
  return '<div class="testata-citta" id="testata-citta">' +
      '<span class="paesetto">' + paese.nome.toUpperCase() + '</span>' +
      '<h1>' + citta + '</h1>' +
      '<p class="uni">' + universita + '</p>' +
      (riga ? '<p class="dist">' + riga + '</p>' : '') +
    '</div>';
}
function coloraTestata(paese) {
  const t = document.getElementById("testata-citta");
  paese.coloriBandiera.forEach((c, i) => t.style.setProperty("--f" + (i + 1), tinta(c)));
}

// Meta del quiz (mete.json): solo la testata, come prima
function disegnaMetaQuiz(datiMete, datiPaesi) {
  const meta = datiMete.mete.find(m => m.id === id), torna = ritorno("quale-fa-per-me.html", "Torna ai risultati");
  if (!meta) { box.innerHTML = '<p class="in-arrivo">Questa città non è (ancora) tra le mete.</p>' + torna; attivaRitorno(); return; }
  const paese = datiPaesi.paesi.find(p => p.codice === meta.paese);
  document.title = "HANDOVER — " + meta.citta;
  box.innerHTML = testata(paese, meta.citta, meta.universita) +
    '<p class="in-arrivo">La pagina completa di questa città è in arrivo.</p>' + torna;
  coloraTestata(paese);
  attivaRitorno();
}

// Meta del momento 01 (universita.json): gli stessi dati fittizi della scheda sulla mappa
function disegnaMetaMappa(datiPaesi, datiUniversita) {
  const torna = ritorno("dove-posso-andare.html", "Torna alla mappa");
  const PAESI = {};
  datiPaesi.paesi.forEach(p => { PAESI[p.codice] = p; });
  const u = datiUniversita.universita.find(x => x.id === Number(id));
  if (!u || !PAESI[u.paese]) { box.innerHTML = '<p class="in-arrivo">Questa città non è (ancora) tra le mete.</p>' + torna; attivaRitorno(); return; }
  const casa = datiUniversita.universita.find(x => String(x.id) === parametri.get("da")) || null;
  const corso = parametri.get("corso") || "";
  const d = datiMeta(u, casa, corso, PAESI, datiUniversita.caratteriCitta);
  // Senza corso non so quali racconti valgono per te: mostro solo i dati ufficiali
  if (!corso) { d.racc = 0; d.conv = null; }

  document.title = "HANDOVER — " + d.citta;
  const riga = [
    casa ? fmt(d.dist) + " km da " + casa.citta : "",
    corso ? pl(d.posti, "posto", "posti") : "",
    d.racc ? pl(d.racc, "racconto", "racconti") : "nessun racconto"
  ].filter(Boolean).join(" · ");

  box.innerHTML = testata(d.P, d.citta, d.nome, riga) +
    '<section class="sezione-citta" aria-labelledby="t-numeri"><h2 id="t-numeri">Quanto costa e come si studia</h2>' +
      grigliaMeta(d, datiPaesi.livelliLezioni) + '</section>' +
    '<section class="sezione-citta" aria-labelledby="t-vita"><h2 id="t-vita">Com\'è la vita</h2>' +
      (d.racc ? '<div class="vita">' + d.tags.map(t => '<span class="tag">' + t + '</span>').join("") + '</div>' : IN_ARRIVO) + '</section>' +
    '<section class="sezione-citta" aria-labelledby="t-racconti"><h2 id="t-racconti">I racconti di chi c\'è stato</h2>' + IN_ARRIVO + '</section>' +
    '<div class="comandi-citta">' + torna +
      '<a class="vai" href="quale-fa-per-me.html" aria-label="Scopri se ' + d.citta + ' fa per te">Scopri se fa per te <span aria-hidden="true">→</span></a>' +
    '</div>';
  coloraTestata(d.P);
  attivaRitorno();
}

// Arrivando dalla mappa o dal quiz i dati sono già in sessionStorage: la pagina si disegna subito,
// prima di comparire (serve alla transizione scheda → testata). Ricaricando la pagina si rileggono i file.
function copia(chiave) {
  try {
    if ((performance.getEntriesByType("navigation")[0] || {}).type === "reload") return null;
    return JSON.parse(sessionStorage.getItem(chiave));
  } catch (_) { return null; }
}
const errore = () => { box.innerHTML = '<p class="errore">Non riesco a leggere i dati: apri la pagina con <b>Live Server</b>.</p>'; };

if (daMomento01) {
  const c = copia("handover-dati-mappa");            // la scrive js/mappa.js
  if (c && c.paesi && c.universita) disegnaMetaMappa(c.paesi, c.universita);
  else Promise.all([carica("dati/paesi.json"), carica("dati/universita.json")]).then(([p, u]) => disegnaMetaMappa(p, u), errore);
} else {
  const c = copia("handover-dati");                  // la scrive js/quiz.js
  if (c && c.mete && c.paesi) disegnaMetaQuiz(c.mete, c.paesi);
  else Promise.all([carica("dati/mete.json"), carica("dati/paesi.json")]).then(([m, p]) => disegnaMetaQuiz(m, p), errore);
}
