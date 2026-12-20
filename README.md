# consenso.js – modulo consensi cookie

Banner e gestione dei consensi cookie **senza dipendenze**: un file JS (~9 KB gzip, CSS
incluso) più una configurazione JSON per sito. Sostituisce Cookiebot sui siti di MV Consulting.

- Nessuno strumento non tecnico prima della scelta. Google Consent Mode v2 in modalità
  **base**: gtag, Meta Pixel e LinkedIn Insight si scaricano solo dopo il consenso.
- «Accetta» e «Rifiuta» hanno lo stesso stile. La **X** e il tasto **Esc** chiudono e valgono
  come rifiuto. Scorrere la pagina non vale come consenso.
- Preferenze per categoria (necessari, statistiche, marketing), con l'elenco dei servizi.
  Nessuna casella preselezionata.
- La scelta, anche il rifiuto, vale **6 mesi**. Prima si richiede solo se cambia `versione`.
- Revoca in ogni momento da qualsiasi `[data-consenso-apri]` o dall'icona. La revoca
  ricarica la pagina senza gli strumenti e cancella i loro cookie di prima parte.
- Registro dei consensi lato server: id casuale, data, versioni, scelte, azione.
- Italiano e inglese, uso da tastiera e da lettore di schermo, layout per telefono.
- L'**informativa cookie è generata dalla stessa configurazione**, quindi banner e
  informativa non divergono.

Riferimenti: Garante, *Linee guida cookie e altri strumenti di tracciamento*,
10/06/2021; EDPB, *Guidelines 05/2020 on consent* e *Report Cookie Banner Taskforce*
(2023).

## Uso

1. Copia `dist/consenso.min.js` nel sito, fissando una release.
2. In `<head>`, **prima** di ogni altro script di terzi:

```html
<script src="/js/consenso.min.js"></script>
<script type="application/json" id="consenso-config">{ ... configurazione ... }</script>
```

   In alternativa: `Consenso.init(config)` da codice.
3. Nel footer di ogni pagina:

```html
<a href="#" data-consenso-apri>Rivedi le tue scelte sui cookie</a>
```

4. Nella pagina dell'informativa, la tabella resa dal modulo:

```html
<div data-consenso-tabella></div>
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

Gli script già presenti nella pagina restano inerti finché non c'è il consenso:

```html
<script type="text/plain" data-consenso="statistiche">...</script>
```

Chi gestisce il caricamento da sé (es. le SPA) usa l'API.

### API (`window.Consenso`)

| | |
|---|---|
| `init(config)` | una volta per pagina; `false` se la configurazione non è valida (errore in console) |
| `stato` | `null` prima della scelta, poi `{necessari, statistiche, marketing}` |
| `consent` | gli stessi dati con i nomi di `Cookiebot.consent`, per una migrazione rapida |
| `ha(categoria)` | `true` se la categoria è accettata |
| `onChange(fn)` | `fn(stato)` subito (se nota) e a ogni cambio; anche l'evento `consenso:cambio` |
| `apri()` | riapre le preferenze |
| `id()` | identificativo casuale della scelta |
| `informativaHTML()` | HTML dell'informativa |

### Configurazione

Esempio completo: [`demo/config.json`](demo/config.json).

| Chiave | Note |
|---|---|
| `sito`, `nome` | `sito` va nel registro, `nome` nel titolo del banner |
| `versione` | lettere, cifre, `_` e `-`. **Va cambiata quando cambiano gli strumenti o l'informativa**: il banner si ripresenta |
| `informativa.versione`, `informativa.url` | `url` può essere `{it, en}` |
| `endpoint` | URL del registro (POST JSON). Vuoto = nessun registro |
| `lingua` | `auto` (da `<html lang>`), `it` o `en` |
| `categorie.necessari/statistiche/marketing.servizi[]` | `nome`, `fornitore`, `tipo`, `id`, `finalita`, `trasferimento`, `privacy`, `cookie[]` (`nome`, `durata`, `terzaParte`, `dominio`; `_ga*` = prefisso) |
| `aspetto` | `colore` (#rrggbb), `tema` (`scuro`/`chiaro`), `icona` (pulsante fisso con lo stato) |
| `cookie.nome`, `cookie.dominio` | predefiniti: `consenso`, dominio corrente |
| `testi.it/en.*` | sovrascrivono i testi predefiniti (`src/testi.js`) |
| `css` | `false` per servire `dist/consenso.css` a parte (CSP senza `'unsafe-inline'` sugli stili) |
| `ricaricaAllaRevoca` | predefinito `true` |

## Registro dei consensi

Uno per titolare.

- Endpoint PHP di riferimento: `server/php/consenso.php`, tabella in
  `server/sql/consenso.sql`.
- Pulizia mensile oltre i 24 mesi: `server/php/pulizia.php`.
- Campi salvati: `id_casuale`, `ts` (UTC, dal server), `sito`, `versione_config`,
  `versione_informativa`, `statistiche`, `marketing`, `azione` (accetta, rifiuta, chiudi,
  personalizza, revoca).
- **Niente IP né user-agent.** Il limite anti-abuso usa un contatore temporaneo con l'hash
  dell'indirizzo.
- Le credenziali stanno in `consenso.config.php`, fuori dal repo: vedi
  `consenso.config.example.php`.

## Sviluppo

```bash
npm install
npm test            # build + unit (vitest) + e2e (Playwright, desktop e telefono)
node scripts/serve.mjs   # http://localhost:4321/demo/
```

I test e2e intercettano ogni richiesta verso Google, Meta e LinkedIn e verificano:
- nessuna richiesta né cookie prima della scelta, anche scorrendo la pagina;
- rifiuto (pulsante, X, Esc) che blocca davvero ed è ricordato;
- accettazione completa e personalizzata;
- revoca che spegne gli strumenti e cancella i cookie;
- nuova richiesta al cambio di versione e dopo 6 mesi;
- stessa evidenza per Accetta e Rifiuta;
- uso da tastiera e controlli axe;
- informativa generata.

## Licenza

MIT
