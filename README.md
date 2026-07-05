# React Order App — QA State Management Demo

A small, deliberately buggy React "order website" built as a companion project
for practicing QA-driven state management testing. The app runs cleanly with no
console errors and has proper styling — the bugs are all behavioral, hidden
beneath a working-looking UI, and only surface through deliberate exploratory
testing (not by staring at the screen).

## The intentional bugs

None of these throw errors or look visually broken. Each requires a specific
interaction pattern to surface:

1. **Duplicate cart line items** (`ShoppingCart.jsx`) — add the same product
   twice and look closely: it creates two separate rows instead of merging
   into one row with quantity 2. The total still happens to add up correctly,
   which is exactly why this kind of bug hides in plain sight.
2. **Duplicate order submission** (`ShoppingCart.jsx`) — click "Place order"
   twice in quick succession (not two separate clicks with a pause — genuinely
   rapid). A stale-closure race condition lets both clicks through the
   `isSubmitting` guard, firing two requests.
3. **Stale search results** (`ProductSearch.jsx`) — type a search query at a
   normal pace. No request sequencing means a slower, earlier response can
   arrive after a faster, more recent one and silently overwrite it.

## Project structure

```
src/
  api/client.js         # all network calls go through here
  mocks/server.js        # MirageJS mock backend, for local dev only
  mocks/browser.js       # starts Mirage only in dev mode
  mocks/fixtures/
    products.json          # product catalog, loaded into Mirage's db on boot
    order-response.json    # reference shape of the /api/order response
  components/
    ShoppingCart.jsx      # bugs #1 and #2
    ProductSearch.jsx     # bug #3
cypress/component/       # Cypress component tests
tests/                    # Playwright component tests
```

## Running the app locally

```bash
npm install
npm run dev
```

This starts the app with MirageJS mocking `/api/products`, `/api/search`, and
`/api/order` — no real backend needed. Try the bugs manually:
- Add the same product twice and watch the cart list.
- Click "Place order" twice quickly.
- Type a query at normal typing speed and watch results flicker.

## Running the tests

**Important:** the Cypress and Playwright tests do **not** use the Mirage mock
server. Each test intercepts the network directly (`cy.intercept` /
`page.route`) so it can control exact timing and force the race conditions
deterministically. Mirage is only for the app you run in the browser.

```bash
# Cypress component tests (interactive)
npm run test:cypress

# Cypress component tests (headless, CI-style)
npm run test:cypress:run

# Playwright component tests
npm run test:playwright
```

Every test is written to assert the **correct** behavior, so each one fails
against the current code — the failure output itself documents the defect
(reproduction steps, expected vs. actual). Once a developer fixes the bug,
the test flips green and becomes permanent regression coverage.

## Suggested next steps for the article

- Screenshot a failing test's output as a visual for the "AI-found → confirmed
  → automated" section.
- Fix bug #1 (merge quantities) and show the test go green, as a mini
  before/after case study.
- Add a fourth bug (e.g. cart not persisting through a refresh) to demonstrate
  the "persistence and rehydration" category from the state transition matrix.
