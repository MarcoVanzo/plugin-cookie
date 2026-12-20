/*! consenso.js v0.1.0 – MIT – github.com/MarcoVanzo/plugin-cookie */
(() => {
  // src/consenso.css
  var consenso_default = '/* Banner consensi. Colori via variabili: --consenso-accento, --consenso-testo-accento,\n   --consenso-sfondo, --consenso-testo. \xABAccetta\xBB e \xABRifiuta\xBB hanno sempre lo stesso stile. */\n.consenso{--consenso-accento:#1f6feb;--consenso-testo-accento:#fff;--consenso-sfondo:#141414;--consenso-testo:#f2f2f2;--consenso-tenue:#c9c9c9;--consenso-bordo:#2c2c2c;position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;display:flex;justify-content:center;pointer-events:none;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}\n.consenso.consenso-chiaro{--consenso-sfondo:#fff;--consenso-testo:#161616;--consenso-tenue:#444;--consenso-bordo:#d6d6d6}\n.consenso *{box-sizing:border-box;letter-spacing:normal;text-transform:none}\n.consenso h2,.consenso p,.consenso label,.consenso strong,.consenso span,.consenso ul,.consenso li{padding:0;background:none;text-align:left;font-family:inherit;color:inherit}\n.consenso-card{pointer-events:auto;position:relative;width:100%;max-width:640px;max-height:calc(100vh - 24px);overflow:auto;background:var(--consenso-sfondo);color:var(--consenso-testo);border:1px solid var(--consenso-bordo);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.35);padding:20px 20px 16px}\n.consenso h2{margin:0 40px 6px 0;font-size:17px;line-height:1.3;font-weight:700}\n.consenso p{margin:0 0 12px;color:var(--consenso-tenue)}\n.consenso a{color:var(--consenso-testo);text-decoration:underline;text-underline-offset:2px}\n.consenso-x{position:absolute;top:10px;right:10px;width:40px;height:40px;border:0;border-radius:8px;background:transparent;color:var(--consenso-testo);font-size:24px;line-height:1;cursor:pointer}\n.consenso-x:hover{background:rgba(127,127,127,.18)}\n.consenso-azioni{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.consenso-b{flex:1 1 140px;min-height:44px;padding:10px 16px;border:0;border-radius:10px;font:600 15px/1.2 inherit;cursor:pointer;background:var(--consenso-accento);color:var(--consenso-testo-accento)}\n.consenso-l{flex:1 1 100%;min-height:44px;padding:8px;border:0;background:transparent;color:var(--consenso-testo);font:600 14px/1.2 inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}\n.consenso button:focus-visible,.consenso a:focus-visible,.consenso input:focus-visible,.consenso summary:focus-visible,.consenso-icona:focus-visible{outline:3px solid var(--consenso-accento);outline-offset:2px}\n.consenso-cat{padding:12px 0;border-top:1px solid var(--consenso-bordo)}\n.consenso-cat:last-of-type{border-bottom:1px solid var(--consenso-bordo);margin-bottom:14px}\n.consenso-riga{display:flex;gap:12px;align-items:flex-start}\n.consenso-riga label{flex:1;cursor:pointer}\n.consenso-cat strong{display:block;font-size:15px}\n.consenso-cat span{display:block;color:var(--consenso-tenue);font-size:13.5px}\n.consenso-sw{flex:none;padding-top:2px}\n.consenso-sw input{width:24px;height:24px;margin:0;accent-color:var(--consenso-accento);cursor:pointer}\n.consenso-sw input:disabled{cursor:not-allowed;opacity:.6}\n.consenso details{margin-top:6px;font-size:13.5px;color:var(--consenso-tenue)}\n.consenso summary{cursor:pointer;min-height:32px;padding:4px 0}\n.consenso details ul{margin:4px 0 0 18px}\n.consenso-icona{position:fixed;left:12px;bottom:12px;z-index:2147482999;width:44px;height:44px;border-radius:50%;border:1px solid rgba(0,0,0,.2);background:#fff;color:#161616;box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}\n.consenso-icona[hidden]{display:none}\n.consenso-icona svg{width:24px;height:24px}\n.consenso-icona[data-stato="tutti"]::after,.consenso-icona[data-stato="parziale"]::after{content:"";position:absolute;right:2px;top:2px;width:10px;height:10px;border-radius:50%;background:#2da44e;border:2px solid #fff}\n.consenso-icona[data-stato="parziale"]::after{background:#d4a72c}\n@media (min-width:560px){.consenso-l{flex:0 0 auto;margin-left:auto}}\n@media (prefers-reduced-motion:no-preference){.consenso-card{animation:consenso-su .2s ease-out}@keyframes consenso-su{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}\n@media print{.consenso,.consenso-icona{display:none!important}}\n.consenso-tab-wrap{overflow-x:auto}\n.consenso-tab{border-collapse:collapse;width:100%;font-size:14px}\n.consenso-tab th,.consenso-tab td{border:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top}\n';

  // src/testi.js
  var TESTI = {
    it: {
      titolo: "Cookie su {sito}",
      intro: "Usiamo cookie tecnici, necessari al sito. Con il tuo consenso usiamo anche {cosa}. Chiudere o rifiutare non limita il sito; puoi cambiare idea quando vuoi da \xABRivedi le tue scelte sui cookie\xBB.",
      cosa_statistiche: "strumenti di statistica per contare le visite",
      cosa_marketing: "strumenti di marketing per misurare la pubblicit\xE0",
      e: "e",
      informativa: "Informativa cookie",
      rifiuta: "Rifiuta",
      accetta: "Accetta",
      personalizza: "Personalizza",
      chiudi: "Chiudi e rifiuta i cookie non necessari",
      pref_titolo: "Preferenze cookie",
      pref_intro: "Scegli cosa attivare. Nessuna categoria facoltativa \xE8 selezionata finch\xE9 non la scegli tu.",
      rifiuta_tutto: "Rifiuta tutto",
      accetta_tutto: "Accetta tutto",
      salva: "Salva le scelte",
      servizi: "Servizi",
      sempre_attivi: "Sempre attivi",
      cat_necessari: "Necessari",
      cat_necessari_desc: "Fanno funzionare il sito, lo proteggono e ricordano questa scelta. Non richiedono consenso.",
      cat_statistiche: "Statistiche",
      cat_statistiche_desc: "Contano visite e pagine viste in forma aggregata, per migliorare il sito.",
      cat_marketing: "Marketing",
      cat_marketing_desc: "Misurano l'efficacia delle inserzioni e permettono di mostrare pubblicit\xE0 pertinente su altre piattaforme.",
      icona: "Rivedi le tue scelte sui cookie",
      stato_nessuna: "nessuna scelta",
      stato_rifiutati: "solo necessari",
      stato_tutti: "tutti accettati",
      stato_parziale: "scelta personalizzata",
      // informativa
      inf_criteri_titolo: "Come classifichiamo i cookie",
      inf_criteri: "Sono \xABnecessari\xBB i cookie e gli strumenti senza i quali il sito non funziona o non \xE8 sicuro: non richiedono consenso (art. 122 del Codice privacy). Sono \xABstatistiche\xBB gli strumenti che misurano l'uso del sito; poich\xE9 sono forniti da terze parti e non sono anonimizzati, li attiviamo solo con il tuo consenso. Sono \xABmarketing\xBB gli strumenti che misurano le inserzioni o profilano la navigazione: anch'essi solo con consenso.",
      inf_col_nome: "Cookie",
      inf_col_servizio: "Servizio e fornitore",
      inf_col_finalita: "Finalit\xE0",
      inf_col_durata: "Durata",
      inf_col_parte: "Tipo",
      prima_parte: "prima parte",
      terza_parte: "terza parte",
      inf_trasferimento: "Trasferimento extra UE",
      inf_privacy: "Informativa del fornitore",
      inf_nessuno: "Nessuno strumento in questa categoria.",
      inf_scelte_titolo: "Come cambiare o revocare la scelta",
      inf_scelte: "Puoi cambiare o revocare la tua scelta in ogni momento dal link \xABRivedi le tue scelte sui cookie\xBB in fondo a ogni pagina o dal pulsante qui sotto. La revoca spegne gli strumenti facoltativi e cancella i loro cookie di prima parte; i cookie impostati su domini di terzi (per esempio linkedin.com) si cancellano dalle impostazioni del browser o del servizio.",
      inf_apri: "Rivedi le tue scelte sui cookie",
      inf_durata_titolo: "Durata della scelta e prova del consenso",
      inf_durata: "La tua scelta, compreso il rifiuto, viene ricordata per 6 mesi in un cookie tecnico e non ti viene richiesta di nuovo prima, salvo modifiche agli strumenti usati. A prova della scelta registriamo data e ora, versione di questa informativa, le categorie scelte e un identificativo casuale non riconducibile a te; conserviamo queste registrazioni per 24 mesi.",
      inf_tuo_id: "Il tuo identificativo di consenso:",
      inf_versione: "Versione dell'informativa cookie: {v}."
    },
    en: {
      titolo: "Cookies on {sito}",
      intro: "We use technical cookies that the site needs. With your consent we also use {cosa}. Closing or rejecting does not limit the site; you can change your mind at any time from \u201CReview your cookie choices\u201D.",
      cosa_statistiche: "analytics tools to count visits",
      cosa_marketing: "marketing tools to measure advertising",
      e: "and",
      informativa: "Cookie policy",
      rifiuta: "Reject",
      accetta: "Accept",
      personalizza: "Customise",
      chiudi: "Close and reject non-essential cookies",
      pref_titolo: "Cookie preferences",
      pref_intro: "Choose what to enable. No optional category is selected until you choose it.",
      rifiuta_tutto: "Reject all",
      accetta_tutto: "Accept all",
      salva: "Save choices",
      servizi: "Services",
      sempre_attivi: "Always on",
      cat_necessari: "Necessary",
      cat_necessari_desc: "Make the site work, keep it secure and remember this choice. No consent required.",
      cat_statistiche: "Analytics",
      cat_statistiche_desc: "Count visits and page views in aggregate form, to improve the site.",
      cat_marketing: "Marketing",
      cat_marketing_desc: "Measure how ads perform and allow relevant advertising on other platforms.",
      icona: "Review your cookie choices",
      stato_nessuna: "no choice yet",
      stato_rifiutati: "necessary only",
      stato_tutti: "all accepted",
      stato_parziale: "custom choice",
      inf_criteri_titolo: "How we classify cookies",
      inf_criteri: "\u201CNecessary\u201D cookies and tools are those without which the site does not work or is not secure: they do not require consent. \u201CAnalytics\u201D tools measure how the site is used; as they are provided by third parties and are not anonymised, we enable them only with your consent. \u201CMarketing\u201D tools measure ads or profile browsing: also only with consent.",
      inf_col_nome: "Cookie",
      inf_col_servizio: "Service and provider",
      inf_col_finalita: "Purpose",
      inf_col_durata: "Duration",
      inf_col_parte: "Type",
      prima_parte: "first party",
      terza_parte: "third party",
      inf_trasferimento: "Transfer outside the EU",
      inf_privacy: "Provider privacy policy",
      inf_nessuno: "No tools in this category.",
      inf_scelte_titolo: "How to change or withdraw your choice",
      inf_scelte: "You can change or withdraw your choice at any time from the \u201CReview your cookie choices\u201D link at the bottom of every page or with the button below. Withdrawing turns off optional tools and deletes their first-party cookies; cookies set on third-party domains (e.g. linkedin.com) can be deleted from your browser or the service settings.",
      inf_apri: "Review your cookie choices",
      inf_durata_titolo: "How long your choice lasts and proof of consent",
      inf_durata: "Your choice, including a rejection, is remembered for 6 months in a technical cookie and you will not be asked again before then unless the tools we use change. As proof of your choice we record date and time, the version of this policy, the categories chosen and a random identifier that cannot be linked to you; we keep these records for 24 months.",
      inf_tuo_id: "Your consent identifier:",
      inf_versione: "Cookie policy version: {v}."
    }
  };
  var CATEGORIE = ["necessari", "statistiche", "marketing"];
  function scegliLingua(cfg, doc) {
    const disponibili = Object.keys(TESTI);
    let l = cfg.lingua && cfg.lingua !== "auto" ? cfg.lingua : doc && doc.documentElement.lang || "it";
    l = String(l).slice(0, 2).toLowerCase();
    return disponibili.includes(l) ? l : "it";
  }
  function testiPer(cfg, lingua) {
    const base = TESTI[lingua] || TESTI.it;
    const extra = cfg.testi && cfg.testi[lingua] || {};
    return Object.assign({}, base, extra);
  }
  function loc(v, lingua) {
    if (v == null) {
      return "";
    }
    if (typeof v === "string") {
      return v;
    }
    return v[lingua] || v.it || v.en || "";
  }
  function formato(s, dati) {
    return String(s).replace(/\{(\w+)\}/g, (m, k) => k in dati ? dati[k] : m);
  }

  // src/informativa.js
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function urlSicuro(u) {
    return /^(https?:\/\/|\/)/.test(u || "") ? u : "";
  }
  function informativaHTML(cfg, lingua) {
    const t = testiPer(cfg, lingua);
    const out = [];
    out.push('<section class="consenso-informativa" lang="' + esc(lingua) + '">');
    out.push("<h3>" + esc(t.inf_criteri_titolo) + "</h3>");
    out.push("<p>" + esc(t.inf_criteri) + "</p>");
    for (const cat of CATEGORIE) {
      const c = (cfg.categorie || {})[cat];
      if (!c && cat !== "necessari") {
        continue;
      }
      const servizi = c && c.servizi || [];
      out.push("<h3>" + esc(t["cat_" + cat]) + "</h3>");
      out.push("<p>" + esc(loc(c && c.descrizione, lingua) || t["cat_" + cat + "_desc"]) + "</p>");
      const righe = [];
      const note = [];
      for (const s of servizi) {
        const nomeServ = esc(s.nome) + (s.fornitore ? " \u2013 " + esc(s.fornitore) : "");
        const cookie = s.cookie && s.cookie.length ? s.cookie : [{ nome: "\u2014", durata: "\u2014" }];
        for (const k of cookie) {
          righe.push("<tr><td><code>" + esc(k.nome) + "</code></td><td>" + nomeServ + "</td><td>" + esc(loc(k.finalita, lingua) || loc(s.finalita, lingua)) + "</td><td>" + esc(loc(k.durata, lingua)) + "</td><td>" + esc(k.terzaParte ? t.terza_parte : t.prima_parte) + (k.dominio ? " (" + esc(k.dominio) + ")" : "") + "</td></tr>");
        }
        const extra = [];
        if (s.trasferimento) {
          extra.push(esc(t.inf_trasferimento) + ": " + esc(loc(s.trasferimento, lingua)));
        }
        const pu = urlSicuro(s.privacy);
        if (pu) {
          extra.push('<a href="' + esc(pu) + '" rel="noopener" target="_blank">' + esc(t.inf_privacy) + "</a>");
        }
        if (extra.length) {
          note.push("<li><strong>" + esc(s.nome) + "</strong>: " + extra.join(" \xB7 ") + "</li>");
        }
      }
      if (!righe.length) {
        out.push("<p><em>" + esc(t.inf_nessuno) + "</em></p>");
        continue;
      }
      out.push('<div class="consenso-tab-wrap"><table class="consenso-tab"><thead><tr><th scope="col">' + esc(t.inf_col_nome) + '</th><th scope="col">' + esc(t.inf_col_servizio) + '</th><th scope="col">' + esc(t.inf_col_finalita) + '</th><th scope="col">' + esc(t.inf_col_durata) + '</th><th scope="col">' + esc(t.inf_col_parte) + "</th></tr></thead><tbody>" + righe.join("") + "</tbody></table></div>");
      if (note.length) {
        out.push('<ul class="consenso-note">' + note.join("") + "</ul>");
      }
    }
    out.push("<h3>" + esc(t.inf_scelte_titolo) + "</h3>");
    out.push("<p>" + esc(t.inf_scelte) + "</p>");
    out.push('<p><button type="button" class="consenso-apri" data-consenso-apri>' + esc(t.inf_apri) + "</button></p>");
    out.push("<h3>" + esc(t.inf_durata_titolo) + "</h3>");
    out.push("<p>" + esc(t.inf_durata) + "</p>");
    out.push("<p>" + esc(t.inf_tuo_id) + " <code data-consenso-id>\u2014</code></p>");
    out.push("<p><small>" + esc(formato(t.inf_versione, { v: cfg.informativa && cfg.informativa.versione || cfg.versione })) + "</small></p>");
    out.push("</section>");
    return out.join("\n");
  }

  // src/consenso.js
  (function() {
    "use strict";
    if (window.Consenso) {
      return;
    }
    var DURATA_S = 182 * 24 * 3600;
    var EVENTO = "consenso:cambio";
    var FACOLTATIVE = ["statistiche", "marketing"];
    var cfg = null;
    var lingua = "it";
    var t = TESTI.it;
    var nomeCookie = "consenso";
    var stato = null;
    var idPrecedente = null;
    var caricate = {};
    var ascoltatori = [];
    var radice = null;
    var icona = null;
    var opener = null;
    function leggiCookie() {
      var parti = ("; " + document.cookie).split("; " + nomeCookie + "=");
      if (parti.length < 2) {
        return null;
      }
      var v = decodeURIComponent(parti.pop().split(";")[0]).split(".");
      if (v.length !== 5 || v[0] !== "2" || !/^[0-9a-f]{32}$/.test(v[1]) || !/^s[01]m[01]$/.test(v[4])) {
        return null;
      }
      var istante = parseInt(v[3], 36);
      if (!(istante > 0)) {
        return null;
      }
      return { id: v[1], versione: v[2], istante, s: v[4].charAt(1) === "1", m: v[4].charAt(3) === "1" };
    }
    function scriviCookie(s) {
      var valore = ["2", s.id, s.versione, s.istante.toString(36), "s" + (s.s ? 1 : 0) + "m" + (s.m ? 1 : 0)].join(".");
      var c = nomeCookie + "=" + encodeURIComponent(valore) + "; Max-Age=" + DURATA_S + "; Path=/; SameSite=Lax";
      if (cfg.cookie && cfg.cookie.dominio) {
        c += "; Domain=" + cfg.cookie.dominio;
      }
      if (window.location.protocol === "https:") {
        c += "; Secure";
      }
      document.cookie = c;
    }
    function nuovoId() {
      var b = new Uint8Array(16);
      window.crypto.getRandomValues(b);
      var h = "";
      for (var j = 0; j < 16; j++) {
        h += (b[j] < 16 ? "0" : "") + b[j].toString(16);
      }
      return h;
    }
    function cancellaCookie(categoria2) {
      var c = cfg.categorie[categoria2];
      if (!c) {
        return;
      }
      var nomi = [];
      (c.servizi || []).forEach(function(s) {
        (s.cookie || []).forEach(function(k) {
          if (!k.terzaParte && k.nome) {
            nomi.push(k.nome);
          }
        });
      });
      if (!nomi.length) {
        return;
      }
      var presenti = document.cookie.split(";").map(function(x) {
        return x.split("=")[0].trim();
      }).filter(Boolean);
      var host = window.location.hostname.split(".");
      var domini = [""];
      for (var i = 0; i < host.length - 1; i++) {
        domini.push("; Domain=." + host.slice(i).join("."));
      }
      presenti.forEach(function(p) {
        var colpito = nomi.some(function(n) {
          return n.slice(-1) === "*" ? p.indexOf(n.slice(0, -1)) === 0 : p === n;
        });
        if (colpito) {
          domini.forEach(function(d) {
            document.cookie = p + "=; Max-Age=0; Path=/" + d;
          });
        }
      });
    }
    function caricaScript(src) {
      var s = document.createElement("script");
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
      return s;
    }
    function gtagBase() {
      window.dataLayer = window.dataLayer || [];
      if (!window.gtag) {
        window.gtag = function() {
          window.dataLayer.push(arguments);
        };
      }
      if (!gtagBase.fatto) {
        gtagBase.fatto = true;
        window.gtag("consent", "default", {
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
          analytics_storage: "denied",
          functionality_storage: "granted",
          personalization_storage: "denied",
          security_storage: "granted"
        });
        window.gtag("set", "ads_data_redaction", true);
      }
    }
    function gtagAggiorna() {
      if (!gtagBase.fatto) {
        return;
      }
      var s = api.ha("statistiche") ? "granted" : "denied";
      var m = api.ha("marketing") ? "granted" : "denied";
      window.gtag("consent", "update", { analytics_storage: s, ad_storage: m, ad_user_data: m, ad_personalization: m });
    }
    var gtagScaricato = false;
    function gtagConfig(id) {
      gtagBase();
      gtagAggiorna();
      if (!gtagScaricato) {
        gtagScaricato = true;
        window.gtag("js", /* @__PURE__ */ new Date());
        caricaScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id));
      }
      window.gtag("config", id);
    }
    var INTEGRAZIONI = {
      ga4: function(s) {
        if (/^G-[A-Z0-9]{4,20}$/.test(s.id || "")) {
          gtagConfig(s.id);
        }
      },
      "google-ads": function(s) {
        if (/^AW-[0-9]{5,15}$/.test(s.id || "")) {
          gtagConfig(s.id);
        }
      },
      meta: function(s) {
        if (!/^[0-9]{6,20}$/.test(s.id || "")) {
          return;
        }
        if (!window.fbq) {
          var n = window.fbq = function() {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
          };
          if (!window._fbq) {
            window._fbq = n;
          }
          n.push = n;
          n.loaded = true;
          n.version = "2.0";
          n.queue = [];
          caricaScript("https://connect.facebook.net/en_US/fbevents.js");
        }
        window.fbq("consent", "grant");
        window.fbq("init", s.id);
        window.fbq("track", "PageView");
      },
      linkedin: function(s) {
        if (!/^[0-9]{4,15}$/.test(s.id || "")) {
          return;
        }
        window._linkedin_partner_id = s.id;
        window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
        window._linkedin_data_partner_ids.push(s.id);
        if (!window.lintrk) {
          window.lintrk = function(a, b) {
            window.lintrk.q.push([a, b]);
          };
          window.lintrk.q = [];
        }
        caricaScript("https://snap.licdn.com/li.lms-analytics/insight.min.js");
      },
      script: function(s) {
        if (/^https:\/\//.test(s.src || "")) {
          caricaScript(s.src);
        }
      }
    };
    function attivaBloccati(categoria2) {
      var lista = document.querySelectorAll('script[type="text/plain"][data-consenso]');
      for (var i = 0; i < lista.length; i++) {
        var vecchio = lista[i];
        if (vecchio.getAttribute("data-consenso") !== categoria2) {
          continue;
        }
        var nuovo = document.createElement("script");
        for (var a = 0; a < vecchio.attributes.length; a++) {
          var at = vecchio.attributes[a];
          if (at.name !== "type" && at.name !== "data-consenso") {
            nuovo.setAttribute(at.name, at.value);
          }
        }
        nuovo.setAttribute("data-consenso-attivato", categoria2);
        if (!vecchio.src) {
          nuovo.text = vecchio.text;
        }
        vecchio.parentNode.replaceChild(nuovo, vecchio);
      }
    }
    function avviaCategoria(categoria2) {
      if (caricate[categoria2]) {
        return;
      }
      caricate[categoria2] = true;
      var c = cfg.categorie[categoria2];
      (c && c.servizi || []).forEach(function(s) {
        var f = INTEGRAZIONI[s.tipo];
        if (f) {
          try {
            f(s);
          } catch (e) {
          }
        }
      });
      quandoPronto(function() {
        attivaBloccati(categoria2);
      });
    }
    function applica() {
      var revocate = FACOLTATIVE.filter(function(c) {
        return caricate[c] && !api.ha(c);
      });
      if (revocate.length) {
        gtagAggiorna();
        if (window.fbq && revocate.indexOf("marketing") >= 0) {
          try {
            window.fbq("consent", "revoke");
          } catch (e) {
          }
        }
        revocate.forEach(cancellaCookie);
        if (cfg.ricaricaAllaRevoca !== false) {
          window.location.reload();
          return;
        }
      }
      FACOLTATIVE.forEach(function(c) {
        if (api.ha(c)) {
          avviaCategoria(c);
        }
      });
      gtagAggiorna();
    }
    function pubblica() {
      var st = api.stato;
      aggiornaSegnaposti();
      aggiornaIcona();
      ascoltatori.forEach(function(fn) {
        try {
          fn(st);
        } catch (e) {
        }
      });
      try {
        window.dispatchEvent(new CustomEvent(EVENTO, { detail: st }));
      } catch (e) {
      }
    }
    function registra(azione) {
      if (!cfg.endpoint) {
        return;
      }
      var corpo = JSON.stringify({
        id: stato.id,
        sito: cfg.sito,
        versione: cfg.versione,
        informativa: cfg.informativa && cfg.informativa.versione || cfg.versione,
        statistiche: api.ha("statistiche"),
        marketing: api.ha("marketing"),
        azione
      });
      try {
        window.fetch(cfg.endpoint, {
          method: "POST",
          credentials: "omit",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: corpo
        }).catch(function() {
        });
      } catch (e) {
      }
    }
    function scegli(s, m, azione) {
      var prima = stato;
      stato = {
        id: prima && prima.id || idPrecedente || nuovoId(),
        versione: cfg.versione,
        istante: Math.floor(Date.now() / 1e3),
        s: !!(s && cfg.categorie.statistiche),
        m: !!(m && cfg.categorie.marketing)
      };
      if (prima && (prima.s && !stato.s || prima.m && !stato.m)) {
        azione = "revoca";
      }
      scriviCookie(stato);
      registra(azione);
      chiudi();
      pubblica();
      applica();
    }
    function stile() {
      if (cfg.css === false || document.getElementById("consenso-stile")) {
        return;
      }
      var st = document.createElement("style");
      st.id = "consenso-stile";
      st.textContent = consenso_default;
      document.head.appendChild(st);
    }
    function el(tag, attrs, testo) {
      var e = document.createElement(tag);
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          e.setAttribute(k, attrs[k]);
        }
      }
      if (testo) {
        e.textContent = testo;
      }
      return e;
    }
    function bottone(classe, testo, azione) {
      var b = el("button", { type: "button", "class": classe }, testo);
      b.addEventListener("click", azione);
      return b;
    }
    function categoriePresenti() {
      return FACOLTATIVE.filter(function(c) {
        return !!cfg.categorie[c];
      });
    }
    function cosaUsiamo() {
      var l = categoriePresenti().map(function(c) {
        return t["cosa_" + c];
      });
      if (l.length > 1) {
        return l.slice(0, -1).join(", ") + " " + t.e + " " + l[l.length - 1];
      }
      return l[0] || "";
    }
    function linkInformativa(p) {
      var u = cfg.informativa && loc(cfg.informativa.url, lingua);
      if (!/^(https?:\/\/|\/)/.test(u || "")) {
        return;
      }
      p.appendChild(document.createTextNode(" "));
      p.appendChild(el("a", { href: u }, t.informativa));
      p.appendChild(document.createTextNode("."));
    }
    function contenitore(titolo, suX) {
      smonta();
      stile();
      radice = el("div", { "class": "consenso" + (cfg.aspetto && cfg.aspetto.tema === "chiaro" ? " consenso-chiaro" : ""), lang: lingua });
      var a = cfg.aspetto || {};
      if (/^#[0-9a-f]{6}$/i.test(a.colore || "")) {
        radice.style.setProperty("--consenso-accento", a.colore);
        radice.style.setProperty("--consenso-testo-accento", testoSu(a.colore));
      }
      var card = el("div", { "class": "consenso-card", role: "dialog", "aria-modal": "false", "aria-labelledby": "consenso-titolo", "aria-describedby": "consenso-desc" });
      card.appendChild(el("h2", { id: "consenso-titolo" }, titolo));
      var x = bottone("consenso-x", "\xD7", suX);
      x.setAttribute("aria-label", t.chiudi);
      card.appendChild(x);
      radice.appendChild(card);
      radice.addEventListener("keydown", function(e) {
        if (e.key === "Escape") {
          e.preventDefault();
          suX();
        }
      });
      return card;
    }
    function chiudiConX() {
      if (stato) {
        chiudi();
        return;
      }
      scegli(false, false, "chiudi");
    }
    function monta(card, focus) {
      document.body.insertBefore(radice, document.body.firstChild);
      aggiornaIcona();
      if (focus) {
        var primo = card.querySelector("input:not([disabled]), .consenso-b");
        if (primo) {
          primo.focus();
        }
      }
    }
    function mostraBanner() {
      var card = contenitore(formato(t.titolo, { sito: cfg.nome || cfg.sito || window.location.hostname }), chiudiConX);
      var p = el("p", { id: "consenso-desc" }, formato(t.intro, { cosa: cosaUsiamo() }));
      linkInformativa(p);
      card.appendChild(p);
      var azioni = el("div", { "class": "consenso-azioni" });
      azioni.appendChild(bottone("consenso-b", t.rifiuta, function() {
        scegli(false, false, "rifiuta");
      }));
      azioni.appendChild(bottone("consenso-b", t.accetta, function() {
        scegli(true, true, "accetta");
      }));
      azioni.appendChild(bottone("consenso-l", t.personalizza, function() {
        mostraPannello(true);
      }));
      card.appendChild(azioni);
      monta(card, false);
    }
    function categoria(id, attiva, fissa) {
      var c = cfg.categorie[id] || {};
      var box = el("div", { "class": "consenso-cat" });
      var riga = el("div", { "class": "consenso-riga" });
      var testo = el("label", { "for": "consenso-" + id });
      testo.appendChild(el("strong", {}, t["cat_" + id] + (fissa ? " \xB7 " + t.sempre_attivi : "")));
      testo.appendChild(el("span", {}, loc(c.descrizione, lingua) || t["cat_" + id + "_desc"]));
      riga.appendChild(testo);
      var sw = el("span", { "class": "consenso-sw" });
      var input = el("input", { type: "checkbox", id: "consenso-" + id });
      input.checked = !!attiva;
      if (fissa) {
        input.disabled = true;
      }
      sw.appendChild(input);
      riga.appendChild(sw);
      box.appendChild(riga);
      var servizi = c.servizi || [];
      if (servizi.length) {
        var det = el("details");
        det.appendChild(el("summary", {}, t.servizi + " (" + servizi.length + ")"));
        var ul = el("ul");
        servizi.forEach(function(s) {
          ul.appendChild(el("li", {}, s.nome + (s.fornitore ? " \u2013 " + s.fornitore : "") + (s.finalita ? ": " + loc(s.finalita, lingua) : "")));
        });
        det.appendChild(ul);
        box.appendChild(det);
      }
      return box;
    }
    function mostraPannello(focus) {
      var card = contenitore(t.pref_titolo, chiudiConX);
      var p = el("p", { id: "consenso-desc" }, t.pref_intro);
      linkInformativa(p);
      card.appendChild(p);
      card.appendChild(categoria("necessari", true, true));
      categoriePresenti().forEach(function(c) {
        card.appendChild(categoria(c, stato && (c === "statistiche" ? stato.s : stato.m), false));
      });
      var azioni = el("div", { "class": "consenso-azioni" });
      azioni.appendChild(bottone("consenso-b", t.rifiuta_tutto, function() {
        scegli(false, false, "rifiuta");
      }));
      azioni.appendChild(bottone("consenso-b", t.accetta_tutto, function() {
        scegli(true, true, "accetta");
      }));
      azioni.appendChild(bottone("consenso-l", t.salva, function() {
        var v = function(id) {
          var i = document.getElementById("consenso-" + id);
          return !!(i && i.checked);
        };
        scegli(v("statistiche"), v("marketing"), "personalizza");
      }));
      card.appendChild(azioni);
      monta(card, focus);
    }
    function smonta() {
      if (radice && radice.parentNode) {
        radice.parentNode.removeChild(radice);
      }
      radice = null;
    }
    function chiudi() {
      var aveva = !!radice;
      smonta();
      aggiornaIcona();
      if (aveva && opener && document.contains(opener)) {
        opener.focus();
      }
      opener = null;
    }
    function testoSu(colore) {
      var n = parseInt(colore.slice(1), 16);
      var lum = (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255;
      return lum > 0.6 ? "#111" : "#fff";
    }
    function descrizioneStato() {
      if (!stato) {
        return t.stato_nessuna;
      }
      var pres = categoriePresenti();
      var si = pres.filter(function(c) {
        return api.ha(c);
      }).length;
      return si === 0 ? t.stato_rifiutati : si === pres.length ? t.stato_tutti : t.stato_parziale;
    }
    function aggiornaIcona() {
      if (!cfg || !(cfg.aspetto && cfg.aspetto.icona) || !document.body) {
        return;
      }
      if (!icona) {
        stile();
        icona = el("button", { type: "button", "class": "consenso-icona" });
        icona.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-4-4 4 4 0 0 1-4-4 2 2 0 0 0-2-2Zm-4 7.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm3 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5-1a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"/></svg>';
        icona.addEventListener("click", function() {
          opener = icona;
          mostraPannello(true);
        });
        document.body.appendChild(icona);
      }
      var st = !stato ? "nessuna" : descrizioneStato() === t.stato_tutti ? "tutti" : descrizioneStato() === t.stato_rifiutati ? "rifiutati" : "parziale";
      icona.setAttribute("data-stato", st);
      icona.setAttribute("aria-label", t.icona + " (" + descrizioneStato() + ")");
      icona.title = icona.getAttribute("aria-label");
      icona.hidden = !!radice;
    }
    function aggiornaSegnaposti() {
      var ids = document.querySelectorAll("[data-consenso-id]");
      for (var i = 0; i < ids.length; i++) {
        ids[i].textContent = stato ? stato.id : "\u2014";
      }
    }
    function rendiInformativa() {
      var boxes = document.querySelectorAll("[data-consenso-tabella]");
      for (var i = 0; i < boxes.length; i++) {
        if (!boxes[i].getAttribute("data-consenso-reso")) {
          boxes[i].innerHTML = informativaHTML(cfg, lingua);
          boxes[i].setAttribute("data-consenso-reso", "1");
        }
      }
      aggiornaSegnaposti();
    }
    function quandoPronto(fn) {
      if (document.readyState !== "loading" && document.body) {
        fn();
      } else {
        document.addEventListener("DOMContentLoaded", fn);
      }
    }
    function validaConfig(o) {
      if (!o || typeof o !== "object") {
        return "configurazione assente";
      }
      if (!/^[A-Za-z0-9_-]{1,40}$/.test(o.versione || "")) {
        return "\xABversione\xBB mancante o non valida (lettere, cifre, _ e -)";
      }
      if (!o.categorie || typeof o.categorie !== "object") {
        return "\xABcategorie\xBB mancante";
      }
      for (var k in o.categorie) {
        if (CATEGORIE.indexOf(k) < 0) {
          return "categoria sconosciuta: " + k;
        }
      }
      return null;
    }
    var api = {
      init: function(o) {
        if (cfg) {
          return false;
        }
        var errore = validaConfig(o);
        if (errore) {
          if (window.console) {
            window.console.error("[consenso] " + errore);
          }
          return false;
        }
        cfg = o;
        lingua = scegliLingua(cfg, document);
        t = testiPer(cfg, lingua);
        if (cfg.cookie && /^[A-Za-z0-9_-]{1,40}$/.test(cfg.cookie.nome || "")) {
          nomeCookie = cfg.cookie.nome;
        }
        document.addEventListener("click", function(e) {
          var a = e.target && e.target.closest && e.target.closest("[data-consenso-apri]");
          if (a) {
            e.preventDefault();
            opener = a;
            api.apri();
          }
        });
        var salvato = leggiCookie();
        var adesso = Math.floor(Date.now() / 1e3);
        var valido = salvato && salvato.versione === cfg.versione && adesso - salvato.istante < DURATA_S;
        quandoPronto(rendiInformativa);
        if (!categoriePresenti().length) {
          stato = valido ? salvato : null;
          quandoPronto(pubblica);
          return true;
        }
        if (valido) {
          stato = salvato;
          applica();
          quandoPronto(pubblica);
          return true;
        }
        stato = null;
        idPrecedente = salvato ? salvato.id : null;
        quandoPronto(function() {
          pubblica();
          mostraBanner();
        });
        return true;
      },
      get stato() {
        return stato ? { necessari: true, statistiche: api.ha("statistiche"), marketing: api.ha("marketing") } : null;
      },
      get consent() {
        var s = api.stato;
        return s ? { necessary: true, preferences: false, statistics: s.statistiche, marketing: s.marketing } : null;
      },
      ha: function(c) {
        if (!stato || !cfg || !cfg.categorie[c]) {
          return c === "necessari";
        }
        return c === "statistiche" ? stato.s : c === "marketing" ? stato.m : c === "necessari";
      },
      onChange: function(fn) {
        if (typeof fn !== "function") {
          return;
        }
        ascoltatori.push(fn);
        if (stato) {
          fn(api.stato);
        }
      },
      apri: function() {
        if (!cfg) {
          return;
        }
        quandoPronto(function() {
          mostraPannello(true);
        });
      },
      id: function() {
        return stato ? stato.id : null;
      },
      informativaHTML: function(c, l) {
        return informativaHTML(c || cfg, l || lingua);
      },
      esc,
      versione: "0.1.0"
    };
    window.Consenso = api;
    var inline = document.getElementById("consenso-config");
    if (inline) {
      try {
        api.init(JSON.parse(inline.textContent));
      } catch (e) {
        if (window.console) {
          window.console.error("[consenso] consenso-config non \xE8 JSON valido");
        }
      }
    }
  })();
})();
