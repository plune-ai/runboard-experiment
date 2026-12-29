import { test, expect } from '@playwright/test';

test('Cases view shows add-case form controls', { annotation: { type: "stableId", description: "6391d9a2eb0b" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');

  await test.step('Observe the add-case form', async () => {
    await expect(page.getByRole('textbox', { name: 'Title', exact: true })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Priority', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add case', exact: true })).toBeVisible();
  });
});
