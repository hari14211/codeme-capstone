import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Test Configuration for TaskLite
 * Epic: EPMCDMETST-75202
 */
export default defineConfig({
  testDir: './tests/e2e',
  
  // Maximum time one test can run for
  timeout: 30 * 1000,
  
  // Test execution settings
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'tests/reports/html', open: 'never' }],
    ['json', { outputFile: 'tests/reports/json/test-results.json' }],
    ['list'],
    ['junit', { outputFile: 'tests/reports/junit/results.xml' }]
  ],
  
  // Shared settings for all projects
  use: {
    // Base URL for API and UI tests
    baseURL: process.env.BASE_URL || 'http://localhost:3001',
    
    // Collect trace on failure for debugging
    trace: 'retain-on-failure',
    
    // Screenshot on failure
    screenshot: 'only-on-failure',
    
    // Video on failure
    video: 'retain-on-failure',
    
    // API request logging
    extraHTTPHeaders: {
      'Accept': 'application/json',
    },
  },

  // Configure projects for different test types
  projects: [
    {
      name: 'api-tests',
      testMatch: /.*\.api\.spec\.ts/,
      use: {
        // API tests don't need a browser
        ...devices['Desktop Chrome'],
      },
    },
    
    {
      name: 'chromium-ui',
      testMatch: /.*\.ui\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
      },
    },

    {
      name: 'firefox-ui',
      testMatch: /.*\.ui\.spec\.ts/,
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 720 },
      },
    },

    {
      name: 'webkit-ui',
      testMatch: /.*\.ui\.spec\.ts/,
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 720 },
      },
    },

    // Mobile viewports
    {
      name: 'mobile-chrome',
      testMatch: /.*\.ui\.spec\.ts/,
      use: {
        ...devices['Pixel 5'],
      },
    },
  ],

  // Web server configuration - start TaskLite before tests
  webServer: {
    command: 'npm start',
    url: 'http://localhost:3001',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
