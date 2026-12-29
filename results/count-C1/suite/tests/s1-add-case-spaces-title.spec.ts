import { test, expect } from '@playwright/test';

test('Title of only spaces is treated as empty', { annotation: { type: "stableId", description: "31ff05aabf2a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter five spaces and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('     ');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Validation message is shown', async () => {
    await expect(page.getByText('Title is required', { exact: true })).toBeVisible();
  });
});
