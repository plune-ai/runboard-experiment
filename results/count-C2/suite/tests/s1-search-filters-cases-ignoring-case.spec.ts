import { test, expect } from '@playwright/test';

test('Search filters cases by substring ignoring case', { annotation: { type: "stableId", description: "f1f0e278d033" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');

  await test.step('Enter LOGIN into the Search field', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('LOGIN');
  });

  await test.step('Only matching rows are shown', async () => {
    await expect(page.getByRole('checkbox', { name: 'Select Login with a valid password', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Select Login with a wrong password', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Select Export the report', exact: true })).toHaveCount(0);
  });
});
