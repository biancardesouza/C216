import { defineConfig, devices } from "@playwright/test";

// Os testes E2E rodam contra o sistema completo (make up): frontend, API e banco.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:5173",
    trace: "retain-on-failure",
  },
  // O mesmo fluxo roda no desktop e numa tela de celular, para validar o layout responsivo.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
});
