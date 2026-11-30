import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';

const origine = new URL('../dati/HANDOVER_DESTINATIONS/data/', import.meta.url);
const uscita = new URL('../sito/data/', import.meta.url);
const cartellaSchede = new URL('schede/', uscita);

async function leggi(nome, chiave) {
  return JSON.parse(await readFile(new URL(nome + '.json', origine), 'utf8'))[chiave];
}

const [citta, paesi, costi, climi, trasporti, elenchi, istituti, indicatori, fonti,
  lingue, stagioni, pratiche] = await Promise.all([
  leggi('cities', 'citta'),
  leggi('countries', 'paesi'),
  leggi('city-costs', 'costi'),
  leggi('city-climate', 'clima'),
  leggi('city-transport', 'trasporti'),
  leggi('city-universities', 'universita'),
  leggi('institutions', 'istituti'),
  leggi('city-indicators', 'indicatori'),
  leggi('sources', 'fonti'),
  leggi('city-languages', 'lingue'),
  leggi('city-climate-seasons', 'clima_stagioni'),
  leggi('city-practical', 'pratiche'),
]);
const nomi = JSON.parse(await readFile(new URL('nomi-it.json', import.meta.url), 'utf8'));
const perCitta = (lista) => new Map(lista.map((voce) => [voce.city_id, voce]));
const costiPerCitta = perCitta(costi);
const climaPerCitta = perCitta(climi);
const trasportiPerCitta = perCitta(trasporti);
const indicatoriPerCitta = perCitta(indicatori);
const paesiPerIso = new Map(paesi.map((voce) => [voce.iso, voce.nome_it]));
const fontiPerId = new Map(fonti.map((voce) => [voce.id, voce]));
const linguePerCitta = perCitta(lingue);
const stagioniPerCitta = perCitta(stagioni);
const pratichePerCitta = perCitta(pratiche);

function raggruppaPerCitta(lista) {
  const gruppi = new Map();
  for (const voce of lista) {
    if (!voce.city_id) continue;
    if (!gruppi.has(voce.city_id)) gruppi.set(voce.city_id, []);
    gruppi.get(voce.city_id).push(voce);
  }
  return gruppi;
}

const istitutiPerCitta = raggruppaPerCitta(istituti);
const elenchiPerCitta = raggruppaPerCitta(elenchi);
const vociDaPubblicare = citta.filter((voce) =>
  voce.citta_universitaria_erasmus || voce.livello === 'B' || voce.id === 'es-malaga');
const vociConScheda = vociDaPubblicare.filter(({ id, livello }) => livello === 'B' || id === 'es-malaga'
  || linguePerCitta.has(id) || stagioniPerCitta.has(id) || pratichePerCitta.has(id));
const haApprofondimento = (id) => Boolean(trasportiPerCitta.has(id) || climaPerCitta.has(id)
  || misura(costiPerCitta.get(id)?.affitto_stanza_condivisa)?.value != null);

function datiBrevi(voce) {
  const lingua = linguePerCitta.get(voce.id);
  const clima = stagioniPerCitta.get(voce.id);
  const mezzi = pratichePerCitta.get(voce.id)?.trasporti;
  const nome = nomi.citta[voce.id] ?? voce.nome_ufficiale;
  return {
    id: voce.id,
    nome,
    nomeUfficiale: voce.nome_ufficiale,
    alias: [...new Set([voce.nome_ufficiale, voce.nome_studcasa].filter(s => s && s !== nome))],
    paese: paesiPerIso.get(voce.paese) ?? nomi.paesi[voce.paese],
    codicePaese: voce.paese,
    lat: voce.coordinate.lat,
    lon: voce.coordinate.lon,
    fuso: voce.fuso_iana,
    valuta: voce.valuta,
    lingue: disponibile(lingua) ? lingua.etichetta : null,
    climaStagioni: disponibile(clima) ? clima.temperatura_media_c : null,
    trasporti: disponibile(mezzi) ? mezzi.riga : null,
    capitale: voce.is_capital,
    universita: voce.eche?.universita ?? null,
    approfondita: haApprofondimento(voce.id),
  };
}

function disponibile(dato) {
  return dato && dato.verification_status !== 'unavailable';
}

function dettaglio(dato, contenuto, consultata = dato?.retrieved_at) {
  if (!dato) return null;
  const { verification_status, source_id, nota } = dato;
  const fonte = fontiPerId.get(source_id);
  return {
    ...contenuto,
    verification_status,
    source_id: source_id ?? null,
    fonte: fonte ? { nome: fonte.nome, url: fonte.url } : null,
    periodo: dato.periodo ?? dato.reference_period ?? null,
    consultata: consultata ?? fonte?.consultata ?? null,
    nota: nota ?? null,
  };
}

function misura(dato) {
  if (!dato || natoDaApp(dato)) return null;
  const { value, unit, verification_status, source_id, reference_period, measure, selection_reason, price_type } = dato;
  return { value, unit, verification_status, source_id, reference_period, measure, selection_reason, price_type };
}

function natoDaApp(dato) {
  return dato.source_id?.startsWith('erasmusapp_') || dato.source_nature === 'crowdsourcing_studenti';
}

function universitaDellaCitta(id) {
  const elenco = istitutiPerCitta.get(id);
  if (elenco) {
    return elenco.filter((voce) => ['universita', 'universita_arte'].includes(voce.tipo))
      .map(({ nome_legale, sito, tipo, tipo_status, erasmus_code, verification_status, source_id }) =>
        ({ nome_legale, sito, tipo, tipo_status, erasmus_code, verification_status, source_id }));
  }
  return (elenchiPerCitta.get(id) ?? []).map(({ nome_ufficiale, sito, lingue_insegnamento, verification_status, source_id }) =>
    ({ nome_legale: nome_ufficiale, sito, lingue_insegnamento, verification_status, source_id }));
}

