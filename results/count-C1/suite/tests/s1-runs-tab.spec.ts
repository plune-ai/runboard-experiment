import { test, expect } from '@playwright/test';

test('Runs tab shows existing runs', { annotation: { type: "stableId", description: "db91be938df1" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Click Runs tab', async () => {
    await page.getByRole('button', { name: 'Runs', exact: true }).click();
  });
  await test.step('Existing run links are visible', async () => {
    await expect(page.getByRole('link', { name: 'Release 1.4', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Release 1.3', exact: true })).toBeVisible();
  });
});
