import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { prepara, registro, cookieNomi, banner } from './aiuto.js';

// Aspetta la fine dell'animazione di comparsa (contrasto per axe, misure di posizione).
const fermo = (page) => banner(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));

test.describe('prima della scelta', () => {
    test('nessuno strumento, nessun cookie, banner visibile; scorrere non vale come consenso', async ({ page }) => {
        const terzi = await prepara(page);
        await page.goto('/demo/');
        await expect(banner(page)).toBeVisible();
        await page.mouse.wheel(0, 2000);
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.locator('main h1').click();
        await page.waitForTimeout(800);
        expect(terzi).toEqual([]);
        expect(await cookieNomi(page)).toEqual([]);
        expect(await page.evaluate(() => [window.__bloccatoStatistiche, window.__bloccatoMarketing])).toEqual([undefined, undefined]);
        expect(await page.evaluate(() => Consenso.stato)).toBeNull();
        expect(await registro(page)).toEqual([]);
        await expect(banner(page)).toBeVisible();
    });
});

test.describe('rifiuto', () => {
    for (const [come, azione] of [['pulsante Rifiuta', 'rifiuta'], ['X', 'chiudi'], ['tasto Esc', 'chiudi']]) {
        test(`${come}: niente strumenti, scelta ricordata, registrata come «${azione}»`, async ({ page }) => {
            const terzi = await prepara(page);
            await page.goto('/demo/');
            if (come === 'X') await page.getByRole('button', { name: 'Chiudi e rifiuta i cookie non necessari' }).click();
            else if (come === 'tasto Esc') { await page.getByRole('button', { name: 'Rifiuta', exact: true }).focus(); await page.keyboard.press('Escape'); }
            else await page.getByRole('button', { name: 'Rifiuta', exact: true }).click();
            await expect(banner(page)).toBeHidden();
            await page.reload();
            await page.waitForTimeout(800);
            await expect(banner(page)).toBeHidden();
            expect(terzi).toEqual([]);
            expect(await cookieNomi(page)).toEqual(['consenso']);
            expect(await page.evaluate(() => window.__bloccatoStatistiche)).toBeUndefined();
            const reg = await registro(page);
            expect(reg).toHaveLength(1);
            expect(reg[0]).toMatchObject({ sito: 'demo.local', versione: '2026-12a', informativa: '1.0', statistiche: false, marketing: false, azione });
            expect(reg[0].id).toMatch(/^[0-9a-f]{32}$/);
            expect(Object.keys(reg[0]).sort()).toEqual(['azione', 'id', 'informativa', 'marketing', 'sito', 'statistiche', 'ts', 'versione']);
        });
    }
});

test.describe('accettazione', () => {
    test('Accetta: partono GA4, Meta, LinkedIn e gli script bloccati; scelta ricordata', async ({ page }) => {
        const terzi = await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await expect.poll(() => terzi.length).toBeGreaterThanOrEqual(3);
        expect(terzi.some((u) => u.includes('googletagmanager.com/gtag/js?id=G-TEST12345'))).toBe(true);
        expect(terzi.some((u) => u.includes('connect.facebook.net'))).toBe(true);
        expect(terzi.some((u) => u.includes('snap.licdn.com'))).toBe(true);
        // gli script bloccati partono nell'ordine del documento: quello marketing aspetta /__lento.js
        await expect.poll(() => page.evaluate(() => [window.__bloccatoStatistiche, window.__ordine, window.__bloccatoMarketing])).toEqual([1, 'giusto', 1]);
        const consensoMode = await page.evaluate(() => window.dataLayer.filter((e) => e[0] === 'consent').map((e) => [e[1], e[2].analytics_storage, e[2].ad_storage]));
        expect(consensoMode[0]).toEqual(['default', 'denied', 'denied']);
        expect(consensoMode.at(-1)).toEqual(['update', 'granted', 'granted']);
        await expect.poll(() => cookieNomi(page)).toEqual(['_fbp', '_ga', '_ga_TEST12345', 'consenso']);
        terzi.length = 0;
        await page.reload();
        await expect(banner(page)).toBeHidden();
        await expect.poll(() => terzi.length).toBeGreaterThanOrEqual(3);
        expect((await registro(page)).map((r) => r.azione)).toEqual(['accetta']);
    });

    test('Personalizza: solo statistiche', async ({ page }) => {
        const terzi = await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Personalizza' }).click();
        await expect(page.getByLabel(/^Statistiche/)).not.toBeChecked();
        await expect(page.getByLabel(/^Marketing/)).not.toBeChecked();
        await expect(page.getByLabel(/^Necessari/)).toBeDisabled();
        await page.getByLabel(/^Statistiche/).check();
        await page.getByRole('button', { name: 'Salva le scelte' }).click();
        await expect.poll(() => terzi.length).toBeGreaterThanOrEqual(1);
        await page.waitForTimeout(500);
        expect(terzi.every((u) => u.includes('googletagmanager.com'))).toBe(true);
        expect(await page.evaluate(() => Consenso.stato)).toEqual({ necessari: true, statistiche: true, marketing: false });
        expect((await registro(page))[0]).toMatchObject({ azione: 'personalizza', statistiche: true, marketing: false });
    });
});

