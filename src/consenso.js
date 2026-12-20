/**
 * consenso.js — modulo consensi cookie, senza dipendenze.
 * Derivato dal banner di Klubia (assets/js/consenso.js), reso configurabile per sito.
 *
 * Regole (Garante, Linee guida cookie 10/06/2021; EDPB 05/2020 e Cookie Banner Taskforce 2023):
 *   - nulla di non tecnico prima della scelta: gli strumenti si caricano solo dopo il consenso
 *     (Google Consent Mode v2 in modalità «base»);
 *   - «Accetta» e «Rifiuta» con lo stesso stile; la X (e Esc) chiude e vale come rifiuto;
 *     scorrere o cliccare altrove non vale come consenso; niente caselle preselezionate;
 *   - la scelta (anche il rifiuto) vale 6 mesi; si richiede prima solo se cambia `versione`
 *     (strumenti o informativa) o se il cookie non c'è più;
 *   - si cambia idea in ogni momento da qualsiasi elemento [data-consenso-apri] o dall'icona;
 *   - la revoca spegne gli strumenti (ricaricando la pagina) e cancella i loro cookie di prima parte;
 *   - ogni scelta va al registro del titolare (`endpoint`) con un identificativo casuale.
 *
 * Cookie tecnico (prima parte, 6 mesi):  2.<id 32 hex>.<versione>.<istante base36>.s<0|1>m<0|1>
 *
 * API: window.Consenso
 *   init(config)      una volta per pagina (oppure <script type="application/json" id="consenso-config">)
 *   stato             null finché non c'è una scelta, poi {necessari, statistiche, marketing}
 *   consent           stessi dati con i nomi di Cookiebot (necessary, statistics, marketing, preferences)
 *   ha(categoria)     true se la categoria è accettata
 *   onChange(fn)      fn(stato) ora (se la scelta è nota) e a ogni cambio
 *   apri()            riapre le preferenze
 *   id()              identificativo casuale della scelta (o null)
 *   informativaHTML() HTML dell'informativa generato dalla configurazione
 * Evento: window «consenso:cambio» (detail = stato).
 */
import CSS from './consenso.css';
import { TESTI, CATEGORIE, scegliLingua, testiPer, loc, formato } from './testi.js';
import { informativaHTML, esc } from './informativa.js';