function creaScheda(id) {
  const datiCosti = costiPerCitta.get(id);
  const datiClima = climaPerCitta.get(id);
  const datiTrasporti = trasportiPerCitta.get(id);
  const datiIndicatori = indicatoriPerCitta.get(id);
  const costi = {
    affitto_stanza_condivisa: misura(datiCosti?.affitto_stanza_condivisa),
    altre_misure_alloggio: (datiCosti?.altre_misure_alloggio ?? []).map(misura).filter(Boolean),
    costo_vita_senza_affitto: misura(datiCosti?.costo_vita_senza_affitto),
  };
  let clima = null;
  if (datiClima) {
    const { stazione, periodo, source_id, verification_status, temperatura_media_c, temperatura_massima_c,
      temperatura_minima_c, precipitazione_mm, medie_stagionali_c, mese_piu_caldo, mese_piu_freddo,
      consigli_valigia } = datiClima;
    clima = { stazione, periodo, source_id, verification_status, temperatura_media_c, temperatura_massima_c,
      temperatura_minima_c, precipitazione_mm, medie_stagionali_c, mese_piu_caldo, mese_piu_freddo,
      consigli_valigia };
  }
  let trasporti = null;
  if (datiTrasporti) {
    const { ente, abbonamento_mensile, agevolazione_studenti, requisiti, valida_per_erasmus } = datiTrasporti;
    trasporti = { ente, abbonamento_mensile: misura(abbonamento_mensile),
      agevolazione_studenti: misura(agevolazione_studenti), requisiti, valida_per_erasmus };
  }
  const indicatori = datiIndicatori ? {
    inverno: clima ? datiIndicatori.inverno : null,
    affitto_stanza_rispetto_a_malaga: datiIndicatori.affitto_stanza_rispetto_a_malaga?.valore ?? null,
    sconto_trasporti_per_erasmus: trasporti ? datiIndicatori.sconto_trasporti_per_erasmus : null,
    lingua_locale: datiIndicatori.lingua_locale ?? null,
  } : null;

  const lingua = linguePerCitta.get(id);
  const stagioni = stagioniPerCitta.get(id);
  const pratiche = pratichePerCitta.get(id);
  const quartieri = pratiche?.quartieri_studenti;
  const trasportiBrevi = pratiche?.trasporti;
  const vita = pratiche?.vita_erasmus;
  const scheda = {
    id, costi, clima, trasporti, universita: universitaDellaCitta(id), indicatori,
    lingue: dettaglio(lingua, { etichetta: disponibile(lingua) ? lingua.etichetta : null }),
    climaStagioni: dettaglio(stagioni, {
      temperatura_media_c: disponibile(stagioni) ? stagioni.temperatura_media_c : null,
      stazione: stagioni?.stazione ? { nome: stagioni.stazione.nome } : null,
    }),
    pratiche: {
      trasporti: dettaglio(trasportiBrevi, {
        riga: disponibile(trasportiBrevi) ? trasportiBrevi.riga : null,
        metodo: trasportiBrevi?.metodo ?? null,
      }, pratiche?.retrieved_at),
      quartieri_studenti: dettaglio(quartieri, {
        valori: disponibile(quartieri) ? quartieri.valori?.slice(0, 3) ?? null : null,
      }, pratiche?.retrieved_at),
      vita_erasmus: dettaglio(vita, { testo: disponibile(vita) ? vita.testo : null }, pratiche?.retrieved_at),
    },
  };
  const riferimenti = new Set(['geonames', 'eche_2026']);
  function raccogliFonti(dato) {
    if (!dato || typeof dato !== 'object') return;
    if (dato.source_id) riferimenti.add(dato.source_id);
    Object.values(dato).forEach(raccogliFonti);
  }
  raccogliFonti(scheda);
  return { ...scheda, fonti: [...riferimenti].sort() };
}

const catalogo = vociDaPubblicare.map(datiBrevi);
const schede = vociConScheda.map(({ id }) => creaScheda(id));
const fontiCitate = [...new Set(schede.flatMap((scheda) => scheda.fonti))].sort().map((id) => {
  const fonte = fontiPerId.get(id);
  if (!fonte) throw new Error('Fonte assente nel registro: ' + id);
  const { nome, ente, url, consultata, licenza } = fonte;
  return { id, nome, ente, url, consultata, licenza };
});

function scrivi(cartella, nome, dato, compatto = false) {
  return writeFile(new URL(nome + '.json', cartella), JSON.stringify(dato, null, compatto ? 0 : 2) + '\n');
}

await mkdir(cartellaSchede, { recursive: true });
await Promise.all([
  scrivi(uscita, 'fonti', { fonti: fontiCitate }),
  ...schede.map((scheda) => scrivi(cartellaSchede, scheda.id, scheda, true)),
]);
const idSchede = schede.map(({ id }) => id);
await scrivi(uscita, 'citta', { citta: catalogo, schede: idSchede }, true);
const nomiSchede = new Set(idSchede.map((id) => id + '.json'));
for (const file of await readdir(cartellaSchede, { withFileTypes: true })) {
  if (file.isFile() && /^[a-z]{2}-[a-z0-9-]+\.json$/.test(file.name) && !nomiSchede.has(file.name)) {
    await unlink(new URL(file.name, cartellaSchede));
  }
}
console.log(`${catalogo.length} città, ${schede.length} schede, ${catalogo.filter((voce) => voce.approfondita).length} città approfondite, ${fontiCitate.length} fonti.`);
