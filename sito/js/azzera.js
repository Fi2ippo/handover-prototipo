/* Ripristino del prototipo dalle pagine del sito. */
(() => {
  const etichetta = "Reiniciar";
  const conferma = "¿Seguro? Haz clic de nuevo";
  const attesa = 3000;
  const piede = document.querySelector("footer");
  const pulsante = document.createElement("button");
  pulsante.type = "button";
  pulsante.className = piede ? "azzera" : "azzera azzera-fissa";
  pulsante.textContent = etichetta;
  pulsante.setAttribute("aria-label", "Reiniciar los datos del prototipo");

  const stato = document.createElement("span");
  stato.className = "azzera-stato";
  stato.setAttribute("role", "status");
  (piede ?? document.body).append(pulsante, stato);

  let scadenza = 0, timer;
  pulsante.addEventListener("keydown", e => {
    if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
  });
  pulsante.addEventListener("click", () => {
    const ora = performance.now();
    clearTimeout(timer);
    if (ora < scadenza) {
      if (typeof Contesto !== "undefined") Contesto.svuota?.();
      for (const nome of ["localStorage", "sessionStorage"]) {
        try {
          const archivio = window[nome];
          for (const chiave of Object.keys(archivio)) {
            if (chiave.startsWith("handover")) archivio.removeItem(chiave);
          }
        } catch (_) { /* La pagina può essere aperta con un archivio disabilitato. */ }
      }
      location.replace("index.html");
      return;
    }

    scadenza = ora + attesa;
    pulsante.textContent = stato.textContent = conferma;
    timer = setTimeout(() => {
      scadenza = 0;
      pulsante.textContent = etichetta;
      stato.textContent = "";
    }, attesa);
  });
})();
