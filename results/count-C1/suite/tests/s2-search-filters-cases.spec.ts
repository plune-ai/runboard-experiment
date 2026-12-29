import { test, expect } from '@playwright/test';

test('AC-03 Search filters cases case-insensitively', { annotation: { type: "stableId", description: "126b32115850" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Open Cases tab', async () => {
    await page.getByRole('button', { name: 'Cases', exact: true }).click();
  });
  await test.step('Type LOGIN into Search', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('LOGIN');
  });
  await test.step('Verify filtered rows', async () => {
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toHaveCount(0);
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toHaveCount(0);
  });
});
