// Server di prova: file statici dalla radice del repo + finto registro dei consensi.
//   POST /__consenso  → salva in memoria (come farebbe il registro del titolare), 204
//   GET  /__registro  → elenco delle registrazioni (solo per i test)
//   /demo/index.html?config=<file> → pagina di prova con la configurazione indicata
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = fileURLToPath(new URL('..', import.meta.url));
const PORTA = Number(process.env.PORT || 4321);
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
let registro = [];

createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/__consenso' && req.method === 'POST') {
        let corpo = '';
        for await (const c of req) corpo += c;
        let d;
        try { d = JSON.parse(corpo); } catch { res.writeHead(400).end(); return; }
        // Come consenso.php: il campo «cookie» non si salva, serve solo a riscrivere il cookie dal server.
        const { cookie, ...riga } = d;
        registro.push({ ...riga, ts: new Date().toISOString() });
        const intestazioni = {};
        if (cookie && /^[A-Za-z0-9_-]{1,40}$/.test(cookie.nome) && /^2\.[0-9a-f]{32}\./.test(cookie.valore)) {
            intestazioni['Set-Cookie'] = `${cookie.nome}=${cookie.valore}; Max-Age=${182 * 86400}; Path=/; SameSite=Lax`;
        }
        res.writeHead(204, intestazioni).end();
        return;
    }
    if (url.pathname === '/__registro') {
        if (req.method === 'DELETE') registro = [];
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(registro));
        return;
    }
    if (url.pathname === '/__lento.js') {
        // script lento: per verificare che gli script bloccati partano nell'ordine del documento
        await new Promise((r) => setTimeout(r, 400));
        res.writeHead(200, { 'Content-Type': 'text/javascript' }).end('window.__lento = 1;');
        return;
    }
    const percorso = normalize(join(RADICE, url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname));
    if (!percorso.startsWith(RADICE)) { res.writeHead(403).end(); return; }
    try {
        const dati = await readFile(percorso);
        res.writeHead(200, { 'Content-Type': TIPI[extname(percorso)] || 'application/octet-stream' }).end(dati);
    } catch {
        res.writeHead(404).end('404');
    }
}).listen(PORTA, () => console.log(`http://localhost:${PORTA}/demo/`));
