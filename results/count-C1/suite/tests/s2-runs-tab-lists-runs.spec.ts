import { test, expect } from '@playwright/test';

test('Runs tab lists Release runs', { annotation: { type: "stableId", description: "91ae35510601" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Click Runs', async () => {
    await page.getByRole('button', { name: 'Runs', exact: true }).click();
  });
  await test.step('Verify run links', async () => {
    await expect(page.getByRole('link', { name: 'Release 1.4', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Release 1.3', exact: true })).toBeVisible();
  });
});
