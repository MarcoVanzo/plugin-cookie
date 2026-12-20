import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { informativaHTML, esc } from '../../src/informativa.js';
import { scegliLingua, testiPer, loc, formato } from '../../src/testi.js';

const cfg = JSON.parse(readFileSync('demo/config.json', 'utf8'));

describe('informativa generata', () => {
    it('contiene ogni cookie dichiarato, una sola volta', () => {
        const html = informativaHTML(cfg, 'it');
        for (const c of ['consenso', 'cf_clearance', '_ga', '_ga_*', '_fbp', 'bcookie', 'lidc']) {
            expect(html.split('<code>' + c + '</code>').length - 1).toBe(1);
        }
        expect(html).toContain('terza parte (linkedin.com)');
        expect(html).toContain('Versione dell&#39;informativa cookie: 1.0.');
    });

    it('in inglese', () => {
        const html = informativaHTML(cfg, 'en');
        expect(html).toContain('How we classify cookies');
        expect(html).toContain('2 years');
    });

    it('fa l\'escape dei testi della configurazione e scarta URL non http', () => {
        const cattiva = {
            versione: 'x', categorie: {
                statistiche: { servizi: [{ nome: '<img src=x onerror=alert(1)>', privacy: 'javascript:alert(1)', cookie: [{ nome: '"><script>', durata: 'a' }] }] }
            }
        };
        const html = informativaHTML(cattiva, 'it');
        expect(html).not.toContain('<img');
        expect(html).not.toContain('<script>');
        expect(html).not.toContain('javascript:');
    });

    it('scarta gli URL che sembrano interni ma portano fuori (//host, /\\host)', () => {
        const cfg = (u) => ({ versione: 'x', categorie: { statistiche: { servizi: [{ nome: 'S', privacy: u, cookie: [] }] } } });
        expect(informativaHTML(cfg('//cattivo.example/x'), 'it')).not.toContain('cattivo.example');
        expect(informativaHTML(cfg('/\\cattivo.example/x'), 'it')).not.toContain('cattivo.example');
        expect(informativaHTML(cfg('/privacy'), 'it')).toContain('href="/privacy"');
    });

    it('categoria assente: non compare; necessari compare sempre', () => {
        const html = informativaHTML({ versione: 'x', categorie: { statistiche: { servizi: [] } } }, 'it');
        expect(html).toContain('<h3>Necessari</h3>');
        expect(html).not.toContain('<h3>Marketing</h3>');
    });
});

describe('testi', () => {
    it('lingua da <html lang>, ripiego su italiano', () => {
        const doc = (lang) => ({ documentElement: { lang } });
        expect(scegliLingua({}, doc('en-GB'))).toBe('en');
        expect(scegliLingua({}, doc('de'))).toBe('it');
        expect(scegliLingua({ lingua: 'en' }, doc('it'))).toBe('en');
    });
    it('sovrascrittura per sito', () => {
        expect(testiPer({ testi: { it: { accetta: 'Va bene' } } }, 'it').accetta).toBe('Va bene');
    });
    it('loc e formato', () => {
        expect(loc({ it: 'a', en: 'b' }, 'en')).toBe('b');
        expect(loc('x', 'en')).toBe('x');
        expect(formato('Cookie su {sito}', { sito: 'A' })).toBe('Cookie su A');
        expect(esc('<a href="x">')).toBe('&lt;a href=&quot;x&quot;&gt;');
    });
});
