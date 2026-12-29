import { test, expect } from '@playwright/test';

test('Spaces-only title is treated as empty', { annotation: { type: "stableId", description: "88591f514461" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter three spaces and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('   ');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('Title is required', { exact: true })).toBeVisible();
  });
});
