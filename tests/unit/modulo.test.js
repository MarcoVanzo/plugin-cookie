import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const CODICE = readFileSync('dist/consenso.js', 'utf8');
const cfg = () => JSON.parse(readFileSync('demo/config.json', 'utf8'));

function carica() {
    delete window.Consenso;
    document.head.innerHTML = '';
    document.body.innerHTML = '<footer><a href="#" data-consenso-apri>prefs</a></footer>';
    document.cookie.split(';').forEach((c) => { document.cookie = c.split('=')[0].trim() + '=; Max-Age=0; Path=/'; });
    window.fetch = vi.fn(() => Promise.resolve({}));
    new Function(CODICE)();
    return window.Consenso;
}

describe('init', () => {
    beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));

    it('rifiuta configurazioni non valide', () => {
        expect(carica().init({ categorie: {} })).toBe(false);
        expect(carica().init({ versione: 'a.b', categorie: {} })).toBe(false);
        expect(carica().init({ versione: 'a', categorie: { pubblicita: {} } })).toBe(false);
        expect(carica().init({ versione: 'a', categorie: {} })).toBe(true);
    });

    it('senza categorie facoltative non mostra il banner', () => {
        const C = carica();
        C.init({ versione: 'a', categorie: { necessari: { servizi: [] } } });
        expect(document.querySelector('.consenso')).toBeNull();
        expect(C.ha('statistiche')).toBe(false);
    });

    it('mostra il banner, nessuna categoria attiva prima della scelta', () => {
        const C = carica();
        C.init(cfg());
        expect(document.querySelector('.consenso-card')).not.toBeNull();
        expect(C.stato).toBeNull();
        expect(C.ha('statistiche')).toBe(false);
        expect(C.ha('necessari')).toBe(true);
        expect(window.fetch).not.toHaveBeenCalled();
    });

    it('scrive il cookie nel formato previsto e registra la scelta', () => {
        const C = carica();
        C.init(cfg());
        const rifiuta = [...document.querySelectorAll('.consenso-b')].find((b) => b.textContent === 'Rifiuta');
        rifiuta.click();
        expect(document.cookie).toMatch(/consenso=2\.[0-9a-f]{32}\.2026-12a\.[0-9a-z]+\.s0m0/);
        const corpo = JSON.parse(window.fetch.mock.calls[0][1].body);
        const { cookie, ...resto } = corpo;
        expect(resto).toEqual({ id: C.id(), sito: 'demo.local', versione: '2026-12a', informativa: '1.0', statistiche: false, marketing: false, azione: 'rifiuta' });
        // stesso valore del cookie scritto dal modulo, che il server riscrive (Safari)
        expect(cookie.nome).toBe('consenso');
        expect(decodeURIComponent(document.cookie.match(/consenso=([^;]+)/)[1])).toBe(cookie.valore);
        expect(window.fetch.mock.calls[0][1].credentials).toBe('same-origin'); // serve a ricevere il cookie dal server
    });

    it('cookie manomesso: ignorato, banner di nuovo', () => {
        document.cookie = 'consenso=2.zzz.2026-12a.abc.s1m1; Path=/';
        const C = carica();
        document.cookie = 'consenso=2.zzz.2026-12a.abc.s1m1; Path=/';
        C.init(cfg());
        expect(C.stato).toBeNull();
        expect(document.querySelector('.consenso-card')).not.toBeNull();
    });

    it('onChange e API compatibile con Cookiebot.consent', () => {
        const C = carica();
        C.init(cfg());
        const visti = [];
        C.onChange((s) => visti.push(s));
        [...document.querySelectorAll('.consenso-b')].find((b) => b.textContent === 'Accetta').click();
        expect(visti.at(-1)).toEqual({ necessari: true, statistiche: true, marketing: true });
        expect(C.consent).toEqual({ necessary: true, preferences: false, statistics: true, marketing: true });
    });
});

describe('contrasto del colore d\'accento (WCAG)', () => {
    it('sceglie il testo con più contrasto e avvisa se sotto 4,5:1', () => {
        const avvisi = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const C = carica();
        C.init({ ...cfg(), aspetto: { colore: '#e67e22' } });
        const radice = document.querySelector('.consenso');
        expect(radice.style.getPropertyValue('--consenso-testo-accento')).toBe('#111111');
        expect(avvisi).not.toHaveBeenCalledWith(expect.stringContaining('contrasto'));
        const C2 = carica();
        C2.init({ ...cfg(), aspetto: { colore: '#777777' } });
        expect(avvisi).toHaveBeenCalledWith(expect.stringContaining('contrasto'));
    });

    it('avvisa per informativa mancante e id non validi', () => {
        const avvisi = vi.spyOn(console, 'warn').mockImplementation(() => {});
        carica().init({ versione: 'a', categorie: { statistiche: { servizi: [{ nome: 'GA', tipo: 'ga4', id: 'UA-1' }] } } });
        expect(avvisi).toHaveBeenCalledWith(expect.stringContaining('informativa.url'));
        expect(avvisi).toHaveBeenCalledWith(expect.stringContaining('non valido per ga4'));
    });

    it('cookie con % malformato: ignorato senza eccezioni', () => {
        const C = carica();
        document.cookie = 'consenso=%E0%A4%A; Path=/';
        expect(() => C.init(cfg())).not.toThrow();
        expect(C.stato).toBeNull();
    });
});
