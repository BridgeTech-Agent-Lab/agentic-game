import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/production",
  use: {
    baseURL: "http://127.0.0.1:4175",
    headless: true,
    viewport: { width: 1280, height: 900 },
  },
  webServer: {
    command:
      "npm run build && npm run preview -- --host 127.0.0.1 --port 4175 --strictPort",
    url: "http://127.0.0.1:4175",
    reuseExistingServer: false,
  },
});
