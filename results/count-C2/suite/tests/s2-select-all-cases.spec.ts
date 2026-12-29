import { test, expect } from '@playwright/test';

test('Select all checks every case checkbox', { annotation: { type: "stableId", description: "ac1af8b8d699" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Open Cases tab and click Select all', async () => {
    await page.getByRole('button', { name: 'Cases', exact: true }).click();
    await page.getByRole('checkbox', { name: 'Select all', exact: true }).click();
  });
  await test.step('Verify all case checkboxes are checked', async () => {
    await expect(page.getByRole('checkbox', { name: 'Select Login with a valid password', exact: true })).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Select Login with a wrong password', exact: true })).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Select Export the report', exact: true })).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Select Reset the password', exact: true })).toBeChecked();
  });
});
