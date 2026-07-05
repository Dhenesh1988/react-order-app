import ProductSearch from '../../src/components/ProductSearch';

describe('ProductSearch — race condition defect', () => {
  it('BUG: a slower earlier response overwrites the freshest results', () => {
    let requestCount = 0;

    cy.intercept('GET', '/api/search*', (req) => {
      requestCount += 1;
      const isFirstRequest = requestCount === 1;
      req.reply({
        delay: isFirstRequest ? 800 : 100,
        body: isFirstRequest
          ? [{ id: '1', name: 'stale-result' }]
          : [{ id: '2', name: 'fresh-result' }],
      });
    }).as('search');

    cy.mount(<ProductSearch />);

    cy.findByTestId('search-input').type('m');
    cy.findByTestId('search-input').type('o');

    // Expected: the UI reflects the most recently typed query's
    // results. Actual: the slower, earlier response arrives later and
    // silently overwrites the fresher one.
    cy.findByTestId('results-list').should('contain.text', 'fresh-result');
    cy.findByTestId('results-list').should('not.contain.text', 'stale-result');
  });
});
