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
      <button class="account-chiudi" type="button" aria-label="Cerrar" autofocus>✕</button>
    </div>
    <h2 id="account-titolo">¿Guardamos tu Erasmus?</h2>
    <p>Con una cuenta encuentras meta, plazos y cosas hechas en cada dispositivo, basta con tu correo electrónico de la universidad.</p>
    <form class="account-form">
      <label for="account-email">Correo electrónico universitario</label>
      <input id="account-email" name="email" type="email" autocomplete="email" required>
      <button class="account-invia" type="submit">Obtenga el enlace para entrar</button>
      <p class="account-nota">Sin contraseña: te enviaremos un enlace por correo electrónico.<br>En esta simulación, los datos permanecen en este navegador.</p>
      <p class="account-esito" role="status" hidden></p>
    </form>
    <div class="account-prova">
      <div><b>¿Sólo quieres probar?</b>
        <p>Continúa sin cuenta: el progreso sólo queda en este navegador.</p></div>
      <button type="button">Continuar para probar</button>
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
  email.addEventListener("invalid", () => email.setCustomValidity("Introduzca una dirección de correo electrónico válida."));
  form.addEventListener("submit", evento => {
    evento.preventDefault();
    if (invia.disabled) return;
    const indirizzo = email.value.trim();
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(indirizzo)) {
      email.setCustomValidity("Introduzca una dirección de correo electrónico válida.");
      email.reportValidity();
      return;
    }
    email.readOnly = invia.disabled = prova.disabled = true;
    esito.hidden = false;
    esito.textContent = "Enlace enviado · de prueba";
    invio = setTimeout(() => termina(() => Contesto.creaAccount(indirizzo)), 1000);
  });
  prova.addEventListener("click", () => termina(() => Contesto.continuaPerProvare()));

  const avviso = document.createElement("aside");
  avviso.className = "account-avviso";
  avviso.hidden = true;
  avviso.innerHTML = `<p role="status"><span aria-hidden="true">✓</span>
    <strong>Hecho.</strong> Por ahora sólo lo recordamos en este navegador.</p>
    <button type="button" data-apri-account>Guardar con una cuenta</button>`;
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
