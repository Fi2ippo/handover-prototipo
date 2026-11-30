/* Account simulato e avviso sui progressi in modalità prova. */
(() => {
  const domini = {
    "I MILANO05": "studenti.iulm.it",
    "I PADOVA01": "studenti.unipd.it",
    "I BOLOGNA01": "studio.unibo.it",
  };
  const dialogo = document.createElement("dialog");
  dialogo.className = "account-dialogo";
  dialogo.id = "account-dialogo";
  dialogo.setAttribute("aria-labelledby", "account-titolo");
  dialogo.innerHTML = `
    <div class="account-intestazione">
      <img src="img/mondo/mondino.svg" width="52" height="65" alt="">
      <button class="account-chiudi" type="button" aria-label="Chiudi" autofocus>✕</button>
    </div>
    <h2 id="account-titolo">Salviamo il tuo Erasmus?</h2>
    <p>Con un account ritrovi meta, scadenze e cose fatte su ogni dispositivo. Basta la tua email dell'università.</p>
    <form class="account-form">
      <label for="account-email">Email universitaria</label>
      <input id="account-email" name="email" type="email" autocomplete="email" required>
      <button class="account-invia" type="submit">Ricevi il link per entrare</button>
      <p class="account-nota">Niente password: ti mandiamo un link via email.<br>In questa simulazione, i dati restano su questo browser.</p>
      <p class="account-esito" role="status" hidden></p>
    </form>
    <div class="account-prova">
      <div><b>Vuoi solo provare?</b>
        <p>Vai avanti senza account: i progressi restano solo su questo browser.</p></div>
      <button type="button">Continua per provare</button>
    </div>`;
  document.body.append(dialogo);

  const form = dialogo.querySelector("form");
  const email = form.elements.email;
  const invia = form.querySelector("button");
  const esito = dialogo.querySelector(".account-esito");
  const chiudi = dialogo.querySelector(".account-chiudi");
  const prova = dialogo.querySelector(".account-prova button");
  let origine, continua, invio, scadenza;

  function apri(bottone, dopo) {
    if (dialogo.open || Contesto.haAccount()) return;
    origine = bottone;
    continua = dopo;
    form.reset();
    email.setCustomValidity("");
    email.placeholder = "nome.cognome@" + (domini[Contesto.leggi().bando?.codice] || "universita.it");
    email.readOnly = invia.disabled = prova.disabled = false;
    esito.hidden = true;
    esito.textContent = "";
    dialogo.showModal();
    chiudi.focus({ preventScroll: true });
  }

  function termina(salva) {
    const dopo = continua;
    clearTimeout(invio);
    continua = undefined;
    dialogo.close();
    if (salva) {
      salva();
      dopo?.();
    }
    if (!salva || !dopo) {
      const altroDialogo = [...document.querySelectorAll("dialog[open]")].at(-1);
      const restauro = origine?.isConnected && origine.getClientRects().length ? origine
        : altroDialogo?.querySelector("input:not([readonly])") ?? altroDialogo?.querySelector("button[autofocus]") ??
          document.querySelector(".percorso-apri-menu");
      restauro?.focus({ preventScroll: true });
    }
  }

  chiudi.addEventListener("click", () => termina());
  dialogo.addEventListener("cancel", evento => { evento.preventDefault(); termina(); });
  dialogo.addEventListener("keydown", evento => {
    if (evento.key !== "Tab") return;
    const voci = [...dialogo.querySelectorAll("button:enabled, input:enabled")];
    if (document.activeElement !== (evento.shiftKey ? voci[0] : voci.at(-1))) return;
    evento.preventDefault();
    (evento.shiftKey ? voci.at(-1) : voci[0]).focus();
  });
  email.addEventListener("input", () => email.setCustomValidity(""));
  email.addEventListener("invalid", () => email.setCustomValidity("Inserisci un indirizzo email valido."));
  form.addEventListener("submit", evento => {
    evento.preventDefault();
    if (invia.disabled) return;
    const indirizzo = email.value.trim();
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(indirizzo)) {
      email.setCustomValidity("Inserisci un indirizzo email valido.");
      email.reportValidity();
      return;
    }
    email.readOnly = invia.disabled = prova.disabled = true;
    esito.hidden = false;
    esito.textContent = "Link inviato · di prova";
    invio = setTimeout(() => termina(() => Contesto.creaAccount(indirizzo)), 1000);
  });
  prova.addEventListener("click", () => termina(() => Contesto.continuaPerProvare()));

  const avviso = document.createElement("aside");
  avviso.className = "account-avviso";
  avviso.hidden = true;
  avviso.innerHTML = `<p role="status"><span aria-hidden="true">✓</span>
    <strong>Fatto.</strong> Per ora lo ricordiamo solo su questo browser.</p>
    <button type="button" data-apri-account>Salvalo con un account</button>`;
  document.body.append(avviso);
  window.addEventListener("handover:compito-prova", () => {
    if (!["preparati", "vivi", "torna", "casa"].includes(document.body.dataset.pagina)) return;
    clearTimeout(scadenza);
    avviso.hidden = false;
    scadenza = setTimeout(() => { avviso.hidden = true; }, 5000);
  });
  window.addEventListener("handover:contesto", () => {
    if (Contesto.leggi().modalita !== "prova") avviso.hidden = true;
  });
  window.addEventListener("pagehide", () => {
    if (dialogo.open) termina();
    avviso.hidden = true;
  });

  document.addEventListener("click", evento => {
    const bottone = evento.target.closest("[data-apri-account]");
    if (bottone) { apri(bottone); return; }
    const avanti = evento.target.closest("a[data-avanti]");
    if (!avanti || evento.defaultPrevented || evento.button !== 0 ||
        evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    evento.preventDefault();
    const tappa = avanti.dataset.avanti;
    const vai = () => {
      Contesto.raggiungiTappa(tappa);
      Passaggio.vai(avanti.href);
    };
    if (tappa === "preparati" && !Contesto.haAccount() && Contesto.leggi().modalita !== "prova") apri(avanti, vai);
    else vai();
  });
})();
