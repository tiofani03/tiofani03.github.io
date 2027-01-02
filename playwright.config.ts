import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  workers: 2,
  reporter: 'list',
  timeout: 25000,
  use: {
    baseURL: 'http://127.0.0.1:4433',
    ...(process.platform === 'darwin' ? { channel: 'chrome' } : {}),
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4433 --ignore-lock',
    url: 'http://127.0.0.1:4433',
    reuseExistingServer: !process.env.CI,
  },
})
