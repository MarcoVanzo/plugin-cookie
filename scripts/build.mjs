// Build: dist/consenso.min.js (con CSS incorporato), dist/consenso.js (leggibile), dist/consenso.css
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
mkdirSync('dist', { recursive: true });

const comune = {
    entryPoints: ['src/consenso.js'],
    bundle: true,
    format: 'iife',
    target: ['es2017'],
    loader: { '.css': 'text' },
    banner: { js: `/*! consenso.js v${pkg.version} – MIT – github.com/MarcoVanzo/plugin-cookie */` },
    legalComments: 'inline',
};

for (const [file, minify] of [['dist/consenso.js', false], ['dist/consenso.min.js', true]]) {
    await build({ ...comune, outfile: file, minify });
    const src = readFileSync(file, 'utf8').replace('__VERSIONE__', pkg.version);
    writeFileSync(file, src);
}
// CSS minificato per chi lo serve a parte (config "css": false, CSP senza 'unsafe-inline' sugli stili).
await build({ entryPoints: ['src/consenso.css'], outfile: 'dist/consenso.css', minify: true, loader: { '.css': 'css' } });

const min = readFileSync('dist/consenso.min.js');
console.log(`dist/consenso.min.js ${(statSync('dist/consenso.min.js').size / 1024).toFixed(1)} KB, gzip ${(gzipSync(min).length / 1024).toFixed(1)} KB`);
