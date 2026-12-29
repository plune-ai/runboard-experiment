import { test, expect } from '@playwright/test';

test('Runs button navigates to the Runs section', { annotation: { type: "stableId", description: "aa0616aa2669" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Click Runs', async () => {
    await page.getByRole('button', { name: 'Runs', exact: true }).click();
  });
  await test.step('Check the Release 1.4 link', async () => {
    await expect(page.getByRole('link', { name: 'Release 1.4', exact: true })).toBeVisible();
  });
});
