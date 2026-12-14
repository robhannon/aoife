import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'rm -rf .e2e-data && npm run build && node server/index.js',
    url: `http://127.0.0.1:${PORT}/api/health`,
    timeout: 120_000,
    reuseExistingServer: false,
    env: {
      NODE_ENV: 'test',
      PORT: String(PORT),
      DATA_DIR: '.e2e-data',
      ADMIN_EMAIL: 'admin@e2e.test',
      GUEST_EMAIL: 'guest@e2e.test',
      DEV_CODE: '000000',
      EMAIL_COOLDOWN_MS: '0',
      IP_LIMIT_PER_HOUR: '1000',
    },
  },
})
