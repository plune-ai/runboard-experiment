import { test, expect } from '@playwright/test';

test('Select all checkbox becomes checked when clicked', { annotation: { type: "stableId", description: "6fe4ddb1c2e4" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const selectAll = page.getByRole('checkbox', { name: 'Select all', exact: true });
  await test.step('Select all is initially unchecked', async () => {
    await expect(selectAll).not.toBeChecked();
  });
  await test.step('Click Select all', async () => {
    await selectAll.click();
    await expect(selectAll).toBeChecked();
  });
});
