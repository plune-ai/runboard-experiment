import { test, expect } from '@playwright/test';

test('New workspace path shows an empty cases list', { annotation: { type: "stableId", description: "36a6a560de7b" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Navigate to the new workspace', async () => {
    await page.goto((process.env.BASE_URL ?? '') + '/team-new-xyz');
  });
  await test.step('Check Cases screen with no rows', async () => {
    await expect(page.getByRole('button', { name: 'Cases', exact: true })).toBeVisible();
    await expect(page.getByText('Export the report', { exact: true })).toHaveCount(0);
  });
});
