/* Passaggio fra il globo, il confronto e la scheda della città. */
const ZoomCitta = (() => {
  const durata = 750;
  const dissolvenza = 350;
  const curva = "cubic-bezier(.65, 0, .35, 1)";
  const chiave = "handover-fotogramma-arrivo";
  const movimentoRidotto = matchMedia("(prefers-reduced-motion: reduce)");
  let uscita, ingresso;

  function curvaVolo(quota) {
    if (quota === 0 || quota === 1) return quota;
    let minimo = 0, massimo = 1;
    for (let passo = 0; passo < 12; passo++) {
      const t = (minimo + massimo) / 2, u = 1 - t;
      const x = 3 * u * u * t * .65 + 3 * u * t * t * .35 + t ** 3;
      if (x < quota) minimo = t;
      else massimo = t;
    }
    const t = (minimo + massimo) / 2;
    return t * t * (3 - 2 * t);
  }

  function memorizzaFotogramma(tela, pin, sinistra, alto, w, h, id) {
    const copia = document.createElement("canvas");
    const scala = Math.min(1, 960 / Math.max(innerWidth, innerHeight));
    copia.width = Math.round(innerWidth * scala);
    copia.height = Math.round(innerHeight * scala);
    const ctx = copia.getContext("2d");
    ctx.scale(scala, scala);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--mondo-sky").trim() || "#1e5caa";
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.drawImage(tela, sinistra, alto, w, h);
    ctx.drawImage(pin, innerWidth / 2 - 24, innerHeight / 2 - 45, 48, 52);
    copia.toBlob(blob => {
      if (!blob) return;
      const lettore = new FileReader();
      lettore.onload = () => {
        try { sessionStorage.setItem(chiave, JSON.stringify({ id, immagine: lettore.result, ora: Date.now() })); }
        catch (_) {}
      };
      lettore.readAsDataURL(blob);
    }, "image/jpeg", .83);
  }

  async function parti(citta, url, mappa, tela, classe, altreMappe = []) {
    if (!mappa || !tela || movimentoRidotto.matches) { location.assign(url); return; }
    Promise.allSettled([Contesto.scheda(citta), Contesto.pilota(citta.id)]);
    const comandi = classe === "mondo-partenza-globo"
      ? [document.querySelector(".mondo-home-controlli"), tela]
      : [document.getElementById("contenuto")];
    comandi.forEach(el => { el.inert = true; });
    const mappe = [mappa, ...altreMappe];
    uscita = { comandi, mappe, tela, classe };
    const vicino = await mappa.istantanea(citta.id);
    if (!vicino || movimentoRidotto.matches) { location.assign(url); return; }

    const { x, y, immagine, pin } = vicino;
    const r = tela.getBoundingClientRect();
    const dx = innerWidth / 2 - r.left - x, dy = innerHeight / 2 - r.top - y;
    const ingrandimento = 7;
    const fotogramma = document.createElement("div");
    fotogramma.className = "mondo-istantanea";
    fotogramma.setAttribute("aria-hidden", "true");
    immagine.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform-origin:${x}px ${y}px`;
    pin.style.cssText = `left:${r.left + x - 24}px;top:${r.top + y - 45}px;width:48px;height:52px`;
    fotogramma.append(immagine, pin);
    uscita.fotogramma = fotogramma;
    document.body.append(fotogramma);
    tela.dataset.istantanea = "";
    mappe.forEach(carta => carta.pausa(true, true));
    document.body.classList.add(classe);

    const opzioni = { duration: durata, easing: curva, fill: "forwards" };
    const animazione = immagine.animate([
      { transform: "translate(0, 0) scale(1)" },
      { transform: `translate(${dx}px, ${dy}px) scale(${ingrandimento})` },
    ], opzioni);
    const spostaPin = pin.animate(["translate(0, 0)", `translate(${dx}px, ${dy}px)`]
      .map(transform => ({ transform })), opzioni);
    const preparaPonte = () => memorizzaFotogramma(immagine, pin, innerWidth / 2 - x * ingrandimento,
      innerHeight / 2 - y * ingrandimento, r.width * ingrandimento, r.height * ingrandimento, citta.id);
    if (window.requestIdleCallback) requestIdleCallback(preparaPonte, { timeout: 550 });
    else setTimeout(preparaPonte, 100);
    const riduci = () => {
      if (movimentoRidotto.matches) { animazione.finish(); spostaPin.finish(); }
    };
    movimentoRidotto.addEventListener("change", riduci);
    await animazione.finished;
    movimentoRidotto.removeEventListener("change", riduci);
    if (movimentoRidotto.matches) { location.assign(url); return; }
    if (!("PageSwapEvent" in window)) await new Promise(risolvi => setTimeout(risolvi, 65));
    const arrivo = new URL(url, location.href);
    if (!movimentoRidotto.matches) arrivo.searchParams.set("arrivo", "1");
    location.assign(arrivo);
  }

  function ripristina() {
    if (!uscita) return;
    const { comandi, classe, fotogramma, tela, mappe } = uscita;
    fotogramma?.remove();
    delete tela.dataset.istantanea;
    document.body.classList.remove(classe);
    comandi.forEach(el => { el.inert = false; });
    uscita = null;
    mappe.forEach(carta => carta.pausa(false));
  }

  function preparaArrivo() {
    const parametri = new URLSearchParams(location.search);
    if (parametri.get("arrivo") !== "1" || movimentoRidotto.matches ||
      performance.getEntriesByType("navigation")[0]?.type === "reload") return;
    let ponte;
    try {
      ponte = JSON.parse(sessionStorage.getItem(chiave));
      sessionStorage.removeItem(chiave);
    } catch (_) {}
    if (ponte?.id !== parametri.get("id") || Date.now() - ponte.ora > 10000 ||
      !ponte.immagine?.startsWith("data:image/jpeg;base64,")) return;
    ingresso = document.getElementById("mondo-ponte");
    ingresso.hidden = false;
    ingresso.querySelector("img").src = ponte.immagine;
    document.documentElement.classList.add("mondo-attende-mappa");
  }

  function scopriMappa(subito = false) {
    if (!ingresso) return;
    document.documentElement.classList.remove("mondo-attende-mappa");
    if (subito || movimentoRidotto.matches) ingresso.hidden = true;
    else ingresso.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: dissolvenza, easing: "ease", fill: "forwards",
    }).finished.then(() => { ingresso.hidden = true; });
  }

  return { parti, ripristina, preparaArrivo, scopriMappa, curvaVolo, movimentoRidotto, durataArrivo: 450 };
})();
