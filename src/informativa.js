// Genera l'HTML dell'informativa cookie dalla stessa configurazione del banner.
// Usato dal browser (<div data-consenso-tabella>) e da scripts/informativa.mjs
// per le pagine statiche: una sola fonte, banner e informativa non divergono.

import { CATEGORIE, testiPer, loc, formato } from './testi.js';

export function esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function urlSicuro(u) {
    return /^(https?:\/\/|\/(?![\/\\]))/.test(u || '') ? u : '';
}

/**
 * @param {object} cfg configurazione del sito
 * @param {string} lingua 'it' | 'en'
 * @param {{soloTabelle?: boolean}} [opzioni] soloTabelle: solo le tabelle per categoria, per le
 *        informative che hanno già il loro testo (informativa.classeTabella e
 *        informativa.livelloTitoli adattano il markup al sito)
 */
export function informativaHTML(cfg, lingua, opzioni) {
    const t = testiPer(cfg, lingua);
    const soloTabelle = !!(opzioni && opzioni.soloTabelle);
    const inf = cfg.informativa || {};
    const h = 'h' + (/^[2-6]$/.test(String(inf.livelloTitoli)) ? inf.livelloTitoli : 3);
    const classe = /^[A-Za-z0-9_ -]{1,60}$/.test(inf.classeTabella || '') ? ' ' + inf.classeTabella : '';
    const out = [];
    out.push('<section class="consenso-informativa" lang="' + esc(lingua) + '">');
    if (!soloTabelle) {
        out.push('<' + h + '>' + esc(t.inf_criteri_titolo) + '</' + h + '>');
        out.push('<p>' + esc(t.inf_criteri) + '</p>');
    }

    for (const cat of CATEGORIE) {
        const c = (cfg.categorie || {})[cat];
        if (!c && cat !== 'necessari') {
            continue;
        }
        const servizi = (c && c.servizi) || [];
        out.push('<' + h + '>' + esc(t['cat_' + cat]) + '</' + h + '>');
        out.push('<p>' + esc(loc(c && c.descrizione, lingua) || t['cat_' + cat + '_desc']) + '</p>');
        const righe = [];
        const note = [];
        for (const s of servizi) {
            const nomeServ = esc(s.nome) + (s.fornitore ? ' – ' + esc(s.fornitore) : '');
            const cookie = s.cookie && s.cookie.length ? s.cookie : [{ nome: '—', durata: '—' }];
            for (const k of cookie) {
                righe.push('<tr><td><code>' + esc(k.nome) + '</code></td><td>' + nomeServ + '</td><td>'
                    + esc(loc(k.finalita, lingua) || loc(s.finalita, lingua)) + '</td><td>'
                    + esc(loc(k.durata, lingua)) + '</td><td>'
                    + esc(k.terzaParte ? t.terza_parte : t.prima_parte) + (k.dominio ? ' (' + esc(k.dominio) + ')' : '') + '</td></tr>');
            }
            const extra = [];
            if (s.trasferimento) {
                extra.push(esc(t.inf_trasferimento) + ': ' + esc(loc(s.trasferimento, lingua)));
            }
            const pu = urlSicuro(s.privacy);
            if (pu) {
                extra.push('<a href="' + esc(pu) + '" rel="noopener" target="_blank">' + esc(t.inf_privacy) + '</a>');
            }
            if (extra.length) {
                note.push('<li><strong>' + esc(s.nome) + '</strong>: ' + extra.join(' · ') + '</li>');
            }
        }
        if (!righe.length) {
            out.push('<p><em>' + esc(t.inf_nessuno) + '</em></p>');
            continue;
        }
        out.push('<div class="consenso-tab-wrap' + classe + '"><table class="consenso-tab"><thead><tr>'
            + '<th scope="col">' + esc(t.inf_col_nome) + '</th>'
            + '<th scope="col">' + esc(t.inf_col_servizio) + '</th>'
            + '<th scope="col">' + esc(t.inf_col_finalita) + '</th>'
            + '<th scope="col">' + esc(t.inf_col_durata) + '</th>'
            + '<th scope="col">' + esc(t.inf_col_parte) + '</th>'
            + '</tr></thead><tbody>' + righe.join('') + '</tbody></table></div>');
        if (note.length) {
            out.push('<ul class="consenso-note">' + note.join('') + '</ul>');
        }
    }

    if (!soloTabelle) {
        out.push('<' + h + '>' + esc(t.inf_scelte_titolo) + '</' + h + '>');
        out.push('<p>' + esc(t.inf_scelte) + '</p>');
        out.push('<p><button type="button" class="consenso-apri" data-consenso-apri>' + esc(t.inf_apri) + '</button></p>');
        out.push('<' + h + '>' + esc(t.inf_durata_titolo) + '</' + h + '>');
        out.push('<p>' + esc(t.inf_durata) + '</p>');
        out.push('<p>' + esc(t.inf_tuo_id) + ' <code data-consenso-id>—</code></p>');
        out.push('<p><small>' + esc(formato(t.inf_versione, { v: inf.versione || cfg.versione })) + '</small></p>');
    }
    out.push('</section>');
    return out.join('\n');
}
