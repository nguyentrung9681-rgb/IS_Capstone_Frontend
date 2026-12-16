/**
 * Browserless smoke check.
 *
 * Opens a public page in a managed browser on Browserless over CDP and prints
 * what came back, so a browser session can be verified without a local Chromium.
 * The token is read from BROWSERLESS_TOKEN (shell env or .env) and is never
 * committed or bundled into the client.
 *
 * Usage:
 *   npm run smoke:browserless
 *   npm run smoke:browserless -- https://vite.dev/
 */
import { chromium } from 'playwright-core';
import { loadEnv } from 'vite';

const fileEnv = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');

const token = process.env.BROWSERLESS_TOKEN ?? fileEnv.BROWSERLESS_TOKEN;
const endpoint =
  process.env.BROWSERLESS_ENDPOINT ??
  fileEnv.BROWSERLESS_ENDPOINT ??
  'wss://production-sfo.browserless.io';
const targetUrl = process.argv[2] ?? 'https://www.example.com/';

if (!token) {
  console.error(
    'BROWSERLESS_TOKEN is missing. Copy .env.example to .env and set it from https://browserless.io/account/.'
  );
  process.exit(1);
}

const browser = await chromium.connectOverCDP(`${endpoint}?token=${token}`);

try {
  // newContext() does not inherit Browserless launch settings, so reuse the default context.
  const context = browser.contexts()[0] ?? (await browser.newContext());
  const page = await context.newPage();
  const response = await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });

  console.log(`Browserless answered ${response?.status() ?? '(no response)'} for ${targetUrl}`);
  console.log(`Page title: ${await page.title()}`);
} finally {
  await browser.close();
}
