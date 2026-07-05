import { test, expect } from '@playwright/experimental-ct-react';
import ProductSearch from '../src/components/ProductSearch';

test('BUG: a slower earlier response overwrites fresher results', async ({ mount, page }) => {
  let requestCount = 0;

  await page.route('**/api/search*', async (route) => {
    requestCount += 1;
    const isFirstRequest = requestCount === 1;
    await new Promise((resolve) => setTimeout(resolve, isFirstRequest ? 800 : 100));
    await route.fulfill({
      json: isFirstRequest
        ? [{ id: '1', name: 'stale-result' }]
        : [{ id: '2', name: 'fresh-result' }],
    });
  });

  const component = await mount(<ProductSearch />);

  await component.getByTestId('search-input').fill('m');
  await component.getByTestId('search-input').fill('mo');

  await expect(component.getByTestId('results-list')).toContainText('fresh-result');
  await expect(component.getByTestId('results-list')).not.toContainText('stale-result');
});
