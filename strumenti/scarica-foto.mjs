#!/usr/bin/env node
// Node 22+. node strumenti/scarica-foto.mjs
// --candidati <json> raccoglie le foto per la revisione, senza modificarle sul sito.
// --ricerche <json> aggiunge termini per posizione. --scelte <json> applica la revisione.
import { access, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const radice = fileURLToPath(new URL("../", import.meta.url));
const riferimenti = join(radice, "riferimenti/citta_pilota");
const sito = join(radice, "sito");
const manifest = join(sito, "data/foto-citta.json");
const origine = "https://unsplash.com";
const agente = "HANDOVER/1.0 (https://github.com/Fi2ippo/handover-prototipo/issues)";
const { values: opzioni } = parseArgs({ options: {
  candidati: { type: "string" }, ricerche: { type: "string" }, scelte: { type: "string" },
} });

const leggi = async file => JSON.parse(await readFile(file, "utf8"));
const scrivi = (file, dati) => writeFile(file, JSON.stringify(dati, null, 2) + "\n");
const esiste = file => access(file).then(() => true, errore => {
  if (errore.code !== "ENOENT") throw errore;
  return false;
});
const { citta } = await leggi(join(riferimenti, "immagini-citta.json"));
const precedenti = await esiste(manifest) ? (await leggi(manifest)).foto : [];
const ricerche = opzioni.ricerche ? await leggi(opzioni.ricerche) : {};
const revisione = opzioni.scelte ? await leggi(opzioni.scelte) : {};
const nomi = {
  copertina: "Copertina", mattina: "Mattina", pomeriggio: "Pomeriggio", sera: "Sera",
  "uscita-1": "Uscita 1", "uscita-2": "Uscita 2", "uscita-3": "Uscita 3",
};

function posizioni(dati) {
  return [
    ["copertina", dati.copertina],
    ...dati.giorno.map((voce, i) => [["mattina", "pomeriggio", "sera"][i], voce]),
    ...dati.uscite.map((voce, i) => ["uscita-" + (i + 1), voce]),
  ];
}

// Termini brevi per circoscrivere la ricerca al luogo della scena.
const luoghi = {
  "es-malaga": ["university of malaga", "malagueta beach", "malaga tapas bar", "caminito del rey", "spanish tapas table", "alhambra granada"],
  "pt-lisbon": ["university of lisbon", "alfama tram", "", "pena palace", "costa da caparica", "cascais beach"],
  "es-barcelona": ["universitat de barcelona", "barceloneta beach", "el born barcelona", "montserrat monastery", "park guell", "sitges beach"],
  "gr-athens": ["university of athens", "", "mount lycabettus", "temple of poseidon sounion", "aegina harbor", "delphi ruins"],
  "cz-prague": ["prague old town", "petrin hill prague", "naplavka prague", "cesky krumlov", "kutna hora", "karlstejn castle"],
  "de-berlin": ["humboldt university berlin", "tempelhofer feld", "spree berlin", "sanssouci potsdam", "mauerpark berlin", "teufelsberg berlin"],
  "dk-copenhagen": ["university of copenhagen", "christianshavn canal", "reffen copenhagen", "louisiana museum denmark", "kronborg castle", "oresund bridge"],
};
const lavori = Object.entries(citta).flatMap(([id, dati]) => posizioni(dati).map(([posizione, voce], i) =>
  ({ id, dati, posizione, voce, chiave: id + "/" + posizione, luogo: luoghi[id]?.[i - 1] })));

async function chiedi(url) {
  for (let i = 0; ; i++) {
    const risposta = await fetch(url, { headers: { "User-Agent": agente }, signal: AbortSignal.timeout(30000) })
      .catch(errore => { if (i === 2) throw errore; });
    if (risposta?.ok) return risposta;
    const stato = risposta?.status;
    await risposta?.body?.cancel();
    if (i === 2 || (stato && ![429, 500, 502, 503, 504].includes(stato))) {
      throw Object.assign(new Error("HTTP " + stato), { stato });
    }
    await new Promise(fine => setTimeout(fine, 1000 * 2 ** i));
  }
}

async function paginaPubblica(percorso) {
  const html = await (await chiedi(origine + percorso)).text();
  const cache = html.match(/window\.__DEHYDRATED_DATA__\s*=\s*("(?:[^"\\]|\\.)*");/);
  if (!cache) throw new Error("Dati della pagina Unsplash assenti");
  return JSON.parse(JSON.parse(cache[1])).queryClientCache.queries;
}

let napiDisponibile = true;
async function cerca(testo) {
  if (napiDisponibile) {
    const query = new URLSearchParams({ query: testo, per_page: 30, orientation: "landscape" });
    try {
      return (await (await chiedi(origine + "/napi/search/photos?" + query)).json()).results;
    } catch (errore) {
      if (![401, 403].includes(errore.stato)) throw errore;
      napiDisponibile = false;
    }
  }
  const slug = testo.trim().toLowerCase().split(/\s+/).map(encodeURIComponent).join("-");
  const dati = await paginaPubblica("/s/photos/" + slug);
  return dati.find(query => query.queryKey[2] === "/search/photos")?.state.data?.pages.flatMap(p => p.results) ?? [];
}

const idValido = id => /^[a-zA-Z0-9_-]{11}$/.test(id);
function fotografia(dati) {
  if (!dati || !idValido(dati.id) || dati.asset_type !== "photo" || dati.premium || dati.plus ||
      dati.sponsorship || !dati.urls?.raw?.startsWith("https://images.unsplash.com/") || !dati.user?.name) return null;
  return {
    unsplash: dati.id, autore: dati.user.name,
    urlAutore: origine + "/@" + encodeURIComponent(dati.user.username),
    urlFoto: origine + "/photos/" + dati.id,
    immagine: dati.urls.raw,
    larghezza: dati.width, altezza: dati.height,
    descrizione: [dati.description, dati.alt_description, dati.location?.name]
      .filter(Boolean).join(" · ").replace(/\s+/g, " ").slice(0, 400),
  };
}

async function trovaFoto(id) {
  if (!idValido(id)) throw new Error("ID Unsplash non valido: " + id);
  const dati = await paginaPubblica("/photos/" + id);
  const foto = dati.map(query => query.state.data)
    .find(voce => voce?.id === id && voce.width);
  return fotografia(foto);
}

const scarta = /\b(?:black and white|monochrome|logo|map of|mockup|illustration|selfie|construction site|cloudy winter day)\b/i;
const luce = /\b(?:sunset|golden hour|golden light|sunrise|dusk|sunny|sunlight|warm light)\b/i;
const vita = /\b(?:people|friends|crowd|students|cyclists|surfers|person|crowded|walking|riding)\b/i;
const normalizza = testo => testo.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function cercaAdatta(foto) {
  return foto && foto.larghezza >= 2400 && foto.larghezza > foto.altezza && !scarta.test(foto.descrizione);
}

async function candidati(lavoro, tutti) {
  const { voce, luogo, chiave } = lavoro;
  const semplice = luogo || voce.cerca;
  const termini = [voce.cerca, semplice + " sunset", semplice + " people", semplice, ...(ricerche[chiave] ?? [])];
  const paroleLuogo = normalizza(semplice).match(/\b[a-z]{4,}\b/g) ?? [];
  const risultati = new Map();
  for (const testo of new Set(termini)) {
    const gruppo = await cerca(testo).catch(errore => {
      if (errore.stato === 404) return [];
      throw errore;
    });
    for (const [indice, dati] of gruppo.entries()) {
      const foto = fotografia(dati);
      if (!cercaAdatta(foto)) continue;
      const descrizione = normalizza(foto.descrizione);
      const pertinenza = paroleLuogo.filter(parola => descrizione.includes(parola)).length;
      const atmosfera = (luce.test(foto.descrizione) ? 5 : 0) + (vita.test(foto.descrizione) ? 3 : 0);
      if (!tutti && (!pertinenza || !atmosfera)) continue;
      const punteggio = atmosfera + (tutti ? 0 : pertinenza * 6) - indice / 10;
      const precedente = risultati.get(foto.unsplash);
      if (!precedente || punteggio > precedente.punteggio) risultati.set(foto.unsplash, { ...foto, punteggio, ricerca: testo });
    }
    if (!tutti && risultati.size >= 8) break;
  }
  return [...risultati.values()].sort((a, b) => b.punteggio - a.punteggio || b.larghezza - a.larghezza);
}

async function inParallelo(elenco, azione, quanti = 3) {
  let prossimo = 0;
  await Promise.all(Array.from({ length: quanti }, async () => {
    while (prossimo < elenco.length) {
      const indice = prossimo++;
      await azione(elenco[indice], indice);
    }
  }));
}

if (opzioni.candidati) {
  const raccolta = await esiste(opzioni.candidati) ? await leggi(opzioni.candidati) : {};
  await inParallelo(lavori.filter(lavoro => !Object.hasOwn(raccolta, lavoro.chiave)), async lavoro => {
    try {
      const { voce, chiave } = lavoro;
      raccolta[chiave] = voce.unsplash ? [await trovaFoto(voce.unsplash)].filter(Boolean) : await candidati(lavoro, true);
      console.log(chiave, raccolta[chiave].length, "risultati");
    } catch (errore) {
      console.error(lavoro.chiave, errore.message);
      process.exitCode = 1;
    }
  });
  await scrivi(opzioni.candidati, raccolta);
}

function percorsoSito(lavoro) {
  return join(sito, "img/citta", lavoro.id, lavoro.posizione + ".jpg");
}

function percorsoProvino(lavoro, indice) {
  return "provini/" + lavoro.chiave + "-" + (indice + 1) + ".jpg";
}

function larghezzaJpeg(byte) {
  if (byte[0] !== 0xff || byte[1] !== 0xd8) return 0;
  let i = 2;
  while (i + 8 < byte.length && byte[i] === 0xff) {
    if (byte[i + 1] === 0xff) { i++; continue; }
    if ([0xc0, 0xc1, 0xc2, 0xc3].includes(byte[i + 1])) return byte.readUInt16BE(i + 7);
    if (byte[i + 1] === 0xda) break;
    const lunghezza = byte.readUInt16BE(i + 2);
    if (lunghezza < 2) break;
    i += lunghezza + 2;
  }
  return 0;
}

async function scarica(foto, larghezza, destinazione, fissa = false) {
  if (!idValido(foto.unsplash)) throw new Error("ID Unsplash non valido");
  const url = fissa ? new URL(origine + "/photos/" + foto.unsplash + "/download?force=true&w=" + larghezza)
    : new URL(foto.immagine);
  if (!fissa) {
    if (url.origin !== "https://images.unsplash.com") throw new Error("Indirizzo Unsplash non valido");
    url.search = new URLSearchParams({ w: larghezza, fm: "jpg", q: 85 });
  }
  const risposta = await chiedi(url);
  if (new URL(risposta.url).origin !== "https://images.unsplash.com") {
    await risposta.body?.cancel();
    throw new Error("Scaricamento da un dominio non previsto");
  }
  const byte = Buffer.from(await risposta.arrayBuffer());
  if (larghezzaJpeg(byte) !== larghezza) throw new Error("JPEG non valido o larghezza diversa da " + larghezza + " px");
  await salvaFoto(destinazione, byte);
}

async function salvaFoto(destinazione, byte) {
  await mkdir(dirname(destinazione), { recursive: true });
  const temporaneo = destinazione + "." + process.pid + ".tmp";
  await writeFile(temporaneo, byte);
  await rename(temporaneo, destinazione);
}

function credito({ unsplash, autore, urlAutore, urlFoto, immagine }) {
  return { unsplash, autore, urlAutore, urlFoto, immagine };
}

async function prepara(lavoro) {
  const { id, posizione, voce, chiave } = lavoro;
  const richiesta = voce.unsplash ?? voce.cerca;
  const precedente = precedenti.find(f => f.citta === id && f.posizione === posizione && Object.hasOwn(f, "candidati"));
  const stessaRichiesta = precedente?.richiesta === richiesta;
  const stessaRicerca = !voce.unsplash && precedente?.ricerca === richiesta;
  const scelta = revisione[chiave];
  const percorso = percorsoSito(lavoro);
  const larghezza = posizione === "copertina" ? 2400 : 1400;
  let riserve = precedente?.candidati ?? [];
  let nota = stessaRichiesta || stessaRicerca || voce.unsplash ? precedente?.nota : undefined;
  let foto;

  if (voce.unsplash) {
    foto = [precedente, ...riserve].find(p => p?.unsplash === voce.unsplash) ?? await trovaFoto(voce.unsplash);
  } else if (scelta) {
    riserve = scelta.candidati.filter(cercaAdatta).slice(0, 3).map(credito);
    foto = riserve[0];
    nota = scelta.nota;
  } else if (stessaRichiesta) {
    foto = precedente.unsplash ? precedente : null;
  } else if (stessaRicerca) {
    foto = riserve[0];
  } else {
    riserve = (await candidati(lavoro, false)).slice(0, 3).map(credito);
    foto = riserve[0];
  }

  if (!foto) {
    return { citta: id, posizione, richiesta, candidati: [], nota: nota ?? "Nessuna foto gratuita adatta trovata." };
  }

  const invariata = precedente?.unsplash === foto.unsplash && await esiste(percorso);
  const precedentiPerIndice = precedente?.candidati ?? [];
  const provini = [];
  for (const [indice, riserva] of riserve.entries()) {
    const relativo = percorsoProvino(lavoro, indice);
    const destinazione = join(riferimenti, relativo);
    if (riserva.unsplash !== precedentiPerIndice[indice]?.unsplash || !await esiste(destinazione)) {
      if (invariata && larghezza === 1400 && riserva.unsplash === foto.unsplash) {
        await salvaFoto(destinazione, await readFile(percorso));
      } else {
        await scarica(riserva, 1400, destinazione);
      }
    }
    provini.push({ ...riserva, provino: relativo });
  }

  if (!invariata) {
    const provino = provini.find(p => p.unsplash === foto.unsplash);
    if (!voce.unsplash && provino && larghezza === 1400) {
      await salvaFoto(percorso, await readFile(join(riferimenti, provino.provino)));
    } else {
      await scarica(foto, larghezza, percorso, Boolean(voce.unsplash));
    }
  }

  const ricerca = voce.cerca ?? precedente?.ricerca ??
    (precedente?.candidati.length && !idValido(precedente.richiesta) ? precedente.richiesta : undefined);
  return {
    citta: id, posizione, richiesta, ...credito(foto), larghezza, candidati: provini,
    ...(ricerca && ricerca !== richiesta ? { ricerca } : {}),
    ...(nota ? { nota } : {}),
  };
}

const esc = testo => String(testo ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function pagina(titolo, corpo, galleria = false) {
  const base = galleria ? "../../sito/" : "";
  return `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="generator" content="HANDOVER · scarica-foto.mjs">
  <title>HANDOVER · ${titolo}</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="${base}css/home.css">
  <link rel="stylesheet" href="${base}css/pagine.css">
  ${galleria ? "" : '<link rel="stylesheet" href="css/azzera.css">'}
  <style>
    .foto-citta {margin-block:48px}
    .foto-citta h2 {margin-bottom:8px}
    .foto-riga {border-top:1px solid var(--riga);padding-block:18px}
    .foto-riga h3 {margin:0 0 12px}
    .foto-riga h3 small,.foto-nota {color:var(--testo-2);font-size:14px}
    .foto-griglia {display:grid;grid-template-columns:minmax(0,2fr) repeat(2,minmax(0,1fr));align-items:start;gap:16px}
    .foto-griglia figure {margin:0;overflow:hidden;border-radius:12px;background:var(--tenue)}
    .foto-griglia img,.foto-assente {display:block;width:100%;aspect-ratio:3/2;object-fit:cover}
    .foto-assente {display:grid;place-items:center;color:var(--testo-2)}
    .foto-griglia figcaption {padding:10px 12px;overflow-wrap:anywhere;font-size:14px}
    .foto-elenco {padding-left:20px;line-height:1.8}
    @media (max-width:640px) {
      .foto-griglia {grid-template-columns:repeat(2,minmax(0,1fr))}
      .foto-griglia figure:first-child {grid-column:1/-1}
    }
  </style>
</head>
<body>
  <main class="pagina">
    <a class="marchio" href="${base}index.html">HANDOVER</a>
    <h1 class="h1">${titolo}</h1>
    ${corpo}
  </main>
  ${galleria ? "" : '<script src="js/azzera.js"></script>'}
</body>
</html>
`;
}

function figura(foto, percorso, ruolo) {
  const immagine = foto ? `<img loading="lazy" src="${esc(percorso)}" alt="">` :
    '<div class="foto-assente">Foto da inserire</div>';
  const didascalia = foto ? `<strong>${ruolo}</strong><br><a href="${esc(foto.urlFoto)}">${foto.unsplash}</a> · ${esc(foto.autore)}` : ruolo;
  return `<figure>${immagine}<figcaption>${didascalia}</figcaption></figure>`;
}

async function pubblica(foto) {
  const perCitta = Object.entries(citta).map(([id, dati]) => [dati, foto.filter(f => f.citta === id)]);
  const crediti = perCitta.map(([dati, voci]) => `<section class="foto-citta"><h2>${esc(dati.nome)}</h2>
    <ul class="foto-elenco">${voci.filter(f => f.unsplash).map(f => `<li>${nomi[f.posizione]} ·
      <a href="${esc(f.urlFoto)}">Foto di ${esc(f.autore)} su Unsplash</a> ·
      <a href="${esc(f.urlAutore)}">Profilo</a></li>`).join("")}</ul></section>`).join("\n");
  const galleria = perCitta.map(([dati, voci]) => `<section class="foto-citta"><h2>${esc(dati.nome)}</h2>
    <p class="lead">${esc(dati.frase)}</p>
    ${posizioni(dati).map(([posizione, voce]) => {
      const f = voci.find(f => f.posizione === posizione);
      const scelta = f?.unsplash ? f : null;
      const alternative = f?.candidati.filter(p => p.unsplash !== f.unsplash).slice(0, 2) ?? [];
      const grande = scelta ? `../../sito/img/citta/${f.citta}/${posizione}.jpg` : "";
      return `<article class="foto-riga"><h3>${nomi[posizione]} · <small>${esc(voce.titolo ?? voce.nota ?? dati.nome)}</small></h3>
        <div class="foto-griglia">${figura(scelta, grande, scelta ? "Scelta" : "Nessuna foto")}
        ${alternative.map((p, i) => figura(p, p.provino, "Riserva " + (i + 1))).join("")}</div>
        ${f?.nota ? `<p class="foto-nota">${esc(f.nota)}</p>` : ""}</article>`;
    }).join("\n")}</section>`).join("\n");
  await Promise.all([
    scrivi(manifest, { fonte: "Unsplash", licenza: origine + "/license", foto }),
    writeFile(join(sito, "crediti.html"), pagina("Crediti foto",
      '<p class="lead">Fotografie disponibili con <a href="https://unsplash.com/license">licenza Unsplash</a>.</p>' + crediti)),
    writeFile(join(riferimenti, "galleria.html"), pagina("Provini delle foto", galleria, true)),
  ]);
}

async function aggiornaTesti() {
  const file = join(sito, "data/pagina-citta-prova.json");
  const testi = await esiste(file) ? await leggi(file) : { predefinita: { scene: [], uscite: [] } };
  for (const [id, dati] of Object.entries(citta)) {
    testi[id] = {
      frase: dati.frase,
      scene: dati.giorno.map(({ quando, titolo, sottotitolo }) => ({ quando, titolo, sottotitolo })),
      uscite: dati.uscite.map(({ data, titolo, descrizione }) => ({ data, titolo, sottotitolo: descrizione })),
      studenti: dati.studenti,
    };
  }
  await scrivi(file, testi);
}

if (!opzioni.candidati) {
  const foto = [];
  await inParallelo(lavori, async (lavoro, indice) => {
    try {
      const risultato = await prepara(lavoro);
      foto[indice] = risultato;
      console.log(lavoro.chiave, risultato.unsplash ?? risultato.nota);
    } catch (errore) {
      console.error(lavoro.chiave, errore.message);
      process.exitCode = 1;
      // Se la rete cade, conserva i crediti Unsplash già verificati.
      foto[indice] = precedenti.find(f => f.citta === lavoro.id &&
        f.posizione === lavoro.posizione && Object.hasOwn(f, "candidati")) ?? {
        citta: lavoro.id, posizione: lavoro.posizione, candidati: [], nota: "Scaricamento incompleto. Rilancia lo script.",
      };
    }
  });
  await Promise.all([pubblica(foto), aggiornaTesti()]);
}
