# Prompt per Codex: tutte le facoltà, divise per area

Copia tutto quello che c'è sotto la riga e incollalo in Codex.

---

Lavora in `sito/`. Dopo aver scelto l'università, nel pannello della home (`index.html`, `js/home.js`, `css/mondo.css`) oggi si vedono solo 8 facoltà. Devi mostrarle **tutte**, sempre, divise per area, e tutte selezionabili.

## 1. I dati: crea `sito/data/facolta.json`

Il file contiene un elenco di aree. Ogni area ha un nome e le sue facoltà o i suoi corsi, in quest'ordine:

- **Ingegneria e architettura:** Ingegneria civile, Ingegneria edile, Ingegneria meccanica, Ingegneria elettronica, Ingegneria elettrica, Ingegneria informatica, Ingegneria gestionale, Ingegneria biomedica, Ingegneria chimica, Ingegneria aerospaziale, Ingegneria energetica, Ingegneria per l'ambiente e il territorio, Ingegneria delle telecomunicazioni, Architettura, Pianificazione e urbanistica, Design
- **Scienze:** Matematica, Fisica, Chimica, Informatica, Biologia, Biotecnologie, Scienze naturali, Scienze geologiche, Scienze ambientali, Astronomia, Statistica
- **Salute e medicina:** Medicina e chirurgia, Odontoiatria, Farmacia, Chimica e tecnologia farmaceutiche, Infermieristica, Ostetricia, Fisioterapia, Logopedia, Dietistica e scienze della nutrizione, Tecniche di laboratorio biomedico, Scienze motorie, Medicina veterinaria
- **Economia e management:** Economia, Economia aziendale, Management, Finanza, Marketing, Economia del turismo
- **Giurisprudenza:** Giurisprudenza, Scienze dei servizi giuridici, Criminologia
- **Scienze politiche e sociali:** Scienze politiche, Relazioni internazionali, Sociologia, Servizio sociale, Scienze della comunicazione, Giornalismo ed editoria, Scienze del turismo
- **Lettere, lingue e filosofia:** Lettere, Filosofia, Storia, Beni culturali, Archeologia, Lingue e letterature straniere, Mediazione linguistica e traduzione, Scienze religiose
- **Psicologia e formazione:** Psicologia, Scienze della formazione primaria, Scienze dell'educazione, Pedagogia
- **Agraria e alimentazione:** Scienze agrarie, Scienze e tecnologie alimentari, Scienze forestali, Viticoltura ed enologia, Scienze zootecniche
- **Arte, musica e spettacolo:** Belle arti, Moda, DAMS (arte, musica e spettacolo), Cinema e audiovisivi, Musica (Conservatorio), Danza, Teatro, Restauro

## 2. Come si mostrano nel pannello

- **Sotto il campo:** tutte le aree, una sotto l'altra. Ogni area ha il titolo piccolo in maiuscolo (come «La tua università di partenza») e sotto le sue facoltà come pillole cliccabili, con lo stesso stile delle pillole di adesso.
- **L'elenco sta in una zona con altezza fissa** (circa 300 px su computer) che si scorre al suo interno, così il pannello non diventa enorme e non salta. In alto c'è una sfumatura leggera quando si è scorso.
- **Il campo «Cerca o scrivi la tua facoltà» filtra mentre scrivi:**
  - restano solo le pillole che contengono il testo, nelle loro aree;
  - le aree rimaste vuote spariscono;
  - non contano maiuscole, accenti e apostrofi.
- **Se il testo non corrisponde esattamente a nessuna facoltà**, in cima compare la pillola «Usa "…"» per scegliere quello che si è scritto.
- **Selezione:** clic su una pillola → diventa arancione per un attimo → la scelta si salva (università + facoltà) e il pannello passa a «Hai già una meta?», come adesso. Una sola facoltà alla volta.
- **Riaprendo il pannello** con una scelta già salvata, la facoltà scelta è già arancione e la zona scorre fino a lei.
- **Tastiera:** Tab passa da una pillola all'altra, Invio sceglie. Nel campo, ↓ porta alla prima pillola visibile. Ogni area è un gruppo con il suo titolo (`role="group"` e `aria-labelledby`).
- **Lascia tutto quello che funziona già:** la pillola dell'università con la ✕, «Cambia», «Annulla», Esc e clic fuori senza salvare.

## Regole

- Tutto in italiano.
- Non toccare `sito/data/schede/`, `_da_eliminare/` e i file in `riferimenti/`. Non cancellare file.
- Nessuna libreria esterna.
- Prova tutto nel browser:
  - scorri tutte le aree;
  - cerca «ing», «medic», «lingue», «dams», «xyz»;
  - scegli con il mouse e con la tastiera;
  - riapri il pannello e controlla che la scelta sia evidenziata;
  - guarda la pagina a 390 px.
- Non fare commit.
- Alla fine scrivimi cosa hai cambiato e il risultato delle prove.
