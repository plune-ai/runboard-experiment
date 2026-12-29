import { test, expect } from '@playwright/test';

test('Cases screen shows the add-case form controls', { annotation: { type: "stableId", description: "5a3fc074b616" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Observe the add-case form', async () => {
    await expect(page.getByRole('textbox', { name: 'Title', exact: true })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Priority', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add case', exact: true })).toBeVisible();
  });
});
