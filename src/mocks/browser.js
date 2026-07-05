// browser.js
// Starts the Mirage mock server only when running the app locally in
// dev mode (npm run dev). It never runs in production builds or in
// the Cypress/Playwright test runs, which mock the network themselves.

import { makeServer } from './server';

if (import.meta.env.DEV) {
  makeServer();
}
