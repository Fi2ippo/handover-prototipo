/* =========================================================
   HANDOVER — la barra dei momenti, uguale in tutte le pagine

   L'elenco qui sotto è l'UNICO posto dove stanno i link del percorso:
   la barra di ogni pagina e le tappe della home li leggono da qui.
   Per aggiungere o rinominare un momento basta cambiare questo elenco.

   Come si usa in una pagina:
     <header><nav id="barra-momenti"></nav></header>
     <script src="js/navigazione.js"></script>      ← subito dopo, così la barra compare senza ritardo
   La barra capisce da sola in che momento sei guardando il nome del file.
   Lo stesso file disegna anche il piè di pagina (<footer id="piede-sito">) e le pagine "in sviluppo".
   La pagina della città fa parte del 01 o del 02 a seconda della meta (vedi momentoCitta).
   Altre pagine che appartengono a un momento senza esserne la pagina principale possono dirlo con data-momento="02".
   ========================================================= */

const MOMENTI = [
  { numero: "01", nome: "Dove posso andare?", titolo: "Dove posso andare?",  pagina: "dove-posso-andare.html" },
  { numero: "02", nome: "Quale fa per me?",   titolo: "Quale fa per me?",    pagina: "quale-fa-per-me.html" },
  { numero: "03", nome: "Candidatura",        titolo: "Candidatura",         pagina: "candidatura.html",
    descrizione: "Le scadenze del bando della tua università, i documenti da preparare e il link al portale ufficiale per candidarti." },
  { numero: "04", nome: "Preparazione",       titolo: "Preparazione",        pagina: "preparazione.html",
    descrizione: "Tutto quello che devi fare dopo la selezione, nell'ordine giusto: corsi, Learning Agreement, casa e documenti." },
  { numero: "05", nome: "Vivere lì",          titolo: "Vivere lì",           pagina: "vivere-li.html",
    descrizione: "Le risposte rapide per quando sei già lì: primi giorni, cambi di corso, contatti utili e la città." },
  { numero: "06", nome: "Rientro",            titolo: "Rientro e racconto",  pagina: "rientro.html",
    descrizione: "Le pratiche per il rientro e il tuo racconto, che aiuterà chi parte dopo di te." }
];
const PAGINA_HOME = "index.html";
// Il piè di pagina di tutte le pagine e la nota delle pagine che mostrano dati
const FIRMA = "HANDOVER · Prototipo universitario · Design e sviluppo di Fi2ippo con il gruppo HANDOVER · Universidad de Málaga, 2026";
const NOTA_DATI = "Dati fittizi, solo a scopo dimostrativo.";

// citta.html?id=12&da=…&corso=… → meta del momento 01 (id numerico, università di universita.json);
// citta.html?id=lisbona → meta del momento 02 (mete.json)
const momentoCitta = url => /^\d+$/.test(new URL(url, location.href).searchParams.get("id") || "") ? "01" : "02";

