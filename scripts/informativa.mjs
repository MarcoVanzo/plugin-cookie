#!/usr/bin/env node
// Genera l'HTML dell'informativa cookie da una configurazione, per le pagine statiche.
//   node scripts/informativa.mjs <config.json> [it|en] > frammento.html
import { readFileSync } from 'node:fs';
import { informativaHTML } from '../src/informativa.js';

const [file, lingua = 'it'] = process.argv.slice(2);
if (!file) {
    console.error('uso: node scripts/informativa.mjs <config.json> [it|en]');
    process.exit(2);
}
process.stdout.write(informativaHTML(JSON.parse(readFileSync(file, 'utf8')), lingua) + '\n');
