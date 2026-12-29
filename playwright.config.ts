import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PORT ?? 4321);
const executablePath = process.env.CHROME_PATH;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'line',
  use: {
    baseURL: `http://localhost:${port}/landmark-cyber-incidents/`,
    launchOptions: { executablePath },
  },
  webServer: {
    command: `npm run preview -- --ignore-lock --port ${port}`,
    port,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
  ],
});