test.describe('revoca', () => {
    test('dal link nel footer: spegne gli strumenti, cancella i cookie, registra «revoca»', async ({ page }) => {
        const terzi = await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await expect.poll(() => cookieNomi(page)).toContain('_fbp');
        const idPrima = await page.evaluate(() => Consenso.id());
        await page.getByRole('link', { name: 'Rivedi le tue scelte sui cookie' }).click();
        await expect(page.getByLabel(/^Statistiche/)).toBeChecked();
        await expect(page.getByLabel(/^Statistiche/)).toBeFocused();
        terzi.length = 0;
        await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Rifiuta tutto' }).click()]);
        await page.waitForTimeout(800);
        expect(terzi).toEqual([]);
        expect(await cookieNomi(page)).toEqual(['consenso']);
        expect(await page.evaluate(() => [window.__bloccatoStatistiche, Consenso.stato])).toEqual([undefined, { necessari: true, statistiche: false, marketing: false }]);
        const reg = await registro(page);
        expect(reg.map((r) => r.azione)).toEqual(['accetta', 'revoca']);
        expect(reg[1].id).toBe(idPrima);
    });

    test('con una scelta già fatta, la X delle preferenze chiude senza cambiare nulla', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await page.getByRole('link', { name: 'Rivedi le tue scelte sui cookie' }).click();
        await expect(page.getByRole('button', { name: 'Chiudi e rifiuta i cookie non necessari' })).toHaveCount(0);
        await page.getByRole('button', { name: 'Chiudi senza cambiare la scelta' }).click();
        await expect(banner(page)).toBeHidden();
        await expect(page.getByRole('link', { name: 'Rivedi le tue scelte sui cookie' })).toBeFocused();
        expect(await page.evaluate(() => Consenso.stato.marketing)).toBe(true);
        expect((await registro(page)).map((r) => r.azione)).toEqual(['accetta']);
    });
});

test.describe('quando si richiede di nuovo', () => {
    test('cambio di versione: banner di nuovo, vale il rifiuto, stesso identificativo', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        const id = await page.evaluate(() => Consenso.id());
        await page.unrouteAll({ behavior: 'ignoreErrors' });
        const terzi = await prepara(page, { config: (c) => ({ ...c, versione: '2027-01' }) });
        await page.reload();
        await expect(banner(page)).toBeVisible();
        await page.waitForTimeout(500);
        expect(terzi).toEqual([]);
        await page.getByRole('button', { name: 'Rifiuta', exact: true }).click();
        expect((await registro(page))[0]).toMatchObject({ id, versione: '2027-01', azione: 'rifiuta' });
    });

    test('scelta più vecchia di 6 mesi: banner di nuovo', async ({ page, context }) => {
        await prepara(page);
        const vecchio = Math.floor(Date.now() / 1000) - 183 * 24 * 3600;
        await context.addCookies([{ name: 'consenso', value: `2.${'a'.repeat(32)}.2026-12a.${vecchio.toString(36)}.s1m1`, url: 'http://localhost:4321' }]);
        await page.goto('/demo/');
        await expect(banner(page)).toBeVisible();
    });

    test('scelta di 5 mesi fa: nessun banner', async ({ page, context }) => {
        await prepara(page);
        const recente = Math.floor(Date.now() / 1000) - 150 * 24 * 3600;
        await context.addCookies([{ name: 'consenso', value: `2.${'a'.repeat(32)}.2026-12a.${recente.toString(36)}.s0m0`, url: 'http://localhost:4321' }]);
        await page.goto('/demo/');
        await page.waitForTimeout(500);
        await expect(banner(page)).toBeHidden();
    });
});

