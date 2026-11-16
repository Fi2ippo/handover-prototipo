/* =========================================================
   HANDOVER — le mete del momento 01 (dati FITTIZI ma stabili)

   Usato da due pagine, così i numeri sono sempre gli stessi:
   - dove-posso-andare.html (js/mappa.js): la scheda della meta;
   - citta.html (js/citta.js): la pagina della città.
   Stessa università di arrivo + stesso corso = stessi numeri.
   ========================================================= */

// Numeri casuali "ripetibili": lo stesso testo dà sempre gli stessi numeri (servono a inventare dati fittizi stabili)
function seme(s) {
  let h = 2166136261;
  for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

// Distanza in linea d'aria tra due università, in km arrotondati a 10
function km(a, b) {
  const R = 6371, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dn = (b.lon - a.lon) * t;
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)) / 10) * 10;
}

// Numeri con il punto delle migliaia anche a 4 cifre ("1.590"): il formato italiano del browser lo omette
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const euro = n => (Math.round(n * 100) / 100).toLocaleString("it-IT",
  { minimumFractionDigits: n < 10 ? 2 : 0, maximumFractionDigits: n < 10 ? 2 : 0 }) + " €";
const pl = (n, singolare, plurale) => n + " " + (n === 1 ? singolare : plurale);

// I dati di UNA meta: università di arrivo "d", partenza "casa", area di studio "corso".
// paesi = { "IT": {...}, ... }, caratteri = etichette della vita in città (universita.json → caratteriCitta)
function datiMeta(d, casa, corso, paesi, caratteri) {
  const P = paesi[d.paese], costi = P.costiBase, stanzaBase = costi.stanza * d.indiceCosti, rr = seme(d.nome + corso);
  const racc = Math.floor(rr() * 13), posti = 1 + Math.floor(rr() * 4);
  const t1 = caratteri[Math.floor(rr() * caratteri.length)];
  let t2 = caratteri[Math.floor(rr() * caratteri.length)];
  if (t2 === t1) t2 = caratteri[(caratteri.indexOf(t1) + 3) % caratteri.length];
  return {
    ...d, P, posti, racc, dist: casa ? km(casa, d) : null,
    stanza: Math.round(stanzaBase / 10) * 10,                       // ufficiale
    stanzaV: Math.round(stanzaBase * (1 + rr() * .3) / 10) * 10,    // raccontato ("V" = vero)
    pasto: costi.pasto * Math.min(d.indiceCosti, 1.2),
    pastoV: costi.pasto * Math.min(d.indiceCosti, 1.2) * (.8 + rr() * .3),
    // Il caffè non è più mostrato nella scheda, ma il calcolo resta: toglierlo cambierebbe
    // la sequenza dei numeri casuali e quindi tutti i dati che vengono dopo (es. le convalide)
    caffe: costi.caffe,
    caffeV: costi.caffe * (.9 + rr() * .25),
    conv: racc ? 6 + Math.floor(rr() * 5) : null,
    tags: [t1, t2]
  };
}

// La griglia 2×2 (Stanza al mese, Un pasto, Lezioni, Esami convalidati): la stessa nella scheda e nella pagina città.
// Numero grande = media raccontata (blu); senza racconti = dato ufficiale, e lo dice.
function grigliaMeta(d, lezioniPerLivello) {
  const cella = (nome, valore, fonte, classi = "") =>
    '<div class="dato"><span class="dato-nome">' + nome + '</span><span class="dato-valore ' + classi + '">' + valore +
    '</span><span class="dato-fonte">' + fonte + '</span></div>';
  const soloUfficiale = "Ufficiale ESN · ancora nessun racconto";
  const lezioni = lezioniPerLivello[d.P.lezioniInInglese].replace("{lingua}", d.P.lingua.toLowerCase());
  return '<div class="dati">' +
    cella("Stanza al mese", euro(d.racc ? d.stanzaV : d.stanza),
          d.racc ? "Ufficiale ESN: " + euro(d.stanza) : soloUfficiale, d.racc ? "raccontato" : "") +
    cella("Un pasto", euro(d.racc ? d.pastoV : d.pasto),
          d.racc ? "Ufficiale ESN: " + euro(d.pasto) : soloUfficiale, d.racc ? "raccontato" : "") +
    cella("Lezioni", lezioni, d.racc ? "Secondo i racconti" : "Dato generale del paese", "parole" + (d.racc ? " raccontato" : "")) +
    cella("Esami convalidati", d.conv !== null ? d.conv + " su 10" : "—",
          d.conv !== null ? "Studenti della tua università" : "Ancora nessun racconto", d.conv !== null ? "raccontato" : "") +
  '</div>';
}

// Indirizzo della pagina città di una meta del momento 01: servono anche partenza e corso,
// perché i numeri "raccontati" e la distanza dipendono da loro
const linkCittaMomento01 = (d, casa, corso) =>
  "citta.html?id=" + d.id + "&da=" + casa.id + "&corso=" + encodeURIComponent(corso);
