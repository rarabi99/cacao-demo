import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
export const PASSCODE = 'e2e-passcode';
const ENGINE = (process.env.E2E_BROWSER ?? 'chromium') as 'chromium' | 'webkit';

export default defineConfig({
  testDir: 'tests',
  workers: 1, // one shared demo database
  retries: 0,
  reporter: [['list'], ['junit', { outputFile: 'results/junit.xml' }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [
    // iPad screen size, pixel ratio, touch and user agent. Engine: E2E_BROWSER=webkit for Safari's engine
    // (needs an unlocked desktop session on macOS); Chromium is the default because it runs reliably headless.
    { name: 'iPad landscape', use: { ...devices['iPad (gen 7) landscape'], defaultBrowserType: ENGINE } },
    { name: 'iPad portrait', use: { ...devices['iPad (gen 7)'], defaultBrowserType: ENGINE } },
  ],
  webServer: {
    command: 'npm run build && node api/dist/index.js',
    cwd: '..',
    url: `http://localhost:${PORT}/api/health`,
    env: { PORT: String(PORT), PRESENTER_PASSCODE: PASSCODE, NODE_ENV: 'production' },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
