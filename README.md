# IS_Capstone_Frontend

Frontend web application built with **React**, **JavaScript**, **Vite**, and **Node.js**.

## Requirements

- **Node.js 20 LTS** (or **22 LTS**)
- **npm** (included with Node.js)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Visit `http://localhost:5173`.

## Project Structure

```text
src/
├── api/             # Axios client & API service modules
├── components/      # Reusable UI components
├── context/         # React Context / global state
├── hooks/           # Custom React hooks
├── layouts/         # Page layouts (MainLayout, AuthLayout...)
├── pages/           # Route pages
├── utils/           # Helper functions
├── App.jsx          # Root component & routing
├── main.jsx         # Application entry point
└── index.css        # Global styles
```

## Browserless smoke check (Playwright)

`scripts/browserless-smoke.js` is the project's Playwright workflow and it runs on Browserless managed browsers instead of a local Chromium. It connects over CDP, opens a public page, and prints the HTTP status and page title.

1. **Create a token:** open the [Browserless dashboard](https://browserless.io/account/) and copy your API token.
2. **Add it to `.env`** (git-ignored, see `.env.example`):
   ```bash
   BROWSERLESS_TOKEN=your_token_here
   ```
   For one shell session only: `$env:BROWSERLESS_TOKEN = 'your_token_here'`.
3. **Run the check:**
   ```bash
   npm run smoke:browserless
   # check a different page
   npm run smoke:browserless -- https://vite.dev/
   ```

The token is read from `BROWSERLESS_TOKEN` and is deliberately not `VITE_`-prefixed, so it never reaches the client bundle. Set `BROWSERLESS_ENDPOINT` to use another region (defaults to `wss://production-sfo.browserless.io`). No local browser binaries are needed: `playwright-core` connects to the browser running on Browserless.
