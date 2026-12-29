import { test, expect } from '@playwright/test';

test('Adding a duplicate title in different letter case is rejected', { annotation: { type: "stableId", description: "1174236d5545" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter duplicate title and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('EXPORT THE REPORT');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('A case with this title already exists', { exact: true })).toBeVisible();
  });
});
