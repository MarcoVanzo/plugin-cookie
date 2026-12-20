import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: 'tests/e2e',
    fullyParallel: false,
    workers: 1,
    reporter: [['list']],
    use: { baseURL: 'http://localhost:4321', trace: 'off' },
    webServer: { command: 'node scripts/serve.mjs', url: 'http://localhost:4321/demo/', reuseExistingServer: false },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
        { name: 'telefono', use: { ...devices['Pixel 7'] } },
    ],
});
