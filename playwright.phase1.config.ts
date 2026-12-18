import config from "./playwright.config";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  ...config,
  use: { ...config.use, baseURL: "http://localhost:3100" },
  webServer: undefined,
  workers: 2,
});
