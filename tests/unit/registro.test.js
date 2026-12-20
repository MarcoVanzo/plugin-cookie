// Endpoint PHP del registro: origini, CORS, metodi e validazione. Senza database raggiungibile
// una richiesta valida arriva fino all'INSERT e risponde 500 (la scrittura si prova sul DB vero).
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let php = true;
try { execSync('php -v', { stdio: 'ignore' }); } catch { php = false; }

const PORTA = 4398;
const URL_ = `http://127.0.0.1:${PORTA}/consenso.php`;
const ORIGINE = 'https://www.esempio.it';
const valido = { id: '0123456789abcdef0123456789abcdef', sito: 'www.esempio.it', versione: '2026-12a', informativa: '1.0', statistiche: true, marketing: false, azione: 'accetta' };
let server;

describe.skipIf(!php)('consenso.php', () => {
    beforeAll(async () => {
        const dir = mkdtempSync(join(tmpdir(), 'consenso-'));
        mkdirSync(join(dir, 'pub'));
        copyFileSync('server/php/consenso.php', join(dir, 'pub', 'consenso.php'));
        writeFileSync(join(dir, 'config-consenso.php'), `<?php return ['dsn'=>'mysql:host=127.0.0.1;port=1;dbname=x','utente'=>'x','password'=>'x','siti'=>['www.esempio.it'],'origini'=>['${ORIGINE}'],'limite_ora'=>7,'sale'=>'s','intestazione_ip'=>'HTTP_X_FORWARDED_FOR','cartella_limiti'=>'${dir}'];`);
        server = spawn('php', ['-S', `127.0.0.1:${PORTA}`, '-t', join(dir, 'pub')], { stdio: 'ignore' });
        await new Promise((r) => setTimeout(r, 600));
    });
    afterAll(() => server && server.kill());

    const invia = (corpo, headers = { Origin: ORIGINE }, metodo = 'POST') =>
        fetch(URL_, { method: metodo, headers: { 'Content-Type': 'application/json', ...headers }, body: metodo === 'POST' ? JSON.stringify(corpo) : undefined });

    it('senza Origin o con un\'origine non ammessa: 403', async () => {
        expect((await invia(valido, {})).status).toBe(403);
        expect((await invia(valido, { Origin: 'https://cattivo.example' })).status).toBe(403);
        expect((await invia(valido, { Origin: 'https://www.esempio.it:8443' })).status).toBe(403);
    });

    it('preflight CORS per le origini ammesse', async () => {
        const r = await fetch(URL_, { method: 'OPTIONS', headers: { Origin: ORIGINE } });
        expect(r.status).toBe(204);
        expect(r.headers.get('access-control-allow-origin')).toBe(ORIGINE);
        expect(r.headers.get('access-control-allow-headers')).toContain('Content-Type');
    });

    it('metodo diverso da POST: 405', async () => {
        expect((await invia(null, { Origin: ORIGINE }, 'GET')).status).toBe(405);
    });

    it('campi non validi: 400', async () => {
        for (const cattivo of [
            { ...valido, id: 'abc' }, { ...valido, sito: 'altro.it' }, { ...valido, azione: 'boh' },
            { ...valido, statistiche: 'si' }, { ...valido, versione: 'a b' }, { ...valido, informativa: '<x>' },
        ]) {
            expect((await invia(cattivo)).status).toBe(400);
        }
    });

    it('riscrive il cookie della scelta solo se coerente con i campi', async () => {
        const ist = Math.floor(Date.now() / 1000).toString(36);
        const buono = `2.${valido.id}.${valido.versione}.${ist}.s1m0`;
        const r = await invia({ ...valido, cookie: { nome: 'consenso', valore: buono, dominio: '.esempio.it' } });
        const sc = r.headers.get('set-cookie') || '';
        expect(sc).toContain(`consenso=${buono}`);
        expect(sc).toMatch(/Domain=\.?esempio\.it/i);
        expect(sc).toMatch(/secure/i);
        expect(sc).toMatch(/SameSite=Lax/i);
        expect(sc).not.toMatch(/httponly/i);
        // marketing nel cookie diverso dal campo marketing: niente cookie
        const r2 = await invia({ ...valido, cookie: { nome: 'consenso', valore: `2.${valido.id}.${valido.versione}.${ist}.s1m1`, dominio: '' } });
        expect(r2.headers.get('set-cookie')).toBeNull();
        // istante di 7 mesi fa: scelta scaduta, niente cookie
        const vecchio = (Math.floor(Date.now() / 1000) - 210 * 86400).toString(36);
        const r3 = await invia({ ...valido, cookie: { nome: 'consenso', valore: `2.${valido.id}.${valido.versione}.${vecchio}.s1m0`, dominio: '' } });
        expect(r3.headers.get('set-cookie')).toBeNull();
    });

    it('richiesta valida: arriva al database (qui assente: 500), poi il limite orario: 429', async () => {
        const esiti = [];
        for (let i = 0; i < 5; i++) esiti.push((await invia(valido)).status);
        expect(esiti).toEqual([500, 500, 500, 500, 429]); // 3 già usate dal test del cookie
    });

    it('X-Forwarded-For: conta l\'ultimo indirizzo (del proxy), il primo inventato non aggira il limite', async () => {
        const esiti = [];
        for (let i = 0; i < 8; i++) {
            esiti.push((await invia(valido, { Origin: ORIGINE, 'X-Forwarded-For': `10.0.0.${i}, 203.0.113.7` })).status);
        }
        expect(esiti).toEqual([500, 500, 500, 500, 500, 500, 500, 429]);
    });

    it('IPv6: indirizzi diversi della stessa rete /64 contano come uno', async () => {
        const esiti = [];
        for (let i = 0; i < 8; i++) {
            esiti.push((await invia(valido, { Origin: ORIGINE, 'X-Forwarded-For': `2001:db8:1:2::${i + 1}` })).status);
        }
        expect(esiti).toEqual([500, 500, 500, 500, 500, 500, 500, 429]);
    });
});
