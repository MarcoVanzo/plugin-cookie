# consenso.js – modulo consensi cookie

Banner e gestione dei consensi cookie **senza dipendenze**: un file JS (~10 KB gzip, CSS
incluso) più una configurazione JSON per sito. Sostituisce Cookiebot sui siti di MV Consulting.

- Nessuno strumento non tecnico prima della scelta. Google Consent Mode v2 in modalità
  **base**: gtag, Meta Pixel e LinkedIn Insight si scaricano solo dopo il consenso.
- «Accetta» e «Rifiuta» hanno lo stesso stile. La **X** e il tasto **Esc** chiudono e valgono
  come rifiuto. Scorrere la pagina non vale come consenso.
- Preferenze per categoria (necessari, statistiche, marketing), con l'elenco dei servizi.
  Nessuna casella preselezionata.
- La scelta, anche il rifiuto, vale **6 mesi**. Prima si richiede solo se cambia `versione`.
- Revoca in ogni momento da qualsiasi `[data-consenso-apri]` o dall'icona. La revoca
  ricarica la pagina senza gli strumenti e cancella i cookie di prima parte **dichiarati
  nella configurazione** (anche sul dominio padre). Le altre schede, e le pagine tornate con
  «indietro», si allineano appena tornano visibili. I cookie su domini di terzi (es.
  `linkedin.com`) non si possono cancellare: l'informativa lo deve dire.
- Registro dei consensi lato server: id casuale, data, versioni, scelte, azione.
- Italiano e inglese, uso da tastiera, semantica per lettori di schermo (controllata con axe,
  non ancora provata con VoiceOver/NVDA), layout per telefono.
- L'**informativa cookie è generata dalla stessa configurazione**, quindi banner e
  informativa non divergono.

Riferimenti: Garante, *Linee guida cookie e altri strumenti di tracciamento*,
10/06/2021; EDPB, *Guidelines 05/2020 on consent* e *Report Cookie Banner Taskforce*
(2023).

## Uso

1. Copia `dist/consenso.min.js` nel sito, fissando una release.
2. In `<head>`, una riga:

```html
<script src="/js/consenso.min.js" data-config="/consenso.json"></script>
```

   In alternativa la configurazione nella pagina (prima o dopo lo script):
   `<script type="application/json" id="consenso-config">{ ... }</script>`,
   oppure `Consenso.init(config)` da codice.
3. Nel footer di ogni pagina:

```html
<a href="#" data-consenso-apri>Rivedi le tue scelte sui cookie</a>
```

4. Nella pagina dell'informativa, la tabella resa dal modulo:

```html
<div data-consenso-tabella></div>            <!-- informativa cookie completa -->
<div data-consenso-tabella="tabelle"></div>  <!-- solo le tabelle, dentro un testo già scritto -->
```

   Per una pagina statica si può anche generare l'HTML al build:
   `node scripts/informativa.mjs config.json it > cookie.html`.

### Attivare gli strumenti

Gli strumenti si dichiarano nei servizi della configurazione con `tipo` e `id`.
Il modulo li carica alla scelta:

| `tipo` | Cosa fa |
|---|---|
| `ga4` | Consent Mode default negato → `update` → gtag.js + `config` (`G-…`) |
| `google-ads` | come sopra, `AW-…` |
| `meta` | `fbq('consent','grant')`, `init`, `PageView`; alla revoca `fbq('consent','revoke')` |
| `linkedin` | Insight Tag (`_linkedin_partner_id`) |
| `script` | carica un `src` https qualsiasi |

Gli script già presenti nella pagina restano inerti finché non c'è il consenso, e partono
nell'ordine del documento (uno con `src` aspetta di essere caricato prima dei successivi):

```html
<script type="text/plain" data-consenso="statistiche">...</script>
```

In una SPA, gli script `text/plain` aggiunti dopo la scelta si attivano con
`Consenso.attiva()`; meglio ancora gestire il caricamento con `onChange`.

### API (`window.Consenso`)

| | |
|---|---|
| `init(config)` | una volta per pagina; `false` se la configurazione non è valida (errore in console) |
| `stato` | `null` prima della scelta, poi `{necessari, statistiche, marketing}` |
| `consent` | gli stessi dati con i nomi di `Cookiebot.consent` (`window.Cookiebot` non esiste: il codice che lo usa va adattato) |
| `ha(categoria)` | `true` se la categoria è accettata |
| `onChange(fn)` | `fn(stato)` subito (se nota) e a ogni cambio; anche l'evento `consenso:cambio` |
| `apri()` | riapre le preferenze |
| `id()` | identificativo casuale della scelta |
| `informativaHTML()` | HTML dell'informativa |
| `attiva()` | attiva gli script `text/plain` aggiunti dopo la scelta |

### Configurazione

Esempio completo: [`demo/config.json`](demo/config.json).

