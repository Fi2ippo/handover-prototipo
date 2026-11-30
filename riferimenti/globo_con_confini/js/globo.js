/* Globo ortografico interattivo su Canvas. Terre e confini Natural Earth dal TopoJSON locale. */
function Globo(canvas, opz) {
  const ctx = canvas.getContext("2d");
  const sfondo = document.createElement("canvas");
  const ctxSfondo = sfondo.getContext("2d");
  const RAD = Math.PI / 180;
  const ZOOM_MAX = 8;
  const MARGINE_GLOBO = 28;
  const campo = document.getElementById("campo");
  const aiuto = document.getElementById("globo-aiuto");
  const piede = document.querySelector(".piede");
  const vistaIniziale = { lon: 10, lat: 31, zoom: 1, sposta: 0, affiancamento: 0 };
  const schermoAmpio = matchMedia("(min-width: 861px)");
  const desktop = matchMedia("(min-width: 861px) and (any-pointer: fine)");
  const movimento = matchMedia("(prefers-reduced-motion: reduce)");
  const meno = () => movimento.matches;
  const stile = getComputedStyle(document.documentElement);
  const css = (n) => stile.getPropertyValue(n).trim();
  const carattere = css("--font") || "sans-serif";
  const coloreTesto = css("--testo") || "#111114";
  const coloreTerra = css("--globo-terra") || "#111114";
  const coloreMare = css("--globo-mare") || "#F1F1F4";
  const coloreRiga = css("--globo-riga") || "rgba(17,17,20,.12)";
  const accento = css("--accento") || coloreTesto;

  let W = 0, Hh = 0, R = 0, cx = 0, cy = 0, scalaTela = 0;
  let lon0 = vistaIniziale.lon, lat0 = vistaIniziale.lat;
  let vel = 0, trascina = null, puntatore = null, ultimoUso = performance.now();
  let volo = null, inPausa = false, fotogramma;
  let anelliTerre = [], coste = [], confini = [], selezionata = null, sopra = null;
  let profiloTerre, paeseAttivo = null;
  let versioneProiezione = 0, versioneSfondo = -1, paeseSfondo;
  let longitudineProiettata, latitudineProiettata;
  const paesi = new Map();
  const nomiPaesi = new Intl.DisplayNames(["it"], { type: "region" });
  let zoom = 1, zoomMeta = 1, base = 0, sposta = 0, spostaMeta = 0;
  let raggioIniziale = 0, centroIniziale = 0, altoTela, altezzaVista;
  let zoomPreferitoScheda = null;
  let affiancamento = 0, affiancamentoMeta = 0, fineLayout;
  let areaSinistra = null;
  let rettangoli = [], rettangoliPrecedenti = [];
  const marcatori = [];
  let daRidisegnare = true;
  let senoCentro, cosenoCentro, senoMeridiano, cosenoMeridiano;
  const dest = opz.destinazioni;
  const confrontaCitta = (a, b) => (b.universita ?? 0) - (a.universita ?? 0)
    || Number(b.approfondita) - Number(a.approfondita) || a.nome.localeCompare(b.nome, "it");
  const etichetteIniziali = ["es-malaga", "gb-london", "lv-riga", "it-rome", "tr-istanbul"];
  const rilevanza = [...dest].sort((a, b) =>
    Number(b.id === "es-malaga") - Number(a.id === "es-malaga") || confrontaCitta(a, b))
    .map((d, ordine) => ({ d, ordine, vertice: creaVertice(d.lon, d.lat), nota: etichetteIniziali.includes(d.id) }));
  const principali = rilevanza.slice(0, 50);
  const perMarcatore = new Map(rilevanza.map(p => [p.d.id, p]));
  const zone = indicizzaDestinazioni();
  const livelli = [
    { distanza: 7.5, etichette: 5 },
    { entra: 1.45, esce: 1.29, distanza: 32, etichette: 6 },
    { entra: 2.75, esce: 2.46, distanza: 23, etichette: 8 },
    { entra: 5.25, esce: 4.93, distanza: 12, etichette: 8 },
  ];
  const margineRicerca = 72;
  const scarti = [];
  for (let y = -7; y <= 7; y++) {
    for (let x = -7; x <= 7; x++) scarti.push({ x, y, distanza: x * x + y * y });
  }
  scarti.sort((a, b) => a.distanza - b.distanza);
  let livello = 0, disposizione = [], inquadraturaMarcatori;
  const griglia = creaGriglia();

  /* ——— Dimensioni (nitido su schermi retina) ——— */
  function misura() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const alto = r.top + window.scrollY;
    const altezza = document.documentElement.clientHeight;
    const telaCambiata = W !== r.width || Hh !== r.height || dpr !== scalaTela;
    if (!telaCambiata && alto === altoTela && altezza === altezzaVista) return false;
    W = r.width; Hh = r.height;
    altoTela = alto; altezzaVista = altezza;
    if (telaCambiata) {
      scalaTela = dpr;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr);
      sfondo.width = canvas.width; sfondo.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctxSfondo.setTransform(dpr, 0, 0, dpr, 0, 0);
      versioneSfondo = -1;
    }
    base = Math.min(W, Hh) * 0.46;
    areaSinistra = schermoAmpio.matches ? misuraAreaSinistra() : null;
    misuraInquadratura(r);
    if (!volo && affiancamento === 1 && affiancamentoMeta === 1 && zoomPreferitoScheda !== null) {
      zoom = zoomMeta = zoomScheda(zoomPreferitoScheda);
    }
    aggiornaProiezione();
    daRidisegnare = true;
    return true;
  }
  function ridimensiona() {
    if (!misura()) return;
    disegna();
    daRidisegnare = false;
  }
  const ro = new ResizeObserver(ridimensiona);
  ro.observe(canvas);
  window.addEventListener("resize", ridimensiona);
  misura();
  document.fonts.ready.then(() => { daRidisegnare = true; });

  function misuraInquadratura(tela) {
    raggioIniziale = base;
    centroIniziale = Hh / 2;
    if (!areaSinistra) return;
    areaSinistra.raggioComodo = areaSinistra.raggio;
    if (!campo?.offsetHeight) return;

    const sopra = Math.max(0, campo.getBoundingClientRect().bottom - tela.top + MARGINE_GLOBO);
    const sotto = Math.min(Hh, altezzaVista - altoTela, aiuto.getBoundingClientRect().top - tela.top,
      piede.getBoundingClientRect().top - tela.top) - MARGINE_GLOBO;
    raggioIniziale = Math.max(1, Math.min(base * .86, (sotto - sopra) / 2));
    centroIniziale = Math.max(sopra + raggioIniziale, Math.min(Hh / 2, sotto - raggioIniziale));
    areaSinistra.raggioComodo = Math.max(1, Math.min(areaSinistra.raggio,
      areaSinistra.y - sopra, sotto - areaSinistra.y));
  }

  function zoomScheda(preferito) {
    return areaSinistra && base ? Math.min(preferito, areaSinistra.raggioComodo / base) : preferito;
  }

  function misuraAreaSinistra() {
    const scena = getComputedStyle(canvas.parentElement);
    const misura = (nome) => {
      const valore = scena.getPropertyValue(nome).trim();
      return parseFloat(valore) * (valore.endsWith("%") ? W / 100 : 1);
    };
    const bordoCitta = W - misura("--margine-scheda-citta") - misura("--larghezza-scheda-citta");
    const bordoPaese = W - misura("--margine-scheda-paese") -
      Math.min(misura("--larghezza-scheda-paese"), misura("--massimo-scheda-paese"));
    // Una sola inquadratura sicura per entrambe le schede, con spazio per i comandi in basso.
    const spazio = Math.max(0, Math.min(bordoCitta, bordoPaese) - 32);
    const raggio = Math.max(1, Math.min(spazio / 2, (Hh - 46) / 2));
    return { x: 8 + spazio / 2 + (spazio - 2 * raggio) * .14, y: (Hh - 26) / 2, raggio, destra: 8 + spazio };
  }

  function aggiornaDimensioni() {
    const raggio = base * zoom;
    const x = W / 2 + sposta * W, y = Hh / 2;
    // Il ridimensionamento della vista iniziale si esaurisce avvicinandosi con lo zoom.
    const riposo = Math.max(0, Math.min(1, 2 - zoom));
    R = Math.max(0, raggio + (raggioIniziale - base) * riposo);
    cx = x;
    cy = y + (centroIniziale - y) * riposo;
    if (areaSinistra && affiancamento) {
      R += (Math.min(raggio, areaSinistra.raggio) - R) * affiancamento;
      cx += (areaSinistra.x - x) * affiancamento;
      cy += (areaSinistra.y - cy) * affiancamento;
    }
  }

  function aggiornaProiezione() {
    const r = R, x = cx, y = cy;
    aggiornaDimensioni();
    const ruotato = lon0 !== longitudineProiettata || lat0 !== latitudineProiettata;
    if (ruotato) {
      longitudineProiettata = lon0;
      latitudineProiettata = lat0;
      senoCentro = Math.sin(lat0 * RAD);
      cosenoCentro = Math.cos(lat0 * RAD);
      senoMeridiano = Math.sin(lon0 * RAD);
      cosenoMeridiano = Math.cos(lon0 * RAD);
    }
    if (ruotato || R !== r || cx !== x || cy !== y) versioneProiezione++;
  }

  /* ——— Proiezione ortografica: [lon, lat] → [x, y, visibile, profondità] ——— */
  function creaVertice(lon, lat) {
    const r = Math.cos(lat * RAD);
    return { lon, lat, vx: r * Math.cos(lon * RAD), vy: r * Math.sin(lon * RAD), vz: Math.sin(lat * RAD),
      versione: -1, proiezione: [0, 0, false, 0] };
  }

  function proiettaVertice(v) {
    const p = v.proiezione;
    if (v.versione !== versioneProiezione) {
      const equatore = v.vx * cosenoMeridiano + v.vy * senoMeridiano;
      p[0] = cx + R * (v.vy * cosenoMeridiano - v.vx * senoMeridiano);
      p[1] = cy - R * (cosenoCentro * v.vz - senoCentro * equatore);
      p[3] = senoCentro * v.vz + cosenoCentro * equatore;
      p[2] = p[3] > 0;
      v.versione = versioneProiezione;
    }
    return p;
  }

  /* ——— Terre e confini Natural Earth dal TopoJSON locale ——— */
  function decodificaArchi(topo) {
    const [sx, sy] = topo.transform.scale, [tx, ty] = topo.transform.translate;
    return topo.arcs.map(serie => {
      let x = 0, y = 0;
      return serie.map(([dx, dy]) => {
        x += dx;
        y += dy;
        return creaVertice(x * sx + tx, y * sy + ty);
      });
    });
  }

  function unisciArchi(indici, archi) {
    return indici.flatMap((id, i) => {
      const arco = id < 0 ? archi[~id].slice().reverse() : archi[id];
      return i === 0 ? arco : arco.slice(1);
    });
  }

  function anelliDi(g, archi) {
    const poligoni = g.type === "Polygon" ? [g.arcs] : g.arcs;
    return poligoni.flatMap(p => p.map((anello, i) => ({
      vertici: unisciArchi(anello, archi),
      verso: i === 0 ? 1 : -1,
    })));
  }

  function limitiGeografici(vertici) {
    let ovest = 180, est = -180, sud = 90, nord = -90;
    for (const { lon, lat } of vertici) {
      ovest = Math.min(ovest, lon); est = Math.max(est, lon);
      sud = Math.min(sud, lat); nord = Math.max(nord, lat);
    }
    return { ovest, est, sud, nord };
  }

  function creaGriglia() {
    const linee = [];
    for (let lon = -180; lon < 180; lon += 30) {
      const linea = [];
      for (let lat = -80; lat <= 80; lat += 4) linea.push(creaVertice(lon, lat));
      linee.push(linea);
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const linea = [];
      for (let lon = -180; lon <= 180; lon += 4) linea.push(creaVertice(lon, lat));
      linee.push(linea);
    }
    return linee;
  }

  async function leggiGeografia(file) {
    const risposta = await fetch("data/" + file);
    if (!risposta.ok) throw new Error("Geografia non disponibile");
    return risposta.json();
  }

  Promise.all([
    leggiGeografia("confini-paesi.json"),
    desktop.matches ? leggiGeografia("codici-paesi.json").catch(() => ({})) : {},
  ]).then(([topo, codici]) => {
    const archi = decodificaArchi(topo);
    const indici = (oggetto) => new Set(oggetto.geometries
      .flatMap(g => g.arcs.flat(Infinity)).map(i => i < 0 ? ~i : i));
    const terra = indici(topo.objects.land);
    anelliTerre = topo.objects.land.geometries.flatMap(g => anelliDi(g, archi));
    if (desktop.matches) {
      for (const g of topo.objects.countries.geometries) {
        const nome = g.properties.name;
        const codice = codici[g.id ?? nome];
        const chiave = codice ?? nome;
        const anelli = anelliDi(g, archi);
        if (paesi.has(chiave)) paesi.get(chiave).anelli.push(...anelli);
        else paesi.set(chiave, { codice: chiave, nome: codice ? nomiPaesi.of(codice) : nome, anelli });
      }
      for (const paese of paesi.values()) {
        paese.archi = paese.anelli.map(a => a.vertici);
        paese.limiti = paese.archi.map(limitiGeografici);
      }
    }
    coste = [...terra].map(i => archi[i]);
    confini = [...indici(topo.objects.countries)].filter(i => !terra.has(i)).map(i => archi[i]);
    versioneSfondo = -1;
    daRidisegnare = true;
    canvas.dataset.terre = canvas.dataset.confini = "caricati";
  }).catch(() => { canvas.dataset.terre = canvas.dataset.confini = "assenti"; });

  function direzioneBordo(x, y) {
    return Math.atan2(y - cy, x - cx);
  }

  function direzioneIncrocio(prima, dopo) {
    const t = prima[3] / (prima[3] - dopo[3]);
    return direzioneBordo(prima[0] + (dopo[0] - prima[0]) * t, prima[1] + (dopo[1] - prima[1]) * t);
  }

  function seguiBordo(percorso, da, a) {
    const delta = Math.atan2(Math.sin(a - da), Math.cos(a - da));
    percorso.arc(cx, cy, R, da, da + delta, delta < 0);
    return delta * R * R;
  }

  function areaSegmento(a, b) {
    return (a[0] - cx) * (b[1] - cy) - (a[1] - cy) * (b[0] - cx);
  }

  function percorsoGeografico(anelli) {
    const percorso = new Path2D();
    let inverti = false;
    for (const { vertici, verso } of anelli) {
      const inizio = vertici.findIndex(v => proiettaVertice(v)[2]);
      if (inizio < 0) continue;
      const n = vertici.length - 1; // il TopoJSON ripete il primo vertice in chiusura
      let prima = proiettaVertice(vertici[inizio]);
      percorso.moveTo(prima[0], prima[1]);
      let bordo = 0, area = 0;
      for (let i = 1; i <= n; i++) {
        const dopo = proiettaVertice(vertici[(inizio + i) % n]);
        if (prima[2] && dopo[2]) {
          percorso.lineTo(dopo[0], dopo[1]);
          area += areaSegmento(prima, dopo);
        } else if (prima[2]) {
          bordo = direzioneIncrocio(prima, dopo);
          const limite = [cx + R * Math.cos(bordo), cy + R * Math.sin(bordo)];
          percorso.lineTo(...limite);
          const arrivo = direzioneBordo(dopo[0], dopo[1]);
          area += areaSegmento(prima, limite) + seguiBordo(percorso, bordo, arrivo);
          bordo = arrivo;
        } else if (dopo[2]) {
          const uscita = direzioneIncrocio(prima, dopo);
          const limite = [cx + R * Math.cos(uscita), cy + R * Math.sin(uscita)];
          area += seguiBordo(percorso, bordo, uscita) + areaSegmento(limite, dopo);
          percorso.lineTo(dopo[0], dopo[1]);
        } else {
          const arrivo = direzioneBordo(dopo[0], dopo[1]);
          area += seguiBordo(percorso, bordo, arrivo);
          bordo = arrivo;
        }
        prima = dopo;
      }
      percorso.closePath();
      // Un contorno proiettato al contrario delimita il complemento nel disco.
      if (area * verso < -R * R * 1e-9) inverti = !inverti;
    }
    if (inverti) {
      percorso.moveTo(cx + R, cy);
      percorso.arc(cx, cy, R, 0, Math.PI * 2);
    }
    return percorso;
  }

  function disegnaTerre(ctx) {
    profiloTerre = percorsoGeografico(anelliTerre);
    const luce = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    luce.addColorStop(0, accentuato(coloreTerra, .14));
    luce.addColorStop(.62, accentuato(coloreTerra, .20));
    luce.addColorStop(1, accentuato(coloreTerra, .15));
    ctx.fillStyle = luce;
    ctx.fill(profiloTerre, "evenodd");
  }

  /* ——— Disegno ——— */
  function disegna() {
    ctx.clearRect(0, 0, W, Hh);
    if (!R) return;
    const evidenziato = paesi.get(paeseAttivo);
    if (versioneSfondo !== versioneProiezione || paeseSfondo !== evidenziato) {
      disegnaSfondo(ctxSfondo, evidenziato);
      versioneSfondo = versioneProiezione;
      paeseSfondo = evidenziato;
    }
    ctx.drawImage(sfondo, 0, 0, W, Hh);
    disegnaDestinazioni();
    if (R / base > 1.9) sfumaBordi();
  }

  function disegnaSfondo(ctx, evidenziato) {
    ctx.clearRect(0, 0, W, Hh);

    // Sfera
    const gr = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, coloreMare);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = coloreRiga; ctx.stroke();
    disegnaTerre(ctx);
    if (evidenziato) {
      ctx.fillStyle = accentuato(coloreTerra, .27);
      ctx.fill(percorsoGeografico(evidenziato.anelli), "evenodd");
    }

    // Meridiani e paralleli (sempre: orientano anche senza terre)
    ctx.beginPath();
    for (const linea of griglia) {
      let collegata = false;
      for (const vertice of linea) {
        const [x, y, visibile] = proiettaVertice(vertice);
        if (visibile) {
          if (collegata) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        collegata = visibile;
      }
    }
    ctx.strokeStyle = coloreRiga;
    ctx.lineWidth = .6;
    ctx.globalAlpha = anelliTerre.length ? .5 : 1;
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (coste.length) {
      tracciaArchi(ctx, coste, coloreTerra, .16, .8);
      tracciaArchi(ctx, confini, "#FFFFFF", .90, .95);
    }
    if (evidenziato) tracciaArchi(ctx, evidenziato.archi, coloreTerra, .56, 1.1);
  }

  function tracciaArchi(ctx, archi, colore, opacita, spessore) {
    const sfumatura = ctx.createRadialGradient(cx, cy, R * .25, cx, cy, R);
    sfumatura.addColorStop(0, accentuato(colore, opacita));
    sfumatura.addColorStop(.83, accentuato(colore, opacita * .87));
    sfumatura.addColorStop(1, accentuato(colore, opacita * .15));
    ctx.beginPath();
    for (const arco of archi) {
      let prima = proiettaVertice(arco[0]);
      let collegata = false;
      for (let i = 1; i < arco.length; i++) {
        const dopo = proiettaVertice(arco[i]);
        const datario = Math.abs(arco[i].lon) > 179.999 && Math.abs(arco[i - 1].lon) > 179.999;
        if (datario || (!prima[2] && !dopo[2])) {
          collegata = false;
        } else if (prima[2] && dopo[2]) {
          if (!collegata) ctx.moveTo(prima[0], prima[1]);
          ctx.lineTo(dopo[0], dopo[1]);
          collegata = true;
        } else {
          const frazione = prima[3] / (prima[3] - dopo[3]);
          const x = prima[0] + (dopo[0] - prima[0]) * frazione;
          const y = prima[1] + (dopo[1] - prima[1]) * frazione;
          if (prima[2]) {
            if (!collegata) ctx.moveTo(prima[0], prima[1]);
            ctx.lineTo(x, y);
          } else {
            ctx.moveTo(x, y);
            ctx.lineTo(dopo[0], dopo[1]);
          }
          collegata = dopo[2];
        }
        prima = dopo;
      }
    }
    ctx.strokeStyle = sfumatura;
    ctx.lineWidth = spessore;
    ctx.stroke();
  }

  function sfumaBordi() {
    const ampiezza = Math.min(32, (R / base - 1.9) * 36);
    ctx.globalCompositeOperation = "destination-out";
    const orizzontale = ctx.createLinearGradient(0, 0, W, 0);
    orizzontale.addColorStop(0, "#000");
    orizzontale.addColorStop(ampiezza / W, "transparent");
    orizzontale.addColorStop(1 - ampiezza / W, "transparent");
    orizzontale.addColorStop(1, "#000");
    ctx.fillStyle = orizzontale;
    ctx.fillRect(0, 0, W, Hh);
    const verticale = ctx.createLinearGradient(0, 0, 0, Hh);
    verticale.addColorStop(0, "#000");
    verticale.addColorStop(ampiezza / Hh, "transparent");
    verticale.addColorStop(1 - ampiezza / Hh, "transparent");
    verticale.addColorStop(1, "#000");
    ctx.fillStyle = verticale;
    ctx.fillRect(0, 0, W, Hh);
    ctx.globalCompositeOperation = "source-over";
  }

  function indicizzaDestinazioni() {
    const celle = new Map();
    for (const p of rilevanza) {
      const { lon, lat, vx, vy, vz } = p.vertice;
      const colonna = Math.floor(lon / 10), riga = Math.floor(lat / 10);
      const chiave = colonna + ":" + riga;
      if (!celle.has(chiave)) celle.set(chiave, {
        centro: creaVertice(colonna * 10 + 5, riga * 10 + 5), raggio: 0, citta: [],
      });
      const cella = celle.get(chiave);
      const centro = cella.centro;
      cella.raggio = Math.max(cella.raggio, Math.hypot(vx - centro.vx, vy - centro.vy, vz - centro.vz));
      cella.citta.push(p);
    }
    return [...celle.values()];
  }

  function nellArea(x, y, margine) {
    return x >= -margine && x <= W + margine && y >= -margine && y <= Hh + margine;
  }

  function cittaNellArea(margine) {
    if (livello === 0) return principali;
    const citta = [];
    // Il raggio della cella limita lo scarto su ciascun asse proiettato, anche sul bordo del globo.
    for (const { centro, raggio, citta: zona } of zone) {
      const [x, y, , profondita] = proiettaVertice(centro);
      if (profondita + raggio < .015 || !nellArea(x, y, margine + raggio * R)) continue;
      for (const p of zona) {
        const [px, py, , z] = proiettaVertice(p.vertice);
        if (z >= .015 && nellArea(px, py, margine)) citta.push(p);
      }
    }
    return citta.sort((a, b) => a.ordine - b.ordine);
  }

  function aggiornaDisposizione(dettaglio) {
    while (livelli[livello + 1] && dettaglio >= livelli[livello + 1].entra) livello++;
    while (livello > 0 && dettaglio < livelli[livello].esce) livello--;
    const prima = inquadraturaMarcatori;
    if (prima && prima.livello === livello &&
      Math.abs(W - prima.W) < 8 && Math.abs(Hh - prima.Hh) < 8 && Math.abs(prima.R - R) < Math.max(9, prima.R * .06) &&
      Math.hypot(cx - prima.cx, cy - prima.cy) < 12 &&
      Math.hypot(avvolgi(lon0 - prima.lon) * cosenoCentro, lat0 - prima.lat) * RAD * R < 12) return;
    inquadraturaMarcatori = { livello, W, Hh, R, cx, cy, lon: lon0, lat: lat0 };

    const distanza = livello === 0 ? Math.min(livelli[0].distanza, Math.max(5.5, R * .04)) : livelli[livello].distanza;
    const celle = new Map();
    const larghezzaGriglia = Math.ceil((W + 2 * margineRicerca) / distanza) + 4;
    const chiave = (x, y) => x + y * larghezzaGriglia;
    const distanzaMinima = distanza * distanza;
    function libera(x, y) {
      const colonna = Math.floor(x / distanza), riga = Math.floor(y / distanza);
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const vicini = celle.get(chiave(colonna + i, riga + j));
          if (vicini?.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < distanzaMinima)) return false;
        }
      }
      return true;
    }
    function occupa(p, x, y, dx = 0, dy = 0) {
      const cella = chiave(Math.floor(x / distanza), Math.floor(y / distanza));
      if (!celle.has(cella)) celle.set(cella, []);
      celle.get(cella).push({ x, y });
      p.dx = dx;
      p.dy = dy;
      disposizione.push(p);
    }

    disposizione = [];
    const passo = livello === 0 ? 3 : 5;
    for (const p of cittaNellArea(margineRicerca)) {
      const [x, y, , profondita] = proiettaVertice(p.vertice);
      if (profondita < .015 || !nellArea(x, y, margineRicerca)) continue;
      if (libera(x, y)) occupa(p, x, y);
      else if (livello === 0 || livello === livelli.length - 1) {
        // Piccoli scostamenti mantengono separati i punti nei due livelli più densi.
        const dentro = nellArea(x, y, -6);
        const scarto = scarti.find(s => {
          const px = x + s.x * passo, py = y + s.y * passo;
          return nellArea(px, py, dentro ? -6 : margineRicerca) && libera(px, py);
        });
        if (scarto) occupa(p, x + scarto.x * passo, y + scarto.y * passo, scarto.x * passo, scarto.y * passo);
        else occupa(p, x, y);
      }
    }
  }

  function posizionaMarcatore(p, profonditaMinima, dx = 0, dy = 0) {
    const [x, y, , profondita] = proiettaVertice(p.vertice);
    if (profondita <= profonditaMinima || !nellArea(x, y, 8)) return;
    p.x = x + dx;
    p.y = y + dy;
    if (nellArea(p.x, p.y, 4)) marcatori.push(p);
  }

  function disegnaDestinazioni() {
    marcatori.length = 0;
    if (selezionata) {
      posizionaMarcatore(perMarcatore.get(selezionata), 0);
    } else if (!paeseAttivo) {
      aggiornaDisposizione(volo ? 1 : R / base);
      for (const p of disposizione) posizionaMarcatore(p, .08, p.dx, p.dy);
    }

    const sotto = puntatore && !trascina?.mosso ? vicino(puntatore.x, puntatore.y) : null;
    sopra = sotto?.id ?? null;
    const suTerra = !sopra && desktop.matches && paesi.size && puntatore && !trascina?.mosso &&
      nelPercorso(profiloTerre, puntatore.x, puntatore.y);
    const cursore = sopra || suTerra ? "pointer" : "";
    if (canvas.style.cursor !== cursore) canvas.style.cursor = cursore;
    [rettangoli, rettangoliPrecedenti] = [rettangoliPrecedenti, rettangoli];
    rettangoli.length = 0;
    if (paeseAttivo) return;
    if (selezionata) {
      const p = marcatori[0];
      if (p) {
        disegnaEvidenza(p, true);
        etichetta(p, true);
      }
      return;
    }

    const sottoPuntatore = marcatori.find(p => p.d.id === sopra);
    disegnaPunti(sottoPuntatore);
    if (sottoPuntatore) {
      disegnaEvidenza(sottoPuntatore, false);
      const precedente = rettangoliPrecedenti.find(r => r.p === sottoPuntatore);
      if (!etichetta(sottoPuntatore, false, precedente?.lato) && livello > 0) {
        etichetta(sottoPuntatore, false, precedente?.lato, true);
      }
    }
    const limite = livelli[livello].etichette;
    for (const { p, lato, alPassaggio } of rettangoliPrecedenti) {
      if (rettangoli.length >= limite) return;
      if (!alPassaggio && p !== sottoPuntatore && marcatori.includes(p)) etichetta(p, false, lato);
    }
    for (const nota of [true, false]) {
      for (const p of marcatori) {
        if (rettangoli.length >= limite) return;
        if (p.nota === nota && p !== sottoPuntatore && !rettangoli.some(r => r.p === p)) etichetta(p, false);
      }
    }
  }

  function disegnaPunti(sottoPuntatore) {
    const principaliVisibili = new Path2D();
    const altre = livello > 0 ? new Path2D() : null;
    const raggioPrincipale = R < 150 ? 2.1 : 2.5;
    for (const p of marcatori) {
      if (p === sottoPuntatore) continue;
      const secondaria = altre && p.ordine >= principali.length && !p.d.approfondita;
      const r = secondaria ? (livello === 3 ? 2.2 : 1.7) : raggioPrincipale;
      const tracciato = secondaria ? altre : principaliVisibili;
      tracciato.moveTo(p.x + r, p.y);
      tracciato.arc(p.x, p.y, r, 0, Math.PI * 2);
    }
    if (altre) {
      ctx.fillStyle = accentuato(accento, livello === 3 ? .65 : .48);
      ctx.fill(altre);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fill(principaliVisibili);
    ctx.strokeStyle = accento;
    ctx.lineWidth = 1.25;
    ctx.stroke(principaliVisibili);
  }

  function disegnaEvidenza(p, scelto) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, scelto ? 11 : 9, 0, Math.PI * 2);
    ctx.fillStyle = accentuato(accento, .16);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x, p.y, scelto ? 7 : 5.5, 0, Math.PI * 2);
    ctx.fillStyle = scelto ? accento : "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = accento;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function accentuato(colore, alfa) {
    return colore.startsWith("#") && colore.length === 7
      ? colore + Math.round(alfa * 255).toString(16).padStart(2, "0") : colore;
  }

  function etichetta(p, forte, latoPreferito, puoCoprire = false) {
    ctx.font = (forte ? "700 " : "600 ") + "13px " + carattere;
    const w = ctx.measureText(p.d.nome).width + 16, h = 24;
    const bordo = affiancamento === 1 && areaSinistra ? areaSinistra.destra : W - 1;
    const posizioni = [
      [p.x + 11, p.y - 12], [p.x - w - 11, p.y - 12],
      [p.x - w / 2, p.y - h - 10], [p.x - w / 2, p.y + 10],
    ];
    const margine = latoPreferito == null ? 5 : 3.5;
    for (let i = 0; i < posizioni.length; i++) {
      const lato = ((latoPreferito ?? 0) + i) % posizioni.length;
      const [x, y] = posizioni[lato];
      if (x < 1 || x + w > bordo || y < 1 || y + h > Hh - 1) continue;
      if (rettangoli.some(r => x < r.x + r.w + 4 && x + w + 4 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y)) continue;
      if (!forte && !puoCoprire && marcatori.some(m => m !== p &&
        m.x > x - margine && m.x < x + w + margine && m.y > y - margine && m.y < y + h + margine)) continue;
      rettangoli.push({ x, y, w, h, p, lato, alPassaggio: p.d.id === sopra });
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 12);
      ctx.fillStyle = forte ? coloreTesto : "rgba(255,255,255,.94)";
      ctx.fill();
      if (!forte) {
        ctx.strokeStyle = "rgba(17,17,20,.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = forte ? "#FFFFFF" : coloreTesto;
      ctx.textBaseline = "middle";
      ctx.fillText(p.d.nome, x + 8, y + h / 2 + .5);
      return true;
    }
  }

  /* Movimento della vista geografica */
  const limita = (n, min, max) => Math.max(min, Math.min(max, n));
  const avvolgi = (lon) => ((lon + 180) % 360 + 360) % 360 - 180;
  const fluida = (t) => t * t * (3 - 2 * t);
  const vista = () => ({ lon: lon0, lat: lat0, zoom, sposta, affiancamento });
  let ancora = null, ultimoFotogramma = 0;
  let zoomEsplorato = 1;

  function adotta(v) {
    lon0 = avvolgi(v.lon);
    lat0 = v.lat;
    zoom = v.zoom;
    sposta = v.sposta;
    affiancamento = v.affiancamento;
  }

  function anima(meta, durata, fine) {
    vel = 0;
    ancora = null;
    zoomPreferitoScheda = meta.affiancamento ? meta.zoom : null;
    zoomMeta = meta.zoom;
    spostaMeta = meta.sposta;
    affiancamentoMeta = meta.affiancamento;
    fineLayout = undefined;
    const da = vista();
    ultimoUso = performance.now();
    if (meno()) {
      volo = null;
      misura();
      daRidisegnare = true;
      if (zoomPreferitoScheda !== null) zoomMeta = zoomScheda(zoomPreferitoScheda);
      adotta({ ...meta, zoom: zoomMeta });
      aggiornaProiezione();
      fine?.();
      return;
    }
    volo = { da, meta, inizio: ultimoUso, durata, fine };
  }

  function interrompi() {
    const fine = volo?.fine;
    volo = null;
    ancora = null;
    zoomMeta = zoom;
    spostaMeta = sposta;
    vel = 0;
    ultimoUso = performance.now();
    if (fine) {
      if (affiancamento === affiancamentoMeta) fine();
      else fineLayout = fine;
    }
  }

  // Inversa della proiezione ortografica, per mantenere il punto sotto il puntatore.
  function puntoGeografico(x, y) {
    const u = (x - cx) / R, v = (cy - y) / R;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    if (u * u + v * v > 1) return null;
    const f = lat0 * RAD;
    return {
      lon: lon0 + Math.atan2(u, z * Math.cos(f) - v * Math.sin(f)) / RAD,
      lat: Math.asin(limita(v * Math.cos(f) + z * Math.sin(f), -1, 1)) / RAD,
      x, y,
    };
  }

  function conservaAncora() {
    aggiornaDimensioni();
    let u = (ancora.x - cx) / R, v = (cy - ancora.y) / R;
    const distanza = Math.hypot(u, v);
    if (distanza > .999) { u *= .999 / distanza; v *= .999 / distanza; }
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const direzione = Math.atan2(v, z) / RAD;
    const arco = Math.asin(limita(Math.sin(ancora.lat * RAD) / Math.hypot(v, z), -1, 1)) / RAD;
    const lat1 = avvolgi(arco - direzione), lat2 = avvolgi(180 - arco - direzione);
    const lat = Math.abs(lat1 - lat0) <= Math.abs(lat2 - lat0) ? lat1 : lat2;
    lat0 = limita(lat, -89, 89);
    const f = lat0 * RAD;
    lon0 = avvolgi(ancora.lon - Math.atan2(u, z * Math.cos(f) - v * Math.sin(f)) / RAD);
  }

  function passo(ora) {
    const dt = Math.min(34, ora - (ultimoFotogramma || ora - 16));
    ultimoFotogramma = ora;
    if (volo || affiancamento !== affiancamentoMeta) misura();
    const prima = vista();
    if (affiancamentoMeta && zoomPreferitoScheda !== null) zoomMeta = zoomScheda(zoomPreferitoScheda);
    else if (volo) zoomMeta = volo.meta.zoom;
    let fine;
    if (volo) {
      const frazione = meno() ? 1 : limita((ora - volo.inizio) / volo.durata, 0, 1);
      const { da, meta } = volo;
      if (frazione === 1) {
        adotta({ ...meta, zoom: zoomMeta });
        fine = volo.fine;
        volo = null;
      } else {
        const k = fluida(frazione);
        adotta({
          lon: da.lon + avvolgi(meta.lon - da.lon) * k,
          lat: da.lat + (meta.lat - da.lat) * k,
          zoom: da.zoom * Math.pow(zoomMeta / da.zoom, k),
          sposta: da.sposta + (meta.sposta - da.sposta) * k,
          affiancamento: da.affiancamento + (meta.affiancamento - da.affiancamento) * k,
        });
      }
    } else {
      if (!trascina && Math.abs(vel) > .01) {
        lon0 = avvolgi(lon0 - vel * dt / 16.67);
        vel *= Math.pow(.85, dt / 16.67);
      } else if (!trascina && !puntatore && !inPausa && !meno() && !selezionata && !paeseAttivo && zoom < 1.04 && ora - ultimoUso > 4800) {
        lon0 = avvolgi(lon0 - .0028 * dt);
      }
      const k = meno() ? 1 : 1 - Math.exp(-dt / 85);
      const scarto = spostaMeta - sposta;
      sposta = Math.abs(scarto) <= .0001 ? spostaMeta : sposta + scarto * k;
      const scartoLayout = affiancamentoMeta - affiancamento;
      affiancamento = Math.abs(scartoLayout) <= .001 ? affiancamentoMeta : affiancamento + scartoLayout * k;
      if (Math.abs(zoomMeta - zoom) > .0001) {
        zoom += (zoomMeta - zoom) * k;
        if (Math.abs(zoomMeta - zoom) <= .001) zoom = zoomMeta;
        if (ancora) conservaAncora();
      } else {
        ancora = null;
      }
    }
    if (daRidisegnare || lon0 !== prima.lon || lat0 !== prima.lat || zoom !== prima.zoom || sposta !== prima.sposta || affiancamento !== prima.affiancamento) {
      daRidisegnare = false;
      aggiornaProiezione();
      disegna();
    }
    fine?.();
    if (!volo && affiancamento === affiancamentoMeta && fineLayout) {
      const completa = fineLayout;
      fineLayout = undefined;
      completa();
    }
    fotogramma = requestAnimationFrame(passo);
  }
  fotogramma = requestAnimationFrame(passo);

  function aggiornaSelezione(citta, paese) {
    if (!selezionata && !paeseAttivo) zoomEsplorato = zoom;
    selezionata = citta;
    paeseAttivo = paese;
    livello = 0;
    inquadraturaMarcatori = null;
    disposizione.length = 0;
    marcatori.length = 0;
    rettangoli.length = 0;
    rettangoliPrecedenti.length = 0;
    sopra = null;
    daRidisegnare = true;
  }

  function seleziona(id, fine) {
    const d = perMarcatore.get(id)?.d;
    if (!d) return;
    aggiornaSelezione(id, null);
    const distanza = Math.hypot(avvolgi(d.lon - lon0) * Math.cos(d.lat * RAD), d.lat - lat0);
    const scala = distanza > 38 ? Math.min(zoomEsplorato, 1.7) : zoomEsplorato;
    const fattore = scala > 2.4 ? 1.08 : 1.18;
    const zoomArrivo = schermoAmpio.matches ? 1.08 : limita(scala * fattore, 1.22, ZOOM_MAX);
    anima({
      lon: d.lon,
      lat: limita(d.lat - 5 / zoomArrivo, -89, 89),
      zoom: zoomArrivo,
      sposta: 0,
      affiancamento: 1,
    }, limita(520 + distanza * 3.5, 560, 860), fine);
  }

  function selezionaPaese(codice, punto, centra, fine) {
    aggiornaSelezione(null, codice);
    anima({
      lon: centra ? punto.lon + 12 : lon0,
      lat: centra ? limita(punto.lat - 8, -85, 85) : lat0,
      zoom: 1.055,
      sposta: 0,
      affiancamento: 1,
    }, centra ? 550 : 380, fine);
  }

  function nelPercorso(percorso, x, y) {
    if (!percorso) return false;
    const scala = ctx.getTransform().a;
    return ctx.isPointInPath(percorso, x * scala, y * scala, "evenodd");
  }

  function paeseAlPunto(x, y) {
    const punto = puntoGeografico(x, y);
    if (!punto || !nelPercorso(profiloTerre, x, y)) return;
    const lon = avvolgi(punto.lon), lat = punto.lat;
    for (const paese of paesi.values()) {
      if (!paese.limiti.some(({ ovest, est, sud, nord }) =>
        lat >= sud - 1 && lat <= nord + 1 &&
        (lon >= ovest - 1 && lon <= est + 1 ||
          lon + 360 >= ovest - 1 && lon + 360 <= est + 1 ||
          lon - 360 >= ovest - 1 && lon - 360 <= est + 1))) continue;
      if (nelPercorso(percorsoGeografico(paese.anelli), x, y)) {
        return { codice: paese.codice, nome: paese.nome, punto };
      }
    }
  }

  function torna() {
    if (!selezionata && !paeseAttivo) return;
    aggiornaSelezione(null, null);
    trascina = null;
    anima({ ...vistaIniziale }, 620);
  }

  function vicino(x, y) {
    let migliore = null, distanza = desktop.matches && R / base < 1.5 ? 6 : R / base > 2.7 ? 8 : 10;
    for (const p of marcatori) {
      const scarto = Math.hypot(p.x - x, p.y - y);
      if (scarto < distanza) { distanza = scarto; migliore = p.d; }
    }
    if (migliore) return migliore;
    const riga = rettangoli.find(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    return riga?.p.d ?? null;
  }

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    interrompi();
    puntatore = pos(e);
    daRidisegnare = true;
    trascina = { ...puntatore, x0: puntatore.x, y0: puntatore.y, mosso: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    puntatore = pos(e);
    daRidisegnare = true;
    if (!trascina) return;
    const { x, y } = puntatore;
    if (!trascina.mosso && Math.hypot(x - trascina.x0, y - trascina.y0) < 5) return;
    trascina.mosso = true;
    const k = 74 / R;
    const deltaX = (x - trascina.x) * k;
    lon0 = avvolgi(lon0 - deltaX);
    lat0 = limita(lat0 + (y - trascina.y) * k, -89, 89);
    vel = meno() ? 0 : limita(deltaX * .37, -3, 3);
    trascina.x = x;
    trascina.y = y;
    ultimoUso = performance.now();
  });
  canvas.addEventListener("pointerup", e => {
    if (!trascina || e.button !== 0) return;
    const { x, y } = pos(e);
    const clic = !trascina.mosso && Math.hypot(x - trascina.x0, y - trascina.y0) < 5;
    trascina = null;
    daRidisegnare = true;
    if (clic || performance.now() - ultimoUso > 95) vel = 0;
    ultimoUso = performance.now();
    if (clic) {
      const d = vicino(x, y);
      if (d) opz.onScelta(d.id);
      else if (desktop.matches && opz.onPaese) {
        const paese = paeseAlPunto(x, y);
        if (paese) opz.onPaese(paese);
      }
    }
  });
  canvas.addEventListener("pointercancel", () => { trascina = null; vel = 0; daRidisegnare = true; });
  canvas.addEventListener("pointerleave", () => { puntatore = null; daRidisegnare = true; });

  const zoomMassimo = () => affiancamentoMeta && areaSinistra
    ? Math.min(ZOOM_MAX, areaSinistra.raggio / base)
    : ZOOM_MAX;

  const zoomMinimo = () => affiancamentoMeta && areaSinistra ? Math.min(1, zoomMassimo() * .75) : 1;

  canvas.addEventListener("wheel", e => {
    if (!desktop.matches || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const { x, y } = pos(e);
    const punto = puntoGeografico(x, y);
    if (!punto || !e.cancelable || e.deltaY === 0) return;
    const metaAttuale = volo ? zoom : zoomMeta;
    const pixel = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? Hh : 1);
    const prossimo = limita(metaAttuale * Math.exp(-limita(pixel, -150, 150) * .0024), zoomMinimo(), zoomMassimo());
    if (prossimo === metaAttuale) {
      if (Math.abs(zoom - zoomMeta) > .05) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (volo) interrompi();
    vel = 0;
    ancora = punto;
    zoomPreferitoScheda = null;
    zoomMeta = prossimo;
    if (selezionata) zoomEsplorato = prossimo;
    ultimoUso = performance.now();
  }, { passive: false });

  canvas.addEventListener("keydown", e => {
    const rotazione = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
    const fattore = e.key === "+" || e.key === "=" ? 1.22 : e.key === "-" ? 1 / 1.22 : 1;
    if (!rotazione && fattore === 1) return;
    e.preventDefault();
    if (volo) interrompi();
    vel = 0;
    ultimoUso = performance.now();
    if (rotazione) {
      daRidisegnare = true;
      lon0 = avvolgi(lon0 + rotazione[0] / zoom);
      lat0 = limita(lat0 + rotazione[1] / zoom, -89, 89);
      ancora = null;
    } else {
      zoomPreferitoScheda = null;
      zoomMeta = limita(zoomMeta * fattore, zoomMinimo(), zoomMassimo());
      if (selezionata) zoomEsplorato = zoomMeta;
    }
  });

  return {
    seleziona,
    selezionaPaese,
    torna,
    pausa(b) { inPausa = b; },
    sposta(f, conScheda = false, fine) {
      spostaMeta = f;
      affiancamentoMeta = Number(conScheda);
      if (!conScheda && zoomPreferitoScheda !== null) zoomMeta = zoomPreferitoScheda;
      if (volo) {
        volo.meta.sposta = f;
        volo.meta.affiancamento = affiancamentoMeta;
      }
      fineLayout = fine;
    },
    stato: () => ({
      lon0, lat0, R, cx, cy, zoom, sposta, affiancamento, inMovimento: !!volo,
      anelliTerre: anelliTerre.length, destinazioni: dest.length,
      livelloDettaglio: livello, marcatoriVisibili: marcatori.length, etichetteVisibili: rettangoli.length,
      selezionata, paese: paeseAttivo, sopra,
    }),
    distruggi() {
      cancelAnimationFrame(fotogramma);
      ro.disconnect();
      window.removeEventListener("resize", ridimensiona);
    },
  };
}
