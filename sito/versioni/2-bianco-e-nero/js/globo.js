/* Globo ortografico su Canvas, con terre e confini Natural Earth dal TopoJSON locale. */
function Globo(canvas, opz) {
  const ctx = canvas.getContext("2d");
  const sfondo = document.createElement("canvas");
  const ctxSfondo = sfondo.getContext("2d");
  const RAD = Math.PI / 180;
  const movimento = matchMedia("(prefers-reduced-motion: reduce)");
  const schermoAmpio = matchMedia("(min-width: 861px)");
  const meno = () => movimento.matches;
  const stile = getComputedStyle(document.documentElement);
  const css = n => stile.getPropertyValue(n).trim();
  const carattere = css("--font") || "sans-serif";
  const coloreTesto = css("--testo") || "#111114";
  const coloreTerra = css("--globo-terra") || "#111114";
  const coloreMare = css("--globo-mare") || "#F1F1F4";
  const coloreRiga = css("--globo-riga") || "rgba(17,17,20,.12)";
  const accento = css("--accento") || coloreTesto;
  const limita = (n, min, max) => Math.max(min, Math.min(max, n));
  const avvolgi = lon => ((lon + 180) % 360 + 360) % 360 - 180;
  const vistaIniziale = { lon: 10, lat: 31 };
  const dest = opz.destinazioni;
  const perId = new Map(dest.map(d => [d.id, d]));
  const principali = opz.principali ?? dest;
  const mete = opz.soloCitta == null ? null : [...new Set(opz.soloCitta)].map(id => perId.get(id)).filter(Boolean);
  const posizioni = mete && new Map(mete.map((d, i) => [d.id, i + 1]));
  const paesi = new Map();
  const griglia = creaGriglia();

  let W = 0, Hh = 0, R = 0, cx = 0, cy = 0, scalaTela = 0;
  let lon0 = vistaIniziale.lon, lat0 = vistaIniziale.lat;
  let longitudineProiettata, latitudineProiettata;
  let senoCentro, cosenoCentro, senoMeridiano, cosenoMeridiano;
  let profiloTerre, versioneTerre = -1;
  let versioneProiezione = 0, versioneSfondo = -1, paeseSfondo;
  let anelliTerre = [], coste = [], confini = [], punti = 0;
  let selezionata = null, paeseAttivo = null, paeseAlTocco = null, paeseSotto = null, sopra = null;
  let zoom = 1, zoomMeta = 1, sposta = 0, spostaMeta = 0;
  let WColonna = 0, raggioRiposo = 0, raggioScheda = 0, raggioIntero = 0;
  let vel = 0, trascina = null, puntatore = null, ultimoUso = performance.now(), ultimoFotogramma = 0;
  let attivazione = null;
  let volo = null, inPausa = false, fotogramma;
  let daRidisegnare = true, rettangoli = [], marcatoriVisibili = [];

  /* L'area della Home e la colonna sinistra sono misurate dal layout CSS. */
  function misura() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (W !== r.width || Hh !== r.height || dpr !== scalaTela) {
      W = r.width;
      Hh = r.height;
      scalaTela = dpr;
      canvas.width = sfondo.width = Math.round(W * dpr);
      canvas.height = sfondo.height = Math.round(Hh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctxSfondo.setTransform(dpr, 0, 0, dpr, 0, 0);
      versioneSfondo = -1;
    }
    const colonna = opz.colonna?.getBoundingClientRect();
    WColonna = colonna?.width || W;
    const diametroMassimo = opz.colonna && schermoAmpio.matches ? Math.min(Hh, W, innerWidth * .46, 560) : Math.min(W, Hh);
    raggioRiposo = opz.colonna ? Math.min(diametroMassimo, 450) / 2 : diametroMassimo * (opz.intero ? .487 : .46);
    raggioScheda = Math.min(diametroMassimo, WColonna) / 2;
    raggioIntero = diametroMassimo / 2;
    daRidisegnare = true;
  }

  function aggiornaDimensioni() {
    const affianca = opz.colonna && schermoAmpio.matches ? limita(-sposta, 0, 1) : 0;
    const guida = affianca && opz.inquadratura?.getBoundingClientRect();
    let x = WColonna / 2, y = Hh / 2, raggioMeta = raggioScheda;
    if (guida?.width) {
      const tela = canvas.getBoundingClientRect();
      x = guida.left - tela.left + guida.width / 2;
      y = guida.top - tela.top + guida.height / 2;
      raggioMeta = Math.min(guida.width, guida.height) / 2;
    }
    cx = W / 2 + (opz.colonna ? (x - W / 2) * affianca : sposta * W);
    cy = Hh / 2 + (y - Hh / 2) * affianca;
    const raggio = raggioRiposo * zoom * (1 - affianca) + raggioMeta * affianca;
    R = Math.max(0, opz.intero ? Math.min(raggio, raggioIntero, cx, W - cx, cy, Hh - cy) - .5 : raggio);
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
    opz.onPaese && !mete ? leggiGeografia("codici-paesi.json").catch(() => ({})) : {},
  ]).then(([topo, codici]) => {
    const archi = decodificaArchi(topo);
    punti = archi.reduce((totale, arco) => totale + arco.length, 0);
    const indici = oggetto => new Set(oggetto.geometries
      .flatMap(g => g.arcs.flat(Infinity)).map(i => i < 0 ? ~i : i));
    const terra = indici(topo.objects.land);
    anelliTerre = topo.objects.land.geometries.flatMap(g => anelliDi(g, archi));
    const catalogoPaesi = new Map();
    for (const d of dest) {
      const voce = catalogoPaesi.get(d.codicePaese);
      if (voce) voce.totale++;
      else catalogoPaesi.set(d.codicePaese, { nome: d.paese, totale: 1 });
    }
    for (const g of topo.objects.countries.geometries) {
      const codice = codici[g.id ?? g.properties.name];
      const voce = catalogoPaesi.get(codice);
      if (!voce) continue;
      const anelli = anelliDi(g, archi);
      if (paesi.has(codice)) paesi.get(codice).anelli.push(...anelli);
      else paesi.set(codice, { ...voce, codice, anelli });
    }
    for (const paese of paesi.values()) {
      paese.limiti = paese.anelli.map(({ vertici }) => limitiGeografici(vertici));
    }
    coste = [...terra].map(i => archi[i]);
    confini = [...indici(topo.objects.countries)].filter(i => !terra.has(i)).map(i => archi[i]);
    versioneTerre = versioneSfondo = -1;
    daRidisegnare = true;
    canvas.dataset.terre = "caricate";
    canvas.dataset.confini = "caricati";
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

  function tracciatoTerre() {
    if (versioneTerre !== versioneProiezione) {
      profiloTerre = percorsoGeografico(anelliTerre);
      versioneTerre = versioneProiezione;
    }
    return profiloTerre;
  }

  function disegnaTerre(ctx) {
    const luce = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    luce.addColorStop(0, accentuato(coloreTerra, .14));
    luce.addColorStop(.62, accentuato(coloreTerra, .20));
    luce.addColorStop(1, accentuato(coloreTerra, .15));
    ctx.fillStyle = luce;
    ctx.fill(tracciatoTerre(), "evenodd");
  }

  function disegna(ora) {
    ctx.clearRect(0, 0, W, Hh);
    if (!R) return;
    const evidenziato = paesi.get(paeseSotto?.codice ?? paeseAlTocco?.codice ?? paeseAttivo);
    if (versioneSfondo !== versioneProiezione || paeseSfondo !== evidenziato) {
      disegnaSfondo(ctxSfondo, evidenziato);
      versioneSfondo = versioneProiezione;
      paeseSfondo = evidenziato;
    }
    ctx.drawImage(sfondo, 0, 0, W, Hh);
    disegnaDestinazioni(ora);
    const indica = paeseSotto ?? paeseAlTocco;
    if (indica) etichettaPaese(indica);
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
      ctx.fillStyle = accentuato(coloreTerra, .34);
      ctx.fill(percorsoPaese(evidenziato), "evenodd");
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

  function accentuato(colore, alfa) {
    return colore.startsWith("#") && colore.length === 7
      ? colore + Math.round(alfa * 255).toString(16).padStart(2, "0") : colore;
  }

  function inquadraturaMete(prima) {
    const direzione = ({ lon, lat }) => [
      Math.cos(lat * RAD) * Math.cos(lon * RAD),
      Math.cos(lat * RAD) * Math.sin(lon * RAD),
      Math.sin(lat * RAD)
    ];
    const unitaria = v => {
      const norma = Math.hypot(...v);
      return norma > 1e-10 ? v.map(x => x / norma) : null;
    };
    const vettori = mete.map(direzione);
    const centro = direzione(prima);
    const profondita = v => Math.min(...vettori.map(([x, y, z]) => x * v[0] + y * v[1] + z * v[2]));
    const margine = .10;
    if (profondita(centro) >= margine) return [prima.lon, prima.lat];

    // La calotta più piccola che contiene le mete tocca al massimo tre punti.
    let migliore = null, miglioreProfondita = 1e-10;
    function valuta(v) {
      const asse = unitaria(v);
      if (!asse) return;
      const p = profondita(asse);
      if (p > miglioreProfondita) { migliore = asse; miglioreProfondita = p; }
    }
    for (const [i, a] of vettori.entries()) {
      valuta(a);
      for (let j = i + 1; j < vettori.length; j++) {
        const b = vettori[j];
        valuta(a.map((x, k) => x + b[k]));
        const [x, y, z] = a.map((v, k) => v - b[k]);
        for (const c of vettori.slice(j + 1)) {
          const [u, v, w] = a.map((p, k) => p - c[k]);
          const normale = [y * w - z * v, z * u - x * w, x * v - y * u];
          valuta(normale);
          valuta(normale.map(n => -n));
        }
      }
    }
    if (!migliore) return [prima.lon, prima.lat];

    // Sposta il centro del minimo necessario per vedere tutte le mete.
    const soglia = Math.min(margine, miglioreProfondita / 2);
    let da = 0, a = 1, asse = migliore;
    for (let i = 0; i < 14; i++) {
      const t = (da + a) / 2;
      const tentativo = unitaria(centro.map((v, k) => v * (1 - t) + migliore[k] * t));
      if (profondita(tentativo) >= soglia) { a = t; asse = tentativo; }
      else da = t;
    }
    const [x, y, z] = asse;
    return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
  }

  function separaPunti(marcatori) {
    const disposti = [];
    for (const punto of marcatori) {
      const urto = (x, y) => disposti.find(p => Math.hypot(p.x - x, p.y - y) < p.r + punto.r + 2);
      const vicino = urto(punto.x, punto.y);
      if (vicino) {
        const direzione = Math.atan2(punto.y - vicino.y, punto.x - vicino.x);
        cercaPosizione: for (const distanza of [6, 12, 18, 24]) {
          for (const lato of [0, -1, 1, -2, 2, -3, 3, 4]) {
            const angolo = direzione + lato * Math.PI / 4;
            const x = punto.x + distanza * Math.cos(angolo), y = punto.y + distanza * Math.sin(angolo);
            if (Math.hypot(x - cx, y - cy) > R || urto(x, y)) continue;
            punto.x = x;
            punto.y = y;
            break cercaPosizione;
          }
        }
      }
      disposti.push(punto);
    }
  }
  function disegnaDestinazioni(ora) {
    rettangoli = [];
    const scelte = mete ?? (selezionata ? [perId.get(selezionata)] : paeseAttivo ? [] : principali);
    const evidenza = d => d.id === selezionata ? 2 : d.id === sopra ? 1 : 0;
    const ordine = scelte.slice().sort((a, b) => evidenza(b) - evidenza(a));
    marcatoriVisibili = ordine.flatMap(d => {
      const [x, y, visibile, profondita] = proiettaVertice(verticiCitta.get(d.id));
      if (!visibile || (!mete && profondita < .08)) return [];
      const sel = d.id === selezionata, hov = d.id === sopra;
      return [{ d, x, y, sel, r: sel ? 7 : hov ? 5.5 : mete ? 3.7 : 2.5 }];
    });
    if (mete) separaPunti(marcatoriVisibili);
    for (const { x, y, sel, r } of marcatoriVisibili.slice().reverse()) {
      if (sel) {
        ctx.beginPath();
        const pulsazione = meno() ? 0 : (Math.sin(ora / 420) + 1) / 2;
        ctx.arc(x, y, opz.evidenzaLaterale ? 14 + pulsazione * 6 : 11, 0, Math.PI * 2);
        ctx.fillStyle = accentuato(accento, opz.evidenzaLaterale ? .12 : .16);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = sel ? accento : "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = sel ? 2.2 : 1.5;
      ctx.strokeStyle = opz.evidenzaLaterale && sel ? "#FFFFFF" : accento;
      ctx.stroke();
    }
    const ingombri = mete && marcatoriVisibili.map(({ x, y, r }) => {
      const lato = r + 1;
      return [x - lato, y - lato, 2 * lato, 2 * lato];
    });
    for (const { d, x, y, sel } of marcatoriVisibili) {
      const posizione = posizioni && !sel ? posizioni.get(d.id) : null;
      etichetta(d, x, y, sel, sel || d.id === sopra, posizione, ingombri);
    }
  }

  function siSovrappone(lx, ly, w, h, [rx, ry, rw, rh]) {
    return lx < rx + rw + 4 && lx + w + 4 > rx && ly < ry + rh + 2 && ly + h + 2 > ry;
  }
  function collocaEtichetta(x, y, w, h, laterale, marcatori) {
    if (w + 4 > W || h + 4 > Hh) return null;
    const lati = [x + 12, x - 14 - w];
    if (laterale) lati.reverse();
    const passo = h + 3;
    for (const offset of [0, -passo, passo, -2 * passo, 2 * passo]) {
      const ly = Math.max(2, Math.min(y - h / 2 + offset, Hh - h - 2));
      for (const lato of lati) {
        const lx = Math.max(2, Math.min(lato, W - w - 2));
        if (rettangoli.some(r => siSovrappone(lx, ly, w, h, r))) continue;
        if (!marcatori.some(r => siSovrappone(lx, ly, w, h, r))) return [lx, ly];
      }
    }
    return null;
  }
  function etichetta(d, x, y, forte, obbligata, posizione, marcatori) {
    let testo = d.nome;
    const compatta = !obbligata;
    ctx.font = (forte ? "700 " : "600 ") + (compatta ? "10px " : "13px ") + carattere;
    const laterale = forte && opz.evidenzaLaterale;
    const margine = compatta ? 6 : laterale ? 10 : 8, h = compatta ? 18 : laterale ? 26 : 24;
    if (posizione) testo = posizione + " " + testo;
    let w = ctx.measureText(testo).width + 2 * margine;
    let ly = limita(y - h / 2, 2, Hh - h - 2);
    let lx = laterale || x + 12 + w > W ? x - 14 - w : x + 12;
    lx = Math.max(2, Math.min(lx, W - w - 2));
    if (mete) {
      if (forte) w = Math.min(w, W - 4);
      let posto = collocaEtichetta(x, y, w, h, laterale, marcatori);
      if (!posto && posizione) {
        testo = String(posizione);
        w = ctx.measureText(testo).width + 2 * margine;
        posto = collocaEtichetta(x, y, w, h, laterale, marcatori);
      }
      if (!posto) return;
      [lx, ly] = posto;
    } else if (!obbligata && rettangoli.some(r => siSovrappone(lx, ly, w, h, r))) {
      return; // Sulla Home resta il punto quando manca spazio per l'etichetta.
    }
    rettangoli.push([lx, ly, w, h, d]);
    pillola(testo, lx, ly, w, h, margine, forte);
  }

  function etichettaPaese({ nome, totale, x, y }) {
    const testo = `${nome} · ${totale} città`;
    ctx.font = "600 13px " + carattere;
    const w = Math.min(ctx.measureText(testo).width + 16, W - 4), h = 24;
    const lx = x + w + 14 <= W ? x + 12 : Math.max(2, x - w - 12);
    const ly = limita(y + 14, 2, Hh - h - 2);
    pillola(testo, lx, ly, w, h, 8);
  }

  function pillola(testo, x, y, w, h, margine, forte) {
    if (w <= 2 * margine) return;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fillStyle = forte ? coloreTesto : "rgba(255,255,255,.94)";
    ctx.fill();
    if (!forte) {
      ctx.strokeStyle = "rgba(17,17,20,.12)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = forte ? "#FFFFFF" : coloreTesto;
    ctx.textBaseline = "middle";
    ctx.fillText(testo, x + margine, y + h / 2 + .5, w - 2 * margine);
  }

  // Inversa della proiezione ortografica, per mantenere il punto sotto il puntatore.
  function puntoGeografico(x, y) {
    if (!R) return null;
    const u = (x - cx) / R, v = (cy - y) / R;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    if (u * u + v * v > 1) return null;
    const f = lat0 * RAD;
    return {
      lon: lon0 + Math.atan2(u, z * Math.cos(f) - v * Math.sin(f)) / RAD,
      lat: Math.asin(limita(v * Math.cos(f) + z * Math.sin(f), -1, 1)) / RAD,
    };
  }

  function nelPercorso(percorso, x, y) {
    return ctx.isPointInPath(percorso, x * scalaTela, y * scalaTela, "evenodd");
  }

  function paeseAlPunto(x, y) {
    const punto = puntoGeografico(x, y);
    if (!punto || !paesi.size || !nelPercorso(tracciatoTerre(), x, y)) return null;
    const lon = avvolgi(punto.lon), lat = punto.lat;
    for (const paese of paesi.values()) {
      if (!paese.limiti.some(({ ovest, est, sud, nord }) =>
        lat >= sud - 1 && lat <= nord + 1 &&
        (lon >= ovest - 1 && lon <= est + 1 ||
          lon + 360 >= ovest - 1 && lon + 360 <= est + 1 ||
          lon - 360 >= ovest - 1 && lon - 360 <= est + 1))) continue;
      if (nelPercorso(percorsoPaese(paese), x, y)) {
        return { codice: paese.codice, nome: paese.nome, totale: paese.totale, x, y };
      }
    }
  }

  function percorsoPaese(paese) {
    if (paese.versione !== versioneProiezione) {
      paese.percorso = percorsoGeografico(paese.anelli);
      paese.versione = versioneProiezione;
    }
    return paese.percorso;
  }

  const verticiCitta = new Map(dest.map(d => [d.id, creaVertice(d.lon, d.lat)]));
  const ro = new ResizeObserver(misura);
  ro.observe(canvas);
  if (opz.colonna) ro.observe(opz.colonna);
  window.addEventListener("resize", misura);
  document.fonts.ready.then(() => { daRidisegnare = true; });
  misura();

  function sorvolo() {
    const d = puntatore && !trascina?.mosso && opz.onScelta ? vicino(puntatore.x, puntatore.y) : null;
    if (sopra !== (d?.id ?? null)) {
      sopra = d?.id ?? null;
      opz.onPassaggio?.(d);
    }
    paeseSotto = !d && puntatore && !trascina?.mosso ? paeseAlPunto(puntatore.x, puntatore.y) : null;
    canvas.style.cursor = d || paeseSotto ? "pointer" : "";
  }

  function passo(ora) {
    const dt = Math.min(34, ora - (ultimoFotogramma || ora - 16));
    ultimoFotogramma = ora;
    if (volo) {
      const quota = meno() ? 1 : limita((ora - volo.inizio) / volo.durata, 0, 1);
      const k = quota * quota * (3 - 2 * quota);
      lon0 = avvolgi(volo.da.lon + avvolgi(volo.a.lon - volo.da.lon) * k);
      lat0 = volo.da.lat + (volo.a.lat - volo.da.lat) * k;
      if (quota === 1) volo = null;
    } else if (!trascina && Math.abs(vel) > .01) {
      lon0 = avvolgi(lon0 - vel * dt / 16.67);
      vel *= Math.pow(.85, dt / 16.67);
    } else if (!trascina && !puntatore && !inPausa && !meno() && !selezionata && !paeseAttivo && !paeseAlTocco && ora - ultimoUso > 4800) {
      lon0 = avvolgi(lon0 - .0028 * dt);
    }
    const k = meno() ? 1 : 1 - Math.exp(-dt / 100);
    sposta = Math.abs(spostaMeta - sposta) < .001 ? spostaMeta : sposta + (spostaMeta - sposta) * k;
    zoom = Math.abs(zoomMeta - zoom) < .001 ? zoomMeta : zoom + (zoomMeta - zoom) * k;
    const versione = versioneProiezione;
    aggiornaProiezione();
    if (daRidisegnare || versione !== versioneProiezione || (opz.evidenzaLaterale && selezionata && !meno())) {
      daRidisegnare = false;
      sorvolo();
      disegna(ora);
    }
    fotogramma = requestAnimationFrame(passo);
  }
  fotogramma = requestAnimationFrame(passo);

  function anima(a, durata) {
    vel = 0;
    ultimoUso = performance.now();
    volo = { da: { lon: lon0, lat: lat0 }, a, inizio: ultimoUso, durata };
  }

  function vaiA(id) {
    const d = perId.get(id);
    if (!d || (posizioni && !posizioni.has(id))) return;
    const [lon, lat] = mete ? inquadraturaMete(d) : [d.lon, limita(d.lat - 5, -89, 89)];
    anima({ lon, lat }, mete ? 1100 : 560);
  }

  function seleziona(id) {
    if (id != null && (!perId.has(id) || (posizioni && !posizioni.has(id)))) return;
    selezionata = id;
    paeseAttivo = paeseAlTocco = null;
    zoomMeta = 1;
    if (id) vaiA(id);
    else anima(vistaIniziale, 620);
    daRidisegnare = true;
  }

  function selezionaPaese(codice) {
    selezionata = paeseAlTocco = null;
    paeseAttivo = codice;
    volo = null;
    zoomMeta = 1;
    daRidisegnare = true;
  }

  function vicino(x, y) {
    let d = null, distanza = 6;
    for (const p of marcatoriVisibili) {
      const scarto = Math.hypot(p.x - x, p.y - y);
      if (scarto < distanza) { distanza = scarto; d = p.d; }
    }
    return d ?? rettangoli.find(([rx, ry, w, h]) => x >= rx && x <= rx + w && y >= ry && y <= ry + h)?.[4] ?? null;
  }

  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener("pointerdown", e => {
    if (e.button !== 0 || trascina) return;
    attivazione = null;
    const { x, y } = pos(e);
    if (Math.hypot(x - cx, y - cy) > R && !vicino(x, y)) return;
    volo = null;
    vel = 0;
    ultimoUso = performance.now();
    trascina = { x, y, x0: x, y0: y, id: e.pointerId, mosso: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    const { x, y } = pos(e);
    puntatore = e.pointerType === "touch" ? null : { x, y };
    if (puntatore) paeseAlTocco = null;
    daRidisegnare = true;
    if (!trascina || trascina.id !== e.pointerId) return;
    if (!trascina.mosso && Math.hypot(x - trascina.x0, y - trascina.y0) < 5) return;
    trascina.mosso = true;
    paeseAlTocco = null;
    const k = 74 / Math.max(R, 1);
    const deltaX = (x - trascina.x) * k;
    lon0 = avvolgi(lon0 - deltaX);
    lat0 = limita(lat0 + (y - trascina.y) * k, -89, 89);
    vel = meno() ? 0 : limita(deltaX * .37, -3, 3);
    trascina.x = x;
    trascina.y = y;
    ultimoUso = performance.now();
  });
  canvas.addEventListener("pointerup", e => {
    if (!trascina || trascina.id !== e.pointerId) return;
    const { x, y } = pos(e);
    const clic = !trascina.mosso && Math.hypot(x - trascina.x0, y - trascina.y0) < 5;
    trascina = null;
    daRidisegnare = true;
    if (clic || performance.now() - ultimoUso > 95) vel = 0;
    ultimoUso = performance.now();
    // Attendi il click del browser prima di aprire un pannello sotto il dito.
    if (clic) attivazione = { x, y, tocco: e.pointerType === "touch" };
  });
  canvas.addEventListener("click", () => {
    if (!attivazione) return;
    const { x, y, tocco } = attivazione;
    attivazione = null;
    const d = opz.onScelta && vicino(x, y);
    if (d) { opz.onScelta(d.id, "globo"); return; }
    const paese = paeseAlPunto(x, y);
    if (tocco && paeseAlTocco?.codice !== paese?.codice) {
      paeseAlTocco = paese;
      daRidisegnare = true;
      return;
    }
    paeseAlTocco = null;
    if (paese) opz.onPaese?.(paese);
  });
  canvas.addEventListener("pointercancel", () => { trascina = puntatore = attivazione = null; vel = 0; daRidisegnare = true; });
  canvas.addEventListener("pointerleave", () => { puntatore = null; daRidisegnare = true; });

  function cambiaZoom(fattore) {
    if (!opz.colonna || spostaMeta || !raggioRiposo) return false;
    const prossimo = limita(zoomMeta * fattore, .75, raggioIntero / raggioRiposo);
    if (prossimo === zoomMeta) return false;
    zoomMeta = prossimo;
    ultimoUso = performance.now();
    return true;
  }
  canvas.addEventListener("wheel", e => {
    const { x, y } = pos(e);
    if (e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !puntoGeografico(x, y)) return;
    const pixel = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? Hh : 1);
    if (cambiaZoom(Math.exp(-limita(pixel, -150, 150) * .0024))) e.preventDefault();
  }, { passive: false });
  canvas.addEventListener("keydown", e => {
    const rotazione = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
    if (!rotazione) {
      const fattore = e.key === "+" || e.key === "=" ? 1.22 : e.key === "-" ? 1 / 1.22 : 1;
      if (fattore !== 1 && cambiaZoom(fattore)) e.preventDefault();
      return;
    }
    e.preventDefault();
    volo = paeseAlTocco = null;
    vel = 0;
    ultimoUso = performance.now();
    lon0 = avvolgi(lon0 + rotazione[0] / zoom);
    lat0 = limita(lat0 + rotazione[1] / zoom, -89, 89);
  });

  return {
    vaiA,
    seleziona,
    selezionaPaese,
    pausa(b) { inPausa = b; },
    sposta(f) { spostaMeta = f; },
    stato: () => ({ lon0, lat0, R, cx, cy, punti, selezionata, paese: paeseAttivo, paeseSotto: (paeseSotto ?? paeseAlTocco)?.codice ?? null }),
    distruggi() {
      cancelAnimationFrame(fotogramma);
      ro.disconnect();
      window.removeEventListener("resize", misura);
    }
  };
}
