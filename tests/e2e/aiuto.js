// Intercetta gli strumenti di terze parti: li registra e risponde con uno stub che,
// come quelli veri, imposta i propri cookie di prima parte.
export const TERZI = /googletagmanager\.com|google-analytics\.com|doubleclick\.net|facebook\.(net|com)|licdn\.com|linkedin\.com/;

const STUB = {
    'googletagmanager.com': 'document.cookie="_ga=GA1.1.123.456; path=/"; document.cookie="_ga_TEST12345=GS1.1; path=/";',
    'connect.facebook.net': 'document.cookie="_fbp=fb.1.123.456; path=/";',
};

export async function prepara(page, { config } = {}) {
    const richieste = [];
    await page.route(TERZI, (route) => {
        const url = route.request().url();
        richieste.push(url);
        const host = Object.keys(STUB).find((h) => url.includes(h));
        route.fulfill({ status: 200, contentType: 'text/javascript', body: host ? STUB[host] : '' });
    });
    if (config) {
        await page.route('**/demo/config.json', async (route) => {
            const r = await route.fetch();
            const cfg = await r.json();
            route.fulfill({ response: r, json: config(cfg) });
        });
    }
    await page.request.delete('/__registro');
    return richieste;
}

export async function registro(page) {
    return (await page.request.get('/__registro')).json();
}

export async function cookieNomi(page) {
    return (await page.context().cookies()).map((c) => c.name).sort();
}

export const banner = (page) => page.locator('.consenso-card');
