import { test, expect } from '@playwright/test';

test('Search with no match shows no cases', { annotation: { type: "stableId", description: "da96b1f1933d" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');

  await test.step('Enter zzzqqq into the Search field', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('zzzqqq');
  });

  await test.step('No case rows are shown', async () => {
    await expect(page.getByRole('checkbox', { name: 'Select Export the report', exact: true })).toHaveCount(0);
    await expect(page.getByRole('checkbox', { name: 'Select Login with a valid password', exact: true })).toHaveCount(0);
  });
});
