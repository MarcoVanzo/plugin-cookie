// Cookie scritti sul dominio padre (.test.local), come fanno i veri _ga e _fbp su www.sito.it.
import { test, expect, chromium } from '@playwright/test';
import { TERZI } from './aiuto.js';

test('la revoca cancella i cookie scritti con Domain=.dominio', async ({}, info) => {
    test.skip(info.project.name === 'telefono', 'basta una volta');
    const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP www.test.local 127.0.0.1'] });
    const page = await browser.newPage();
    await page.route(TERZI, (route) => {
        const u = route.request().url();
        const corpo = u.includes('googletagmanager')
            ? 'document.cookie="_ga=GA1.1.1; path=/; domain=.test.local"; document.cookie="_ga_TEST12345=1; path=/; domain=.test.local";'
            : u.includes('connect.facebook.net') ? 'document.cookie="_fbp=fb.1; path=/; domain=.test.local";' : '';
        route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
    });
    await page.goto('http://www.test.local:4321/demo/');
    await page.getByRole('button', { name: 'Accetta', exact: true }).click();
    const nomi = async () => (await page.context().cookies()).map((c) => c.name + '@' + c.domain).sort();
    await expect.poll(nomi).toEqual(['_fbp@.test.local', '_ga@.test.local', '_ga_TEST12345@.test.local', 'consenso@www.test.local']);
    await page.getByRole('link', { name: 'Rivedi le tue scelte sui cookie' }).click();
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Rifiuta tutto' }).click()]);
    expect(await nomi()).toEqual(['consenso@www.test.local']);
    await browser.close();
});
