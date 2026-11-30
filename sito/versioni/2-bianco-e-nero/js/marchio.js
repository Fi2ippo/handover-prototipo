/* =========================================================
   Marchio provvisorio. Per un rebranding si cambia SOLO qui (nome)
   e le variabili in cima a css/home.css (colori, carattere).
   ========================================================= */
const MARCHIO = { nome: "HANDOVER" };
document.querySelectorAll("[data-marchio]").forEach(el => { el.textContent = MARCHIO.nome; });
