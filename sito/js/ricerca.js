/* Ricerca di città e paesi, condivisa dalla Home e dallo Shaker. */
function Ricerca(form, destinazioni, { onScelta, conferma = false, onMostra, onChiudi, onSvuota,
  disponibile = () => true }) {
  const campo = form.querySelector("input");
  const lista = form.querySelector(".suggerimenti");
  const svuota = form.querySelector(".svuota");
  const { esc } = Dati;
  const norm = testo => String(testo ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const indice = destinazioni.map(d => ({
    d, nomi: [d.nome, ...(d.alias || [])].map(norm),
    paesi: [d.paese, ...(d.aliasPaese || [])].map(norm)
  }));
  let risultati = [], attivo = -1, selezionato = false, idScelto;

  function cerca(q) {
    const n = norm(q);
    if (!n) return [];
    return indice.map(({ d, nomi, paesi }) => {
      let punti = 0;
      if (nomi.some(x => x.startsWith(n))) punti = 3;
      else if (nomi.some(x => x.includes(n))) punti = 2;
      else if (paesi.some(x => x.includes(n))) punti = 1;
      return { d, punti };
    }).filter(r => r.punti && disponibile(r.d.id))
      .sort((a, b) => b.punti - a.punti || a.d.nome.localeCompare(b.d.nome, "es-ES"))
      .map(r => r.d);
  }

  function evidenzia(testo, q) {
    const i = norm(testo).indexOf(norm(q));
    if (i < 0) return esc(testo);
    return esc(testo.slice(0, i)) + "<mark>" + esc(testo.slice(i, i + q.length)) + "</mark>" + esc(testo.slice(i + q.length));
  }

  function chiudi() {
    const eraVisibile = !lista.hidden;
    lista.hidden = true;
    campo.setAttribute("aria-expanded", "false");
    campo.removeAttribute("aria-activedescendant");
    if (eraVisibile) onChiudi?.();
  }

  function evidenziaAttivo() {
    const opzioni = [...lista.querySelectorAll("[data-id]")];
    opzioni.forEach((li, i) => li.setAttribute("aria-selected", i === attivo));
    const li = opzioni[attivo];
    if (!li) { campo.removeAttribute("aria-activedescendant"); return; }
    campo.setAttribute("aria-activedescendant", li.id);
    const alto = li.offsetTop, basso = alto + li.offsetHeight;
    if (alto < lista.scrollTop) lista.scrollTop = alto;
    if (basso > lista.scrollTop + lista.clientHeight) lista.scrollTop = basso - lista.clientHeight;
  }

  function mostra() {
    const q = campo.value.trim();
    if (!q || campo.disabled) { chiudi(); return; }
    risultati = cerca(q);
    attivo = risultati.length ? 0 : -1;
    lista.innerHTML = risultati.length ? risultati.map(d => `
      <li id="${lista.id}-${esc(d.id)}" role="option" data-id="${esc(d.id)}" aria-selected="false">
        <span class="pin" aria-hidden="true"></span><span class="nome">${evidenzia(d.nome, q)}</span>
        <span class="paese">${evidenzia(d.paese, q)}</span>
      </li>`).join("") : `<li class="vuoto" role="option" aria-disabled="true">No hay destinos que coincidan con «${esc(q)}».</li>`;
    lista.hidden = false;
    lista.scrollTop = 0;
    campo.setAttribute("aria-expanded", "true");
    onMostra?.();
    evidenziaAttivo();
  }

  function imposta(valore, id) {
    campo.value = valore;
    selezionato = Boolean(valore);
    idScelto = id;
    if (svuota) svuota.hidden = !valore;
    chiudi();
  }

  function scegli(id) {
    if (!conferma) onScelta(id);
    else imposta(risultati.find(d => d.id === id).nome, id);
  }

  campo.addEventListener("input", () => {
    selezionato = false;
    idScelto = null;
    if (svuota) svuota.hidden = !campo.value;
    mostra();
  });
  campo.addEventListener("focus", () => { if (!selezionato) mostra(); });
  campo.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      if (conferma && !lista.hidden) {
        if (risultati[attivo]) scegli(risultati[attivo].id);
      } else form.requestSubmit();
    } else if (e.key === "Escape" && !lista.hidden) {
      e.stopPropagation();
      chiudi();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (lista.hidden) { mostra(); return; }
      if (!risultati.length) return;
      attivo = (attivo + (e.key === "ArrowDown" ? 1 : -1) + risultati.length) % risultati.length;
      evidenziaAttivo();
    }
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const id = idScelto ?? (lista.hidden ? cerca(campo.value)[0] : risultati[attivo])?.id;
    if (id && !campo.disabled) {
      chiudi();
      onScelta(id);
    }
  });
  lista.addEventListener("mousedown", e => e.preventDefault());
  lista.addEventListener("click", e => {
    const li = e.target.closest("[data-id]");
    if (li) scegli(li.dataset.id);
  });
  form.addEventListener("focusout", e => { if (!form.contains(e.relatedTarget)) chiudi(); });
  const fuori = e => { if (!form.contains(e.target)) chiudi(); };
  document.addEventListener("click", fuori);
  svuota?.addEventListener("click", () => { imposta(""); onSvuota?.(); campo.focus(); });
  return { imposta, chiudi, distruggi() { document.removeEventListener("click", fuori); } };
}
