import { defineConfig } from '@playwright/test'

const local = 'http://127.0.0.1:5178'
// WebAuthn accepts localhost as a relying party, but rejects a numeric IP address.
const cloud = 'http://localhost:5179'
const server = (port: number, connected: boolean) => ({
  command: 'npm run dev -- --host 127.0.0.1 --bypass-lock --strictPort --port ' + port,
  url: connected ? cloud : local,
  env: {
    VITE_SUPABASE_URL: connected ? 'http://127.0.0.1:54321' : '',
    VITE_SUPABASE_PUBLISHABLE_KEY: connected ? 'sb_publishable_test' : '',
  },
})

export default defineConfig({
  testDir: './e2e',
  webServer: [server(5178, false), server(5179, true)],
  use: {
    viewport: { width: 390, height: 844 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  projects: [
    { name: 'local', testIgnore: /cloud\.spec\.ts/, use: { baseURL: local } },
    { name: 'cloud', testMatch: /cloud\.spec\.ts/, use: { baseURL: cloud } },
  ],
})
