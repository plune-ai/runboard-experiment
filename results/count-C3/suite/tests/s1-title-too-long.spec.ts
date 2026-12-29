import { test, expect } from '@playwright/test';

test('Title of 81 characters shows Title is too long', { annotation: { type: "stableId", description: "32de9b53a8c4" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter 81 characters and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('a'.repeat(81));
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('Title is too long', { exact: true })).toBeVisible();
  });
});