(function () {
    'use strict';

    if (window.Consenso) {
        return;
    }

    var DURATA_S = 182 * 24 * 3600;
    var EVENTO = 'consenso:cambio';
    var FACOLTATIVE = ['statistiche', 'marketing'];

    var cfg = null;
    var lingua = 'it';
    var t = TESTI.it;
    var nomeCookie = 'consenso';
    var stato = null;          // {id, versione, istante, s, m}
    var idPrecedente = null;
    var caricate = {};         // categoria -> true se i suoi strumenti girano su questa pagina
    var ascoltatori = [];
    var radice = null;
    var icona = null;
    var opener = null;

    // ─── cookie ──────────────────────────────────────────────────────────

    function leggiCookie() {
        var parti = ('; ' + document.cookie).split('; ' + nomeCookie + '=');
        if (parti.length < 2) {
            return null;
        }
        var v = decodeURIComponent(parti.pop().split(';')[0]).split('.');
        if (v.length !== 5 || v[0] !== '2' || !/^[0-9a-f]{32}$/.test(v[1]) || !/^s[01]m[01]$/.test(v[4])) {
            return null;
        }
        var istante = parseInt(v[3], 36);
        if (!(istante > 0)) {
            return null;
        }
        return { id: v[1], versione: v[2], istante: istante, s: v[4].charAt(1) === '1', m: v[4].charAt(3) === '1' };
    }

    function scriviCookie(s) {
        var valore = ['2', s.id, s.versione, s.istante.toString(36), 's' + (s.s ? 1 : 0) + 'm' + (s.m ? 1 : 0)].join('.');
        var c = nomeCookie + '=' + encodeURIComponent(valore) + '; Max-Age=' + DURATA_S + '; Path=/; SameSite=Lax';
        if (cfg.cookie && cfg.cookie.dominio) {
            c += '; Domain=' + cfg.cookie.dominio;
        }
        if (window.location.protocol === 'https:') {
            c += '; Secure';
        }
        document.cookie = c;
    }

    function nuovoId() {
        var b = new Uint8Array(16);
        window.crypto.getRandomValues(b);
        var h = '';
        for (var j = 0; j < 16; j++) {
            h += (b[j] < 16 ? '0' : '') + b[j].toString(16);
        }
        return h;
    }

    /** Cancella i cookie di prima parte dichiarati per una categoria («_ga*» = prefisso). */
    function cancellaCookie(categoria) {
        var c = cfg.categorie[categoria];
        if (!c) {
            return;
        }
        var nomi = [];
        (c.servizi || []).forEach(function (s) {
            (s.cookie || []).forEach(function (k) {
                if (!k.terzaParte && k.nome) {
                    nomi.push(k.nome);
                }
            });
        });
        if (!nomi.length) {
            return;
        }
        var presenti = document.cookie.split(';').map(function (x) { return x.split('=')[0].trim(); }).filter(Boolean);
        var host = window.location.hostname.split('.');
        var domini = [''];
        for (var i = 0; i < host.length - 1; i++) {
            domini.push('; Domain=.' + host.slice(i).join('.'));
        }
        presenti.forEach(function (p) {
            var colpito = nomi.some(function (n) {
                return n.slice(-1) === '*' ? p.indexOf(n.slice(0, -1)) === 0 : p === n;
            });
            if (colpito) {
                domini.forEach(function (d) {
                    document.cookie = p + '=; Max-Age=0; Path=/' + d;
                });
            }
        });
    }

    // ─── strumenti ───────────────────────────────────────────────────────

    function caricaScript(src) {
        var s = document.createElement('script');
        s.async = true;
        s.src = src;
        document.head.appendChild(s);
        return s;
    }

    function gtagBase() {
        window.dataLayer = window.dataLayer || [];
        if (!window.gtag) {
            window.gtag = function () { window.dataLayer.push(arguments); };
        }
        if (!gtagBase.fatto) {
            gtagBase.fatto = true;
            window.gtag('consent', 'default', {
                ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
                analytics_storage: 'denied', functionality_storage: 'granted', personalization_storage: 'denied',
                security_storage: 'granted'
            });
            window.gtag('set', 'ads_data_redaction', true);
        }
    }

    function gtagAggiorna() {
        if (!gtagBase.fatto) {
            return;
        }
        var s = api.ha('statistiche') ? 'granted' : 'denied';
        var m = api.ha('marketing') ? 'granted' : 'denied';
        window.gtag('consent', 'update', { analytics_storage: s, ad_storage: m, ad_user_data: m, ad_personalization: m });
    }

    var gtagScaricato = false;
    function gtagConfig(id) {
        gtagBase();
        gtagAggiorna();
        if (!gtagScaricato) {
            gtagScaricato = true;
            window.gtag('js', new Date());
            caricaScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id));
        }
        window.gtag('config', id);
    }

    var INTEGRAZIONI = {
        ga4: function (s) {
            if (/^G-[A-Z0-9]{4,20}$/.test(s.id || '')) {
                gtagConfig(s.id);
            }
        },
        'google-ads': function (s) {
            if (/^AW-[0-9]{5,15}$/.test(s.id || '')) {
                gtagConfig(s.id);
            }
        },
        meta: function (s) {
            if (!/^[0-9]{6,20}$/.test(s.id || '')) {
                return;
            }
            if (!window.fbq) {
                var n = window.fbq = function () {
                    n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
                };
                if (!window._fbq) {
                    window._fbq = n;
                }
                n.push = n;
                n.loaded = true;
                n.version = '2.0';
                n.queue = [];
                caricaScript('https://connect.facebook.net/en_US/fbevents.js');
            }
            window.fbq('consent', 'grant');
            window.fbq('init', s.id);
            window.fbq('track', 'PageView');
        },
        linkedin: function (s) {
            if (!/^[0-9]{4,15}$/.test(s.id || '')) {
                return;
            }
            window._linkedin_partner_id = s.id;
            window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
            window._linkedin_data_partner_ids.push(s.id);
            if (!window.lintrk) {
                window.lintrk = function (a, b) { window.lintrk.q.push([a, b]); };
                window.lintrk.q = [];
            }
            caricaScript('https://snap.licdn.com/li.lms-analytics/insight.min.js');
        },
        script: function (s) {
            if (/^https:\/\//.test(s.src || '')) {
                caricaScript(s.src);
            }
        }
    };

    /** Attiva <script type="text/plain" data-consenso="categoria"> già presenti nella pagina. */
    function attivaBloccati(categoria) {
        var lista = document.querySelectorAll('script[type="text/plain"][data-consenso]');
        for (var i = 0; i < lista.length; i++) {
            var vecchio = lista[i];
            if (vecchio.getAttribute('data-consenso') !== categoria) {
                continue;
            }
            var nuovo = document.createElement('script');
            for (var a = 0; a < vecchio.attributes.length; a++) {
                var at = vecchio.attributes[a];
                if (at.name !== 'type' && at.name !== 'data-consenso') {
                    nuovo.setAttribute(at.name, at.value);
                }
            }
            nuovo.setAttribute('data-consenso-attivato', categoria);
            if (!vecchio.src) {
                nuovo.text = vecchio.text;
            }
            vecchio.parentNode.replaceChild(nuovo, vecchio);
        }
    }

    function avviaCategoria(categoria) {
        if (caricate[categoria]) {
            return;
        }
        caricate[categoria] = true;
        var c = cfg.categorie[categoria];
        ((c && c.servizi) || []).forEach(function (s) {
            var f = INTEGRAZIONI[s.tipo];
            if (f) {
                try {
                    f(s);
                } catch (e) { /* uno strumento rotto non blocca gli altri */ }
            }
        });
        quandoPronto(function () { attivaBloccati(categoria); });
    }

    /** Applica lo stato: avvia ciò che è stato accettato, spegne ciò che è stato revocato. */
    function applica() {
        var revocate = FACOLTATIVE.filter(function (c) { return caricate[c] && !api.ha(c); });
        if (revocate.length) {
            gtagAggiorna();
            if (window.fbq && revocate.indexOf('marketing') >= 0) {
                try {
                    window.fbq('consent', 'revoke');
                } catch (e) { /* niente */ }
            }
            revocate.forEach(cancellaCookie);
            if (cfg.ricaricaAllaRevoca !== false) {
                // Uno script già eseguito non si «scarica»: la pagina riparte senza.
                window.location.reload();
                return;
            }
        }
        FACOLTATIVE.forEach(function (c) {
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
        ascoltatori.forEach(function (fn) {
            try {
                fn(st);
            } catch (e) { /* un ascoltatore rotto non blocca gli altri */ }
        });
        try {
            window.dispatchEvent(new CustomEvent(EVENTO, { detail: st }));
        } catch (e) { /* niente */ }
    }

    // ─── registro ────────────────────────────────────────────────────────

    function registra(azione) {
        if (!cfg.endpoint) {
            return;
        }
        var corpo = JSON.stringify({
            id: stato.id,
            sito: cfg.sito,
            versione: cfg.versione,
            informativa: (cfg.informativa && cfg.informativa.versione) || cfg.versione,
            statistiche: api.ha('statistiche'),
            marketing: api.ha('marketing'),
            azione: azione
        });
        try {
            window.fetch(cfg.endpoint, {
                method: 'POST',
                credentials: 'omit',
                keepalive: true,
                headers: { 'Content-Type': 'application/json' },
                body: corpo
            }).catch(function () { /* il registro non blocca la pagina */ });
        } catch (e) { /* niente */ }
    }

    // ─── scelta ──────────────────────────────────────────────────────────

    function scegli(s, m, azione) {
        var prima = stato;
        stato = {
            id: (prima && prima.id) || idPrecedente || nuovoId(),
            versione: cfg.versione,
            istante: Math.floor(Date.now() / 1000),
            s: !!(s && cfg.categorie.statistiche),
            m: !!(m && cfg.categorie.marketing)
        };
        if (prima && ((prima.s && !stato.s) || (prima.m && !stato.m))) {
            azione = 'revoca';
        }
        scriviCookie(stato);
        registra(azione);
        chiudi();
        pubblica();
        applica();
    }

    // ─── interfaccia ─────────────────────────────────────────────────────

    function stile() {
        if (cfg.css === false || document.getElementById('consenso-stile')) {
            return;
        }
        var st = document.createElement('style');
        st.id = 'consenso-stile';
        st.textContent = CSS;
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
        var b = el('button', { type: 'button', 'class': classe }, testo);
        b.addEventListener('click', azione);
        return b;
    }

    function categoriePresenti() {
        return FACOLTATIVE.filter(function (c) { return !!cfg.categorie[c]; });
    }

    function cosaUsiamo() {
        var l = categoriePresenti().map(function (c) { return t['cosa_' + c]; });
        if (l.length > 1) {
            return l.slice(0, -1).join(', ') + ' ' + t.e + ' ' + l[l.length - 1];
        }
        return l[0] || '';
    }

    function linkInformativa(p) {
        var u = cfg.informativa && loc(cfg.informativa.url, lingua);
        if (!/^(https?:\/\/|\/)/.test(u || '')) {
            return;
        }
        p.appendChild(document.createTextNode(' '));
        p.appendChild(el('a', { href: u }, t.informativa));
        p.appendChild(document.createTextNode('.'));
    }

    function contenitore(titolo, suX) {
        smonta();
        stile();
        radice = el('div', { 'class': 'consenso' + (cfg.aspetto && cfg.aspetto.tema === 'chiaro' ? ' consenso-chiaro' : ''), lang: lingua });
        var a = cfg.aspetto || {};
        if (/^#[0-9a-f]{6}$/i.test(a.colore || '')) {
            radice.style.setProperty('--consenso-accento', a.colore);
            radice.style.setProperty('--consenso-testo-accento', testoSu(a.colore));
        }
        var card = el('div', { 'class': 'consenso-card', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'consenso-titolo', 'aria-describedby': 'consenso-desc' });
        card.appendChild(el('h2', { id: 'consenso-titolo' }, titolo));
        var x = bottone('consenso-x', '×', suX);
        x.setAttribute('aria-label', t.chiudi);
        card.appendChild(x);
        radice.appendChild(card);
        radice.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                e.preventDefault();
                suX();
            }
        });
        return card;
    }

    /** X ed Esc: senza una scelta valgono «rifiuta»; con una scelta già fatta chiudono e basta. */
    function chiudiConX() {
        if (stato) {
            chiudi();
            return;
        }
        scegli(false, false, 'chiudi');
    }

    function monta(card, focus) {
        // In cima al <body>: è il primo elemento raggiunto da tastiera e lettore di schermo.
        document.body.insertBefore(radice, document.body.firstChild);
        aggiornaIcona();
        if (focus) {
            var primo = card.querySelector('input:not([disabled]), .consenso-b');
            if (primo) {
                primo.focus();
            }
        }
    }

    function mostraBanner() {
        var card = contenitore(formato(t.titolo, { sito: cfg.nome || cfg.sito || window.location.hostname }), chiudiConX);
        var p = el('p', { id: 'consenso-desc' }, formato(t.intro, { cosa: cosaUsiamo() }));
        linkInformativa(p);
        card.appendChild(p);
        var azioni = el('div', { 'class': 'consenso-azioni' });
        azioni.appendChild(bottone('consenso-b', t.rifiuta, function () { scegli(false, false, 'rifiuta'); }));
        azioni.appendChild(bottone('consenso-b', t.accetta, function () { scegli(true, true, 'accetta'); }));
        azioni.appendChild(bottone('consenso-l', t.personalizza, function () { mostraPannello(true); }));
        card.appendChild(azioni);
        monta(card, false);
    }

    function categoria(id, attiva, fissa) {
        var c = cfg.categorie[id] || {};
        var box = el('div', { 'class': 'consenso-cat' });
        var riga = el('div', { 'class': 'consenso-riga' });
        var testo = el('label', { 'for': 'consenso-' + id });
        testo.appendChild(el('strong', {}, t['cat_' + id] + (fissa ? ' · ' + t.sempre_attivi : '')));
        testo.appendChild(el('span', {}, loc(c.descrizione, lingua) || t['cat_' + id + '_desc']));
        riga.appendChild(testo);
        var sw = el('span', { 'class': 'consenso-sw' });
        var input = el('input', { type: 'checkbox', id: 'consenso-' + id });
        input.checked = !!attiva;
        if (fissa) {
            input.disabled = true;
        }
        sw.appendChild(input);
        riga.appendChild(sw);
        box.appendChild(riga);
        var servizi = c.servizi || [];
        if (servizi.length) {
            var det = el('details');
            det.appendChild(el('summary', {}, t.servizi + ' (' + servizi.length + ')'));
            var ul = el('ul');
            servizi.forEach(function (s) {
                ul.appendChild(el('li', {}, s.nome + (s.fornitore ? ' – ' + s.fornitore : '') + (s.finalita ? ': ' + loc(s.finalita, lingua) : '')));
            });
            det.appendChild(ul);
            box.appendChild(det);
        }
        return box;
    }

    function mostraPannello(focus) {
        var card = contenitore(t.pref_titolo, chiudiConX);
        var p = el('p', { id: 'consenso-desc' }, t.pref_intro);
        linkInformativa(p);
        card.appendChild(p);
        card.appendChild(categoria('necessari', true, true));
        categoriePresenti().forEach(function (c) {
            card.appendChild(categoria(c, stato && (c === 'statistiche' ? stato.s : stato.m), false));
        });
        var azioni = el('div', { 'class': 'consenso-azioni' });
        azioni.appendChild(bottone('consenso-b', t.rifiuta_tutto, function () { scegli(false, false, 'rifiuta'); }));
        azioni.appendChild(bottone('consenso-b', t.accetta_tutto, function () { scegli(true, true, 'accetta'); }));
        azioni.appendChild(bottone('consenso-l', t.salva, function () {
            var v = function (id) {
                var i = document.getElementById('consenso-' + id);
                return !!(i && i.checked);
            };
            scegli(v('statistiche'), v('marketing'), 'personalizza');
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

    /** Chiude banner o preferenze e riporta il focus su chi le aveva aperte. */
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
        var lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
        return lum > 0.6 ? '#111' : '#fff';
    }

    function descrizioneStato() {
        if (!stato) {
            return t.stato_nessuna;
        }
        var pres = categoriePresenti();
        var si = pres.filter(function (c) { return api.ha(c); }).length;
        return si === 0 ? t.stato_rifiutati : (si === pres.length ? t.stato_tutti : t.stato_parziale);
    }

    function aggiornaIcona() {
        if (!cfg || !(cfg.aspetto && cfg.aspetto.icona) || !document.body) {
            return;
        }
        if (!icona) {
            stile();
            icona = el('button', { type: 'button', 'class': 'consenso-icona' });
            icona.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-4-4 4 4 0 0 1-4-4 2 2 0 0 0-2-2Zm-4 7.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm3 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5-1a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"/></svg>';
            icona.addEventListener('click', function () { opener = icona; mostraPannello(true); });
            document.body.appendChild(icona);
        }
        var st = !stato ? 'nessuna' : descrizioneStato() === t.stato_tutti ? 'tutti' : descrizioneStato() === t.stato_rifiutati ? 'rifiutati' : 'parziale';
        icona.setAttribute('data-stato', st);
        icona.setAttribute('aria-label', t.icona + ' (' + descrizioneStato() + ')');
        icona.title = icona.getAttribute('aria-label');
        icona.hidden = !!radice;
    }

    function aggiornaSegnaposti() {
        var ids = document.querySelectorAll('[data-consenso-id]');
        for (var i = 0; i < ids.length; i++) {
            ids[i].textContent = stato ? stato.id : '—';
        }
    }

    function rendiInformativa() {
        var boxes = document.querySelectorAll('[data-consenso-tabella]');
        for (var i = 0; i < boxes.length; i++) {
            if (!boxes[i].getAttribute('data-consenso-reso')) {
                boxes[i].innerHTML = informativaHTML(cfg, lingua);
                boxes[i].setAttribute('data-consenso-reso', '1');
            }
        }
        aggiornaSegnaposti();
    }

    function quandoPronto(fn) {
        if (document.readyState !== 'loading' && document.body) {
            fn();
        } else {
            document.addEventListener('DOMContentLoaded', fn);
        }
    }

    function validaConfig(o) {
        if (!o || typeof o !== 'object') {
            return 'configurazione assente';
        }
        if (!/^[A-Za-z0-9_-]{1,40}$/.test(o.versione || '')) {
            return '«versione» mancante o non valida (lettere, cifre, _ e -)';
        }
        if (!o.categorie || typeof o.categorie !== 'object') {
            return '«categorie» mancante';
        }
        for (var k in o.categorie) {
            if (CATEGORIE.indexOf(k) < 0) {
                return 'categoria sconosciuta: ' + k;
            }
        }
        return null;
    }

    // ─── API ─────────────────────────────────────────────────────────────

    var api = {
        init: function (o) {
            if (cfg) {
                return false;
            }
            var errore = validaConfig(o);
            if (errore) {
                if (window.console) {
                    window.console.error('[consenso] ' + errore);
                }
                return false;
            }
            cfg = o;
            lingua = scegliLingua(cfg, document);
            t = testiPer(cfg, lingua);
            if (cfg.cookie && /^[A-Za-z0-9_-]{1,40}$/.test(cfg.cookie.nome || '')) {
                nomeCookie = cfg.cookie.nome;
            }

            document.addEventListener('click', function (e) {
                var a = e.target && e.target.closest && e.target.closest('[data-consenso-apri]');
                if (a) {
                    e.preventDefault();
                    opener = a;
                    api.apri();
                }
            });

            var salvato = leggiCookie();
            var adesso = Math.floor(Date.now() / 1000);
            var valido = salvato && salvato.versione === cfg.versione && adesso - salvato.istante < DURATA_S;
            quandoPronto(rendiInformativa);
            if (!categoriePresenti().length) {
                // Nessuno strumento facoltativo: niente da chiedere.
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
            // Versione cambiata, scelta scaduta o cookie assente: vale «rifiuta» finché
            // non si sceglie di nuovo; l'identificativo, se c'era, resta.
            stato = null;
            idPrecedente = salvato ? salvato.id : null;
            quandoPronto(function () {
                pubblica();
                mostraBanner();
            });
            return true;
        },

        get stato() {
            return stato ? { necessari: true, statistiche: api.ha('statistiche'), marketing: api.ha('marketing') } : null;
        },

        get consent() {
            var s = api.stato;
            return s ? { necessary: true, preferences: false, statistics: s.statistiche, marketing: s.marketing } : null;
        },

        ha: function (c) {
            if (!stato || !cfg || !cfg.categorie[c]) {
                return c === 'necessari';
            }
            return c === 'statistiche' ? stato.s : c === 'marketing' ? stato.m : c === 'necessari';
        },

        onChange: function (fn) {
            if (typeof fn !== 'function') {
                return;
            }
            ascoltatori.push(fn);
            if (stato) {
                fn(api.stato);
            }
        },

        apri: function () {
            if (!cfg) {
                return;
            }
            quandoPronto(function () { mostraPannello(true); });
        },

        id: function () {
            return stato ? stato.id : null;
        },

        informativaHTML: function (c, l) {
            return informativaHTML(c || cfg, l || lingua);
        },

        esc: esc,
        versione: '__VERSIONE__'
    };

    window.Consenso = api;

    var inline = document.getElementById('consenso-config');
    if (inline) {
        try {
            api.init(JSON.parse(inline.textContent));
        } catch (e) {
            if (window.console) {
                window.console.error('[consenso] consenso-config non è JSON valido');
            }
        }
    }
})();
