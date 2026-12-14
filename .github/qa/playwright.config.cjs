const { defineConfig, devices } = require('@playwright/test');
const port = process.env.MHUN_QA_PORT || '18765';
const host = '127.0.0.1';
const baseURL = `http://${host}:${port}`;

module.exports = defineConfig({
  testDir: './tests',
  reporter: 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: `python3 -m http.server ${port} --bind ${host} --directory ../..`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 15000
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'] } }
  ]
});
