import { test, expect } from '@playwright/experimental-ct-react';
import ShoppingCart from '../src/components/ShoppingCart';

const products = [{ id: '1', name: 'Wireless Mouse', price: 25 }];

test.describe('ShoppingCart — state management defects', () => {
  test('BUG: duplicate line items instead of merged quantity', async ({ mount }) => {
    const component = await mount(<ShoppingCart initialProducts={products} />);

    await component.getByTestId('add-1').click();
    await component.getByTestId('add-1').click();

    // Expected: 1 merged line item. Actual: 2 duplicate line items.
    await expect(component.getByTestId('cart-items').locator('li')).toHaveCount(1);
  });

  test('BUG: rapid clicks on Place Order cause duplicate submissions', async ({ mount, page }) => {
    let callCount = 0;
    await page.route('**/api/order', async (route) => {
      callCount += 1;
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.fulfill({ json: { orderId: 'abc123' } });
    });

    const component = await mount(<ShoppingCart initialProducts={products} />);
    await component.getByTestId('add-1').click();
    await component.getByTestId('place-order').click();
    await component.getByTestId('place-order').click();

    await expect(component.getByTestId('order-confirmation')).toBeVisible();
    // Expected: exactly one request. Actual: two.
    expect(callCount).toBe(1);
  });
});
