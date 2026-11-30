# HANDOVER su GitHub Pages

La cartella `sito/` contiene il sito statico e i JSON già generati. Il workflow pubblica questa cartella alla radice del sito.

1. Dalla radice del repository copia `strumenti/pubblica-pages.yml` in `.github/workflows/pubblica-pages.yml`.
2. Versiona il workflow e il contenuto di `sito/`. Porta il commit sul ramo predefinito del repository GitHub. Puoi versionare anche `strumenti/` e i dati sorgente se vuoi rigenerare i JSON dal repository.
3. Su GitHub vai in **Settings → Pages** e scegli **GitHub Actions** come sorgente.
4. In **Actions → Pubblica HANDOVER** seleziona **Run workflow** sul ramo predefinito. A fine esecuzione trovi l’indirizzo nel passaggio di pubblicazione e in **Settings → Pages**.

[Guida GitHub ai workflow personalizzati per Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Rigenerare i dati

Dalla radice del repository esegui i comandi seguenti. Il primo verifica il database, il secondo aggiorna i JSON del sito.

```sh
python3 dati/HANDOVER_DESTINATIONS/research/valida.py
node strumenti/genera-dati.mjs
```

Per vedere il risultato in locale, avvia un server statico dalla radice del repository.

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory sito
```

Apri [la Home locale](http://127.0.0.1:8765/index.html).
