import { test, expect } from '@playwright/test';

test('Runs tab lists Release 1.4 and Release 1.3', { annotation: { type: "stableId", description: "06f1367857cd" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Click Runs', async () => {
    await page.getByRole('button', { name: 'Runs', exact: true }).click();
  });
  await test.step('Both release links are visible', async () => {
    await expect(page.getByRole('link', { name: 'Release 1.4', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Release 1.3', exact: true })).toBeVisible();
  });
});
