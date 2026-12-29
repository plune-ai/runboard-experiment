import { test, expect } from '@playwright/test';

test('Runs header button switches to the runs list', { annotation: { type: "stableId", description: "895329a00c64" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');

  await test.step('Click the Runs button in the header', async () => {
    await page.getByRole('button', { name: 'Runs', exact: true }).click();
  });

  await test.step('Runs list shows Release 1.4', async () => {
    await expect(page.getByRole('link', { name: 'Release 1.4', exact: true })).toBeVisible();
  });
});
