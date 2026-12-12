import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './qa',
  testMatch: '**/*.spec.ts',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 8000 },
  use: {
    baseURL: 'http://127.0.0.1:4768/',
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    viewport: { width: 1400, height: 880 },
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    contextOptions: { reducedMotion: 'reduce' },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command:
      'node node_modules/vite/bin/vite.js preview --bypass-lock --host 127.0.0.1 --port 4768 --strictPort',
    url: 'http://127.0.0.1:4768/',
    reuseExistingServer: false,
  },
})