| Chiave | Note |
|---|---|
| `sito`, `nome` | `sito` va nel registro, `nome` nel titolo del banner |
| `versione` | lettere, cifre, `_` e `-`. **Va cambiata quando cambiano gli strumenti o l'informativa**: il banner si ripresenta |
| `informativa.versione`, `informativa.url` | `url` può essere `{it, en}`; senza `url` il modulo avvisa in console |
| `informativa.classeTabella`, `informativa.livelloTitoli` | classe CSS del contenitore di ogni tabella e livello dei titoli (2-6), per adattarsi allo stile del sito |
| `endpoint` | URL del registro (POST JSON). Vuoto = nessun registro |
| `lingua` | `auto` (da `<html lang>`), `it` o `en` |
| `categorie.necessari/statistiche/marketing.servizi[]` | `nome`, `fornitore`, `tipo`, `id`, `finalita`, `trasferimento`, `privacy`, `cookie[]` (`nome`, `durata`, `terzaParte`, `dominio`; `_ga*` = prefisso) |
| `aspetto` | `colore` (#rrggbb: focus, interruttori e «Salva le scelte»; «Accetta» e «Rifiuta» restano neutri e identici), `tema` (`scuro`/`chiaro`), `icona` (pulsante fisso con lo stato). In alternativa si vestono le variabili `--consenso-*` dal CSS del sito con `.consenso{...}`: `sfondo`, `testo`, `tenue`, `nota`, `bordo`, `pulsante`, `pulsante-hover`, `pulsante-bordo`, `accento`, `testo-accento`, `raggio` |
| `cookie.nome`, `cookie.dominio` | predefiniti: `consenso`, dominio corrente |
| `testi.it/en.*` | sovrascrivono i testi predefiniti (`src/testi.js`). In `intro` una riga vuota (`\n\n`) separa la frase principale dalla nota più piccola (X, ripensamento, link all'informativa) |
| `css` | `false` per servire `dist/consenso.css` a parte (CSP senza `'unsafe-inline'` sugli stili) |

## Registro dei consensi

Uno per titolare.

- Endpoint PHP di riferimento: `server/php/consenso.php`, tabella in
  `server/sql/consenso.sql`.
- Solo dalle origini dichiarate in configurazione (con preflight CORS per un registro su
  un altro dominio); validazione stretta di ogni campo.
- Le righe oltre i 24 mesi si cancellano da sole alla prima richiesta di ogni giorno,
  quindi non serve un cron. Chi ce l'ha può usare anche `server/php/pulizia.php`.
- Campi salvati: `id_casuale`, `ts` (UTC, dal server), `sito`, `versione_config`,
  `versione_informativa`, `statistiche`, `marketing`, `azione` (accetta, rifiuta, chiudi,
  personalizza, revoca).
- Riscrive dal server il cookie tecnico `consenso` (stesso valore, stessa scadenza) quando il
  registro è sullo stesso sito: Safari tronca a 7 giorni i cookie scritti da JavaScript, e
  senza questo la domanda tornerebbe prima dei 6 mesi.
- **Niente IP né user-agent.** Il limite anti-abuso usa un contatore orario con l'hash
  salato dell'indirizzo, che si cancella da solo. I contatori stanno in `consenso_limiti/`
  accanto all'endpoint (non in `/tmp`, condivisa sugli hosting) e la cartella si protegge
  con un proprio `.htaccess`.
- Dietro un proxy che mette il proprio indirizzo in `REMOTE_ADDR`, impostare
  `intestazione_ip` (es. `HTTP_X_FORWARDED_FOR`): altrimenti tutti i visitatori contano
  come uno solo e il limite scatta per tutti.
- Le credenziali stanno in `consenso.config.php`, fuori dal repo: vedi
  `consenso.config.example.php`.

## Sviluppo

```bash
npm install
npm test            # build + unit (vitest) + e2e (Playwright, desktop e telefono)
node scripts/serve.mjs   # http://localhost:4321/demo/
```

I test e2e intercettano ogni richiesta verso Google, Meta e LinkedIn e verificano:
- altra scheda e pagina tornata con «indietro» dopo una revoca;
- cookie sul dominio padre;
- rifiuto dopo un cambio di versione;
- configurazione nella pagina o da file;
- ordine degli script bloccati;
- nessuna richiesta né cookie prima della scelta, anche scorrendo la pagina;
- rifiuto (pulsante, X, Esc) che blocca davvero ed è ricordato;
- accettazione completa e personalizzata;
- revoca che spegne gli strumenti e cancella i cookie;
- nuova richiesta al cambio di versione e dopo 6 mesi;
- stessa evidenza per Accetta e Rifiuta;
- uso da tastiera e controlli axe;
- informativa generata.

I test dell'endpoint PHP (`tests/unit/registro.test.js`) coprono origini, CORS, metodi,
validazione e limite orario. La scrittura nel database si prova sul database vero.

## Licenza

MIT
