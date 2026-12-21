// Testi del banner e dell'informativa. Ogni sito può sovrascriverli con
// `testi.<lingua>.<chiave>` nella configurazione.

export const TESTI = {
    it: {
        titolo: 'Cookie su {sito}',
        intro: 'Usiamo cookie tecnici, necessari al sito. Con il tuo consenso usiamo anche {cosa}.\n\n'
            + 'Chiudendo con la X o rifiutando restano attivi solo i cookie tecnici e il sito funziona lo stesso; puoi cambiare idea quando vuoi da «Rivedi le tue scelte sui cookie».',
        cosa_statistiche: 'strumenti di statistica per contare le visite',
        cosa_marketing: 'strumenti di marketing per misurare la pubblicità',
        e: 'e',
        informativa: 'Informativa cookie',
        rifiuta: 'Rifiuta',
        accetta: 'Accetta',
        personalizza: 'Personalizza',
        chiudi: 'Chiudi e rifiuta i cookie non necessari',
        chiudi_solo: 'Chiudi senza cambiare la scelta',
        pref_titolo: 'Preferenze cookie',
        pref_intro: 'Scegli cosa attivare. Nessuna categoria facoltativa è selezionata finché non la scegli tu.',
        rifiuta_tutto: 'Rifiuta tutto',
        accetta_tutto: 'Accetta tutto',
        salva: 'Salva le scelte',
        servizi: 'Servizi',
        sempre_attivi: 'Sempre attivi',
        cat_necessari: 'Necessari',
        cat_necessari_desc: 'Fanno funzionare il sito, lo proteggono e ricordano questa scelta. Non richiedono consenso.',
        cat_statistiche: 'Statistiche',
        cat_statistiche_desc: 'Contano visite e pagine viste in forma aggregata, per migliorare il sito.',
        cat_marketing: 'Marketing',
        cat_marketing_desc: 'Misurano l\'efficacia delle inserzioni e permettono di mostrare pubblicità pertinente su altre piattaforme.',
        icona: 'Rivedi le tue scelte sui cookie',
        stato_nessuna: 'nessuna scelta',
        stato_rifiutati: 'solo necessari',
        stato_tutti: 'tutti accettati',
        stato_parziale: 'scelta personalizzata',
        // informativa
        inf_criteri_titolo: 'Come classifichiamo i cookie',
        inf_criteri: 'Sono «necessari» i cookie e gli strumenti senza i quali il sito non funziona o non è sicuro: non richiedono consenso (art. 122 del Codice privacy). '
            + 'Sono «statistiche» gli strumenti che misurano l\'uso del sito; poiché sono forniti da terze parti e non sono anonimizzati, li attiviamo solo con il tuo consenso. '
            + 'Sono «marketing» gli strumenti che misurano le inserzioni o profilano la navigazione: anch\'essi solo con consenso.',
        inf_col_nome: 'Cookie',
        inf_col_servizio: 'Servizio e fornitore',
        inf_col_finalita: 'Finalità',
        inf_col_durata: 'Durata',
        inf_col_parte: 'Tipo',
        prima_parte: 'prima parte',
        terza_parte: 'terza parte',
        inf_trasferimento: 'Trasferimento extra UE',
        inf_privacy: 'Informativa del fornitore',
        inf_nessuno: 'Nessuno strumento in questa categoria.',
        inf_scelte_titolo: 'Come cambiare o revocare la scelta',
        inf_scelte: 'Puoi cambiare o revocare la tua scelta in ogni momento dal link «Rivedi le tue scelte sui cookie» in fondo a ogni pagina o dal pulsante qui sotto. '
            + 'La revoca spegne gli strumenti facoltativi e cancella i loro cookie di prima parte; i cookie impostati su domini di terzi (per esempio linkedin.com) si cancellano dalle impostazioni del browser o del servizio.',
        inf_apri: 'Rivedi le tue scelte sui cookie',
        inf_durata_titolo: 'Durata della scelta e prova del consenso',
        inf_durata: 'La tua scelta, compreso il rifiuto, viene ricordata per 6 mesi in un cookie tecnico e non ti viene richiesta di nuovo prima, salvo modifiche agli strumenti usati. '
            + 'A prova della scelta registriamo data e ora, versione di questa informativa, le categorie scelte e un identificativo casuale non riconducibile a te; conserviamo queste registrazioni per 24 mesi.',
        inf_tuo_id: 'Il tuo identificativo di consenso:',
        inf_versione: 'Versione dell\'informativa cookie: {v}.'
    },
    en: {
        titolo: 'Cookies on {sito}',
        intro: 'We use technical cookies that the site needs. With your consent we also use {cosa}.\n\n'
            + 'If you close with the X or reject, only technical cookies stay active and the site works just the same; you can change your mind at any time from “Review your cookie choices”.',
        cosa_statistiche: 'analytics tools to count visits',
        cosa_marketing: 'marketing tools to measure advertising',
        e: 'and',
        informativa: 'Cookie policy',
        rifiuta: 'Reject',
        accetta: 'Accept',
        personalizza: 'Customise',
        chiudi: 'Close and reject non-essential cookies',
        chiudi_solo: 'Close without changing your choice',
        pref_titolo: 'Cookie preferences',
        pref_intro: 'Choose what to enable. No optional category is selected until you choose it.',
        rifiuta_tutto: 'Reject all',
        accetta_tutto: 'Accept all',
        salva: 'Save choices',
        servizi: 'Services',
        sempre_attivi: 'Always on',
        cat_necessari: 'Necessary',
        cat_necessari_desc: 'Make the site work, keep it secure and remember this choice. No consent required.',
        cat_statistiche: 'Analytics',
        cat_statistiche_desc: 'Count visits and page views in aggregate form, to improve the site.',
        cat_marketing: 'Marketing',
        cat_marketing_desc: 'Measure how ads perform and allow relevant advertising on other platforms.',
        icona: 'Review your cookie choices',
        stato_nessuna: 'no choice yet',
        stato_rifiutati: 'necessary only',
        stato_tutti: 'all accepted',
        stato_parziale: 'custom choice',
        inf_criteri_titolo: 'How we classify cookies',
        inf_criteri: '“Necessary” cookies and tools are those without which the site does not work or is not secure: they do not require consent. '
            + '“Analytics” tools measure how the site is used; as they are provided by third parties and are not anonymised, we enable them only with your consent. '
            + '“Marketing” tools measure ads or profile browsing: also only with consent.',
        inf_col_nome: 'Cookie',
        inf_col_servizio: 'Service and provider',
        inf_col_finalita: 'Purpose',
        inf_col_durata: 'Duration',
        inf_col_parte: 'Type',
        prima_parte: 'first party',
        terza_parte: 'third party',
        inf_trasferimento: 'Transfer outside the EU',
        inf_privacy: 'Provider privacy policy',
        inf_nessuno: 'No tools in this category.',
        inf_scelte_titolo: 'How to change or withdraw your choice',
        inf_scelte: 'You can change or withdraw your choice at any time from the “Review your cookie choices” link at the bottom of every page or with the button below. '
            + 'Withdrawing turns off optional tools and deletes their first-party cookies; cookies set on third-party domains (e.g. linkedin.com) can be deleted from your browser or the service settings.',
        inf_apri: 'Review your cookie choices',
        inf_durata_titolo: 'How long your choice lasts and proof of consent',
        inf_durata: 'Your choice, including a rejection, is remembered for 6 months in a technical cookie and you will not be asked again before then unless the tools we use change. '
            + 'As proof of your choice we record date and time, the version of this policy, the categories chosen and a random identifier that cannot be linked to you; we keep these records for 24 months.',
        inf_tuo_id: 'Your consent identifier:',
        inf_versione: 'Cookie policy version: {v}.'
    }
};

export const CATEGORIE = ['necessari', 'statistiche', 'marketing'];

export function scegliLingua(cfg, doc) {
    const disponibili = Object.keys(TESTI);
    let l = cfg.lingua && cfg.lingua !== 'auto' ? cfg.lingua : ((doc && doc.documentElement.lang) || 'it');
    l = String(l).slice(0, 2).toLowerCase();
    return disponibili.includes(l) ? l : 'it';
}

export function testiPer(cfg, lingua) {
    const base = TESTI[lingua] || TESTI.it;
    const extra = (cfg.testi && cfg.testi[lingua]) || {};
    return Object.assign({}, base, extra);
}

/** Valore localizzato: stringa semplice oppure {it, en}. */
export function loc(v, lingua) {
    if (v == null) {
        return '';
    }
    if (typeof v === 'string') {
        return v;
    }
    return v[lingua] || v.it || v.en || '';
}

export function formato(s, dati) {
    return String(s).replace(/\{(\w+)\}/g, (m, k) => (k in dati ? dati[k] : m));
}
