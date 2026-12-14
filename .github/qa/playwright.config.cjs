const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  reporter: 'list',
  use: { baseURL: 'http://localhost:8765', trace: 'retain-on-failure' },
  webServer: { command: 'python3 -m http.server 8765 --bind 127.0.0.1 --directory ../..', url: 'http://localhost:8765', reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'] } }
  ]
});
