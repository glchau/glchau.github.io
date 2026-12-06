const path = require("path");
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: __dirname,
  timeout: 60000,
  workers: 1,
  reporter: "list",
  outputDir: "../../output/playwright/test-results",
  use: {
    baseURL: "http://127.0.0.1:4000",
    colorScheme: "light",
    launchOptions: {
      timeout: 30000,
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    },
    trace: "retain-on-failure",
  },
  webServer: {
    command: "python3 -m http.server 4000 --bind 127.0.0.1 --directory _site",
    cwd: path.resolve(__dirname, "../.."),
    url: "http://127.0.0.1:4000",
    reuseExistingServer: !process.env.CI,
    stdout: "ignore",
    stderr: "ignore",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } },
  ],
});
