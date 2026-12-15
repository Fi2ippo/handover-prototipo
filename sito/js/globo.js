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

function altezzaSole({ lat, lon }, sole) {
  const rad = Math.PI / 180, phi = lat * rad, delta = sole.lat * rad;
  return Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos((lon - sole.lon) * rad);
}

function sfumaLuce(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const campioniLuce = 2048;
const coseniLuce = Float32Array.from({ length: campioniLuce }, (_, i) => Math.cos(i * Math.PI * 2 / campioniLuce));
const toniLuce = new Float32Array(campioniLuce * 3);
for (let i = 0; i < campioniLuce; i++) {
  const s = i / (campioniLuce - 1) * 2 - 1;
  toniLuce[3 * i] = sfumaLuce(-.12, .10, s);
  toniLuce[3 * i + 1] = .10 * Math.exp(-(((s + .02) / .07) ** 2));
  toniLuce[3 * i + 2] = sfumaLuce(-.02, -.14, s);
}

/* La GPU proietta le due mappe sulla sfera in una tela separata dagli elementi della mappa. */
function creaTerraWebGL() {
  const tela = document.createElement("canvas");
  const gl = tela.getContext("webgl", {
    premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false,
    depth: false, stencil: false, failIfMajorPerformanceCaveat: true
  });
  if (!gl || !gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision) return null;
  const gradienti = gl.getExtension("OES_standard_derivatives") && gl.getExtension("EXT_shader_texture_lod");
  const estensioni = gradienti ? `
    #extension GL_OES_standard_derivatives : enable
    #extension GL_EXT_shader_texture_lod : enable
    #define GRADIENTI
  ` : "";
  const vertice = compila(gl.VERTEX_SHADER, `
    attribute vec2 posizione;
    varying vec2 punto;
    void main() {
      punto = posizione;
      gl_Position = vec4(posizione, 0.0, 1.0);
    }
  `);
  const frammento = compila(gl.FRAGMENT_SHADER, estensioni + `
    precision highp float;
    varying vec2 punto;
    uniform float diametro;
    uniform float meridiano;
    uniform vec2 inclinazione;
    uniform vec3 sole;
    uniform sampler2D mappaGiorno;
    uniform sampler2D mappaLuci;
    uniform bool conLuci;

    void main() {
      const float PI = 3.141592653589793;
      float q = dot(punto, punto);
      if (q > 1.0 + 8.0 / diametro) {
        gl_FragColor = vec4(0.0);
        return;
      }
      float z = sqrt(max(0.0, 1.0 - q));
      float sinLat = clamp(inclinazione.y * punto.y + inclinazione.x * z, -1.0, 1.0);
      float equatore = -inclinazione.x * punto.y + inclinazione.y * z;
      float lon = atan(punto.x, equatore) + meridiano;
      vec2 uv = vec2(lon / (2.0 * PI) + 0.5, 0.5 - asin(sinLat) / PI);
      #ifdef GRADIENTI
        // Il salto del meridiano non deve selezionare un livello più sfocato della mappa.
        vec2 dx = dFdx(uv);
        vec2 dy = dFdy(uv);
        dx.x -= floor(dx.x + 0.5);
        dy.x -= floor(dy.x + 0.5);
        #define CAMPIONA(mappa) texture2DGradEXT(mappa, uv, dx, dy)
      #else
        #define CAMPIONA(mappa) texture2D(mappa, uv)
      #endif
      if (q > 1.0) {
        gl_FragColor = vec4(0.0);
        return;
      }

      vec3 colore = CAMPIONA(mappaGiorno).rgb * (0.72 + 0.28 * pow(z, 0.6));
      if (conLuci) {
        float cosLat = sqrt(max(0.0, 1.0 - sinLat * sinLat));
        float s = sinLat * sole.y + cosLat * sole.z * cos(lon - sole.x);
        float peso = smoothstep(-0.12, 0.10, s);
        float t = (s + 0.02) / 0.07;
        float crepuscolo = 0.10 * exp(-t * t);
        float buio = 1.0 - smoothstep(-0.14, -0.02, s);
        float bagliore = CAMPIONA(mappaLuci).r * 2.2;
        float citta = bagliore * buio * 0.80;
        float nucleo = max(bagliore - 0.9, 0.0) * buio * 0.45;
        vec3 notte = min(colore, vec3(150.0 / 255.0)) * vec3(0.09, 0.12, 0.19)
          + vec3(4.0, 9.0, 20.0) / 255.0;
        colore = min(vec3(1.0), colore * peso + notte * (1.0 - peso)
          + vec3(255.0, 150.0, 90.0) / 255.0 * crepuscolo
          + vec3(255.0, 196.0, 110.0) / 255.0 * citta
          + vec3(255.0, 245.0, 220.0) / 255.0 * nucleo);
      }
      float opacita = 1.0 - smoothstep(1.0 - 2.0 / diametro, 1.0, sqrt(q));
      gl_FragColor = vec4(colore * opacita, opacita);
    }
  `);
  const programma = gl.createProgram();
  if (programma && vertice && frammento) {
    gl.attachShader(programma, vertice);
    gl.attachShader(programma, frammento);
    gl.linkProgram(programma);
  }
  if (vertice) gl.deleteShader(vertice);
  if (frammento) gl.deleteShader(frammento);
  if (!programma || !gl.getProgramParameter(programma, gl.LINK_STATUS)) {
    if (programma) gl.deleteProgram(programma);
    return null;
  }

  const rettangolo = gl.createBuffer();
  const mappe = [gl.createTexture(), gl.createTexture()];
  const ampiezzaMassima = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const [diametro, meridiano, inclinazione, sole, conLuci] =
    ["diametro", "meridiano", "inclinazione", "sole", "conLuci"].map(nome => gl.getUniformLocation(programma, nome));
  gl.useProgram(programma);
  gl.bindBuffer(gl.ARRAY_BUFFER, rettangolo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const posizione = gl.getAttribLocation(programma, "posizione");
  gl.enableVertexAttribArray(posizione);
  gl.vertexAttribPointer(posizione, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(programma, "mappaGiorno"), 0);
  gl.uniform1i(gl.getUniformLocation(programma, "mappaLuci"), 1);

  let lonPrima, latPrima, minutoPrima;
  const terra = {
    tela, pronta: false, luci: false,
    caricaMappa(immagine, indice) {
      if (!caricaMappa(immagine, indice)) return false;
      if (indice === 0) terra.pronta = true;
      else terra.luci = true;
      lonPrima = undefined;
      return true;
    },
    disegna(D, lon, lat, lonSole, latSole, minuto) {
      const misuraCambiata = tela.width !== D || tela.height !== D;
      if (!misuraCambiata && lon === lonPrima && lat === latPrima && minuto === minutoPrima) return;
      if (misuraCambiata) {
        tela.width = tela.height = D;
        gl.viewport(0, 0, D, D);
        gl.uniform1f(diametro, D);
      }
      gl.uniform1f(meridiano, lon);
      gl.uniform2f(inclinazione, Math.sin(lat), Math.cos(lat));
      gl.uniform3f(sole, lonSole, Math.sin(latSole), Math.cos(latSole));
      gl.uniform1i(conLuci, terra.luci);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      lonPrima = lon;
      latPrima = lat;
      minutoPrima = minuto;
    },
    distruggi() {
      for (const mappa of mappe) gl.deleteTexture(mappa);
      gl.deleteBuffer(rettangolo);
      gl.deleteProgram(programma);
    }
  };
  // Completa la seconda unità anche mentre le luci sono in caricamento o disattivate.
  if (!caricaMappa(null, 1)) {
    terra.distruggi();
    return null;
  }
  return terra;

  function compila(tipo, sorgente) {
    const shader = gl.createShader(tipo);
    if (!shader) return null;
    gl.shaderSource(shader, sorgente);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    return null;
  }

  function caricaMappa(immagine, indice) {
    if (!mappe[indice]) return false;
    if (immagine) {
      // In WebGL 1 ripetizione e mipmap richiedono dimensioni potenze di due.
      const dimensioni = [immagine.naturalWidth, immagine.naturalHeight];
      if (dimensioni.some(n => n < 1 || n > ampiezzaMassima || (n & (n - 1)) !== 0)) return false;
    }
    gl.activeTexture(gl.TEXTURE0 + indice);
    gl.bindTexture(gl.TEXTURE_2D, mappe[indice]);
    if (immagine) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, immagine);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    return gl.getError() === gl.NO_ERROR;
  }
}

function Globo(canvas, opz) {
  // Longitudine di riferimento e velocità automatiche, in gradi al millisecondo.
  const EUROPA = 12;
  const LENTA = .0004;
  const VELOCE = .0060;
  const contestoTela = canvas.getContext("2d");
  let ctx = contestoTela;
  const sfondo = document.createElement("canvas");
  const ctxSfondo = sfondo.getContext("2d");
  const RAD = Math.PI / 180;
  const movimento = ZoomCitta.movimentoRidotto;
  const schermoAmpio = matchMedia("(min-width: 861px)");
  const meno = () => movimento.matches;
  const stile = getComputedStyle(document.documentElement);
  const css = n => stile.getPropertyValue(n).trim();
  const carattere = css("--font") || "sans-serif";
  const vicinoMappa = opz.vicino;
  const giorno = opz.giorno || Boolean(vicinoMappa);
  const oraSole = opz.oraSole ?? (() => new Date());
  let sole = giorno ? posizioneSole(oraSole()) : null;
  let vettoreSole = sole && creaVertice(sole.lon, sole.lat);
  const luceVertice = v => v.vx * vettoreSole.vx + v.vy * vettoreSole.vy + v.vz * vettoreSole.vz;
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
  let versioneArchi = -1;
  const percorsiArchi = new Map();
  let anelliTerre = [], coste = [], confini = [], punti = 0;
  let selezionata = null, paeseAttivo = null, paeseAlTocco = null, paeseSotto = null, sopra = null;
  let zoom = 1, zoomMeta = 1, sposta = 0, spostaMeta = 0;
  let WColonna = 0, raggioRiposo = 0, raggioScheda = 0, raggioIntero = 0;
  let vel = 0, trascina = null, puntatore = null, ultimoUso = performance.now(), ultimoFotogramma = 0;
  let attivazione = null;
  let volo = null, inPausa = false, sospeso = false, fotogramma;
  let daRidisegnare = true, rettangoli = [], marcatoriVisibili = [];
  let configurazione, camera, viaggio, ultimaLuce, inizioDettagli;
  let scalaSfondo, textureInMovimento = false, livelliMappa;
  let inquadratura = { scala: 3, x: .68, y: .47 };

  /* L'area della Home e la colonna sinistra sono misurate dal layout CSS. */
  function misura() {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (W !== r.width || Hh !== r.height || dpr !== scalaTela) {
      W = r.width;
      Hh = r.height;
      scalaTela = dpr;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(Hh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scalaSfondo = null;
      livelliMappa = null;
      versioneSfondo = -1;
    }
    const colonna = opz.colonna?.getBoundingClientRect();
    WColonna = colonna?.width || W;
    const diametroMassimo = opz.colonna && schermoAmpio.matches ? Math.min(Hh, W, innerWidth * .46, 560) : Math.min(W, Hh);
    raggioRiposo = opz.colonna ? Math.min(diametroMassimo, 450) / 2 : diametroMassimo * (opz.intero && !giorno ? .487 : .46);
    raggioScheda = Math.min(diametroMassimo, WColonna) / 2;
    raggioIntero = diametroMassimo / 2;
    if (vicinoMappa && configurazione && W && Hh) {
      camera = calcolaCamera(configurazione);
      if (viaggio) viaggio.a = camera;
      else applicaCamera(camera);
    }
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
      let punti = serie.map(([dx, dy]) => {
        x += dx;
        y += dy;
        return [x * sx + tx, y * sy + ty];
      });
      // da vicino le coste a 110 m sembrano spigolose: le ammorbidiamo (Chaikin), tenendo fermi gli estremi
      if (vicinoMappa) for (let giro = 0; giro < 2 && punti.length > 2; giro++) {
        const nuovi = [punti[0]];
        for (let i = 0; i < punti.length - 1; i++) {
          const [ax, ay] = punti[i], [bx, by] = punti[i + 1];
          if (Math.abs(bx - ax) > 90) { nuovi.push(punti[i + 1]); continue; }
          nuovi.push([ax * .75 + bx * .25, ay * .75 + by * .25], [ax * .25 + bx * .75, ay * .25 + by * .75]);
        }
        nuovi.push(punti.at(-1));
        punti = nuovi;
      }
      return punti.map(([lon, lat]) => creaVertice(lon, lat));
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
    if (!risposta.ok) throw new Error("Geografía no disponible");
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

  function disegnaTerre(ctx, carta = vicinoMappa) {
    if (giorno) {
      const luce = ctx.createLinearGradient(0, 0, 0, Hh || 1);
      luce.addColorStop(0, carta ? "#677747" : coloreTerra);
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

  function aggiornaSfondo() {
    const evidenziato = paesi.get(vicinoMappa ? configurazione?.paese : paeseSotto?.codice ?? paeseAlTocco?.codice ?? paeseAttivo);
    const scala = scalaTela * (terraWebGL ? 1 : viaggio?.arrivo ? .5 : giorno && textureInMovimento ? .7 : 1);
    if (scalaSfondo !== scala) {
      scalaSfondo = scala;
      sfondo.width = Math.round(W * scala);
      sfondo.height = Math.round(Hh * scala);
      ctxSfondo.setTransform(scala, 0, 0, scala, 0, 0);
      versioneSfondo = -1;
    }
    if (versioneSfondo !== versioneProiezione || paeseSfondo !== evidenziato) {
      disegnaSfondo(ctxSfondo, evidenziato);
      versioneSfondo = versioneProiezione;
      paeseSfondo = evidenziato;
    }
  }

  function disegna(ora) {
    ctx.clearRect(0, 0, W, Hh);
    if (!R) return;
    aggiornaSfondo();
    ctx.drawImage(sfondo, 0, 0, W, Hh);
    if (vicinoMappa) { disegnaMappa(ora); return; }
    disegnaDestinazioni(ora);
    const indica = paeseSotto ?? paeseAlTocco;
    if (indica) etichettaPaese(indica);
  }

  /* ——— Texture del globo e proiezione Canvas di riserva ——— */
  const texture = { pronta: false, dati: null, L: 0, A: 0, luci: [], cache: null, aggiornamenti: 0 };
  const urlGiorno = opz.texture || "img/mondo/terra-giorno.jpg";
  let terraWebGL = giorno && !vicinoMappa ? creaTerraWebGL() : null;
  const luciTerraAttive = () => terraWebGL
    ? terraWebGL.pronta && terraWebGL.luci
    : texture.pronta && texture.luci.length > 0;
  const livelliTexture = [1400, 1024, 896, 768, 640, 576, 512, 448, 384, 320, 256];
  const qualitaFerma = { limite: 1400, massimo: 1400 };
  const qualitaRotazione = { limite: 1024, massimo: 1024, fotogrammiVeloci: 0, riprovaDa: 0 };
  const qualitaTrascinamento = { limite: 640, massimo: 640, fotogrammiVeloci: 0, riprovaDa: 0 };

  function qualitaTexture() {
    if (trascina?.mosso) return qualitaTrascinamento;
    return textureInMovimento ? qualitaRotazione : qualitaFerma;
  }

  function adattaTexture(tempo, ora) {
    const qualita = qualitaTexture();
    // Il primo fotogramma dopo un cambio ricrea la cache. Misura il regime dal successivo.
    if (qualita.inAssestamento) {
      qualita.inAssestamento = false;
      return;
    }
    if (tempo > 12) {
      qualita.fotogrammiVeloci = 0;
      qualita.riprovaDa = ora + 6000;
      const inferiore = livelliTexture.find(livello => livello < texture.cache.D);
      if (!inferiore) return;
      qualita.limite = inferiore;
    } else if (textureInMovimento && qualita.limite < Math.min(qualita.massimo, Math.round(2 * R * scalaTela)) &&
      ora >= qualita.riprovaDa) {
      // Una serie di fotogrammi leggeri permette di recuperare dettaglio dopo un rallentamento.
      qualita.fotogrammiVeloci = tempo < 8 ? qualita.fotogrammiVeloci + 1 : 0;
      if (qualita.fotogrammiVeloci < 90) return;
      qualita.fotogrammiVeloci = 0;
      qualita.limite = livelliTexture[livelliTexture.indexOf(qualita.limite) - 1];
    } else return;
    qualita.inAssestamento = true;
    versioneSfondo = -1;
    // Da fermo la nuova risoluzione si applica al prossimo disegno richiesto.
    if (textureInMovimento) daRidisegnare = true;
  }

  function caricaImmagine(url, ricevuta, errore) {
    const img = new Image();
    img.onload = () => ricevuta(img);
    if (errore) img.onerror = errore;
    img.src = url;
  }

  function caricaTexture(url, leggiPixel) {
    caricaImmagine(url, img => {
      const t = document.createElement("canvas");
      t.width = img.naturalWidth; t.height = img.naturalHeight;
      const c = t.getContext("2d", { willReadFrequently: true });
      if (!c) return;
      c.drawImage(img, 0, 0);
      leggiPixel(c.getImageData(0, 0, t.width, t.height).data, t.width, t.height);
      versioneSfondo = -1; daRidisegnare = true;
    });
  }
  function caricaTerraDiRiserva() {
    caricaTexture(urlGiorno, (dati, larghezza, altezza) => {
      texture.dati = new Uint32Array(dati.buffer);
      texture.L = larghezza; texture.A = altezza; texture.pronta = true;
    });
    if (opz.luciNotturne) for (const nome of ["terra-luci-1024", "terra-luci-2048", "terra-luci"]) {
      caricaTexture(`img/mondo/${nome}.webp`, (dati, larghezza, altezza) => {
        const intensita = new Uint8Array(larghezza * altezza);
        for (let i = 0; i < intensita.length; i++) intensita[i] = dati[i * 4];
        texture.luci.push({ intensita, larghezza, altezza });
        texture.luci.sort((a, b) => a.larghezza - b.larghezza);
        percorsiArchi.delete(confini);
      });
    }
  }

  function liberaTerraWebGL() {
    if (!terraWebGL) return;
    terraWebGL.tela.removeEventListener("webglcontextlost", usaTerraDiRiserva);
    terraWebGL.distruggi();
    terraWebGL = null;
  }

  function usaTerraDiRiserva() {
    if (!terraWebGL) return;
    liberaTerraWebGL();
    percorsiArchi.delete(confini);
    versioneSfondo = -1;
    daRidisegnare = true;
    caricaTerraDiRiserva();
  }

  function caricaMappaWebGL(url, indice) {
    const terra = terraWebGL;
    caricaImmagine(url, img => {
      if (terra !== terraWebGL) return;
      if (!terra.caricaMappa(img, indice)) { usaTerraDiRiserva(); return; }
      percorsiArchi.delete(confini);
      versioneSfondo = -1;
      daRidisegnare = true;
    }, () => { if (terra === terraWebGL) usaTerraDiRiserva(); });
  }

  if (terraWebGL) {
    terraWebGL.tela.addEventListener("webglcontextlost", usaTerraDiRiserva);
    caricaMappaWebGL(urlGiorno, 0);
    if (opz.luciNotturne) caricaMappaWebGL("img/mondo/terra-luci.webp", 1);
  } else if (giorno && !vicinoMappa) caricaTerraDiRiserva();

  function disegnaTexture(ctx) {
    if (terraWebGL) {
      const D = Math.min(2400, Math.round(2 * R * scalaTela));
      if (D < 8) return;
      terraWebGL.disegna(D, lon0 * RAD, lat0 * RAD, sole.lon * RAD, sole.lat * RAD, ultimaLuce);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(terraWebGL.tela, cx - R, cy - R, 2 * R, 2 * R);
      return;
    }
    const limite = texture.luci.length ? qualitaTexture().limite : textureInMovimento ? 512 : 768;
    const D = Math.min(limite, Math.round(2 * R * scalaTela));
    if (D < 8) return;
    const larghezzaRichiesta = D <= 600 ? 1024 : D <= 1100 ? 2048 : 4096;
    const mappaLuci = texture.luci.find(mappa => mappa.larghezza >= larghezzaRichiesta) ?? texture.luci.at(-1);
    const { intensita: luci, larghezza: larghezzaLuci, altezza: altezzaLuci } = mappaLuci ?? {};
    if (texture.cache?.D !== D || Boolean(texture.cache?.luci) !== Boolean(mappaLuci)) {
      const tela = document.createElement("canvas"); tela.width = tela.height = D;
      const c = tela.getContext("2d"), immagine = c.createImageData(D, D), n = D * D;
      texture.cache = { D, tela, c, immagine, pixel: new Uint32Array(immagine.data.buffer),
        riga: new Int32Array(n), lonRel: new Float32Array(n), luce: new Uint8Array(n),
        rigaLuci: luci && new Int32Array(n), frazioneLuci: luci && new Float32Array(n),
        sinLat: luci && new Float32Array(n), cosLat: luci && new Float32Array(n) };
    }
    const mappa = texture.cache;
    const { riga, lonRel, luce, rigaLuci, frazioneLuci, sinLat, cosLat, tela, c, immagine, pixel } = mappa;
    const latitudine = lat0.toFixed(3);
    if (mappa.latitudine !== latitudine || mappa.luci !== mappaLuci) {
      // Geometria riutilizzabile finché latitudine e risoluzione non cambiano.
      const sc = Math.sin(lat0 * RAD), cc = Math.cos(lat0 * RAD), meta = D / 2;
      const calcolaLuceBordo = mappa.latitudine === undefined;
      for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) {
        const k = j * D + i, X = (i + .5 - meta) / meta, Y = -(j + .5 - meta) / meta, q = X * X + Y * Y;
        if (q > 1) { riga[k] = -1; continue; }
        const Z = Math.sqrt(1 - q), vz = cc * Y + sc * Z, eq = -sc * Y + cc * Z;
        const v = .5 - Math.asin(limita(vz, -1, 1)) / Math.PI;
        riga[k] = Math.min(texture.A - 1, (v * texture.A) | 0) * texture.L;
        lonRel[k] = Math.atan2(X, eq);
        if (calcolaLuceBordo) luce[k] = Math.round(255 * (.72 + .28 * Math.pow(Z, .6)));
        if (luci) {
          const y = limita(v * altezzaLuci - .5, 0, altezzaLuci - 1);
          const sopra = y | 0;
          rigaLuci[k] = sopra * larghezzaLuci;
          frazioneLuci[k] = y - sopra;
          sinLat[k] = vz;
          cosLat[k] = Math.sqrt(Math.max(0, 1 - vz * vz));
        }
      }
      mappa.latitudine = latitudine;
      mappa.luci = mappaLuci;
      mappa.lon = undefined;
    }
    if (mappa.lon !== lon0 || (luci && mappa.minuto !== ultimaLuce)) {
      const L = texture.L, dati = texture.dati, offset = lon0 * RAD, due = 2 * Math.PI;
      const ultimaRiga = (altezzaLuci - 1) * larghezzaLuci;
      const mascheraLon = larghezzaLuci - 1; // Le tre larghezze sono potenze di due.
      const scalaCoseno = campioniLuce / due, scalaAltezza = (campioniLuce - 1) / 2;
      const meridianoSole = (offset - sole.lon * RAD) * scalaCoseno + campioniLuce * 2 + .5;
      const sinDelta = vettoreSole.vz, cosDelta = Math.cos(sole.lat * RAD);
      for (let k = 0; k < pixel.length; k++) {
        const r = riga[k];
        if (r < 0) { pixel[k] = 0; continue; }
        let u = (lonRel[k] + offset) / due + .5; u -= Math.floor(u);
        const p = dati[r + Math.min(L - 1, (u * L) | 0)], f = luce[k];
        let rosso = (p & 255) * f >> 8, verde = (p >>> 8 & 255) * f >> 8, blu = (p >>> 16 & 255) * f >> 8;
        if (luci) {
          const indiceCoseno = ((lonRel[k] * scalaCoseno + meridianoSole) | 0) & (campioniLuce - 1);
          const s = sinLat[k] * sinDelta + cosLat[k] * cosDelta * coseniLuce[indiceCoseno];
          const tono = 3 * (((s + 1) * scalaAltezza + .5) | 0);
          const peso = toniLuce[tono], crepuscolo = toniLuce[tono + 1];
          if (peso < 1 || crepuscolo >= .0001) {
            const buio = toniLuce[tono + 2];
            let bagliore = 0;
            if (buio) {
              const x = u * larghezzaLuci - .5, colonna = Math.floor(x), frazione = x - colonna;
              const sinistra = colonna & mascheraLon, destra = (colonna + 1) & mascheraLon;
              const sopra = rigaLuci[k], sotto = Math.min(sopra + larghezzaLuci, ultimaRiga);
              const a = luci[sopra + sinistra], b = luci[sotto + sinistra];
              const alto = a + (luci[sopra + destra] - a) * frazione;
              const basso = b + (luci[sotto + destra] - b) * frazione;
              bagliore = (alto + (basso - alto) * frazioneLuci[k]) * (2.2 / 255);
            }
            const citta = bagliore * buio * .80;
            const nucleo = Math.max(bagliore - .9, 0) * buio * .45;
            const notte = 1 - peso;
            rosso = Math.min(255, rosso * peso + (Math.min(rosso, 150) * .09 + 4) * notte + 255 * (crepuscolo + citta + nucleo));
            verde = Math.min(255, verde * peso + (Math.min(verde, 150) * .12 + 9) * notte + 150 * crepuscolo + 196 * citta + 245 * nucleo);
            blu = Math.min(255, blu * peso + (Math.min(blu, 150) * .19 + 20) * notte + 90 * crepuscolo + 110 * citta + 220 * nucleo);
          }
        }
        pixel[k] = (p & 0xff000000) | (blu << 16) | (verde << 8) | (rosso | 0);
      }
      c.putImageData(immagine, 0, 0);
      texture.aggiornamenti++;
      mappa.lon = lon0;
      mappa.minuto = ultimaLuce;
    }
    if (opz.luciNotturne) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    }
    ctx.drawImage(tela, cx - R, cy - R, 2 * R, 2 * R);
  }

  function disegnaCarta(ctx, paese) {
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = coloreMare;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = coloreRiga;
    ctx.stroke();
    disegnaTerre(ctx, true);
    if (paese) {
      ctx.fillStyle = "#a69154";
      ctx.fill(percorsoPaese(paese), "evenodd");
    }
    if (coste.length) {
      tracciaArchi(ctx, coste, "#B7D0D5", .35, .8);
      tracciaArchi(ctx, confini, "#FFFFFF", .45, .8);
    }
  }

  function disegnaSfondo(ctx, evidenziato) {
    ctx.clearRect(0, 0, W, Hh);
    if (vicinoMappa) {
      disegnaCarta(ctx, evidenziato);
      return;
    }

    const conTexture = giorno && (terraWebGL?.pronta || texture.pronta);
    const conLuci = luciTerraAttive();
    if (giorno) {
      const centroSole = conLuci ? senoCentro * vettoreSole.vz +
        cosenoCentro * (cosenoMeridiano * vettoreSole.vx + senoMeridiano * vettoreSole.vy) : 1;
      const intensita = 1 / 3 + 2 / 3 * sfumaLuce(-.12, .10, centroSole);
      const atmosfera = ctx.createRadialGradient(cx, cy, R * .93, cx, cy, R * 1.075);
      atmosfera.addColorStop(0, `rgba(165,220,255,${.32 * intensita})`);
      atmosfera.addColorStop(.54, `rgba(165,220,255,${.28 * intensita})`);
      atmosfera.addColorStop(1, "rgba(165,220,255,0)");
      ctx.fillStyle = atmosfera;
      ctx.fillRect(0, 0, W, Hh);
    }

    // Sfera
    const gr = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    gr.addColorStop(0, giorno ? "#3276BE" : "#FFFFFF");
    gr.addColorStop(1, giorno ? "#133967" : coloreMare);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = coloreRiga; ctx.stroke();
    if (conTexture) disegnaTexture(ctx); else disegnaTerre(ctx);
    if (evidenziato) {
      ctx.fillStyle = giorno ? (conTexture ? "rgba(255,190,120,.35)" : "#899952") : accentuato(coloreTerra, .34);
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
      tracciaArchi(ctx, confini, "#FFFFFF", conTexture ? .22 : giorno ? .45 : .90, .8, conLuci);
    }
    if (giorno && !conLuci) disegnaNotte(ctx);
  }

  function disegnaNotte(ctx) {
    const [x, y, , profondita] = proiettaVertice(vettoreSole);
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

  function tracciaArchi(ctx, archi, colore, opacita, spessore, soloIlluminati = false) {
    const sfumatura = ctx.createRadialGradient(cx, cy, R * .25, cx, cy, R);
    sfumatura.addColorStop(0, accentuato(colore, opacita));
    sfumatura.addColorStop(.83, accentuato(colore, opacita * .87));
    sfumatura.addColorStop(1, accentuato(colore, opacita * .15));
    if (versioneArchi !== versioneProiezione) {
      percorsiArchi.clear();
      versioneArchi = versioneProiezione;
    }
    if (!percorsiArchi.has(archi)) percorsiArchi.set(archi, proiettaArchi(archi, soloIlluminati));
    ctx.strokeStyle = sfumatura;
    ctx.lineWidth = spessore;
    ctx.stroke(percorsiArchi.get(archi));
  }

  function proiettaArchi(archi, soloIlluminati) {
    const percorso = new Path2D();
    for (const arco of archi) {
      let prima = proiettaVertice(arco[0]);
      let primaInLuce = !soloIlluminati || luceVertice(arco[0]) >= .10;
      let collegata = false;
      for (let i = 1; i < arco.length; i++) {
        const dopo = proiettaVertice(arco[i]);
        const dopoInLuce = !soloIlluminati || luceVertice(arco[i]) >= .10;
        const datario = Math.abs(arco[i].lon) > 179.999 && Math.abs(arco[i - 1].lon) > 179.999;
        if (datario || !primaInLuce || !dopoInLuce || (!prima[2] && !dopo[2])) {
          collegata = false;
        } else if (prima[2] && dopo[2]) {
          if (!collegata) percorso.moveTo(prima[0], prima[1]);
          percorso.lineTo(dopo[0], dopo[1]);
          collegata = true;
        } else {
          const frazione = prima[3] / (prima[3] - dopo[3]);
          const x = prima[0] + (dopo[0] - prima[0]) * frazione;
          const y = prima[1] + (dopo[1] - prima[1]) * frazione;
          if (prima[2]) {
            if (!collegata) percorso.moveTo(prima[0], prima[1]);
            percorso.lineTo(x, y);
          } else {
            percorso.moveTo(x, y);
            percorso.lineTo(dopo[0], dopo[1]);
          }
          collegata = dopo[2];
        }
        prima = dopo;
        primaInLuce = dopoInLuce;
      }
    }
    return percorso;
  }

  function accentuato(colore, alfa) {
    return colore.startsWith("#") && colore.length === 7
      ? colore + Math.round(alfa * 255).toString(16).padStart(2, "0") : colore;
  }

  function calcolaCamera(config) {
    const { partenza, mete = [], riferimenti = [], centro, includiPartenza = true, zoom: scalaMassima = 3.4 } = config;
    const luoghi = [includiPartenza ? partenza : null, ...mete.map(m => m.citta), ...riferimenti].filter(Boolean);
    const posizione = centro ? [centro.lon, centro.lat] : centroComune(luoghi);
    if (!posizione) return;
    const [lon, lat] = posizione;
    const mobile = W <= 760;
    const [x, y] = mobile ? (centro ? [.41, .51] : [.5, .45]) : config.ancora ?? [.74, .44];
    const limiti = mobile ? [.12, .84, .19, .73] : [.46, config.limiteEst ?? .93, .14, .73];
    const senoLat = Math.sin(lat * RAD), cosenoLat = Math.cos(lat * RAD);
    let scala = config.scalaLarghezza && !mobile ? config.scalaLarghezza * W / Math.max(Hh, 1) : scalaMassima;
    for (const punto of (config.fisso ? [] : luoghi)) {
      const delta = (punto.lon - lon) * RAD, phi = punto.lat * RAD;
      const u = Math.cos(phi) * Math.sin(delta);
      const v = senoLat * Math.cos(phi) * Math.cos(delta) - cosenoLat * Math.sin(phi);
      if (senoLat * Math.sin(phi) + cosenoLat * Math.cos(phi) * Math.cos(delta) <= 0) continue;
      if (Math.abs(u) > 1e-7) scala = Math.min(scala, W / Math.max(Hh, 1) * ((u > 0 ? limiti[1] : limiti[0]) - x) / u);
      if (Math.abs(v) > 1e-7) scala = Math.min(scala, ((v > 0 ? limiti[3] : limiti[2]) - y) / v);
    }
    return { lon, lat, scala: Math.max(.19, scala), x, y };
  }

  function inquadra(config, anima = true, { arrivo = false, durata = 800, dopo } = {}) {
    const nuova = calcolaCamera(config);
    if (!nuova) { dopo?.(); return; }
    configurazione = config;
    livelliMappa = null;
    const da = arrivo ? { ...nuova, x: .5, y: .5, scala: nuova.scala * .8 }
      : camera && { lon: lon0, lat: lat0, ...inquadratura };
    if (da && anima && !meno() && W && Hh) {
      viaggio = { da, a: nuova, inizio: performance.now(), durata, arrivo, dopo };
      if (arrivo) {
        inizioDettagli = Infinity;
        applicaCamera(da);
      }
    } else {
      viaggio = null;
      inizioDettagli = null;
      applicaCamera(nuova);
      dopo?.();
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
    if (vicinoMappa && !sospeso && !fotogramma) fotogramma = requestAnimationFrame(passoMappa);
  }

  function passoMappa(ora) {
    fotogramma = null;
    if (!W || !Hh) return;
    let fineViaggio;
    if (viaggio) {
      const { da, a, inizio, durata } = viaggio;
      const t = meno() ? 1 : limita((ora - inizio) / durata, 0, 1);
      const k = viaggio.arrivo ? ZoomCitta.curvaVolo(t) : t * t * (3 - 2 * t);
      const interpola = chiave => da[chiave] + (a[chiave] - da[chiave]) * k;
      applicaCamera({ lon: da.lon + avvolgi(a.lon - da.lon) * k, lat: interpola("lat"),
        scala: interpola("scala"), x: interpola("x"), y: interpola("y") });
      if (t === 1) {
        fineViaggio = viaggio.dopo;
        if (viaggio.arrivo) inizioDettagli = meno() ? null : ora;
        viaggio = null;
      }
    }
    if (meno() || (inizioDettagli != null && ora - inizioDettagli >= 500)) {
      inizioDettagli = livelliMappa = null;
    }
    aggiornaProiezione();
    disegna(ora);
    fineViaggio?.();
    if (viaggio || inizioDettagli != null) richiediMappa();
  }

  function disegnaMappa(ora) {
    if (!configurazione) return;
    const { partenza, mete = [], riferimenti = [], notaPartenza, nomePaese, notaVolo } = configurazione;
    const proietta = d => d && proiettaVertice(verticiCitta.get(d.id) ?? creaVertice(d.lon, d.lat));
    const visibile = punto => punto?.[2] && punto[0] >= 2 && punto[0] <= W - 2 && punto[1] >= 2 && punto[1] <= Hh - 2;
    const puntiMeta = mete.map(meta => ({ ...meta, punto: proietta(meta.citta) })).filter(({ punto }) => visibile(punto));
    function segnaposti() {
      for (const { nota, punto: [x, y] } of puntiMeta) {
        if (nota) cerchio(x, y, 18, "rgba(255,122,26,.32)");
        goccia(x, y, nota && W > 760 ? 1.2 : 1);
      }
    }
    if (viaggio?.arrivo) { segnaposti(); return; }
    const rivela = inizioDettagli != null;
    if (!rivela || !livelliMappa) {
      if (rivela) livelliMappa = new Map();
      calcolaDettagli();
    }
    if (rivela) {
      for (const [ritardo, livello] of [...livelliMappa].sort(([a], [b]) => a - b)) {
        const quota = limita((ora - inizioDettagli - ritardo) / 250, 0, 1);
        ctx.globalAlpha = quota * quota * (3 - 2 * quota);
        ctx.drawImage(livello.canvas, 0, (1 - ctx.globalAlpha) * 12, W, Hh);
      }
      ctx.globalAlpha = 1;
      segnaposti();
    }

    function dettaglio(ritardo, disegnaElemento) {
      if (rivela) {
        if (!livelliMappa.has(ritardo)) {
          const immagine = document.createElement("canvas");
          immagine.width = canvas.width;
          immagine.height = canvas.height;
          const livello = immagine.getContext("2d");
          livello.scale(scalaTela, scalaTela);
          livelliMappa.set(ritardo, livello);
        }
        ctx = livelliMappa.get(ritardo);
      }
      disegnaElemento();
      ctx = contestoTela;
    }

    function calcolaDettagli() {
      const origine = proietta(partenza);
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
        dettaglio(250, () => {
          ctx.beginPath();
          ctx.moveTo(daX, daY);
          ctx.quadraticCurveTo(medio, controllo, x, y);
          ctx.setLineDash([3, 7]);
          ctx.strokeStyle = "rgba(255,255,255,.94)";
          ctx.lineWidth = 2.3;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.setLineDash([]);
        });
        volo = [medio, (daY + y) / 4 + controllo / 2];
      }

      if (visibile(origine)) dettaglio(250, () => {
        const [x, y] = origine;
        if (notaPartenza) cerchio(x, y, 31, "rgba(255,255,255,.24)");
        cerchio(x, y, 9, coloreTesto);
        cerchio(x, y, 4.5, "#FFFFFF");
      });
      if (!rivela) segnaposti();
      for (const { citta, nota, notaSotto, punto: [x, y] } of puntiMeta) {
        const offset = nota ? (notaSotto && W > 760 ? 44 : 5) : -8;
        dettaglio(200, () => etichettaMappa(citta.nome, x + 1, y + offset, nota, ingombri, notaSotto && W > 760 ? 12 : 18));
      }
      if (visibile(origine)) dettaglio(250, () => {
        const [x, y] = origine;
        if (notaPartenza) etichettaMappa(partenza.nome, x + 6, y, notaPartenza, ingombri);
        else {
          const testo = nomePaese ? partenza.nome : partenza.nome + " · Empecemos desde aquí";
          ctx.font = "800 12px " + carattere;
          const w = ctx.measureText(testo).width;
          const posto = collocaEtichetta(x, y, w, 14, false, ingombri);
          if (posto) {
            testoMappa(testo, posto[0], posto[1] + 7, 12);
            rettangoli.push([...posto, w, 14]);
          }
        }
      });
      if (volo && notaVolo) dettaglio(250, () => etichettaMappa(notaVolo, volo[0], volo[1] - 6, null, ingombri));
      if (nomePaese && puntiMeta.length) dettaglio(200, () => {
        const [x, y] = puntiMeta[0].punto;
        const testo = nomePaese.toLocaleUpperCase("es-ES");
        ctx.font = "800 12px " + carattere;
        const larghezza = [...testo].reduce((somma, lettera) => somma + ctx.measureText(lettera).width + 3, 0);
        const sx = limita(x - larghezza / 2, 8, Math.max(8, W - larghezza - 8));
        const sy = Math.max(Hh * .18, y - 67);
        if (!rettangoli.some(r => siSovrappone(sx, sy - 7, larghezza, 14, r))) {
          testoMappa(testo, sx, sy, 12, true);
          rettangoli.push([sx, sy - 7, larghezza, 14]);
        }
      });
      dettaglio(200, () => {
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
      });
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

  function goccia(x, y, scala) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scala, scala);
    ctx.shadowColor = "rgba(0,0,0,.25)";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-4, -4, -15, -16, -15, -23);
    ctx.arc(0, -23, 15, Math.PI, 0);
    ctx.bezierCurveTo(15, -16, 4, -4, 0, 0);
    ctx.fillStyle = accento;
    ctx.fill();
    ctx.shadowColor = "transparent";
    cerchio(0, -23, 5.5, "#FFFFFF");
    ctx.restore();
  }

  function testoMappa(testo, x, y, misura, spaziato = false, notturno = false) {
    ctx.save();
    ctx.font = "800 " + misura + "px " + carattere;
    ctx.textBaseline = "middle";
    ctx.shadowColor = notturno ? "rgba(3,8,22,.8)" : "rgba(15,30,58,.6)";
    ctx.shadowBlur = 4;
    ctx.lineJoin = "round";
    ctx.fillStyle = notturno ? "#FFE7BF" : "#FFFFFF";
    for (const parte of spaziato ? [...testo] : [testo]) {
      ctx.fillText(parte, x, y);
      x += ctx.measureText(parte).width + 3;
    }
    ctx.restore();
  }

  function etichettaMappa(testo, x, y, nota, ingombri, distanza = 18) {
    ctx.font = "800 " + (nota ? 15 : 12) + "px " + carattere;
    let w = ctx.measureText(testo).width;
    if (nota) {
      ctx.font = "500 12px " + carattere;
      w = Math.max(w, ctx.measureText(nota).width);
    }
    w = Math.min(w + (nota ? 30 : 22), W - 8);
    const h = nota ? 54 : 24;
    const posto = collocaEtichetta(x, y, w, h, false, ingombri, distanza);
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
    ctx.fillStyle = "rgba(255,255,255,.68)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.65)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = coloreTesto;
    ctx.textBaseline = "middle";
    ctx.font = "800 15px " + carattere;
    ctx.fillText(testo, lx + 15, ly + 18, w - 30);
    ctx.font = "500 12px " + carattere;
    ctx.fillText(nota, lx + 15, ly + 36, w - 30);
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
    const conLuci = luciTerraAttive();
    marcatoriVisibili = ordine.flatMap(d => {
      const vertice = verticiCitta.get(d.id);
      const [x, y, visibile, profondita] = proiettaVertice(vertice);
      if (!visibile || (!mete && profondita < .08)) return [];
      const sel = d.id === selezionata, hov = d.id === sopra;
      return [{ d, x, y, sel, notte: conLuci && luceVertice(vertice) < -.02,
        r: sel ? 7 : hov ? 5.5 : giorno && !mete ? 4.75 : mete ? 3.7 : 2.5 }];
    });
    if (mete || giorno) separaPunti(marcatoriVisibili);
    const colori = {
      ES: ["#C60B1E", "#FFC400"], PT: ["#046A38", "#DA291C"], GR: ["#0D5EAF", "#FFFFFF"],
      CZ: ["#11457E", "#D7141A"], DE: ["#1A1A1A", "#DD0000"], DK: ["#C8102E", "#FFFFFF"],
    };
    for (const { d, x, y, sel, r, notte } of marcatoriVisibili.slice().reverse()) {
      if (sel) {
        ctx.beginPath();
        const pulsazione = meno() ? 0 : (Math.sin(ora / 420) + 1) / 2;
        ctx.arc(x, y, opz.evidenzaLaterale ? 14 + pulsazione * 6 : 11, 0, Math.PI * 2);
        ctx.fillStyle = accentuato(accento, opz.evidenzaLaterale ? .12 : .16);
        ctx.fill();
      }
      if (notte) {
        const alone = ctx.createRadialGradient(x, y, r * .4, x, y, r * 2.8);
        alone.addColorStop(0, "rgba(255,170,70,.75)");
        alone.addColorStop(1, "rgba(255,170,70,0)");
        ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = alone; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r * .85, 0, Math.PI * 2);
        ctx.fillStyle = "#FFF4D6"; ctx.fill();
        continue;
      }
      const [riempimento, bordo] = giorno && !mete ? colori[d.codicePaese] ?? [accento, "#FFFFFF"]
        : [sel || giorno ? accento : "#FFFFFF", opz.evidenzaLaterale && sel ? "#FFFFFF" : accento];
      ctx.beginPath();
      ctx.arc(x, y, giorno ? Math.max(r, 4.4) : r, 0, Math.PI * 2);
      ctx.fillStyle = riempimento;
      ctx.fill();
      ctx.lineWidth = giorno && !mete ? 2.5 : sel ? 2.2 : 1.5;
      ctx.strokeStyle = bordo;
      ctx.stroke();
    }
    const ingombri = (mete || giorno) && marcatoriVisibili.map(({ x, y, r }) => {
      const lato = r + 1;
      return [x - lato, y - lato, 2 * lato, 2 * lato];
    });
    for (const { d, x, y, sel, notte } of marcatoriVisibili) {
      const posizione = posizioni && !sel ? posizioni.get(d.id) : null;
      etichetta(d, x, y, sel, sel || d.id === sopra, posizione, ingombri, notte);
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
  function etichetta(d, x, y, forte, obbligata, posizione, marcatori, notte) {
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
      testoMappa(testo, lx + 1, ly + h / 2, 12, false, notte);
      return;
    }
    pillola(testo, lx, ly, w, h, margine, forte);
  }

  function etichettaPaese({ nome, totale, x, y }) {
    const testo = `${nome} · ${totale} ciudades`;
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
    inquadra, centroComune, istantanea, pausa,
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
    fotogramma = null;
    let fineVolo;
    const dt = Math.min(34, ora - (ultimoFotogramma || ora - 16));
    ultimoFotogramma = ora;
    const minuto = Math.floor(Date.now() / 60000);
    if (giorno && ultimaLuce !== minuto) {
      ultimaLuce = minuto;
      sole = posizioneSole(oraSole());
      vettoreSole = creaVertice(sole.lon, sole.lat);
      if (luciTerraAttive()) percorsiArchi.delete(confini);
      versioneSfondo = -1;
      daRidisegnare = true;
    }
    if (volo) {
      const quota = meno() ? 1 : limita((ora - volo.inizio) / volo.durata, 0, 1);
      const k = volo.dopo ? ZoomCitta.curvaVolo(quota) : quota * quota * (3 - 2 * quota);
      lon0 = avvolgi(volo.da.lon + avvolgi(volo.a.lon - volo.da.lon) * k);
      lat0 = volo.da.lat + (volo.a.lat - volo.da.lat) * k;
      if (quota === 1) {
        fineVolo = volo.dopo;
        volo = null;
      }
    } else if (!trascina && Math.abs(vel) > .01) {
      lon0 = avvolgi(lon0 - vel * dt / 16.67);
      vel *= Math.pow(.85, dt / 16.67);
    } else if (!trascina && !inPausa && !meno() && !selezionata && !paeseAttivo && !paeseAlTocco && ora - ultimoUso > 2500) {
      const distanza = Math.abs(avvolgi(lon0 - EUROPA));
      const t = limita((distanza - 35) / (110 - 35), 0, 1);
      const morbido = t * t * (3 - 2 * t);
      lon0 = avvolgi(lon0 - (LENTA + (VELOCE - LENTA) * morbido) * dt);
    }
    const k = meno() ? 1 : 1 - Math.exp(-dt / 100);
    sposta = Math.abs(spostaMeta - sposta) < .001 ? spostaMeta : sposta + (spostaMeta - sposta) * k;
    zoom = Math.abs(zoomMeta - zoom) < .001 ? zoomMeta : zoom + (zoomMeta - zoom) * k;
    const versione = versioneProiezione;
    aggiornaProiezione();
    const inMovimento = versione !== versioneProiezione || Boolean(trascina?.mosso);
    if (textureInMovimento !== inMovimento) {
      textureInMovimento = inMovimento;
      if (!terraWebGL) {
        versioneSfondo = -1;
        daRidisegnare = true;
      }
    }
    if (daRidisegnare || versione !== versioneProiezione || (opz.evidenzaLaterale && selezionata && !meno())) {
      daRidisegnare = false;
      const aggiornamenti = texture.aggiornamenti;
      const inizioDisegno = terraWebGL ? 0 : performance.now();
      sorvolo();
      disegna(ora);
      if (!terraWebGL && texture.luci.length && texture.aggiornamenti !== aggiornamenti) {
        adattaTexture(performance.now() - inizioDisegno, ora);
      }
    }
    fineVolo?.();
    if (!sospeso) fotogramma = requestAnimationFrame(passo);
  }
  fotogramma = requestAnimationFrame(passo);

  function pausa(stato, fermaDisegno = false) {
    inPausa = stato;
    if (sospeso === fermaDisegno) return;
    sospeso = fermaDisegno;
    if (sospeso) {
      cancelAnimationFrame(fotogramma);
      fotogramma = null;
    } else {
      ultimoUso = performance.now();
      daRidisegnare = true;
      if (vicinoMappa) richiediMappa();
      else if (!fotogramma) fotogramma = requestAnimationFrame(passo);
    }
  }

  function anima(a, durata, dopo) {
    vel = 0;
    ultimoUso = performance.now();
    volo = { da: { lon: lon0, lat: lat0 }, a, inizio: ultimoUso, durata, dopo };
  }

  function vaiA(id) {
    const d = perId.get(id);
    if (!d || (posizioni && !posizioni.has(id))) return;
    const [lon, lat] = (mete && inquadraturaMete(d)) || [d.lon, limita(d.lat - 5, -89, 89)];
    anima({ lon, lat }, mete ? 1100 : 560);
  }

  async function istantanea(id) {
    const citta = perId.get(id), vertice = verticiCitta.get(id);
    if (!citta || !W || !Hh || meno()) return;
    aggiornaProiezione();
    const [px, py, visibile, profondita] = proiettaVertice(vertice);
    if (vicinoMappa) {
      if (!visibile || px < 0 || px > W || py < 0 || py > Hh) {
        applicaCamera({ ...inquadratura, lon: citta.lon, lat: citta.lat, x: .5, y: .5 });
      }
    } else {
      pausa(true);
      vel = 0;
      if (profondita < .75) await new Promise(dopo => anima(citta, 300, dopo));
    }
    if (meno()) return;
    aggiornaProiezione();
    aggiornaSfondo();
    const [x, y] = proiettaVertice(vertice);
    const immagine = document.createElement("canvas");
    immagine.width = sfondo.width;
    immagine.height = sfondo.height;
    immagine.getContext("2d").drawImage(sfondo, 0, 0);
    const pin = document.createElement("canvas");
    pin.width = Math.round(48 * scalaTela);
    pin.height = Math.round(52 * scalaTela);
    ctx = pin.getContext("2d");
    ctx.scale(scalaTela, scalaTela);
    goccia(24, 45, W > 760 ? 1.2 : 1);
    ctx = contestoTela;
    return { x, y, immagine, pin };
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
    vaiA, istantanea, pausa,
    seleziona,
    selezionaPaese,
    sposta(f) { spostaMeta = f; },
    stato: () => ({ lon0, lat0, R, cx, cy, punti, selezionata, paese: paeseAttivo, paeseSotto: (paeseSotto ?? paeseAlTocco)?.codice ?? null }),
    distruggi() {
      cancelAnimationFrame(fotogramma);
      ro.disconnect();
      window.removeEventListener("resize", misura);
      liberaTerraWebGL();
    }
  };
}

Globo.altezzaSole = (punto, data) => altezzaSole(punto, posizioneSole(data));
Globo.inLuce = (punto, data) => Globo.altezzaSole(punto, data) > 0;
