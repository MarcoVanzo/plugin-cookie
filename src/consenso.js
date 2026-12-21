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
 *     una pagina tornata dalla bfcache o un'altra scheda si allineano appena tornano visibili;
 *   - ogni scelta va al registro del titolare (`endpoint`) con un identificativo casuale.
 *
 * Cookie tecnico (prima parte, 6 mesi):  2.<id 32 hex>.<versione>.<istante base36>.s<0|1>m<0|1>
 *
 * API: window.Consenso
 *   init(config)      una volta per pagina; in alternativa data-config="/config.json" sul tag
 *                     dello script, o <script type="application/json" id="consenso-config">
 *   stato             null finché non c'è una scelta, poi {necessari, statistiche, marketing}
 *   consent           stessi dati con i nomi di Cookiebot (necessary, statistics, marketing, preferences)
 *   ha(categoria)     true se la categoria è accettata
 *   onChange(fn)      fn(stato) ora (se la scelta è nota) e a ogni cambio
 *   apri()            riapre le preferenze
 *   id()              identificativo casuale della scelta (o null)
 *   informativaHTML() HTML dell'informativa generato dalla configurazione
 *   attiva()          attiva gli script text/plain aggiunti dopo la scelta (SPA)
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
    var cookieSalvabile = true; // falso se il browser scarta il cookie della scelta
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
        var v;
        try {
            v = decodeURIComponent(parti.pop().split(';')[0]).split('.');
        } catch (e) {
            return null;
        }
        if (v.length !== 5 || v[0] !== '2' || !/^[0-9a-f]{32}$/.test(v[1]) || !/^s[01]m[01]$/.test(v[4])) {
            return null;
        }
        var istante = parseInt(v[3], 36);
        if (!(istante > 0)) {
            return null;
        }
        return { id: v[1], versione: v[2], istante: istante, s: v[4].charAt(1) === '1', m: v[4].charAt(3) === '1' };
    }

    function valoreCookie(s) {
        return ['2', s.id, s.versione, s.istante.toString(36), 's' + (s.s ? 1 : 0) + 'm' + (s.m ? 1 : 0)].join('.');
    }

    function scriviCookie(s) {
        var valore = valoreCookie(s);
        // Scadenza = tempo residuo dei 6 mesi: riscrivendolo a ogni visita (Safari tronca a 7 giorni
        // i cookie scritti da JavaScript) la scelta non dura mai più di 6 mesi dall'istante originale.
        var residuo = Math.max(0, DURATA_S - (Math.floor(Date.now() / 1000) - s.istante));
        var c = nomeCookie + '=' + encodeURIComponent(valore) + '; Max-Age=' + residuo + '; Path=/; SameSite=Lax';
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
            }
            if (!document.querySelector('script[src*="connect.facebook.net/"][src*="/fbevents.js"]')) {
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

    /**
     * Attiva <script type="text/plain" data-consenso="categoria"> presenti nella pagina,
     * nell'ordine del documento: uno script con src blocca i successivi finché non è caricato,
     * come farebbe il browser. Si può richiamare (Consenso.attiva()) per quelli aggiunti dopo.
     */
    var codaOccupata = false, codaAncora = false;

    function attivaBloccati() {
        // Una sola catena alla volta: una seconda chiamata aspetta la fine della prima.
        if (codaOccupata) {
            codaAncora = true;
            return;
        }
        codaOccupata = true;
        var lista = [].slice.call(document.querySelectorAll('script[type="text/plain"][data-consenso]'))
            .filter(function (v) { return api.ha(v.getAttribute('data-consenso')) && v.getAttribute('data-consenso') !== 'necessari'; });
        (function prossimo(i) {
            if (i >= lista.length) {
                codaOccupata = false;
                if (codaAncora) {
                    codaAncora = false;
                    attivaBloccati();
                }
                return;
            }
            var vecchio = lista[i];
            if (!vecchio.parentNode) {
                prossimo(i + 1);
                return;
            }
            var nuovo = document.createElement('script');
            for (var a = 0; a < vecchio.attributes.length; a++) {
                var at = vecchio.attributes[a];
                if (at.name !== 'type' && at.name !== 'data-consenso' && at.name !== 'nonce') {
                    nuovo.setAttribute(at.name, at.value);
                }
            }
            if (vecchio.nonce) {
                nuovo.nonce = vecchio.nonce;
            }
            if (vecchio.getAttribute('data-type')) {
                nuovo.type = vecchio.getAttribute('data-type');
            }
            nuovo.setAttribute('data-consenso-attivato', vecchio.getAttribute('data-consenso'));
            var asincrono = vecchio.hasAttribute('async');
            if (vecchio.src) {
                nuovo.async = asincrono;
                if (!asincrono) {
                    var avanti = function () { prossimo(i + 1); };
                    nuovo.onload = avanti;
                    nuovo.onerror = avanti;
                }
            } else {
                nuovo.text = vecchio.text;
            }
            vecchio.parentNode.replaceChild(nuovo, vecchio);
            if (!vecchio.src || asincrono) {
                prossimo(i + 1);
            }
        })(0);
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
    }

    /**
     * Applica lo stato: avvia ciò che è stato accettato; per ciò che non lo è cancella i cookie
     * di prima parte dichiarati (anche se erano rimasti da un consenso precedente) e, se gli
     * strumenti stavano girando in questa pagina, la ricarica: uno script già eseguito non si
     * «scarica», e lasciare gtag in pagina con il consenso negato sarebbe Consent Mode avanzato.
     */
    function applica() {
        var negate = FACOLTATIVE.filter(function (c) { return cfg.categorie[c] && !api.ha(c); });
        var revocate = negate.filter(function (c) { return caricate[c]; });
        negate.forEach(cancellaCookie);
        if (revocate.length) {
            gtagAggiorna();
            if (window.fbq && revocate.indexOf('marketing') >= 0) {
                try {
                    window.fbq('consent', 'revoke');
                } catch (e) { /* niente */ }
            }
            window.location.reload();
            return;
        }
        FACOLTATIVE.forEach(function (c) {
            if (api.ha(c)) {
                avviaCategoria(c);
            }
        });
        gtagAggiorna();
        quandoPronto(attivaBloccati);
    }

    /**
     * Pagina tornata dalla bfcache o scheda rimasta aperta: la scelta può essere cambiata
     * altrove. Se il cookie non corrisponde più allo stato in memoria, si riparte da capo.
     */
    function ricontrolla() {
        if (!cfg || !categoriePresenti().length || !cookieSalvabile) {
            return;
        }
        var c = leggiCookie();
        var valido = c && c.versione === cfg.versione && Math.floor(Date.now() / 1000) - c.istante < DURATA_S;
        var ora = valido ? (c.s ? 1 : 0) + (c.m ? 2 : 0) : -1;
        var prima = stato ? (stato.s ? 1 : 0) + (stato.m ? 2 : 0) : -1;
        if (ora !== prima) {
            window.location.reload();
        }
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
            azione: azione,
            // Il registro sullo stesso sito riscrive lo stesso cookie dal server: Safari tronca
            // a 7 giorni solo quelli scritti da JavaScript, così la scelta dura davvero 6 mesi.
            cookie: { nome: nomeCookie, valore: valoreCookie(stato), dominio: (cfg.cookie && cfg.cookie.dominio) || '' }
        });
        try {
            window.fetch(cfg.endpoint, {
                method: 'POST',
                credentials: 'same-origin',
                keepalive: true,
                headers: { 'Content-Type': 'application/json' },
                body: corpo
            }).then(function (r) {
                if (!r.ok && window.console) {
                    window.console.warn('[consenso] il registro ha risposto ' + r.status + ': scelta non registrata');
                }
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
        // Cookie scartato dal browser (bloccati, dominio sbagliato): la scelta vale solo in questa
        // pagina, e il ricontrollo non deve ricaricarla a ogni ritorno sulla scheda.
        cookieSalvabile = !!leggiCookie();
        if (canale) {
            try {
                canale.postMessage('scelta');
            } catch (e) { /* niente */ }
        }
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
        if (!/^(https?:\/\/|\/(?![\/\\]))/.test(u || '')) {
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
        var x = bottone('consenso-x', '', suX);
        x.setAttribute('aria-label', stato ? t.chiudi_solo : t.chiudi);
        x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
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
        // Il banner non è modale: chi naviga con Tab sotto di esso vede l'elemento attivo sopra il banner, non coperto.
        if (card.getAttribute('aria-modal') !== 'true') {
            paddingPrima = document.documentElement.style.scrollPaddingBottom;
            document.documentElement.style.scrollPaddingBottom = (card.offsetHeight + 24) + 'px';
        }
        if (focus) {
            var primo = card.querySelector('input:not([disabled]), .consenso-b');
            if (primo) {
                primo.focus();
            }
        }
    }

    function mostraBanner() {
        var card = contenitore(formato(t.titolo, { sito: cfg.nome || cfg.sito || window.location.hostname }), chiudiConX);
        // Due livelli: la frase principale (cosa usiamo) e, più piccola, la nota (X, ripensamento, informativa).
        // Il testo del sito li separa con una riga vuota; senza, resta un paragrafo solo.
        var parti = formato(t.intro, { cosa: cosaUsiamo() }).split(/\n\s*\n/);
        var p = el('p', { id: 'consenso-desc' }, parti[0].trim());
        card.appendChild(p);
        var resto = parti.slice(1).join(' ').trim();
        if (resto) {
            var nota = el('p', { id: 'consenso-nota', 'class': 'consenso-nota' }, resto);
            linkInformativa(nota);
            card.appendChild(nota);
            card.setAttribute('aria-describedby', 'consenso-desc consenso-nota');
        } else {
            linkInformativa(p);
        }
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
        // Etichetta di 44×44 px attorno alla casella: area di tocco adeguata.
        var sw = el('label', { 'class': 'consenso-sw', 'for': 'consenso-' + id });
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
        // Il pannello è un compito che l'utente ha aperto: modale, con il focus che resta dentro.
        card.setAttribute('aria-modal', 'true');
        radice.className += ' consenso-pannello';
        radice.addEventListener('keydown', function (e) {
            if (e.key !== 'Tab') {
                return;
            }
            var f = card.querySelectorAll('button, a[href], input:not([disabled]), summary');
            var a = f[0], z = f[f.length - 1];
            if (e.shiftKey && (document.activeElement === a || !card.contains(document.activeElement))) {
                e.preventDefault();
                z.focus();
            } else if (!e.shiftKey && document.activeElement === z) {
                e.preventDefault();
                a.focus();
            }
        });
        monta(card, focus);
    }

    var paddingPrima = null;

    function smonta() {
        if (radice && radice.parentNode) {
            radice.parentNode.removeChild(radice);
        }
        radice = null;
        if (paddingPrima !== null) {
            document.documentElement.style.scrollPaddingBottom = paddingPrima;
            paddingPrima = null;
        }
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

    function luminanza(hex) {
        var n = parseInt(hex.slice(1), 16);
        var ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    }

    function contrasto(a, b) {
        var la = luminanza(a);
        var lb = luminanza(b);
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
    }

    /** Testo bianco o quasi nero, quello con più contrasto sul colore d'accento (WCAG). */
    function testoSu(colore) {
        var scuro = '#111111';
        var chiaro = '#ffffff';
        var meglio = contrasto(colore, scuro) >= contrasto(colore, chiaro) ? scuro : chiaro;
        if (contrasto(colore, meglio) < 4.5 && window.console) {
            window.console.warn('[consenso] il colore ' + colore + ' non raggiunge il contrasto 4,5:1 con il testo dei pulsanti');
        }
        return meglio;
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
                boxes[i].innerHTML = informativaHTML(cfg, lingua, { soloTabelle: boxes[i].getAttribute('data-consenso-tabella') === 'tabelle' });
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
        var avvisa = function (m) {
            if (window.console) {
                window.console.warn('[consenso] ' + m);
            }
        };
        if (o.endpoint) {
            if (!/^[A-Za-z0-9.-]{1,80}$/.test(o.sito || '')) {
                avvisa('con «endpoint» serve «sito» (il nome atteso dal registro): senza, le scelte non vengono registrate');
            }
            if (o.informativa && o.informativa.versione && !/^[A-Za-z0-9._-]{1,40}$/.test(o.informativa.versione)) {
                avvisa('«informativa.versione» non valida (lettere, cifre, . _ -): il registro rifiuterà le scelte');
            }
        }
        if (o.cookie && o.cookie.dominio) {
            var d = String(o.cookie.dominio).replace(/^\./, ''), h = window.location.hostname;
            if (h !== d && h.slice(-d.length - 1) !== '.' + d) {
                avvisa('«cookie.dominio» ' + d + ' non copre ' + h + ': si usa il dominio della pagina');
            }
        }
        if (!(o.informativa && o.informativa.url)) {
            avvisa('manca «informativa.url»: il banner deve collegare l\'informativa (Garante, Linee guida 2021)');
        }
        var formati = { ga4: /^G-[A-Z0-9]{4,20}$/, 'google-ads': /^AW-[0-9]{5,15}$/, meta: /^[0-9]{6,20}$/, linkedin: /^[0-9]{4,15}$/ };
        CATEGORIE.forEach(function (c) {
            ((o.categorie[c] && o.categorie[c].servizi) || []).forEach(function (sv) {
                if (formati[sv.tipo] && !formati[sv.tipo].test(sv.id || '')) {
                    avvisa('«' + sv.nome + '»: id «' + sv.id + '» non valido per ' + sv.tipo + ', lo strumento non verrà caricato');
                }
                if (sv.tipo && !INTEGRAZIONI[sv.tipo]) {
                    avvisa('«' + sv.nome + '»: tipo «' + sv.tipo + '» sconosciuto');
                }
                if (sv.tipo && c === 'necessari') {
                    avvisa('«' + sv.nome + '»: gli strumenti con «tipo» vanno in statistiche o marketing');
                }
            });
        });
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
            if (cfg.cookie && cfg.cookie.dominio) {
                var dd = String(cfg.cookie.dominio).replace(/^\./, ''), hh = window.location.hostname;
                if (hh !== dd && hh.slice(-dd.length - 1) !== '.' + dd) {
                    cfg.cookie = { nome: cfg.cookie.nome };
                }
            }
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
                if (!cfg.endpoint) {
                    // Senza registro nessuno riscrive il cookie dal server: lo si rinnova qui (Safari
                    // lo tronca a 7 giorni), stessa scadenza. Con il registro no: la riscrittura da
                    // JavaScript accorcerebbe a 7 giorni quello, più lungo, scritto dal server.
                    scriviCookie(stato);
                }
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

        informativaHTML: function (c, l, opzioni) {
            return informativaHTML(c || cfg, l || lingua, opzioni);
        },

        /** Attiva gli script text/plain aggiunti dopo la scelta (SPA). */
        attiva: function () {
            if (cfg) {
                attivaBloccati();
            }
        },

        esc: esc,
        versione: '__VERSIONE__'
    };

    window.Consenso = api;

    function initDaTesto(testo, origine) {
        var o;
        try {
            o = JSON.parse(testo);
        } catch (e) {
            if (window.console) {
                window.console.error('[consenso] ' + origine + ' non è JSON valido');
            }
            return;
        }
        api.init(o);
    }

    // Avvio automatico: <script ... data-config="/percorso/config.json"> oppure
    // <script type="application/json" id="consenso-config"> (prima o dopo questo script).
    var questo = document.currentScript;
    var urlConfig = questo && questo.getAttribute('data-config');
    if (urlConfig && /^\/[^/]/.test(urlConfig)) {
        var x = new XMLHttpRequest();
        x.open('GET', urlConfig);
        x.onload = function () {
            if (x.status === 200) {
                initDaTesto(x.responseText, urlConfig);
            } else if (window.console) {
                window.console.error('[consenso] ' + urlConfig + ': HTTP ' + x.status);
            }
        };
        x.send();
    } else {
        var cercaInline = function () {
            var el = document.getElementById('consenso-config');
            if (el && !cfg) {
                initDaTesto(el.textContent, 'consenso-config');
            }
            return !!el;
        };
        if (!cercaInline()) {
            document.addEventListener('DOMContentLoaded', cercaInline);
        }
    }

    // Altre schede o finestre affiancate (sempre visibili): avvisate della scelta all'istante.
    var canale = null;
    try {
        canale = new BroadcastChannel('consenso');
        canale.onmessage = function () { ricontrolla(); };
    } catch (e) { /* browser senza BroadcastChannel: restano pageshow, focus e visibilitychange */ }
    window.addEventListener('focus', function () { ricontrolla(); });
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) {
            ricontrolla();
        }
    });
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') {
            ricontrolla();
        }
    });
})();
