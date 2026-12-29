import { defineConfig, devices } from "@playwright/test";

const port = 3200;
const launchOptions = {
  // Lets the 3D run on machines without a graphics card.
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  executablePath: process.env.CHROMIUM_PATH || undefined,
};

export default defineConfig({
  testDir: "tests",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}`, launchOptions, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions } },
    { name: "phone", use: { ...devices["Pixel 7"], launchOptions } },
  ],
  webServer: {
    // The site runs as built, but emails go to a stand-in that writes them to a file.
    command: `next start -p ${port}`,
    url: `http://localhost:${port}`,
    env: {
      NODE_OPTIONS: "--import ./tests/fake-resend.mjs",
      RESEND_API_KEY: "test",
      ENQUIRY_TO: "inbox@example.com",
      ENQUIRY_FROM: "Website <website@example.com>",
    },
  },
});
