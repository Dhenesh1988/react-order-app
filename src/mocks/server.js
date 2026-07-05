// server.js
// MirageJS mock backend so the app runs fully locally without a real
// API — no backend team dependency needed to explore the state bugs.
//
// Mock data lives in ./fixtures/*.json rather than inline in this file,
// so the data can be edited independently of the server/route logic.
//
// NOTE: this is separate from the network mocking used inside the
// Cypress/Playwright component tests. Those tests intercept fetch()
// calls directly (cy.intercept / page.route) so each test controls its
// own exact timing and responses. Mirage is only for the app you run
// in the browser with `npm run dev`.

import { createServer, Model } from 'miragejs';
import productsFixture from './fixtures/products.json';

export function makeServer({ environment = 'development' } = {}) {
  return createServer({
    environment,

    models: {
      product: Model,
    },

    seeds(server) {
      // Load the product catalog straight from the JSON fixture instead
      // of hardcoding records here.
      server.db.loadData({
        products: productsFixture,
      });
    },

    routes() {
      this.namespace = 'api';

      // Returning `.models` (a plain array) instead of the raw
      // Collection avoids Mirage's default serializer wrapping the
      // response as `{ products: [...] }`.
      this.get('/products', (schema) => schema.all('product').models);

      // Intentionally variable latency: shorter search queries resolve
      // *slower* than longer ones. This reliably reproduces the
      // out-of-order response bug in ProductSearch when you type at a
      // normal pace — the same defect the Playwright test targets.
      this.get('/search', async (schema, request) => {
        const query = (request.queryParams.q || '').toLowerCase();
        const delay = Math.max(100, 700 - query.length * 150);
        await new Promise((resolve) => setTimeout(resolve, delay));

        const all = schema.all('product').models;
        return all.filter((p) => p.attrs.name.toLowerCase().includes(query));
      });

      this.post('/order', async (schema, request) => {
        await new Promise((resolve) => setTimeout(resolve, 400));
        const body = JSON.parse(request.requestBody);
        return {
          orderId: Math.random().toString(36).slice(2, 10),
          items: body.items,
        };
      });
    },
  });
}