test.describe('interfaccia', () => {
    test('Accetta e Rifiuta hanno lo stesso stile', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        const stile = (nome) => page.getByRole('button', { name: nome, exact: true }).evaluate((b) => {
            const s = getComputedStyle(b);
            const r = b.getBoundingClientRect();
            return { bg: s.backgroundColor, col: s.color, fs: s.fontSize, fw: s.fontWeight, h: Math.round(r.height), w: Math.round(r.width) };
        });
        expect(await stile('Rifiuta')).toEqual(await stile('Accetta'));
    });

    test('inglese', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/?lang=en');
        await expect(page.getByRole('button', { name: 'Reject', exact: true })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Accept', exact: true })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Cookies on Sito di prova' })).toBeVisible();
    });

    test('tastiera: il banner è il primo elemento raggiungibile; tutto si usa senza mouse', async ({ page, browserName }, info) => {
        test.skip(info.project.name === 'telefono', 'tastiera solo su desktop');
        await prepara(page);
        await page.goto('/demo/');
        await page.keyboard.press('Tab');
        await expect(page.locator('.consenso-x')).toBeFocused();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Personalizza' })).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page.getByLabel(/^Statistiche/)).toBeFocused();
        await page.keyboard.press('Space');
        await expect(page.getByLabel(/^Statistiche/)).toBeChecked();
    });

    test('preferenze: modale, il focus resta dentro il pannello', async ({ page }, info) => {
        test.skip(info.project.name === 'telefono', 'tastiera solo su desktop');
        await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Personalizza' }).click();
        const dialogo = page.getByRole('dialog', { name: 'Preferenze cookie' });
        await expect(dialogo).toHaveAttribute('aria-modal', 'true');
        for (let i = 0; i < 25; i++) {
            await page.keyboard.press('Tab');
            expect(await page.evaluate(() => !!document.activeElement.closest('.consenso-card'))).toBe(true);
        }
        await page.keyboard.press('Shift+Tab');
        expect(await page.evaluate(() => !!document.activeElement.closest('.consenso-card'))).toBe(true);
    });

    test('aree di tocco di almeno 44 px; pulsanti visibili anche su schermo basso', async ({ page }) => {
        await prepara(page);
        await page.setViewportSize({ width: 640, height: 360 });
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Personalizza' }).click();
        const misure = await page.evaluate(() => [...document.querySelectorAll('.consenso-x, .consenso-sw, .consenso summary, .consenso-b, .consenso-l')]
            .map((e) => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)));
        expect(Math.min(...misure)).toBeGreaterThanOrEqual(44);
        for (const nome of ['Rifiuta tutto', 'Accetta tutto', 'Salva le scelte']) {
            await expect(page.getByRole('button', { name: nome })).toBeInViewport({ ratio: 1 });
        }
    });

    test('accessibilità (axe): banner e preferenze senza violazioni', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        await fermo(page);
        const r1 = await new AxeBuilder({ page }).include('.consenso').analyze();
        expect(r1.violations.map((v) => v.id)).toEqual([]);
        await page.getByRole('button', { name: 'Personalizza' }).click();
        await fermo(page);
        const r2 = await new AxeBuilder({ page }).include('.consenso').analyze();
        expect(r2.violations.map((v) => v.id)).toEqual([]);
    });

    test('icona di stato dopo la scelta', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        await expect(page.locator('.consenso-icona')).toBeHidden();
        await page.getByRole('button', { name: 'Rifiuta', exact: true }).click();
        const icona = page.getByRole('button', { name: /Rivedi le tue scelte sui cookie \(solo necessari\)/ });
        await expect(icona).toBeVisible();
        await icona.click();
        await expect(page.getByRole('dialog', { name: 'Preferenze cookie' })).toBeVisible();
    });

    test('testo su due livelli: la nota con la X e il link all\'informativa sta sotto la frase principale', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        const nota = page.locator('.consenso-nota');
        await expect(nota).toContainText('Chiudendo con la X');
        await expect(nota.getByRole('link', { name: 'Informativa cookie' })).toBeVisible();
        await expect(page.locator('#consenso-desc')).not.toContainText('Chiudendo');
        await expect(banner(page)).toHaveAttribute('aria-describedby', 'consenso-desc consenso-nota');
    });

    test('il banner sta nello schermo e non blocca il contenuto', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        // La comparsa parte da translateY(10px): misurare a metà animazione dà falsi fuori-schermo (issue #5).
        await fermo(page);
        const box = await banner(page).boundingBox();
        const vp = page.viewportSize();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
        expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
        await page.getByRole('link', { name: 'Informativa cookie' }).first().click();
        await expect(page).toHaveURL(/informativa/);
    });
});

