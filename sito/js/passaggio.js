/* Transizioni delle pagine e riserva nei browser senza transizioni tra documenti. */
const Passaggio = (() => {
  const radice = document.documentElement;
  const ridotto = matchMedia("(prefers-reduced-motion: reduce)");
  const nativa = "onpagereveal" in window ||
    (typeof CSSViewTransitionRule !== "undefined" && "navigation" in CSSViewTransitionRule.prototype &&
      CSS.supports("view-transition-name: contenuto"));
  const arrivoDalGlobo = new URL(location.href).searchParams.get("arrivo") === "1";
  const usaRiserva = () => !nativa && !ridotto.matches;
  let partenza, attesa, osservatore;

  if (usaRiserva() && !arrivoDalGlobo) radice.classList.add("passaggio-attesa");
  function visibile() {
    osservatore?.disconnect();
    clearTimeout(attesa);
    radice.classList.remove("passaggio-attesa", "passaggio-entrata", "passaggio-uscita");
  }

  function entra() {
    visibile();
    radice.classList.add("passaggio-entrata");
    attesa = setTimeout(() => radice.classList.remove("passaggio-entrata"), 320);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!radice.classList.contains("passaggio-attesa")) return;
    const main = document.querySelector("main");
    const segnaposto = main?.querySelector(":scope > [data-passaggio-segnaposto]");
    if (!segnaposto) { entra(); return; }
    osservatore = new MutationObserver(() => { if (!main.contains(segnaposto)) entra(); });
    osservatore.observe(main, { childList: true });
    attesa = setTimeout(entra, 400);
  }, { once: true });

  function stessoDocumento(url) {
    return url.origin === location.origin && url.pathname === location.pathname && url.search === location.search;
  }

  function vai(destinazione) {
    const url = new URL(destinazione, document.baseURI);
    if (partenza !== undefined) return;
    if (!usaRiserva() || document.hidden || url.origin !== location.origin ||
        stessoDocumento(url) || document.querySelector(".mondo-istantanea, .mondo-ponte:not([hidden])")) {
      location.assign(url);
      return;
    }
    visibile();
    radice.classList.add("passaggio-uscita");
    // Il timer naviga anche se il browser interrompe o salta l'animazione.
    partenza = setTimeout(() => location.assign(url), 180);
  }

  window.addEventListener("click", evento => {
    if (!usaRiserva() || evento.defaultPrevented || evento.button !== 0 ||
        evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    const link = evento.target?.closest?.("a[href]:not([target], [download])");
    if (!link || link.getAttribute("href").startsWith("#")) return;
    const url = new URL(link.href, document.baseURI);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) || stessoDocumento(url)) return;
    evento.preventDefault();
    vai(url);
  });

  function ripristina(evento) {
    if (!evento.persisted) return;
    clearTimeout(partenza);
    partenza = undefined;
    visibile();
  }
  window.addEventListener("pagehide", ripristina);
  window.addEventListener("pageshow", ripristina);
  ridotto.addEventListener("change", () => { if (ridotto.matches) visibile(); });

  if (nativa) {
    for (const nome of ["pageswap", "pagereveal"]) {
      window.addEventListener(nome, ({ viewTransition }) => {
        viewTransition?.ready.catch(errore => {
          // Anche quando salta la transizione, il browser completa il cambio di pagina.
          if (!["AbortError", "InvalidStateError", "TimeoutError"].includes(errore.name)) throw errore;
        });
      });
    }
  }

  if (typeof HTMLScriptElement.supports === "function" && HTMLScriptElement.supports("speculationrules")) {
    // Le tappe senza parametri possono essere preparate senza avviare la demo o cambiare le scelte.
    const pagine = ["preparati", "vivi", "torna", "casa", "crediti"];
    const selettore = pagine.map(pagina => 'a[href="' + pagina + '.html"]:not([target], [download])').join(", ");
    const regole = document.createElement("script");
    regole.type = "speculationrules";
    regole.textContent = JSON.stringify({
      prerender: [{ where: { selector_matches: selettore }, eagerness: "moderate" }]
    });
    document.head.append(regole);
  }

  return { vai };
})();