(function () {
  const barra = document.getElementById("barra-momenti");
  const file = location.pathname.split("/").pop() || "index.html";
  // Il momento di questa pagina: dal nome del file, oppure da data-momento
  const attivo = MOMENTI.find(m => m.pagina === file) ||
    MOMENTI.find(m => m.numero === (file === "citta.html" ? momentoCitta(location.href) : barra && barra.dataset.momento));

  // 1. La barra: logo + i sei momenti (quello in cui sei è nero e ha aria-current="step")
  if (barra) {
    barra.setAttribute("aria-label", "Momenti del percorso");
    barra.innerHTML =
      '<a class="logo" href="' + PAGINA_HOME + '">HANDOVER</a>' +
      '<ol class="tappe">' + MOMENTI.map(m =>
        '<li><a class="tappa' + (m === attivo ? ' attiva" aria-current="step' : '') + '" href="' + m.pagina + '">' + m.numero + ' ' + m.nome + '</a></li>'
      ).join("") + '</ol>';
  }

  // 2 e 3. Il resto si disegna quando il browser ha letto tutta la pagina
  //    (questo file parte dalla testata, quando <main> e <footer> non ci sono ancora).
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fine);
  else fine();
  let finito = false;
  function fine() { if (finito) return; finito = true; riempiInSviluppo(); firma(); }

  // 2. Le pagine dei momenti non ancora fatti (03–06): <main id="in-sviluppo"> si riempie da solo
  //    con titolo, etichetta "In sviluppo", cosa conterrà la sezione e due modi per tornare indietro.
  function riempiInSviluppo() {
    const box = document.getElementById("in-sviluppo");
    if (!box || !attivo) return;
    box.innerHTML =
      '<span class="stato">In sviluppo</span>' +
      '<h1>' + attivo.titolo + '</h1>' +
      '<p class="cosa-conterra">' + attivo.descrizione + '</p>' +
      '<div class="comandi">' +
        '<a class="vai" href="quale-fa-per-me.html"><span aria-hidden="true">←</span> Torna a Quale fa per me?</a>' +
        '<a class="scopri" href="dove-posso-andare.html">Vai alla mappa</a>' +
      '</div>';
  }

  // 3. Il piè di pagina: <footer id="piede-sito"> in ogni pagina. Con data-dati-fittizi (mappa, quiz, risultati,
  //    città) sopra la firma compare anche la nota sui dati.
  function firma() {
    const piede = document.getElementById("piede-sito");
    if (!piede) return;
    piede.innerHTML = (piede.hasAttribute("data-dati-fittizi") ? '<p class="nota-dati">' + NOTA_DATI + '</p>' : "") +
      '<p class="firma">' + FIRMA + '</p>';
  }

  // 4. Transizioni tra le pagine (lo stile è in css/transizioni.css).
  //    Prima di lasciare una pagina (pageswap) salvo da quale tappa parto; quando la pagina nuova compare
  //    (pagereveal) confronto le tappe e metto su <html> la classe "avanti" o "indietro".
  //    I nomi condivisi (pillola della home ↔ titolo, scheda ↔ testata della città) li do solo
  //    alle due pagine coinvolte e solo durante il passaggio: altrove gli elementi si muovono con il resto.
  //    Nei browser senza View Transitions questi eventi non arrivano e non succede niente.
  const CHIAVE_PARTENZA = "handover-partenza";
  const CON_SCHEDE = ["dove-posso-andare.html", "quale-fa-per-me.html"];   // pagine con schede che portano alla città
  const fileDi = url => new URL(url, location.href).pathname.split("/").pop() || PAGINA_HOME;
  const tappaDi = url => {
    const f = fileDi(url);
    if (f === PAGINA_HOME) return 0;
    if (f === "citta.html") return Number(momentoCitta(url)) + 0.5;   // la città sta "dentro" il suo momento: andarci è un passo avanti
    const m = MOMENTI.find(m => m.pagina === f);
    return m ? Number(m.numero) : null;
  };
  const numeroDi = url => { const m = MOMENTI.find(m => m.pagina === fileDi(url)); return m ? m.numero : null; };
  const cittaDi = url => fileDi(url) === "citta.html" ? new URL(url, location.href).searchParams.get("id") : null;
  const nomeMeta = id => "meta-" + String(id).toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const titolo = () => [...document.querySelectorAll(".pagina h1")].find(h => h.offsetParent !== null);

  function nomina(el, nome) { if (el) { el.style.viewTransitionName = nome; el.setAttribute("data-vt", ""); } }
  function pulisci() {
    document.documentElement.classList.remove("avanti", "indietro");
    document.querySelectorAll("[data-vt]").forEach(el => { el.style.viewTransitionName = ""; el.removeAttribute("data-vt"); });
  }
  // Prepara questa pagina per il passaggio con "altra" (la pagina da cui arrivo o verso cui vado)
  function prepara(altra, avanti) {
    pulisci();
    document.documentElement.classList.add(avanti ? "avanti" : "indietro");
    const qui = location.href;
    // Pagina scorsa in basso: la barra è fuori dallo schermo e non deve "volare" al suo posto, compare e basta
    const barra = document.getElementById("barra-momenti");
    if (barra && barra.getBoundingClientRect().bottom <= 0) { nomina(barra, "none"); nomina(barra.querySelector(".tappa.attiva"), "none"); }
    if (fileDi(qui) === PAGINA_HOME) {                       // home: la pillola della tappa…
      const n = numeroDi(altra);
      if (n) nomina(document.querySelector('.vetro[data-id="' + Number(n) + '"]'), "tappa-" + n);
    } else if (fileDi(altra) === PAGINA_HOME) {              // …diventa il titolo della sua pagina
      const n = numeroDi(qui);
      if (n) nomina(titolo(), "tappa-" + n);
    }
    const versoCitta = cittaDi(altra), questaCitta = cittaDi(qui);
    if (versoCitta && CON_SCHEDE.includes(fileDi(qui)))      // la scheda della meta…
      nomina([...document.querySelectorAll("[data-meta]")].find(el => el.dataset.meta === versoCitta), nomeMeta(versoCitta));
    if (questaCitta && CON_SCHEDE.includes(fileDi(altra)))   // …diventa la testata della pagina città
      nomina(document.getElementById("testata-citta"), nomeMeta(questaCitta));
  }

  let ultimoLink = null;    // per i browser che non dicono dove si sta andando
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"); if (a) ultimoLink = a.href; }, true);

  addEventListener("pageswap", e => {
    try { sessionStorage.setItem(CHIAVE_PARTENZA, JSON.stringify({ tappa: tappaDi(location.href), url: location.href })); } catch (_) {}
    const verso = (e.activation && e.activation.entry && e.activation.entry.url) || ultimoLink;
    if (!e.viewTransition) return;
    if (!verso || tappaDi(verso) === null) { pulisci(); return; }
    prepara(verso, tappaDi(verso) >= tappaDi(location.href));
  });

  addEventListener("pagereveal", e => {
    if (!e.viewTransition) return;
    if (document.readyState !== "loading") fine();          // titoli delle pagine 03–06 pronti per la foto
    let partenza = null;
    try { partenza = JSON.parse(sessionStorage.getItem(CHIAVE_PARTENZA)); } catch (_) {}
    const da = (window.navigation && navigation.activation && navigation.activation.from && navigation.activation.from.url) || (partenza && partenza.url);
    const tappaDa = partenza && partenza.url === da ? partenza.tappa : (da ? tappaDi(da) : null);
    if (!da || tappaDa === null || tappaDi(location.href) === null) { pulisci(); return; }
    prepara(da, tappaDi(location.href) >= tappaDa);
  });
})();
