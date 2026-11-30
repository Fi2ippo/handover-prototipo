/* Globo ortografico su Canvas, con terre e confini Natural Earth dal TopoJSON locale. */
function posizioneSole(data = new Date()) {
  const inizioAnno = Date.UTC(data.getUTCFullYear(), 0, 1);
  const giorni = (data.getTime() - inizioAnno) / 86400000;
  const fase = 2 * Math.PI * (giorni - .5) / 365.2422;
  const equazione = 229.18 * (.000075 + .001868 * Math.cos(fase) - .032077 * Math.sin(fase)
    - .014615 * Math.cos(2 * fase) - .040849 * Math.sin(2 * fase));
  return { lat: -23.44 * Math.cos(2 * Math.PI * (giorni + 10) / 365.2422),
    lon: 180 - (giorni % 1 * 1440 + equazione) / 4 };
}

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
  const vicinoMappa = opz.vicino;
  const giorno = opz.giorno || Boolean(vicinoMappa);
  const coloreTesto = giorno ? "#0F1E3A" : css("--testo") || "#111114";
  const coloreTerra = giorno ? "#6E8A48" : css("--globo-terra") || "#111114";
  const coloreMare = giorno ? "#1E5CAA" : css("--globo-mare") || "#F1F1F4";
  const coloreRiga = css("--globo-riga") || "rgba(17,17,20,.12)";
  const accento = giorno ? "#FF7A1A" : css("--accento") || coloreTesto;
  const limita = (n, min, max) => Math.max(min, Math.min(max, n));
  const avvolgi = lon => ((lon + 180) % 360 + 360) % 360 - 180;
  const vistaIniziale = vicinoMappa?.centro ?? opz.centro ?? { lon: 10, lat: 31 };
  const dest = opz.destinazioni;
  const perId = new Map(dest.map(d => [d.id, d]));
  const principali = opz.principali ?? dest;
  const mete = opz.soloCitta == null ? null : [...new Set(opz.soloCitta)].map(id => perId.get(id)).filter(Boolean);
  const posizioni = mete && new Map(mete.map((d, i) => [d.id, i + 1]));
  const paesi = new Map();
  const griglia = giorno ? [] : creaGriglia();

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
  let configurazione, camera, viaggio, ultimaLuce;
  let inquadratura = { scala: 3, x: .68, y: .47 };

  /* L'area della Home e la colonna sinistra sono misurate dal layout CSS. */
  function misura() {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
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
    raggioRiposo = opz.colonna ? Math.min(diametroMassimo, 450) / 2 : diametroMassimo * (opz.intero && !giorno ? .487 : .46);
    raggioScheda = Math.min(diametroMassimo, WColonna) / 2;
    raggioIntero = diametroMassimo / 2;
    if (vicinoMappa && configurazione && W && Hh) inquadra(configurazione, false);
    daRidisegnare = true;
    richiediMappa();
  }

  function aggiornaDimensioni() {
    if (vicinoMappa) {
      cx = W * inquadratura.x;
      cy = Hh * inquadratura.y;
      R = Hh * inquadratura.scala;
      return;
    }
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
    vicinoMappa || (opz.onPaese && !mete) ? leggiGeografia("codici-paesi.json").catch(() => ({})) : {},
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
    richiediMappa();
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
    if (giorno) {
      const luce = ctx.createLinearGradient(0, 0, 0, Hh || 1);
      luce.addColorStop(0, coloreTerra);
      luce.addColorStop(.65, "#566F39");
      luce.addColorStop(1, "#476730");
      ctx.fillStyle = luce;
      ctx.fill(tracciatoTerre(), "evenodd");
      return;
    }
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
    const evidenziato = paesi.get(vicinoMappa ? configurazione?.paese : paeseSotto?.codice ?? paeseAlTocco?.codice ?? paeseAttivo);
    if (versioneSfondo !== versioneProiezione || paeseSfondo !== evidenziato) {
      disegnaSfondo(ctxSfondo, evidenziato);
      versioneSfondo = versioneProiezione;
      paeseSfondo = evidenziato;
    }
    ctx.drawImage(sfondo, 0, 0, W, Hh);
    if (vicinoMappa) { disegnaMappa(); return; }
    disegnaDestinazioni(ora);
    const indica = paeseSotto ?? paeseAlTocco;
    if (indica) etichettaPaese(indica);
  }

  /* ——— Terra vera: texture equirettangolare proiettata pixel per pixel ——— */
  const texture = { pronta: false, dati: null, L: 0, A: 0, tela: null, pixel: null, cache: null };
  if (giorno && !vicinoMappa) {
    const img = new Image();
    img.onload = () => {
      const t = document.createElement("canvas");
      t.width = img.naturalWidth; t.height = img.naturalHeight;
      const c = t.getContext("2d", { willReadFrequently: true });
      c.drawImage(img, 0, 0);
      texture.dati = new Uint32Array(c.getImageData(0, 0, t.width, t.height).data.buffer);
      texture.L = t.width; texture.A = t.height; texture.pronta = true;
      versioneSfondo = -1; daRidisegnare = true;
    };
    img.src = opz.texture || "img/mondo/terra-giorno.jpg";
  }

  function disegnaTexture(ctx) {
    const D = Math.min(1024, Math.round(2 * R * scalaTela));
    if (D < 8) return;
    const chiave = D + "|" + lat0.toFixed(3);
    if (!texture.cache || texture.cache.chiave !== chiave) {
      // per ogni pixel: riga della texture, longitudine relativa e luce del bordo (cambiano solo con zoom e latitudine)
      const riga = new Int32Array(D * D), lonRel = new Float32Array(D * D), luce = new Uint8Array(D * D);
      const sc = Math.sin(lat0 * RAD), cc = Math.cos(lat0 * RAD), meta = D / 2;
      for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) {
        const k = j * D + i, X = (i + .5 - meta) / meta, Y = -(j + .5 - meta) / meta, q = X * X + Y * Y;
        if (q > 1) { riga[k] = -1; continue; }
        const Z = Math.sqrt(1 - q), vz = cc * Y + sc * Z, eq = -sc * Y + cc * Z;
        riga[k] = Math.min(texture.A - 1, Math.max(0, Math.floor((.5 - Math.asin(vz) / Math.PI) * texture.A))) * texture.L;
        lonRel[k] = Math.atan2(X, eq);
        luce[k] = Math.round(255 * (.72 + .28 * Math.pow(Z, .6)));
      }
      const tela = document.createElement("canvas"); tela.width = tela.height = D;
      const c = tela.getContext("2d");
      const immagine = c.createImageData(D, D);
      texture.cache = { chiave, D, riga, lonRel, luce, tela, c, immagine, pixel: new Uint32Array(immagine.data.buffer) };
    }
    const { riga, lonRel, luce, tela, c, immagine, pixel } = texture.cache;
    const L = texture.L, dati = texture.dati, offset = lon0 * RAD, due = 2 * Math.PI;
    for (let k = 0; k < pixel.length; k++) {
      const r = riga[k];
      if (r < 0) { pixel[k] = 0; continue; }
      let u = (lonRel[k] + offset) / due + .5; u -= Math.floor(u);
      const p = dati[r + Math.min(L - 1, (u * L) | 0)], f = luce[k];
      pixel[k] = (p & 0xff000000) | (((p >>> 16 & 255) * f >> 8) << 16) | (((p >>> 8 & 255) * f >> 8) << 8) | ((p & 255) * f >> 8);
    }
    c.putImageData(immagine, 0, 0);
    ctx.drawImage(tela, cx - R, cy - R, 2 * R, 2 * R);
  }

  function disegnaSfondo(ctx, evidenziato) {
    ctx.clearRect(0, 0, W, Hh);

    if (giorno && !vicinoMappa) {
      const atmosfera = ctx.createRadialGradient(cx, cy, R * .93, cx, cy, R * 1.075);
      atmosfera.addColorStop(0, "rgba(165,220,255,.32)");
      atmosfera.addColorStop(.54, "rgba(165,220,255,.28)");
      atmosfera.addColorStop(1, "rgba(165,220,255,0)");
      ctx.fillStyle = atmosfera;
      ctx.fillRect(0, 0, W, Hh);
    }

    // Sfera
    const gr = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    gr.addColorStop(0, giorno ? (vicinoMappa ? coloreMare : "#3276BE") : "#FFFFFF");
    gr.addColorStop(1, giorno && !vicinoMappa ? "#133967" : coloreMare);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = coloreRiga; ctx.stroke();
    const conTexture = giorno && !vicinoMappa && texture.pronta;
    if (conTexture) disegnaTexture(ctx); else disegnaTerre(ctx);
    if (evidenziato) {
      ctx.fillStyle = giorno ? (vicinoMappa ? "#B49A5A" : conTexture ? "rgba(255,190,120,.35)" : "#899952") : accentuato(coloreTerra, .34);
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
    ctx.globalAlpha = conTexture ? .18 : anelliTerre.length ? .5 : 1;
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (coste.length) {
      if (!conTexture) tracciaArchi(ctx, coste, giorno ? "#B7D0D5" : coloreTerra, giorno ? .35 : .16, .8);
      tracciaArchi(ctx, confini, "#FFFFFF", conTexture ? .22 : giorno ? .45 : .90, .8);
    }
    if (giorno && !vicinoMappa) disegnaNotte(ctx);
  }

  function disegnaNotte(ctx) {
    const sole = posizioneSole();
    const [x, y, , profondita] = proiettaVertice(creaVertice(sole.lon, sole.lat));
    const direzione = Math.atan2(y - cy, x - cx);
    const lontano = 4 * (R + W + Hh);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    // la forma della notte è disegnata lontano e riportata qui come ombra sfocata:
    // il terminatore diventa una sfumatura morbida, come il crepuscolo vero
    ctx.shadowColor = "rgba(2,10,29,.8)";
    const scala = ctx.getTransform().a || 1;
    ctx.shadowBlur = R * .16 * scala;
    ctx.shadowOffsetX = -lontano * scala;
    ctx.translate(cx + lontano, cy);
    ctx.rotate(direzione);
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.2, -Math.PI / 2, -3 * Math.PI / 2, true);
    ctx.lineTo(0, R);
    if (Math.abs(profondita) < .001) ctx.lineTo(0, -R);
    else ctx.ellipse(0, 0, R * Math.abs(profondita), R, 0, Math.PI / 2, 3 * Math.PI / 2, profondita < 0);
    ctx.lineTo(0, -R * 1.2);
    ctx.closePath();
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.restore();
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

  function inquadra(config, anima = true) {
    const { partenza, mete = [], riferimenti = [], centro, includiPartenza = true, zoom: scalaMassima = 3.4 } = config;
    const luoghi = [includiPartenza ? partenza : null, ...mete.map(m => m.citta), ...riferimenti].filter(Boolean);
    const posizione = centro ? [centro.lon, centro.lat] : centroComune(luoghi);
    if (!posizione) return;
    const [lon, lat] = posizione;
    const mobile = W <= 760;
    const [x, y] = mobile ? (centro ? [.41, .51] : [.5, .45]) : (config.ancora ?? [.74, .44]);
    const limiti = mobile ? [.12, .84, .19, .73] : [.46, .93, .14, .73];
    const senoLat = Math.sin(lat * RAD), cosenoLat = Math.cos(lat * RAD);
    let scala = scalaMassima;
    for (const punto of (config.fisso ? [] : luoghi)) {
      const delta = (punto.lon - lon) * RAD, phi = punto.lat * RAD;
      const u = Math.cos(phi) * Math.sin(delta);
      const v = senoLat * Math.cos(phi) * Math.cos(delta) - cosenoLat * Math.sin(phi);
      if (senoLat * Math.sin(phi) + cosenoLat * Math.cos(phi) * Math.cos(delta) <= 0) continue;
      if (Math.abs(u) > 1e-7) scala = Math.min(scala, W / Math.max(Hh, 1) * ((u > 0 ? limiti[1] : limiti[0]) - x) / u);
      if (Math.abs(v) > 1e-7) scala = Math.min(scala, ((v > 0 ? limiti[3] : limiti[2]) - y) / v);
    }
    configurazione = config;
    const nuova = { lon, lat, scala: Math.max(.19, scala), x, y };
    if (camera && anima && !meno() && W && Hh) {
      viaggio = { da: { lon: lon0, lat: lat0, ...inquadratura }, a: nuova, inizio: performance.now() };
    } else {
      viaggio = null;
      applicaCamera(nuova);
    }
    camera = nuova;
    daRidisegnare = true;
    richiediMappa();
  }

  function centroComune(luoghi) {
    if (!luoghi.length) return null;
    const vertici = luoghi.map(d => creaVertice(d.lon, d.lat));
    const [vx, vy, vz] = vertici.reduce(([x, y, z], v) => [x + v.vx, y + v.vy, z + v.vz], [0, 0, 0]);
    return inquadraturaMete({
      lon: Math.atan2(vy, vx) / RAD, lat: Math.atan2(vz, Math.hypot(vx, vy)) / RAD,
    }, luoghi);
  }

  function applicaCamera({ lon, lat, scala, x, y }) {
    lon0 = avvolgi(lon);
    lat0 = lat;
    inquadratura = { scala, x, y };
  }

  function richiediMappa() {
    if (vicinoMappa && !fotogramma) fotogramma = requestAnimationFrame(passoMappa);
  }

  function passoMappa(ora) {
    fotogramma = null;
    if (!W || !Hh) return;
    if (viaggio) {
      const { da, a, inizio } = viaggio;
      const t = meno() ? 1 : limita((ora - inizio) / 800, 0, 1);
      const k = t * t * (3 - 2 * t);
      const interpola = chiave => da[chiave] + (a[chiave] - da[chiave]) * k;
      applicaCamera({ lon: da.lon + avvolgi(a.lon - da.lon) * k, lat: interpola("lat"),
        scala: interpola("scala"), x: interpola("x"), y: interpola("y") });
      if (t === 1) viaggio = null;
    }
    aggiornaProiezione();
    disegna(ora);
    if (viaggio) richiediMappa();
  }

  function disegnaMappa() {
    if (!configurazione) return;
    const { partenza, mete = [], riferimenti = [], notaPartenza, nomePaese, notaVolo } = configurazione;
    const proietta = d => d && proiettaVertice(verticiCitta.get(d.id) ?? creaVertice(d.lon, d.lat));
    const visibile = punto => punto?.[2] && punto[0] >= 2 && punto[0] <= W - 2 && punto[1] >= 2 && punto[1] <= Hh - 2;
    const origine = proietta(partenza);
    const puntiMeta = mete.map(meta => ({ ...meta, punto: proietta(meta.citta) })).filter(({ punto }) => visibile(punto));
    rettangoli = [];
    const ingombri = puntiMeta.map(({ punto: [x, y] }) => [x - 12, y - 36, 24, 40]);
    if (visibile(origine)) ingombri.push([origine[0] - 9, origine[1] - 9, 18, 18]);
    let volo;
    for (const { punto: [x, y] } of puntiMeta) {
      if (!origine) continue;
      const [daX, daY] = inizioRotta(origine, x, y);
      const medio = (x + daX) / 2;
      const altezza = Math.min(155, Math.hypot(x - daX, y - daY) * .42);
      const controllo = (y + daY) / 2 - altezza;
      ctx.beginPath();
      ctx.moveTo(daX, daY);
      ctx.quadraticCurveTo(medio, controllo, x, y);
      ctx.setLineDash([3, 7]);
      ctx.strokeStyle = "rgba(255,255,255,.94)";
      ctx.lineWidth = 2.3;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.setLineDash([]);
      volo = [medio, (daY + y) / 4 + controllo / 2];
    }

    if (visibile(origine)) {
      const [x, y] = origine;
      if (notaPartenza) cerchio(x, y, 31, "rgba(255,255,255,.24)");
      cerchio(x, y, 9, coloreTesto);
      cerchio(x, y, 4.5, "#FFFFFF");
    }
    for (const { citta, nota, punto: [x, y] } of puntiMeta) {
      if (nota) cerchio(x, y, 18, "rgba(255,122,26,.32)");
      goccia(x, y);
      etichettaMappa(citta.nome, x + 1, y - (nota ? 0 : 8), nota, ingombri);
    }
    if (visibile(origine)) {
      const [x, y] = origine;
      if (notaPartenza) etichettaMappa(partenza.nome, x + 6, y, notaPartenza, ingombri);
      else {
        const testo = nomePaese ? partenza.nome : partenza.nome + " · parti da qui";
        ctx.font = "800 12px " + carattere;
        const w = ctx.measureText(testo).width;
        const posto = collocaEtichetta(x, y, w, 14, false, ingombri);
        if (posto) {
          testoMappa(testo, posto[0], posto[1] + 7, 12);
          rettangoli.push([...posto, w, 14]);
        }
      }
    }
    if (volo && notaVolo) etichettaMappa(notaVolo, volo[0], volo[1] - 6, null, ingombri);
    if (nomePaese && puntiMeta.length) {
      const [x, y] = puntiMeta[0].punto;
      const testo = nomePaese.toLocaleUpperCase("it");
      ctx.font = "800 12px " + carattere;
      const larghezza = [...testo].reduce((somma, lettera) => somma + ctx.measureText(lettera).width + 3, 0);
      const sx = limita(x - larghezza / 2, 8, Math.max(8, W - larghezza - 8));
      const sy = Math.max(Hh * .18, y - 67);
      if (!rettangoli.some(r => siSovrappone(sx, sy - 7, larghezza, 14, r))) {
        testoMappa(testo, sx, sy, 12, true);
        rettangoli.push([sx, sy - 7, larghezza, 14]);
      }
    }
    for (const citta of riferimenti) {
      const punto = proietta(citta);
      if (!visibile(punto)) continue;
      const [x, y] = punto;
      ctx.font = "700 12px " + carattere;
      const w = ctx.measureText(citta.nome).width;
      if (rettangoli.concat(ingombri).some(r => siSovrappone(x - 3, y - 3, 6, 6, r))) continue;
      const posto = collocaEtichetta(x, y, w, 14, false, ingombri);
      if (!posto) continue;
      cerchio(x, y, 3.4, "#FFFFFF");
      testoMappa(citta.nome, posto[0], posto[1] + 7, 12);
      rettangoli.push([...posto, w, 14]);
    }
  }

  function inizioRotta(origine, x, y) {
    let [dx, dy] = [origine[0] - x, origine[1] - y];
    if (!origine[2]) {
      const ux = origine[0] - cx, uy = origine[1] - cy;
      const direzione = Math.hypot(ux, uy);
      dx = cx + (direzione ? R * ux / direzione : 0) - x;
      dy = cy + (direzione ? R * uy / direzione : -R) - y;
    }
    const limX = dx > 0 ? (W - x) / dx : dx < 0 ? -x / dx : 1;
    const limY = dy > 0 ? (Hh * .77 - y) / dy : dy < 0 ? -y / dy : 1;
    const t = limita(Math.min(limX, limY), 0, 1);
    return [x + t * dx, y + t * dy];
  }

  function cerchio(x, y, r, colore) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = colore;
    ctx.fill();
  }

  function goccia(x, y) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 4, y - 4, x - 15, y - 16, x - 15, y - 23);
    ctx.arc(x, y - 23, 15, Math.PI, 0);
    ctx.bezierCurveTo(x + 15, y - 16, x + 4, y - 4, x, y);
    ctx.fillStyle = accento;
    ctx.fill();
    cerchio(x, y - 23, 5.5, "#FFFFFF");
  }

  function testoMappa(testo, x, y, misura, spaziato = false) {
    ctx.save();
    ctx.font = "800 " + misura + "px " + carattere;
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(15,30,58,.86)";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.fillStyle = "#FFFFFF";
    for (const parte of spaziato ? [...testo] : [testo]) {
      ctx.strokeText(parte, x, y);
      ctx.fillText(parte, x, y);
      x += ctx.measureText(parte).width + 3;
    }
    ctx.restore();
  }

  function etichettaMappa(testo, x, y, nota, ingombri) {
    ctx.font = "800 " + (nota ? 15 : 12) + "px " + carattere;
    let w = ctx.measureText(testo).width;
    if (nota) {
      ctx.font = "500 12px " + carattere;
      w = Math.max(w, ctx.measureText(nota).width);
    }
    w = Math.min(w + 22, W - 8);
    const h = nota ? 50 : 25;
    const posto = collocaEtichetta(x, y, w, h, false, ingombri, 18);
    if (!posto) return;
    const [lx, ly] = posto;
    rettangoli.push([lx, ly, w, h]);
    if (!nota) {
      ctx.font = "800 12px " + carattere;
      pillola(testo, lx, ly, w, h, 11, false);
      return;
    }
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, h, 16);
    ctx.fillStyle = "rgba(236,246,255,.9)";
    ctx.fill();
    ctx.fillStyle = coloreTesto;
    ctx.textBaseline = "middle";
    ctx.font = "800 15px " + carattere;
    ctx.fillText(testo, lx + 11, ly + 17, w - 22);
    ctx.font = "500 12px " + carattere;
    ctx.fillText(nota, lx + 11, ly + 34, w - 22);
  }

  function inquadraturaMete(prima, scelte = mete) {
    const direzione = ({ lon, lat }) => [
      Math.cos(lat * RAD) * Math.cos(lon * RAD),
      Math.cos(lat * RAD) * Math.sin(lon * RAD),
      Math.sin(lat * RAD)
    ];
    const unitaria = v => {
      const norma = Math.hypot(...v);
      return norma > 1e-10 ? v.map(x => x / norma) : null;
    };
    const vettori = scelte.map(direzione);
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
    if (!migliore) return null;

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
    if (mete || giorno) separaPunti(marcatoriVisibili);
    const colori = { ES: "#FFC400", PT: "#2AC778", GR: "#89CBFF", CZ: "#F0709C", DE: "#FF654B", DK: "#FFFFFF" };
    for (const { d, x, y, sel, r } of marcatoriVisibili.slice().reverse()) {
      if (sel) {
        ctx.beginPath();
        const pulsazione = meno() ? 0 : (Math.sin(ora / 420) + 1) / 2;
        ctx.arc(x, y, opz.evidenzaLaterale ? 14 + pulsazione * 6 : 11, 0, Math.PI * 2);
        ctx.fillStyle = accentuato(accento, opz.evidenzaLaterale ? .12 : .16);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(x, y, giorno ? Math.max(r, 4.4) : r, 0, Math.PI * 2);
      ctx.fillStyle = sel || giorno ? accento : "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = sel ? 2.2 : 1.5;
      ctx.strokeStyle = giorno ? colori[d.codicePaese] ?? "#FFFFFF" : opz.evidenzaLaterale && sel ? "#FFFFFF" : accento;
      ctx.stroke();
    }
    const ingombri = (mete || giorno) && marcatoriVisibili.map(({ x, y, r }) => {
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
  function collocaEtichetta(x, y, w, h, laterale, marcatori, distanza = 12) {
    if (w + 4 > W || h + 4 > Hh) return null;
    const lati = [x + distanza, x - distanza - 2 - w];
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
    ctx.font = giorno && !mete ? "800 12px " + carattere :
      (forte ? "700 " : "600 ") + (compatta ? "10px " : "13px ") + carattere;
    const laterale = forte && opz.evidenzaLaterale;
    const margine = compatta ? 6 : laterale ? 10 : 8, h = compatta ? 18 : laterale ? 26 : 24;
    if (posizione) testo = posizione + " " + testo;
    let w = ctx.measureText(testo).width + 2 * margine;
    let ly = limita(y - h / 2, 2, Hh - h - 2);
    let lx = laterale || x + 12 + w > W ? x - 14 - w : x + 12;
    lx = Math.max(2, Math.min(lx, W - w - 2));
    if (mete || giorno) {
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
    if (giorno && !mete) {
      const bordo = x < lx ? lx : lx + w - 8;
      const mezzo = ly + h / 2;
      if (Math.abs(y - mezzo) > 10) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(bordo, mezzo);
        ctx.strokeStyle = "rgba(255,255,255,.65)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      testoMappa(testo, lx + 1, ly + h / 2, 12);
      return;
    }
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
  document.fonts.ready.then(() => { daRidisegnare = true; richiediMappa(); });
  misura();
  if (vicinoMappa) return {
    inquadra, centroComune,
    distruggi() {
      cancelAnimationFrame(fotogramma);
      ro.disconnect();
      window.removeEventListener("resize", misura);
    }
  };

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
    if (giorno && ultimaLuce !== Math.floor(Date.now() / 60000)) {
      ultimaLuce = Math.floor(Date.now() / 60000);
      versioneSfondo = -1;
      daRidisegnare = true;
    }
    if (volo) {
      const quota = meno() ? 1 : limita((ora - volo.inizio) / volo.durata, 0, 1);
      const k = quota * quota * (3 - 2 * quota);
      lon0 = avvolgi(volo.da.lon + avvolgi(volo.a.lon - volo.da.lon) * k);
      lat0 = volo.da.lat + (volo.a.lat - volo.da.lat) * k;
      if (quota === 1) volo = null;
    } else if (!trascina && Math.abs(vel) > .01) {
      lon0 = avvolgi(lon0 - vel * dt / 16.67);
      vel *= Math.pow(.85, dt / 16.67);
    } else if (!trascina && !inPausa && !meno() && !selezionata && !paeseAttivo && !paeseAlTocco && ora - ultimoUso > 2500) {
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
    const [lon, lat] = (mete && inquadraturaMete(d)) || [d.lon, limita(d.lat - 5, -89, 89)];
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
    let d = null, distanza = giorno ? 22 : 6;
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

Globo.inLuce = ({ lat, lon }, data) => {
  const sole = posizioneSole(data), rad = Math.PI / 180;
  const phi = lat * rad, declinazione = sole.lat * rad;
  return Math.sin(phi) * Math.sin(declinazione) +
    Math.cos(phi) * Math.cos(declinazione) * Math.cos((lon - sole.lon) * rad) > 0;
};