test.describe('informativa generata', () => {
    test('tabelle dalla configurazione e identificativo della scelta', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/informativa.html');
        const inf = page.locator('[data-consenso-tabella]');
        for (const c of ['_ga', '_ga_*', '_fbp', 'bcookie', 'cf_clearance', 'consenso']) {
            await expect(inf.locator('code', { hasText: new RegExp('^' + c.replace('*', '\\*') + '$') })).toHaveCount(1);
        }
        await expect(inf).toContainText('EU-US Data Privacy Framework');
        await expect(inf.locator('[data-consenso-id]')).toHaveText('—');
        await page.getByRole('button', { name: 'Rifiuta', exact: true }).click();
        await expect(inf.locator('[data-consenso-id]')).toHaveText(/^[0-9a-f]{32}$/);
        await inf.getByRole('button', { name: 'Rivedi le tue scelte sui cookie' }).click();
        await expect(page.getByRole('dialog', { name: 'Preferenze cookie' })).toBeVisible();
    });
});

test.describe('casi limite trovati in revisione', () => {
    test('configurazione inline scritta dopo lo script: il modulo parte', async ({ page }) => {
        const terzi = await prepara(page);
        await page.goto('/demo/inline.html');
        await expect(banner(page)).toBeVisible();
        expect(terzi).toEqual([]);
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await expect.poll(() => terzi.length).toBeGreaterThanOrEqual(1);
    });

    test('data-config: configurazione da file JSON, tabelle sole, inglese', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/data-config.html');
        await expect(page.getByRole('button', { name: 'Reject', exact: true })).toBeVisible();
        await expect(page.locator('[data-consenso-tabella] table')).toHaveCount(3);
        await expect(page.locator('[data-consenso-tabella]')).not.toContainText('How we classify cookies');
    });

    test('revoca in un\'altra finestra affiancata: la prima, sempre visibile, smette subito di tracciare', async ({ page, context }) => {
        const terziA = await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await expect.poll(() => cookieNomi(page)).toContain('_ga');
        const altra = await context.newPage();
        await prepara(altra);
        await altra.goto('/demo/');
        await altra.getByRole('link', { name: 'Rivedi le tue scelte sui cookie' }).click();
        // Nessun evento di visibilità sulla prima pagina: l'avviso arriva da BroadcastChannel.
        await Promise.all([page.waitForEvent('load'), altra.waitForEvent('load'), altra.getByRole('button', { name: 'Rifiuta tutto' }).click()]);
        terziA.length = 0;
        await page.waitForTimeout(800);
        expect(terziA).toEqual([]);
        expect(await page.evaluate(() => [window.__bloccatoStatistiche, Consenso.stato.statistiche])).toEqual([undefined, false]);
        expect(await cookieNomi(page)).toEqual(['consenso']);
    });

    test('pagina tornata dalla bfcache dopo una revoca: si ricarica senza strumenti', async ({ page }) => {
        const terzi = await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await page.goto('/demo/informativa.html');
        await page.getByRole('link', { name: 'Rivedi le tue scelte sui cookie' }).click();
        await page.getByRole('button', { name: 'Rifiuta tutto' }).click();
        await page.waitForTimeout(300);
        terzi.length = 0;
        await page.goBack();
        await page.waitForTimeout(1200);
        expect(terzi).toEqual([]);
        expect(await page.evaluate(() => [window.__bloccatoStatistiche, Consenso.stato.statistiche])).toEqual([undefined, false]);
    });

    test('rifiuto dopo un cambio di versione: cancella i cookie rimasti dal consenso precedente', async ({ page }) => {
        await prepara(page);
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await expect.poll(() => cookieNomi(page)).toEqual(['_fbp', '_ga', '_ga_TEST12345', 'consenso']);
        await page.unrouteAll({ behavior: 'ignoreErrors' });
        const terzi = await prepara(page, { config: (c) => ({ ...c, versione: '2027-02' }) });
        await page.reload();
        await page.getByRole('button', { name: 'Chiudi e rifiuta i cookie non necessari' }).click();
        expect(await cookieNomi(page)).toEqual(['consenso']);
        expect(terzi).toEqual([]);
    });

    test('fbq già definito dal sito: fbevents.js viene comunque scaricato', async ({ page }) => {
        const terzi = await prepara(page);
        await page.addInitScript(() => {
            const n = (window.fbq = function () { n.queue.push(arguments); });
            n.queue = [];
        });
        await page.goto('/demo/');
        await page.getByRole('button', { name: 'Accetta', exact: true }).click();
        await expect.poll(() => terzi.some((u) => u.includes('fbevents.js'))).toBe(true);
    });
});
