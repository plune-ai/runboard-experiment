import { test, expect } from '@playwright/test';

test('Adding a case with an empty title shows Title is required', { annotation: { type: "stableId", description: "00f4094014d7" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Leave Title empty and click Add case', async () => {
    await expect(page.getByRole('textbox', { name: 'Title', exact: true })).toHaveValue('');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Validation message is shown', async () => {
    await expect(page.getByText('Title is required', { exact: true })).toBeVisible();
  });
});
