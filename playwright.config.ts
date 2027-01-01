import { defineConfig, devices } from '@playwright/test';

// Os testes abrem o site gerado (dist/) com o servidor do Cloudflare, para usarem os cabeçalhos e os redirecionamentos reais.
const url = 'http://127.0.0.1:8788';

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  reporter: 'list',
  timeout: 20_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: url, locale: 'pt-PT' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  webServer: {
    command: 'npx wrangler dev --ip 127.0.0.1 --port 8788',
    url: `${url}/metodo/`,
    env: { WRANGLER_SEND_METRICS: 'false' },
    timeout: 60_000,
  },
});
