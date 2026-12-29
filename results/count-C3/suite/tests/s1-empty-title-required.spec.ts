import { test, expect } from '@playwright/test';

test('Empty title shows Title is required', { annotation: { type: "stableId", description: "91500afe6b9f" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Leave Title empty and click Add case', async () => {
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('Title is required', { exact: true })).toBeVisible();
  });
});
