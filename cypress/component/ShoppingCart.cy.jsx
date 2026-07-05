import ShoppingCart from '../../src/components/ShoppingCart';

const products = [{ id: '1', name: 'Wireless Mouse', price: 25 }];

describe('ShoppingCart — state management defects', () => {
  it('BUG: adding the same product twice creates duplicate line items instead of merging quantity', () => {
    cy.mount(<ShoppingCart initialProducts={products} />);

    cy.findByTestId('add-1').click();
    cy.findByTestId('add-1').click();

    // Expected (correct) behavior: one merged line item, quantity 2.
    // Actual (buggy) behavior: two separate line items.
    // This assertion documents the expected behavior and will fail
    // against the current implementation — that failure IS the defect.
    cy.findByTestId('cart-items').find('li').should('have.length', 1);
  });

  it('BUG: rapid double-click on Place Order submits the order twice', () => {
    cy.intercept('POST', '/api/order', (req) => {
      req.reply({ delay: 200, body: { orderId: 'abc123', items: req.body.items } });
    }).as('placeOrder');

    cy.mount(<ShoppingCart initialProducts={products} />);
    cy.findByTestId('add-1').click();

    cy.findByTestId('place-order').click();
    cy.findByTestId('place-order').click();

    cy.wait('@placeOrder');
    // Expected: exactly one request. Actual: two, due to the stale
    // closure race condition in handlePlaceOrder.
    cy.get('@placeOrder.all').should('have.length', 1);
  });

  it('sanity check: total reflects items actually added', () => {
    cy.mount(<ShoppingCart initialProducts={products} />);
    cy.findByTestId('add-1').click();
    cy.findByTestId('cart-total').should('contain.text', '25');
  });
});
